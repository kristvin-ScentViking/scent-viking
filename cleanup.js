const fs = require('fs');
const path = require('path');

const raw = fs.readFileSync(path.join(__dirname, 'www', 'assets', 'data', 'perfumes.js'), 'utf8');
const perfumesMatch = raw.match(/var perfumes = window\.perfumes = (\[[\s\S]*?\]);/);
const perfumes = JSON.parse(perfumesMatch[1]);
const recipesMatch = raw.match(/var recipes = window\.recipes = (\[[\s\S]*?\]);/);
const originalRecipes = recipesMatch ? JSON.parse(recipesMatch[1]) : [];

// ─── MOJIBAKE REPAIR ──────────────────────────────────────────────
// Fix UTF-8 bytes misinterpreted as Latin-1 (e.g. Ã² -> ò, Ã© -> é)
function fixMojibake(s) {
  if (!s || typeof s !== 'string') return s;
  return s.replace(/[\u00C2-\u00DF][\u0080-\u00BF]/g, function(m) {
    const hi = m.charCodeAt(0);
    const lo = m.charCodeAt(1);
    return String.fromCharCode(((hi & 0x1F) << 6) | (lo & 0x3F));
  });
}

function fixMojibakeDeep(obj) {
  if (typeof obj === 'string') return fixMojibake(obj);
  if (Array.isArray(obj)) return obj.map(fixMojibakeDeep);
  if (obj && typeof obj === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(obj)) out[k] = fixMojibakeDeep(v);
    return out;
  }
  return obj;
}

// Apply mojibake fix to all records
perfumes.forEach((p, i) => {
  perfumes[i] = fixMojibakeDeep(p);
});

const originalCount = perfumes.length;
const toRemove = new Set();
const idRedirects = {};
const mergeLog = [];
const invalidLog = [];
const brandChanges = [];

function norm(s) {
  if (!s) return '';
  return s.toString().toLowerCase()
    .replace(/[\u2019\u2018\u201a\u2039\u203a]/g, "'")
    .replace(/[\u201c\u201d\u201e\u00ab\u00bb]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u00ae\u2122]/g, '')
    .replace(/&/g, 'and')
    // Decompose accented chars to base + combining
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .replace(/[^\w\s'-]/g, '')
    .trim();
}

function normStrict(s) {
  return norm(s).replace(/[\s'-]/g, '');
}

// ─── BRAND ALIASES ────────────────────────────────────────────────
const brandCanonical = {
  'maison francis kurkdjian': 'Maison Francis Kurkdjian',
  'mfk': 'Maison Francis Kurkdjian',
  'yves saint laurent': 'Yves Saint Laurent',
  'ysl': 'Yves Saint Laurent',
  'viktorandrolf': 'Viktor & Rolf',
  'viktor and rolf': 'Viktor & Rolf',
  'viktor&rolf': 'Viktor & Rolf',
  'armani': 'Giorgio Armani',
  'penhaligons': "Penhaligon's",
  'penhaligon': "Penhaligon's",
  'dolce gabbana': 'Dolce & Gabbana',
  'dolceandgabbana': 'Dolce & Gabbana',
  'marc antoine barrois': 'Marc-Antoine Barrois',
  'bond no9': 'Bond No.9',
  'bond no.9': 'Bond No.9',
  'stephane humbert lucas': 'Stephane Humbert Lucas',
  'ellis brooklyn': 'Ellis Brooklyn',
};

// Abbreviations for each canonical brand (used for name stripping)
const brandAbbrevs = {
  'Maison Francis Kurkdjian': ['MFK'],
  'Yves Saint Laurent': ['YSL'],
  'Viktor & Rolf': ['Viktor&Rolf'],
};

// Concentration terms (longest first for greedy matching)
const concTerms = [
  'extrait de parfum', 'eau de toilette', 'eau de parfum', 'eau de cologne',
  'edt', 'edp', 'parfum', 'pure parfum', 'extrait', 'elixir',
  'cologne', 'eau fraiche', 'eau fraîche', 'intense', 'extreme',
  'absolu', 'absolue', 'exclusif', 'concentree',
];

function extractConc(name) {
  if (!name) return null;
  const nn = ' ' + name.toLowerCase().replace(/[^a-z0-9 ]/g, ' ') + ' ';
  for (const term of concTerms) {
    if (nn.includes(' ' + term + ' ')) return term.charAt(0).toUpperCase() + term.slice(1);
  }
  return null;
}

function stripPrefix(name, prefix) {
  if (!name || !prefix) return name;
  const nl = name.toLowerCase();
  const pl = prefix.toLowerCase();
  if (nl.startsWith(pl)) {
    return name.substring(prefix.length).replace(/^[\s,;:\-–—|/]+/, '').trim() || name;
  }
  return name;
}

function stripAllBrandPrefixes(name, brand) {
  let result = name;
  // Try current brand
  result = stripPrefix(result, brand);
  // Try known abbreviations
  if (brandAbbrevs[brand]) {
    for (const ab of brandAbbrevs[brand]) {
      const alt = stripPrefix(result, ab);
      if (alt !== result) { result = alt; break; }
    }
  }
  return result;
}

// ─── STEP 1: COMPUTE STRIPPED NAMES (before brand change) ────────
perfumes.forEach((p, i) => {
  p._origBrand = p.brand;
  p._origName = p.name;
  p._strippedOrig = stripPrefix(p.name, p.brand);
  // Also try known abbrevs of original brand
  const ob = p.brand;
  for (const [canon, abbrs] of Object.entries(brandAbbrevs)) {
    if (abbrs.includes(ob)) {
      const alt = stripPrefix(p._strippedOrig, canon);
      if (alt !== p._strippedOrig) { p._strippedOrig = alt; break; }
    }
  }
});

// ─── STEP 2: BRAND NORMALIZATION ──────────────────────────────────
perfumes.forEach(p => {
  const nk = normStrict(p.brand);
  if (brandCanonical[nk] && brandCanonical[nk] !== p.brand) {
    brandChanges.push({ from: p.brand, to: brandCanonical[nk] });
    p.brand = brandCanonical[nk];
  }
  if (p.brand === 'Viktor&Rolf') {
    brandChanges.push({ from: 'Viktor&Rolf', to: 'Viktor & Rolf' });
    p.brand = 'Viktor & Rolf';
  }
});

// ─── STEP 3: STRIP BRAND FROM NAMES (with abbrevs) ────────────────
perfumes.forEach(p => {
  p._strippedName = stripAllBrandPrefixes(p.name, p.brand);
  // If brand was normalized (e.g. Armani -> Giorgio Armani),
  // also try stripping the original brand prefix from the name
  if (p._origBrand !== p.brand) {
    const altName = stripAllBrandPrefixes(p.name, p._origBrand);
    if (altName !== p.name && altName.length <= p._strippedName.length) {
      p._strippedName = altName;
    }
  }
  p._conc = extractConc(p._strippedName);
  p._normBrand = norm(p.brand);
  p._normName = norm(p._strippedName);
  p._fullKey = p._normBrand + '|' + p._normName;
  p._id = perfumes.indexOf(p);
});

// ─── STEP 4: FIND STRICT DUPLICATES ───────────────────────────────
const seen = new Map();
perfumes.forEach((p, i) => {
  if (!seen.has(p._fullKey)) seen.set(p._fullKey, []);
  seen.get(p._fullKey).push(i);
});

const strictDups = [];
for (const [key, indices] of seen) {
  if (indices.length > 1) strictDups.push({ key, indices });
}

// ─── STEP 5: MERGE DUPLICATES ─────────────────────────────────────
function score(p) {
  return (p.brand ? 10 : 0) + (p.name ? 10 : 0) +
    (p.imageUrl ? 8 : p.image ? 3 : 0) +
    (p.shopUrl ? 4 : 0) + (p.source ? 2 : 0) +
    ((p.notes && p.notes.length > 3) ? 5 : (p.notes && p.notes.length > 0) ? 2 : 0) +
    (p.gender ? 1 : 0) + (p.strength !== undefined ? 1 : 0);
}

strictDups.forEach(group => {
  const scored = group.indices.map(i => ({ idx: i, score: score(perfumes[i]), rec: perfumes[i] }));
  scored.sort((a, b) => b.score - a.score);
  const master = scored[0];
  const dups = scored.slice(1);
  
  dups.forEach(d => {
    const m = perfumes[master.idx];
    const dd = perfumes[d.idx];
    if (!m.imageUrl && dd.imageUrl) m.imageUrl = dd.imageUrl;
    if (!m.image && dd.image && !m.imageUrl) m.image = dd.image;
    if (!m.shopUrl && dd.shopUrl) m.shopUrl = dd.shopUrl;
    if (!m.source && dd.source) m.source = dd.source;
    if (!m.gender && dd.gender) m.gender = dd.gender;
    if (m.strength === undefined && dd.strength !== undefined) m.strength = dd.strength;
    if (dd.notes && dd.notes.length > 0) {
      const existing = new Set((m.notes || []).map(n => n.trim().toLowerCase()));
      dd.notes.forEach(n => {
        const nk = n.trim().toLowerCase();
        if (nk && !existing.has(nk)) {
          existing.add(nk);
          if (!m.notes) m.notes = [];
          m.notes.push(n.trim());
        }
      });
    }
    toRemove.add(d.idx);
    idRedirects[d.idx] = master.idx;
    mergeLog.push({ removed: `${dd.brand} ${dd._origName}`, kept: `${m.brand} ${m._origName}`, reason: 'exact duplicate' });
  });
});

// ─── STEP 5b: ALIAS-BASED DUPLICATE DETECTION ─────────────────────
// Known transliteration variants and product aliases per brand
const brandNameAliases = {
  'Lattafa': [
    ['Qaed Al Fursan', "Qaa'ed Al Fursan"],
    ['Qaed Al Fursan Unlimited', "Qaa'ed Al Fursan Unlimited"],
  ],
};

function findAliasGroup(brand, name) {
  const aliases = brandNameAliases[brand];
  if (!aliases) return null;
  const nn = norm(name);
  for (const group of aliases) {
    const nGroup = group.map(a => norm(a));
    // Check if name is part of any group
    const idx = nGroup.indexOf(nn);
    if (idx >= 0) {
      // Map all members to the first alias (canonical form)
      const canonical = norm(group[0]);
      return canonical !== nn ? { canonical: group[0], canonicalNorm: canonical } : null;
    }
  }
  return null;
}

// Use alias info to find and merge duplicates
aliasDups: for (const [brand, aliases] of Object.entries(brandNameAliases)) {
  const brandRecords = perfumes.filter((p, i) => !toRemove.has(i) && p.brand === brand);
  const aliasGroups = new Map();
  brandRecords.forEach((p, i) => {
    const nn = norm(p.name);
    // Check if this name appears as an alias (non-canonical form)
    for (const group of aliases) {
      const nGroup = group.map(a => norm(a));
      const idx = nGroup.indexOf(nn);
      if (idx >= 0) {
        const canonicalNorm = norm(group[0]);
        if (!aliasGroups.has(canonicalNorm)) aliasGroups.set(canonicalNorm, { canonicalName: group[0], members: [] });
        aliasGroups.get(canonicalNorm).members.push(p);
        break;
      }
    }
  });
  for (const [cn, group] of aliasGroups) {
    if (group.members.length > 1) {
      // Score and merge
      const scored = group.members.map(p => ({ rec: p, score: score(p) }));
      scored.sort((a, b) => b.score - a.score);
      const master = scored[0];
      const dups = scored.slice(1);
      // Rename master to canonical form
      master.rec.name = group.canonicalName;
      master.rec.shortName = group.canonicalName;
      dups.forEach(d => {
        const i = perfumes.indexOf(d.rec);
        const mi = perfumes.indexOf(master.rec);
        if (!toRemove.has(i)) {
          const m = master.rec;
          const dd = d.rec;
          if (!m.imageUrl && dd.imageUrl) m.imageUrl = dd.imageUrl;
          if (!m.image && dd.image && !m.imageUrl) m.image = dd.image;
          if (!m.shopUrl && dd.shopUrl) m.shopUrl = dd.shopUrl;
          if (!m.source && dd.source) m.source = dd.source;
          if (!m.gender && dd.gender) m.gender = dd.gender;
          if (m.strength === undefined && dd.strength !== undefined) m.strength = dd.strength;
          if (dd.notes && dd.notes.length > 0) {
            const existing = new Set((m.notes || []).map(n => n.trim().toLowerCase()));
            dd.notes.forEach(n => {
              const nk = n.trim().toLowerCase();
              if (nk && !existing.has(nk)) {
                existing.add(nk);
                if (!m.notes) m.notes = [];
                m.notes.push(n.trim());
              }
            });
          }
          toRemove.add(i);
          idRedirects[i] = mi;
          mergeLog.push({ removed: `${dd.brand} ${dd._origName}`, kept: `${m.brand} ${m._origName}`, reason: 'alias duplicate' });
        }
      });
    }
  }
}

// ─── STEP 6: REMOVE INVALID / PLACEHOLDER ─────────────────────────
perfumes.forEach((p, i) => {
  if (toRemove.has(i)) return;
  const nn = norm(p.name || '');
  const bn = norm(p.brand || '');
  if (!bn && !nn) { toRemove.add(i); invalidLog.push({ i, reason: 'Missing brand and name' }); return; }
  if (/^(test|sample|placeholder|unknown|demo|example|testing|deleted)\s*$/i.test(nn)) { toRemove.add(i); invalidLog.push({ i, reason: 'Placeholder name', name: p.name }); return; }
  if (/^https?:\/\//i.test(nn)) { toRemove.add(i); invalidLog.push({ i, reason: 'URL as name', name: p.name }); return; }
  if (nn.length < 2) { toRemove.add(i); invalidLog.push({ i, reason: 'Name too short', name: p.name }); return; }
});

// ─── STEP 7: FINAL NAME / SHORTNAME ───────────────────────────────
perfumes.forEach((p, i) => {
  if (toRemove.has(i)) return;
  p.name = p._strippedName;
  p.shortName = p._strippedName;
});

// ─── STEP 8: DEDUP NOTES WITHIN RECORDS ───────────────────────────
perfumes.forEach((p, i) => {
  if (toRemove.has(i)) return;
  if (p.notes && Array.isArray(p.notes)) {
    const seen = new Set();
    p.notes = p.notes.filter(n => {
      const k = n.trim().toLowerCase();
      if (!k || seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  }
});

// ─── BUILD FINAL ARRAY ────────────────────────────────────────────
let cleaned = perfumes.filter((p, i) => !toRemove.has(i));
cleaned = cleaned.map(p => {
  const o = {};
  if (p.brand) o.brand = p.brand;
  if (p.name) o.name = p.name;
  if (p.shortName) o.shortName = p.shortName;
  if (p.notes && p.notes.length > 0) o.notes = p.notes;
  if (p.strength !== undefined) o.strength = p.strength;
  if (p.gender) o.gender = p.gender;
  if (p.shopUrl) o.shopUrl = p.shopUrl;
  if (p.source) o.source = p.source;
  if (p.imageUrl) o.imageUrl = p.imageUrl;
  if (p.image) o.image = p.image;
  return o;
});

// ─── VALIDATION ────────────────────────────────────────────────────
const valErrors = [];
const valKeys = new Map();
cleaned.forEach((p, i) => {
  if (!p.brand) valErrors.push(`Record ${i}: missing brand`);
  if (!p.name) valErrors.push(`Record ${i}: missing name`);
  const key = norm(p.brand) + '|' + norm(p.name);
  if (valKeys.has(key)) valErrors.push(`Duplicate key "${key}" at indices ${valKeys.get(key)} and ${i}`);
  valKeys.set(key, i);
});

const brandCounts = {};
const genderCounts = {};
cleaned.forEach(p => {
  brandCounts[p.brand] = (brandCounts[p.brand] || 0) + 1;
  const g = p.gender || 'Unknown';
  genderCounts[g] = (genderCounts[g] || 0) + 1;
});

// Check MFK records specifically
const mfkRecords = cleaned.filter(p => p.brand === 'Maison Francis Kurkdjian');
console.log("=== MFK SAMPLE CHECK ===");
mfkRecords.forEach(p => console.log(`  ${p.name}`));

const yslRecords = cleaned.filter(p => p.brand === 'Yves Saint Laurent');
console.log("=== YSL SAMPLE CHECK ===");
yslRecords.forEach(p => console.log(`  ${p.name}`));

// ─── OUTPUT ────────────────────────────────────────────────────────
function generateJS(perfArray, recipes) {
  let out = '/* Scent Viking fragrance data. Cleaned in Build 3.1.445.\n';
  out += '   Brand normalization, deduplication and data cleanup. */\n';
  out += `window.svDataBuild = "Scent Viking Build 3.1.445 Clean Fragrance Library";\n`;
  out += `var perfumes = window.perfumes = ${JSON.stringify(perfArray)};\n`;
  out += `var recipes = window.recipes = ${JSON.stringify(recipes)};\n`;
  out += `try { window.svPerfumeDataCache = { build: window.svDataBuild, perfumes: window.perfumes, recipes: window.recipes }; } catch(e) {}\n`;
  out += `try { window.svPerfumeDataCount = perfumes.length; window.svRecipeDataCount = recipes.length; } catch(e) {}\n`;
  return out;
}

const newJS = generateJS(cleaned, originalRecipes);
fs.writeFileSync(path.join(__dirname, 'www', 'assets', 'data', 'perfumes.js'), newJS, 'utf8');

// ─── REPORT ────────────────────────────────────────────────────────
console.log(`
=== SCENT VIKING UPDATE 445 - CLEANUP REPORT ===

BEFORE: ${originalCount} records, 98 brands
AFTER:  ${cleaned.length} records, ${Object.keys(brandCounts).length} brands
REMOVED: ${originalCount - cleaned.length} (${mergeLog.length} merged + ${invalidLog.length} invalid/placeholder)

=== BRAND CHANGES ===
${[...new Set(brandChanges.map(c => `${c.from} -> ${c.to}`))].join('\n')}

=== MERGED DUPLICATES ===
${mergeLog.map(m => `  Removed: ${m.removed} -> Kept: ${m.kept} (${m.reason})`).join('\n')}

=== REMOVED INVALID ===
${invalidLog.map(m => `  [${m.i}] ${m.reason}${m.name ? ': "' + m.name + '"' : ''}`).join('\n')}

=== TOP BRANDS ===
${Object.entries(brandCounts).sort((a, b) => b[1] - a[1]).slice(0, 20).map(([b, c]) => `  ${b}: ${c}`).join('\n')}
Total: ${Object.keys(brandCounts).length} brands

=== GENDER ===
${Object.entries(genderCounts).sort((a, b) => b[1] - a[1]).map(([g, c]) => `  ${g}: ${c}`).join('\n')}

=== VALIDATION ===
${valErrors.length > 0 ? valErrors.join('\n') : 'All checks passed.'}
Pass: ${valErrors.length === 0 ? 'YES' : 'NO'}

File: ${fs.statSync(path.join(__dirname, 'www', 'assets', 'data', 'perfumes.js')).size} bytes
`);
