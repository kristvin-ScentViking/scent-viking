const fs = require('fs');
const path = require('path');

// ─── PATHS ────────────────────────────────────────────────────────────
const PERFUMES_PATH = path.join(__dirname, 'www', 'assets', 'data', 'perfumes.js');
const OUTPUT_DIR = path.join(__dirname, 'output-446');

// ─── NORMALIZATION ─────────────────────────────────────────────────────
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

// ─── CONCENTRATION TERMS ──────────────────────────────────────────────
const concTerms = [
  'extrait de parfum', 'eau de toilette', 'eau de parfum', 'eau de cologne',
  'edp intense', 'edt intense', 'edp', 'edt', 'parfum de toilette',
  'pure parfum', 'extrait', 'elixir', 'cologne', 'eau fraiche', 'eau fra\u00eeche',
  'intense', 'extreme', 'absolu', 'absolue', 'exclusif', 'concentree',
  'lotion apr\u00e8s rasage', 'after shave lotion', 'parfum cheveux',
];
function stripConc(name) {
  if (!name) return name;
  let n = ' ' + name + ' ';
  for (const t of concTerms) {
    const re = new RegExp('\\s' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s', 'gi');
    n = n.replace(re, ' ');
  }
  return n.replace(/\s+/g, ' ').trim();
}

// ─── CLEAN NAME ────────────────────────────────────────────────────────
function cleanName(name, brand) {
  if (!name) return '';
  let n = name.trim();

  // Strip brand prefix if at start
  if (brand) {
    const bl = brand.toLowerCase();
    const nl = n.toLowerCase();
    if (nl.startsWith(bl)) {
      n = n.substring(brand.length).replace(/^[\s,;:\-–—|/]+/, '').trim() || n;
    }
    // Also strip brand from within the name
    const re = new RegExp('\\s' + brand.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s', 'gi');
    n = n.replace(re, ' ').trim();
  }

  // Strip years (4 digits)
  n = n.replace(/\s\d{4}\s/g, ' ').trim();

  // Strip concentration terms
  n = stripConc(n);

  // Remove trailing brand mention
  if (brand) {
    const trailingRe = new RegExp('\\s' + brand.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$', 'i');
    n = n.replace(trailingRe, '').trim();
  }

  return n || name.trim();
}

// ─── LOAD EXISTING ─────────────────────────────────────────────────────
function loadExisting() {
  const raw = fs.readFileSync(PERFUMES_PATH, 'utf8');
  const perfStart = raw.indexOf('[');
  const perfEnd = raw.indexOf('];');
  if (perfStart < 0 || perfEnd < 0) throw new Error('Could not parse perfumes.js');
  const perfumes = JSON.parse(raw.substring(perfStart, perfEnd + 1));
  return { perfumes, raw, header: raw.substring(0, perfStart) };
}

const existing = loadExisting();
const perfumes = existing.perfumes;
const existingKeys = new Set(perfumes.map(p => normStrict(p.brand) + '|' + normStrict(p.name)));
const seenKeys = new Set(); // within this import batch

// ─── BRAND CANONICAL (same as before) ──────────────────────────────────
const brandCanonical = {
  'mfk': 'Maison Francis Kurkdjian', 'maison francis kurkdjian': 'Maison Francis Kurkdjian',
  'ysl': 'Yves Saint Laurent', 'yves saint laurent': 'Yves Saint Laurent',
  'viktor rolf': 'Viktor & Rolf', 'viktorandrolf': 'Viktor & Rolf', 'viktor&rolf': 'Viktor & Rolf',
  'armani': 'Giorgio Armani', 'giorgio armani': 'Giorgio Armani', 'emporio armani': 'Emporio Armani',
  'dolce gabbana': 'Dolce & Gabbana', 'dolce&gabbana': 'Dolce & Gabbana', 'dolceandgabbana': 'Dolce & Gabbana',
  'bond no9': 'Bond No.9', 'bond no.9': 'Bond No.9',
  'jo malone': 'Jo Malone', 'jo malone london': 'Jo Malone',
  'penhaligons': "Penhaligon's", 'penhaligon': "Penhaligon's",
  'marc antoine barrois': 'Marc-Antoine Barrois',
  'by kilian': 'Kilian', 'kilian paris': 'Kilian', 'kilian': 'Kilian',
  'initio parfums prives': 'Initio', 'initio': 'Initio',
  'nishane': 'Nishane', 'roja parfums': 'Roja', 'roja dove': 'Roja',
  'frederic malle': 'Frederic Malle', 'editions de parfums frederic malle': 'Frederic Malle',
  'le labo': 'Le Labo', 'diptyque': 'Diptyque', 'byredo': 'Byredo',
  'mancera': 'Mancera', 'montale': 'Montale', 'xerjoff': 'Xerjoff',
  'amouage': 'Amouage', 'tiziana terenzi': 'Tiziana Terenzi',
  'creed': 'Creed', 'ajmal': 'Ajmal',
  'lattafa': 'Lattafa', 'lattafa perfumes': 'Lattafa',
  'afnan': 'Afnan', 'armaf': 'Armaf', 'rasasi': 'Rasasi',
  'swiss arabian': 'Swiss Arabian',
  'al haramain': 'Al Haramain', 'al haramain perfumes': 'Al Haramain',
  'paris corner': 'Paris Corner', 'maison alhambra': 'Maison Alhambra',
  'fragrance world': 'Fragrance World', 'french avenue': 'French Avenue',
  'khadlaj': 'Khadlaj', 'superz': 'Superz', 'zimaya': 'Zimaya',
  'rayhaan': 'Rayhaan', 'volare': 'Volar\u00e9',
  'juliette has a gun': 'Juliette Has A Gun', 'jhag': 'Juliette Has A Gun',
  'essential parfums': 'Essential Parfums', 'parfums de marly': 'Parfums de Marly',
  'bdk parfums': 'BDK Parfums', 'ex nihilo': 'Ex Nihilo',
  'memo paris': 'Memo Paris', 'maison crivelli': 'Maison Crivelli',
  'maison margiela': 'Maison Margiela', 'replica': 'Maison Margiela',
  'narciso rodriguez': 'Narciso Rodriguez', 'carolina herrera': 'Carolina Herrera',
  'paco rabanne': 'Paco Rabanne', 'jean paul gaultier': 'Jean Paul Gaultier',
  'calvin klein': 'Calvin Klein', 'hugo boss': 'Hugo Boss', 'boss': 'Hugo Boss',
  'burberry': 'Burberry', 'versace': 'Versace',
  'valentino': 'Valentino', 'valentino parfums': 'Valentino',
  'givenchy': 'Givenchy', 'gucci': 'Gucci', 'prada': 'Prada',
  'hermes': 'Hermes', 'herm\u00e8s': 'Hermes',
  'bvlgari': 'Bvlgari', 'bulgari': 'Bvlgari',
  'montblanc': 'Montblanc', 'mugler': 'Mugler', 'thierry mugler': 'Mugler',
  'kenzo': 'Kenzo', 'issey miyake': 'Issey Miyake',
  'lacoste': 'Lacoste', 'diesel': 'Diesel', 'azzaro': 'Azzaro',
  'davidoff': 'Davidoff', 'ralph lauren': 'Ralph Lauren',
  'marc jacobs': 'Marc Jacobs', 'michael kors': 'Michael Kors',
  'jimmy choo': 'Jimmy Choo', 'coach': 'Coach',
  'bentley': 'Bentley', 'mercedes benz': 'Mercedes-Benz', 'mercedes-benz': 'Mercedes-Benz',
  'ferrari': 'Ferrari', 'loewe': 'Loewe', 'tom ford': 'Tom Ford',
  'chanel': 'Chanel', 'dior': 'Dior', 'guerlain': 'Guerlain',
  'lanc\u00f4me': 'Lanc\u00f4me', 'lancome': 'Lanc\u00f4me', 'kayali': 'Kayali',
  'sol de janeiro': 'Sol de Janeiro', 'clarins': 'Clarins',
  'santa maria novella': 'Santa Maria Novella', 'acqua di parma': 'Acqua di Parma',
  'serge lutens': 'Serge Lutens',
  'etat libre d orange': "Etat Libre d'Orange", "etat libre d'orange": "Etat Libre d'Orange",
  'zoologist': 'Zoologist', 'imaginary authors': 'Imaginary Authors',
  'vilhelm parfumerie': 'Vilhelm Parfumerie', 'commodity': 'Commodity',
  'histoires de parfums': 'Histoires de Parfums',
  'goldfield banks': 'Goldfield & Banks', 'electimuss': 'Electimuss',
  'clive christian': 'Clive Christian', 'thameen': 'Thameen',
  'argos': 'Argos', 'mind games': 'Mind Games',
  'simone andreoli': 'Simone Andreoli', 'sora dora': 'Sora Dora',
  'floraiku': 'Floraiku', 'clean reserve': 'Clean Reserve',
  'ellis brooklyn': 'Ellis Brooklyn', 'phlur': 'Phlur', 'glossier': 'Glossier',
  'dedcool': 'DedCool', 'liis': 'Liis', 'the 7 virtues': 'The 7 Virtues',
  'rosie jane': 'Rosie Jane', 'by rosie jane': 'Rosie Jane', 'boy smells': 'Boy Smells',
  'arabian oud': 'Arabian Oud', 'abdul samad al qurashi': 'Abdul Samad Al Qurashi',
  'ahmed al maghribi': 'Ahmed Al Maghribi', 'ibrahim al qurashi': 'Ibrahim Al Qurashi',
  'reef': 'Reef', 'gissah': 'Gissah', 'al wataniah': 'Al Wataniah',
  'riiffs': 'Riiffs', 'sapil': 'Sapil', 'ard al zaafaran': 'Ard Al Zaafaran',
  'nabeel': 'Nabeel', 'al rehab': 'Al Rehab', 'orientica': 'Orientica',
  'anfar': 'Anfar', 'my perfumes': 'My Perfumes', 'emper': 'Emper',
  'le chameau': 'Le Chameau', 'gulf orchid': 'Gulf Orchid',
  'grandeur': 'Grandeur', 'flavia': 'Flavia', 'sterling': 'Sterling',
  'bharara': 'Bharara', 'junaid': 'Junaid', 'taif al emarat': 'Taif Al Emarat',
  'atyab al marshoud': 'Atyab Al Marshoud', 'oudh al anfar': 'Oudh Al Anfar',
  'al majed oud': 'Al Majed Oud', 'boadicea the victorious': 'Boadicea the Victorious',
  'nasomatto': 'Nasomatto', 'orto parisi': 'Orto Parisi', 'kajal': 'Kajal',
  'fugazzi': 'Fugazzi', 'vince camuto': 'Vince Camuto',
  'elizabeth arden': 'Elizabeth Arden', 'revlon': 'Revlon', 'avon': 'Avon',
  'widian': 'Widian', 'sospiro': 'Sospiro',
  'stephanel humbert lucas': 'Stephane Humbert Lucas', 'matiere premiere': 'Matiere Premiere',
  'lalique': 'Lalique', 'cartier': 'Cartier',
  'van cleef & arpels': 'Van Cleef & Arpels', 'van cleef and arpels': 'Van Cleef & Arpels',
  'annick goutal': 'Annick Goutal', 'goutal': 'Annick Goutal',
  'l artisan parfumeur': "L'Artisan Parfumeur", "l'artisan parfumeur": "L'Artisan Parfumeur",
  'nobile 1942': 'Nobile 1942', 'profumum roma': 'Profumum Roma',
  'hiram green': 'Hiram Green', 'neela vermeire': 'Neela Vermeire',
  'slumberhouse': 'Slumberhouse', 'papillon art perfume': 'Papillon Art Perfume',
  'papillon': 'Papillon Art Perfume', 'bottega veneta': 'Bottega Veneta',
  'etoile': 'Etoile', 'the different company': 'The Different Company',
};
function normalizeBrand(db) {
  if (!db) return null;
  return brandCanonical[normStrict(db)] || null;
}

// ─── COLLECT ALL VALID RECORDS ─────────────────────────────────────────
const records = [];
const brandCounts = {};

const rl = require('readline').createInterface({
  input: fs.createReadStream('C:\\Users\\Notandi\\AppData\\Local\\Temp\\opencode\\perfume_data.jsonl', 'utf8'),
  crlfDelay: Infinity
});

rl.on('line', (line) => {
  if (!line.trim()) return;
  try {
    const r = JSON.parse(line);
    const canonicalBrand = normalizeBrand(r.brand_name);
    if (!canonicalBrand) return;

    let name = (r.perfume_name || '').trim();
    if (!name) return;

    // Clean name
    name = cleanName(name, canonicalBrand);
    if (!name || name.length < 2) return;

    // Dedup
    const key = normStrict(canonicalBrand) + '|' + normStrict(name);
    if (existingKeys.has(key) || seenKeys.has(key)) return;
    seenKeys.add(key);

    // Notes
    const noteSet = new Set();
    for (const group of [r.top_notes, r.middle_notes, r.base_notes]) {
      if (Array.isArray(group)) {
        for (const n of group) {
          if (n && typeof n === 'string') noteSet.add(n.toLowerCase().trim());
        }
      }
    }
    if (Array.isArray(r.main_accords)) {
      for (const a of r.main_accords) {
        if (a && typeof a === 'string') noteSet.add(a.toLowerCase().trim());
      }
    }

    // Strength from rating
    let strength = 7;
    if (r.rating !== null && r.rating !== undefined && r.rating > 0) {
      strength = Math.min(10, Math.max(1, Math.round(r.rating)));
    }

    const rec = {
      brand: canonicalBrand,
      name: name,
      shortName: name,
      notes: [...noteSet],
      strength: strength,
      gender: 'Unisex',
      source: 'parfumo_tidytuesday (Parfumo) via HuggingFace dataset',
      _noteCount: noteSet.size,
      _rating: r.rating,
      _year: r.release_year
    };
    if (r.source_url) rec.shopUrl = r.source_url;

    records.push(rec);
    brandCounts[canonicalBrand] = (brandCounts[canonicalBrand] || 0) + 1;
  } catch (e) {}
});

rl.on('close', () => {
  console.log('Total valid non-duplicate records: ' + records.length);
  console.log('Brands represented: ' + Object.keys(brandCounts).length);

  // Sort by note count descending (quality proxy)
  records.sort((a, b) => b._noteCount - a._noteCount || (b._rating || 0) - (a._rating || 0));

  // Remove internal fields
  const clean = records.map(({_noteCount, _rating, _year, ...rest}) => rest);

  // Save all
  fs.writeFileSync(path.join(OUTPUT_DIR, 'new_records_clean.json'), JSON.stringify(clean, null, 2), 'utf8');

  // Per-brand breakdown
  const sorted = Object.entries(brandCounts).sort((a, b) => b[1] - a[1]);
  console.log('');
  for (const [b, c] of sorted) {
    console.log('  ' + b.padEnd(35) + c);
  }

  // Top 20 records preview
  console.log('\nTop 20 records (highest note count):');
  clean.slice(0, 20).forEach((r, i) => {
    console.log('  ' + (i+1) + '. [' + r.brand + '] ' + r.name + ' (' + r.notes.length + ' notes, strength ' + r.strength + ')');
  });

  console.log('\nTotal clean records for import: ' + clean.length);
  fs.writeFileSync(path.join(OUTPUT_DIR, 'new_records_count.txt'), String(clean.length), 'utf8');
});
