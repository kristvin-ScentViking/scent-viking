const fs = require('fs');
const path = require('path');

const content = fs.readFileSync(path.join(__dirname, 'www', 'assets', 'data', 'perfumes.js'), 'utf8');
const perfumesMatch = content.match(/var perfumes = window\.perfumes = (\[[\s\SZU]*?\n\]);/s);
if (!perfumesMatch) {
  // Try alternative: maybe the array ends without newline before ];
  const altMatch = content.match(/var perfumes = window\.perfumes = (\[[\s\S]*?\]);/);
  if (!altMatch) { console.error("Cannot parse"); process.exit(1); }
  var perfumes = JSON.parse(altMatch[1]);
} else {
  var perfumes = JSON.parse(perfumesMatch[1]);
}

// Normalize helper
function norm(s) {
  if (!s) return '';
  return s.toString().toLowerCase()
    .replace(/[\u2019\u2018\u201a\u2039\u203a]/g, "'")
    .replace(/[\u201c\u201d\u201e\u00ab\u00bb]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u00ae\u2122]/g, '') // remove ® ™
    .replace(/\s+/g, ' ')
    .replace(/&/g, ' and ')
    .replace(/[^\w\s'-]/g, '') // keep word chars, spaces, apostrophes, hyphens
    .trim();
}

function normStrict(s) {
  return norm(s).replace(/[\s'-]/g, '');
}

console.log("=== EXACT DUPLICATE ANALYSIS (brand+name) ===");
const seen = {};
const dupGroups = [];
perfumes.forEach((p, i) => {
  const key = norm(p.brand) + '|' + norm(p.name);
  if (!seen[key]) { seen[key] = []; }
  seen[key].push({ index: i, record: p });
});
Object.entries(seen).forEach(([key, items]) => {
  if (items.length > 1) {
    dupGroups.push(items);
    console.log(`\nDUPLICATE GROUP (${items.length}x): brand="${items[0].record.brand}", name="${items[0].record.name}"`);
    items.forEach((item, idx) => {
      console.log(`  [${idx}] index=${item.index}, shortName="${item.record.shortName}", strength=${item.record.strength}, gender=${item.record.gender}, image=${item.record.imageUrl||item.record.image||'none'}, shop=${item.record.shopUrl ? 'yes' : 'no'}`);
    });
  }
});
console.log(`\nTotal exact duplicate groups: ${dupGroups.length}`);
console.log(`Total duplicate records: ${dupGroups.reduce((sum, g) => sum + g.length - 1, 0)}`);

console.log("\n=== BRAND DUPLICATE DETECTION (Viktor & Rolf vs Viktor&Rolf) ===");
const brandVariants = {};
perfumes.forEach(p => {
  const nb = norm(p.brand);
  if (!brandVariants[nb]) brandVariants[nb] = new Set();
  brandVariants[nb].add(p.brand);
});
Object.entries(brandVariants).forEach(([nb, variants]) => {
  if (variants.size > 1) {
    console.log(`Brand "${nb}" has variants: ${[...variants].join(', ')}`);
  }
});

console.log("\n=== CONCENTRATION EXTRACTION FROM NAMES ===");
const concentrationMap = {};
const concLabels = ['edt','eau de toilette','edp','eau de parfum','parfum','extrait','elixir','intense','extreme','cologne','eau de cologne','absolu','absolue','exclusif','eau fraiche'];
perfumes.forEach(p => {
  const n = norm(p.name);
  concLabels.forEach(cl => {
    if (n.includes(cl)) {
      if (!concentrationMap[cl]) concentrationMap[cl] = 0;
      concentrationMap[cl]++;
    }
  });
});
console.log("Concentration occurrences in names:");
Object.entries(concentrationMap).sort((a,b) => b[1]-a[1]).forEach(([c, n]) => console.log(`  ${c}: ${n}`));

console.log("\n=== RECORDS WHERE NAME CONTAINS BRAND ===");
let brandInNameCount = 0;
perfumes.forEach(p => {
  const nb = norm(p.brand);
  const nn = norm(p.name);
  if (nn.startsWith(nb)) {
    brandInNameCount++;
  }
});
console.log(`Records where name starts with brand: ${brandInNameCount}/${perfumes.length}`);

console.log("\n=== SAMPLE BRAND+NAME COMBINATIONS ===");
const brandsToCheck = ['Dior', 'Chanel', 'Creed', 'Parfums de Marly', 'MFK', 'Tom Ford', 'Amouage', 'Jean Paul Gaultier', 'YSL', 'Armani', 'Lattafa', 'Afnan', 'Armaf', 'Swiss Arabian', 'Rasasi', 'Al Haramain', 'Maison Alhambra', 'Fragrance World', 'Viktor & Rolf', 'Viktor&Rolf'];
brandsToCheck.forEach(b => {
  const items = perfumes.filter(p => p.brand === b);
  if (items.length > 0) {
    console.log(`\n--- ${b} (${items.length} records) ---`);
    items.forEach(p => console.log(`  "${p.name}"`));
  }
});

console.log("\n=== RECORDS WITH IMAGE FIELD (old format) vs imageUrl ===");
const oldImage = perfumes.filter(p => p.image && !p.imageUrl);
const newImage = perfumes.filter(p => p.imageUrl);
console.log(`Records with only old 'image' field: ${oldImage.length}`);
console.log(`Records with new 'imageUrl' field: ${newImage.length}`);

if (oldImage.length > 0) {
  console.log("\nSample old-image records:");
  oldImage.slice(0, 20).forEach(p => console.log(`  ${p.brand}: ${p.name} => image: ${p.image}`));
}

console.log("\n=== RECORDS WITH UNUSUAL OR POTENTIALLY INVALID NAMES ===");
perfumes.forEach(p => {
  const n = p.name;
  const nn = norm(n);
  if (n.length < 3) console.log(`Very short name: "${n}" (${p.brand})`);
  if (/test|sample|placeholder|unknown/i.test(n)) console.log(`Placeholder name: "${n}" (${p.brand})`);
  if (/^\d+$/.test(n)) console.log(`Numeric name: "${n}" (${p.brand})`);
  if (/\.(jpg|jpeg|png|gif|webp)/i.test(n)) console.log(`Filename as name: "${n}" (${p.brand})`);
  if (/^https?:\/\//i.test(n)) console.log(`URL as name: "${n}" (${p.brand})`);
  if (/[<>{}]/.test(n)) console.log(`HTML in name: "${n}" (${p.brand})`);
});

console.log("\n=== ID ANALYSIS ===");
const idCount = perfumes.filter(p => p.id).length;
console.log(`Records with 'id' field: ${idCount}`);
// Check if index is being used as ID
const seenIds = new Set();
const dupIds = [];
perfumes.forEach((p, i) => {
  if (p.id) {
    if (seenIds.has(p.id)) dupIds.push(p.id);
    seenIds.add(p.id);
  }
});
console.log(`Duplicate IDs: ${dupIds.length > 0 ? dupIds.join(', ') : 'none'}`);

console.log("\n=== STRENGTH + GENDER PATTERNS ===");
const patterns = {};
perfumes.forEach(p => {
  const key = `${p.gender}|${p.strength}`;
  patterns[key] = (patterns[key] || 0) + 1;
});
Object.entries(patterns).sort((a,b) => b[1]-a[1]).forEach(([k, c]) => console.log(`  ${k}: ${c}`));

// Save full parsed data
fs.writeFileSync(path.join(__dirname, 'backup-445', 'dup-analysis.json'), JSON.stringify(dupGroups, null, 1));
