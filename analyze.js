const fs = require('fs');
const path = require('path');

// Read perfumes.js
const content = fs.readFileSync(path.join(__dirname, 'www', 'assets', 'data', 'perfumes.js'), 'utf8');

// Extract the JSON arrays
const perfumesMatch = content.match(/var perfumes = window\.perfumes = (\[[\s\S]*?\]);/);
const recipesMatch = content.match(/var recipes = window\.recipes = (\[[\s\S]*?\]);/);

if (!perfumesMatch) {
  console.error("Could not parse perfumes array");
  process.exit(1);
}

const perfumes = JSON.parse(perfumesMatch[1]);
const recipes = recipesMatch ? JSON.parse(recipesMatch[1]) : [];

console.log("=== PHASE 1: BASELINE REPORT ===");
console.log("");

console.log("=== DATABASE SCHEMA ===");
const fieldCounts = {};
perfumes.forEach(p => {
  Object.keys(p).forEach(k => { fieldCounts[k] = (fieldCounts[k] || 0) + 1; });
});
console.log("Fields found:", Object.keys(fieldCounts).sort().join(", "));
console.log("");

console.log("=== TOTAL COUNTS ===");
console.log("Total perfume records:", perfumes.length);
console.log("Total recipe records:", recipes.length);
console.log("");

console.log("=== FIELD COVERAGE ===");
Object.entries(fieldCounts).sort((a,b) => b[1]-a[1]).forEach(([field, count]) => {
  console.log(`${field}: ${count}/${perfumes.length} (${(count/perfumes.length*100).toFixed(1)}%)`);
});
console.log("");

console.log("=== BRAND ANALYSIS ===");
const brandMap = {};
perfumes.forEach(p => {
  const b = (p.brand || '').trim();
  if (!brandMap[b]) brandMap[b] = { count: 0, names: new Set(), hasImage: 0, hasNotes: 0, hasDesc: 0, hasYear: 0, hasPerfumer: 0, genders: new Set(), strengths: [] };
  brandMap[b].count++;
  if (p.name) brandMap[b].names.add(p.name);
  if (p.imageUrl || p.image) brandMap[b].hasImage++;
  if (p.notes && p.notes.length > 0) brandMap[b].hasNotes++;
  if (p.description) brandMap[b].hasDesc++;
  if (p.releaseYear || p.year) brandMap[b].hasYear++;
  if (p.perfumer) brandMap[b].hasPerfumer++;
  if (p.gender) brandMap[b].genders.add(p.gender);
  if (p.strength !== undefined) brandMap[b].strengths.push(p.strength);
});

const brandNames = Object.keys(brandMap).sort();
console.log("Total unique brands:", brandNames.length);
console.log("");
console.log("Brand list:");
brandNames.forEach(b => {
  const info = brandMap[b];
  console.log(`${b}: ${info.count} perfumes, ${info.names.size} unique names, images=${info.hasImage}, notes=${info.hasNotes}`);
});

console.log("");
console.log("=== BRAND NAME VARIATIONS (potential duplicates) ===");
// Find similar brand names
const normalized = brandNames.map(b => ({
  original: b,
  lower: b.toLowerCase().replace(/[^a-z0-9&]/g, '')
}));
for (let i = 0; i < normalized.length; i++) {
  for (let j = i + 1; j < normalized.length; j++) {
    const a = normalized[i].lower;
    const b = normalized[j].lower;
    // Check if one starts with the other or high similarity
    if (a.includes(b) || b.includes(a) || levenshtein(a, b) <= 3 || (a.substring(0, 3) === b.substring(0, 3) && a.length > 4 && b.length > 4)) {
      console.log(`  Possible duplicate: "${normalized[i].original}" <-> "${normalized[j].original}"`);
    }
  }
}

function levenshtein(a, b) {
  const m = []; let i, j;
  for (i = 0; i <= b.length; i++) m[i] = [i];
  for (j = 0; j <= a.length; j++) m[0][j] = j;
  for (i = 1; i <= b.length; i++) {
    for (j = 1; j <= a.length; j++) {
      m[i][j] = Math.min(
        m[i-1][j] + 1,
        m[i][j-1] + 1,
        m[i-1][j-1] + (b[i-1] === a[j-1] ? 0 : 1)
      );
    }
  }
  return m[b.length][a.length];
}

console.log("");
console.log("=== GENDER DISTRIBUTION ===");
const genderCount = {};
perfumes.forEach(p => {
  const g = p.gender || 'Unknown';
  genderCount[g] = (genderCount[g] || 0) + 1;
});
Object.entries(genderCount).sort((a,b) => b[1]-a[1]).forEach(([g,c]) => {
  console.log(`${g}: ${c}`);
});

console.log("");
console.log("=== STRENGTH DISTRIBUTION ===");
const strengthCount = {};
perfumes.forEach(p => {
  if (p.strength !== undefined) {
    const s = p.strength;
    strengthCount[s] = (strengthCount[s] || 0) + 1;
  }
});
Object.entries(strengthCount).sort((a,b) => a[0]-b[0]).forEach(([s,c]) => {
  console.log(`${s}: ${c}`);
});

console.log("");
console.log("=== RECORDS WITH SPECIFIC DATA ===");
console.log("With images (imageUrl):", perfumes.filter(p => p.imageUrl).length);
console.log("With notes:", perfumes.filter(p => p.notes && p.notes.length > 0).length);
console.log("With description:", perfumes.filter(p => p.description).length);
console.log("With release year:", perfumes.filter(p => p.releaseYear || p.year).length);
console.log("With perfumer:", perfumes.filter(p => p.perfumer).length);
console.log("With shopUrl:", perfumes.filter(p => p.shopUrl).length);
console.log("With source:", perfumes.filter(p => p.source).length);
console.log("With shortName:", perfumes.filter(p => p.shortName).length);
console.log("With gender:", perfumes.filter(p => p.gender).length);
console.log("With concentration:", perfumes.filter(p => p.concentration).length);
console.log("");

// Save parsed data for further analysis
fs.writeFileSync(path.join(__dirname, 'backup-445', 'perfumes-parsed.json'), JSON.stringify(perfumes, null, 1));
fs.writeFileSync(path.join(__dirname, 'backup-445', 'recipes-parsed.json'), JSON.stringify(recipes, null, 1));
fs.writeFileSync(path.join(__dirname, 'backup-445', 'brands-list.json'), JSON.stringify(brandNames));
console.log("Saved parsed data to backup-445/");
console.log("");

// Check for records missing brand or name
const missingBrand = perfumes.filter(p => !p.brand || p.brand.trim() === '');
const missingName = perfumes.filter(p => !p.name || p.name.trim() === '');
console.log("=== INVALID RECORDS ===");
console.log("Records missing brand:", missingBrand.length);
console.log("Records missing name:", missingName.length);
console.log("Records missing both:", perfumes.filter(p => (!p.brand || p.brand.trim() === '') && (!p.name || p.name.trim() === '')).length);
