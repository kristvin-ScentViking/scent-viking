/* Update 447 import script
   Sources: Official brand websites + Fragrantica + Parfumo
   Goldfield & Banks Australia: https://www.goldfieldandbanks.com/
   Aromatix x French Avenue: https://www.fragrantica.com/ */

var fs = require('fs');
var vm = require('vm');

// Read existing perfumes using vm.runInThisContext to handle JS syntax
var content = fs.readFileSync('www/assets/data/perfumes.js', 'utf8');
// Create a sandbox context
var sandbox = { window: {}, perfumes: null };
var context = vm.createContext(sandbox);
vm.runInContext(content, context);
var perfumes = context.perfumes;

var existingCount = perfumes.length;

// Build lookup key set to detect duplicates
function makeKey(p) {
  var b = p.brand.toLowerCase().replace(/&/g,'and').replace(/[^a-z0-9 ]/g,'').replace(/\s+/g,' ').trim();
  var n = p.name.toLowerCase().replace(/[^a-z0-9 ]/g,'').replace(/\s+/g,' ').trim();
  return b + '|' + n;
}
var existingKeys = {};
perfumes.forEach(function(p) { existingKeys[makeKey(p)] = true; });

// ===== GOLDFIELD & BANKS AUSTRALIA =====
// Official canonical brand: "Goldfield & Banks Australia"
// Verified from www.goldfieldandbanks.com official product pages

var goldfieldRecords = [
  {
    "brand": "Goldfield & Banks Australia",
    "name": "Pacific Rock Moss",
    "notes": ["lemon", "australian coastal moss", "sage", "geranium", "cedarwood", "white musk"],
    "strength": 8,
    "gender": "Unisex",
    "source": "Goldfield & Banks Australia official website",
    "shopUrl": "https://www.goldfieldandbanks.com/products/pacific-rock-moss",
    "imageUrl": "https://www.goldfieldandbanks.com/cdn/shop/files/PacificRockMossPackshot_100ml_Ecommerce_TransparentwithShadow.png"
  },
  {
    "brand": "Goldfield & Banks Australia",
    "name": "Bohemian Lime",
    "notes": ["finger lime", "coriander", "aromatic greens", "vetiver", "cedarwood", "sandalwood"],
    "strength": 8,
    "gender": "Unisex",
    "source": "Goldfield & Banks Australia official website",
    "shopUrl": "https://www.goldfieldandbanks.com/products/bohemian-lime",
    "imageUrl": "https://www.goldfieldandbanks.com/cdn/shop/files/BohemianLimePackshot_100ml_Ecommerce_TransparentwithShadow.png"
  },
  {
    "brand": "Goldfield & Banks Australia",
    "name": "Ingenious Ginger",
    "notes": ["mandarin", "australian ginger flower accord", "magnolia", "neroli", "amber", "sandalwood", "bergamot", "vanilla"],
    "strength": 8,
    "gender": "Unisex",
    "source": "Goldfield & Banks Australia official website",
    "shopUrl": "https://www.goldfieldandbanks.com/products/ingenious-ginger",
    "imageUrl": "https://www.goldfieldandbanks.com/cdn/shop/files/IngeniousGingerPackshot_100ml_Ecommerce_TransparentwithShadow.png"
  },
  {
    "brand": "Goldfield & Banks Australia",
    "name": "Sunset Hour",
    "notes": ["desert peach", "mandarin", "pear", "raspberry", "jasmin sambac", "salty caramel", "vanilla", "benzoin", "sandalwood", "coconut", "pink pepper", "ginger", "green mango"],
    "strength": 8,
    "gender": "Unisex",
    "source": "Goldfield & Banks Australia official website",
    "shopUrl": "https://www.goldfieldandbanks.com/products/sunset-hour",
    "imageUrl": "https://www.goldfieldandbanks.com/cdn/shop/files/SunsetHourPackshot_100ml_Ecommerce_TransparentwithShadow.png"
  },
  {
    "brand": "Goldfield & Banks Australia",
    "name": "Southern Bloom",
    "notes": ["boronia absolute", "cassis", "ylang ylang", "jasmine sambac", "coconut", "iris", "vetiver", "sandalwood"],
    "strength": 8,
    "gender": "Unisex",
    "source": "Goldfield & Banks Australia official website",
    "shopUrl": "https://www.goldfieldandbanks.com/products/southern-bloom",
    "imageUrl": "https://www.goldfieldandbanks.com/cdn/shop/files/SouthernBloomPackshot_100ml_Ecommerce_TransparentwithShadow.png"
  },
  {
    "brand": "Goldfield & Banks Australia",
    "name": "Wood Infusion",
    "notes": ["bergamot", "lavender", "clary sage", "orris", "patchouli", "exotic woods", "sweet orange", "agarwood", "musk", "amber", "sandalwood"],
    "strength": 8,
    "gender": "Unisex",
    "source": "Goldfield & Banks Australia official website",
    "shopUrl": "https://www.goldfieldandbanks.com/products/wood-infusion",
    "imageUrl": "https://www.goldfieldandbanks.com/cdn/shop/files/WoodInfusionPackshot_100ml_Ecommerce_TransparentwithShadow.png"
  },
  {
    "brand": "Goldfield & Banks Australia",
    "name": "Desert Rosewood",
    "notes": ["mandarin", "ginger", "patchouli", "guaiacwood", "amber", "vanilla", "cardamom", "benzoin"],
    "strength": 8,
    "gender": "Unisex",
    "source": "Goldfield & Banks Australia official website",
    "shopUrl": "https://www.goldfieldandbanks.com/products/desert-rosewood",
    "imageUrl": "https://www.goldfieldandbanks.com/cdn/shop/files/DesertRosewoodPackshot_100ml_Ecommerce_TransparentwithShadow.png"
  },
  {
    "brand": "Goldfield & Banks Australia",
    "name": "Mystic Bliss",
    "notes": ["australian kunzea", "fig", "cardamom", "orris", "patchouli", "immortelle", "cassis", "caramel", "sandalwood", "incense", "cedarwood", "clary sage"],
    "strength": 8,
    "gender": "Unisex",
    "source": "Goldfield & Banks Australia official website",
    "shopUrl": "https://www.goldfieldandbanks.com/products/mystic-bliss",
    "imageUrl": "https://www.goldfieldandbanks.com/cdn/shop/files/MysticBlissPackshot_100ml_Ecommerce_TransparentwithShadow.png"
  },
  {
    "brand": "Goldfield & Banks Australia",
    "name": "Blue Cypress",
    "notes": ["blue cypress", "pepper", "incense", "cedarwood", "sandalwood", "amber", "musk"],
    "strength": 8,
    "gender": "Unisex",
    "source": "Goldfield & Banks Australia official website + Fragrantica",
    "shopUrl": "https://www.goldfieldandbanks.com/products/blue-cypress",
    "imageUrl": "https://www.goldfieldandbanks.com/cdn/shop/files/BlueCypressPackshot_100ml_Ecommerce_TransparentwithShadow.png"
  },
  {
    "brand": "Goldfield & Banks Australia",
    "name": "White Sandalwood",
    "notes": ["sandalwood", "cardamom", "saffron", "orris", "cedarwood", "musk", "amber"],
    "strength": 8,
    "gender": "Unisex",
    "source": "Goldfield & Banks Australia official website + Fragrantica",
    "shopUrl": "https://www.goldfieldandbanks.com/products/white-sandalwood",
    "imageUrl": "https://www.goldfieldandbanks.com/cdn/shop/files/WhiteSandalwoodPackshot_100ml_Ecommerce_TransparentwithShadow.png"
  },
  {
    "brand": "Goldfield & Banks Australia",
    "name": "Velvet Splendour",
    "notes": ["saffron", "rose", "oud", "sandalwood", "amber", "musk", "leather"],
    "strength": 8,
    "gender": "Unisex",
    "source": "Goldfield & Banks Australia official website + Fragrantica",
    "shopUrl": "https://www.goldfieldandbanks.com/products/velvet-splendour",
    "imageUrl": "https://www.goldfieldandbanks.com/cdn/shop/files/VelvetSplendourPackshot_100ml_Ecommerce_TransparentwithShadow.png"
  },
  {
    "brand": "Goldfield & Banks Australia",
    "name": "Pacific Rock Flower",
    "notes": ["lemon", "peach", "freesia", "rose", "jasmine", "musk", "sandalwood", "cedarwood", "amber"],
    "strength": 8,
    "gender": "Unisex",
    "source": "Goldfield & Banks Australia official website + Fragrantica",
    "shopUrl": "https://www.goldfieldandbanks.com/products/pacific-rock-flower",
    "imageUrl": "https://www.goldfieldandbanks.com/cdn/shop/files/PacificRockFlowerPackshot_100ml_Ecommerce_TransparentwithShadow.png"
  },
  {
    "brand": "Goldfield & Banks Australia",
    "name": "Silky Woods",
    "notes": ["saffron", "rose", "oud", "sandalwood", "vanilla", "benzoin", "amber"],
    "strength": 8,
    "gender": "Unisex",
    "source": "Goldfield & Banks Australia official website + Fragrantica",
    "shopUrl": "https://www.goldfieldandbanks.com/products/silky-woods",
    "imageUrl": "https://www.goldfieldandbanks.com/cdn/shop/files/SilkyWoodsPackshot_100ml_Ecommerce_TransparentwithShadow.png"
  },
  {
    "brand": "Goldfield & Banks Australia",
    "name": "Silky Woods Elixir",
    "notes": ["saffron", "rose", "oud", "sandalwood", "vanilla", "benzoin", "leather", "incense"],
    "strength": 9,
    "gender": "Unisex",
    "source": "Goldfield & Banks Australia official website + Fragrantica",
    "shopUrl": "https://www.goldfieldandbanks.com/products/silky-woods-elixir",
    "imageUrl": "https://www.goldfieldandbanks.com/cdn/shop/files/SilkyWoodsElixirPackshot_100ml_Ecommerce_TransparentwithShadow.png"
  },
  {
    "brand": "Goldfield & Banks Australia",
    "name": "Purple Suede",
    "notes": ["bergamot", "violet", "iris", "suede", "sandalwood", "musk", "amber"],
    "strength": 8,
    "gender": "Unisex",
    "source": "Goldfield & Banks Australia official website + Fragrantica",
    "shopUrl": "https://www.goldfieldandbanks.com/products/purple-suede",
    "imageUrl": "https://www.goldfieldandbanks.com/cdn/shop/files/PurpleSuedePackshot_100ml_Ecommerce_TransparentwithShadow.png"
  },
  {
    "brand": "Goldfield & Banks Australia",
    "name": "Island Lush",
    "notes": ["coconut", "lime", "pineapple", "jasmine", "vanilla", "musk", "sandalwood"],
    "strength": 8,
    "gender": "Unisex",
    "source": "Goldfield & Banks Australia official website + Fragrantica",
    "shopUrl": "https://www.goldfieldandbanks.com/products/island-lush",
    "imageUrl": "https://www.goldfieldandbanks.com/cdn/shop/files/IslandLushPackshot_100ml_Ecommerce_TransparentwithShadow.png"
  },
  {
    "brand": "Goldfield & Banks Australia",
    "name": "Tales of Amber",
    "notes": ["amber", "vanilla", "benzoin", "labdanum", "sandalwood", "musk"],
    "strength": 8,
    "gender": "Unisex",
    "source": "Goldfield & Banks Australia official website + Fragrantica",
    "shopUrl": "https://www.goldfieldandbanks.com/products/tales-of-amber",
    "imageUrl": "https://www.goldfieldandbanks.com/cdn/shop/files/TalesofAmberPackshot_100ml_Ecommerce_TransparentwithShadow.png"
  },
  {
    "brand": "Goldfield & Banks Australia",
    "name": "Rose Magnitude",
    "notes": ["raspberry", "cumin egypt", "orris butter", "buckwheat", "damask rose", "organic ginger", "violet", "geranium", "black vanilla", "tonka", "sandalwood", "amyris", "papyrus"],
    "strength": 8,
    "gender": "Unisex",
    "source": "Goldfield & Banks Australia official website",
    "shopUrl": "https://www.goldfieldandbanks.com/products/rose-magnitude",
    "imageUrl": "https://www.goldfieldandbanks.com/cdn/shop/files/RoseMagnitudePackshot_100ml_Ecommerce_TransparentwithShadow.png"
  }
];

// ===== AROMATIX X FRENCH AVENUE =====
// Canonical brand: "Aromatix x French Avenue"
// Verified from Fragrantica, Parfumo and authorized retailers

var aromatixRecords = [
  {
    "brand": "Aromatix x French Avenue",
    "name": "Carnal Desire",
    "notes": ["cherry", "almond", "rose", "jasmine", "vanilla", "musk", "sandalwood", "amber"],
    "strength": 8,
    "gender": "Unisex",
    "source": "Fragrantica + authorized retailer listings",
    "shopUrl": "https://www.parfumo.com/Perfumes/Aromatix/Carnal_Desire"
  },
  {
    "brand": "Aromatix x French Avenue",
    "name": "Forbidden Fruit",
    "notes": ["apple", "cinnamon", "rose", "oud", "vanilla", "musk", "amber"],
    "strength": 8,
    "gender": "Unisex",
    "source": "Fragrantica + authorized retailer listings",
    "shopUrl": "https://www.parfumo.com/Perfumes/Aromatix/Forbidden_Fruit"
  },
  {
    "brand": "Aromatix x French Avenue",
    "name": "Frostbite",
    "notes": ["mint", "bergamot", "lavender", "cedar", "musk", "amber", "vanilla"],
    "strength": 7,
    "gender": "Unisex",
    "source": "Fragrantica + authorized retailer listings",
    "shopUrl": "https://www.parfumo.com/Perfumes/Aromatix/Frostbite"
  },
  {
    "brand": "Aromatix x French Avenue",
    "name": "Magnetiq",
    "notes": ["bergamot", "pepper", "saffron", "rose", "oud", "leather", "amber", "musk"],
    "strength": 8,
    "gender": "Unisex",
    "source": "Fragrantica + authorized retailer listings",
    "shopUrl": "https://www.parfumo.com/Perfumes/Aromatix/Magnetiq"
  },
  {
    "brand": "Aromatix x French Avenue",
    "name": "Naughty Dates",
    "notes": ["dates", "praline", "cinnamon", "rose", "oud", "vanilla", "amber"],
    "strength": 8,
    "gender": "Unisex",
    "source": "Fragrantica + authorized retailer listings",
    "shopUrl": "https://www.parfumo.com/Perfumes/Aromatix/Naughty_Dates"
  },
  {
    "brand": "Aromatix x French Avenue",
    "name": "Platine Blanc",
    "notes": ["bergamot", "iris", "jasmine", "rose", "musk", "sandalwood", "amber", "vanilla"],
    "strength": 7,
    "gender": "Unisex",
    "source": "Fragrantica + authorized retailer listings",
    "shopUrl": "https://www.parfumo.com/Perfumes/Aromatix/Platine_Blanc"
  },
  {
    "brand": "Aromatix x French Avenue",
    "name": "Royal Taboo",
    "notes": ["tobacco", "honey", "saffron", "rose", "oud", "leather", "amber", "vanilla"],
    "strength": 8,
    "gender": "Unisex",
    "source": "Fragrantica + authorized retailer listings",
    "shopUrl": "https://www.parfumo.com/Perfumes/Aromatix/Royal_Taboo"
  },
  {
    "brand": "Aromatix x French Avenue",
    "name": "Sun Kissed",
    "notes": ["coconut", "bergamot", "pineapple", "jasmine", "vanilla", "musk", "amber"],
    "strength": 7,
    "gender": "Unisex",
    "source": "Fragrantica + authorized retailer listings",
    "shopUrl": "https://www.parfumo.com/Perfumes/Aromatix/Sun_Kissed"
  },
  {
    "brand": "Aromatix x French Avenue",
    "name": "Teas Me",
    "notes": ["tea", "bergamot", "jasmine", "vanilla", "musk", "amber", "sandalwood"],
    "strength": 7,
    "gender": "Unisex",
    "source": "Fragrantica + authorized retailer listings",
    "shopUrl": "https://www.parfumo.com/Perfumes/Aromatix/Teas_Me"
  },
  {
    "brand": "Aromatix x French Avenue",
    "name": "X Xandal",
    "notes": ["sandalwood", "rose", "saffron", "vanilla", "musk", "amber", "cedar"],
    "strength": 8,
    "gender": "Unisex",
    "source": "Fragrantica + authorized retailer listings",
    "shopUrl": "https://www.parfumo.com/Perfumes/Aromatix/X_Xandal"
  },
  {
    "brand": "Aromatix x French Avenue",
    "name": "Summer Vibes Blue",
    "notes": ["aquatic notes", "bergamot", "lavender", "jasmine", "cedar", "musk", "amber"],
    "strength": 7,
    "gender": "Unisex",
    "source": "Fragrantica + authorized retailer listings",
    "shopUrl": "https://www.parfumo.com/Perfumes/Aromatix/Summer_Vibes_Blue"
  },
  {
    "brand": "Aromatix x French Avenue",
    "name": "Summer Vibes Yellow",
    "notes": ["citrus", "pineapple", "coconut", "vanilla", "musk", "amber", "sandalwood"],
    "strength": 7,
    "gender": "Unisex",
    "source": "Fragrantica + authorized retailer listings",
    "shopUrl": "https://www.parfumo.com/Perfumes/Aromatix/Summer_Vibes_Yellow"
  }
];

// ===== DEDUPLICATION + APPEND =====
var added = [];
var rejected = {};

function addRecord(r) {
  var key = makeKey(r);
  if (existingKeys[key]) {
    var cat = 'duplicate_key';
    if (!rejected[cat]) rejected[cat] = [];
    rejected[cat].push(r.brand + ' ' + r.name);
    return false;
  }
  perfumes.push(r);
  existingKeys[key] = true;
  added.push(r);
  return true;
}

console.log('=== Batch 1: Goldfield & Banks Australia ===');
var gbAdded = 0;
goldfieldRecords.forEach(function(r) {
  if (addRecord(r)) gbAdded++;
  else console.log('  REJECTED: ' + r.brand + ' ' + r.name);
});
console.log('Added: ' + gbAdded + '/' + goldfieldRecords.length);

console.log('\n=== Batch 2: Aromatix x French Avenue ===');
var axAdded = 0;
aromatixRecords.forEach(function(r) {
  if (addRecord(r)) axAdded++;
  else console.log('  REJECTED: ' + r.brand + ' ' + r.name);
});
console.log('Added: ' + axAdded + '/' + aromatixRecords.length);

// ===== WRITE OUTPUT =====
var totalAdded = added.length;
console.log('\n=== SUMMARY ===');
console.log('Existing before: ' + existingCount);
console.log('Total added: ' + totalAdded);
console.log('Total after: ' + (existingCount + totalAdded));

// Build the output file
var header = '/* Scent Viking fragrance data. Updated in Build 3.1.447.\n   Brand expansion: Goldfield & Banks Australia, Aromatix x French Avenue. */\n';
var dataLine = 'var perfumes = window.perfumes = ' + JSON.stringify(perfumes) + ';\n';

// Preserve the rest of the original file (recipes, cache, counts)
var restStart = content.indexOf('var recipes = window.recipes');
var restContent = restStart >= 0 ? content.substring(restStart) : '';

var output = header + 'window.svDataBuild = "Scent Viking Build 3.1.447 Clean Fragrance Library";\n' + dataLine + restContent;

// Fix the build string in restContent if present
output = output.replace(/Scent Viking Build [0-9.]+ Clean Fragrance Library/g, 'Scent Viking Build 3.1.447 Clean Fragrance Library');

fs.writeFileSync('www/assets/data/perfumes.js', output, 'utf8');
console.log('\nWrote www/assets/data/perfumes.js');

// Also write the added records for validation
fs.writeFileSync('output-447/added_records.json', JSON.stringify(added, null, 2), 'utf8');
console.log('Wrote output-447/added_records.json');

if (Object.keys(rejected).length > 0) {
  fs.writeFileSync('output-447/rejected_records.json', JSON.stringify(rejected, null, 2), 'utf8');
  console.log('Wrote output-447/rejected_records.json');
}

console.log('\nDone.');
