import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { feature } from 'topojson-client';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const LON_MIN = 94.5;
const LON_MAX = 141.5;
const LAT_MIN = -11.5;
const LAT_MAX = 6.5;

const WORLD_W = 16.0;
const WORLD_H = 6.4;

function projectLonLat(lon, lat) {
  const u = (lon - LON_MIN) / (LON_MAX - LON_MIN);
  const v = (LAT_MAX - lat) / (LAT_MAX - LAT_MIN);
  const worldX = +(u * WORLD_W - WORLD_W / 2).toFixed(3);
  const worldZ = +(v * WORLD_H - WORLD_H / 2).toFixed(3);
  const svgX = +(30 + u * 940).toFixed(1);
  const svgY = +(20 + v * 400).toFixed(1);
  return { worldX, worldZ, svgX, svgY };
}

function ringCentroid(ring) {
  let sx = 0;
  let sy = 0;
  for (const [lon, lat] of ring) {
    sx += lon;
    sy += lat;
  }
  return [sx / ring.length, sy / ring.length];
}

function ringArea(ring) {
  let area = 0;
  for (let i = 0; i < ring.length; i++) {
    const [x1, y1] = ring[i];
    const [x2, y2] = ring[(i + 1) % ring.length];
    area += x1 * y2 - x2 * y1;
  }
  return Math.abs(area) / 2;
}

function classifyIsland(lon, lat) {
  // Papua + Raja Ampat + Biak + Yapen
  if (lon >= 129.6 && lat >= -4.6) return 'papua';
  if (lon >= 135.2) return 'papua';

  // Maluku (Halmahera, Morotai, Seram, Buru, Kai, Tanimbar, Aru)
  if (lon >= 124.2 && lon <= 135.2 && lat >= -8.5 && lat <= 3.0) {
    // Exclude northern tip of Sulawesi (Sangihe/Talaud is lon ~125-127, lat > 1.2? Wait: Halmahera is lon ~127.5-128.8, lat 0..2.2)
    if (lon < 126.9 && lat > 0.2) return 'sulawesi';
    // Exclude Timor / Wetar / Alor in Bali-Nusra (< 127.4 & lat < -7.5)
    if (lon < 127.5 && lat < -7.4) return 'bali-nusra';
    return 'maluku';
  }

  // Bali & Nusa Tenggara
  if (lon >= 114.4 && lon <= 127.6 && lat <= -7.6) {
    return 'bali-nusra';
  }

  // Jawa + Madura
  if (lon >= 105.0 && lon <= 114.6 && lat <= -5.6 && lat >= -8.9) {
    return 'jawa';
  }

  // Sumatra + Kepri + Natuna + Bangka Belitung
  if (lon < 108.8 && lat > -6.0) {
    return 'sumatra';
  }

  // Kalimantan
  if (lon >= 108.8 && lon <= 119.1 && lat >= -4.5) {
    return 'kalimantan';
  }

  // Sulawesi
  if (lon > 118.5 && lon <= 127.0 && lat > -7.8) {
    return 'sulawesi';
  }

  // Fallback by longitude
  if (lon < 106) return 'sumatra';
  if (lon < 115) return 'jawa';
  if (lon < 119) return 'kalimantan';
  if (lon < 126) return 'sulawesi';
  if (lon < 131) return 'maluku';
  return 'papua';
}

// Real geographic coordinates (lat, lon) for all 38 Indonesian provincial capitals / cultural centers
const PROVINCE_GEO = {
  'aceh': [5.55, 95.32],
  'sumatera-utara': [3.59, 98.67],
  'sumatera-barat': [-0.95, 100.35],
  'riau': [0.51, 101.45],
  'kepulauan-riau': [0.92, 104.45],
  'jambi': [-1.61, 103.61],
  'bengkulu': [-3.8, 102.27],
  'sumatera-selatan': [-2.99, 104.76],
  'bangka-belitung': [-2.13, 106.11],
  'lampung': [-5.43, 105.26],
  'banten': [-6.12, 106.15],
  'dki-jakarta': [-6.2, 106.85],
  'jawa-barat': [-6.91, 107.61],
  'jawa-tengah': [-7.0, 110.42],
  'di-yogyakarta': [-7.8, 110.36],
  'jawa-timur': [-7.25, 112.75],
  'bali': [-8.65, 115.22],
  'nusa-tenggara-barat': [-8.58, 116.12],
  'nusa-tenggara-timur': [-10.17, 123.61],
  'kalimantan-barat': [-0.02, 109.34],
  'kalimantan-tengah': [-2.21, 113.92],
  'kalimantan-selatan': [-3.32, 114.59],
  'kalimantan-timur': [-0.5, 117.15],
  'kalimantan-utara': [2.84, 117.36],
  'sulawesi-utara': [1.47, 124.84],
  'gorontalo': [0.54, 123.06],
  'sulawesi-tengah': [-0.9, 119.87],
  'sulawesi-barat': [-2.68, 118.89],
  'sulawesi-selatan': [-5.14, 119.43],
  'sulawesi-tenggara': [-3.99, 122.51],
  'maluku-utara': [0.78, 127.38],
  'maluku': [-3.69, 128.18],
  'papua-barat-daya': [-0.88, 131.26],
  'papua-barat': [-0.86, 134.06],
  'papua-tengah': [-3.36, 135.5],
  'papua': [-2.54, 140.72],
  'papua-pegunungan': [-4.08, 138.95],
  'papua-selatan': [-8.49, 140.4],
};

const atlasPath = path.join(rootDir, 'node_modules/world-atlas/countries-50m.json');
const topology = JSON.parse(fs.readFileSync(atlasPath, 'utf8'));
const countries = feature(topology, topology.objects.countries);
const indonesia = countries.features.find((f) => String(f.id) === '360');

if (!indonesia) {
  throw new Error('Could not find Indonesia (ISO 360) in world-atlas/countries-50m.json');
}

const rawPolygons =
  indonesia.geometry.type === 'MultiPolygon'
    ? indonesia.geometry.coordinates
    : [indonesia.geometry.coordinates];

const regionBuckets = {
  sumatra: [],
  jawa: [],
  'bali-nusra': [],
  kalimantan: [],
  sulawesi: [],
  maluku: [],
  papua: [],
};

for (const poly of rawPolygons) {
  const outer = poly[0];
  if (!outer || outer.length < 3) continue;
  const [cLon, cLat] = ringCentroid(outer);
  if (cLon < LON_MIN || cLon > LON_MAX || cLat < LAT_MIN || cLat > LAT_MAX) continue;
  const regId = classifyIsland(cLon, cLat);
  regionBuckets[regId].push({
    outer,
    area: ringArea(outer),
  });
}

// Verify all 7 regions have polygons
for (const [id, list] of Object.entries(regionBuckets)) {
  if (list.length === 0) {
    throw new Error(`Region ${id} has 0 polygons!`);
  }
  console.log(`Region ${id}: ${list.length} islands`);
}

// Update regions.json
const regionsPath = path.join(rootDir, 'src/data/regions.json');
const regions = JSON.parse(fs.readFileSync(regionsPath, 'utf8'));

for (const reg of regions) {
  const islands = regionBuckets[reg.id].sort((a, b) => b.area - a.area);
  const islandPolygons = [];
  const svgParts = [];

  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  let minSvgX = Infinity, maxSvgX = -Infinity, minSvgY = Infinity, maxSvgY = -Infinity;

  for (const isl of islands) {
    const worldPoly = [];
    const svgCmds = [];
    isl.outer.forEach(([lon, lat], idx) => {
      const { worldX, worldZ, svgX, svgY } = projectLonLat(lon, lat);
      worldPoly.push([worldX, worldZ]);
      svgCmds.push(`${idx === 0 ? 'M' : 'L'} ${svgX} ${svgY}`);
      if (worldX < minX) minX = worldX;
      if (worldX > maxX) maxX = worldX;
      if (worldZ < minZ) minZ = worldZ;
      if (worldZ > maxZ) maxZ = worldZ;
      if (svgX < minSvgX) minSvgX = svgX;
      if (svgX > maxSvgX) maxSvgX = svgX;
      if (svgY < minSvgY) minSvgY = svgY;
      if (svgY > maxSvgY) maxSvgY = svgY;
    });
    svgCmds.push('Z');
    islandPolygons.push(worldPoly);
    svgParts.push(svgCmds.join(' '));
  }

  const cx = +((minX + maxX) / 2).toFixed(3);
  const cz = +((minZ + maxZ) / 2).toFixed(3);
  const span = Math.max(maxX - minX, maxZ - minZ);
  const camHeight = +(Math.max(2.6, span * 0.92)).toFixed(2);
  const camOffsetZ = +(Math.max(2.3, span * 0.85)).toFixed(2);

  reg.islandPolygons = islandPolygons;
  reg.svgPath = svgParts.join(' ');
  reg.mapCenter = [cx, 0.15, cz];
  reg.cameraTarget = [cx, 0.05, cz];
  reg.cameraPosition = [cx, camHeight, +(cz + camOffsetZ).toFixed(2)];

  const pad = 28;
  reg.liteViewBoxFocus = {
    x: Math.max(0, Math.floor(minSvgX - pad)),
    y: Math.max(0, Math.floor(minSvgY - pad)),
    w: Math.min(1000, Math.ceil(maxSvgX - minSvgX + pad * 2)),
    h: Math.min(440, Math.ceil(maxSvgY - minSvgY + pad * 2)),
  };
}

fs.writeFileSync(regionsPath, JSON.stringify(regions, null, 2) + '\n', 'utf8');

// Update provinces.json
const provincesPath = path.join(rootDir, 'src/data/provinces.json');
const provinces = JSON.parse(fs.readFileSync(provincesPath, 'utf8'));

for (const prov of provinces) {
  const coords = PROVINCE_GEO[prov.id];
  if (!coords) {
    throw new Error(`Missing PROVINCE_GEO entry for ${prov.id}`);
  }
  const { worldX, worldZ, svgX, svgY } = projectLonLat(coords[1], coords[0]);
  prov.mapPinPosition = [worldX, 0.15, worldZ];
  prov.litePinPosition = [svgX, svgY];
}

fs.writeFileSync(provincesPath, JSON.stringify(provinces, null, 2) + '\n', 'utf8');
console.log(`Updated ${regions.length} regions and ${provinces.length} provinces with Natural Earth coordinates.`);
