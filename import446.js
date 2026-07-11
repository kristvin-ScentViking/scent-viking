const fs = require('fs');
const path = require('path');
const readline = require('readline');

// ─── PATHS ────────────────────────────────────────────────────────────
const PERFUMES_PATH = path.join(__dirname, 'www', 'assets', 'data', 'perfumes.js');
const JSONL_PATH = 'C:\\Users\\Notandi\\AppData\\Local\\Temp\\opencode\\perfume_data.jsonl';
const BACKUP_DIR = path.join(__dirname, 'backup-446');
const OUTPUT_DIR = path.join(__dirname, 'output-446');

if (!fs.existsSync(OUTPUT_DIR)) fs.mkdirSync(OUTPUT_DIR, { recursive: true });

// ─── NORMALIZATION (same as cleanup.js) ────────────────────────────────
function norm(s) {
  if (!s) return '';
  return s.toString().toLowerCase()
    .replace(/[\u2019\u2018\u201a\u2039\u203a]/g, "'")
    .replace(/[\u201c\u201d\u201e\u00ab\u00bb]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u00ae\u2122]/g, '')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, 'and')
    .replace(/\s+/g, ' ')
    .replace(/[^\w\s'-]/g, '')
    .trim();
}
function normStrict(s) { return norm(s).replace(/[\s'-]/g, ''); }

// ─── LOAD EXISTING PERFUMES ────────────────────────────────────────────
function loadExisting() {
  const raw = fs.readFileSync(PERFUMES_PATH, 'utf8');
  const perfStart = raw.indexOf('[');
  const perfEnd = raw.indexOf('];');
  const perfumes = JSON.parse(raw.substring(perfStart, perfEnd + 1));

  const recipesIdx = raw.indexOf('var recipes');
  const recipes = recipesIdx >= 0 ? JSON.parse(raw.substring(raw.indexOf('[', recipesIdx), raw.lastIndexOf('];') + 1)) : [];

  return { perfumes, recipes, raw, header: raw.substring(0, perfStart) };
}

// ─── BRAND CANONICAL MAP ───────────────────────────────────────────────
const brandCanonical = {
  'mfk': 'Maison Francis Kurkdjian',
  'maison francis kurkdjian': 'Maison Francis Kurkdjian',
  'ysl': 'Yves Saint Laurent',
  'yves saint laurent': 'Yves Saint Laurent',
  'viktor rolf': 'Viktor & Rolf',
  'viktorandrolf': 'Viktor & Rolf',
  'viktor&rolf': 'Viktor & Rolf',
  'armani': 'Giorgio Armani',
  'giorgio armani': 'Giorgio Armani',
  'emporio armani': 'Emporio Armani',
  'dolce gabbana': 'Dolce & Gabbana',
  'dolce&gabbana': 'Dolce & Gabbana',
  'dolceandgabbana': 'Dolce & Gabbana',
  'bond no9': 'Bond No.9',
  'bond no.9': 'Bond No.9',
  'jo malone': 'Jo Malone',
  'jo malone london': 'Jo Malone',
  'penhaligons': "Penhaligon's",
  'penhaligon': "Penhaligon's",
  'marc antoine barrois': 'Marc-Antoine Barrois',
  'by kilian': 'Kilian',
  'kilian paris': 'Kilian',
  'kilian': 'Kilian',
  'initio parfums prives': 'Initio',
  'initio': 'Initio',
  'nishane': 'Nishane',
  'roja parfums': 'Roja',
  'roja dove': 'Roja',
  'frederic malle': 'Frederic Malle',
  'editions de parfums frederic malle': 'Frederic Malle',
  'le labo': 'Le Labo',
  'diptyque': 'Diptyque',
  'byredo': 'Byredo',
  'mancera': 'Mancera',
  'montale': 'Montale',
  'xerjoff': 'Xerjoff',
  'amouage': 'Amouage',
  'tiziana terenzi': 'Tiziana Terenzi',
  'creed': 'Creed',
  'lattafa': 'Lattafa',
  'lattafa perfumes': 'Lattafa',
  'afnan': 'Afnan',
  'armaf': 'Armaf',
  'rasasi': 'Rasasi',
  'swiss arabian': 'Swiss Arabian',
  'al haramain': 'Al Haramain',
  'al haramain perfumes': 'Al Haramain',
  'ajmal': 'Ajmal',
  'paris corner': 'Paris Corner',
  'maison alhambra': 'Maison Alhambra',
  'fragrance world': 'Fragrance World',
  'french avenue': 'French Avenue',
  'khadlaj': 'Khadlaj',
  'superz': 'Superz',
  'zimaya': 'Zimaya',
  'rayhaan': 'Rayhaan',
  'volare': 'Volar\u00e9',
  'juliette has a gun': 'Juliette Has A Gun',
  'jhag': 'Juliette Has A Gun',
  'essential parfums': 'Essential Parfums',
  'parfums de marly': 'Parfums de Marly',
  'bdk parfums': 'BDK Parfums',
  'ex nihilo': 'Ex Nihilo',
  'memo paris': 'Memo Paris',
  'maison crivelli': 'Maison Crivelli',
  'maison margiela': 'Maison Margiela',
  'replica': 'Maison Margiela',
  'narciso rodriguez': 'Narciso Rodriguez',
  'carolina herrera': 'Carolina Herrera',
  'paco rabanne': 'Paco Rabanne',
  'jean paul gaultier': 'Jean Paul Gaultier',
  'calvin klein': 'Calvin Klein',
  'hugo boss': 'Hugo Boss',
  'boss': 'Hugo Boss',
  'burberry': 'Burberry',
  'versace': 'Versace',
  'valentino': 'Valentino',
  'valentino parfums': 'Valentino',
  'givenchy': 'Givenchy',
  'gucci': 'Gucci',
  'prada': 'Prada',
  'hermes': 'Hermes',
  'herm\u00e8s': 'Hermes',
  'bvlgari': 'Bvlgari',
  'bulgari': 'Bvlgari',
  'montblanc': 'Montblanc',
  'mugler': 'Mugler',
  'thierry mugler': 'Mugler',
  'kenzo': 'Kenzo',
  'issey miyake': 'Issey Miyake',
  'lacoste': 'Lacoste',
  'diesel': 'Diesel',
  'azzaro': 'Azzaro',
  'davidoff': 'Davidoff',
  'ralph lauren': 'Ralph Lauren',
  'marc jacobs': 'Marc Jacobs',
  'michael kors': 'Michael Kors',
  'jimmy choo': 'Jimmy Choo',
  'coach': 'Coach',
  'bentley': 'Bentley',
  'mercedes benz': 'Mercedes-Benz',
  'mercedes-benz': 'Mercedes-Benz',
  'ferrari': 'Ferrari',
  'loewe': 'Loewe',
  'tom ford': 'Tom Ford',
  'chanel': 'Chanel',
  'dior': 'Dior',
  'guerlain': 'Guerlain',
  'lanc\u00f4me': 'Lanc\u00f4me',
  'lancome': 'Lanc\u00f4me',
  'kayali': 'Kayali',
  'sol de janeiro': 'Sol de Janeiro',
  'clarins': 'Clarins',
  'santa maria novella': 'Santa Maria Novella',
  'acqua di parma': 'Acqua di Parma',
  'serge lutens': 'Serge Lutens',
  'etat libre d orange': "Etat Libre d'Orange",
  "etat libre d'orange": "Etat Libre d'Orange",
  'zoologist': 'Zoologist',
  'imaginary authors': 'Imaginary Authors',
  'vilhelm parfumerie': 'Vilhelm Parfumerie',
  'commodity': 'Commodity',
  'histoires de parfums': 'Histoires de Parfums',
  'goldfield banks': 'Goldfield & Banks',
  'electimuss': 'Electimuss',
  'clive christian': 'Clive Christian',
  'thameen': 'Thameen',
  'argos': 'Argos',
  'mind games': 'Mind Games',
  'simone andreoli': 'Simone Andreoli',
  'sora dora': 'Sora Dora',
  'floraiku': 'Floraiku',
  'clean reserve': 'Clean Reserve',
  'ellis brooklyn': 'Ellis Brooklyn',
  'phlur': 'Phlur',
  'glossier': 'Glossier',
  'dedcool': 'DedCool',
  'liis': 'Liis',
  'the 7 virtues': 'The 7 Virtues',
  'rosie jane': 'Rosie Jane',
  'by rosie jane': 'Rosie Jane',
  'boy smells': 'Boy Smells',
  'arabian oud': 'Arabian Oud',
  'abdul samad al qurashi': 'Abdul Samad Al Qurashi',
  'ahmed al maghribi': 'Ahmed Al Maghribi',
  'ibrahim al qurashi': 'Ibrahim Al Qurashi',
  'reef': 'Reef',
  'gissah': 'Gissah',
  'al wataniah': 'Al Wataniah',
  'riiffs': 'Riiffs',
  'sapil': 'Sapil',
  'ard al zaafaran': 'Ard Al Zaafaran',
  'nabeel': 'Nabeel',
  'al rehab': 'Al Rehab',
  'orientica': 'Orientica',
  'anfar': 'Anfar',
  'my perfumes': 'My Perfumes',
  'emper': 'Emper',
  'le chameau': 'Le Chameau',
  'gulf orchid': 'Gulf Orchid',
  'grandeur': 'Grandeur',
  'flavia': 'Flavia',
  'sterling': 'Sterling',
  'bharara': 'Bharara',
  'junaid': 'Junaid',
  'taif al emarat': 'Taif Al Emarat',
  'atyab al marshoud': 'Atyab Al Marshoud',
  'oudh al anfar': 'Oudh Al Anfar',
  'al majed oud': 'Al Majed Oud',
  'boadicea the victorious': 'Boadicea the Victorious',
  'nasomatto': 'Nasomatto',
  'orto parisi': 'Orto Parisi',
  'kajal': 'Kajal',
  'fugazzi': 'Fugazzi',
  'vince camuto': 'Vince Camuto',
  'elizabeth arden': 'Elizabeth Arden',
  'revlon': 'Revlon',
  'avon': 'Avon',
  'widian': 'Widian',
  'sospiro': 'Sospiro',
  'stephanel humbert lucas': 'Stephane Humbert Lucas',
  'matiere premiere': 'Matiere Premiere',
  'bottega veneta': 'Bottega Veneta',
  'etoile': 'Etoile',
  'the different company': 'The Different Company',
  'lalique': 'Lalique',
  'cartier': 'Cartier',
  'van cleef & arpels': 'Van Cleef & Arpels',
  'van cleef and arpels': 'Van Cleef & Arpels',
  'annick goutal': 'Annick Goutal',
  'goutal': 'Annick Goutal',
  'l artisan parfumeur': "L'Artisan Parfumeur",
  "l'artisan parfumeur": "L'Artisan Parfumeur",
  'acdf': 'Acqua di Parma',
  'nobile 1942': 'Nobile 1942',
  'profumum roma': 'Profumum Roma',
  'hiram green': 'Hiram Green',
  'neela vermeire': 'Neela Vermeire',
  'slumberhouse': 'Slumberhouse',
  'papillon art perfume': 'Papillon Art Perfume',
  'papillon': 'Papillon Art Perfume',
  'penhaligon\'s': "Penhaligon's",
  'maison francis kurkdjian': 'Maison Francis Kurkdjian',
  'parfums de marly': 'Parfums de Marly',
  'dolce & gabbana': 'Dolce & Gabbana',
  'van cleef & arpels': 'Van Cleef & Arpels',
  'etat libre d\'orange': "Etat Libre d'Orange",
  'goldfield & banks': 'Goldfield & Banks',
};

function normalizeBrand(datasetBrand) {
  if (!datasetBrand) return null;
  const nk = normStrict(datasetBrand);
  if (brandCanonical[nk]) return brandCanonical[nk];
  // Title-case direct match
  return null;
}

// ─── EXISTING RECORDS ─────────────────────────────────────────────────
const existing = loadExisting();
const perfumes = existing.perfumes;
console.log('Existing: ' + perfumes.length + ' records, ' + [...new Set(perfumes.map(p => p.brand))].length + ' brands');

const existingKeys = new Set(perfumes.map(p => normStrict(p.brand) + '|' + normStrict(p.name)));

// ─── STREAM JSONL AND FILTER ──────────────────────────────────────────
const allNewRecords = [];
const brandMatchCounts = {};
let totalProcessed = 0;

function buildRecord(r) {
  const canonicalBrand = normalizeBrand(r.brand_name);
  if (!canonicalBrand) return null;

  // Generate name, stripping brand prefix
  let name = (r.perfume_name || '').trim();
  if (!name) return null;

  // Build notes array (top + middle + base, all lowercase)
  const noteSet = new Set();
  const allNoteGroups = [r.top_notes, r.middle_notes, r.base_notes];
  for (const group of allNoteGroups) {
    if (Array.isArray(group)) {
      for (const n of group) {
        if (n && typeof n === 'string') noteSet.add(n.toLowerCase().trim());
      }
    }
  }
  // Also add accords as notes
  if (Array.isArray(r.main_accords)) {
    for (const a of r.main_accords) {
      if (a && typeof a === 'string') noteSet.add(a.toLowerCase().trim());
    }
  }
  const notes = [...noteSet];

  // Strength from rating (0-10 scale)
  let strength = 7;
  if (r.rating !== null && r.rating !== undefined) {
    strength = Math.min(10, Math.max(1, Math.round(r.rating)));
  }

  // Gender: not in dataset, default to Unisex
  const gender = 'Unisex';

  // Dedup check
  const key = normStrict(canonicalBrand) + '|' + normStrict(name);
  if (existingKeys.has(key)) return null;

  const rec = {
    brand: canonicalBrand,
    name: name,
    shortName: name,
    notes: notes,
    strength: strength,
    gender: gender,
    source: 'parfumo_tidytuesday (Parfumo) via HuggingFace dataset'
  };

  // Add shopUrl if source_url available
  if (r.source_url) {
    rec.shopUrl = r.source_url;
  }

  return rec;
}

// ─── MAIN PROCESSING ─────────────────────────────────────────────────
const rl = readline.createInterface({
  input: fs.createReadStream(JSONL_PATH, 'utf8'),
  crlfDelay: Infinity
});

rl.on('line', (line) => {
  if (!line.trim()) return;
  totalProcessed++;
  try {
    const r = JSON.parse(line);
    const rec = buildRecord(r);
    if (rec) {
      allNewRecords.push(rec);
      const b = rec.brand;
      brandMatchCounts[b] = (brandMatchCounts[b] || 0) + 1;
    }
  } catch (e) {
    // skip malformed lines
  }
});

rl.on('close', () => {
  console.log('Processed ' + totalProcessed + ' records from JSONL');
  console.log('Matched ' + allNewRecords.length + ' new records for known brands');
  console.log('');
  console.log('Matches by brand:');
  const sorted = Object.entries(brandMatchCounts).sort((a, b) => b[1] - a[1]);
  for (const [b, c] of sorted) {
    console.log('  ' + b.padEnd(35) + c);
  }
  console.log('');
  console.log('Total new records: ' + allNewRecords.length);

  // Write full output
  fs.writeFileSync(path.join(OUTPUT_DIR, 'all_new_records.json'), JSON.stringify(allNewRecords, null, 2), 'utf8');
  console.log('Written to output-446/all_new_records.json');
});
