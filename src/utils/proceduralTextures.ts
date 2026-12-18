import * as THREE from 'three';

const textureCache = new Map<string, THREE.CanvasTexture>();

function createCanvas(size = 256): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(
  key: string,
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/** Warm handcrafted wood grain texture for diorama frame, pins, and house pillars */
export function getWoodTexture(baseHex = '#6E4C34', repeat = 2): THREE.CanvasTexture {
  const key = `wood_${baseHex}_${repeat}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = createCanvas(256);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle organic grain lines
  for (let i = 0; i < 64; i++) {
    const y = (i / 64) * 256;
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(42, 26, 16, 0.16)' : 'rgba(246, 239, 226, 0.06)';
    ctx.lineWidth = 1.5 + (i % 3);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(85, y + Math.sin(i) * 5, 170, y - Math.cos(i) * 5, 256, y);
    ctx.stroke();
  }

  return finalizeTexture(key, canvas, repeat, repeat);
}

/** Cotton paper / watercolor texture for islands, kelir, and papercraft walls */
export function getPaperTexture(baseHex = '#F6EFE2', repeat = 2): THREE.CanvasTexture {
  const key = `paper_${baseHex}_${repeat}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = createCanvas(256);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  // Tactile cotton fibers
  for (let i = 0; i < 420; i++) {
    const x = (i * 53) % 256;
    const y = (i * 97) % 256;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(74, 53, 37, 0.04)' : 'rgba(255, 255, 255, 0.08)';
    ctx.fillRect(x, y, 2, 1.5);
  }

  return finalizeTexture(key, canvas, repeat, repeat);
}

/** Authentic geometric Batik Kawung pattern baked to texture */
export function getKawungTexture(bgHex = '#F6EFE2', inkHex = '#4A3525'): THREE.CanvasTexture {
  const key = `kawung_${bgHex}_${inkHex}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = createCanvas(256);
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = inkHex;
  ctx.fillStyle = inkHex;
  ctx.globalAlpha = 0.22;
  ctx.lineWidth = 2;

  const cell = 64;
  for (let gx = 0; gx < 256; gx += cell) {
    for (let gy = 0; gy < 256; gy += cell) {
      const cx = gx + cell / 2;
      const cy = gy + cell / 2;
      const r = 13;
      const offsets = [
        [0, -r],
        [0, r],
        [-r, 0],
        [r, 0],
      ];
      for (const [ox, oy] of offsets) {
        ctx.beginPath();
        ctx.ellipse(cx + ox, cy + oy, 9, 13, ox === 0 ? 0 : Math.PI / 2, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(cx, cy, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;

  return finalizeTexture(key, canvas, 2, 2);
}

/** Authentic woven Tenun Ikat geometric stripe texture for walls/roofs */
export function getTenunTexture(baseHex = '#C86446', accentHex = '#E3B23C'): THREE.CanvasTexture {
  const key = `tenun_${baseHex}_${accentHex}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = createCanvas(256);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  // Horizontal woven bands
  ctx.fillStyle = accentHex;
  ctx.globalAlpha = 0.45;
  for (let y = 16; y < 256; y += 48) {
    ctx.fillRect(0, y, 256, 6);
    for (let x = 8; x < 256; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x, y + 14);
      ctx.lineTo(x + 8, y + 22);
      ctx.lineTo(x, y + 30);
      ctx.lineTo(x - 8, y + 22);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;

  return finalizeTexture(key, canvas, 2, 2);
}
