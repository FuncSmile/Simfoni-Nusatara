import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

function readJson(relPath) {
  const full = path.join(rootDir, relPath);
  return JSON.parse(fs.readFileSync(full, 'utf8'));
}

const regions = readJson('src/data/regions.json');
const provinces = readJson('src/data/provinces.json');
const activities = readJson('src/data/activities.json');
const manifest = readJson('public/assets/ensiklopedia/manifest.json');

let errors = 0;
function fail(msg) {
  console.error('ERROR:', msg);
  errors += 1;
}

if (regions.length !== 7) {
  fail(`Expected 7 regions, found ${regions.length}`);
}

const regionIds = new Set(regions.map((r) => r.id));
if (regionIds.size !== 7) {
  fail('Duplicate region IDs detected');
}

if (provinces.length !== 38) {
  fail(`Expected 38 provinces, found ${provinces.length}`);
}

const provinceIds = new Set();
for (const p of provinces) {
  if (provinceIds.has(p.id)) {
    fail(`Duplicate province id: ${p.id}`);
  }
  provinceIds.add(p.id);
  if (!regionIds.has(p.regionId)) {
    fail(`Province ${p.id} references unknown regionId: ${p.regionId}`);
  }
  if (!p.showcase3D?.hotspots || p.showcase3D.hotspots.length < 3) {
    fail(`Province ${p.id} must have at least 3 hotspots`);
  }
  const requiredFields = [
    'overview',
    'traditionalHouse',
    'traditionalClothing',
    'regionalLanguage',
    'traditionalDance',
    'musicalInstrument',
    'traditionalFood',
    'localWisdom',
    'didYouKnow',
  ];
  for (const field of requiredFields) {
    if (!p.content?.[field] || p.content[field].trim().length < 3) {
      fail(`Province ${p.id} missing content.${field}`);
    }
  }
}

for (const obs of activities.observeChallenges) {
  const prov = provinces.find((p) => p.id === obs.provinceId);
  if (!prov) {
    fail(`Observe challenge ${obs.id} unknown province ${obs.provinceId}`);
  } else if (!prov.showcase3D.hotspots.some((h) => h.id === obs.targetHotspotId)) {
    fail(`Observe challenge ${obs.id} missing hotspot ${obs.targetHotspotId} on ${obs.provinceId}`);
  }
}

for (const cmp of activities.comparePairs) {
  if (!provinceIds.has(cmp.leftProvinceId) || !provinceIds.has(cmp.rightProvinceId)) {
    fail(`Compare pair ${cmp.id} references invalid province`);
  }
}

for (const q of activities.quizMCQ) {
  if (!provinceIds.has(q.provinceId)) {
    fail(`Quiz MCQ ${q.id} references invalid province ${q.provinceId}`);
  }
}

for (const m of activities.quizMatch) {
  if (!regionIds.has(m.regionId)) {
    fail(`Quiz Match ${m.id} references invalid region ${m.regionId}`);
  }
}

let pageCount = 0;
for (const sec of manifest.sections) {
  for (const page of sec.pages) {
    pageCount += 1;
    const diskPath = path.join(rootDir, 'public', page.src.replace(/^\//, ''));
    if (!fs.existsSync(diskPath)) {
      fail(`Missing encyclopedia page asset: ${diskPath}`);
    }
  }
}

if (errors > 0) {
  process.exit(1);
}

console.log(
  `Validation passed: ${regions.length} regions, ${provinces.length} provinces, ${activities.observeChallenges.length} observe rounds, ${activities.comparePairs.length} compare pairs, ${activities.quizMCQ.length} MCQ + ${activities.quizMatch.length} drag-match items, ${manifest.sections.length} encyclopedia sections (${pageCount} pages).`
);
