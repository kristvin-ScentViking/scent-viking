const fs = require('fs');
const path = require('path');

const PERFUMES_PATH = path.join(__dirname, 'www', 'assets', 'data', 'perfumes.js');
const NEW_RECORDS_PATH = path.join(__dirname, 'output-446', 'new_records_clean.json');
const BACKUP_DIR = path.join(__dirname, 'backup-446');
const OUTPUT_DIR = path.join(__dirname, 'output-446');
const BATCH_SIZE = 479;

if (!fs.existsSync(BACKUP_DIR)) fs.mkdirSync(BACKUP_DIR, { recursive: true });

// ─── HELPERS ───────────────────────────────────────────────────────────
function normStrict(s) {
  if (!s) return '';
  return s.toString().toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[\s'-]/g, '')
    .replace(/[^\w]/g, '')
    .trim();
}

// ─── LOAD EXISTING ─────────────────────────────────────────────────────
const raw = fs.readFileSync(PERFUMES_PATH, 'utf8');
const perfStart = raw.indexOf('[');
const perfEnd = raw.indexOf('];');
const header = raw.substring(0, perfStart);
// footer is everything after the ] that closes the array (i.e. starting with ;)
const rest = raw.substring(perfEnd + 1); // skip the ] but keep ;\nvar recipes...
const existing = JSON.parse(raw.substring(perfStart, perfEnd + 1));

const existingKeys = new Set(existing.map(p => normStrict(p.brand) + '|' + normStrict(p.name)));
const existingBrandCounts = {};
existing.forEach(p => { existingBrandCounts[p.brand] = (existingBrandCounts[p.brand] || 0) + 1; });

console.log('Existing: ' + existing.length + ' records, ' + Object.keys(existingBrandCounts).length + ' brands');

// ─── LOAD NEW RECORDS ──────────────────────────────────────────────────
const allNew = JSON.parse(fs.readFileSync(NEW_RECORDS_PATH, 'utf8'));

// Filter out records already in library
const available = allNew.filter(r => !existingKeys.has(normStrict(r.brand) + '|' + normStrict(r.name)));
console.log('Available new (not already in library): ' + available.length);

// Group by brand
const newByBrand = {};
available.forEach(r => {
  if (!newByBrand[r.brand]) newByBrand[r.brand] = [];
  newByBrand[r.brand].push(r);
});

// ─── SELECTION ─────────────────────────────────────────────────────────
const brandKeys = Object.keys(newByBrand);
const MAX_PER_BRAND = Math.ceil(BATCH_SIZE / brandKeys.length) + 10;

const selected = [];
for (const [brand, recs] of Object.entries(newByBrand)) {
  const existingCount = existingBrandCounts[brand] || 0;
  let cap = MAX_PER_BRAND;
  if (existingCount < 10) cap += 15;
  else if (existingCount < 30) cap += 8;
  recs.sort((a, b) => b.notes.length - a.notes.length || (b.strength || 0) - (a.strength || 0));
  selected.push(...recs.slice(0, Math.min(recs.length, cap)));
}

selected.sort((a, b) => a.brand.localeCompare(b.brand) || a.name.localeCompare(b.name));
const batch = selected.slice(0, BATCH_SIZE);

console.log('Selected batch: ' + batch.length + ' records');

// ─── STATS ──────────────────────────────────────────────────────────────
const batchByBrand = {};
batch.forEach(r => { batchByBrand[r.brand] = (batchByBrand[r.brand] || 0) + 1; });
const sorted = Object.entries(batchByBrand).sort((a, b) => {
  if (b[1] !== a[1]) return b[1] - a[1];
  return a[0].localeCompare(b[0]);
});
console.log('Batch composition:');
for (const [b, c] of sorted) {
  console.log('  ' + b.padEnd(35) + ' +' + String(c).padStart(3) + '  (existing: ' + (existingBrandCounts[b] || 0) + ')');
}

// ─── APPEND ────────────────────────────────────────────────────────────
const cleanBatch = batch.map(r => {
  const { ...rest } = r;
  return rest;
});
const updated = [...existing, ...cleanBatch];
const newJson = JSON.stringify(updated);
const output = header + newJson + rest;

const batchNum = fs.existsSync(path.join(OUTPUT_DIR, 'batch1-info.json'))
  ? (fs.existsSync(path.join(OUTPUT_DIR, 'batch2-info.json')) ? 3 : 2)
  : 1;

const backupPath = path.join(BACKUP_DIR, `perfumes-before-batch${batchNum}.js`);
fs.copyFileSync(PERFUMES_PATH, backupPath);
console.log('Backup: ' + backupPath);

fs.writeFileSync(PERFUMES_PATH, output, 'utf8');
console.log('Written: ' + PERFUMES_PATH);

// ─── VERIFY ────────────────────────────────────────────────────────────
const verifyRaw = fs.readFileSync(PERFUMES_PATH, 'utf8');
const vStart = verifyRaw.indexOf('[');
const vEnd = verifyRaw.indexOf('];');
const verify = JSON.parse(verifyRaw.substring(vStart, vEnd + 1));
// Verify footer looks right
const verifyRest = verifyRaw.substring(vEnd + 1, vEnd + 20);
if (!verifyRest.startsWith(';')) console.log('WARN: Footer does not start with semicolon: ' + JSON.stringify(verifyRest));

console.log('\nAfter import: ' + verify.length + ' records');
console.log('Brands: ' + [...new Set(verify.map(p => p.brand))].length);

const bad = verify.filter(p => !p.brand || !p.name || !p.gender);
if (bad.length) console.log('WARN: ' + bad.length + ' records missing required fields');

const keys = new Set();
const dupes = [];
verify.forEach(p => {
  const k = normStrict(p.brand) + '|' + normStrict(p.name);
  if (keys.has(k)) dupes.push(k);
  keys.add(k);
});
if (dupes.length) console.log('WARN: ' + dupes.length + ' duplicate keys');
else console.log('No duplicates found');

const info = {
  batch: batchNum, date: new Date().toISOString(),
  recordsAdded: batch.length, totalAfter: verify.length,
  brandsAfter: [...new Set(verify.map(p => p.brand))].length,
  composition: sorted.map(([b, c]) => ({ brand: b, added: c, existing: existingBrandCounts[b] || 0 }))
};
fs.writeFileSync(path.join(OUTPUT_DIR, `batch${batchNum}-info.json`), JSON.stringify(info, null, 2), 'utf8');
console.log('\nBatch ' + batchNum + ' complete!');
