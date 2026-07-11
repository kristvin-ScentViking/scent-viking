const fs = require('fs');
const path = require('path');

const raw = fs.readFileSync(path.join(__dirname, 'www', 'assets', 'data', 'perfumes.js'), 'utf8');
const perfumesMatch = raw.match(/var perfumes = window\.perfumes = (\[[\s\S]*?\]);/);
const perfumes = JSON.parse(perfumesMatch[1]);

// ─── NORMALIZATION ───────────────────────────────────────────────
function norm(s) {
  if (!s) return '';
  return s.toString().toLowerCase()
    .replace(/[\u2019\u2018\u201a\u2039\u203a]/g, "'")
    .replace(/[\u201c\u201d\u201e\u00ab\u00bb]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u00ae\u2122]/g, '')
    .replace(/&/g, 'and')
    .replace(/\s+/g, ' ')
    .replace(/[^\w\s'-]/g, '')
    .trim();
}

function normStrict(s) {
  return norm(s).replace(/[\s'-]/g, '');
}

function stripBrandPrefix(name, brand) {
  if (!name || !brand) return name;
  const nl = name.toLowerCase();
  const bl = brand.toLowerCase();
  if (nl.startsWith(bl)) {
    return name.substring(brand.length).replace(/^[\s,;:\-–—|/]+/, '').trim() || name;
  }
  return name;
}

// ─── CONCENTRATION TERMS ────────────────────────────────────────
const concTerms = ['edt', 'eau de toilette', 'edp', 'eau de parfum', 'parfum', 'pure parfum', 'extrait de parfum', 'extrait', 'elixir', 'cologne', 'eau de cologne', 'eau fraiche', 'eau fraîche', 'intense', 'extreme', 'absolu', 'absolue', 'exclusif', 'concentree'];

function stripConc(s) {
  let r = ' ' + s.toLowerCase().replace(/[^a-z0-9 ]/g, ' ') + ' ';
  for (const t of concTerms) r = r.replace(' ' + t + ' ', ' ');
  return s; // Don't actually strip, just compare later
}

// Known abbreviation mappings for near-dup detection
const abbrevMap = {
  'cdnim': 'club de nuit intense man',
  'br540': 'baccarat rouge 540',
  'bdc': 'bleu de chanel',
  '9pm': '9pm',
  'jpg': 'le male',
  'adg': 'acqua di gio',
  'tuscan leather': 'tuscan leather',
};

// Brand-specific known alias groups for name similarity
const brandNameAliases = {
  'Armaf': [
    ['club de nuit milestone', 'milestone'],
    ['club de nuit sillage', 'sillage'],
    ['club de nuit untold', 'untold'],
  ],
  'Lattafa': [
    ['qaed al fursan', 'qaaed al fursan'],
    ['qaed al fursan unlimited', 'qaaed al fursan unlimited'],
    ['oud for glory', 'badee al oud oud for glory', 'oud for glory badee al oud'],
    ['khamrah', 'khamrah qahwa khamrah'],
  ],
  'Afnan': [
    ['supremacy not only intense', 'supremacy noi'],
  ],
};

console.log("=== PASS 2: FUZZY DUPLICATE DETECTION ===\n");

// Build identity: brand + stripped name (without brand prefix) + concentration
perfumes.forEach(p => {
  const stripped = stripBrandPrefix(p.name, p.brand);
  p._stripped = stripped;
  p._normBrand = norm(p.brand);
  p._normName = norm(stripped);
  p._normStrict = normStrict(stripped);
  p._normStrictKey = p._normBrand + '|' + p._normStrict;
});

// Group by normalized strict key (ignoring spaces and punctuation)
const groups = new Map();
perfumes.forEach((p, i) => {
  if (!groups.has(p._normStrictKey)) groups.set(p._normStrictKey, []);
  groups.get(p._normStrictKey).push({ idx: i, rec: p });
});

let nearDups = 0;
for (const [key, items] of groups) {
  if (items.length > 1) {
    nearDups++;
    console.log(`NEAR-DUP (strict key): "${key}"`);
    items.forEach(item => console.log(`  [${item.idx}] ${item.rec.brand}: "${item.rec.name}"`));
  }
}
console.log(`\nTotal near-duplicate strict groups: ${nearDups}`);

// ─── CHECK SPECIFIC BRANDS FOR NAME VARIANTS ────────────────────
console.log("\n=== SPECIFIC BRAND NAME VARIANT CHECKS ===\n");

// Check Armaf for "Club de Nuit X" vs "X" variants
const armafRecords = perfumes.filter(p => p.brand === 'Armaf');
const armafNames = armafRecords.map(p => ({ name: p.name, stripped: stripBrandPrefix(p.name, 'Armaf') }));
const shortArmaf = new Map();
armafRecords.forEach(p => {
  const s = normStrict(stripBrandPrefix(p.name, 'Armaf'));
  if (!shortArmaf.has(s)) shortArmaf.set(s, []);
  shortArmaf.get(s).push(p.name);
});
for (const [key, names] of shortArmaf) {
  if (names.length > 1) {
    console.log(`Armaf variant: "${key}" => ${names.join(', ')}`);
  }
}

// Check Lattafa for variants
const lattafaRecords = perfumes.filter(p => p.brand === 'Lattafa');
const lattafaNames = new Map();
lattafaRecords.forEach(p => {
  const s = normStrict(stripBrandPrefix(p.name, 'Lattafa'));
  if (!lattafaNames.has(s)) lattafaNames.set(s, []);
  lattafaNames.get(s).push(p.name);
});
for (const [key, names] of lattafaNames) {
  if (names.length > 1) {
    console.log(`Lattafa variant: "${key}" => ${names.join(', ')}`);
  }
}

// ─── CHECK FOR SAME PRODUCT ACROSS DIFFERENT BRANDS ─────────────
console.log("\n=== CROSS-BRAND NAME COLLISIONS ===\n");
const strippedToBrands = new Map();
perfumes.forEach(p => {
  const sk = normStrict(p._stripped);
  if (!strippedToBrands.has(sk)) strippedToBrands.set(sk, new Set());
  strippedToBrands.get(sk).add(p.brand);
});

let crossBrandCount = 0;
const genericTerms = new Set(['pour homme', 'pour femme', 'lhomme', 'lhomme homme', 'homme', 'femme', 'the scent', 'daisy', 'candy', 'london', 'haya', 'royal oud', 'royal', 'gold', 'silver', 'black', 'white', 'blue', 'red', 'green', 'oud', 'musk', 'rose', 'vanilla', 'amber', 'leather', 'tobacco', 'leau', 'discovery set', 'sampler', 'gift set']);
for (const [key, brands] of strippedToBrands) {
  if (brands.size > 1) {
    // Skip if key matches a generic term
    if (genericTerms.has(key) || key.length < 4) continue;
    const items = perfumes.filter(p => normStrict(p._stripped) === key);
    const allSameConc = items.map(p => p._normName).length > 0;
    crossBrandCount++;
    console.log(`Cross-brand: "${key}" (${key.length} chars)`);
    items.forEach(p => console.log(`  ${p.brand}: "${p.name}" (conc: ${p._normName.substring(p._normName.length - 20)})`));
  }
}
console.log(`\nTotal cross-brand name collisions: ${crossBrandCount}`);

// ─── COUNT AND SUMMARY ─────────────────────────────────────────
console.log(`\n=== SUMMARY ===`);
console.log(`Total records: ${perfumes.length}`);
console.log(`Strict duplicate groups: ${nearDups}`);
console.log(`Cross-brand collisions (excluding generics): ${crossBrandCount}`);

// Print all records for manual review of specific brands
console.log("\n=== AFNAN 9PM NAMES ===");
perfumes.filter(p => p.brand === 'Afnan' && p.name.toLowerCase().includes('9pm')).forEach(p => console.log(`  "${p.name}"`));

console.log("\n=== ARMAF CLUB DE NUIT VARIANTS ===");
perfumes.filter(p => p.brand === 'Armaf' && p.name.toLowerCase().includes('club de nuit')).forEach(p => console.log(`  "${p.name}"`));
