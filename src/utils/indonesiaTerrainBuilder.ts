import * as THREE from 'three';
import { REGIONS } from '../data';
import type { Region } from '../types/schema';

export const TERRAIN_WIDTH = 16.0;
export const TERRAIN_HEIGHT = 6.4;

const MASK_W = 1024;
const MASK_H = 512;
const TEX_W = 2048;
const TEX_H = 1024;

export interface IndonesiaTerrainData {
  geometry: THREE.BufferGeometry;
  satelliteTexture: THREE.CanvasTexture;
  normalTexture: THREE.CanvasTexture;
  regionIdGrid: Uint8Array;
  heightGrid: Float32Array;
  maskW: number;
  maskH: number;
  lookupRegionAtUV: (u: number, v: number) => Region | null;
  sampleHeightAtWorld: (worldX: number, worldZ: number) => number;
  sampleSurfacePosition: (worldX: number, worldZ: number, extraY?: number) => [number, number, number];
  buildRegionContourGeometries: (region: Region) => THREE.BufferGeometry[];
}

/** Subtle planetary globe curvature so Indonesia floats as a curved 3D Earth segment without boxy corners */
export function getGlobeCurveY(x: number, z: number): number {
  return -(x * x * 0.011 + z * z * 0.016);
}

function worldToUV(x: number, z: number): [number, number] {
  const u = (x + TERRAIN_WIDTH / 2) / TERRAIN_WIDTH;
  const v = (z + TERRAIN_HEIGHT / 2) / TERRAIN_HEIGHT;
  return [u, v];
}

// Deterministic 2D value noise + FBM for natural coastlines & mountain ridges
function hash2(ix: number, iy: number): number {
  const n = Math.sin(ix * 127.1 + iy * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function valueNoise2D(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);

  const a = hash2(ix, iy);
  const b = hash2(ix + 1, iy);
  const c = hash2(ix, iy + 1);
  const d = hash2(ix + 1, iy + 1);

  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm(x: number, y: number, octaves = 4): number {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += amp * valueNoise2D(x * freq, y * freq);
    norm += amp;
    amp *= 0.5;
    freq *= 2.05;
  }
  return sum / norm;
}

function ridgeFbm(x: number, y: number): number {
  let sum = 0;
  let amp = 0.55;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < 4; i++) {
    const n = 1 - Math.abs(valueNoise2D(x * freq, y * freq) * 2 - 1);
    sum += amp * n * n;
    norm += amp;
    amp *= 0.48;
    freq *= 2.1;
  }
  return sum / norm;
}

// Fast separable box blur for smooth coastal bathymetry & inland distance fields
function boxBlurSeparable(src: Float32Array, w: number, h: number, radius: number): Float32Array {
  const tmp = new Float32Array(w * h);
  const dst = new Float32Array(w * h);
  const diam = radius * 2 + 1;

  for (let y = 0; y < h; y++) {
    let acc = 0;
    const row = y * w;
    for (let dx = -radius; dx <= radius; dx++) {
      const cx = Math.max(0, Math.min(w - 1, dx));
      acc += src[row + cx];
    }
    for (let x = 0; x < w; x++) {
      tmp[row + x] = acc / diam;
      const removeX = Math.max(0, x - radius);
      const addX = Math.min(w - 1, x + radius + 1);
      acc += src[row + addX] - src[row + removeX];
    }
  }

  for (let x = 0; x < w; x++) {
    let acc = 0;
    for (let dy = -radius; dy <= radius; dy++) {
      const cy = Math.max(0, Math.min(h - 1, dy));
      acc += tmp[cy * w + x];
    }
    for (let y = 0; y < h; y++) {
      dst[y * w + x] = acc / diam;
      const removeY = Math.max(0, y - radius);
      const addY = Math.min(h - 1, y + radius + 1);
      acc += tmp[addY * w + x] - tmp[removeY * w + x];
    }
  }

  return dst;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function distToSegment(px: number, pz: number, ax: number, az: number, bx: number, bz: number): number {
  const dx = bx - ax;
  const dz = bz - az;
  const len2 = dx * dx + dz * dz;
  if (len2 === 0) return Math.hypot(px - ax, pz - az);
  const t = clamp01(((px - ax) * dx + (pz - az) * dz) / len2);
  return Math.hypot(px - (ax + t * dx), pz - (az + t * dz));
}

// Authentic Indonesian mountain ranges & volcanic arcs in world coordinates [-8..8, -3.2..3.2]
const MOUNTAIN_SPINES: { ax: number; az: number; bx: number; bz: number; width: number; amp: number }[] = [
  // Sumatra: Bukit Barisan spine
  { ax: -7.7, az: -2.05, bx: -4.4, bz: 1.55, width: 0.42, amp: 0.34 },
  // Jawa: Volcanic arc (Gede - Slamet - Merapi - Semeru - Ijen)
  { ax: -4.3, az: 1.9, bx: -1.1, bz: 2.25, width: 0.28, amp: 0.32 },
  // Bali - Lombok - Sumbawa - Flores volcanic chain
  { ax: -0.95, az: 2.28, bx: 2.2, bz: 2.38, width: 0.24, amp: 0.28 },
  // Kalimantan: Schwaner & Müller interior mountains
  { ax: -2.9, az: -1.25, bx: -0.8, bz: -1.85, width: 0.6, amp: 0.26 },
  // Sulawesi: Toraja-Latimojong & Minahasa spines
  { ax: 0.45, az: 1.0, bx: 0.72, bz: -0.45, width: 0.26, amp: 0.32 },
  { ax: 0.65, az: -0.65, bx: 2.25, bz: -1.35, width: 0.24, amp: 0.26 },
  // Papua: Pegunungan Jayawijaya / Puncak Jaya (highest alpine spine!)
  { ax: 5.25, az: -0.05, bx: 7.75, bz: 0.55, width: 0.44, amp: 0.54 },
  // Papua: Pegunungan Arfak (Bird's Head)
  { ax: 4.55, az: -0.85, bx: 5.15, bz: -0.65, width: 0.28, amp: 0.28 },
];

function computeMountainBoost(wx: number, wz: number): number {
  let boost = 0;
  for (const s of MOUNTAIN_SPINES) {
    const d = distToSegment(wx, wz, s.ax, s.az, s.bx, s.bz);
    if (d < s.width * 2.2) {
      const falloff = Math.exp(-(d * d) / (2 * s.width * s.width));
      boost = Math.max(boost, falloff * s.amp);
    }
  }
  return boost;
}

let cachedTerrain: IndonesiaTerrainData | null = null;

export function getIndonesiaTerrain(): IndonesiaTerrainData {
  if (cachedTerrain) return cachedTerrain;

  // 1. Rasterize real Natural Earth island polygons per region onto 1024x512 mask
  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = MASK_W;
  maskCanvas.height = MASK_H;
  const mctx = maskCanvas.getContext('2d')!;
  mctx.fillStyle = '#000000';
  mctx.fillRect(0, 0, MASK_W, MASK_H);

  REGIONS.forEach((region, rIdx) => {
    // Store regionIndex+1 in red channel so we have exact pixel ownership
    mctx.fillStyle = `rgb(${rIdx + 1}, 255, 0)`;
    for (const poly of region.islandPolygons) {
      if (poly.length < 3) continue;
      mctx.beginPath();
      poly.forEach(([wx, wz], idx) => {
        const [u, v] = worldToUV(wx, wz);
        const px = u * MASK_W;
        const py = v * MASK_H;
        if (idx === 0) mctx.moveTo(px, py);
        else mctx.lineTo(px, py);
      });
      mctx.closePath();
      mctx.fill();
    }
  });

  const maskData = mctx.getImageData(0, 0, MASK_W, MASK_H).data;
  const regionIdGrid = new Uint8Array(MASK_W * MASK_H);
  const rawLand = new Float32Array(MASK_W * MASK_H);

  for (let i = 0; i < MASK_W * MASK_H; i++) {
    const r = maskData[i * 4];
    const g = maskData[i * 4 + 1];
    if (g > 120 && r >= 1 && r <= REGIONS.length) {
      regionIdGrid[i] = r;
      rawLand[i] = 1.0;
    }
  }

  // 2. Smooth multi-scale distance fields for coastlines, continental shelves, and deep sea
  const coastBlur = boxBlurSeparable(rawLand, MASK_W, MASK_H, 5);
  const inlandBlur = boxBlurSeparable(rawLand, MASK_W, MASK_H, 14);
  const shelfBlur = boxBlurSeparable(rawLand, MASK_W, MASK_H, 30);

  // 3. Build continuous smooth elevation grid (no abrupt land/sea cliff -> zero sawtooth spikes!)
  const heightGrid = new Float32Array(MASK_W * MASK_H);

  for (let y = 0; y < MASK_H; y++) {
    const v = y / (MASK_H - 1);
    const wz = v * TERRAIN_HEIGHT - TERRAIN_HEIGHT / 2;

    for (let x = 0; x < MASK_W; x++) {
      const idx = y * MASK_W + x;
      const u = x / (MASK_W - 1);
      const wx = u * TERRAIN_WIDTH - TERRAIN_WIDTH / 2;

      const nFbm = fbm(wx * 2.1 + 11.3, wz * 2.1 + 4.7, 4);
      const nRidge = ridgeFbm(wx * 2.9 + 2.1, wz * 2.9 + 7.9);

      const coastRamp = smoothstep(0.24, 0.74, coastBlur[idx]);
      const inlandFactor = smoothstep(0.42, 0.94, inlandBlur[idx]);
      const shelf = clamp01(shelfBlur[idx] * 2.1);

      const seaFloor = -0.055 + shelf * 0.05 + (nFbm - 0.5) * 0.01;
      const rollingHills = coastRamp * (0.045 + nFbm * 0.065) + inlandFactor * (0.07 + nRidge * 0.09);
      const mountainBoost = computeMountainBoost(wx, wz) * smoothstep(0.25, 0.85, inlandBlur[idx]);
      const peaks = mountainBoost * (0.55 + nRidge * 0.65);

      heightGrid[idx] = lerp(seaFloor, rollingHills + peaks, coastRamp);
    }
  }

  // 4. Paint 2048x1024 Satellite Earth Texture with elliptical horizon alpha fade
  const satCanvas = document.createElement('canvas');
  satCanvas.width = TEX_W;
  satCanvas.height = TEX_H;
  const sctx = satCanvas.getContext('2d')!;
  const satImg = sctx.createImageData(TEX_W, TEX_H);
  const satPixels = satImg.data;

  const sampleHeight = (fx: number, fy: number) => {
    const x0 = Math.max(0, Math.min(MASK_W - 1, Math.floor(fx)));
    const y0 = Math.max(0, Math.min(MASK_H - 1, Math.floor(fy)));
    const x1 = Math.min(MASK_W - 1, x0 + 1);
    const y1 = Math.min(MASK_H - 1, y0 + 1);
    const tx = fx - x0;
    const ty = fy - y0;
    const h00 = heightGrid[y0 * MASK_W + x0];
    const h10 = heightGrid[y0 * MASK_W + x1];
    const h01 = heightGrid[y1 * MASK_W + x0];
    const h11 = heightGrid[y1 * MASK_W + x1];
    return lerp(lerp(h00, h10, tx), lerp(h01, h11, tx), ty);
  };

  const sampleShelf = (fx: number, fy: number) => {
    const x0 = Math.max(0, Math.min(MASK_W - 1, Math.round(fx)));
    const y0 = Math.max(0, Math.min(MASK_H - 1, Math.round(fy)));
    return shelfBlur[y0 * MASK_W + x0];
  };

  const sampleShore = (fx: number, fy: number) => {
    const x0 = Math.max(0, Math.min(MASK_W - 1, Math.round(fx)));
    const y0 = Math.max(0, Math.min(MASK_H - 1, Math.round(fy)));
    return coastBlur[y0 * MASK_W + x0];
  };

  const sampleIsLand = (fx: number, fy: number) => {
    const x0 = Math.max(0, Math.min(MASK_W - 1, Math.round(fx)));
    const y0 = Math.max(0, Math.min(MASK_H - 1, Math.round(fy)));
    return rawLand[y0 * MASK_W + x0] > 0.5;
  };

  for (let py = 0; py < TEX_H; py++) {
    const v = py / (TEX_H - 1);
    const fy = v * (MASK_H - 1);
    const ny = v * 2 - 1;

    for (let px = 0; px < TEX_W; px++) {
      const u = px / (TEX_W - 1);
      const fx = u * (MASK_W - 1);
      const nx = u * 2 - 1;

      const h = sampleHeight(fx, fy);
      const isLandPx = sampleIsLand(fx, fy);
      const shelf = sampleShelf(fx, fy);
      const shore = sampleShore(fx, fy);
      const micro = fbm(u * 38, v * 19, 3);

      let r = 0;
      let g = 0;
      let b = 0;

      if (!isLandPx && h <= 0.025) {
        // Bathymetric Ocean Shading (Deep Sea -> Sunda/Sahul Shelf -> Coral Turquoise)
        const depthT = clamp01(shelf * 2.2);
        const reefT = smoothstep(0.16, 0.52, shore);
        r = lerp(34, 62, depthT);
        g = lerp(84, 138, depthT);
        b = lerp(118, 168, depthT);

        // Shallow turquoise reefs right along coastlines
        r = lerp(r, 114, reefT * 0.85);
        g = lerp(g, 188, reefT * 0.85);
        b = lerp(b, 198, reefT * 0.85);

        r += (micro - 0.5) * 8;
        g += (micro - 0.5) * 10;
        b += (micro - 0.5) * 10;
      } else {
        // Satellite Land Biomes: Beach -> Tropical Rainforest -> Montane -> Volcanic -> Snow Crest
        if (h < 0.055) {
          const t = smoothstep(0.01, 0.055, h);
          r = lerp(218, 86, t);
          g = lerp(206, 140, t);
          b = lerp(172, 78, t);
        } else if (h < 0.22) {
          const t = smoothstep(0.055, 0.22, h);
          r = lerp(86, 56, t);
          g = lerp(140, 108, t);
          b = lerp(78, 58, t);
        } else if (h < 0.4) {
          const t = smoothstep(0.22, 0.4, h);
          r = lerp(56, 124, t);
          g = lerp(108, 110, t);
          b = lerp(58, 82, t);
        } else {
          const t = smoothstep(0.4, 0.62, h);
          r = lerp(124, 238, t);
          g = lerp(110, 238, t);
          b = lerp(82, 234, t);
        }

        // Organic satellite foliage variation
        r += (micro - 0.5) * 20;
        g += (micro - 0.5) * 22;
        b += (micro - 0.5) * 14;
      }

      // Wide elliptical alpha fade so Indonesian ocean blends smoothly into sky horizon
      const radialDist = Math.hypot(nx * 0.94, ny * 0.94);
      const edgeFade = 1 - smoothstep(0.66, 0.98, radialDist);
      const alpha = isLandPx ? 255 : Math.round(clamp01(edgeFade) * 255);

      const pIdx = (py * TEX_W + px) * 4;
      satPixels[pIdx] = Math.max(0, Math.min(255, Math.round(r)));
      satPixels[pIdx + 1] = Math.max(0, Math.min(255, Math.round(g)));
      satPixels[pIdx + 2] = Math.max(0, Math.min(255, Math.round(b)));
      satPixels[pIdx + 3] = alpha;
    }
  }
  sctx.putImageData(satImg, 0, 0);

  const satelliteTexture = new THREE.CanvasTexture(satCanvas);
  satelliteTexture.colorSpace = THREE.SRGBColorSpace;
  satelliteTexture.anisotropy = 4;
  satelliteTexture.needsUpdate = true;

  // 5. Compute 1024x512 Tangent Normal Map from elevation gradients for crisp Google Earth relief lighting
  const normCanvas = document.createElement('canvas');
  normCanvas.width = MASK_W;
  normCanvas.height = MASK_H;
  const nctx = normCanvas.getContext('2d')!;
  const normImg = nctx.createImageData(MASK_W, MASK_H);
  const normPixels = normImg.data;
  const strength = 14.0;

  for (let y = 0; y < MASK_H; y++) {
    const yPrev = Math.max(0, y - 1);
    const yNext = Math.min(MASK_H - 1, y + 1);
    for (let x = 0; x < MASK_W; x++) {
      const xPrev = Math.max(0, x - 1);
      const xNext = Math.min(MASK_W - 1, x + 1);

      const dx = (heightGrid[y * MASK_W + xNext] - heightGrid[y * MASK_W + xPrev]) * strength;
      const dy = (heightGrid[yNext * MASK_W + x] - heightGrid[yPrev * MASK_W + x]) * strength;

      const nx = -dx;
      const ny = dy;
      const nz = 1.0;
      const len = Math.hypot(nx, ny, nz);

      const pIdx = (y * MASK_W + x) * 4;
      normPixels[pIdx] = Math.round(((nx / len) * 0.5 + 0.5) * 255);
      normPixels[pIdx + 1] = Math.round(((ny / len) * 0.5 + 0.5) * 255);
      normPixels[pIdx + 2] = Math.round(((nz / len) * 0.5 + 0.5) * 255);
      normPixels[pIdx + 3] = 255;
    }
  }
  nctx.putImageData(normImg, 0, 0);

  const normalTexture = new THREE.CanvasTexture(normCanvas);
  normalTexture.needsUpdate = true;

  // 6. Displace high-density curved 3D terrain mesh (200 x 88 segments -> ~35,200 tris)
  const geometry = new THREE.PlaneGeometry(TERRAIN_WIDTH, TERRAIN_HEIGHT, 200, 88);
  geometry.rotateX(-Math.PI / 2);

  const posAttr = geometry.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < posAttr.count; i++) {
    const wx = posAttr.getX(i);
    const wz = posAttr.getZ(i);
    const [u, v] = worldToUV(wx, wz);
    const h = sampleHeight(clamp01(u) * (MASK_W - 1), clamp01(v) * (MASK_H - 1));
    const curveY = getGlobeCurveY(wx, wz);
    posAttr.setY(i, curveY + Math.max(-0.08, h));
  }
  posAttr.needsUpdate = true;
  geometry.computeVertexNormals();

  const sampleHeightAtWorld = (worldX: number, worldZ: number): number => {
    const [u, v] = worldToUV(worldX, worldZ);
    return sampleHeight(clamp01(u) * (MASK_W - 1), clamp01(v) * (MASK_H - 1));
  };

  const sampleSurfacePosition = (
    worldX: number,
    worldZ: number,
    extraY = 0
  ): [number, number, number] => {
    const h = Math.max(0.02, sampleHeightAtWorld(worldX, worldZ));
    const y = getGlobeCurveY(worldX, worldZ) + h + extraY;
    return [worldX, y, worldZ];
  };

  const lookupRegionAtUV = (u: number, v: number): Region | null => {
    // Three.js PlaneGeometry UVs: v=1 is top (north, small worldZ), v=0 is bottom (south)
    const mx = Math.max(0, Math.min(MASK_W - 1, Math.round(u * (MASK_W - 1))));
    const my = Math.max(0, Math.min(MASK_H - 1, Math.round((1 - v) * (MASK_H - 1))));
    const rId = regionIdGrid[my * MASK_W + mx];
    if (rId >= 1 && rId <= REGIONS.length) {
      return REGIONS[rId - 1];
    }
    // Check small 6px neighborhood so hovering right near thin islands feels forgiving
    for (let dy = -5; dy <= 5; dy += 2) {
      for (let dx = -5; dx <= 5; dx += 2) {
        const nx = Math.max(0, Math.min(MASK_W - 1, mx + dx));
        const ny = Math.max(0, Math.min(MASK_H - 1, my + dy));
        const nr = regionIdGrid[ny * MASK_W + nx];
        if (nr >= 1 && nr <= REGIONS.length) {
          return REGIONS[nr - 1];
        }
      }
    }
    return null;
  };

  const buildRegionContourGeometries = (region: Region): THREE.BufferGeometry[] => {
    // Only trace the main islands cleanly above the smooth terrain surface
    const majorIslands = region.islandPolygons.slice(0, 6);
    return majorIslands.map((poly) => {
      const pts = poly.map(([wx, wz]) => {
        const [x, y, z] = sampleSurfacePosition(wx, wz, 0.055);
        return new THREE.Vector3(x, y, z);
      });
      if (pts.length > 0) pts.push(pts[0].clone());
      return new THREE.BufferGeometry().setFromPoints(pts);
    });
  };

  cachedTerrain = {
    geometry,
    satelliteTexture,
    normalTexture,
    regionIdGrid,
    heightGrid,
    maskW: MASK_W,
    maskH: MASK_H,
    lookupRegionAtUV,
    sampleHeightAtWorld,
    sampleSurfacePosition,
    buildRegionContourGeometries,
  };

  return cachedTerrain;
}
