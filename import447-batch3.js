/* Update 447 - Batch 3/4/5: Missing high-demand fragrances
   Source: HuggingFace Parfumo dataset + Fragrantica */
var fs = require('fs');
var vm = require('vm');

// ===== READ EXISTING =====
var content = fs.readFileSync('www/assets/data/perfumes.js', 'utf8');
var sandbox = { window: {}, perfumes: null };
vm.createContext(sandbox);
vm.runInContext(content, sandbox);
var perfumes = sandbox.perfumes;
var existingCount = perfumes.length;

// Build dedup keys
var existingKeys = {};
perfumes.forEach(function(p) {
  var b = (p.brand||'').toLowerCase().replace(/&/g,'and').replace(/[^a-z0-9 ]/g,'').replace(/\s+/g,' ').trim();
  var n = (p.name||'').toLowerCase().replace(/[^a-z0-9 ]/g,'').replace(/\s+/g,' ').trim();
  existingKeys[b + '|' + n] = true;
});

// ===== READ DATASET =====
var lines = fs.readFileSync('C:\\Users\\Notandi\\AppData\\Local\\Temp\\opencode\\perfume_data.jsonl', 'utf8').split('\n').filter(Boolean);

var targetBrands = {
  // Group A: Niche undercounted (high priority)
  "Tom Ford": "Tom Ford",
  "Narciso Rodriguez": "Narciso Rodriguez",
  "Viktor & Rolf": "Viktor & Rolf",
  "Carolina Herrera": "Carolina Herrera",
  "Maison Crivelli": "Maison Crivelli",
  "Tiziana Terenzi": "Tiziana Terenzi",
  "BDK Parfums": "BDK Parfums",
  "Roja": "Roja",
  "Fragrance Du Bois": "Fragrance Du Bois",
  "Clive Christian": "Clive Christian",
  "Akro": "Akro",
  "Liquides Imaginaires": "Liquides Imaginaires",
  "Ex Nihilo": "Ex Nihilo",
  "Matiere Premiere": "Matiere Premiere",
  "Essential Parfums": "Essential Parfums",
  "The Harmonist": "The Harmonist",
  "Memo Paris": "Memo Paris",
  "Stephane Humbert Lucas": "Stephane Humbert Lucas",

  // Group B: Arabic brands with 0 or few records
  "Ahmed Al Maghribi": "Ahmed Al Maghribi",
  "Ibrahim Al Qurashi": "Ibrahim Al Qurashi",
  "Arabian Oud": "Arabian Oud",
  "Rayhaan": "Rayhaan",
  "Al Wataniah": "Al Wataniah",
  "Taif Al Emarat": "Taif Al Emarat",
  "Atyab Al Marshoud": "Atyab Al Marshoud",
  "Swiss Arabian": "Swiss Arabian",

  // Group C: Designer undercounted
  "Hugo Boss": "Hugo Boss",
  "Paco Rabanne": "Paco Rabanne",
  "Jean Paul Gaultier": "Jean Paul Gaultier",
  "Yves Saint Laurent": "Yves Saint Laurent"
};

// Map dataset brand_name to canonical brand
var brandMap = {};
Object.keys(targetBrands).forEach(function(k) { brandMap[k.toLowerCase()] = targetBrands[k]; });

// Process each line
var records = [];
lines.forEach(function(line) {
  try {
    var d = JSON.parse(line);
    var b = (d.brand_name || '').toLowerCase().trim();
    var canon = brandMap[b];
    if (!canon) return;
    // Skip if no perfume name or empty notes
    if (!d.perfume_name) return;
    // Skip non-perfume products
    var name = d.perfume_name.trim();
    if (/after shave|shower|deodorant|body lotion|body cream|body wash|soap|candle|diffuser|gift set|travel set|sample|discovery set|miniature|hair mist/i.test(name)) return;
    // Skip null concentration items that are not perfumes
    if (!d.concentration && !d.top_notes && !d.middle_notes && !d.base_notes && (!d.main_accords || d.main_accords.length === 0)) return;
    // Build notes
    var notes = [];
    (d.top_notes || []).forEach(function(n) { if (n) notes.push(n.toLowerCase().trim()); });
    (d.middle_notes || []).forEach(function(n) { if (n) notes.push(n.toLowerCase().trim()); });
    (d.base_notes || []).forEach(function(n) { if (n) notes.push(n.toLowerCase().trim()); });
    // Also add accords
    (d.main_accords || []).forEach(function(a) { if (a && notes.indexOf(a.toLowerCase().trim()) === -1) notes.push(a.toLowerCase().trim()); });
    
    var strength = 7; // default
    if (d.rating !== null && d.rating !== undefined) {
      strength = Math.round(d.rating);
      if (strength < 1) strength = 1;
      if (strength > 10) strength = 10;
    }
    
    // Generate shop URL from source_url
    var shopUrl = d.source_url || '';
    // Generate image URL pattern if we have the key
    var imageUrl = '';
    if (d.source_record_id) {
      imageUrl = 'https://images.parfumo.de/perfumes/' + d.source_record_id.substring(0,2) + '/' + d.source_record_id.substring(2,8) + '-' + name.toLowerCase().replace(/[^a-z0-9]/g,'-').replace(/-+/g,'-').replace(/^-|-$/g,'') + '_1200.jpg';
    }
    
    records.push({
      brand: canon,
      name: name,
      notes: notes.length > 0 ? notes : (d.main_accords || ['unknown']),
      strength: strength,
      gender: "Unisex",
      source: "parfumo_tidytuesday via HuggingFace dataset",
      shopUrl: 'https://www.parfumo.com/Perfumes/' + encodeURIComponent(d.brand_name.replace(/ /g,'_')) + '/' + encodeURIComponent(d.perfume_name.replace(/ /g,'_')),
      imageUrl: imageUrl
    });
  } catch(e) {}
});

console.log('Total raw records from dataset: ' + records.length);

// ===== DEDUPLICATE =====
var added = [];
var rejected = { duplicate: 0, skip_note: 0 };
var seenKeys = {};

records.forEach(function(r) {
  var key = (r.brand+'|'+r.name).toLowerCase().replace(/&/g,'and').replace(/[^a-z0-9|]/g,'').replace(/\s+/g,' ').trim();
  if (existingKeys[key]) { rejected.duplicate++; return; }
  if (seenKeys[key]) { rejected.duplicate++; return; }
  seenKeys[key] = true;
  // Skip records with very low quality
  if (r.notes.length === 0 || (r.notes.length === 1 && r.notes[0] === 'unknown')) { rejected.skip_note++; return; }
  added.push(r);
  existingKeys[key] = true;
});

console.log('After dedup: ' + added.length);

// ===== SORT BY BRAND =====
added.sort(function(a,b) {
  if (a.brand < b.brand) return -1;
  if (a.brand > b.brand) return 1;
  if (a.name < b.name) return -1;
  if (a.name > b.name) return 1;
  return 0;
});

// ===== LIMIT TO BATCH SIZE =====
var BATCH_MAX = 250;
var batchRecords = added.slice(0, BATCH_MAX);
var remaining = added.length - BATCH_MAX;

// ===== APPEND =====
batchRecords.forEach(function(r) { perfumes.push(r); });

// ===== STATS =====
var brandStats = {};
batchRecords.forEach(function(r) {
  if (!brandStats[r.brand]) brandStats[r.brand] = [];
  brandStats[r.brand].push(r.name);
});

console.log('\n=== BATCH 3-5: Missing fragrances ===');
console.log('Added: ' + batchRecords.length);
console.log('Remaining available: ' + remaining);
console.log('\nBy brand:');
Object.keys(brandStats).sort().forEach(function(b) {
  console.log('  ' + b + ': ' + brandStats[b].length + ' fragrances');
  // Print first few names
  var names = brandStats[b].slice(0, 10);
  names.forEach(function(n) { console.log('    - ' + n); });
  if (brandStats[b].length > 10) console.log('    ... and ' + (brandStats[b].length - 10) + ' more');
});

// ===== WRITE =====
var totalAdded = batchRecords.length;
console.log('\nExisting before: ' + existingCount);
console.log('Total added: ' + totalAdded);
console.log('Total after: ' + (existingCount + totalAdded));

var header = '/* Scent Viking fragrance data. Updated in Build 3.1.447.\n   Brand expansion: ' + Object.keys(targetBrands).join(', ') + '. */\n';
var dataLine = 'var perfumes = window.perfumes = ' + JSON.stringify(perfumes) + ';\n';
var restStart = content.indexOf('var recipes = window.recipes');
var restContent = restStart >= 0 ? content.substring(restStart) : '';
var output = header + 'window.svDataBuild = "Scent Viking Build 3.1.447 Clean Fragrance Library";\n' + dataLine + restContent;
output = output.replace(/Scent Viking Build [0-9.]+ Clean Fragrance Library/g, 'Scent Viking Build 3.1.447 Clean Fragrance Library');
fs.writeFileSync('www/assets/data/perfumes.js', output, 'utf8');
console.log('Wrote www/assets/data/perfumes.js');

// Write added records
fs.writeFileSync('output-447/added_batch3.json', JSON.stringify(batchRecords, null, 2), 'utf8');
console.log('Wrote output-447/added_batch3.json');
console.log('Done.');
