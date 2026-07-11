(function(){
  "use strict";
  var BUILD = "Scent Viking Build 440 No-Label Bottle Intelligence + Premium Profile";
  var CAPTURED = null;
  var CAPTURE_MODE = null;
  var TESSERACT_LOADING = false;
  var TESSERACT_LOADED = false;
  var MEDIA_STREAM = null;
  var DEBUG_ENABLED = false;
  var DEBUG_TAPS = 0;
  var DEBUG_TIMER = null;
  var PIPELINE_TIMEOUT = null;
  var PIPELINE_FINISHED = false;

  var LAST_DEBUG = {
    version: "3.1.342",
    mode: "",
    opened: false,
    permission: "not-requested",
    lastStatus: "",
    rawText: "",
    normalizedText: "",
    imagePreprocessed: false,
    ocrVariants: [],
    expandedText: "",
    candidates: [],
    topMatches: [],
    chosenName: "",
    chosenBrand: "",
    confidence: 0,
    lastAdded: "",
    lastError: "",
    permissionsLog: [],
    cameraErrorLog: [],
    selfCheck: [],
    instrumentation: [],
    ocrRetryCount: 0,
    ocrFailed: false,
    ocrRetried: false,
    failureReasons: [],
    stageTimings: [],
    pipelineAborted: false
  };

  function LOG(stage, msg, data){
    var entry = { stage: stage, msg: msg, data: data, ts: Date.now() };
    if (!LAST_DEBUG.instrumentation) LAST_DEBUG.instrumentation = [];
    LAST_DEBUG.instrumentation.push(entry);
    try { console.log('[SV_INSTRUMENT] Stage ' + stage + ': ' + msg, data || ''); } catch(e) {}
  }

  var ALIAS_DB = {
    "cdnim": ["armaf", "club de nuit intense man"],
    "club de nuit": ["armaf", "club de nuit intense man"],
    "cdnic": ["armaf", "club de nuit iconic"],
    "iconic": ["armaf", "club de nuit blue iconic"],
    "cdnbl": ["armaf", "club de nuit blue iconic"],
    "bdck": ["armaf", "club de nuit blue iconic"],
    "bdci": ["armaf", "club de nuit blue iconic"],
    "bdcc": ["armaf", "club de nuit blue iconic"],
    "bdc": ["chanel", "bleu de chanel"],
    "bleu de chanel": ["chanel", "bleu de chanel"],
    "br540": ["maison francis kurkdjian", "baccarat rouge 540"],
    "br 540": ["maison francis kurkdjian", "baccarat rouge 540"],
    "baccarat": ["maison francis kurkdjian", "baccarat rouge 540"],
    "9pm": ["afnan", "9pm"],
    "9 pm": ["afnan", "9pm"],
    "supremacy": ["afnan", "supremacy"],
    "supremacy silver": ["afnan", "supremacy silver"],
    "sauvage": ["dior", "sauvage"],
    "aventus": ["creed", "aventus"],
    "hacivat": ["nishane", "hacivat"],
    "layton": ["parfums de marly", "layton"],
    "pdmlayton": ["parfums de marly", "layton"],
    "khamrah": ["lattafa", "khamrah"],
    "asad": ["lattafa", "asad"],
    "fakhar": ["lattafa", "fakhar"],
    "fakhar black": ["lattafa", "fakhar black"],
    "fakhar rose": ["lattafa", "fakhar rose"],
    "oud for glory": ["lattafa", "oud for glory"],
    "oud for greatness": ["initio", "oud for greatness"],
    "tobacco vanille": ["tom ford", "tobacco vanille"],
    "tuscan leather": ["tom ford", "tuscan leather"],
    "ombre leather": ["tom ford", "ombre leather"],
    "lost cherry": ["tom ford", "lost cherry"],
    "black orchid": ["tom ford", "black orchid"],
    "neroli portofino": ["tom ford", "neroli portofino"],
    "oud wood": ["tom ford", "oud wood"],
    "santal blanche": ["le labo", "santal 33"],
    "santal 33": ["le labo", "santal 33"],
    "another 13": ["le labo", "another 13"],
    "the noir 29": ["le labo", "the noir 29"],
    "the matcha": ["le labo", "the matcha 26"],
    "baccarat rouge": ["maison francis kurkdjian", "baccarat rouge 540"],
    "mfk br540": ["maison francis kurkdjian", "baccarat rouge 540"],
    "gentle fluidity": ["maison francis kurkdjian", "gentle fluidity"],
    "grand soir": ["maison francis kurkdjian", "grand soir"],
    "oud satin mood": ["maison francis kurkdjian", "oud satin mood"],
    "delina": ["parfums de marly", "delina"],
    "delina exclusif": ["parfums de marly", "delina exclusif"],
    "safanad": ["parfums de marly", "safanad"],
    "percival": ["parfums de marly", "percival"],
    "herold": ["parfums de marly", "herold"],
    "greenley": ["parfums de marly", "greenley"],
    "sedley": ["parfums de marly", "sedley"],
    "kalan": ["parfums de marly", "kalan"],
    "pegasus": ["parfums de marly", "pegasus"],
    "carlisle": ["parfums de marly", "carlisle"],
    "habdan": ["parfums de marly", "habdan"],
    "dior sauvage": ["dior", "sauvage"],
    "sauvage elixir": ["dior", "sauvage elixir"],
    "dior homme": ["dior", "homme"],
    "homme intense": ["dior", "homme intense"],
    "dior homme intense": ["dior", "homme intense"],
    "j'adore": ["dior", "j'adore"],
    "miss dior": ["dior", "miss dior"],
    "ferrari": ["ferrari", "ferrari"],
    "versace eros": ["versace", "eros"],
    "eros": ["versace", "eros"],
    "eros flame": ["versace", "eros flame"],
    "dylan blue": ["versace", "dylan blue"],
    "pour homme": ["versace", "pour homme"],
    "aqua di gio": ["giorgio armani", "acqua di gio"],
    "acqua di gio": ["giorgio armani", "acqua di gio"],
    "adg": ["giorgio armani", "acqua di gio"],
    "armani code": ["giorgio armani", "code"],
    "stronger with you": ["giorgio armani", "stronger with you"],
    "swy": ["giorgio armani", "stronger with you"],
    "my way": ["giorgio armani", "my way"],
    "si": ["giorgio armani", "si"],
    "black opium": ["ysl", "black opium"],
    "ysl": ["ysl", "ysl"],
    "la nuit de l'homme": ["ysl", "la nuit de l'homme"],
    "lndl": ["ysl", "la nuit de l'homme"],
    "tuxedo": ["ysl", "tuxedo"],
    "babycat": ["ysl", "babycat"],
    "bleu electrique": ["ysl", "bleu electrique"],
    "invictus": ["paco rabanne", "invictus"],
    "invictus victory": ["paco rabanne", "invictus victory"],
    "one million": ["paco rabanne", "one million"],
    "1 million": ["paco rabanne", "one million"],
    "fame": ["paco rabanne", "fame"],
    "phantom": ["paco rabanne", "phantom"],
    "sauvage edt": ["dior", "sauvage"],
    "sauvage edp": ["dior", "sauvage"],
    "sauvage parfum": ["dior", "sauvage"],
    "acdc": ["armaf", "club de nuit intense man"],
    "armaf cdni": ["armaf", "club de nuit intense man"],
    "cedrat boise": ["mancera", "cedrat boise"],
    "red tobacco": ["mancera", "red tobacco"],
    "instant crush": ["mancera", "instant crush"],
    "hugo boss": ["hugo boss", "boss"],
    "boss bottled": ["hugo boss", "boss bottled"],
    "the scent": ["hugo boss", "the scent"],
    "jazz club": ["maison margiela", "jazz club"],
    "by the fireplace": ["maison margiela", "by the fireplace"],
    "lazy sunday": ["maison margiela", "lazy sunday morning"],
    "gucci guilty": ["gucci", "guilty"],
    "gucci bloom": ["gucci", "bloom"],
    "chanel no 5": ["chanel", "no 5"],
    "chanel no5": ["chanel", "no 5"],
    "bleu": ["chanel", "bleu de chanel"],
    "allure homme": ["chanel", "allure homme sport"],
    "egoisle": ["chanel", "egoisle"],
    "platinum egoiste": ["chanel", "platinum egoiste"],
    "antaeus": ["chanel", "antaeus"],
    "coco mademoiselle": ["chanel", "coco mademoiselle"],
    "tuscan": ["tom ford", "tuscan leather"],
    "oud wood intense": ["tom ford", "oud wood intense"],
    "fucking fabulous": ["tom ford", "fucking fabulous"],
    "ffab": ["tom ford", "fucking fabulous"],
    "soleil blanc": ["tom ford", "soleil blanc"],
    "bitter peach": ["tom ford", "bitter peach"],
    "rose prick": ["tom ford", "rose prick"],
    "electric cherry": ["tom ford", "electric cherry"],
    "cherry smoke": ["tom ford", "cherry smoke"],
    "ebene fume": ["tom ford", "ebene fume"],
    "vanilla sex": ["tom ford", "vanilla sex"],
    "interlude": ["amouage", "interlude"],
    "interlude black iris": ["amouage", "interlude black iris"],
    "reflection": ["amouage", "reflection"],
    "beach hut": ["amouage", "beach hut"],
    "lyric": ["amouage", "lyric"],
    "journey": ["amouage", "journey"],
    "memoir": ["amouage", "memoir"],
    "epic": ["amouage", "epic"],
    "overture": ["amouage", "overture"],
    "enclave": ["amouage", "enclave"],
    "portrayal": ["amouage", "portrayal"],
    "guidance": ["amouage", "guidance"],
    "material": ["amouage", "material"],
    "brioni": ["brioni", "brioni"],
    "prada l'homme": ["prada", "l'homme"],
    "l'homme": ["prada", "l'homme"],
    "prada luna rossa": ["prada", "luna rossa"],
    "prada carbon": ["prada", "luna rossa carbon"],
    "prada amber": ["prada", "amber pour homme"],
    "prada infusion": ["prada", "infusion d'homme"],
    "valentino uomo": ["valentino", "uomo"],
    "valentino born in roma": ["valentino", "born in roma"],
    "coral fantasy": ["valentino", "coral fantasy"],
    "yellow dream": ["valentino", "yellow dream"],
    "green extravaganza": ["valentino", "green extravaganza"],
    "tobacco": ["parfums de marly", "layton"],
    "crackers": ["roja", "crackers"],
    "fetish": ["roja", "fetish"],
    "diaghilev": ["roja", "diaghilev"],
    "kingston": ["roja", "kingston"],
    "scandal": ["roja", "scandal"],
    "enigma": ["roja", "enigma"],
    "elysium": ["roja", "elysium"],
    "roja": ["roja", "roja"],
    "megara": ["roja", "megara"],
    "unicorn": ["roja", "unicorn"],
    "supernova": ["roja", "supernova"],
    "gjallerhorn": ["roja", "gjallerhorn"],
    "engagement": ["roja", "engagement"],
    "fakhrulmalook": ["roja", "fakhrulmalook"],
    "kaffa": ["roja", "kaffa"],
    "sardenia": ["roja", "sardenia"],
    "alba": ["roja", "alba"],
    "paffuto": ["roja", "paffuto"],
    "aoud": ["roja", "aoud"],
    "mustafa": ["roja", "mustafa"],
    "essential": ["roja", "essential"],
    "najaf": ["roja", "najaf"],
    "bahrain": ["roja", "bahrain"],
    "cape town": ["roja", "cape town"],
    "london": ["roja", "london"],
    "paris": ["roja", "paris"],
    "dubai": ["roja", "dubai"],
    "geneva": ["roja", "geneva"],
    "shiraz": ["roja", "shiraz"],
    "pinnace": ["roja", "pinnace"],
    "olympus": ["roja", "olympus"],
    "summer": ["roja", "summer"],
    "winter": ["roja", "winter"],
    "spring": ["roja", "spring"],
    "autumn": ["roja", "autumn"],
    "harrod's": ["roja", "harrods"],
    "harrods": ["roja", "harrods"],
    "tuscan": ["roja", "tuscan"],
    "sicily": ["roja", "sicily"],
    "firenze": ["roja", "firenze"],
    "napoli": ["roja", "napoli"],
    "firenze": ["roja", "firenze"],
    "milano": ["roja", "milano"],
    "roma": ["roja", "roma"],
    "venezia": ["roja", "venezia"],
    "bologne": ["roja", "bologne"],
    "bologna": ["roja", "bologna"],
    "amalfi": ["roja", "amalfi"],
    "versilia": ["roja", "versilia"],
    "costa": ["roja", "costa"],
    "riviera": ["roja", "riviera"],
    "portofino": ["roja", "portofino"],
    "sardegna": ["roja", "sardegna"],
    "sicilia": ["roja", "sicilia"],
    "capri": ["roja", "capri"],
    "firenze": ["roja", "firenze"],
    "nishane": ["nishane", "nishane"],
    "hacivat": ["nishane", "hacivat"],
    "hacivat x": ["nishane", "hacivat x"],
    "ani": ["nishane", "ani"],
    "fan your flames": ["nishane", "fan your flames"],
    "suede et safran": ["nishane", "suede et safran"],
    "tuberoza": ["nishane", "tuberoza"],
    "wulong cha": ["nishane", "wulong cha"],
    "b-612": ["nishane", "b-612"],
    "sultan vetiver": ["nishane", "sultan vetiver"],
    "turkish": ["nishane", "turkish"],
    "afnan 9pm": ["afnan", "9pm"],
    "9am": ["afnan", "9am"],
    "afnan 9am": ["afnan", "9am"],
    "turathi blue": ["afnan", "turathi blue"],
    "turathi": ["afnan", "turathi"],
    "not only intense": ["afnan", "not only intense"],
    "nouveau": ["afnan", "nouveau"],
    "historic": ["afnan", "historic"],
    "highness": ["afnan", "highness"],
    "supremacy incense": ["afnan", "supremacy incense"],
    "supremacy gold": ["afnan", "supremacy gold"],
    "oud": ["lattafa", "oud"],
    "maison alhambra": ["maison alhambra", "maison alhambra"],
    "toscano leather": ["maison alhambra", "toscano leather"],
    "torino": ["maison alhambra", "torino"],
    "fabulo": ["maison alhambra", "fabulo"],
    "venezia": ["maison alhambra", "venezia"],
    "porto": ["maison alhambra", "porto"],
    "florence": ["maison alhambra", "florence"],
    "milano": ["maison alhambra", "milano"],
    "roma": ["maison alhambra", "roma"],
    "napoli": ["maison alhambra", "napoli"],
    "bologna": ["maison alhambra", "bologna"],
    "torino": ["maison alhambra", "torino"],
    "eternal oud": ["maison alhambra", "eternal oud"],
    "aficionado": ["maison alhambra", "aficionado"],
    "immortal": ["maison alhambra", "immortal"],
    "woody oud": ["maison alhambra", "woody oud"],
    "seddiq": ["maison alhambra", "seddiq"],
    "palo santo": ["maison alhambra", "palo santo"],
    "ambergris show": ["maison alhambra", "ambergris show"],
    "sceptre": ["maison alhambra", "sceptre"],
    "sceptre malachite": ["maison alhambra", "sceptre malachite"],
    "sceptre bronzelite": ["maison alhambra", "sceptre bronzelite"],
    "sceptre kobalt": ["maison alhambra", "sceptre kobalt"],
    "sceptre ocre": ["maison alhambra", "sceptre ocre"],
    "sceptre abyssal": ["maison alhambra", "sceptre abyssal"],
    "sceptre royal": ["maison alhambra", "sceptre royal"],
    "sceptre majestic": ["maison alhambra", "sceptre majestic"],
    "sceptre imperial": ["maison alhambra", "sceptre imperial"],
    "sceptre noir": ["maison alhambra", "sceptre noir"],
    "sceptre dore": ["maison alhambra", "sceptre dore"],
    "sceptre argent": ["maison alhambra", "sceptre argent"],
    "sceptre cuivre": ["maison alhambra", "sceptre cuivre"],
    "sceptre bronze": ["maison alhambra", "sceptre bronze"],
    "sceptre rouge": ["maison alhambra", "sceptre rouge"],
    "sceptre bleu": ["maison alhambra", "sceptre bleu"],
    "sceptre vert": ["maison alhambra", "sceptre vert"],
    "sceptre jaune": ["maison alhambra", "sceptre jaune"],
    "sceptre violet": ["maison alhambra", "sceptre violet"],
    "sceptre rose": ["maison alhambra", "sceptre rose"],
    "sceptre gris": ["maison alhambra", "sceptre gris"],
    "sceptre blanc": ["maison alhambra", "sceptre blanc"],
    "sceptre noir intense": ["maison alhambra", "sceptre noir intense"],
    "sceptre royal noir": ["maison alhambra", "sceptre royal noir"],
    "tabac": ["maison alhambra", "tabac"],
    "infused": ["maison alhambra", "infused"],
    "alpha": ["maison alhambra", "alpha"],
    "omerta": ["maison alhambra", "omerta"],
    "berserker": ["maison alhambra", "berserker"],
    "valor": ["maison alhambra", "valor"],
    "selene": ["maison alhambra", "selene"],
    "iris": ["maison alhambra", "iris"],
    "majestic": ["maison alhambra", "majestic"],
    "artful": ["maison alhambra", "artful"],
    "splendid": ["maison alhambra", "splendid"],
    "capacious": ["maison alhambra", "capacious"],
    "sublime": ["maison alhambra", "sublime"],
    "opulent": ["maison alhambra", "opulent"],
    "ornate": ["maison alhambra", "ornate"],
    "exalted": ["maison alhambra", "exalted"],
    "august": ["maison alhambra", "august"],
    "grandiose": ["maison alhambra", "grandiose"],
    "illustrious": ["maison alhambra", "illustrious"],
    "eminent": ["maison alhambra", "eminent"],
    "distinguished": ["maison alhambra", "distinguished"],
    "noble": ["maison alhambra", "noble"],
    "celebrated": ["maison alhambra", "celebrated"],
    "renowned": ["maison alhambra", "renowned"],
    "famed": ["maison alhambra", "famed"],
    "legendary": ["maison alhambra", "legendary"],
    "mythic": ["maison alhambra", "mythic"],
    "epic": ["maison alhambra", "epic"],
    "saga": ["maison alhambra", "saga"],
    "odyssey": ["maison alhambra", "odyssey"],
    "quest": ["maison alhambra", "quest"],
    "voyage": ["maison alhambra", "voyage"],
    "journey": ["maison alhambra", "journey"],
    "expedition": ["maison alhambra", "expedition"],
    "odyssey": ["maison alhambra", "odyssey"],
    "wanderlust": ["maison alhambra", "wanderlust"],
    "nomad": ["maison alhambra", "nomad"],
    "traveler": ["maison alhambra", "traveler"],
    "globetrotter": ["maison alhambra", "globetrotter"],
    "wayfarer": ["maison alhambra", "wayfarer"],
    "coral": ["maison alhambra", "coral"],
    "marine": ["maison alhambra", "marine"],
    "aqua": ["maison alhambra", "aqua"],
    "azure": ["maison alhambra", "azure"],
    "sapphire": ["maison alhambra", "sapphire"],
    "emerald": ["maison alhambra", "emerald"],
    "ruby": ["maison alhambra", "ruby"],
    "diamond": ["maison alhambra", "diamond"],
    "amber": ["maison alhambra", "amber"],
    "topaz": ["maison alhambra", "topaz"],
    "opal": ["maison alhambra", "opal"],
    "jade": ["maison alhambra", "jade"],
    "onyx": ["maison alhambra", "onyx"],
    "jet": ["maison alhambra", "jet"],
    "obsidian": ["maison alhambra", "obsidian"],
    "volcanic": ["maison alhambra", "volcanic"],
    "lava": ["maison alhambra", "lava"],
    "magma": ["maison alhambra", "magma"],
    "ember": ["maison alhambra", "ember"],
    "blaze": ["maison alhambra", "blaze"],
    "flame": ["maison alhambra", "flame"],
    "inferno": ["maison alhambra", "inferno"],
    "flora": ["maison alhambra", "flora"],
    "fauna": ["maison alhambra", "fauna"],
    "terra": ["maison alhambra", "terra"],
    "sol": ["maison alhambra", "sol"],
    "luna": ["maison alhambra", "luna"],
    "stella": ["maison alhambra", "stella"],
    "astra": ["maison alhambra", "astra"],
    "cosmos": ["maison alhambra", "cosmos"],
    "nebula": ["maison alhambra", "nebula"],
    "galaxy": ["maison alhambra", "galaxy"],
    "nova": ["maison alhambra", "nova"],
    "aurora": ["maison alhambra", "aurora"],
    "shizu": ["shizu", "shizu"],
    "nectar d'afrique": ["nectar d'afrique", "nectar d'afrique"],
    "essence of casablanca": ["swiss arabian", "essence of casablanca"],
    "extrait": ["extrait", "extrait"],
    "spicebomb extreme": ["viktor & rolf", "spicebomb extreme"],
    "9pm night out": ["afnan", "9pm night out"],
    "spicebomb metallic musk": ["viktor & rolf", "spicebomb metallic musk"],
    "stronger with you sandalwood": ["emporio armani", "stronger with you sandalwood"],
    "rasasi": ["rasasi", "rasasi"],
    "swiss arabian": ["swiss arabian", "swiss arabian"],
    "al haramain": ["al haramain", "al haramain"],
    "fragrance world": ["fragrance world", "fragrance world"],
    "french avenue": ["french avenue", "french avenue"],
    "jasoor": ["fragrance world", "jasoor"],
    "cocktail intense": ["fragrance world", "cocktail intense"],
    "afgano": ["fragrance world", "afgano"],
    "mocha wood": ["french avenue", "mocha wood"],
    "azure royale": ["french avenue", "azure royale"],
    "la yuqawam": ["rasasi", "la yuqawam"],
    "shuhrah": ["rasasi", "shuhrah"],
    "daarej": ["rasasi", "daarej"],
    "al wisam day": ["rasasi", "al wisam day"],
    "al kadood": ["swiss arabian", "al kadood"],
    "tommy bahama": ["tommy bahama", "tommy bahama"],
    "najdia": ["lattafa", "najdia"],
    "raghba": ["lattafa", "raghba wood intense"],
    "maison alhambra kismet": ["maison alhambra", "kismet"],
    "kismet angel": ["maison alhambra", "kismet angel"],
    "kismet magic": ["maison alhambra", "kismet magic"],
    "tabac": ["maison alhambra", "tabac"],
    "hercules": ["maison alhambra", "hercules"],
    "torino 21": ["xerjoff", "torino 21"],
    "naxos": ["xerjoff", "naxos"],
    "40 knots": ["xerjoff", "40 knots"],
    "al dirgham": ["ard al zaafaran", "al dirgham"],
    "amiri": ["al haramain", "amiri"],
    "detour noir": ["al haramain", "detour noir"],
    "mcm burn": ["al haramain", "mcm burn"],
    "amber oud": ["al haramain", "amber oud"],
    "amber oud gold": ["al haramain", "amber oud gold"],
    "amber oud bleu": ["al haramain", "amber oud bleu"],
    "tobacco edition": ["al haramain", "tobacco edition"],
    "adventure": ["rasasi", "adventure"],
    "fattan": ["rasasi", "fattan"],
    "sotoor waaw": ["rasasi", "sotoor waaw"],
    "kanan": ["rasasi", "kanan"],
    "royal": ["swiss arabian", "royal"],
    "cassius": ["swiss arabian", "cassius"],
    "marcello": ["swiss arabian", "marcello"],
    "alba": ["swiss arabian", "alba"],
    "nero": ["swiss arabian", "nero"],
    "ceaser": ["swiss arabian", "ceaser"],
    "maximus": ["swiss arabian", "maximus"],
    "ghala": ["swiss arabian", "ghala"],
    "shaghaf": ["swiss arabian", "shaghaf"],
    "shaghaf oud": ["swiss arabian", "shaghaf oud"],
    "shaghaf oud azraq": ["swiss arabian", "shaghaf oud azraq"],
    "scandal": ["swiss arabian", "scandal"],
    "andalus": ["swiss arabian", "andalus"],
    "qasar": ["swiss arabian", "qasar"],
    "harras": ["swiss arabian", "harras"],
    "misk al mamoul": ["swiss arabian", "misk al mamoul"],
    "layali": ["swiss arabian", "layali"],
    "layali ruby": ["swiss arabian", "layali ruby"],
    "batool": ["swiss arabian", "batool"],
    "salwa": ["swiss arabian", "salwa"],
    "ward": ["swiss arabian", "ward"],
    "lamsat": ["swiss arabian", "lamsat"],
    "lamsat ward": ["swiss arabian", "lamsat ward"],
    "lamsat oud": ["swiss arabian", "lamsat oud"],
    "lamsat amber": ["swiss arabian", "lamsat amber"],
    "rouh al oud": ["swiss arabian", "rouh al oud"],
    "rouh al ward": ["swiss arabian", "rouh al ward"],
    "shahd": ["swiss arabian", "shahd"],
    "shahd gold": ["swiss arabian", "shahd gold"],
    "shahd silver": ["swiss arabian", "shahd silver"],
    "oukhan": ["swiss arabian", "oukhan"],
    "oukhan gold": ["swiss arabian", "oukhan gold"],
    "oukhan silver": ["swiss arabian", "oukhan silver"],
    "narjes": ["swiss arabian", "narjes"],
    "warda": ["swiss arabian", "warda"],
    "warda gold": ["swiss arabian", "warda gold"],
    "warda silver": ["swiss arabian", "warda silver"],
    "sabaya": ["swiss arabian", "sabaya"],
    "sabaya gold": ["swiss arabian", "sabaya gold"],
    "sabaya silver": ["swiss arabian", "sabaya silver"],
    "aqaba": ["swiss arabian", "aqaba"],
    "aqaba gold": ["swiss arabian", "aqaba gold"],
    "aqaba silver": ["swiss arabian", "aqaba silver"],
    "african": ["swiss arabian", "african"],
    "aladdin": ["swiss arabian", "aladdin"],
    "andalusian": ["swiss arabian", "andalusian"],
    "arabian": ["swiss arabian", "arabian"],
    "desert": ["swiss arabian", "desert"],
    "emirati": ["swiss arabian", "emirati"],
    "majestic": ["swiss arabian", "majestic"],
    "moroccan": ["swiss arabian", "moroccan"],
    "morrocan": ["swiss arabian", "morrocan"],
    "northern": ["swiss arabian", "northern"],
    "oceanic": ["swiss arabian", "oceanic"],
    "persian": ["swiss arabian", "persian"],
    "sahara": ["swiss arabian", "sahara"],
    "samar": ["swiss arabian", "samar"],
    "samsara": ["swiss arabian", "samsara"],
    "tropical": ["swiss arabian", "tropical"],
    "tunisian": ["swiss arabian", "tunisian"],
    "yemeni": ["swiss arabian", "yemeni"],
    "yemini": ["swiss arabian", "yemini"],
    "essence of casablanca": ["swiss arabian", "essence of casablanca"],
    "casablanca": ["swiss arabian", "essence of casablanca"],
    "incense 01": ["swiss arabian", "incense 01"],
    "incense one": ["swiss arabian", "incense 01"],
    "goldfield banks": ["goldfield & banks", "ingenious ginger"],
    "goldfield & banks": ["goldfield & banks", "ingenious ginger"],
    "ingenious ginger": ["goldfield & banks", "ingenious ginger"],
    "khamrah dukhan": ["lattafa", "khamrah dukhan"],
    "dukhan": ["lattafa", "khamrah dukhan"],
    "badee al oud": ["lattafa", "badee al oud honor & glory"],
    "badee al oud honor and glory": ["lattafa", "badee al oud honor & glory"],
    "badee al oud honor glory": ["lattafa", "badee al oud honor & glory"],
    "bade'e al oud honor & glory": ["lattafa", "badee al oud honor & glory"],
    "honor & glory": ["lattafa", "badee al oud honor & glory"],
    "teriaq intense": ["lattafa", "teriaq intense"],
    "asad bourbon": ["lattafa", "asad bourbon"],
    "ser al malik": ["lattafa", "ser al malik"],
    "ser al malika": ["lattafa", "ser al malika"],
    "9pm night out": ["afnan", "9pm night out"],
    "9 pm night out": ["afnan", "9pm night out"],
    "night out": ["afnan", "9pm night out"],
    "supremacy collectors edition": ["afnan", "supremacy collectors edition"],
    "supremacy collector's edition": ["afnan", "supremacy collectors edition"],
    "collectors edition": ["afnan", "supremacy collectors edition"],
    "turathi electric": ["afnan", "turathi electric"],
    "sauvage elixir": ["dior", "sauvage elixir"],
    "elixir": ["dior", "sauvage elixir"],
    "le male": ["jean paul gaultier", "le male"],
    "le beau": ["jean paul gaultier", "le beau le parfum"],
    "le beau le parfum": ["jean paul gaultier", "le beau le parfum"],
    "le beau paradise garden": ["jean paul gaultier", "le beau paradise garden"],
    "paradise garden": ["jean paul gaultier", "le beau paradise garden"],
    "torino21": ["xerjoff", "torino21"],
    "torino 21": ["xerjoff", "torino21"],
    "torino twenty one": ["xerjoff", "torino21"],
    "spicebomb extreme": ["viktor rolf", "spicebomb extreme"],
    "spicebomb": ["viktor rolf", "spicebomb"],
    "bling": ["armaf", "bling"],
    "h24": ["hermes", "h24"],
    "h 24": ["hermes", "h24"],
    "jpg": ["jean paul gaultier", "le male"],
    "jpg le male": ["jean paul gaultier", "le male"],
    "pdml": ["parfums de marly", "layton"],
    "pdm": ["parfums de marly", "layton"],
    "mfk": ["maison francis kurkdjian", "baccarat rouge 540"],
    "snoi": ["afnan", "supremacy silver"],
    "creed": ["creed", "aventus"],
    "qahwa": ["lattafa", "khamrah qahwa"],
    "khamrah qahwa": ["lattafa", "khamrah qahwa"],
    "khamrah wahda": ["lattafa", "khamrah wahda"],
    "khamrah waha": ["lattafa", "khamrah waha"],
    "wahda": ["lattafa", "khamrah wahda"],
    "waha": ["lattafa", "khamrah waha"],
    "swiss arabian": ["swiss arabian", "swiss arabian"],
    "club de nuit intense man": ["armaf", "club de nuit intense man"],
    "club de nuit intense": ["armaf", "club de nuit intense man"],
    "armaf cdnim": ["armaf", "club de nuit intense man"],
    "armaf club de nuit": ["armaf", "club de nuit intense man"],
    "maison alhambra torino 21": ["maison alhambra", "torino 21"],
    "lattafa khamrah": ["lattafa", "khamrah"],
    "afnan 9pm": ["afnan", "9pm"],
    "9pm night out": ["afnan", "9pm night out"],
    "bleu de chanel": ["chanel", "bleu de chanel"],
    "dior sauvage elixir": ["dior", "sauvage elixir"],
    "sauvage": ["dior", "sauvage"],
    "dior sauvage": ["dior", "sauvage"],
    "parfums de marly layton": ["parfums de marly", "layton"],
    "layton": ["parfums de marly", "layton"],
    "hacivat": ["nishane", "hacivat"],
    "xerjoff naxos": ["xerjoff", "naxos"],
    "naxos": ["xerjoff", "naxos"],
    "torino21": ["xerjoff", "torino21"],
    "torino 21": ["xerjoff", "torino21"]
  };

  var PERFUME_TERMS = [
    'elixir','parfum','extrait','edp','edt','absolu','noir','intense',
    'sport','extreme','cologne','pour homme','pour femme',
    "l'eau","l eau","reserve","private blend",
    'le parfum','absolu','extreme','sport','fresh','night out',
    'collectors edition',"collector's edition",
    'essence of','incense','oud','gold','silver','blue',
    'homme','sauvage','spicebomb','bling','h24',
    'pure','absolue','concentree','fraiche',
    'vintage','modern','limited edition','special edition',
    'special blend','signature','classic','heritage',
    'homme sport','homme intense','homme parfum',
    'eau de parfum','eau de toilette','eau de cologne',
    'after shave','balm','lotion','deodorant'
  ];

  var CONCENTRATIONS = ["edp", "edt", "eau de parfum", "eau de toilette", "parfum", "extrait", "cologne", "eau de cologne", "elixir", "intense", "parfum", "le parfum", "absolu", "extreme", "sport", "fresh", "edt", "edp", "edt/edp", "edp/intense", "night out", "qahwa", "wahda", "waha"];

  var FLANKER_TOKENS = {
    'elixir':10, 'extreme':10, 'intense':8, 'edp':5, 'edt':3, 'parfum':8,
    'le parfum':10, 'extrait':8, 'night out':10, 'paradise garden':10,
    'dukhan':8, 'bourbon':8, "collectors edition":10, "collector's edition":10,
    'honor & glory':10, 'honor and glory':10, 'honor glory':10,
    'essence of':8, 'incense 01':10, 'incense one':8, 'teriaq intense':10,
    'turathi electric':10, 'electric':5, 'collector':5, 'edition':5,
    'sublime':8, 'oud':5, 'gold':3, 'silver':3, 'blue':3,
    'night':3, 'out':3, 'le beau':8, 'homme':3, 'sauvage':3,
    'spicebomb':5, 'bling':5, 'h24':5
  };

  function esc(v){ return String(v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
  function stripHtml(v){ return String(v||'').replace(/<[^>]*>/g,''); }

  function norm(v){ return String(v).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/&/g,' ').replace(/[^\u0600-\u06ff\u0750-\u077fa-z0-9 ]/g,'').replace(/\s+/g,' ').trim(); }

  function n(v){ return norm(v); }

  function getDB(){
    if (typeof perfumes !== 'undefined' && Array.isArray(perfumes)) return perfumes;
    if (typeof window.perfumes !== 'undefined' && Array.isArray(window.perfumes)) return window.perfumes;
    return [];
  }

  function isVisible(el){ return el && el.style.display !== 'none' && el.offsetParent !== null; }

  function overlay(){ return document.getElementById('svScanOverlay') || buildOverlay(); }

  function buildOverlay(){
    var el = document.createElement('div');
    el.id = 'svScanOverlay';
    el.className = 'svOverlay';
    el.innerHTML =
      '<div class="svTopBar" data-sv-topbar>' +
        '<button class="svTopBtn" data-sv-scan-close>&#x2715;</button>' +
        '<span class="svTopTitle" data-sv-debug-tap>Bottle Scanner</span>' +
        '<button class="svTopBtn" data-sv-scan-flash>&#x26A1;</button>' +
        '<button class="svTopBtn" data-sv-scan-gallery>&#x1F5BC;</button>' +
      '</div>' +
      '<div class="svBody">' +
        '<div class="svHome" data-sv-home>' +
          '<div class="svHomeHero">' +
            '<div class="svHomeHeroIcon">&#x1F50D;</div>' +
            '<div class="svHomeHeroTitle">Bottle Scanner</div>' +
            '<div class="svHomeHeroSub">Identify any fragrance in seconds</div>' +
          '</div>' +
          '<div class="svHomeCards">' +
            '<button class="svHomeCard" data-sv-home-scan>' +
              '<div class="svHomeCardIcon">&#x1F4F7;</div>' +
              '<div class="svHomeCardTitle">Scan Bottle</div>' +
              '<div class="svHomeCardSub">Use your camera</div>' +
            '</button>' +
            '<button class="svHomeCard" data-sv-home-upload>' +
              '<div class="svHomeCardIcon">&#x1F5BC;</div>' +
              '<div class="svHomeCardTitle">Upload Image</div>' +
              '<div class="svHomeCardSub">From your gallery</div>' +
            '</button>' +
          '</div>' +
          '<div class="svHomeTips">' +
            '<div class="svHomeTipsTitle">&#x1F4A1; Tips for best results</div>' +
            '<div class="svHomeTip"><span class="svHomeTipIcon">1</span> Place the bottle on a flat surface with good lighting</div>' +
            '<div class="svHomeTip"><span class="svHomeTipIcon">2</span> Center the label in the viewfinder frame</div>' +
            '<div class="svHomeTip"><span class="svHomeTipIcon">3</span> Hold steady until the scan completes</div>' +
            '<div class="svHomeTip"><span class="svHomeTipIcon">4</span> Avoid glare or reflections on the label</div>' +
          '</div>' +
          '<div class="svHomeHistory" data-sv-home-history style="display:none">' +
            '<div class="svHomeHistoryTitle">&#x1F552; Recent Scans</div>' +
            '<div class="svHomeHistoryList" data-sv-home-history-list></div>' +
          '</div>' +
          '<div class="svHomeActions">' +
            '<button class="svHomeAction" data-sv-home-manual>&#x1F50E; Search manually</button>' +
          '</div>' +
        '</div>' +
        '<div class="svViewfinder" data-sv-viewfinder style="display:none">' +
          '<video class="svVideo" autoplay playsinline muted data-sv-video></video>' +
          '<div class="svQuality" data-sv-quality></div>' +
          '<div class="svFrame" data-sv-frame>' +
            '<div class="svFrameCorner svFrameCornerTL"></div>' +
            '<div class="svFrameCorner svFrameCornerTR"></div>' +
            '<div class="svFrameCorner svFrameCornerBL"></div>' +
            '<div class="svFrameCorner svFrameCornerBR"></div>' +
            '<div class="svFrameScanLine"></div>' +
          '</div>' +
          '<div class="svChip" data-sv-chip>Ready</div>' +
          '<div class="svHint" data-sv-hint>Point camera at the bottle label</div>' +
          '<div class="svOCRPreview" data-sv-ocr-preview>' +
            '<div class="svOCRPreviewText" data-sv-ocr-text></div>' +
          '</div>' +
          '<div class="svFallback" data-sv-fallback style="display:none">' +
            '<div class="svFallbackIcon">&#x1F4F7;</div>' +
            '<div class="svFallbackText" data-sv-fallback-msg>Camera unavailable</div>' +
            '<label class="svFileLabel">' +
              '<input type="file" accept="image/*" capture="environment" class="svFileInput" data-sv-file>' +
              'Choose Photo' +
            '</label>' +
          '</div>' +
        '</div>' +
        '<div class="svBottomBar" data-sv-bottombar style="display:none">' +
          '<button class="svShutter" data-sv-capture>' +
            '<div class="svShutterOuter"></div>' +
            '<div class="svShutterInner"></div>' +
          '</button>' +
        '</div>' +
        '<div class="svProgress" data-sv-progress>' +
          '<div class="svProgressSteps" data-sv-progress-steps></div>' +
          '<div class="svSourceStatus" data-sv-source-status></div>' +
        '</div>' +
        '<div class="svCR" data-sv-cr>' +
          '<svg viewBox="0 0 100 100"><circle class="svCRBg" cx="50" cy="50" r="45"/><circle class="svCRFill" cx="50" cy="50" r="45"/></svg>' +
          '<span class="svCRText" data-sv-cr-text>0%</span>' +
        '</div>' +
        '<div class="svResults" data-sv-results style="display:none"></div>' +
        '<div class="svHistory" data-sv-history style="display:none"><div class="svHistoryContent" data-sv-history-list></div></div>' +
      '</div>' +
      '<div class="svDebug" data-sv-debug-panel></div>';
    document.body.appendChild(el);
    bindEvents(el);
    return el;
  }

  function qs(el, sel){ return (el || document).querySelector(sel); }
  function qsa(el, sel){ return Array.from((el || document).querySelectorAll(sel)); }

  function bindEvents(el){
    qs(el, '[data-sv-capture]').addEventListener('click', capturePhoto);
    qs(el, '[data-sv-scan-close]').addEventListener('click', closeScan);

    var flashBtn = qs(el, '[data-sv-scan-flash]');
    if (flashBtn) flashBtn.addEventListener('click', function(){
      flashBtn.classList.toggle('svFlashActive');
    });

    var galleryBtn = qs(el, '[data-sv-scan-gallery]');
    if (galleryBtn) galleryBtn.addEventListener('click', function(){ openScannerGallery(); });

    var fileInput = qs(el, '[data-sv-file]');
    if (fileInput) fileInput.addEventListener('change', function(e){
      if (e.target.files && e.target.files[0]) handleFile(e.target.files[0]);
    });

    var debugTap = qs(el, '[data-sv-debug-tap]');
    if (debugTap){
      debugTap.addEventListener('click', function(){
        DEBUG_TAPS++;
        if (DEBUG_TAPS >= 5){
          DEBUG_ENABLED = !DEBUG_ENABLED;
          DEBUG_TAPS = 0;
          updateDebugPanel();
        }
        clearTimeout(DEBUG_TIMER);
        DEBUG_TIMER = setTimeout(function(){ DEBUG_TAPS = 0; }, 2000);
      });
    }

    /* Scanner Home events */
    qs(el, '[data-sv-home-scan]').addEventListener('click', function(){
      svAnalyticsLog('scanner', 'start_camera');
      openScannerCamera();
    });
    qs(el, '[data-sv-home-upload]').addEventListener('click', function(){
      svAnalyticsLog('scanner', 'upload_gallery');
      openScannerGallery();
    });
    qs(el, '[data-sv-home-manual]').addEventListener('click', function(){
      svAnalyticsLog('scanner', 'manual_search_click');
      closeScan();
      setTimeout(function(){
        try {
          if (typeof sv309OpenFindLite === 'function') sv309OpenFindLite();
          else if (typeof svOpenCollectionFast === 'function') svOpenCollectionFast();
        } catch(e) {}
      }, 300);
    });
    var homeHistoryList = qs(el, '[data-sv-home-history-list]');
    if (homeHistoryList) homeHistoryList.addEventListener('click', function(e){
      var item = e.target.closest('[data-sv-home-history-item]');
      if (item) {
        try {
          var data = JSON.parse(item.getAttribute('data-sv-home-history-item'));
          if (data && data.name) {
            svAnalyticsLog('scanner', 'history_rescan', data.name);
            var p = findInDB(data.name);
            var perfObj = { name: data.name, brand: data.brand || '', notes: [], gender: '', strength: 7 };
            openScannerCamera();
            setTimeout(function(){
              showConfirmation(perfObj, data.confidence || 90, [{ d: 'History: ' + (data.source || 'previous scan') }], [{ perfume: perfObj, confidence: data.confidence || 90 }]);
            }, 500);
          }
        } catch(e) {}
      }
    });
  }

  function switchMode(mode){
    CAPTURE_MODE = mode;
    LAST_DEBUG.mode = mode;
    var ov = overlay();
    qsa(ov, '[data-sv-mode]').forEach(function(b){ b.classList.remove('svModeBtnActive'); });
    var active = qs(ov, '[data-sv-mode="' + mode + '"]');
    if (active) active.classList.add('svModeBtnActive');

    stopVideo();
    var results = qs(ov, '[data-sv-results]');
    var progress = qs(ov, '[data-sv-progress]');
    var cr = qs(ov, '[data-sv-cr]');
    if (progress) progress.classList.remove('svProgressShow');
    if (cr) cr.classList.remove('svCRShow');
    if (results){ results.style.display = 'none'; results.innerHTML = ''; }

    var video = qs(ov, '[data-sv-video]');
    var fallback = qs(ov, '[data-sv-fallback]');
    var hint = qs(ov, '[data-sv-hint]');
    var shutter = qs(ov, '[data-sv-capture]');

    if (video) video.style.display = 'none';
    if (fallback) fallback.style.display = 'none';
    if (hint) hint.style.display = 'none';
    if (shutter) shutter.classList.remove('svShutterDisabled');

    if (mode === 'live'){
      openCamera();
    } else if (mode === 'photo'){
      captureFromCamera('photo');
    } else if (mode === 'gallery'){
      openGallery();
    }
  }

  function openCamera(){
    var ov = overlay();
    var body = qs(ov, '.svBody');
    var video = qs(ov, '[data-sv-video]');
    var fallback = qs(ov, '[data-sv-fallback]');
    var hint = qs(ov, '[data-sv-hint]');
    var frame = qs(ov, '[data-sv-frame]');

    ov.style.display = 'flex';
    LAST_DEBUG.opened = true;
    LAST_DEBUG.permission = 'requesting';
    LAST_DEBUG.lastStatus = 'opening-camera';
    LAST_DEBUG.lastError = '';
    LAST_DEBUG.permissionsLog.push('requesting camera at ' + new Date().toISOString());

    if (hint) { hint.textContent = 'Point camera at the bottle label'; hint.style.display = 'block'; }
    if (frame) { frame.className = 'svFrame svFrameActive svFrameScanning'; }
    setShutterEnabled(false);
    updateChip('Ready');

    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia){
      navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }
      }).then(function(stream){
        LAST_DEBUG.permission = 'granted';
        LAST_DEBUG.lastStatus = 'camera-ready';
        LAST_DEBUG.permissionsLog.push('camera granted at ' + new Date().toISOString());
        MEDIA_STREAM = stream;
        video.srcObject = stream;
        video.style.display = 'block';
        if (hint) { hint.textContent = 'Point camera at the bottle label'; hint.style.display = 'block'; }
        if (fallback) fallback.style.display = 'none';
        function enableCamera(){
          setShutterEnabled(true);
          if (video) video.removeEventListener('loadedmetadata', enableCamera);
        }
        if (video.readyState >= 2 && video.videoWidth > 0) {
          enableCamera();
        } else {
          video.addEventListener('loadedmetadata', enableCamera);
        }
      }).catch(function(err){
        LAST_DEBUG.permission = 'denied-or-unavailable';
        LAST_DEBUG.lastStatus = 'camera-fallback';
        LAST_DEBUG.lastError = err && err.message ? err.message : String(err || 'Camera unavailable');
        LAST_DEBUG.permissionsLog.push('camera denied: ' + LAST_DEBUG.lastError);
        LAST_DEBUG.cameraErrorLog.push({ time: new Date().toISOString(), error: LAST_DEBUG.lastError });
        showFallbackMode(ov, video, fallback, hint, 'Camera unavailable. Please allow camera permission in your browser settings.');
      });
    } else {
      LAST_DEBUG.permission = 'unsupported';
      LAST_DEBUG.lastStatus = 'camera-fallback';
      LAST_DEBUG.permissionsLog.push('getUserMedia not supported');
      showFallbackMode(ov, video, fallback, hint, 'Camera not available in this browser. Upload a photo instead.');
    }
  }

  function showFallbackMode(ov, video, fallback, hint, message){
    if (video) video.style.display = 'none';
    if (hint) hint.style.display = 'none';
    if (fallback) {
      fallback.style.display = 'flex';
      var msgEl = qs(fallback, '[data-sv-fallback-msg]');
      if (msgEl) msgEl.textContent = message || '';
    }
  }

  function captureFromCamera(mode){
    var ov = overlay();
    var video = qs(ov, '[data-sv-video]');
    var fallback = qs(ov, '[data-sv-fallback]');
    var hint = qs(ov, '[data-sv-hint]');
    var shutter = qs(ov, '[data-sv-capture]');
    ov.style.display = 'flex';
    if (hint) { hint.textContent = 'Take a photo of the bottle label'; hint.style.display = 'block'; }

    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia){
      navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }
      }).then(function(stream){
        MEDIA_STREAM = stream;
        video.srcObject = stream;
        video.style.display = 'block';
        if (shutter) shutter.classList.remove('svShutterDisabled');
        if (fallback) fallback.style.display = 'none';
      }).catch(function(err){
        if (video) video.style.display = 'none';
        if (fallback) {
          fallback.style.display = 'flex';
          var msgEl = qs(fallback, '[data-sv-fallback-msg]');
          if (msgEl) msgEl.textContent = 'Camera unavailable. Choose a photo from your device.';
        }
      });
    } else {
      if (video) video.style.display = 'none';
      if (fallback) {
        fallback.style.display = 'flex';
        var msgEl2 = qs(fallback, '[data-sv-fallback-msg]');
        if (msgEl2) msgEl2.textContent = 'Camera not available. Choose a photo from your device.';
      }
    }
  }

  function openGallery(){
    var ov = overlay();
    var video = qs(ov, '[data-sv-video]');
    var hint = qs(ov, '[data-sv-hint]');
    if (hint) { hint.textContent = 'Select a bottle label image from your gallery'; hint.style.display = 'block'; }
    if (video) video.style.display = 'none';
    var input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.style.position = 'fixed';
    input.style.opacity = '0';
    input.style.pointerEvents = 'none';
    document.body.appendChild(input);
    input.addEventListener('change', function(e){
      if (e.target.files && e.target.files[0]) handleFile(e.target.files[0]);
      document.body.removeChild(input);
    });
    input.addEventListener('cancel', function(){ document.body.removeChild(input); });
    setTimeout(function(){ input.click(); }, 100);
  }

  function handleFile(file){
    LAST_DEBUG.lastStatus = 'file-selected';
    var reader = new FileReader();
    reader.onload = function(e){
      CAPTURED = e.target.result;
      setShutterEnabled(false);
      showAnim();
      processImage(CAPTURED);
    };
    reader.readAsDataURL(file);
  }

  function capturePhoto(){
    svAnalyticsLog('scanner', 'capture_photo');
    setShutterEnabled(false);
    try {
      var video = document.querySelector('[data-sv-video]');
      if (!video) {
        LAST_DEBUG.lastError = 'No video element found for capture';
        setShutterEnabled(true);
        showToast('Camera not ready. Please try again.');
        return;
      }
      if (!video.videoWidth || !video.videoHeight) {
        LAST_DEBUG.lastError = 'Camera stream not ready: videoWidth=' + video.videoWidth;
        setShutterEnabled(true);
        showToast('Camera starting up. Tap again.');
        return;
      }
      var canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      var ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0);
      CAPTURED = canvas.toDataURL('image/jpeg', 0.92);
      stopVideo();
      showAnim();
      processImage(CAPTURED);
    } catch(e) {
      LAST_DEBUG.lastError = 'Capture error: ' + (e && e.message ? e.message : String(e));
      setShutterEnabled(true);
      showToast('Camera capture failed. Try again or choose a photo.');
    }
  }

  var PROGRESS_STEPS = [
    'Image Validation',
    'Image Preprocessing',
    'OCR',
    'OCR Normalization',
    'Brand Detection',
    'Brand Lock',
    'Fragrance Search',
    'Visual Validation',
    'Confidence Fusion',
    'Final Result'
  ];
  var PROGRESS_SOURCES = ['Local DB', 'My Collection', 'Cache', 'ilmvatn.net', 'Official Brand', 'Wikidata', 'Community'];

  function showAnim(status){
    PIPELINE_FINISHED = false;
    var ov = overlay();
    var progress = qs(ov, '[data-sv-progress]');
    var stepsEl = qs(ov, '[data-sv-progress-steps]');
    var sourcesEl = qs(ov, '[data-sv-source-status]');
    var results = qs(ov, '[data-sv-results]');
    var cr = qs(ov, '[data-sv-cr]');
    var chip = qs(ov, '[data-sv-chip]');
    if (results){ results.style.display = 'none'; results.innerHTML = ''; }
    if (cr) cr.classList.remove('svCRShow');
    if (chip) chip.textContent = '';
    if (progress) {
      progress.style.display = 'flex';
      setTimeout(function(){ progress.classList.add('svProgressShow'); }, 50);
    }
    if (stepsEl) {
      stepsEl.innerHTML = PROGRESS_STEPS.map(function(s, i){
        var active = i === 0 ? ' svPSActive' : '';
        return '<div class="svPS' + active + '" data-ps="' + i + '"><div class="svPSDot"></div><div class="svPSText"><span class="svPSDoneMark">&#x2713;</span> ' + s + '</div></div>';
      }).join('');
    }
    if (sourcesEl) {
      sourcesEl.innerHTML = PROGRESS_SOURCES.map(function(s){
        return '<span class="svSS" data-ss="' + s + '">' + s + '</span>';
      }).join('');
    }
    updateChip('Capture');
    LAST_DEBUG.lastStatus = status || 'processing';
  }

  function updateChip(text){
    var ov = overlay();
    var chip = qs(ov, '[data-sv-chip]');
    if (chip) chip.textContent = text;
  }

  function setShutterEnabled(enabled){
    var ov = overlay();
    var shutter = qs(ov, '[data-sv-capture]');
    if (!shutter) return;
    if (enabled) {
      shutter.classList.remove('svShutterDisabled');
      shutter.classList.add('svShutterReady');
      shutter.classList.remove('svShutterScanning', 'svShutterSuccess', 'svShutterFailed');
    } else {
      shutter.classList.add('svShutterDisabled');
      shutter.classList.remove('svShutterReady');
    }
  }

  function showToast(msg){
    try {
      var ov = overlay();
      var old = qs(ov, '.svToast');
      if (old) old.remove();
      var t = document.createElement('div');
      t.className = 'svToast';
      t.textContent = msg;
      ov.appendChild(t);
      setTimeout(function(){ if (t.parentNode) t.parentNode.removeChild(t); }, 3000);
    } catch(e) {}
  }

  function completeProgress(){
    if (PIPELINE_FINISHED) return;
    PIPELINE_FINISHED = true;
    var ov = overlay();
    var finalStep = PROGRESS_STEPS.length - 1;
    for (var i = 0; i <= finalStep; i++){
      var el = qs(ov, '[data-ps="' + i + '"]');
      if (el) { el.classList.remove('svPSActive'); el.classList.add('svPSDone'); }
    }
    updateChip('Finished');
    var progress = qs(ov, '[data-sv-progress]');
    if (progress) {
      setTimeout(function(){ progress.classList.remove('svProgressShow'); setTimeout(function(){ progress.style.display = 'none'; }, 300); }, 800);
    }
    if (PIPELINE_TIMEOUT) { clearTimeout(PIPELINE_TIMEOUT); PIPELINE_TIMEOUT = null; }
    setShutterEnabled(true);
  }

  function advanceStep(step){
    var ov = overlay();
    var el = qs(ov, '[data-ps="' + step + '"]');
    if (el) {
      el.classList.remove('svPSActive');
      el.classList.add('svPSDone');
    }
    // Track stage timing
    var stageName = PROGRESS_STEPS[step] || 'Step ' + step;
    if (!LAST_DEBUG.stageTimings) LAST_DEBUG.stageTimings = [];
    LAST_DEBUG.stageTimings.push({ stage: stageName, index: step, ts: Date.now() });
    var next = qs(ov, '[data-ps="' + (step + 1) + '"]');
    if (next) {
      next.classList.add('svPSActive');
      var txt = qs(next, '.svPSText');
      if (txt) updateChip(txt.textContent);
    }
    if (!next) {
      completeProgress();
    }
  }

  function markSourceDone(name){
    var ov = overlay();
    var el = qs(ov, '[data-ss="' + name + '"]');
    if (el) { el.classList.remove('svSSSearching'); el.classList.add('svSSDone'); }
  }

  function markSourceSearching(name){
    var ov = overlay();
    var el = qs(ov, '[data-ss="' + name + '"]');
    if (el) el.classList.add('svSSSearching');
  }

  function setStatus(text){
    LAST_DEBUG.lastStatus = text;
  }

  function updateConfidenceRing(pct){
    var ov = overlay();
    var cr = qs(ov, '[data-sv-cr]');
    var fill = qs(ov, '.svCRFill');
    var text = qs(ov, '[data-sv-cr-text]');
    if (cr) cr.classList.add('svCRShow');
    if (fill) {
      var circumference = 282.7;
      var offset = circumference - (pct / 100) * circumference;
      fill.style.strokeDashoffset = offset;
    }
    if (text) text.textContent = Math.round(pct) + '%';
  }

  function processImage(imageData){
    svAnalyticsLog('scanner', 'process_start');
    LOG(3, 'IMAGE RECEIVED', {});
    LAST_DEBUG.capturedImageData = imageData;
    PIPELINE_FINISHED = false;
    if (PIPELINE_TIMEOUT) { clearTimeout(PIPELINE_TIMEOUT); }
    PIPELINE_TIMEOUT = setTimeout(function(){
      LOG(3, 'PIPELINE TIMEOUT (>45s) - forcing completion', {});
      LAST_DEBUG.lastError = 'Pipeline timeout (>45s)';
      completeProgress();
      showNoMatch('The scan took too long. Please try again.');
    }, 45000);

    var ov = overlay();
    var shutter = qs(ov, '[data-sv-capture]');
    var frame = qs(ov, '[data-sv-frame]');
    if (frame) { frame.classList.add('svFrameLocked'); frame.classList.remove('svFrameScanning', 'svFrameActive'); }
    if (shutter) { shutter.classList.add('svShutterScanning'); shutter.classList.remove('svShutterSuccess', 'svShutterReady', 'svShutterFailed'); shutter.classList.add('svShutterDisabled'); }

    // STAGE 1: Image Validation
    advanceStep(0);
    updateChip('Validating Image');
    detectObject(imageData, function(objResult){
      LAST_DEBUG.objectDetection = objResult;
      var bc = objResult.bottleConfidence || objResult.confidence || 0;
      LAST_DEBUG.objectDetectionAdvisory = {
        bottleConfidence: bc,
        shapeScore: objResult.shapeScore || 0,
        textScore: objResult.textScore || 0,
        edgeScore: objResult.edgeScore || 0,
        colorScore: objResult.colorScore || 0,
        silhouetteScore: objResult.silhouetteScore || 0,
        classification: objResult.classification,
        reasons: objResult.reasons || []
      };
      if (bc >= 60) {
        svAnalyticsLog('scanner', 'bottle_detected', bc + '%');
      } else {
        LOG(3, 'Object detection advisory — bottle confidence ' + bc + '% — continuing to OCR');
      }

      // STAGE 2: Image Preprocessing
      advanceStep(1);
      updateChip('Preprocessing Image');
      checkImageQualityV2(imageData, function(qr){
        LAST_DEBUG.qualityResult = qr;
        showQualityCheck(qr);
        showQualityScore(qr);
        if (qr.score < 25) {
          updateChip('Low Quality');
        }
      });

      // STAGE 3: OCR — always, regardless of object detection
      advanceStep(2);
      updateChip('Reading Label');
      var ocrEl = qs(overlay(), '[data-sv-ocr-text]');
      if (ocrEl) {
        var preview = qs(overlay(), '[data-sv-ocr-preview]');
        if (preview) preview.classList.add('svOCRPreviewShow');
      }
      if (window.ScentVikingOcr) {
        LOG(3, 'PREPROCESS START', {});
        var ppTimedOut = false;
        var ppTimeout = setTimeout(function(){
          ppTimedOut = true;
          LOG(3, 'PREPROCESS TIMEOUT (>5s) - using raw image', {});
          LAST_DEBUG.lastError = 'Preprocessing timed out (>5s)';
          LAST_DEBUG.imagePreprocessed = false;
          runNativeOcr([{dataUrl: imageData, type: 'original', label: 'Original'}]);
        }, 5000);
        try {
          ocrPreprocess(imageData, function(variants){
            if (ppTimedOut) return;
            clearTimeout(ppTimeout);
            LAST_DEBUG.imagePreprocessed = !!(variants && variants.length > 0);
            LOG(3, 'PREPROCESS DONE', { variantCount: variants ? variants.length : 0 });
            if (variants && variants.length > 0) {
              runNativeOcr(variants);
            } else {
              LOG(3, 'Preprocessing failed, using raw image', {});
              runNativeOcr([{dataUrl: imageData, type: 'original', label: 'Original'}]);
            }
          });
        } catch(e) {
          if (ppTimedOut) return;
          clearTimeout(ppTimeout);
          LOG(3, 'PREPROCESS ERROR', { error: e && e.message });
          LAST_DEBUG.lastError = 'Preprocessing error: ' + (e && e.message ? e.message : String(e));
          runNativeOcr([{dataUrl: imageData, type: 'original', label: 'Original'}]);
        }
      } else {
        LOG(3, 'No native OCR, falling back to Tesseract');
        runTesseractOcr(imageData);
      }
    });
  }

  function showObjectRejected(objResult){
    // No-op: object detection is advisory only, never rejects.
    // The multi-evidence final decision handles all outcomes.
  }

  function runNativeOcr(variants){
    LOG(3, 'OCR START', { variantCount: variants ? variants.length : 0 });
    try {
      if (!variants || variants.length === 0) {
        LOG(3, 'No image variants to process', {});
        setStatus('Invalid image data');
        showNoMatch('Could not process the image. Please try again.');
        return;
      }
      if (!window.__svOcrCallbacks) window.__svOcrCallbacks = {};
      var ocrResults = [];
      var completed = 0;
      var total = variants.length;
      var finished = false;

      function finishMerge() {
        if (finished) return;
        finished = true;
        try {
          clearTimeout(overallTimer);
          variantTimers.forEach(function(t){ clearTimeout(t); });
          ocrResults.forEach(function(r){ if (window.__svOcrCallbacks[r.cbId]) delete window.__svOcrCallbacks[r.cbId]; });
          var mergedText = mergeOcrTexts(ocrResults);
          var rawTexts = ocrResults.map(function(r){ return r.type + ':' + (r.text || '').substring(0,80); }).join(' | ');
          LOG(4, 'OCR DONE', { mergedText: mergedText, rawTexts: rawTexts, variantCount: ocrResults.length });
          LAST_DEBUG.ocrVariants = ocrResults.map(function(r){ return {type: r.type, text: r.text}; });
          LAST_DEBUG.rawText = mergedText || '';
          LAST_DEBUG.ocrDebug = {
            rawText: mergedText || '',
            normalizedText: mergedText ? normalizeOCR(mergedText) : '',
            detectedBrands: (detectBrands(mergedText || '')).join(', '),
            detectedFragrance: (detectPhrases(mergedText || '')).join(', '),
            detectedConcentrations: (function(){ var cs=[]; CONCENTRATIONS.forEach(function(c){ if((mergedText||'').toLowerCase().indexOf(c)>=0) cs.push(c); }); return cs.join(', '); })(),
            ocrConfidence: ocrResults.length > 0 ? Math.round((ocrResults.filter(function(r){ return r.text && r.text.length > 5; }).length / ocrResults.length) * 100) : 0,
            variantCount: ocrResults.length,
            totalCompleted: ocrResults.length,
            mergeStrategy: 'brand-confidence-weighted'
          };
          if (!mergedText || mergedText.trim().length === 0) {
            LOG(4, 'OCR returned empty text — continuing pipeline with blank text', {});
            LAST_DEBUG.ocrFailed = true;
            LAST_DEBUG.failureReasons.push('OCR produced no readable text — continuing with visual matching and all sources');
            mergedText = '';
          }
          var cleaned = normalizeOCR(mergedText);
          var detectedBrands = detectBrands(mergedText);
          var detectedPhrases = detectPhrases(mergedText);
          // Brand inference from ALIAS_DB when no brand directly detected
          if ((!detectedBrands || detectedBrands.length === 0) && detectedPhrases && detectedPhrases.length > 0) {
            var inferredBrands = [];
            for (var pi = 0; pi < detectedPhrases.length; pi++) {
              var phrase = n(detectedPhrases[pi]);
              for (var ab in ALIAS_DB) {
                if (ALIAS_DB.hasOwnProperty(ab) && n(ab) === phrase) {
                  var brand = n(ALIAS_DB[ab][0]);
                  if (inferredBrands.indexOf(brand) < 0) inferredBrands.push(brand);
                  break;
                }
              }
            }
            if (inferredBrands.length > 0) detectedBrands = inferredBrands;
          }
          var ocrTokens = extractTokens(mergedText);
          var concentrations = [];
          CONCENTRATIONS.forEach(function(c){
            if (mergedText.toLowerCase().indexOf(c) >= 0) concentrations.push(c);
          });
          LOG(5, 'OCR DEBUG', {
            'Detected Brand:': detectedBrands.join(', ') || 'none',
            'Detected Fragrance Name:': detectedPhrases.join(', ') || 'none',
            'Detected Concentration:': concentrations.join(', ') || 'none',
            'Detected Extra Words:': ocrTokens.filter(function(t){
              return detectedBrands.every(function(b){ return b.indexOf(t) < 0; }) &&
                     detectedPhrases.every(function(p){ return p.indexOf(t) < 0; }) &&
                     concentrations.every(function(c){ return c.indexOf(t) < 0; });
            }).slice(0, 10).join(', ') || 'none',
            'Normalized Tokens:': ocrTokens.join(', ')
          });
          LOG(5, 'MATCHING START', { normalizedText: cleaned });
          LAST_DEBUG.normalizedText = cleaned;
          advanceStep(2);
          updateChip('Normalizing Text');
          advanceStep(3);
          updateChip('Detecting Brand');
          advanceStep(4);
          updateChip('Locking Brand');
          try {
            matchAndShow(mergedText, cleaned);
            LOG(5, 'MATCHING DONE', {});
          } catch(e) {
            LOG(5, 'MATCHING ERROR', { error: e && e.message });
            LAST_DEBUG.lastError = 'Matching error: ' + (e && e.message ? e.message : String(e));
            completeProgress();
            showNoMatch('An error occurred while matching. Please try again.');
          }
        } catch(e) {
          LOG(4, 'MERGE ERROR', { error: e && e.message });
          LAST_DEBUG.lastError = 'Merge error: ' + (e && e.message ? e.message : String(e));
          completeProgress();
          showNoMatch('An error occurred. Please try again.');
        }
      }

      var overallTimer = setTimeout(function(){
        if (!finished) {
          LOG(3, 'OCR OVERALL TIMEOUT (>15s)', { completed: completed, total: total });
          LAST_DEBUG.lastError = 'OCR overall timeout (>15s)';
          finishMerge();
        }
      }, 15000);

      var variantTimers = [];

      variants.forEach(function(variant){
        try {
          var base64 = (variant.dataUrl || '').split(',')[1];
          if (!base64) {
            ocrResults.push({ type: variant.type, text: '', cbId: 'failed_' + variant.type });
            completed++;
            if (completed >= total) finishMerge();
            return;
          }
          var cbId = 'ocr_' + Date.now() + '_' + Math.random().toString(36).substr(2, 8) + '_' + variant.type;
          ocrResults.push({ type: variant.type, text: '', cbId: cbId });
          window.__svOcrCallbacks[cbId] = function(result){
            try {
              var text = '';
              if (typeof result === 'string') {
                text = result;
              } else if (result && typeof result === 'object') {
                text = result.text || '';
                if (result.engine === 'mlkit') {
                  LAST_DEBUG.mlKitUsed = true;
                  LAST_DEBUG.mlKitConfidence = result.confidence || 0;
                  LAST_DEBUG.mlKitLines = result.lines || [];
                }
              }
              for (var i = 0; i < ocrResults.length; i++){
                if (ocrResults[i].cbId === cbId){ ocrResults[i].text = text; break; }
              }
              completed++;
              if (completed >= total) finishMerge();
            } catch(e) {
              completed++;
              if (completed >= total) finishMerge();
            }
          };
          setStatus('Reading label (' + variant.label + ')...');
          var vt = setTimeout(function(){
            if (!finished) {
              LOG(3, 'OCR variant timeout (>10s) - skipping', { type: variant.type });
              completed++;
              if (completed >= total) finishMerge();
            }
          }, 10000);
          variantTimers.push(vt);
          try {
            window.ScentVikingOcr.processImage(base64, cbId);
          } catch(e) {
            clearTimeout(vt);
            LAST_DEBUG.lastError = 'Native OCR error on ' + variant.type + ': ' + (e && e.message ? e.message : String(e));
            for (var j = 0; j < ocrResults.length; j++){
              if (ocrResults[j].cbId === cbId){ ocrResults[j].text = ''; break; }
            }
            completed++;
            if (completed >= total) finishMerge();
          }
        } catch(e) {
          ocrResults.push({ type: variant.type || 'unknown', text: '', cbId: 'err_' + Date.now() });
          completed++;
          if (completed >= total) finishMerge();
        }
      });
    } catch(e) {
      LOG(3, 'OCR FATAL ERROR', { error: e && e.message });
      LAST_DEBUG.lastError = 'OCR fatal: ' + (e && e.message ? e.message : String(e));
      setStatus('Processing failed.');
      showNoMatch('An error occurred while reading the label. Please try again.');
    }
  }

  function runTesseractOcr(imageData){
    var tesseractTimedOut = false;
    var tsTimeout = setTimeout(function(){
      tesseractTimedOut = true;
      LOG(3, 'Tesseract load timeout (>15s)', {});
      LAST_DEBUG.lastError = 'Tesseract load timed out';
      setStatus('OCR unavailable.');
      showNoMatch('OCR engine could not load. Please check your internet connection and try again.');
    }, 15000);
    try {
      loadTesseract().then(function(){
        if (tesseractTimedOut) return;
        clearTimeout(tsTimeout);
        try {
          setStatus('Preprocessing image...');
          var preprocessed = preprocessImage(imageData);
          LAST_DEBUG.imagePreprocessed = true;
          setStatus('Reading label...');
          runOCR(preprocessed || imageData);
        } catch(e) {
          if (tesseractTimedOut) return;
          clearTimeout(tsTimeout);
          LAST_DEBUG.lastError = 'Tesseract preprocessing error: ' + (e && e.message ? e.message : String(e));
          setStatus('Processing error.');
          showNoMatch('Could not process the image. Please try again.');
        }
      }).catch(function(err){
        if (tesseractTimedOut) return;
        clearTimeout(tsTimeout);
        LAST_DEBUG.lastError = 'OCR engine unavailable: ' + (err && err.message ? err.message : String(err));
        setStatus('OCR engine unavailable.');
        showNoMatch('OCR engine could not load. Please check your internet connection and try again.');
      });
    } catch(e) {
      if (tesseractTimedOut) return;
      clearTimeout(tsTimeout);
      LAST_DEBUG.lastError = 'Tesseract error: ' + (e && e.message ? e.message : String(e));
      setStatus('Error.');
      showNoMatch('An unexpected error occurred. Please try again.');
    }
  }

  function ocrPreprocess(imageData, callback){
    var finished = false;
    var ppTimeout = setTimeout(function(){
      if (!finished) {
        finished = true;
        LOG(3, 'PREPROCESS VARIANT TIMEOUT (>4s)', {});
        callback(null);
      }
    }, 4000);
    var done = function(result){
      if (finished) return;
      finished = true;
      clearTimeout(ppTimeout);
      callback(result);
    };
    try {
      var img = new Image();
      var instrumentId = 'pp_' + Date.now();
      img.onload = function(){
        try {
          var w = img.naturalWidth, h = img.naturalHeight;
          LOG(3, 'IMAGE LOADED', { width: w, height: h });
          if (w < 10 || h < 10) { done(null); return; }
          var scale = Math.min(2.5, 1600 / Math.max(w, h));
          if (scale < 1) scale = 1;
          var cw = Math.round(w * scale), ch = Math.round(h * scale);
          var canvas = document.createElement('canvas');
          canvas.width = cw; canvas.height = ch;
          var ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, cw, ch);

          var variants = [];

          function addVariant(type, label, cvs){
            try {
              variants.push({ dataUrl: cvs.toDataURL('image/jpeg', 0.92), type: type, label: label });
            } catch(e) {
              LOG(3, 'VARIANT FAILED', { type: type, error: e && e.message });
            }
          }

          // 1. Original (just scaled)
          var origCanvas = document.createElement('canvas');
          origCanvas.width = cw; origCanvas.height = ch;
          var octx = origCanvas.getContext('2d');
          octx.drawImage(img, 0, 0, cw, ch);
          addVariant('original', 'Original', origCanvas);

          // 2. Detect label region by edge density analysis (smart crop)
          var cropX = Math.round(cw * 0.15), cropY = Math.round(ch * 0.1);
          var cropW = Math.round(cw * 0.7), cropH = Math.round(ch * 0.8);
          try {
            var edgeMap = new Uint8Array(cw * ch);
            var tempCtx = document.createElement('canvas').getContext('2d');
            var tempCV = document.createElement('canvas');
            tempCV.width = cw; tempCV.height = ch;
            tempCtx.drawImage(img, 0, 0, cw, ch);
            var td = tempCtx.getImageData(0, 0, cw, ch).data;
            for (var ey = 1; ey < ch - 1; ey++) {
              for (var ex = 1; ex < cw - 1; ex++) {
                var idx = (ey * cw + ex) * 4;
                var gx = Math.abs(td[idx+4] - td[idx-4]) + Math.abs(td[idx+5] - td[idx-3]) + Math.abs(td[idx+6] - td[idx-2]);
                var gy = Math.abs(td[idx+cw*4] - td[idx-cw*4]) + Math.abs(td[idx+cw*4+1] - td[idx-cw*4+1]) + Math.abs(td[idx+cw*4+2] - td[idx-cw*4+2]);
                edgeMap[ey * cw + ex] = (gx + gy) > 100 ? 1 : 0;
              }
            }
            var edgeDensityRows = [];
            for (var ry = 0; ry < ch; ry++) {
              var rowCount = 0;
              for (var rx = 0; rx < cw; rx++) { if (edgeMap[ry * cw + rx]) rowCount++; }
              edgeDensityRows.push(rowCount / cw);
            }
            var maxRowDensity = 0, maxRowIdx = Math.round(ch * 0.4);
            for (var ri = Math.round(ch * 0.2); ri < Math.round(ch * 0.8); ri++) {
              if (edgeDensityRows[ri] > maxRowDensity) { maxRowDensity = edgeDensityRows[ri]; maxRowIdx = ri; }
            }
            var smartCropY = Math.max(0, Math.round(maxRowIdx - ch * 0.15));
            var smartCropH = Math.min(ch - smartCropY, Math.round(ch * 0.5));
            var smartCropX = Math.round(cw * 0.1);
            var smartCropW = Math.round(cw * 0.8);
            if (maxRowDensity > 0.03) {
              cropX = smartCropX; cropY = smartCropY; cropW = smartCropW; cropH = smartCropH;
            }
          } catch(e) { LOG(3, 'SMART CROP FAILED', { error: e && e.message }); }

          // 3. Grayscale
          try {
            var gsCanvas = document.createElement('canvas');
            gsCanvas.width = cw; gsCanvas.height = ch;
            var gctx = gsCanvas.getContext('2d');
            gctx.drawImage(img, 0, 0, cw, ch);
            var gsData = gctx.getImageData(0, 0, cw, ch);
            for (var gi = 0; gi < gsData.data.length; gi += 4){
              var gg = Math.round(0.299 * gsData.data[gi] + 0.587 * gsData.data[gi+1] + 0.114 * gsData.data[gi+2]);
              gsData.data[gi] = gg; gsData.data[gi+1] = gg; gsData.data[gi+2] = gg;
            }
            gctx.putImageData(gsData, 0, 0);
            addVariant('grayscale', 'Grayscale', gsCanvas);
          } catch(e) {
            LOG(3, 'VARIANT FAILED', { type: 'grayscale', error: e && e.message });
          }

          // 4. Adaptive contrast + sharpen (best for text clarity)
          var enhancedCanvas;
          try {
            enhancedCanvas = document.createElement('canvas');
            enhancedCanvas.width = cw; enhancedCanvas.height = ch;
            var ectx = enhancedCanvas.getContext('2d');
            ectx.drawImage(img, 0, 0, cw, ch);
            var eData = ectx.getImageData(0, 0, cw, ch);
            var ep = eData.data;
            var emin = 255, emax = 0;
            for (var ei = 0; ei < ep.length; ei += 4){
              var eg = Math.round(0.299 * ep[ei] + 0.587 * ep[ei+1] + 0.114 * ep[ei+2]);
              ep[ei] = eg; ep[ei+1] = eg; ep[ei+2] = eg;
              if (eg < emin) emin = eg; if (eg > emax) emax = eg;
            }
            var erange = emax - emin;
            if (erange > 10) {
              var stretchFactor = 255 / (erange || 1);
              for (ei = 0; ei < ep.length; ei += 4){
                var es = Math.round((ep[ei] - emin) * stretchFactor);
                if (es < 0) es = 0; if (es > 255) es = 255;
                ep[ei] = es; ep[ei+1] = es; ep[ei+2] = es;
              }
            }
            var ekernel = [0,-1,0,-1,5,-1,0,-1,0];
            var eSrc = new Uint8ClampedArray(ep);
            for (var sy = 1; sy < ch - 1; sy++){
              for (var sx = 1; sx < cw - 1; sx++){
                var eidx = (sy * cw + sx) * 4;
                var esum = 0;
                for (var eky = -1; eky <= 1; eky++){
                  for (var ekx = -1; ekx <= 1; ekx++){
                    esum += eSrc[((sy+eky)*cw + (sx+ekx))*4] * ekernel[(eky+1)*3 + (ekx+1)];
                  }
                }
                if (esum < 0) esum = 0; if (esum > 255) esum = 255;
                ep[eidx] = esum; ep[eidx+1] = esum; ep[eidx+2] = esum;
              }
            }
            ectx.putImageData(eData, 0, 0);
            addVariant('enhanced', 'Enhanced', enhancedCanvas);
          } catch(e) {
            LOG(3, 'VARIANT FAILED', { type: 'enhanced', error: e && e.message });
          }

          // 5. Glare reduction variant: darken bright pixels to recover text under glare
          try {
            var glareCanvas = document.createElement('canvas');
            glareCanvas.width = cw; glareCanvas.height = ch;
            var gctx2 = glareCanvas.getContext('2d');
            gctx2.drawImage(img, 0, 0, cw, ch);
            var gd = gctx2.getImageData(0, 0, cw, ch);
            for (var gi2 = 0; gi2 < gd.data.length; gi2 += 4){
              var gl = 0.299*gd.data[gi2] + 0.587*gd.data[gi2+1] + 0.114*gd.data[gi2+2];
              if (gl > 200) {
                gd.data[gi2] = Math.round(gd.data[gi2] * 0.5);
                gd.data[gi2+1] = Math.round(gd.data[gi2+1] * 0.5);
                gd.data[gi2+2] = Math.round(gd.data[gi2+2] * 0.5);
              }
            }
            gctx2.putImageData(gd, 0, 0);
            addVariant('glare_reduced', 'Glare Reduced', glareCanvas);
          } catch(e) { LOG(3, 'VARIANT FAILED', { type: 'glare_reduced', error: e && e.message }); }

          // 6. Smart crop of original
          try {
            var c4 = document.createElement('canvas');
            c4.width = Math.round(cropW); c4.height = Math.round(cropH);
            c4.getContext('2d').drawImage(origCanvas, Math.round(cropX), Math.round(cropY), Math.round(cropW), Math.round(cropH), 0, 0, Math.round(cropW), Math.round(cropH));
            addVariant('smart_crop', 'Smart Crop', c4);
          } catch(e) {
            LOG(3, 'VARIANT FAILED', { type: 'smart_crop', error: e && e.message });
          }

          // 7. Enhanced + smart crop
          if (enhancedCanvas) {
            try {
              var c5 = document.createElement('canvas');
              c5.width = Math.round(cropW); c5.height = Math.round(cropH);
              c5.getContext('2d').drawImage(enhancedCanvas, Math.round(cropX), Math.round(cropY), Math.round(cropW), Math.round(cropH), 0, 0, Math.round(cropW), Math.round(cropH));
              addVariant('enhanced_crop', 'Enhanced Crop', c5);
            } catch(e) {
              LOG(3, 'VARIANT FAILED', { type: 'enhanced_crop', error: e && e.message });
            }
          }

          // 8. Upscaled smart crop
          try {
            if (cropW < 800 || cropH < 600) {
              var upscale = Math.min(3, Math.max(1.5, 800 / Math.max(Math.round(cropW), 1)));
              var c6 = document.createElement('canvas');
              c6.width = Math.round(cropW * upscale);
              c6.height = Math.round(cropH * upscale);
              c6.getContext('2d').drawImage(origCanvas, Math.round(cropX), Math.round(cropY), Math.round(cropW), Math.round(cropH), 0, 0, c6.width, c6.height);
              addVariant('upscaled_crop', 'Upscaled (' + upscale.toFixed(1) + 'x)', c6);
            }
          } catch(e) {
            LOG(3, 'VARIANT FAILED', { type: 'upscaled_crop', error: e && e.message });
          }

          // 9. Inverted (white text on black — helps some OCR engines)
          try {
            var invCanvas = document.createElement('canvas');
            invCanvas.width = Math.round(cropW); invCanvas.height = Math.round(cropH);
            var ictx = invCanvas.getContext('2d');
            ictx.drawImage(enhancedCanvas || origCanvas, Math.round(cropX), Math.round(cropY), Math.round(cropW), Math.round(cropH), 0, 0, Math.round(cropW), Math.round(cropH));
            var id = ictx.getImageData(0, 0, Math.round(cropW), Math.round(cropH));
            for (var ii = 0; ii < id.data.length; ii += 4){
              id.data[ii] = 255 - id.data[ii];
              id.data[ii+1] = 255 - id.data[ii+1];
              id.data[ii+2] = 255 - id.data[ii+2];
            }
            ictx.putImageData(id, 0, 0);
            addVariant('inverted', 'Inverted', invCanvas);
          } catch(e) { LOG(3, 'VARIANT FAILED', { type: 'inverted', error: e && e.message }); }

          LOG(3, 'VARIANTS PRODUCED', { count: variants.length });
          LAST_DEBUG.preprocessVariantCount = variants.length;
          done(variants.length > 0 ? variants : null);
        } catch(e) {
          LOG(3, 'PREPROCESS ONLOAD ERROR', { error: e && e.message });
          done(null);
        }
      };
      img.onerror = function(){ LOG(3, 'IMAGE LOAD FAILED', {}); done(null); };
      img.src = imageData;
    } catch(e) {
      LOG(3, 'PREPROCESS CONSTRUCTOR ERROR', { error: e && e.message });
      done(null);
    }
  }

  function preprocessImage(imageData){
    try {
      var img = new Image();
      img.src = imageData;
      if (!img.complete && img.naturalWidth === 0) {
        var canvas = document.createElement('canvas');
        var ctx = canvas.getContext('2d');
        var tempImg = new Image();
        var loaded = false;
        tempImg.onload = function(){
          canvas.width = tempImg.naturalWidth;
          canvas.height = tempImg.naturalHeight;
          ctx.drawImage(tempImg, 0, 0);
          loaded = true;
        };
        tempImg.src = imageData;
        if (!loaded) return null;
        return processCanvasFrame(canvas, ctx);
      }
      canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth || img.width;
      canvas.height = img.naturalHeight || img.height;
      ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);
      return processCanvasFrame(canvas, ctx);
    } catch(e){
      LAST_DEBUG.lastError = 'Preprocessing error: ' + (e && e.message ? e.message : String(e));
      return null;
    }
  }

  function processCanvasFrame(canvas, ctx){
    var w = canvas.width;
    var h = canvas.height;
    if (w < 100 || h < 100) return canvas.toDataURL('image/jpeg', 0.9);

    var cropX = Math.round(w * 0.1);
    var cropY = Math.round(h * 0.08);
    var cropW = Math.round(w * 0.8);
    var cropH = Math.round(h * 0.84);
    var cropped = document.createElement('canvas');
    cropped.width = cropW;
    cropped.height = cropH;
    var cctx = cropped.getContext('2d');
    cctx.drawImage(canvas, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);

    var data = cctx.getImageData(0, 0, cropW, cropH);
    var pixels = data.data;

    var min = 255, max = 0;
    for (var i = 0; i < pixels.length; i += 4){
      var gray = Math.round(0.299 * pixels[i] + 0.587 * pixels[i+1] + 0.114 * pixels[i+2]);
      if (gray < min) min = gray;
      if (gray > max) max = gray;
      pixels[i] = gray;
      pixels[i+1] = gray;
      pixels[i+2] = gray;
    }
    var range = max - min;
    if (range > 10){
      for (i = 0; i < pixels.length; i += 4){
        var scaled = Math.round((pixels[i] - min) / range * 255);
        if (scaled < 0) scaled = 0;
        if (scaled > 255) scaled = 255;
        pixels[i] = scaled;
        pixels[i+1] = scaled;
        pixels[i+2] = scaled;
      }
    }

    var sharpKernel = [0, -1, 0, -1, 5, -1, 0, -1, 0];
    var sharpData = new Uint8ClampedArray(pixels);
    for (var y = 1; y < cropH - 1; y++){
      for (var x = 1; x < cropW - 1; x++){
        var idx = (y * cropW + x) * 4;
        var sum = 0;
        for (var ky = -1; ky <= 1; ky++){
          for (var kx = -1; kx <= 1; kx++){
            var nIdx = ((y + ky) * cropW + (x + kx)) * 4;
            sum += pixels[nIdx] * sharpKernel[(ky + 1) * 3 + (kx + 1)];
          }
        }
        if (sum < 0) sum = 0;
        if (sum > 255) sum = 255;
        sharpData[idx] = sum;
        sharpData[idx+1] = sum;
        sharpData[idx+2] = sum;
      }
    }

    data.data.set(sharpData);
    cctx.putImageData(data, 0, 0);

    var finalCanvas = document.createElement('canvas');
    finalCanvas.width = Math.min(1200, cropW);
    finalCanvas.height = Math.round(cropH * (finalCanvas.width / cropW));
    var fctx = finalCanvas.getContext('2d');
    fctx.drawImage(cropped, 0, 0, finalCanvas.width, finalCanvas.height);

    return finalCanvas.toDataURL('image/jpeg', 0.92);
  }

  function loadTesseract(){
    return new Promise(function(resolve, reject){
      if (TESSERACT_LOADED && window.Tesseract){ resolve(window.Tesseract); return; }
      if (TESSERACT_LOADING){
        var check = setInterval(function(){
          if (window.Tesseract){ clearInterval(check); resolve(window.Tesseract); }
        }, 200);
        setTimeout(function(){ clearInterval(check); reject(new Error('Tesseract load timeout')); }, 45000);
        return;
      }
      TESSERACT_LOADING = true;
      var script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
      script.onload = function(){
        TESSERACT_LOADED = true;
        TESSERACT_LOADING = false;
        if (window.Tesseract) resolve(window.Tesseract);
        else reject(new Error('Tesseract not found after load'));
      };
      script.onerror = function(){
        TESSERACT_LOADING = false;
        reject(new Error('Failed to load Tesseract.js from CDN'));
      };
      document.head.appendChild(script);
    });
  }

  function runOCR(imageData){
    setStatus('Processing text...');
    window.Tesseract.recognize(
      imageData,
      'eng',
      {
        logger: function(m){
          if (m.status === 'recognizing text'){
            var pct = Math.round((m.progress || 0) * 100);
            setStatus('Reading label... ' + pct + '%');
          }
        }
      }
    ).then(function(result){
      var text = (result && result.data && result.data.text) || '';
      LAST_DEBUG.rawText = text;
      var cleaned = normalizeOCR(text);
      LAST_DEBUG.normalizedText = cleaned;
      setStatus('Matching fragrance...');
      setTimeout(function(){ matchAndShow(text, cleaned); }, 400);
    }).catch(function(err){
      LAST_DEBUG.lastError = err && err.message ? err.message : String(err || 'OCR failed');
      LAST_DEBUG.cameraErrorLog.push({ time: new Date().toISOString(), error: LAST_DEBUG.lastError });
      setStatus('Could not read text.');
      setTimeout(function(){ showNoMatch('The label could not be read clearly. Try a different angle or better lighting.'); }, 1000);
    });
  }

  function fixOcrMistakes(text){
    if (!text) return '';
    var t = text;
    // Common OCR digit-to-letter confusions
    t = t.replace(/0/g, 'O');
    t = t.replace(/(?<=[A-Za-z])1/g, 'l');
    t = t.replace(/(?<=[A-Za-z])5/g, 'S');
    t = t.replace(/(?<=[A-Za-z])8/g, 'B');
    // Letter pairs often confused by OCR
    t = t.replace(/rn/g, 'm');
    t = t.replace(/cl/g, 'd');
    // Strip trailing/leading punctuation that OCR adds
    t = t.replace(/^[\s\.\,\;\:\!\?\-]+/, '');
    t = t.replace(/[\s\.\,\;\:\!\?\-]+$/, '');
    return t;
  }

  function normalizeOCR(text){
    var t = fixOcrMistakes(text || '');
    t = t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
    // Replace common OCR artifacts: hyphens, dots, slashes, underscores, asterisks with spaces
    t = t.replace(/[\-_•\*\/\\\[\]\(\)\{\}]/g, ' ');
    // Preserve Arabic (\u0600-\u06FF), extended Arabic (\u0750-\u077F), other Unicode letters
    t = t.replace(/[^\u0600-\u06ff\u0750-\u077f\w \/\-\.]/g, ' ');
    // Collapse multiple spaces
    t = t.replace(/\s+/g, ' ').trim();
    // Remove spaces between letters and digits (handles "eau 123" -> "eau123", "torino 21" -> "torino21")
    t = t.replace(/([a-z\u0600-\u06ff])\s+(\d)/g, '$1$2');
    t = t.replace(/(\d)\s+([a-z\u0600-\u06ff])/g, '$1$2');
    return t;
  }

  function extractTokens(text){
    if (!text) return [];
    var t = text.toLowerCase();
    t = t.replace(/[^\u0600-\u06ff\u0750-\u077f\w \/\-\.]/g, ' ');
    return t.split(/\s+/).filter(function(w){ return w.length > 0 && w.length <= 30; });
  }

  function mergeOcrTexts(results){
    if (!results || results.length === 0) return '';
    var rawTexts = results.map(function(r){ return r.text || ''; });
    var bestText = rawTexts.slice().sort(function(a,b){ return b.length - a.length; })[0] || '';
    var brandCounts = [];
    for (var ri = 0; ri < rawTexts.length; ri++){
      var lower = rawTexts[ri].toLowerCase();
      var count = 0;
      for (var bi = 0; bi < BRAND_NAMES.length; bi++){
        if (lower.indexOf(BRAND_NAMES[bi]) >= 0) count += 3;
      }
      for (var pi = 0; pi < FRAGRANCE_PHRASES.length; pi++){
        if (lower.indexOf(FRAGRANCE_PHRASES[pi]) >= 0) count += 4;
      }
      for (var ci = 0; ci < CONCENTRATIONS.length; ci++){
        if (lower.indexOf(CONCENTRATIONS[ci]) >= 0) count += 2;
      }
      brandCounts.push(count);
    }
    var bestIdx = 0;
    for (var bci = 1; bci < brandCounts.length; bci++){
      if (brandCounts[bci] > brandCounts[bestIdx]) bestIdx = bci;
    }
    if (brandCounts[bestIdx] > 0) bestText = rawTexts[bestIdx];
    var seen = {};
    var merged = [];
    var bestTokens = extractTokens(bestText);
    for (var j = 0; j < bestTokens.length; j++){
      var t = bestTokens[j];
      if (!seen[t]){ seen[t] = true; merged.push(t); }
    }
    for (var ri2 = 0; ri2 < rawTexts.length; ri2++){
      if (ri2 === bestIdx) continue;
      var otherTokens = extractTokens(rawTexts[ri2]);
      for (var j2 = 0; j2 < otherTokens.length; j2++){
        var t2 = otherTokens[j2];
        if (!seen[t2]){ seen[t2] = true; merged.push(t2); }
      }
    }
    return merged.join(' ');
  }

  function expandText(text){
    var cleaned = n(text);
    var expansions = [cleaned];
    CONCENTRATIONS.forEach(function(c){
      var re = new RegExp('\\b' + c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i');
      if (re.test(text)){
        expansions.push(cleaned.replace(re, ''));
      }
    });
    // Expand known abbreviations in OCR text
    for (var abbr in ALIAS_DB){
      if (ALIAS_DB.hasOwnProperty(abbr)){
        var re = new RegExp('\\b' + abbr.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i');
        if (re.test(text)){
          var alias = ALIAS_DB[abbr];
          expansions.push(n(alias[0] + ' ' + alias[1]));
          expansions.push(n(alias[1]));
        }
      }
    }
    // Auto-abbreviation: expand individual OCR tokens that match alias keys
    var tokens = text.split(/\s+/);
    for (var ti = 0; ti < tokens.length; ti++){
      var tk = n(tokens[ti]);
      if (!tk || tk.length < 2) continue;
      for (var abbr2 in ALIAS_DB){
        if (ALIAS_DB.hasOwnProperty(abbr2) && n(abbr2) === tk){
          var alias2 = ALIAS_DB[abbr2];
          expansions.push(n(alias2[0] + ' ' + alias2[1]));
          expansions.push(n(alias2[1]));
          break;
        }
      }
    }
    var result = expansions.join(' ').replace(/\s+/g, ' ').trim();
    LAST_DEBUG.expandedText = result;
    return result;
  }

  var BRAND_NAMES = [
    'lattafa','afnan','amouage','armaf','versace','dior','xerjoff',
    'maison alhambra','swiss arabian','creed','nishane','roja',
    'viktor rolf','viktor & rolf','viktor&rolf',
    'tom ford','ysl','yves saint laurent','paco rabanne','giorgio armani',
    'chanel','parfums de marly','mancera','initio','le labo',
    'maison margiela','hugo boss','gucci','prada','valentino',
    'dolce gabbana','jean paul gaultier','carolina herrera','burberry',
    'ralph lauren','calvin klein','givenchy','hermes','cartier',
    'bvlgari','montale','mfk','maison francis kurkdjian','kilian',
    'byredo','jo malone','diptyque','penhaligons','aqua di parma',
    'tiziana terenzi','profumum roma','sospiro','bdk','ex nihilo',
    'frapin','nasomatto','orto parisi','slumberhouse','imaginary authors',
    'emporio armani','elia','al haramain','rasasi','ajmal','swiss arabian','paris corner',
    'goldfield & banks','goldfield banks',
    'fragrance world','lataffa','dolce&gabbana','dolce gabbana',
    'burberry','hermes','cartier','bvlgari','mont blanc',
    'ferrari','boss','calvin klein','ck','tommy hilfiger',
    'elie saab','oscar de la renta','narciso rodriguez','issey miyake',
    'kenzo','annick goutal','lalique','molton brown','penhaligon',
    'ard al zaafaran','ard al zaafran','lattafa pride','al haramain','al haramain amber oud',
    'maison alhambra','paris corner','fragrance world','emir','zakat',
    'rizk','ahmed al maghribi','ahmed al maghribi','ahmedalmaghribi',
    'musk d\'arabie','arabian','arabia','al wataniah','wataniah',
    'dubai','golden dubai','sharaf','zaharoff','hind al oud',
    'badee al oud','badee','al oud','oud','maahir',
    'khamrah','asha','qasad','raghba','ramz',
    'dareej','hayba','marj','mughal','emperor',
    'fakhar','shaheen','saqeer','qasamat',
    'qaa\'ed','tariq','watd al','shaghaf'
  ];

  var FRAGRANCE_PHRASES = [
    'asad bourbon','teriaq intense','turathi electric',
    'club de nuit intense man','club de nuit iconic','club de nuit blue iconic',
    'bleu de chanel','baccarat rouge 540','essence of casablanca',
    'nectar d\'afrique','oud for glory','oud for greatness',
    'tobacco vanille','tuscan leather','ombre leather',
    'lost cherry','black orchid','neroli portofino',
    'santal 33','another 13','the noir 29',
    'gentle fluidity','grand soir','oud satin mood',
    'delina exclusif','fakhar black','fakhar rose',
    'supremacy silver','supremacy incense','not only intense',
    'supremacy gold','fakhrulmalook','sauvage elixir',
    'la nuit de l\'homme','stronger with you','coco mademoiselle',
    'luna rossa carbon','aqua di gio','acqua di gio',
    'born in roma','coral fantasy','yellow dream',
    'infusion d\'homme','amber pour homme','l\'homme',
    'allure homme sport','platinum egoiste','lazy sunday morning',
    'by the fireplace','suede et safran','fan your flames',
    'wulong cha','hacivat x','sultan vetiver',
    'cedrat boise','instant crush','red tobacco',
    'eternal oud','toscano leather','ambergris show',
    'palo santo','oud wood','sol de janeiro','cherry smoke',
    'electric cherry','bitter peach','vanilla sex','ebene fume',
    'fucking fabulous','rose prick','soleil blanc',
    'sauvage edt','sauvage edp','sauvage parfum',
    'luna rossa','infusion d homme','amber pour homme',
    'la male','le male','ultra male','scandal','invictus victory',
    '1 million','one million','phantom','fame',
    'j\'adore','miss dior','dior homme','homme intense',
    'dior homme intense','dior homme parfum','feve delicieuse',
    'spicebomb extreme','spicebomb','9pm','night out',
    'spicebomb metallic musk','stronger with you sandalwood','9pm night out','emporio armani',
    'le beau paradise garden','le beau le parfum','paradise garden',
    'torino21','torino 21','torino twenty one','h24',
    'khamrah dukhan','honor & glory','badee al oud honor & glory',
    'supremacy collectors edition','turathi electric','sauvage elixir',
    'bling','incense 01','essence of casablanca',
    'ingenious ginger','ser al malik','ser al malika',
    'khamrah','khamrah qahwa','khamrah wahda','khamrah waha',
    'qahwa','wahda','waha',
    '9pm night out','night out','9pm',
    'club de nuit','club de nuit intense',
    'blue de chanel',
    'sauvage edt','sauvage edp','sauvage parfum','sauvage elixir',
    'layton exclusif','layton','hacivat','torino 21',
    'naxos','percival','pegasus','herold',
    'badee al oud','badee','al oud',
    'fakhar','maahir','shaheen',
    'qaa\'ed','shaghaf','ashraf','dareej',
    'musk d\'arabie','musk arabie',
    'oud for glory','oud for greatness',
    'amber oud','amber oud gold','amber oud ruby','amber oud blue',
    'eternal oud','infusion d homme','infusion d\'homme',
    'l\'homme ideal','l\'homme',
    'y edp','y edt','ysl y',
    'allure homme','allure homme sport',
    'bleu de chanel','bleu de chanel edp','bleu de chanel edt','bleu de chanel parfum',
    'sauvage','dior sauvage','sauvage elixir','sauvage edt','sauvage edp','sauvage parfum',
    'acqua di gio','aqua di gio','acqua di gio profondo','acqua di gio profumo',
    'stronger with you','stronger with you intensely','stronger with you absolutely',
    'spicebomb','spicebomb extreme','spicebomb night vision','spicebomb infrared',
    'the one','dolce gabbana the one','the one edp',
    'invictus','invictus victory','invictus aqua',
    'le male','le male le parfum','ultra male','la male','la nuit de l\'homme',
    'santal 33','another 13','the noir 29','baies 19',
    'baccarat rouge 540','baccarat rouge','rouge 540',
    'coco mademoiselle','chanel no 5','chanel no 5',
    'miss dior','dior homme','dior homme intense','dior homme sport','dior homme parfum',
    'j\'adore','poison','hypnotic poison'
  ];

  /* ----- BRAND LOGO RECOGNITION (visual only, independent of OCR) ----- */
  var LOGO_PATTERNS = {
    'dior': { keywords: ['dior'], colors: { minBright: 30, maxBright: 220 }, contrast: 0.15 },
    'chanel': { keywords: ['chanel'], colors: { minBright: 20, maxBright: 230 }, contrast: 0.18 },
    'creed': { keywords: ['creed'], colors: { minBright: 40, maxBright: 200 }, contrast: 0.12 },
    'lattafa': { keywords: ['lattafa'], colors: { minBright: 50, maxBright: 210 }, contrast: 0.14 },
    'afnan': { keywords: ['afnan'], colors: { minBright: 45, maxBright: 205 }, contrast: 0.13 },
    'swiss arabian': { keywords: ['swiss arabian','swissarabian'], colors: { minBright: 40, maxBright: 215 }, contrast: 0.12 },
    'armaf': { keywords: ['armaf','armaf cdni','club de nuit'], colors: { minBright: 50, maxBright: 220 }, contrast: 0.14 },
    'maison alhambra': { keywords: ['maison alhambra','alhambra'], colors: { minBright: 55, maxBright: 200 }, contrast: 0.11 },
    'parfums de marly': { keywords: ['parfums de marly','pdml','pdm'], colors: { minBright: 60, maxBright: 195 }, contrast: 0.10 },
    'xerjoff': { keywords: ['xerjoff'], colors: { minBright: 50, maxBright: 210 }, contrast: 0.13 },
    'roja': { keywords: ['roja'], colors: { minBright: 55, maxBright: 205 }, contrast: 0.12 },
    'versace': { keywords: ['versace'], colors: { minBright: 40, maxBright: 230 }, contrast: 0.16 },
    'paco rabanne': { keywords: ['paco rabanne','paco','rabanne'], colors: { minBright: 50, maxBright: 220 }, contrast: 0.15 },
    'tom ford': { keywords: ['tom ford','tomford'], colors: { minBright: 30, maxBright: 240 }, contrast: 0.17 },
    'nishane': { keywords: ['nishane'], colors: { minBright: 50, maxBright: 210 }, contrast: 0.13 },
    'mancera': { keywords: ['mancera'], colors: { minBright: 45, maxBright: 215 }, contrast: 0.14 },
    'maison francis kurkdjian': { keywords: ['mfk','kurkdjian','maison francis'], colors: { minBright: 55, maxBright: 200 }, contrast: 0.11 },
    'jean paul gaultier': { keywords: ['jean paul gaultier','jpg','gaultier'], colors: { minBright: 50, maxBright: 225 }, contrast: 0.15 },
    'giorgio armani': { keywords: ['giorgio armani','armani','emporio armani'], colors: { minBright: 45, maxBright: 220 }, contrast: 0.14 },
    'ysl': { keywords: ['ysl','yves saint laurent'], colors: { minBright: 40, maxBright: 230 }, contrast: 0.16 },
    'burberry': { keywords: ['burberry'], colors: { minBright: 50, maxBright: 210 }, contrast: 0.13 },
    'gucci': { keywords: ['gucci'], colors: { minBright: 55, maxBright: 205 }, contrast: 0.12 },
    'hermes': { keywords: ['hermes'], colors: { minBright: 45, maxBright: 215 }, contrast: 0.14 },
    'al haramain': { keywords: ['al haramain','haramain'], colors: { minBright: 40, maxBright: 220 }, contrast: 0.13 },
    'rasasi': { keywords: ['rasasi'], colors: { minBright: 50, maxBright: 210 }, contrast: 0.12 },
    'ajmal': { keywords: ['ajmal'], colors: { minBright: 55, maxBright: 205 }, contrast: 0.11 },
    'fragrance world': { keywords: ['fragrance world','fragranceworld'], colors: { minBright: 50, maxBright: 215 }, contrast: 0.13 }
  };

  /* ----- BOTTLE FAMILY DATABASE ----- */
  var BOTTLE_FAMILIES = {
    'jean paul gaultier': {
      brand: 'jean paul gaultier',
      families: ['torso'],
      shape: 'human torso silhouette, broad shoulders, narrow waist',
      aspectRatioRange: [0.28, 0.45],
      capShape: 'metal or plastic atomizer cap on torso head',
      colors: ['silver', 'clear', 'black', 'gold'],
      labelPosition: 'front torso',
      perfumes: ['le male', 'le male le parfum', 'le male elixir', 'ultra male', 'le beau']
    },
    'dior sauvage': {
      brand: 'dior',
      families: ['tall rectangular', 'modern'],
      shape: 'tall rectangular, dark gradient glass, magnetic cap',
      aspectRatioRange: [0.35, 0.55],
      capShape: 'magnetic, wide flat top, metal insert',
      colors: ['dark blue', 'black', 'navy'],
      labelPosition: 'front centered',
      perfumes: ['sauvage', 'sauvage edt', 'sauvage edp', 'sauvage parfum', 'sauvage elixir']
    },
    'bleu de chanel': {
      brand: 'chanel',
      families: ['square', 'minimalist'],
      shape: 'square glass block, thick flat cap',
      aspectRatioRange: [0.5, 0.75],
      capShape: 'thick square, flat top, magnetic',
      colors: ['clear', 'blue', 'deep blue'],
      labelPosition: 'front centered',
      perfumes: ['bleu de chanel', 'bleu de chanel edt', 'bleu de chanel edp', 'bleu de chanel parfum']
    },
    'lattafa khamrah': {
      brand: 'lattafa',
      families: ['hourglass', 'curvy'],
      shape: 'hourglass curvy bottle with gold metallic frame',
      aspectRatioRange: [0.38, 0.52],
      capShape: 'gold dome or gold cap with marble pattern',
      colors: ['gold', 'amber', 'brown', 'cream'],
      labelPosition: 'front wrap',
      perfumes: ['khamrah', 'khamrah qahwa']
    },
    'afnan 9pm': {
      brand: 'afnan',
      families: ['star', 'geometric'],
      shape: 'star-shaped faceted bottle, translucent glow',
      aspectRatioRange: [0.55, 0.75],
      capShape: 'star-shaped faceted cap matching bottle',
      colors: ['purple', 'translucent purple', 'dark'],
      labelPosition: 'front centered',
      perfumes: ['9pm']
    },
    'armaf club de nuit': {
      brand: 'armaf',
      families: ['classic spray', 'tall shouldered'],
      shape: 'classic tall shouldered bottle, spray nozzle, silver band',
      aspectRatioRange: [0.32, 0.48],
      capShape: 'silver metallic cap, cylindrical',
      colors: ['clear', 'silver', 'black', 'dark'],
      labelPosition: 'front centered wrap',
      perfumes: ['club de nuit intense man', 'club de nuit iconic', 'club de nuit sillage']
    },
    'swiss arabian': {
      brand: 'swiss arabian',
      families: ['round', 'dome', 'premium'],
      shape: 'round or faceted bottle with dome cap, premium heft',
      aspectRatioRange: [0.45, 0.65],
      capShape: 'dome cap, gold or silver, faceted',
      colors: ['gold', 'amber', 'clear', 'diamond', 'crystal'],
      labelPosition: 'front centered or wrap',
      perfumes: ['essence de casablanca', 'incense 01', 'shaghaf', 'aqa']
    },
    'goldfield & banks': {
      brand: 'goldfield & banks',
      families: ['square clear', 'minimalist luxury'],
      shape: 'square clear glass bottle with wooden cap',
      aspectRatioRange: [0.55, 0.8],
      capShape: 'wooden disc cap, natural wood grain',
      colors: ['clear', 'light gold', 'pale'],
      labelPosition: 'front minimal',
      perfumes: ['ingenious ginger', 'sunshine', 'pacific rock', 'silky woods', 'blue cyprus']
    },
    'xerjoff': {
      brand: 'xerjoff',
      families: ['decanter', 'ornate'],
      shape: 'decanter style, heavy glass, cap on chain or ornate top',
      aspectRatioRange: [0.4, 0.6],
      capShape: 'metal cap on chain, ornate crown or heavy metal',
      colors: ['clear', 'amber', 'dark', 'black', 'gold'],
      labelPosition: 'front centered ornate',
      perfumes: ['erba pura', 'naxos', '1861', '1888', 'more than words']
    },
    'parfums de marly': {
      brand: 'parfums de marly',
      families: ['heavy glass', 'luxury shield'],
      shape: 'heavy thick glass, horseshoe shield emblem, wide base',
      aspectRatioRange: [0.45, 0.65],
      capShape: 'metal cap, shield or crest design',
      colors: ['clear', 'amber', 'dark red', 'deep blue', 'gold'],
      labelPosition: 'front centered with shield',
      perfumes: ['layton', 'delina', 'pegasus', 'carlisle', 'percival']
    }
  };

  function detectBottleFamily(features){
    if (!features) return { family: null, confidence: 0, brands: [] };
    var ar = features.aspectRatio || 0;
    var bc = features.bottleConfidence || 0;
    var cap = (features.capRegionRatio || 0) > 0.1;
    var shapeScore = features.shapeScore || 0;
    var colorScore = features.colorScore || 0;
    var best = { family: null, confidence: 0, brands: [] };
    for (var key in BOTTLE_FAMILIES) {
      if (!BOTTLE_FAMILIES.hasOwnProperty(key)) continue;
      var family = BOTTLE_FAMILIES[key];
      var matchPct = 0;
      var checks = 0;
      if (ar > 0 && family.aspectRatioRange) {
        if (ar >= family.aspectRatioRange[0] && ar <= family.aspectRatioRange[1]) matchPct += 0.3;
        checks++;
      }
      if (shapeScore > 5) { matchPct += 0.15; checks++; }
      if (colorScore > 3) { matchPct += 0.15; checks++; }
      if (cap) { matchPct += 0.15; checks++; }
      if (bc > 40) { matchPct += 0.15; checks++; }
      var conf = checks > 0 ? Math.round((matchPct / Math.max(checks * 0.3, 1)) * 100) : 0;
      if (conf > best.confidence) {
        best = { family: key, confidence: Math.min(conf, 90), brands: [family.brand], label: family.families[0] };
      }
    }
    return best;
  }

  function isOcrWeak(ocrText){
    if (!ocrText || ocrText.length < 5) return true;
    var cleaned = ocrText.replace(/[^a-zA-Z0-9]/g, '').length;
    return cleaned < 8;
  }

  /* ----- NO-LABEL BOTTLE MATCHING ----- */
  function noLabelBottleMatch(features){
    // When OCR is weak, match purely on bottle features + family
    var family = detectBottleFamily(features);
    var candidates = [];
    var db = getDB();
    if (!db || db.length === 0) return { family: family, matches: [] };
    if (!family || !family.brands || family.brands.length === 0) return { family: family, matches: [] };
    // Score every perfume from detected family brand(s)
    family.brands.forEach(function(fBrand){
      db.forEach(function(p){
        if (n(p.brand || '') === n(fBrand)) {
          candidates.push({
            perfume: p,
            score: 50 + family.confidence * 0.3,
            confidence: family.confidence,
            sources: ['Bottle Family',
              'Bottle Fingerprint', 'Visual'],
            reasons: [{ a:'BottleFamily', s:20, d:'Bottle family match: ' + family.family },
              { a:'VisualFamily', s:15, d:'Visual bottle features match ' + family.family }]
          });
        }
      });
    });
    // Also check fingerprints for any brand
    var fp = loadFingerprints();
    if (fp) {
      db.forEach(function(p){
        var pName = n(p.name || '');
        if (fp[pName] && fp[pName].fp) {
          var fpMatch = matchBottleFingerprint('', p.name || '');
          if (fpMatch >= 50) {
            candidates.push({
              perfume: p,
              score: 40 + fpMatch * 0.3,
              confidence: Math.round(fpMatch * 0.7),
              sources: ['Bottle Fingerprint', 'Visual'],
              reasons: [{ a:'Fingerprint', s:20, d:'Bottle fingerprint match: ' + fpMatch + '%' }]
            });
          }
        }
      });
    }
    // Deduplicate
    var seen = {};
    candidates = candidates.filter(function(c){
      var key = n(c.perfume && c.perfume.name || '');
      if (seen[key]) { seen[key].score = Math.max(seen[key].score, c.score); return false; }
      seen[key] = c;
      return true;
    });
    candidates.sort(function(a, b){ return b.score - a.score; });
    return { family: family, matches: candidates.slice(0, 10) };
  }

  /* ----- BOTTLE FINGERPRINT SYSTEM ----- */
  var FINGERPRINT_DB = null;
  function loadFingerprints(){
    try {
      if (!FINGERPRINT_DB) {
        var data = localStorage.getItem('sv_bottle_fingerprints');
        FINGERPRINT_DB = data ? JSON.parse(data) : {};
      }
    } catch(e) { FINGERPRINT_DB = {}; }
    return FINGERPRINT_DB;
  }
  function saveFingerprints(){
    try { localStorage.setItem('sv_bottle_fingerprints', JSON.stringify(FINGERPRINT_DB || {})); } catch(e) {}
  }
  function getBottleFingerprint(perfumeName){
    loadFingerprints();
    return FINGERPRINT_DB ? FINGERPRINT_DB[n(perfumeName)] : null;
  }
  function storeBottleFingerprint(perfumeName, features){
    if (!features) return;
    loadFingerprints();
    var key = n(perfumeName);
    if (!FINGERPRINT_DB) FINGERPRINT_DB = {};
    FINGERPRINT_DB[key] = {
      fp: features,
      ts: Date.now(),
      count: (FINGERPRINT_DB[key] ? FINGERPRINT_DB[key].count || 0 : 0) + 1
    };
    // Keep max 500 fingerprints
    var keys = Object.keys(FINGERPRINT_DB);
    if (keys.length > 500) {
      var oldest = keys.sort(function(a,b){ return (FINGERPRINT_DB[a].ts||0) - (FINGERPRINT_DB[b].ts||0); })[0];
      delete FINGERPRINT_DB[oldest];
    }
    saveFingerprints();
  }
  function extractBottleFeatures(objResult, visualBreakdown){
    var features = {};
    if (objResult) {
      features.aspectRatio = objResult.aspectRatio || 0;
      features.bottleConfidence = objResult.bottleConfidence || objResult.confidence || 0;
      features.shapeScore = objResult.shapeScore || 0;
      features.edgeScore = objResult.edgeScore || 0;
      features.colorScore = objResult.colorScore || 0;
      features.silhouetteScore = objResult.silhouetteScore || 0;
      features.capRegionRatio = objResult.capRegionRatio || 0;
      features.silhouetteType = objResult.silhouetteType || '';
      features.dominantColor = objResult.dominantColor || '';
      features.capShapeType = objResult.capShapeType || '';
    }
    if (visualBreakdown) {
      features.neckScore = visualBreakdown.neckScore || 0;
      features.labelScore = visualBreakdown.labelScore || 0;
      features.labelContrast = visualBreakdown.labelContrast || 0;
      features.bottleFamily = visualBreakdown.bottleFamily || '';
      features.bottleFamilyConfidence = visualBreakdown.bottleFamilyConfidence || 0;
    }
    return features;
  }
  function matchBottleFingerprint(ocrText, perfumeName){
    var fp = getBottleFingerprint(perfumeName);
    if (!fp) return 0;
    var features = LAST_DEBUG.bottleFeatures;
    if (!features) return 0;
    var stored = fp.fp || {};
    var matches = 0;
    var total = 0;
    if (stored.aspectRatio && features.aspectRatio) {
      var ratioDiff = Math.abs(stored.aspectRatio - features.aspectRatio);
      if (ratioDiff < 0.1) matches++;
      total++;
    }
    if (stored.bottleConfidence && features.bottleConfidence) {
      if (Math.abs(stored.bottleConfidence - features.bottleConfidence) < 20) matches++;
      total++;
    }
    if (stored.shapeScore && features.shapeScore) {
      if (Math.abs(stored.shapeScore - features.shapeScore) < 8) matches++;
      total++;
    }
    if (stored.capRegionRatio && features.capRegionRatio) {
      if (Math.abs(stored.capRegionRatio - features.capRegionRatio) < 0.15) matches++;
      total++;
    }
    if (stored.labelContrast && features.labelContrast) {
      if (Math.abs(stored.labelContrast - features.labelContrast) < 0.08) matches++;
      total++;
    }
    if (stored.silhouetteType && features.silhouetteType && stored.silhouetteType === features.silhouetteType) {
      matches++; total++;
    }
    if (stored.dominantColor && features.dominantColor && stored.dominantColor === features.dominantColor) {
      matches++; total++;
    }
    if (stored.capShapeType && features.capShapeType && stored.capShapeType === features.capShapeType) {
      matches++; total++;
    }
    if (total === 0) return 0;
    return Math.round((matches / total) * 100);
  }

  /* ----- LOGO DETECTION ENGINE (visual image analysis) ----- */
  function detectLogoInImage(imageData, callback){
    var result = { logo: null, confidence: 0, scores: {} };
    if (!imageData || typeof imageData !== 'string' || imageData.length < 100) {
      callback(result);
      return;
    }
    try {
      var img = new Image();
      img.onload = function(){
        try {
          var w = img.width, h = img.height;
          if (w < 20 || h < 20) { callback(result); return; }
          var canvas = document.createElement('canvas');
          canvas.width = Math.min(w, 300);
          canvas.height = Math.min(h, 400);
          var ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          var imageData2 = ctx.getImageData(0, 0, canvas.width, canvas.height);
          var pixels = imageData2.data;

          // Sample the top 30% of the image (where logos typically are)
          var logoSamples = [];
          for (var ly = 0; ly < Math.floor(canvas.height * 0.3); ly += 4) {
            for (var lx = 0; lx < canvas.width; lx += 4) {
              var li = (ly * canvas.width + lx) * 4;
              var lr = pixels[li], lg = pixels[li+1], lb = pixels[li+2];
              var bright = 0.299*lr + 0.587*lg + 0.114*lb;
              logoSamples.push({ r: lr, g: lg, b: lb, bright: bright });
            }
          }
          if (logoSamples.length === 0) { callback(result); return; }

          var avgBright = logoSamples.reduce(function(s, p){ return s + p.bright; }, 0) / logoSamples.length;
          var contrast = 0;
          for (var si = 0; si < logoSamples.length; si++) {
            contrast += Math.abs(logoSamples[si].bright - avgBright);
          }
          contrast = contrast / logoSamples.length;

          var logoConfidence = 0;
          var detectedLogo = null;
          var brandScores = {};

          for (var brandName in LOGO_PATTERNS) {
            if (LOGO_PATTERNS.hasOwnProperty(brandName)) {
              var pat = LOGO_PATTERNS[brandName];
              var brandScore = 0;

              // Contrast analysis
              if (contrast > pat.contrast) brandScore += 15;

              // Brightness analysis
              if (avgBright > pat.colors.minBright && avgBright < pat.colors.maxBright) brandScore += 10;

              // Check bottom portion for label-like dark-on-light patterns
              var labelRegions = 0;
              var labelTotal = 0;
              for (var my2 = Math.floor(canvas.height * 0.25); my2 < Math.floor(canvas.height * 0.75); my2 += 6) {
                for (var mx2 = 0; mx2 < canvas.width; mx2 += 6) {
                  var mi2 = (my2 * canvas.width + mx2) * 4;
                  var ml2 = 0.299*pixels[mi2] + 0.587*pixels[mi2+1] + 0.114*pixels[mi2+2];
                  for (var dx2 = -4; dx2 <= 4; dx2 += 4) {
                    var ni2 = ((my2+dx2) * canvas.width + mx2) * 4;
                    var nl2 = 0.299*pixels[ni2] + 0.587*pixels[ni2+1] + 0.114*pixels[ni2+2];
                    if (Math.abs(ml2 - nl2) > 40) { labelRegions++; break; }
                  }
                  labelTotal++;
                }
              }
              var labelRatio = labelRegions / (labelTotal || 1);
              if (labelRatio > 0.08) brandScore += 20;

              brandScores[brandName] = brandScore;
              if (brandScore > logoConfidence) {
                logoConfidence = brandScore;
                detectedLogo = brandName;
              }
            }
          }

          result.logo = detectedLogo;
          result.confidence = logoConfidence;
          result.scores = brandScores;
          callback(result);
        } catch(e) { callback(result); }
      };
      img.onerror = function(){ callback(result); };
      img.src = imageData;
    } catch(e) { callback(result); }
  }

  function detectBrands(text){
    if (!text) return [];
    var t = n(text);
    // Also search normalized variants: spaces removed, dots/hyphens as spaces, multiple spaces collapsed
    var tNoSpace = t.replace(/\s+/g, '');
    var tDotsAsSpace = t.replace(/[\.\-\/]/g, ' ').replace(/\s+/g, ' ').trim();
    var found = [];
    var len = BRAND_NAMES.length;
    for (var i = 0; i < len; i++){
      var brand = BRAND_NAMES[i];
      if (found.indexOf(brand) >= 0) continue;
      if (t.indexOf(brand) >= 0) { found.push(brand); continue; }
      // Try space-stripped (handles "SwissArabian" → "swissarabian" matching "swiss arabian" → "swissarabian")
      var brandNoSpace = brand.replace(/\s+/g, '');
      if (brandNoSpace.length > 3 && tNoSpace.indexOf(brandNoSpace) >= 0) { found.push(brand); continue; }
      // Try dotted/hyphen variant (handles "swiss-arabian", "swiss.arabian")
      if (tDotsAsSpace.indexOf(brand) >= 0) { found.push(brand); continue; }
      // Try partial match for multi-word brands (e.g. "goldfield" matches "goldfield & banks")
      if (brand.indexOf(' ') > 0) {
        var brandTokens = brand.split(/\s+/);
        for (var bt = 0; bt < brandTokens.length; bt++) {
          if (brandTokens[bt].length > 3 && t.indexOf(brandTokens[bt]) >= 0) { found.push(brand); break; }
        }
      }
    }
    // Deduplicate by normalized form
    var unique = [];
    var seenNorms = [];
    for (var fi = 0; fi < found.length; fi++) {
      var fn = n(found[fi]);
      if (seenNorms.indexOf(fn) < 0) { seenNorms.push(fn); unique.push(found[fi]); }
    }
    return unique;
  }

  function detectPhrases(text){
    if (!text) return [];
    var t = n(text);
    var found = [];
    var len = FRAGRANCE_PHRASES.length;
    for (var i = 0; i < len; i++){
      if (t.indexOf(FRAGRANCE_PHRASES[i]) >= 0 && found.indexOf(FRAGRANCE_PHRASES[i]) < 0) found.push(FRAGRANCE_PHRASES[i]);
    }
    return found;
  }

  var INSIGNIFICANT_TOKENS = {'eau':1,'de':1,'parfum':1,'extrait':1,'edp':1,'edt':1,'perfume':1,'toilette':1,'cologne':1,'the':1,'le':1,'la':1,'el':1,'di':1,'of':1,'by':1,'for':1,'a':1,'an':1,'and':1,'or':1,'in':1,'with':1,'no':1,'ml':1,'oz':1};

  function significantTokens(text){
    if (!text) return [];
    return n(text).split(/\s+/).filter(function(w){ return w.length > 2 && !INSIGNIFICANT_TOKENS[w]; });
  }

  function computeScoreV2(ocrText, perfume, expanded, detectedBrands, detectedPhrases, hardBoost, negativePenalty){
    var score = 0;
    var breakdown = [];
    var sources = [];
    var ocrNorm = n(ocrText);
    var expNorm = expanded ? n(expanded) : '';
    var searchNorm = expNorm || ocrNorm;
    var rawLower = (ocrText || '').toLowerCase();
    var brandNorm = n(perfume.brand || '');
    var nameNorm = n(perfume.name || '');
    var shortNorm = n(perfume.shortName || '');
    var searchText = n((perfume.brand || '') + ' ' + (perfume.name || ''));
    var ocrSignificant = significantTokens(ocrText);
    var nameSignificant = significantTokens((perfume.brand || '') + ' ' + (perfume.name || ''));
    var fragranceOnlySig = significantTokens(perfume.name || '');
    var hasBrandMatch = false;
    var hasNameTokenMatch = false;
    var nameTokensMatched = 0;
    var matchedFlankerTokens = 0;
    var totalFlankerTokens = 0;

    // 1. Brand Match (+25) — detected brand matches perfume brand
    if (detectedBrands && detectedBrands.length > 0) {
      for (var b = 0; b < detectedBrands.length; b++){
        if (brandNorm && (brandNorm.indexOf(detectedBrands[b]) >= 0 || (searchNorm && searchNorm.indexOf(detectedBrands[b]) >= 0))) {
          hasBrandMatch = true;
          score += 25;
          breakdown.push({ a:'Brand', s:25, d:'Brand match: ' + perfume.brand });
          sources.push('Local DB');
          break;
        }
      }
    } else if (brandNorm && (ocrNorm.indexOf(brandNorm) >= 0 || (searchNorm && searchNorm.indexOf(brandNorm) >= 0))) {
      hasBrandMatch = true;
      score += 25;
      breakdown.push({ a:'Brand', s:25, d:'Brand in OCR: ' + perfume.brand });
      sources.push('Local DB');
    }

    // 2. Fragrance Name Token Match (+50)
    if (fragranceOnlySig.length > 0) {
      for (var ns = 0; ns < fragranceOnlySig.length; ns++){
        var token = fragranceOnlySig[ns];
        if (ocrNorm.indexOf(token) >= 0 || (searchNorm && searchNorm.indexOf(token) >= 0)) {
          nameTokensMatched++;
          hasNameTokenMatch = true;
        }
      }
      var nameRatio = nameTokensMatched / fragranceOnlySig.length;
      if (nameRatio >= 1) {
        score += 50;
        breakdown.push({ a:'Name', s:50, d:'All name tokens matched: ' + perfume.name });
      } else if (nameRatio >= 0.66) {
        score += 40;
        breakdown.push({ a:'Name', s:40, d:nameTokensMatched+'/'+fragranceOnlySig.length+' name tokens' });
      } else if (nameRatio >= 0.33) {
        score += 25;
        breakdown.push({ a:'Name', s:25, d:nameTokensMatched+'/'+fragranceOnlySig.length+' name tokens' });
      } else if (nameRatio > 0) {
        score += 15;
        breakdown.push({ a:'Name', s:15, d:nameTokensMatched+'/'+fragranceOnlySig.length+' name tokens' });
      }
    }

    // 3. Number Token Match (+20)
    var numTokens = [];
    for (var nt = 0; nt < fragranceOnlySig.length; nt++){
      if (/^\d/.test(fragranceOnlySig[nt])) numTokens.push(fragranceOnlySig[nt]);
    }
    if (numTokens.length > 0) {
      var numMatched = 0;
      for (var nt2 = 0; nt2 < numTokens.length; nt2++){
        if (ocrNorm.indexOf(numTokens[nt2]) >= 0 || (searchNorm && searchNorm.indexOf(numTokens[nt2]) >= 0)) numMatched++;
        else {
          var numVar = numTokens[nt2].replace(/^0+/, '');
          if (numVar && ocrNorm.indexOf(numVar) >= 0) numMatched++;
        }
      }
      if (numMatched === numTokens.length && numMatched > 0) {
        score += 20;
        breakdown.push({ a:'Number', s:20, d:'Number tokens matched: ' + numTokens.join(',') });
      } else if (numMatched > 0) {
        score += 10;
        breakdown.push({ a:'Number', s:10, d:numMatched+'/'+numTokens.length+' number tokens' });
      }
    }

    // 4. Flanker Match (+20) — flanker tokens in perfume name found in OCR
    if (perfume.name) {
      var pnLow = perfume.name.toLowerCase();
      for (var ft in FLANKER_TOKENS) {
        if (FLANKER_TOKENS.hasOwnProperty(ft)) {
          var ftNorm = n(ft);
          if (ftNorm && ftNorm.length >= 2 && pnLow.indexOf(ft) >= 0) {
            totalFlankerTokens++;
            if (rawLower.indexOf(ft) >= 0 || ocrNorm.indexOf(ftNorm) >= 0) {
              matchedFlankerTokens++;
            }
          }
        }
      }
      if (totalFlankerTokens > 0) {
        var flankerRatio = matchedFlankerTokens / totalFlankerTokens;
        var flankerScore = Math.round(flankerRatio * 20);
        if (flankerScore > 0) {
          score += flankerScore;
          breakdown.push({ a:'Flanker', s:flankerScore, d:matchedFlankerTokens+'/'+totalFlankerTokens+' flanker tokens matched' });
        }
        // Penalty for missing flanker tokens
        if (negativePenalty && matchedFlankerTokens < totalFlankerTokens) {
          var missingFlanker = totalFlankerTokens - matchedFlankerTokens;
          var flankerPenalty = Math.min(missingFlanker * 8, 20);
          score -= flankerPenalty;
          breakdown.push({ a:'FlankerPenalty', s:-flankerPenalty, d:missingFlanker+' flanker tokens missing' });
        }
      }
    }

    // 5. Alias Match (+15)
    for (var abbr in ALIAS_DB) {
      if (ALIAS_DB.hasOwnProperty(abbr)) {
        var alias = ALIAS_DB[abbr];
        var aliasSearch = n(alias[0] + ' ' + alias[1]);
        if (aliasSearch === searchText || aliasSearch.indexOf(searchText) >= 0 || searchText.indexOf(aliasSearch) >= 0) {
          var re = new RegExp('\\b' + abbr.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i');
          if (re.test(ocrText)) {
            score += 15;
            breakdown.push({ a:'Alias', s:15, d:'Alias resolved: ' + abbr });
            sources.push('Local DB');
            break;
          }
        }
      }
    }

    // 6. Notes Match (+5)
    var notesScore = 0;
    var perfumeNotes = Array.isArray(perfume.notes) ? perfume.notes : [];
    for (var ni = 0; ni < perfumeNotes.length; ni++){
      if (ocrNorm.indexOf(n(perfumeNotes[ni])) >= 0) notesScore += 1;
    }
    if (notesScore > 5) notesScore = 5;
    if (notesScore > 0) { score += notesScore; breakdown.push({ a:'Notes', s:notesScore, d:'Notes matched' }); }

    // 7. WRONG NAME PENALTY (-40): brand matches but no name token matches
    if (hasBrandMatch && fragranceOnlySig.length > 0 && !hasNameTokenMatch) {
      score -= 40;
      breakdown.push({ a:'WrongName', s:-40, d:'Brand matched but no name tokens from "' + perfume.name + '" in OCR' });
    }

    // 8. MISSING TOKENS PENALTY
    if (negativePenalty && fragranceOnlySig.length > 0 && hasNameTokenMatch) {
      var missing = 0;
      for (var mt = 0; mt < fragranceOnlySig.length; mt++){
        if (ocrNorm.indexOf(fragranceOnlySig[mt]) < 0 && !(searchNorm && searchNorm.indexOf(fragranceOnlySig[mt]) >= 0)) missing++;
      }
      if (missing > 0 && missing < fragranceOnlySig.length) {
        var missPenalty = Math.round((missing / fragranceOnlySig.length) * 20);
        if (missPenalty > 0) { score -= missPenalty; breakdown.push({ a:'MissPenalty', s:-missPenalty, d:missing+'/'+fragranceOnlySig.length+' name tokens missing' }); }
      }
    }

    // 9. BRAND MISMATCH PENALTY
    if (detectedBrands && detectedBrands.length > 0 && brandNorm) {
      var brandMatched = false;
      for (var bm = 0; bm < detectedBrands.length; bm++){
        if (brandNorm.indexOf(detectedBrands[bm]) >= 0) { brandMatched = true; break; }
      }
      if (!brandMatched) {
        var penalty = Math.min(40, detectedBrands.length * 30);
        score -= penalty;
        breakdown.push({ a:'BrandPenalty', s:-penalty, d:'Brand mismatch: ' + detectedBrands.join(', ') + ' vs ' + perfume.brand });
      }
    }

    // Cap the score
    if (score > 100) score = 100;
    if (score < 0) score = 0;

    return {
      score: Math.round(score),
      breakdown: breakdown,
      sources: sources,
      hasBrandMatch: hasBrandMatch,
      hasNameTokenMatch: hasNameTokenMatch,
      nameTokensMatched: nameTokensMatched,
      totalNameTokens: fragranceOnlySig.length,
      matchedFlankerTokens: matchedFlankerTokens,
      totalFlankerTokens: totalFlankerTokens
    };
  }

  var KNOWN_BRANDS = [
    'dior','chanel','versace','lattafa','afnan','swiss arabian','armaf','creed',
    'xerjoff','parfums de marly','maison francis kurkdjian','roja','nishane',
    'mancera','montale','maison alhambra','french avenue','fragrance world',
    'superz','amouage','tom ford','jo malone','dolce gabbana','prada',
    'giorgio armani','yves saint laurent','givenchy','paco rabanne',
    'jean paul gaultier','carolina herrera','valentino','burberry',
    'gucci','bottega veneta','bvlgari','boss','hugo boss','calvin klein',
    'davidoff','diesel','ferrari','narciso rodriguez','elie saab',
    'mugler','thierry mugler','lalique','cartier','montblanc',
    'balmain','hermes','chanel']
  .map(function(b){ return n(b); })
  .filter(function(b){ return b.length > 1; });

  function getBrandConfidenceBoost(ocrText, detectedBrands){
    if (!detectedBrands || !detectedBrands.length) return { boost: 0, reason: null };
    var ocrNorm = n(ocrText);
    for (var i = 0; i < detectedBrands.length; i++){
      var db = n(detectedBrands[i]);
      if (!db) continue;
      if (ocrNorm.indexOf(db) >= 0) {
        var isKnown = KNOWN_BRANDS.indexOf(db) >= 0;
        if (isKnown) return { boost: 25, reason: 'Known brand: ' + detectedBrands[i] };
        return { boost: 15, reason: 'Detected brand in OCR: ' + detectedBrands[i] };
      }
    }
    return { boost: 0, reason: null };
  }

  function getObjectDetectionContribution(objResult){
    if (!objResult) return { boost: 0, reason: 'Unknown' };
    var bc = objResult.bottleConfidence || objResult.confidence || 0;
    var boost = 0;
    var label = '';
    if (bc >= 85) { boost = 12; label = 'Strong bottle match (' + bc + '%)'; }
    else if (bc >= 70) { boost = 8; label = 'Good bottle match (' + bc + '%)'; }
    else if (bc >= 50) { boost = 4; label = 'Partial bottle (' + bc + '%)'; }
    else if (bc >= 30) { boost = 0; label = 'Uncertain (' + bc + '%)'; }
    else { boost = -3; label = 'Unlikely bottle (' + bc + '%)'; }
    return { boost: boost, reason: label };
  }

  /* ----- BRAND GATE ----- */
  function applyBrandGate(candidates, detectedBrands, ocrText){
    if (!detectedBrands || detectedBrands.length === 0 || !candidates || candidates.length === 0) return candidates;
    var ocrNorm = n(ocrText);
    var strongBrand = null;
    for (var bg = 0; bg < detectedBrands.length; bg++){
      var db = detectedBrands[bg];
      if (ocrNorm.indexOf(db) >= 0) {
        strongBrand = db;
        break;
      }
    }
    if (!strongBrand) return candidates;
    var gated = [];
    for (var ci = 0; ci < candidates.length; ci++){
      var c = candidates[ci];
      var cb = n(c.perfume && c.perfume.brand || '');
      var cbMismatch = cb && cb.indexOf(strongBrand) < 0;
      if (cbMismatch) {
        c.brandGatePenalty = 30;
        c.score = Math.max(0, c.score - 30);
        if (!c.reasons) c.reasons = [];
        c.reasons.push({ a:'BrandGate', s:-30, d:'Brand gate penalty: ' + strongBrand + ' vs ' + (c.perfume.brand || '?') });
      } else {
        c.brandGateBoost = 10;
        c.score += 10;
        if (!c.reasons) c.reasons = [];
        c.reasons.push({ a:'BrandGate', s:10, d:'Brand gate boost: ' + strongBrand });
      }
      gated.push(c);
    }
    gated.sort(function(a, b){ return b.score - a.score; });
    LAST_DEBUG.brandGateApplied = { brand: strongBrand, gatedCount: gated.filter(function(g){ return g.brandGatePenalty; }).length };
    return gated;
  }

  /* ----- FLANKER RERANK ----- */
  function rerankByOCR(candidates, ocrText, detectedBrands){
    if (!candidates || candidates.length < 2) return candidates;
    var ocrNorm = n(ocrText);
    var rawLower = (ocrText || '').toLowerCase();
    // Find candidates with strongest OCR evidence
    var scored = candidates.map(function(c){
      var brandNorm = n(c.perfume && c.perfume.brand || '');
      var nameNorm = n(c.perfume && c.perfume.name || '');
      var combinedNorm = brandNorm + ' ' + nameNorm;
      var ocrOverlap = 0;
      var nameTokens = nameNorm.split(/\s+/).filter(function(w){ return w.length > 2; });
      for (var ri = 0; ri < nameTokens.length; ri++){
        if (ocrNorm.indexOf(nameTokens[ri]) >= 0) ocrOverlap++;
      }
      var ocrBrandMatch = brandNorm && ocrNorm.indexOf(brandNorm) >= 0;
      var ocrNameMatch = ocrOverlap > 0;
      return {
        candidate: c,
        ocrOverlap: ocrOverlap,
        ocrBrandMatch: ocrBrandMatch,
        ocrNameMatch: ocrNameMatch
      };
    });
    // If top candidate has weak OCR support but a lower-ranked one has strong OCR support, promote it
    var topIdx = 0;
    var bestOcrIdx = 0;
    var bestOcrScore = 0;
    for (var ri2 = 0; ri2 < scored.length; ri2++){
      var s = scored[ri2];
      var ocrScore = (s.ocrBrandMatch ? 3 : 0) + s.ocrOverlap;
      if (ocrScore > bestOcrScore) { bestOcrScore = ocrScore; bestOcrIdx = ri2; }
    }
    if (bestOcrIdx > 0 && bestOcrScore > 2) {
      var promoted = scored[bestOcrIdx];
      promoted.candidate.rerankBoost = bestOcrScore;
      promoted.candidate.reranked = true;
      promoted.candidate.score += 15;
      var swapped = scored[0];
      scored[0] = promoted;
      scored[bestOcrIdx] = swapped;
      LAST_DEBUG.rerankApplied = { promotedName: promoted.candidate.perfume && promoted.candidate.perfume.name, promotedBrand: promoted.candidate.perfume && promoted.candidate.perfume.brand, ocrScore: bestOcrScore };
    }
    return scored.map(function(s){ return s.candidate; });
  }

  function retryOCR(retryCallback){
    var imageData = LAST_DEBUG.capturedImageData;
    if (!imageData) {
      LOG(3, 'retryOCR: no captured image data available');
      if (retryCallback) retryCallback(null);
      return;
    }
    try {
      var img = new Image();
      img.onload = function(){
        try {
          var canvas = document.createElement('canvas');
          var ctx = canvas.getContext('2d');
          var size = Math.min(img.width, img.height);
          var cropSize = Math.round(size * 0.6);
          var sx = Math.round((img.width - cropSize) / 2);
          var sy = 0;
          canvas.width = cropSize;
          canvas.height = Math.round(cropSize * 0.6);
          ctx.drawImage(img, sx, sy, cropSize, canvas.height, 0, 0, canvas.width, canvas.height);
          var imageData2 = ctx.getImageData(0, 0, canvas.width, canvas.height);
          var d = imageData2.data;
          var contrast = 1.4;
          var brightness = 15;
          var sharpen = [0, -1, 0, -1, 5, -1, 0, -1, 0];
          var factor = contrast;
          var intercept = brightness;
          for (var i = 0; i < d.length; i += 4) {
            d[i] = Math.min(255, Math.max(0, Math.round(factor * d[i] + intercept)));
            d[i + 1] = Math.min(255, Math.max(0, Math.round(factor * d[i + 1] + intercept)));
            d[i + 2] = Math.min(255, Math.max(0, Math.round(factor * d[i + 2] + intercept)));
          }
          var w = canvas.width, h = canvas.height;
          var srcData = new Uint8ClampedArray(d);
          for (var y = 1; y < h - 1; y++) {
            for (var x = 1; x < w - 1; x++) {
              var idx = (y * w + x) * 4;
              var r = 0, g = 0, b = 0;
              for (var ky = -1; ky <= 1; ky++) {
                for (var kx = -1; kx <= 1; kx++) {
                  var kidx = ((y + ky) * w + (x + kx)) * 4;
                  var k = sharpen[(ky + 1) * 3 + (kx + 1)];
                  r += srcData[kidx] * k;
                  g += srcData[kidx + 1] * k;
                  b += srcData[kidx + 2] * k;
                }
              }
              d[idx] = Math.min(255, Math.max(0, r));
              d[idx + 1] = Math.min(255, Math.max(0, g));
              d[idx + 2] = Math.min(255, Math.max(0, b));
            }
          }
          ctx.putImageData(imageData2, 0, 0);
          var enhancedDataUrl = canvas.toDataURL('image/jpeg', 0.92);
          if (retryCallback) retryCallback(enhancedDataUrl);
        } catch(e) {
          LOG(3, 'retryOCR: image processing error', { error: e && e.message });
          if (retryCallback) retryCallback(null);
        }
      };
      img.onerror = function(){
        LOG(3, 'retryOCR: failed to load image');
        if (retryCallback) retryCallback(null);
      };
      img.src = imageData;
    } catch(e) {
      LOG(3, 'retryOCR: error', { error: e && e.message });
      if (retryCallback) retryCallback(null);
    }
  }

  function doVisualMatching(ocrText, callback){
    var objResult = LAST_DEBUG.objectDetection;
    var objContrib = getObjectDetectionContribution(objResult);
    var objBoost = objContrib.boost;

    // Analyze bottle features from captured image data
    var imgData = LAST_DEBUG.capturedImageData;
    var imageBoost = 0;
    var imageBreakdown = {};
    if (imgData && typeof imgData === 'string' && imgData.length > 100) {
      try {
        var img = new Image();
        img.onload = function(){
          var canvas = document.createElement('canvas');
          var ctx = canvas.getContext('2d');
          var w = Math.min(img.width, 300);
          var h = Math.min(img.height, 400);
          canvas.width = w;
          canvas.height = h;
          ctx.drawImage(img, 0, 0, w, h);
          var imageData = ctx.getImageData(0, 0, w, h);
          var pixels = imageData.data;

          // 1) ASPECT RATIO analysis (bottles are typically tall)
          var aspectRatio = w / h;
          imageBreakdown.aspectRatio = aspectRatio;
          var aspectScore = 0;
          if (aspectRatio > 0.3 && aspectRatio < 0.8) aspectScore = 5;
          else if (aspectRatio >= 0.8 && aspectRatio < 1.2) aspectScore = 3;
          else aspectScore = 1;

          // SILHOUETTE TYPE detection based on aspect ratio
          var silhouetteType = 'standard';
          if (aspectRatio > 0.25 && aspectRatio < 0.5) silhouetteType = 'tall';
          else if (aspectRatio >= 0.5 && aspectRatio < 0.8) silhouetteType = 'square';
          else if (aspectRatio >= 0.8 && aspectRatio < 1.0) silhouetteType = 'wide';
          else if (aspectRatio >= 1.0) silhouetteType = 'flat';
          // Add torso/hourglass detection from shape
          if (objResult && objResult.shapeScore && objResult.shapeScore > 8 && aspectRatio > 0.25 && aspectRatio < 0.45) silhouetteType = 'torso';
          imageBreakdown.silhouetteType = silhouetteType;

          // 2) COLOR VARIANCE + DOMINANT COLOR (bottles have varied colors vs uniform backgrounds)
          var totalPixels = w * h;
          var rSum = 0, gSum = 0, bSum = 0;
          for (var pi = 0; pi < totalPixels; pi++) {
            var idx = pi * 4;
            rSum += pixels[idx];
            gSum += pixels[idx + 1];
            bSum += pixels[idx + 2];
          }
          var rAvg = rSum / totalPixels, gAvg = gSum / totalPixels, bAvg = bSum / totalPixels;
          var variance = 0;
          var colorBuckets = {};
          for (var pj = 0; pj < totalPixels; pj++) {
            var jdx = pj * 4;
            variance += Math.pow(pixels[jdx] - rAvg, 2) + Math.pow(pixels[jdx + 1] - gAvg, 2) + Math.pow(pixels[jdx + 2] - bAvg, 2);
            // Quantize color into buckets for dominant color
            var rQ = Math.round(pixels[jdx] / 64) * 64;
            var gQ = Math.round(pixels[jdx+1] / 64) * 64;
            var bQ = Math.round(pixels[jdx+2] / 64) * 64;
            var bucket = rQ+','+gQ+','+bQ;
            colorBuckets[bucket] = (colorBuckets[bucket] || 0) + 1;
          }
          variance = variance / totalPixels;
          imageBreakdown.colorVariance = variance;
          var colorScore = variance > 3000 ? 4 : variance > 1500 ? 2 : 0;
          // Dominant color
          var domColor = 'unknown';
          var domCount = 0;
          for (var cb in colorBuckets) {
            if (colorBuckets[cb] > domCount) { domCount = colorBuckets[cb]; domColor = cb; }
          }
          var dcParts = domColor.split(',');
          var dr = parseInt(dcParts[0],10), dg = parseInt(dcParts[1],10), db = parseInt(dcParts[2],10);
          var dominantColorLabel = 'unknown';
          if (dr < 80 && dg < 80 && db < 80) dominantColorLabel = 'black';
          else if (dr > 180 && dg > 180 && db > 180) dominantColorLabel = 'white';
          else if (dr > 180 && dg > 160 && db < 100) dominantColorLabel = 'gold';
          else if (dr < 100 && dg < 100 && db > 150) dominantColorLabel = 'blue';
          else if (dr > 150 && dg < 100 && db < 100) dominantColorLabel = 'red';
          else if (dr > 150 && dg > 150 && db < 100) dominantColorLabel = 'amber';
          else if (dr < 100 && dg > 100 && db < 100) dominantColorLabel = 'green';
          else if (dr > 120 && dg < 100 && db > 120) dominantColorLabel = 'purple';
          else if (dr > 200 && dg > 180 && db > 150) dominantColorLabel = 'cream';
          else if (dr < 60 && dg < 60 && db > 100) dominantColorLabel = 'dark blue';
          else if (dr < 60 && dg < 60 && db < 60) dominantColorLabel = 'dark';
          else dominantColorLabel = 'neutral';
          imageBreakdown.dominantColor = dominantColorLabel;

          // 3) EDGE DENSITY (bottles have defined edges)
          var edgeDensity = objResult && objResult.edgeDensity;
          imageBreakdown.edgeDensity = edgeDensity;
          var edgeScore = 0;
          if (edgeDensity != null) {
            if (edgeDensity > 0.15) edgeScore = 4;
            else if (edgeDensity > 0.08) edgeScore = 2;
          }

          // 4) BOTTLE NECK/SHOULDER + CAP SHAPE detection (top 15%)
          var neckScore = 0;
          var shoulderPixels = 0;
          var shoulderTotal = 0;
          var topH = Math.floor(h * 0.15);
          for (var ny = 0; ny < topH; ny += 3) {
            for (var nx = 0; nx < w; nx += 3) {
              var ni = (ny * w + nx) * 4;
              var nl = 0.299*pixels[ni] + 0.587*pixels[ni+1] + 0.114*pixels[ni+2];
              var nr = 0.299*pixels[ni+4] + 0.587*pixels[ni+5] + 0.114*pixels[ni+6];
              if (Math.abs(nl - nr) > 40) shoulderPixels++;
              shoulderTotal++;
            }
          }
          var shoulderRatio = shoulderPixels / (shoulderTotal || 1);
          imageBreakdown.shoulderRatio = shoulderRatio;
          if (shoulderRatio > 0.2) neckScore = 4;
          else if (shoulderRatio > 0.1) neckScore = 2;
          // Cap shape detection from top region brightness pattern
          var capShapeType = 'unknown';
          if (shoulderRatio > 0.25) {
            // Check wide flat area on top
            var capBrightnessSamples = 0;
            var capBrightTotal = 0;
            for (var cx = Math.floor(w*0.3); cx < Math.floor(w*0.7); cx += 4) {
              for (var cy = Math.floor(h*0.02); cy < Math.floor(h*0.1); cy += 4) {
                var ci = (cy*w+cx)*4;
                var cl = 0.299*pixels[ci] + 0.587*pixels[ci+1] + 0.114*pixels[ci+2];
                capBrightTotal += cl;
                capBrightnessSamples++;
              }
            }
            var avgCapBright = capBrightTotal / (capBrightnessSamples||1);
            if (avgCapBright > 180) capShapeType = 'light metallic';
            else if (avgCapBright < 60) capShapeType = 'dark cap';
            else capShapeType = 'standard cap';
            if (silhouetteType === 'torso') capShapeType = 'torso cap';
          } else if (shoulderRatio > 0.1) {
            capShapeType = 'narrow cap';
          }
          imageBreakdown.capShapeType = capShapeType;

          // 5) LABEL REGION detection (mid-section, typically high contrast text area)
          var labelScore = 0;
          var midStart = Math.floor(h * 0.25);
          var midEnd = Math.floor(h * 0.75);
          var highContrastPx = 0;
          var midTotal = 0;
          for (var my = midStart; my < midEnd; my += 4) {
            for (var mx = 0; mx < w; mx += 4) {
              var mi = (my * w + mx) * 4;
              var ml = 0.299*pixels[mi] + 0.587*pixels[mi+1] + 0.114*pixels[mi+2];
              var mlMin = ml, mlMax = ml;
              for (var ddy = -4; ddy <= 4; ddy += 4) {
                for (var ddx = -4; ddx <= 4; ddx += 4) {
                  if (ddy === 0 && ddx === 0) continue;
                  var mni = ((my+ddy) * w + (mx+ddx)) * 4;
                  var mnl = 0.299*pixels[mni] + 0.587*pixels[mni+1] + 0.114*pixels[mni+2];
                  if (mnl < mlMin) mlMin = mnl;
                  if (mnl > mlMax) mlMax = mnl;
                }
              }
              if (mlMax - mlMin > 60) highContrastPx++;
              midTotal++;
            }
          }
          var labelContrast = highContrastPx / (midTotal || 1);
          imageBreakdown.labelContrast = labelContrast;
          if (labelContrast > 0.15) labelScore = 4;
          else if (labelContrast > 0.08) labelScore = 2;

          imageBoost = aspectScore + colorScore + edgeScore + neckScore + labelScore;
          imageBreakdown.aspectScore = aspectScore;
          imageBreakdown.colorScore = colorScore;
          imageBreakdown.edgeScore = edgeScore;
          imageBreakdown.neckScore = neckScore;
          imageBreakdown.labelScore = labelScore;
          imageBreakdown.total = imageBoost;
          imageBreakdown.bottleRecognitionScore = Math.round((imageBoost / 21) * 100);
          LAST_DEBUG.visualBreakdown = imageBreakdown;

          // Launch Brand Logo Recognition in parallel
          detectLogoInImage(imgData, function(logoRes){
            LAST_DEBUG.logoResult = logoRes;
            LAST_DEBUG.logoApplied = true;

            // Detect bottle family from visual features
            var features = extractBottleFeatures(LAST_DEBUG.objectDetection, LAST_DEBUG.visualBreakdown);
            LAST_DEBUG.bottleFeatures = features;
            var bottleFamily = detectBottleFamily(features);
            imageBreakdown.bottleFamily = bottleFamily.family || '';
            imageBreakdown.bottleFamilyConfidence = bottleFamily.confidence || 0;
            LAST_DEBUG.bottleFamily = bottleFamily;

            // Store bottle features for fingerprint on confident matches
            topCandidates = LAST_DEBUG.matches || [];
            if (topCandidates.length > 0 && topCandidates[0].confidence >= 50) {
              var topPerfume = topCandidates[0].perfume;
              if (topPerfume) {
                storeBottleFingerprint(topPerfume.name || topPerfume.brand, features);
              }
            }
          });

          var totalBoost = Math.min(objBoost + imageBoost, 15);
          LAST_DEBUG.visualBoost = { objectDetection: objBoost, imageAnalysis: imageBoost, total: totalBoost };
          callback(totalBoost);
        };
        img.onerror = function(){
          callback(Math.min(objBoost, 10));
        };
        img.src = imgData;
      } catch(e) {
        callback(Math.min(objBoost, 10));
      }
    } else {
      callback(Math.min(objBoost, 10));
    }
  }

  function calculateConfidenceV2(score, topCandidates, ocrText, detectedBrands, objResult, hasBrandMatch, hasNameTokenMatch, matchedFlankerTokens, totalFlankerTokens){
    var base = score;
    if (base >= 100) base = 99;

    // BRAND-ONLY CAP: if only brand matched (no name tokens), max 55% confidence
    if (hasBrandMatch && !hasNameTokenMatch) {
      if (base > 55) base = 55;
    }

    // Brand confidence boost
    var brandBoost = getBrandConfidenceBoost(ocrText || '', detectedBrands || []);
    base += brandBoost.boost;

    // Object detection contribution
    var objContrib = getObjectDetectionContribution(objResult || LAST_DEBUG.objectDetection);
    base += objContrib.boost;

    var beforeGap = base;

    // Gap between top candidates
    if (topCandidates && topCandidates.length >= 2) {
      var gap = topCandidates[0].score - topCandidates[1].score;
      if (gap < 5 && topCandidates[0].score > 70) base -= 8;
      else if (gap < 10 && topCandidates[0].score > 60) base -= 4;
    }
    base = Math.min(base, 99);

    // --- SAFETY CAPS ---
    var ocrNorm = n(ocrText || '');
    var hasBrandInOcr = detectedBrands && detectedBrands.length > 0 && (function(){ for (var sc=0;sc<detectedBrands.length;sc++){ if (ocrNorm.indexOf(detectedBrands[sc])>=0) return true; } return false; })();
    var hasDbMatch = LAST_DEBUG.candidates && LAST_DEBUG.candidates.length > 0 && LAST_DEBUG.candidates.some(function(c){ return c.sources && c.sources.indexOf('Local DB') >= 0; });
    var hasExactMatch = LAST_DEBUG.candidates && LAST_DEBUG.candidates.length > 0 && LAST_DEBUG.candidates.some(function(c){ return c.sources && c.sources.indexOf('Local DB') >= 0 && c.score >= 85; });
    var visualOnly = !hasBrandInOcr && !hasDbMatch;
    var ocrContradicts = detectedBrands && detectedBrands.length > 0 && topCandidates && topCandidates[0] && (function(){
      var topBrand = n(topCandidates[0].perfume && topCandidates[0].perfume.brand || '');
      if (!topBrand) return false;
      for (var sc2=0;sc2<detectedBrands.length;sc2++){
        if (topBrand.indexOf(detectedBrands[sc2]) >= 0) return false;
      }
      return hasBrandInOcr;
    })();
    var evidenceSources = 0;
    if (hasBrandMatch) evidenceSources++;
    if (hasNameTokenMatch) evidenceSources++;
    if (objResult && (objResult.bottleConfidence||objResult.confidence||0) >= 60) evidenceSources++;

    // Cap 1: No brand detection + low OCR → max 65
    if (!detectedBrands || detectedBrands.length === 0) {
      var ocrQuality = (LAST_DEBUG.recognitionReport && LAST_DEBUG.recognitionReport.ocrAccuracy) || '';
      if (ocrQuality === 'None' || ocrQuality === 'Low') {
        if (base > 65) base = 65;
      }
    }

    // Cap 2: Database Match N/A → max 80 (unless OCR exact brand+name)
    if (!hasDbMatch && !hasExactMatch) {
      var hasExactOcrBrandName = hasBrandMatch && hasNameTokenMatch;
      if (!hasExactOcrBrandName && base > 80) base = 80;
    }

    // Cap 3: Visual only match → max 75
    if (visualOnly && base > 75) base = 75;

    // Cap 4: OCR contradicts predicted brand → max 50
    if (ocrContradicts && base > 50) base = 50;

    // Cap 5: Predicted result from another brand while OCR brand is strong → max 45
    var brandGatePenalty = topCandidates && topCandidates[0] && topCandidates[0].brandGatePenalty;
    if (brandGatePenalty && base > 45) base = 45;

    // Cap 6: Almost Certain requires at least 2 evidence sources
    var label = 'No reliable match';
    var tier = 'none';
    if (base >= 95) {
      if (evidenceSources >= 2) { label = 'Almost certain'; tier = 'certain'; }
      else { base = 94; label = 'High confidence'; tier = 'high'; }
    } else if (base >= 85) { label = 'High confidence'; tier = 'high'; }
    else if (base >= 70) { label = 'Medium confidence'; tier = 'medium'; }
    else if (base >= 55) { label = 'Low confidence'; tier = 'low'; }
    else if (base >= 40) { label = 'Low confidence (brand only)'; tier = 'brand_only'; }

    // Cap 7: 99% requires strong brand + name/flanker + visual or DB exact
    if (base >= 99) {
      var hasStrongBrand = hasBrandMatch && hasBrandInOcr;
      var hasStrongName = hasNameTokenMatch && matchedFlankerTokens > 0;
      var hasVisualOrDb = (objResult && (objResult.bottleConfidence||objResult.confidence||0) >= 70) || hasExactMatch;
      if (!hasStrongBrand || !hasStrongName || !hasVisualOrDb) base = 97;
    }

    var decisionReason = '';
    if (base >= 85) {
      decisionReason = 'Strong match: OCR brand=' + (detectedBrands && detectedBrands[0] || 'none') + ', name matched, confidence ' + base + '%';
    } else if (base >= 55) {
      decisionReason = 'Partial match: ' + label + ' (' + base + '%), evidence=' + evidenceSources + ', gap-adjusted';
    } else if (base > 0) {
      decisionReason = 'Weak match: ' + label + ' (' + base + '%), insufficient evidence';
    } else {
      decisionReason = 'No match: all signals below threshold';
    }

    LAST_DEBUG.multiEvidenceBreakdown = {
      rawScore: score,
      brandBoost: { amount: brandBoost.boost, reason: brandBoost.reason },
      objectDetection: { amount: objContrib.boost, reason: objContrib.reason },
      totalBeforeGap: beforeGap,
      finalConfidence: base,
      label: label,
      tier: tier,
      evidenceSources: evidenceSources,
      hasDbMatch: hasDbMatch,
      visualOnly: visualOnly,
      ocrContradicts: ocrContradicts,
      brandGatePenalty: !!brandGatePenalty,
      brandOnly: hasBrandMatch && !hasNameTokenMatch,
      reason: decisionReason
    };

    return { confidence: base, label: label, tier: tier };
  }

  function recalculateConfidencesV2(top3, allCandidates, ocrText, detectedBrands, detectedPhrases){
    var isOwned = function(name){ return isInCollection(name); };
    var engineConfidenceFn = null;
    if (window.svScannerConfidence) {
      try {
        engineConfidenceFn = new window.svScannerConfidence(isOwned);
      } catch(e) {}
    }
    return top3.map(function(c){
      // Self-learning boost from past user corrections
      var learningBoost = getLearningBoost(ocrText, c.perfume);
      var adjustedScore = c.score + learningBoost;

      if (engineConfidenceFn) {
        try {
          var engineConf = engineConfidenceFn.calculate({
            ocrText: ocrText || '',
            brand: (c.perfume && c.perfume.brand) || '',
            fragranceName: (c.perfume && c.perfume.name) || '',
            detectedBrands: detectedBrands || [],
            detectedPhrases: detectedPhrases || [],
            score: adjustedScore
          });
          c.confidence = Math.min(99, (engineConf.confidence || adjustedScore) + (learningBoost > 0 ? 5 : 0));
          c.confidenceLabel = engineConf.label || '';
          c.confidenceTier = engineConf.tier || '';
          c.learningBoost = learningBoost;
          return c;
        } catch(e) {}
      }
      var conf = calculateConfidenceV2(
        adjustedScore, allCandidates, ocrText, detectedBrands,
        LAST_DEBUG.objectDetection,
        c.hasBrandMatch, c.hasNameTokenMatch,
        c.matchedFlankerTokens, c.totalFlankerTokens
      );
      c.confidence = Math.min(99, conf.confidence + (learningBoost > 0 ? 5 : 0));
      c.confidenceLabel = conf.label;
      c.confidenceTier = conf.tier;
      c.learningBoost = learningBoost;
      return c;
    });
  }

  /* ----- HYBRID AI RECOGNITION: Multi-evidence fusion engine ----- */
  function computeHybridConfidence(candidate, ocrText, detectedBrands, detectedPhrases, logoResult, visualBreakdown, objResult, fingerprints){
    var baseScore = candidate.score || 0;
    var breakdown = {};

    // 1) OCR Score (0-100)
    var ocrScore = 0;
    var ocrNorm = n(ocrText);
    var brandNorm = n(candidate.perfume && candidate.perfume.brand || '');
    var nameNorm = n(candidate.perfume && candidate.perfume.name || '');
    if (brandNorm && ocrNorm.indexOf(brandNorm) >= 0) ocrScore += 40;
    if (nameNorm && ocrNorm.indexOf(nameNorm) >= 0) ocrScore += 60;
    else if (nameNorm) {
      var nameTokens = significantTokens(nameNorm);
      var matched = 0;
      for (var nt = 0; nt < nameTokens.length; nt++) {
        if (ocrNorm.indexOf(nameTokens[nt]) >= 0) matched++;
      }
      if (nameTokens.length > 0) ocrScore += Math.round((matched / nameTokens.length) * 60);
    }
    breakdown.ocr = ocrScore;

    // 2) Logo Score (0-100)
    var logoScore = 0;
    if (logoResult && logoResult.logo) {
      var detectedLogo = n(logoResult.logo);
      var candBrand = n(candidate.perfume && candidate.perfume.brand || '');
      if (candBrand.indexOf(detectedLogo) >= 0 || detectedLogo.indexOf(candBrand) >= 0) {
        logoScore = Math.min(100, logoResult.confidence * 2);
      }
    }
    breakdown.logo = logoScore;

    // 3) Bottle Shape Score (0-100)
    var shapeScore = 0;
    if (objResult) {
      var bc = objResult.bottleConfidence || objResult.confidence || 0;
      shapeScore = bc;
    }
    breakdown.shape = shapeScore;

    // 4) Visual Score (0-100)
    var visualScore = 0;
    if (visualBreakdown) {
      visualScore = visualBreakdown.bottleRecognitionScore || 0;
    }
    breakdown.visual = visualScore;

    // 5) Database Score (0-100)
    var dbScore = baseScore;
    breakdown.database = dbScore;

    // 6) External Verification Score
    var externalScore = 0;
    if (candidate.sources) {
      if (candidate.sources.indexOf('ilmvatn.net') >= 0) externalScore = Math.max(externalScore, 80);
      if (candidate.sources.indexOf('Official Brand') >= 0) externalScore = Math.max(externalScore, 90);
      if (candidate.sources.indexOf('Wikidata') >= 0) externalScore = Math.max(externalScore, 70);
      if (candidate.sources.indexOf('Community') >= 0) externalScore = Math.max(externalScore, 60);
      if (candidate.sources.indexOf('My Collection') >= 0) externalScore = Math.max(externalScore, 85);
    }
    breakdown.external = externalScore;

    // 7) Bottle Fingerprint Match (0-100)
    var fpScore = 0;
    if (fingerprints && candidate.perfume) {
      fpScore = matchBottleFingerprint(ocrText, candidate.perfume.name || candidate.perfume.brand);
    }
    breakdown.fingerprint = fpScore;

    // WEIGHTED FUSION
    var weights = { ocr: 0.30, logo: 0.10, shape: 0.10, visual: 0.10, database: 0.20, external: 0.10, fingerprint: 0.10 };
    // If OCR is strong, increase its weight
    if (ocrScore >= 80) weights.ocr = 0.40;
    // If logo is strong, increase its weight
    if (logoScore >= 70) weights.logo = 0.20;
    // If fingerprint matches strongly, increase its weight
    if (fpScore >= 70) weights.fingerprint = 0.20;

    // Normalize weights
    var totalWeight = 0;
    for (var w in weights) { if (weights.hasOwnProperty(w)) totalWeight += weights[w]; }
    if (totalWeight > 0) {
      for (var w2 in weights) { if (weights.hasOwnProperty(w2)) weights[w2] /= totalWeight; }
    }

    var hybridConfidence = Math.round(
      ocrScore * weights.ocr +
      logoScore * weights.logo +
      shapeScore * weights.shape +
      visualScore * weights.visual +
      dbScore * weights.database +
      externalScore * weights.external +
      fpScore * weights.fingerprint
    );
    if (hybridConfidence > 99) hybridConfidence = 99;

    // Evidence count: how many sources contributed meaningfully
    var evidenceCount = 0;
    if (ocrScore >= 30) evidenceCount++;
    if (logoScore >= 30) evidenceCount++;
    if (shapeScore >= 50) evidenceCount++;
    if (visualScore >= 50) evidenceCount++;
    if (dbScore >= 50) evidenceCount++;
    if (externalScore >= 50) evidenceCount++;
    if (fpScore >= 50) evidenceCount++;

    return {
      hybridConfidence: hybridConfidence,
      breakdown: breakdown,
      evidenceCount: evidenceCount,
      reason: 'Fused: OCR=' + ocrScore + ' Logo=' + logoScore + ' Shape=' + shapeScore + ' Visual=' + visualScore + ' DB=' + dbScore + ' Ext=' + externalScore + ' FP=' + fpScore
    };
  }

  function saveUserCorrection(ocrText, correctPerfume){
    try {
      var corrections = JSON.parse(localStorage.getItem('sv_scan_corrections_v2') || '{}');
      var key = n(ocrText || '').substring(0, 80);
      var pName = typeof correctPerfume === 'string' ? correctPerfume : (correctPerfume ? correctPerfume.name || '' : '');
      var pBrand = typeof correctPerfume === 'object' && correctPerfume ? (correctPerfume.brand || '') : '';
      if (key && pName) {
        corrections[key] = { name: pName, brand: pBrand, ts: Date.now(), count: (corrections[key] ? corrections[key].count || 0 : 0) + 1 };
        var keys = Object.keys(corrections);
        if (keys.length > 200) {
          var sorted = keys.sort(function(a,b){ return (corrections[a].ts||0) - (corrections[b].ts||0); });
          delete corrections[sorted[0]];
        }
        localStorage.setItem('sv_scan_corrections_v2', JSON.stringify(corrections));
      }
    } catch(e) {}
    try {
      if (window.svScannerLearning && window.svScannerCache) {
        if (pName) {
          window.svScannerLearning.recordCorrect({ ocrText: ocrText, normalizedOcr: n(ocrText), name: pName, brand: pBrand });
          window.svScannerCache.set(n(ocrText).substring(0, 80), { name: pName, brand: pBrand }, 'scanCorrection');
        }
      }
    } catch(e2) {}
    // Store bottle visual features for learning
    try {
      if (LAST_DEBUG && LAST_DEBUG.bottleFeatures) {
        var vKey = n(pName || '').substring(0, 40);
        if (vKey) {
          var vDb = JSON.parse(localStorage.getItem('sv_visual_learning') || '{}');
          vDb['vl_' + vKey] = {
            name: pName, brand: pBrand,
            features: LAST_DEBUG.bottleFeatures,
            family: LAST_DEBUG.bottleFamily || null,
            ts: Date.now()
          };
          var vKeys = Object.keys(vDb);
          if (vKeys.length > 100) {
            var oldestV = vKeys.sort(function(a,b){ return (vDb[a].ts||0) - (vDb[b].ts||0); })[0];
            delete vDb[oldestV];
          }
          localStorage.setItem('sv_visual_learning', JSON.stringify(vDb));
        }
      }
    } catch(e3) {}
  }

  function getLearningBoost(ocrText, perfume){
    try {
      var corrections = JSON.parse(localStorage.getItem('sv_scan_corrections_v2') || '{}');
      var key = n(ocrText || '').substring(0, 80);
      if (!key || !corrections[key]) return 0;
      var pName = typeof perfume === 'string' ? perfume : (perfume ? perfume.name || '' : '');
      if (n(corrections[key].name) === n(pName)) {
        var count = corrections[key].count || 1;
        return Math.min(15, 5 + count * 2);
      }
    } catch(e) {}
    return 0;
  }

  function getCollection(){
    try {
      var data = localStorage.getItem('sv_collection_v3');
      if (data){
        var parsed = JSON.parse(data);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch(e) {}
    return [];
  }

  function isInCollection(name){
    var c = getCollection();
    var nn = n(name);
    for (var i = 0; i < c.length; i++){
      if (n(c[i]) === nn) return true;
    }
    return false;
  }

  function computeScoreFallback(ocrText, perfume, expanded){
    var score = 0;
    var reasons = [];
    var searchText = n((perfume.brand || '') + ' ' + (perfume.name || '') + ' ' + (perfume.shortName || ''));
    var brandNorm = n(perfume.brand || '');
    var nameNorm = n(perfume.name || '');
    var ocrNorm = n(ocrText);
    if (brandNorm && ocrNorm.indexOf(brandNorm) >= 0){ score += 40; reasons.push('Brand: ' + perfume.brand); }
    if (nameNorm && ocrNorm.indexOf(nameNorm) >= 0){ score += 50; reasons.push('Exact name: ' + perfume.name); }
    else if (nameNorm) {
      var m = 0, w = nameNorm.split(/\s+/).filter(function(x){return x.length>2;});
      w.forEach(function(x){if(ocrNorm.indexOf(x)>=0) m++;});
      if (w.length > 0 && m > 0){ var ps = Math.round((m/w.length)*40); score += ps; reasons.push('Partial name: '+m+'/'+w.length); }
    }
    if (searchText && expanded.indexOf(searchText) >= 0){ score += 25; reasons.push('Expanded match'); }
    if (score > 100) score = 100;
    return { score: Math.round(score), reasons: reasons };
  }

  function fuzzyMatch(a, b){
    if (!a || !b) return 0;
    var longer = a.length >= b.length ? a : b;
    var shorter = a.length < b.length ? a : b;
    if (longer.length === 0) return 0;
    if (longer.indexOf(shorter) >= 0) return 100;
    var maxDist = Math.max(1, Math.floor(longer.length * 0.4));
    var threshold = 3;
    var matches = 0;
    var s = shorter;
    var l = longer;
    for (var i = 0; i < s.length; i++){
      for (var j = Math.max(0, i - maxDist); j < Math.min(l.length, i + maxDist); j++){
        if (s[i] === l[j]){
          var dist = Math.abs(i - j);
          if (dist <= threshold){
            matches++;
            break;
          }
        }
      }
    }
    return Math.round((matches / s.length) * 100);
  }

  function searchInDatabaseV2(ocrText, cleaned, detectedBrands, detectedPhrases, brandLock){
    var expanded = expandText(ocrText);
    var db = getDB();
    if (!db.length) return [];
    var ocrNorm = n(ocrText);
    var coll = getCollection();

    // If brand is detected (via OCR text), lock to that brand for primary search
    if (brandLock && detectedBrands && detectedBrands.some(function(b){ return ocrNorm.indexOf(b) >= 0; })) {
      var blNorm = n(brandLock);
      db = db.filter(function(p){ return n(p.brand || '').indexOf(blNorm) >= 0; });
      LAST_DEBUG.brandLockFilteredCount = db.length;
    } else if (brandLock) {
      // Brand detected but NOT in OCR text — less reliable, still prefer it but score lower
      var blNorm2 = n(brandLock);
      db = db.filter(function(p){ return n(p.brand || '').indexOf(blNorm2) >= 0; });
      LAST_DEBUG.brandLockFilteredCount = db.length;
    }
    
    if (!db.length) {
      LAST_DEBUG.brandLockEmpty = true;
      LOG(4, 'Brand lock filtered all candidates', { brandLock: brandLock });
      return [];
    }

    // Hard boost: detected brand appears in OCR
    var hardBoost = false;
    if (detectedBrands && detectedBrands.length > 0) {
      for (var hb = 0; hb < detectedBrands.length; hb++){
        if (ocrNorm.indexOf(detectedBrands[hb]) >= 0) { hardBoost = true; break; }
      }
    }

    // 12-step search scoring
    var scored = [];
    for (var i = 0; i < db.length; i++){
      var p = db[i];
      var lpBrand = n(p.brand || '');
      var lpName = n(p.name || '');
      var lpShort = n(p.shortName || '');
      var lpSearch = n((p.brand||'') + ' ' + (p.name||''));
      var result = computeScoreV2(ocrText, p, expanded, detectedBrands, detectedPhrases, hardBoost, true);
      var score = result.score;
      var srcList = result.sources.slice();
      var hasBrandMatch = result.hasBrandMatch;
      var hasNameTokenMatch = result.hasNameTokenMatch;
      var nameTokensMatched = result.nameTokensMatched;
      var totalNameTokens = result.totalNameTokens;

      // Step 1: Exact Brand + Exact Fragrance Name (scores 100)
      if (lpBrand && lpName && expanded.indexOf(lpBrand + ' ' + lpName) >= 0) {
        score = Math.max(score, 100);
        srcList.push('Local DB');
      }
      // Step 2: Exact Brand + Partial Name
      if (hasBrandMatch && hasNameTokenMatch && totalNameTokens > 0 && nameTokensMatched >= Math.max(1, Math.ceil(totalNameTokens * 0.5))) {
        score = Math.max(score, 85);
        if (srcList.indexOf('Local DB') < 0) srcList.push('Local DB');
      }
      // Step 3: Exact Brand + Fuzzy Name
      if (hasBrandMatch && !hasNameTokenMatch) {
        var fuzzyScore = fuzzyMatch(lpName, ocrNorm);
        if (fuzzyScore >= 70) {
          score = Math.max(score, 70);
          if (srcList.indexOf('Local DB') < 0) srcList.push('Local DB');
        }
      }
      // Step 4: OCR Token Search
      if (!hasBrandMatch) {
        var ocrTokens = significantTokens(ocrText);
        var nameTokens = significantTokens((p.brand||'') + ' ' + (p.name||''));
        var tokenOverlap = 0;
        for (var t = 0; t < ocrTokens.length; t++) {
          for (var nt = 0; nt < nameTokens.length; nt++) {
            if (ocrTokens[t] === nameTokens[nt]) { tokenOverlap++; break; }
          }
        }
        if (tokenOverlap > 0) {
          score = Math.max(score, 20 + tokenOverlap * 10);
          if (srcList.indexOf('Local DB') < 0) srcList.push('Local DB');
        }
      }
      // Step 5: Alias Search — check if expanded text contains alias
      if (!hasBrandMatch && !hasNameTokenMatch) {
        var aliasMatch = false;
        for (var ab in ALIAS_DB) {
          if (ALIAS_DB.hasOwnProperty(ab)) {
            var aliasBrand = n(ALIAS_DB[ab][0]);
            var aliasName = n(ALIAS_DB[ab][1]);
            if (ocrNorm.indexOf(aliasBrand) >= 0 && ocrNorm.indexOf(aliasName) >= 0) {
              if (lpBrand.indexOf(aliasBrand) >= 0 && lpName.indexOf(aliasName) >= 0) {
                score = Math.max(score, 50);
                srcList.push('Local DB');
                aliasMatch = true;
                break;
              }
            }
          }
        }
      }

      if (score <= 0) continue;

      // Step 6-8: Local DB already scored above
      // Step 7: Boost if in My Collection (+15)
      var inColl = false;
      for (var ci = 0; ci < coll.length; ci++){
        if (n(coll[ci]) === n(p.name)) { inColl = true; break; }
      }
      if (inColl && srcList.indexOf('My Collection') < 0) srcList.push('My Collection');
      var finalScore = score + (inColl ? 15 : 0);

      scored.push({
        perfume: p,
        score: finalScore,
        reasons: result.breakdown,
        breakdown: result.breakdown,
        sources: srcList,
        hasBrandMatch: hasBrandMatch,
        hasNameTokenMatch: hasNameTokenMatch,
        nameTokensMatched: nameTokensMatched,
        totalNameTokens: totalNameTokens
      });
    }

    scored.sort(function(a, b){ return b.score - a.score; });
    LAST_DEBUG.searchStepResults = { totalScored: scored.length, topScore: scored.length > 0 ? scored[0].score : 0, topName: scored.length > 0 ? scored[0].perfume.name : 'none' };
    return scored.slice(0, 20);
  }

  function verifyBeforeReject(ocrText, cleaned, matches) {
    var checks = [];
    var hasText = cleaned && cleaned.length >= 2;
    var hasBrand = LAST_DEBUG.detectedBrands && LAST_DEBUG.detectedBrands.length > 0;
    var hasPhrase = LAST_DEBUG.detectedPhrases && LAST_DEBUG.detectedPhrases.length > 0;
    var objResult = LAST_DEBUG.objectDetection;
    var bc = objResult ? (objResult.bottleConfidence || objResult.confidence || 0) : 0;
    checks.push({ check: 'OCR found text', passed:!!hasText, detail: hasText ? '"' + cleaned.substring(0,60) + '"' : 'No readable text' });
    checks.push({ check: 'Brand detected', passed:!!hasBrand, detail: hasBrand ? LAST_DEBUG.detectedBrands.join(', ') : 'No brand detected' });
    checks.push({ check: 'Fragrance phrase detected', passed:!!hasPhrase, detail: hasPhrase ? LAST_DEBUG.detectedPhrases.join(', ') : 'No phrase detected' });
    checks.push({ check: 'Bottle confidence', passed: bc >= 50, detail: bc + '%' });
    var hasDB = getDB().length > 0;
    checks.push({ check: 'Database loaded', passed:!!hasDB, detail: hasDB ? getDB().length + ' entries' : 'Empty database' });
    var hasCandidates = matches && matches.length > 0;
    checks.push({ check: 'Candidates found', passed:!!hasCandidates, detail: hasCandidates ? matches.length + ' candidate(s)' : 'No candidates' });
    LAST_DEBUG.selfCheck = checks;

    // Specific failure reasons (informational only — never triggers hard rejection)
    var reasons = [];
    if (!hasText) reasons.push('OCR failed to read text');
    if (hasText && !hasBrand && !hasPhrase) reasons.push('OCR read text but no brand or fragrance name detected');
    if (LAST_DEBUG.brandLockEmpty) reasons.push('Brand lock filtered all candidates — brand "' + (LAST_DEBUG.brandLock || '?') + '" has no entries in database');
    if (bc < 50) reasons.push('Bottle confidence low (' + bc + '%)');
    if (!hasDB) reasons.push('Fragrance database not loaded');
    if (!hasCandidates && hasText) reasons.push('Fragrance not found in database');
    if (matches && matches.length > 0) {
      var top = matches[0];
      if (top.hasBrandMatch && !top.hasNameTokenMatch) reasons.push('Brand matched but no fragrance name in OCR');
      if (top.hasNameTokenMatch && top.totalNameTokens > 0 && (top.nameTokensMatched || 0) / top.totalNameTokens < 0.5) reasons.push('Partial name match — not enough tokens confirmed');
    }

    LAST_DEBUG.failureReasons = reasons;
    var primaryReason = reasons.length > 0 ? reasons.join('; ') : null;

    // NEVER hard-reject based on object detection alone.
    // Return null to let showNoMatchV2 render context-aware messaging.
    // If no text at all, suggest a retry but don't block.
    if (!hasText && !hasBrand) return null;
    if (!hasText) return null;
    if (!hasCandidates) return null;

    return null;
  }

  /* ----- FINGERPRINT ENGINE ----- */
  var FingerprintDB = {
    load: function(){
      try { return JSON.parse(localStorage.getItem('sv_fingerprint_db') || '[]'); } catch(e) { return []; }
    },
    save: function(data){
      try { localStorage.setItem('sv_fingerprint_db', JSON.stringify(data.slice(-200))); } catch(e) {}
    },
    add: function(entry){
      var db = this.load();
      var key = n((entry.brand||'') + ' ' + (entry.name||''));
      var existing = db.filter(function(e){ return n((e.brand||'') + ' ' + (e.name||'')) === key; });
      var count = existing.length ? existing.reduce(function(s,e){ return s + (e.count||1); }, 0) + 1 : 1;
      db = db.filter(function(e){ return n((e.brand||'') + ' ' + (e.name||'')) !== key; });
      entry.count = count;
      entry.lastSeen = Date.now();
      db.push(entry);
      this.save(db);
      return db;
    },
    lookup: function(ocrNorm){
      var db = this.load();
      for (var i = 0; i < db.length; i++){
        var fp = db[i];
        if (fp.ocrFingerprint && ocrNorm.indexOf(fp.ocrFingerprint) >= 0) return fp;
        if (fp.brand && ocrNorm.indexOf(n(fp.brand)) >= 0 && fp.name && ocrNorm.indexOf(n(fp.name)) >= 0) return fp;
      }
      return null;
    },
    getConfidence: function(brand, name){
      var db = this.load();
      var key = n((brand||'') + ' ' + (name||''));
      var matches = db.filter(function(e){ return n((e.brand||'') + ' ' + (e.name||'')) === key; });
      if (!matches.length) return 0;
      return Math.min(95, 50 + matches.reduce(function(s,e){ return s + (e.count||1); }, 0) * 3);
    }
  };

  /* ----- RECOGNITION REPORT ----- */
  function buildRecognitionReport(ocrText, cleaned, qualityResult, objResult, topMatch, sources, pipelineTime){
    var ocrNorm = n(ocrText);
    var hasText = ocrNorm.length > 2;
    var hasBrand = LAST_DEBUG.detectedBrands && LAST_DEBUG.detectedBrands.length > 0;
    var hasPhrase = LAST_DEBUG.detectedPhrases && LAST_DEBUG.detectedPhrases.length > 0;
    var ready = { brand: (LAST_DEBUG.detectedBrands || [])[0] || '', phrase: (LAST_DEBUG.detectedPhrases || [])[0] || '', text: ocrText.substring(0, 120) };
    var visualBreakdown = LAST_DEBUG.visualBreakdown || {};
    var visualBoost = LAST_DEBUG.visualBoost || {};
    LAST_DEBUG.recognitionReport = {
      brandDetection: hasBrand ? 'Detected: ' + LAST_DEBUG.detectedBrands.join(', ') : 'None detected',
      phraseDetection: hasPhrase ? 'Detected: ' + LAST_DEBUG.detectedPhrases.join(', ') : 'None detected',
      brandInferred: LAST_DEBUG.brandInferred ? 'Inferred from ALIAS_DB: ' + LAST_DEBUG.brandInferred.from + ' -> ' + LAST_DEBUG.brandInferred.to : 'No',
      brandLock: LAST_DEBUG.brandLock || 'None',
      ocrAccuracy: hasText ? (hasBrand && hasPhrase ? 'High' : hasBrand || hasPhrase ? 'Medium' : 'Low') : 'None',
      imageQuality: (qualityResult && qualityResult.qualityLabel) || 'Unknown',
      bottleDetection: (objResult && (objResult.bottleConfidence ? (objResult.bottleConfidence >= 60 ? 'Likely bottle' : 'Uncertain') : objResult.classification)) || 'Unknown',
      bottleConfidence: (objResult && (objResult.bottleConfidence || objResult.confidence)) || 0,
      visualBoost: visualBoost.total || 0,
      visualObjectDetection: visualBoost.objectDetection || 0,
      visualImageAnalysis: visualBoost.imageAnalysis || 0,
      visualAspectRatio: visualBreakdown.aspectRatio || 0,
      visualColorVariance: visualBreakdown.colorVariance || 0,
      visualEdgeDensity: visualBreakdown.edgeDensity || 0,
      databaseMatch: sources && sources.indexOf('Local DB') >= 0 ? 'Yes' : 'No',
      externalMatch: sources && (sources.indexOf('Community') >= 0 || sources.indexOf('ilmvatn.net') >= 0 || sources.indexOf('Wikidata') >= 0) ? 'Yes' : 'No',
      externalSources: (LAST_DEBUG.externalResults || []).length > 0 ? LAST_DEBUG.externalResults.length + ' results' : 'None',
      communityMatch: sources && sources.indexOf('Community') >= 0 ? 'Yes' : 'No',
      officialMatch: sources && sources.indexOf('Official Brand') >= 0 ? 'Yes' : 'No',
      collectionMatch: sources && sources.indexOf('My Collection') >= 0 ? 'Yes' : 'No',
      finalConfidence: (topMatch && topMatch.confidence) || 0,
      finalScore: (topMatch && topMatch.score) || 0,
      reasons: topMatch ? (topMatch.reasons || []).slice(0,5).map(function(r){ return (r.a||'') + '=' + (r.s||'') + ' ' + (r.d||''); }).join('; ') : 'No match found',
      failureReasons: (LAST_DEBUG.failureReasons || []).join('; '),
      sourceCount: sources ? sources.length : 0,
      pipelineTime: pipelineTime || 0,
      pipelineStages: (LAST_DEBUG.stageTimings || []).length + ' stages',
      detectedBrand: ready.brand,
      detectedFragrance: ready.phrase,
      detectedText: ready.text
    };
    return LAST_DEBUG.recognitionReport;
  }

  /* ----- EXACT TEXT SEARCH (OCR-first) ----- */
  function exactTextSearch(ocrText, cleaned){
    var db = getDB();
    if (!db || !db.length) return [];
    var ocrNorm = n(ocrText);
    var detectedBrands = LAST_DEBUG.detectedBrands || detectBrands(ocrText);
    var results = [];
    var seen = {};

    for (var i = 0; i < db.length; i++){
      var p = db[i];
      var brandNorm = n(p.brand || '');
      var nameNorm = n(p.name || '');
      var shortNorm = n(p.shortName || '');
      var combined = n((p.brand||'') + ' ' + (p.name||''));

      // Exact brand+name match in OCR text
      var brandInOcr = brandNorm && ocrNorm.indexOf(brandNorm) >= 0;
      var nameInOcr = nameNorm && ocrNorm.indexOf(nameNorm) >= 0;
      var combinedInOcr = combined && ocrNorm.indexOf(combined) >= 0;
      var shortInOcr = shortNorm && shortNorm !== nameNorm && ocrNorm.indexOf(shortNorm) >= 0;

      if (combinedInOcr || (brandInOcr && nameInOcr) || (brandInOcr && shortInOcr)) {
        var key = brandNorm + '|' + nameNorm;
        if (!seen[key]) {
          seen[key] = true;
          var score = 95;
          if (combinedInOcr) score = 98;
          else if (brandInOcr && nameInOcr) score = 95;
          else score = 85;
          results.push({
            perfume: p,
            score: score,
            confidence: score,
            confidenceLabel: 'Almost certain',
            reasons: [{ a: 'OCR Exact', s: score, d: 'Exact text match: ' + (combinedInOcr ? combined : (brandNorm + ' + ' + nameNorm)) }],
            sources: ['Local DB'],
            source: 'exact-ocr'
          });
        }
      }
    }

    // Check fingerprint DB
    var fp = FingerprintDB.lookup(ocrNorm);
    if (fp && !seen[n(fp.brand||'') + '|' + n(fp.name||'')]) {
      var fpP = null;
      for (var fi = 0; fi < db.length; fi++){
        if (n(db[fi].name||'') === n(fp.name||'') && n(db[fi].brand||'') === n(fp.brand||'')) { fpP = db[fi]; break; }
      }
      if (fpP) {
        var fpConf = FingerprintDB.getConfidence(fp.brand, fp.name);
        seen[n(fp.brand||'') + '|' + n(fp.name||'')] = true;
        results.push({
          perfume: fpP,
          score: Math.round(fpConf),
          confidence: Math.round(fpConf),
          confidenceLabel: fpConf >= 85 ? 'High confidence' : 'Medium confidence',
          reasons: [{ a: 'Fingerprint', s: Math.round(fpConf), d: 'Confirmed ' + (fp.count||1) + 'x before' }],
          sources: ['Local DB', 'Cache'],
          source: 'fingerprint'
        });
      }
    }

    results.sort(function(a, b){ return b.score - a.score; });
    return results;
  }

  function matchAndShow(ocrText, cleaned){
    if (!cleaned || cleaned.length < 2){
      LOG(8, 'OCR text too short — continuing pipeline with all engines', { cleaned: cleaned });
      LAST_DEBUG.failureReasons.push('OCR text too short (' + (cleaned||'').length + ' chars) — continuing with visual matching and all sources');
      cleaned = cleaned || '';
    }
    var detectedBrands = detectBrands(ocrText);
    var detectedPhrases = detectPhrases(ocrText);
    // Brand inference from ALIAS_DB: if no brand directly detected but fragrance phrases found,
    // look up each phrase in ALIAS_DB to infer the brand
    if ((!detectedBrands || detectedBrands.length === 0) && detectedPhrases && detectedPhrases.length > 0) {
      var inferredBrands = [];
      for (var pi = 0; pi < detectedPhrases.length; pi++) {
        var phrase = n(detectedPhrases[pi]);
        for (var ab in ALIAS_DB) {
          if (ALIAS_DB.hasOwnProperty(ab) && n(ab) === phrase) {
            var brand = n(ALIAS_DB[ab][0]);
            if (inferredBrands.indexOf(brand) < 0) inferredBrands.push(brand);
            break;
          }
        }
      }
      if (inferredBrands.length > 0) {
        detectedBrands = inferredBrands;
        LAST_DEBUG.brandInferred = { from: detectedPhrases.join(', '), to: inferredBrands.join(', ') };
        LOG(4, 'Brand inferred from phrase via ALIAS_DB', { phrases: detectedPhrases, inferredBrands: inferredBrands });
      }
    }
    LAST_DEBUG.detectedBrands = detectedBrands;
    LAST_DEBUG.detectedPhrases = detectedPhrases;
    LOG(6, 'Database query', { detectedBrands: detectedBrands, detectedPhrases: detectedPhrases, dbSize: (getDB() || []).length });

    var pipelineStart = Date.now();
    var expanded = expandText(ocrText);

    // STAGE 5: Brand Lock — determine locked brand from detected brands
    advanceStep(5);
    var brandLock = null;
    var ocrNorm = n(ocrText);
    if (detectedBrands && detectedBrands.length > 0) {
      for (var bl = 0; bl < detectedBrands.length; bl++) {
        if (ocrNorm.indexOf(detectedBrands[bl]) >= 0) {
          brandLock = detectedBrands[bl];
          break;
        }
      }
      if (!brandLock) brandLock = detectedBrands[0];
    }
    LAST_DEBUG.brandLock = brandLock;
    updateChip(brandLock ? 'Locked: ' + brandLock : 'No brand — searching all');

    // STAGE 6: Fragrance Search (inside locked brand ONLY)
    advanceStep(6);
    updateChip('Searching Database');
    markSourceSearching('Local DB');
    var matches = searchInDatabaseV2(ocrText, cleaned, detectedBrands, detectedPhrases, brandLock);
    markSourceDone('Local DB');

    LAST_DEBUG.candidates = (matches || []).slice(0, 10).map(function(m){
      return { name: m.perfume && m.perfume.name, brand: m.perfume && m.perfume.brand, score: m.score, sources: m.sources || [] };
    });
    LOG(7, 'Top matches after DB search', LAST_DEBUG.candidates);
    LAST_DEBUG.topMatches = [];

    // Rerank by OCR (within locked brand) to ensure best OCR match is on top
    if (matches && matches.length > 0) {
      matches = rerankByOCR(matches, ocrText, detectedBrands);
    }

    // STAGE 7: Visual Validation (ALWAYS runs, contributes to final confidence)
    advanceStep(7);
    updateChip('Visual Validation');
    var matchingFinished = false;
    var matchingSafetyTimer = setTimeout(function(){
      if (matchingFinished) return;
      LOG(3, 'MATCHING SAFETY TIMEOUT (>20s) - forcing completeMatching', {});
      LAST_DEBUG.lastError = 'Match stage safety timeout (>20s)';
      matchingFinished = true;
      completeMatching();
    }, 20000);
    function safeCompleteMatching(){
      if (matchingFinished) return;
      matchingFinished = true;
      clearTimeout(matchingSafetyTimer);
      completeMatching();
    }
    var visualBoostValue = 0;
    doVisualMatching(ocrText, function(visualBoost){
      visualBoostValue = visualBoost;
      if (visualBoost > 0 && matches && matches.length > 0) {
        matches[0].score += visualBoost;
        matches[0].sources = matches[0].sources || [];
        if (matches[0].sources.indexOf('Visual') < 0) matches[0].sources.push('Visual');
        matches[0].breakdown = matches[0].breakdown || [];
        matches[0].breakdown.push({ a:'Visual', s:visualBoost, d:'Visual matching boost' });
      }
      // STAGE 7b: Search ALL external sources before making a decision
      advanceStep(7);
      updateChip('Searching External Sources');
      searchExternalSources(ocrText, cleaned, detectedBrands, detectedPhrases, function(externalResults){
        if (externalResults && externalResults.length > 0) {
          matches = (matches || []).concat(externalResults);
          matches.sort(function(a, b){ return b.score - a.score; });
          matches = matches.slice(0, 20);
          LAST_DEBUG.externalResults = externalResults;
          LOG(7, 'External sources merged', { externalCount: externalResults.length, totalCandidates: matches.length });
        }
        safeCompleteMatching();
      });
    });

    function completeMatching(){
      // NO-LABEL MODE: If OCR is weak and matches are poor, use bottle recognition
      var ocrIsWeak = isOcrWeak(ocrText);
      if (ocrIsWeak || (!matches || matches.length === 0 || (matches[0] && matches[0].score < 30))) {
        var bottleFamily = LAST_DEBUG.bottleFamily || detectBottleFamily(LAST_DEBUG.bottleFeatures);
        var noLabelResult = noLabelBottleMatch(LAST_DEBUG.bottleFeatures);
        if (noLabelResult && noLabelResult.matches && noLabelResult.matches.length > 0) {
          LOG(4, 'No-Label mode activated: ' + (bottleFamily && bottleFamily.family || 'unknown family'), { ocrWeak: ocrIsWeak, matchCount: noLabelResult.matches.length });
          LAST_DEBUG.noLabelActivated = true;
          LAST_DEBUG.bottleFamily = noLabelResult.family;
          // Merge no-label matches into matches, boosting bottle family candidates
          var noLabelNames = {};
          noLabelResult.matches.forEach(function(nl){
            var nk = n(nl.perfume && nl.perfume.name || '');
            noLabelNames[nk] = true;
            var existing = false;
            for (var mi = 0; mi < matches.length; mi++) {
              if (n(matches[mi].perfume && matches[mi].perfume.name || '') === nk) {
                matches[mi].score = Math.max(matches[mi].score || 0, nl.score);
                matches[mi].sources = (matches[mi].sources || []).concat(nl.sources || []);
                matches[mi].reasons = (matches[mi].reasons || []).concat(nl.reasons || []);
                if (nl.confidence > (matches[mi].confidence || 0)) matches[mi].confidence = nl.confidence;
                existing = true;
                break;
              }
            }
            if (!existing) matches.push(nl);
          });
          // Boost all related brand perfumes in matches
          if (bottleFamily && bottleFamily.brands && bottleFamily.brands.length > 0) {
            for (var mi2 = 0; mi2 < matches.length; mi2++) {
              var pBrand = n(matches[mi2].perfume && matches[mi2].perfume.brand || '');
              for (var bi = 0; bi < bottleFamily.brands.length; bi++) {
                if (pBrand === n(bottleFamily.brands[bi])) {
                  matches[mi2].score = (matches[mi2].score || 0) + 15;
                  matches[mi2].reasons = matches[mi2].reasons || [];
                  matches[mi2].reasons.push({ a:'BottleFamilyBoost', s:15, d:'Boost for ' + bottleFamily.family + ' family' });
                  break;
                }
              }
            }
          }
          matches.sort(function(a, b){ return (b.score||0) - (a.score||0); });
          matches = matches.slice(0, 20);
        }
      }

      // STAGE 8: Confidence Fusion — Hybrid AI multi-engine decision
      advanceStep(8);
      updateChip('Fusing AI Engines');

      var top3 = matches.slice(0, 3);
      top3 = recalculateConfidencesV2(top3, matches, ocrText, detectedBrands, detectedPhrases);

      // Apply Hybrid AI Recognition on each top candidate
      var logoResult = LAST_DEBUG.logoResult || { logo: null, confidence: 0, scores: {} };
      var visualBreakdown = LAST_DEBUG.visualBreakdown || {};
      var objResult = LAST_DEBUG.objectDetection || {};
      var fingerprints = true;
      for (var hi = 0; hi < top3.length; hi++) {
        var hybrid = computeHybridConfidence(top3[hi], ocrText, detectedBrands, detectedPhrases, logoResult, visualBreakdown, objResult, fingerprints);
        top3[hi].hybridConfidence = hybrid.hybridConfidence;
        top3[hi].hybridBreakdown = hybrid.breakdown;
        top3[hi].hybridReason = hybrid.reason;
        top3[hi].hybridEvidenceCount = hybrid.evidenceCount;
        // Blend hybrid with existing confidence (hybrid is the final authority)
        if (hybrid.evidenceCount >= 2) {
          top3[hi].confidence = Math.max(top3[hi].confidence, hybrid.hybridConfidence);
        } else if (hybrid.hybridConfidence > top3[hi].confidence) {
          top3[hi].confidence = Math.max(top3[hi].confidence, hybrid.hybridConfidence);
        }
      }
      LAST_DEBUG.hybridApplied = true;
      LAST_DEBUG.hybridResults = top3.map(function(m){ return { name: m.perfume && m.perfume.name, hybridConfidence: m.hybridConfidence, breakdown: m.hybridBreakdown, evidenceCount: m.hybridEvidenceCount }; });

      markSourceDone('Local DB');
      markSourceDone('My Collection');
      markSourceDone('Cache');
      markSourceDone('Official Brand');
      markSourceDone('Community');
      markSourceDone('ilmvatn.net');
      markSourceDone('Wikidata');

      LAST_DEBUG.topMatches = top3.map(function(m){
        return { name: m.perfume && m.perfume.name, brand: m.perfume && m.perfume.brand, score: m.score, confidence: m.confidence, label: m.confidenceLabel, sources: m.sources || [] };
      });
      LAST_DEBUG.confidence = top3.length > 0 ? top3[0].confidence : 0;
      LAST_DEBUG.scoreBreakdown = top3.length > 0 ? (top3[0].breakdown || top3[0].reasons || []) : [];

      var pipelineTime = Date.now() - pipelineStart;
      var report = buildRecognitionReport(ocrText, cleaned, LAST_DEBUG.qualityResult, LAST_DEBUG.objectDetection, top3[0], top3[0] && top3[0].sources || [], pipelineTime);
      LAST_DEBUG.recognitionReport = report;

      LOG(9, 'OCR DEBUG', {
        ocrOutput: ocrText,
        cleaned: cleaned,
        normalizedTokens: extractTokens(ocrText).join(', '),
        detectedBrands: detectedBrands,
        detectedPhrases: detectedPhrases,
        brandLock: brandLock,
        allCandidates: (matches || []).slice(0, 5).map(function(m){
          return { name: m.perfume ? m.perfume.name : '?', brand: m.perfume ? m.perfume.brand : '?', score: m.score, reasons: (m.reasons || []).map(function(r){ return (r.a||'') + '=' + (r.s||'') + ' ' + (r.d||''); }).join('; ') };
        }),
        topMatch: top3.length > 0 ? { name: top3[0].perfume ? top3[0].perfume.name : '?', brand: top3[0].perfume ? top3[0].perfume.brand : '?', confidence: top3[0].confidence, score: top3[0].score } : null,
        finalConfidence: top3.length > 0 ? top3[0].confidence + '% ' + (top3[0].confidenceLabel || '') : 'none',
        pipelineTime: pipelineTime + 'ms'
      });

      // Permanent debug log: store every scan result for later analysis
      try {
        var scanLog = JSON.parse(localStorage.getItem('sv_scan_debug_log') || '[]');
        scanLog.unshift({
          ts: Date.now(),
          build: BUILD,
          ocrText: ocrText.substring(0, 200),
          normalized: cleaned.substring(0, 100),
          detectedBrands: (detectedBrands || []).slice(0, 3),
          detectedPhrases: (detectedPhrases || []).slice(0, 3),
          brandInferred: LAST_DEBUG.brandInferred || null,
          brandLock: brandLock,
          visualBoost: LAST_DEBUG.visualBoost || null,
          dbCandidates: (matches || []).slice(0, 3).map(function(m){ return { name: m.perfume && m.perfume.name, brand: m.perfume && m.perfume.brand, score: m.score, confidence: m.confidence }; }),
          failureReasons: (LAST_DEBUG.failureReasons || []).slice(0, 5),
          finalConfidence: (top3 && top3[0] && top3[0].confidence) || 0,
          finalScore: (top3 && top3[0] && top3[0].score) || 0,
          finalName: (top3 && top3[0] && top3[0].perfume && top3[0].perfume.name) || null,
          finalBrand: (top3 && top3[0] && top3[0].perfume && top3[0].perfume.brand) || null,
          pipelineTime: pipelineTime,
          stageTimings: (LAST_DEBUG.stageTimings || []).map(function(s){ return { stage: s.stage, elapsed: s.ts - (LAST_DEBUG.stageTimings[0] || {}).ts }; })
        });
        if (scanLog.length > 200) scanLog = scanLog.slice(0, 200);
        localStorage.setItem('sv_scan_debug_log', JSON.stringify(scanLog));
      } catch(e) {}

      // STAGE 9: Final Result
      advanceStep(9);
      updateChip('Final Result');

      // Wrong-match protection: determine if top match is brand-only or weak name match
      var top = top3.length > 0 ? top3[0] : null;
      var isBrandOnly = top && top.hasBrandMatch && !top.hasNameTokenMatch;
      var nameTokenRatio = top && top.totalNameTokens > 0 ? (top.nameTokensMatched || 0) / top.totalNameTokens : 1;
      var isWeakNameMatch = top && top.hasNameTokenMatch && nameTokenRatio < 0.5;
      var shouldAutoConfirm = top && !isBrandOnly && !isWeakNameMatch;

      // SMART CONFIDENCE GATES (Update 441)
      // 95-100%: Auto-open premium fragrance card
      if (top && shouldAutoConfirm && top.confidence >= 95) {
        LOG(8, 'Almost certain match - opening premium profile', { name: top.perfume.name, brand: top.perfume.brand, confidence: top.confidence });
        updateConfidenceRing(top.confidence);
        completeProgress();
        setTimeout(function(){ showFragranceProfile(top.perfume, top.confidence, top.sources || []); }, 300);
      // 80-94%: "Is this your fragrance?" - show top 3 with large presentation
      } else if (top && top.confidence >= 80) {
        LOG(8, 'High confidence - Is this your fragrance?', { name: top.perfume.name, confidence: top.confidence });
        updateConfidenceRing(top.confidence);
        setTimeout(function(){ completeProgress(); showCandidatesV2(top3, matches, 'high'); }, 300);
      // 60-79%: Scanner uncertain - show candidates but keep searching
      } else if (top && top.confidence >= 60) {
        LOG(8, 'Medium confidence - scanner uncertain', { name: top.perfume.name, confidence: top.confidence });
        updateConfidenceRing(top.confidence);
        setTimeout(function(){ completeProgress(); showCandidatesV2(top3, matches, 'uncertain'); }, 300);
      // Below 60%: No reliable match
      } else {
        // No-Label mode: bottle detected but not identified -> "Possible new fragrance detected"
        if (LAST_DEBUG.noLabelActivated || isOcrWeak(ocrText)) {
          var bottleFamily = LAST_DEBUG.bottleFamily || detectBottleFamily(LAST_DEBUG.bottleFeatures);
          var famMsg = bottleFamily && bottleFamily.family ? 'Bottle style matches <strong>' + bottleFamily.family + '</strong> family (' + bottleFamily.confidence + '% confidence).' : '';
          LOG(8, 'No-label: bottle detected but cannot identify', { bottleFamily: bottleFamily, ocrWeak: isOcrWeak(ocrText) });
          completeProgress();
          showNoMatchV2('A perfume bottle was detected but we could not identify it.' + (famMsg ? ' ' + stripHtml(famMsg) : ''), ocrText, report);
        } else if (cleaned && cleaned.length >= 2) {
          // OCR found text+brand but no DB match -> "Possible new fragrance detected"
          var hasOcrText = cleaned && cleaned.length >= 2;
          var hasBrand = detectedBrands && detectedBrands.length > 0;
          var hasPhrase = detectedPhrases && detectedPhrases.length > 0;
          if (hasOcrText && (hasBrand || hasPhrase) && (!top || top.score <= 0)) {
            LOG(8, 'Possible new fragrance detected - OCR found text but no DB match', { ocrText: ocrText, brands: detectedBrands, phrases: detectedPhrases });
            completeProgress();
            showNewFragranceDetected(ocrText, report);
          } else {
            var reason = verifyBeforeReject(ocrText, cleaned, matches);
            LOG(8, 'Final result - no match', { rejectReason: reason });
            completeProgress();
            showNoMatchV2('No reliable fragrance match found.', ocrText, report);
          }
        } else {
          var reason2 = verifyBeforeReject(ocrText, cleaned, matches);
          LOG(8, 'Final result - no match (no OCR)', { rejectReason: reason2 });
          completeProgress();
          showNoMatchV2('No fragrance detected. Please try a clearer photo.', ocrText, report);
        }
      }
    }
  }

  function showNewFragranceDetected(ocrText, report){
    var ov = overlay();
    var results = qs(ov, '[data-sv-results]');
    var shutter = qs(ov, '[data-sv-capture]');
    if (shutter) { shutter.classList.add('svShutterFailed'); shutter.classList.remove('svShutterScanning', 'svShutterSuccess', 'svShutterReady'); }
    var detectedBrand = (LAST_DEBUG.detectedBrands || [])[0] || '';
    var detectedPhrase = (LAST_DEBUG.detectedPhrases || [])[0] || '';
    var rawText = LAST_DEBUG.rawText || ocrText || '';
    var bottleFamily = LAST_DEBUG.bottleFamily || {};
    var famInfo = bottleFamily.family ? '<div class="svNewFamInfo">&#x1F9F4; Bottle style: <strong>' + esc(bottleFamily.family) + '</strong></div>' : '';
    results.innerHTML =
      '<div class="svRCard svNewCard">' +
        '<div class="svNewIcon">&#x2728;</div>' +
        '<div class="svNewBadge">Possible New Fragrance</div>' +
        '<div class="svNewTitle">We could not identify this fragrance with enough confidence.</div>' +
        '<div class="svNewText">The scanner captured text, but the fragrance is not yet in our database. Help the community by submitting it, or try another search.</div>' +
        (detectedBrand || detectedPhrase ? '<div class="svNoMatchDetected">' +
          (detectedBrand ? '<div class="svNoMatchRow"><span class="svNoMatchLabel">Brand:</span><span class="svNoMatchVal">' + esc(detectedBrand) + '</span></div>' : '') +
          (detectedPhrase ? '<div class="svNoMatchRow"><span class="svNoMatchLabel">Fragrance:</span><span class="svNoMatchVal">' + esc(detectedPhrase) + '</span></div>' : '') +
          (rawText ? '<div class="svNoMatchRow"><span class="svNoMatchLabel">OCR Text:</span><span class="svNoMatchVal" style="font-size:12px">' + esc(rawText.substring(0, 120)) + '</span></div>' : '') +
        '</div>' : '') +
        famInfo +
        '<div class="svNewActions">' +
          '<button class="svRAction svRActionSecondary" data-sv-scan-retry>&#x21BB; Search Again</button>' +
          '<button class="svRAction svRActionPrimary" data-sv-scan-missing>&#x1F4E4; Submit To Scent Viking Database</button>' +
          '<button class="svRAction svRActionSecondary" data-sv-scan-manual>&#x1F50E; Manual Search</button>' +
          '<button class="svRAction svRActionGhost" data-sv-scan-add-manual>&#x2795; Add Manually</button>' +
        '</div>' +
      '</div>';
    results.style.display = 'flex';
    qs(results, '[data-sv-scan-retry]').addEventListener('click', retake);
    qs(results, '[data-sv-scan-missing]').addEventListener('click', function(){ submitMissing(); });
    qs(results, '[data-sv-scan-manual]').addEventListener('click', function(){
      closeScan();
      setTimeout(function(){
        try { if (typeof sv309OpenFindLite === 'function') sv309OpenFindLite(); } catch(e) {}
      }, 300);
    });
    qs(results, '[data-sv-scan-add-manual]').addEventListener('click', function(){
      closeScan();
      setTimeout(function(){
        try {
          if (typeof svNavigateToAdd === 'function') svNavigateToAdd(detectedBrand || detectedPhrase || '');
          else if (typeof sv309OpenFindLite === 'function') sv309OpenFindLite(detectedBrand || detectedPhrase || '');
        } catch(e) {}
      }, 300);
    });
  }

  function showNoMatchV2(message, ocrText, report){
    var ov = overlay();
    var progress = qs(ov, '[data-sv-progress]');
    var cr = qs(ov, '[data-sv-cr]');
    var results = qs(ov, '[data-sv-results]');
    var shutter = qs(ov, '[data-sv-capture]');
    if (shutter) { shutter.classList.add('svShutterFailed'); shutter.classList.remove('svShutterScanning', 'svShutterSuccess', 'svShutterReady'); }
    if (progress) { progress.classList.remove('svProgressShow'); setTimeout(function(){ progress.style.display = 'none'; }, 300); }

    try {
      var unknownHistory = JSON.parse(localStorage.getItem('sv_unknown_scans') || '[]');
      unknownHistory.unshift({ rawText: LAST_DEBUG.rawText.substring(0,200), normalized: LAST_DEBUG.normalizedText.substring(0,100), ts: Date.now() });
      if (unknownHistory.length > 20) unknownHistory = unknownHistory.slice(0, 20);
      localStorage.setItem('sv_unknown_scans', JSON.stringify(unknownHistory));
    } catch(e) {}

    // Save to learning engine for future improvement
    try {
      if (window.svScannerLearning && LAST_DEBUG.rawText) {
        window.svScannerLearning.recordIncorrect(
          { ocrText: LAST_DEBUG.rawText, normalizedOcr: LAST_DEBUG.normalizedText },
          null
        );
      }
    } catch(e) {}

    // Detected data from pipeline
    var detectedBrand = (LAST_DEBUG.detectedBrands || [])[0] || '';
    var detectedPhrase = (LAST_DEBUG.detectedPhrases || [])[0] || '';
    var normalizedText = LAST_DEBUG.normalizedText || '';
    var rawText = LAST_DEBUG.rawText || ocrText || '';

    // Specific failure reasons
    var reasons = LAST_DEBUG.failureReasons || [];
    var reasonText = reasons.length > 0 ? reasons.join('. ') : '';

    // Determine message based on what was detected
    var displayTitle = message || 'Fragrance Not Found';
    var displayText = '';
    var hasBrandFound = LAST_DEBUG.failureReasons && LAST_DEBUG.failureReasons.some(function(r){ return r.indexOf('Brand found') >= 0; });

    if (hasBrandFound) {
      displayTitle = 'Brand found, but not in our database';
      if (detectedBrand) {
        displayText = detectedBrand + ' was detected, but this specific fragrance is not yet in our database. You can submit it to help the community.';
      } else {
        displayText = 'A brand was detected, but the fragrance is not in our database.';
      }
    } else if (detectedBrand && !detectedPhrase) {
      displayTitle = 'Brand detected, fragrance name not confirmed';
      displayText = detectedBrand + ' was detected, but the exact fragrance name could not be read clearly from the label. Try a closer photo of the text.';
    } else if (!detectedBrand && detectedPhrase) {
      displayTitle = 'Fragrance name detected, brand unclear';
      displayText = '"' + detectedPhrase + '" was detected, but the brand could not be confirmed.';
    } else if (!detectedBrand && !detectedPhrase && normalizedText) {
      displayTitle = 'Text detected, but no known fragrance';
      displayText = 'The scanner read text from the label, but it did not match any known fragrance. Try manual search.';
    } else if (reasons.length > 0) {
      displayText = reasonText + '. The scanner checked all available sources but could not find a match.';
    } else {
      displayText = 'The scanner checked all available sources but could not find a confident match.';
    }

    // Check if community submission makes sense
    var hasGoodOcr = detectedBrand && normalizedText && normalizedText.length >= 3;
    var showCommunityAuto = hasGoodOcr || hasBrandFound;

    // Best OCR tokens for manual search prefill
    var bestPrefill = '';
    if (detectedBrand) bestPrefill += detectedBrand + ' ';
    if (detectedPhrase) bestPrefill += detectedPhrase;
    if (!bestPrefill && normalizedText) bestPrefill = normalizedText.substring(0, 60);

    var detectedHtml = '<div class="svNoMatchDetected">';
    if (reasonText && !hasBrandFound) {
      detectedHtml += '<div class="svNoMatchRow svNoMatchReason"><span class="svNoMatchLabel">Reason:</span><span class="svNoMatchVal svNoMatchValReason">' + esc(reasonText) + '</span></div>';
    }
    if (detectedBrand) {
      detectedHtml += '<div class="svNoMatchRow"><span class="svNoMatchLabel">Detected Brand:</span><span class="svNoMatchVal">' + esc(detectedBrand) + '</span></div>';
    }
    if (detectedPhrase) {
      detectedHtml += '<div class="svNoMatchRow"><span class="svNoMatchLabel">Detected Fragrance:</span><span class="svNoMatchVal">' + esc(detectedPhrase) + '</span></div>';
    }
    if (normalizedText) {
      detectedHtml += '<div class="svNoMatchRow"><span class="svNoMatchLabel">OCR Text:</span><span class="svNoMatchVal">' + esc(normalizedText.substring(0, 120)) + '</span></div>';
    }
    detectedHtml += '</div>';

    results.innerHTML =
      '<div class="svRCard">' +
        '<div class="svRBadge svRBadgeNo">' + (hasBrandFound ? 'Brand Found, Fragrance Missing' : 'No Reliable Match Found') + '</div>' +
        '<div class="svNoMatch">' +
          '<div class="svNoMatchIcon">&#x1F50D;</div>' +
          '<div class="svNoMatchTitle">' + esc(displayTitle) + '</div>' +
          '<div class="svNoMatchText">' + esc(displayText) + '</div>' +
          (detectedBrand || detectedPhrase || normalizedText ? detectedHtml : '') +
          '<div class="svRActions">' +
            (showCommunityAuto ? '<button class="svRAction svRActionPrimary" data-sv-scan-missing>&#x1F4E4; Submit Missing Fragrance</button>' : '') +
            '<button class="svRAction svRActionSecondary" data-sv-scan-retry>&#x21BB; Try Again</button>' +
            '<button class="svRAction svRActionSecondary" data-sv-scan-manual>&#x1F50E; Search Manually</button>' +
            '<button class="svRAction svRActionGhost" data-sv-scan-add-manual>&#x2795; Add Manually</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    results.style.display = 'flex';
    qs(results, '[data-sv-scan-retry]').addEventListener('click', retake);
    qs(results, '[data-sv-scan-manual]').addEventListener('click', function(){
      closeScan();
      setTimeout(function(){
        try {
          if (typeof sv309OpenFindLite === 'function') sv309OpenFindLite(bestPrefill.trim());
          else if (typeof window.sv309OpenFind === 'function') window.sv309OpenFind(bestPrefill.trim());
        } catch(e) {}
      }, 300);
    });
    qs(results, '[data-sv-scan-missing]').addEventListener('click', function(){ submitMissing(); });
    qs(results, '[data-sv-scan-add-manual]').addEventListener('click', function(){
      closeScan();
      setTimeout(function(){
        try {
          if (typeof svNavigateToAdd === 'function') svNavigateToAdd(bestPrefill.trim());
          else if (typeof sv309OpenFindLite === 'function') sv309OpenFindLite(bestPrefill.trim());
        } catch(e) {}
      }, 300);
    });
  }

  function searchExternalSources(ocrText, cleaned, detectedBrands, detectedPhrases, callback){
    if (!window.svScannerSourceManager || !window.svScannerCache) {
      if (callback) callback([]);
      return;
    }
    LOG(9, 'Source Manager lookup started', { ocrPrefix: cleaned.substring(0,40) });
    window.svScannerSourceManager.searchAndCache({ ocrText: ocrText, cleaned: cleaned, detectedBrands: detectedBrands || [], detectedPhrases: detectedPhrases || [] }).then(function(smResult){
      markSourceDone('ilmvatn.net');
      markSourceDone('Wikidata');
      markSourceDone('OBF');
      if (smResult.results && smResult.results.length > 0) {
        var externalResults = smResult.results.map(function(r){
          return {
            perfume: { name: r.name, brand: r.brand, notes: r.notes || [], gender: r.gender || 'Unisex', strength: r.strength || 7, shortName: r.shortName || '', concentration: r.concentration || '', image: r.image || '' },
            confidence: r.confidence || 60,
            score: r.score || 60,
            sources: [r.source || 'External'],
            reasons: [{ d: 'Found via ' + (r.source || 'External Source'), s: r.confidence || 60 }]
          };
        });
        LOG(9, 'Source Manager result', { count: externalResults.length, best: externalResults[0] ? externalResults[0].perfume.name : 'none' });
        if (callback) callback(externalResults);
      } else {
        if (callback) callback([]);
      }
    }).catch(function(err){
      LOG(9, 'Source Manager error', { error: err.message });
      if (callback) callback([]);
    });
  }

  function showConfirmation(perfume, confidence, reasons, top3){
    var sources = (top3 && top3[0] && top3[0].sources) || [];
    showConfirmationV2(perfume, confidence, reasons, top3, sources, LAST_DEBUG.recognitionReport);
  }

  function showConfirmationV2(perfume, confidence, reasons, top3, sources, report){
    svAnalyticsLog('scanner', 'result_found', (perfume ? perfume.name : 'unknown') + '|' + confidence + '%');
    var ov = overlay();
    var results = qs(ov, '[data-sv-results]');

    var name = perfume.name || perfume.shortName || 'Unknown';
    var brand = perfume.brand || 'Other';
    var notes = Array.isArray(perfume.notes) ? perfume.notes : [];
    var concentration = perfume.concentration || '';
    var alreadyOwned = isInCollection(perfume.name);

    updateConfidenceRing(confidence);

    var notesHtml = notes.length > 0 ? '<div class="svRNotes">' + notes.slice(0, 6).map(function(n){ return '<span class="svRNote">' + esc(n) + '</span>'; }).join('') + '</div>' : '';

    // V2 confidence badge
    var badgeClass = 'svRBadge';
    var badgeText = 'Match Found';
    if (confidence >= 95) { badgeClass += ' svRBadgeCertain'; badgeText = 'Almost Certain'; }
    else if (confidence >= 85) { badgeClass += ' svRBadgeHigh'; badgeText = 'High Confidence'; }
    else { badgeClass += ' svRBadgeMed'; badgeText = 'Medium Confidence'; }

    // Source transparency badges
    var allSources = sources || [];
    var sourceLabels = ['Local DB', 'My Collection', 'Cache', 'ilmvatn.net', 'Official Brand', 'Wikidata', 'Community'];
    var sourceBadges = '<div class="svRSourceList">' +
      sourceLabels.map(function(s){
        var matched = allSources.indexOf(s) >= 0;
        return '<span class="svRSourceBadge ' + (matched ? 'svRSourceOk' : 'svRSourceNo') + '">' +
          (matched ? '&#x2713;' : '&#x2014;') + ' ' + esc(s) +
        '</span>';
      }).join('') +
    '</div>';

    // === Search Transparency ===
    var detectedBrand = (LAST_DEBUG.detectedBrands || [])[0] || '';
    var detectedPhrase = (LAST_DEBUG.detectedPhrases || [])[0] || '';
    var detectedText = LAST_DEBUG.rawText || '';
    var searchTransparencyHtml = '<div class="svRTransparency">' +
      '<div class="svRTransparencyTitle">&#x1F50D; Detected</div>' +
      (detectedBrand ? '<div class="svRTransRow"><span class="svRTransLabel">Brand:</span><span class="svRTransVal">' + esc(detectedBrand) + '</span></div>' : '') +
      (detectedPhrase ? '<div class="svRTransRow"><span class="svRTransLabel">Fragrance:</span><span class="svRTransVal">' + esc(detectedPhrase) + '</span></div>' : '') +
      (detectedText ? '<div class="svRTransRow"><span class="svRTransLabel">OCR Text:</span><span class="svRTransVal">' + esc(detectedText.substring(0, 120)) + '</span></div>' : '') +
    '</div>';

    // Matched text and reasoning
    var matchedHtml = '';
    if (reasons && reasons.length > 0) {
      var reasonItems = reasons.slice(0, 5).map(function(r){
        var text = typeof r === 'string' ? r : (r.d || r.detail || r.a || '');
        return '<span class="svRMatchReason">' + esc(text) + '</span>';
      }).join('');
      matchedHtml += '<div class="svRMatchedReasons">' + reasonItems + '</div>';
    }

    // === Recognition Report ===
    var reportHtml = '';
    if (report) {
      reportHtml = '<div class="svRReport">' +
        '<div class="svRReportTitle">&#x1F4CA; Recognition Report</div>' +
        '<div class="svRReportGrid">' +
          '<div class="svRReportItem"><span class="svRReportLabel">Image Quality</span><span class="svRReportVal">' + esc(report.imageQuality) + '</span></div>' +
          '<div class="svRReportItem"><span class="svRReportLabel">OCR Accuracy</span><span class="svRReportVal">' + esc(report.ocrAccuracy) + '</span></div>' +
          '<div class="svRReportItem"><span class="svRReportLabel">Brand Detection</span><span class="svRReportVal">' + esc(report.brandDetection) + '</span></div>' +
          '<div class="svRReportItem"><span class="svRReportLabel">Bottle Detection</span><span class="svRReportVal">' + esc(report.bottleDetection) + '</span></div>' +
          '<div class="svRReportItem"><span class="svRReportLabel">Visual Match</span><span class="svRReportVal">' + esc(report.visualMatch) + '</span></div>' +
          '<div class="svRReportItem"><span class="svRReportLabel">Database Match</span><span class="svRReportVal">' + esc(report.databaseMatch) + '</span></div>' +
          '<div class="svRReportItem"><span class="svRReportLabel">Community</span><span class="svRReportVal">' + esc(report.communityMatch) + '</span></div>' +
          '<div class="svRReportItem"><span class="svRReportLabel">Official</span><span class="svRReportVal">' + esc(report.officialMatch) + '</span></div>' +
          '<div class="svRReportItem svRReportFinal"><span class="svRReportLabel">Final Confidence</span><span class="svRReportVal">' + report.finalConfidence + '%</span></div>' +
        '</div>' +
        (report.reason ? '<div class="svRReportReason">Reason: ' + esc(report.reason) + '</div>' : '') +
        (report.pipelineTime ? '<div class="svRReportTime">Pipeline: ' + report.pipelineTime + 'ms</div>' : '') +
      '</div>';
    }

    var perfImg = perfume.image || '';
    var wishlistBtn = '<button class="svRAction svRActionGhost" data-sv-wishlist="' + esc(encodeURIComponent(perfume.name)) + '">&#x2661; Wishlist</button>';
    var editBtnHtml = '<button class="svRAction svRActionGhost svREditBtn" data-sv-scan-edit>&#x270F; Not correct? Search manually</button>';

    // Save self-learning correction for auto-confirmed matches
    try { saveUserCorrection(LAST_DEBUG.rawText || '', perfume.name || name); } catch(e) {}

    results.innerHTML =
      '<div class="svRCard">' +
        '<div class="' + badgeClass + '">' + badgeText + ' — ' + confidence + '%</div>' +
        '<div class="svRImageWrap">' +
          (perfImg ? '<img class="svRImage" src="' + esc(perfImg) + '" alt="' + esc(name) + '">' : '<div class="svRImagePlaceholder">&#x1F9F4;</div>') +
          '<div>' +
            '<div class="svRName">' + esc(name) + '</div>' +
            '<div class="svRBrand">' + esc(brand) + '</div>' +
            (concentration ? '<div class="svRConcentration">' + esc(concentration) + '</div>' : '') +
            (alreadyOwned ? '<div class="svROwned">&#x2713; Already in your collection</div>' : '') +
          '</div>' +
        '</div>' +
        '<div class="svRConfidence">' +
          '<svg viewBox="0 0 100 100"><circle class="svCRBg" cx="50" cy="50" r="45"/><circle class="svCRFill" cx="50" cy="50" r="45"/></svg>' +
          '<div class="svRConfidenceText"><strong>' + confidence + '% ' + badgeText + '</strong></div>' +
        '</div>' +
        searchTransparencyHtml +
        matchedHtml +
        sourceBadges +
        notesHtml +
        reportHtml +
        '<div class="svRActions">' +
          '<button class="svRAction svRActionPrimary" data-sv-add="' + esc(encodeURIComponent(perfume.name)) + '"' + (alreadyOwned ? ' disabled style="opacity:.4"' : '') + '>' + (alreadyOwned ? 'Already Owned' : 'Add to Collection') + '</button>' +
          '<button class="svRAction svRActionSecondary" data-sv-scan-profile>&#x1F4CB; View Full Profile</button>' +
          '<button class="svRAction svRActionSecondary" data-sv-scan-retry>&#x21BB; Scan Another</button>' +
          wishlistBtn +
          '<button class="svRAction svRActionGhost" data-sv-scan-missing>Not what you\'re looking for?</button>' +
          editBtnHtml +
        '</div>' +
      '</div>';

    results.style.display = 'flex';
    bindActions(results, perfume);
    hideCR();
  }

  function showCandidatesV2(top3, allMatches, mode){
    mode = mode || '';
    svAnalyticsLog('scanner', 'candidates_shown', (top3 ? top3.length : 0) + ' candidates mode=' + mode);
    var ov = overlay();
    var progress = qs(ov, '[data-sv-progress]');
    var cr = qs(ov, '[data-sv-cr]');
    var results = qs(ov, '[data-sv-results]');
    if (progress) { progress.classList.remove('svProgressShow'); setTimeout(function(){ progress.style.display = 'none'; }, 300); }

    var label, helpText, badgeClass;
    if (mode === 'high') {
      // 80-94%: "Is this your fragrance?" — premium presentation
      label = 'Is This Your Fragrance?';
      helpText = 'We found a likely match. Tap to confirm or see more options below.';
      badgeClass = 'svRBadge svRBadgeHigh';
    } else if (mode === 'uncertain') {
      // 60-79%: scanner uncertain
      label = 'Scanner Is Uncertain \u2014 ' + (top3.length > 0 ? top3[0].confidence + '%' : '');
      helpText = 'We could not identify this with high confidence. All sources were searched. Are any of these correct?';
      badgeClass = 'svRBadge svRBadgeMed';
    } else {
      label = 'Multiple Matches';
      helpText = 'Select the correct fragrance';
      badgeClass = 'svRBadge svRBadgeMed';
    }

    var html = '<div class="svRCard">' +
      '<div class="' + badgeClass + '">' + label + '</div>' +
      '<div class="svRName" style="font-size:16px;margin-bottom:14px;color:rgba(255,255,255,.5)">' + helpText + '</div>';

    top3.forEach(function(m, idx){
      var p = m.perfume;
      var safe = esc(encodeURIComponent(p.name));
      var pct = m.confidence || m.score || 0;
      var pctClass = pct >= 80 ? 'svCCardPct' : (pct >= 60 ? 'svCCardPctMid' : 'svCCardPctLow');
      var srcHtml = (m.sources && m.sources.length > 0) ? '<div class="svCCardSrc">' + m.sources.slice(0,2).join(', ') + '</div>' : '';
      var imgHtml = p.image ? '<img class="svCCardImg" src="' + esc(p.image) + '" alt="' + esc(p.name) + '">' : '<div class="svCCardImgPlaceholder">&#x1F9F4;</div>';
      // Larger cards for high confidence mode
      var cardClass = mode === 'high' ? 'svCCard svCCardLarge' : 'svCCard';
      html +=
        '<div class="' + cardClass + '" data-sv-add="' + safe + '" style="animation-delay:' + (idx * 0.06) + 's">' +
          imgHtml +
          '<div class="svCCardInfo">' +
            '<div class="svCCardName' + (mode === 'high' ? ' svCCardNameLarge' : '') + '">' + esc(p.name) + '</div>' +
            '<div class="svCCardBrand' + (mode === 'high' ? ' svCCardBrandLarge' : '') + '">' + esc(p.brand || 'Other') + '</div>' +
            srcHtml +
          '</div>' +
          '<div class="' + pctClass + (mode === 'high' ? ' svCCardPctLarge' : '') + '">' + pct + '%</div>' +
        '</div>';
    });

    // "View Full Profile" button for high confidence mode
    if (mode === 'high' && top3.length > 0) {
      var topName = esc(encodeURIComponent(top3[0].perfume.name));
      html += '<div style="display:flex;gap:8px;margin-top:10px">' +
        '<button class="svRAction svRActionSecondary" style="flex:1" data-sv-scan-profile-full="' + topName + '">&#x1F4CB; View Full Profile</button>' +
      '</div>';
    }

    html +=
        '<div class="svRActions" style="margin-top:16px">' +
          '<button class="svRAction svRActionSecondary" data-sv-scan-retry>&#x21BB; Try Again</button>' +
          '<button class="svRAction svRActionGhost" data-sv-scan-missing>Not here</button>' +
        '</div>' +
      '</div>';

    results.innerHTML = html;
    results.style.display = 'flex';

    qsa(results, '[data-sv-add]').forEach(function(el){
      el.addEventListener('click', function(){
        var name = decodeURIComponent(el.getAttribute('data-sv-add'));
        var p = findInDB(name);
        if (p) saveUserCorrection(LAST_DEBUG.rawText, name);
        doAdd(name);
        saveScanHistory({ name: name, brand: p ? p.brand : '', confidence: 80, source: 'user-selected' });
      });
    });
    // View Full Profile button in high confidence mode
    var profileFullBtn = qs(results, '[data-sv-scan-profile-full]');
    if (profileFullBtn) {
      profileFullBtn.addEventListener('click', function(){
        var n = decodeURIComponent(this.getAttribute('data-sv-scan-profile-full'));
        var p = findInDB(n);
        if (p) showFragranceProfile(p, top3[0].confidence || 80, top3[0].sources || []);
      });
    }
    qs(results, '[data-sv-scan-retry]').addEventListener('click', retake);
    qs(results, '[data-sv-scan-missing]').addEventListener('click', function(){ submitMissing(); });
    hideCR();
  }

  function showNoMatch(message){
    svAnalyticsLog('scanner', 'no_match', (message || '').substring(0, 100));
    var ov = overlay();
    var progress = qs(ov, '[data-sv-progress]');
    var cr = qs(ov, '[data-sv-cr]');
    var results = qs(ov, '[data-sv-results]');
    var shutter = qs(ov, '[data-sv-capture]');
    if (shutter) { shutter.classList.add('svShutterFailed'); shutter.classList.remove('svShutterScanning', 'svShutterSuccess', 'svShutterReady'); }
    if (progress) { progress.classList.remove('svProgressShow'); setTimeout(function(){ progress.style.display = 'none'; }, 300); }

    try {
      var unknownHistory = JSON.parse(localStorage.getItem('sv_unknown_scans') || '[]');
      unknownHistory.unshift({ rawText: LAST_DEBUG.rawText.substring(0,200), normalized: LAST_DEBUG.normalizedText.substring(0,100), ts: Date.now() });
      if (unknownHistory.length > 20) unknownHistory = unknownHistory.slice(0, 20);
      localStorage.setItem('sv_unknown_scans', JSON.stringify(unknownHistory));
    } catch(e) {}

    results.innerHTML =
      '<div class="svRCard">' +
        '<div class="svNoMatch">' +
          '<div class="svNoMatchIcon">&#x1F50D;</div>' +
          '<div class="svRBadge svRBadgeNo">No Match Found</div>' +
          '<div class="svNoMatchTitle">We couldn\'t identify this fragrance</div>' +
          '<div class="svNoMatchText">' + esc(message || 'Try a clearer photo or better lighting.') + '</div>' +
          '<div class="svRActions">' +
            '<button class="svRAction svRActionSecondary" data-sv-scan-manual>&#x1F50E; Search Manually</button>' +
            '<button class="svRAction svRActionSecondary" data-sv-scan-retry>&#x21BB; Scan Again</button>' +
            '<button class="svRAction svRActionGhost" data-sv-scan-missing>&#x1F4E4; Submit to Community</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    results.style.display = 'flex';
    qs(results, '[data-sv-scan-manual]').addEventListener('click', function(){ closeScan(); setTimeout(function(){ svScanManualSearch(); }, 300); });
    qs(results, '[data-sv-scan-retry]').addEventListener('click', retake);
    qs(results, '[data-sv-scan-missing]').addEventListener('click', function(){ submitMissing(); });
    hideCR();
  }

  function bindActions(results, perfume){
    var addBtn = qs(results, '[data-sv-add]');
    if (addBtn && !addBtn.disabled){
      addBtn.addEventListener('click', function(){
        var name = decodeURIComponent(addBtn.getAttribute('data-sv-add'));
        LAST_DEBUG.chosenName = name;
        LAST_DEBUG.chosenBrand = perfume.brand || '';
        LAST_DEBUG.confidence = parseInt(qs(results, '.svRBadge') ? (qs(results, '.svRBadge').textContent.match(/(\d+)/) || [0,0])[1] : '0', 10);
        saveUserCorrection(LAST_DEBUG.rawText, name);
        doAdd(name);
        saveScanHistory({ name: name, brand: perfume.brand || '', confidence: LAST_DEBUG.confidence, source: perfume.source || 'scanner' });
      });
    }
    var wlBtn = qs(results, '[data-sv-wishlist]');
    if (wlBtn){
      wlBtn.addEventListener('click', function(){
        var name = decodeURIComponent(wlBtn.getAttribute('data-sv-wishlist'));
        LAST_DEBUG.chosenName = name;
        LAST_DEBUG.chosenBrand = perfume.brand || '';
        try {
          var wishlist = JSON.parse(localStorage.getItem('sv_wishlist') || '[]');
          if (wishlist.indexOf(name) < 0) { wishlist.push(name); localStorage.setItem('sv_wishlist', JSON.stringify(wishlist)); }
        } catch(e) {}
        wlBtn.textContent = '\u2665 Saved';
        wlBtn.style.color = '#c9a646';
        wlBtn.disabled = true;
      });
    }
    var profileBtn = qs(results, '[data-sv-scan-profile]');
    if (profileBtn){
      profileBtn.addEventListener('click', function(){
        var top3_matches = LAST_DEBUG.topMatches || [];
        var sources = (top3_matches.length > 0 && top3_matches[0].sources) || (LAST_DEBUG.recognitionReport && LAST_DEBUG.recognitionReport.reason ? [LAST_DEBUG.recognitionReport.reason] : []);
        var conf = parseInt(qs(results, '.svRBadge') ? (qs(results, '.svRBadge').textContent.match(/(\d+)/) || [0,0])[1] : '0', 10);
        showFragranceProfile(perfume, conf || 70, sources);
        svAnalyticsLog('scanner', 'view_profile', perfume.name);
      });
    }
    var detailBtn = qs(results, '[data-sv-scan-detail]');
    if (detailBtn){
      detailBtn.addEventListener('click', function(){
        closeScan();
        setTimeout(function(){
          var name = encodeURIComponent(perfume.name || '');
          try {
            if (typeof svOpenPerfumeDetail === 'function') svOpenPerfumeDetail(name);
            else if (typeof svShowFragrance === 'function') svShowFragrance(name);
          } catch(e) {}
        }, 300);
      });
    }
    var retryBtn = qs(results, '[data-sv-scan-retry]');
    if (retryBtn) retryBtn.addEventListener('click', retake);
    var missingBtn = qs(results, '[data-sv-scan-missing]');
    if (missingBtn) missingBtn.addEventListener('click', function(){ submitMissing(); });
    var editBtn = qs(results, '[data-sv-scan-edit]');
    if (editBtn) editBtn.addEventListener('click', function(){
      svAnalyticsLog('scanner', 'edit_result_click', perfume.name);
      closeScan();
      setTimeout(function(){
        try {
          if (typeof sv309OpenFindLite === 'function') sv309OpenFindLite();
          else if (typeof svOpenCollectionFast === 'function') svOpenCollectionFast();
        } catch(e) {}
      }, 300);
    });
  }

  function hideCR(){
    var ov = overlay();
    var cr = qs(ov, '[data-sv-cr]');
    if (cr) { setTimeout(function(){ cr.classList.remove('svCRShow'); }, 1500); }
  }

  function findInDB(name){
    var db = getDB();
    var nn = n(name);
    for (var i = 0; i < db.length; i++){
      if (n(db[i].name) === nn || n(db[i].shortName || '') === nn) return db[i];
    }
    return null;
  }

  function doAdd(name){
    if (!name) return;
    svAnalyticsLog('scanner', 'add_to_collection', name);
    if (isInCollection(name)){
      showAlreadyOwned(name);
      return;
    }
    var added = false;
    if (typeof window.addToCollection === 'function'){
      try { added = window.addToCollection(name); } catch(e) { LAST_DEBUG.lastError = e && e.message ? e.message : String(e); }
    }
    if (!added && typeof window.svAddAdd === 'function'){
      try { added = window.svAddAdd(name); } catch(e) { LAST_DEBUG.lastError = e && e.message ? e.message : String(e); }
    }
    if (!added && typeof window.svMC240Toggle === 'function'){
      try {
        window.svMC240Toggle(name);
        added = true;
      } catch(e) { LAST_DEBUG.lastError = e && e.message ? e.message : String(e); }
    }
    if (!added){
      try {
        var list = JSON.parse(localStorage.getItem('sv_collection_v3') || '[]');
        if (list.indexOf(name) < 0) list.push(name);
        localStorage.setItem('sv_collection_v3', JSON.stringify(list));
        added = true;
      } catch(e) { LAST_DEBUG.lastError = e && e.message ? e.message : String(e); }
    }
    LAST_DEBUG.lastAdded = name;
    if (added){
      var shutter = qs(overlay(), '[data-sv-capture]');
      if (shutter) { shutter.classList.remove('svShutterScanning'); shutter.classList.add('svShutterSuccess'); }
      showAddedSuccess(name);
      try {
        if (typeof window.rebuildAfterCollectionChange === 'function') window.rebuildAfterCollectionChange();
        if (typeof window.notifyCollectionChanged === 'function') window.notifyCollectionChanged({ type: 'scanner-add', name: name });
        if (typeof window.svRenderProfile === 'function') setTimeout(function(){ window.svRenderProfile(); }, 100);
        if (typeof svMC241Render === 'function') svMC241Render(true);
        else if (typeof renderCollection === 'function') renderCollection();
      } catch(e) {}
    } else {
      showAddFailed(name);
    }
  }

  function showAddedSuccess(name){
    var ov = overlay();
    var results = qs(ov, '[data-sv-results]');
    if (!results) return;
    results.innerHTML =
      '<div class="svRCard">' +
        '<div class="svSuccessAnim">' +
          '<div class="svSuccessIcon">&#x2713;</div>' +
          '<div class="svRBadge svRBadgeOk">Added to Collection</div>' +
          '<div class="svRName" style="font-size:22px;text-align:center">' + esc(name) + '</div>' +
          '<div class="svNoMatchText">This fragrance has been added to your collection. Your profile will update automatically.</div>' +
          '<div class="svLFeedback"><div class="svLFeedbackLabel">Was this correct?</div>' +
            '<button class="svRAction svRActionSecondary svLFBtn" data-sv-feedback-yes>&#x2713; Yes</button>' +
            '<button class="svRAction svRActionSecondary svLFBtn" data-sv-feedback-no>&#x2717; No</button>' +
          '</div>' +
          '<div class="svRActions">' +
            '<button class="svRAction svRActionPrimary" data-sv-scan-close>Done</button>' +
            '<button class="svRAction svRActionSecondary" data-sv-scan-retry>&#x21BB; Scan Another</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    results.style.display = 'flex';
    var yesBtn = qs(results, '[data-sv-feedback-yes]');
    var noBtn = qs(results, '[data-sv-feedback-no]');
    if (yesBtn) {
      yesBtn.addEventListener('click', function(){
        saveLearningFeedback(name, true);
        var fb = qs(results, '.svLFeedback');
        if (fb) fb.innerHTML = '<div style="color:#7fcf7f;font-size:13px;font-weight:700;margin:8px 0">Thanks for your feedback!</div>';
      });
    }
    if (noBtn) {
      noBtn.addEventListener('click', function(){
        saveLearningFeedback(name, false);
        var fb = qs(results, '.svLFeedback');
        if (fb) fb.innerHTML = '<div style="color:#c9a646;font-size:13px;font-weight:700;margin:8px 0">Select the correct fragrance</div>';
        closeScan();
        setTimeout(function(){
          try { if (typeof sv309OpenFindLite === 'function') sv309OpenFindLite(); } catch(e) {}
        }, 300);
      });
    }
    qs(results, '[data-sv-scan-close]').addEventListener('click', closeScan);
    qs(results, '[data-sv-scan-retry]').addEventListener('click', retake);
  }

  function saveLearningFeedback(name, correct){
    try {
      var fb = JSON.parse(localStorage.getItem('sv_learning_feedback') || '[]');
      fb.push({ name: name, correct: correct, rawText: LAST_DEBUG.rawText.substring(0,200), normalized: LAST_DEBUG.normalizedText.substring(0,100), confidence: LAST_DEBUG.confidence, ts: Date.now() });
      if (fb.length > 100) fb = fb.slice(-100);
      localStorage.setItem('sv_learning_feedback', JSON.stringify(fb));
      if (correct && window.svScannerLearning) {
        window.svScannerLearning.recordCorrect({ ocrText: LAST_DEBUG.rawText, normalizedOcr: LAST_DEBUG.normalizedText, name: name });
      }
    } catch(e) {}
  }

  function showAlreadyOwned(name){
    var ov = overlay();
    var results = qs(ov, '[data-sv-results]');
    if (!results) return;
    results.innerHTML =
      '<div class="svRCard">' +
        '<div class="svSuccessAnim">' +
          '<div class="svSuccessIcon svOwnedIcon">&#x2713;</div>' +
          '<div class="svRBadge svRBadgeOk">Already in Collection</div>' +
          '<div class="svRName" style="font-size:22px;text-align:center">' + esc(name) + '</div>' +
          '<div class="svNoMatchText">This fragrance is already in your collection.</div>' +
          '<div class="svRActions">' +
            '<button class="svRAction svRActionPrimary" data-sv-scan-close>Done</button>' +
            '<button class="svRAction svRActionSecondary" data-sv-scan-retry>&#x21BB; Scan Another</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    results.style.display = 'flex';
    qs(results, '[data-sv-scan-close]').addEventListener('click', closeScan);
    qs(results, '[data-sv-scan-retry]').addEventListener('click', retake);
  }

  function showAddFailed(name){
    var ov = overlay();
    var results = qs(ov, '[data-sv-results]');
    if (!results) return;
    results.innerHTML =
      '<div class="svRCard">' +
        '<div class="svSuccessAnim">' +
          '<div class="svSuccessIcon svFailedIcon">&#x26A0;</div>' +
          '<div class="svRBadge svRBadgeNo">Could Not Add</div>' +
          '<div class="svNoMatchTitle">There was a problem adding this fragrance.</div>' +
          '<div class="svNoMatchText">Please try again or add it manually from the collection page.</div>' +
          '<div class="svRActions">' +
            '<button class="svRAction svRActionPrimary" data-sv-scan-close>Done</button>' +
            '<button class="svRAction svRActionSecondary" data-sv-scan-retry>&#x21BB; Try Again</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    results.style.display = 'flex';
    qs(results, '[data-sv-scan-close]').addEventListener('click', closeScan);
    qs(results, '[data-sv-scan-retry]').addEventListener('click', retake);
  }

  function submitMissing(){
    svAnalyticsLog('scanner', 'missing_form_open');
    var ov = overlay();
    var results = qs(ov, '[data-sv-results]');
    if (!results) { closeScan(); return; }
    var rawText = (LAST_DEBUG.rawText || '').substring(0, 100);

    results.innerHTML =
      '<div class="svRCard">' +
        '<div class="svRBadge svRBadgeNo">Report Missing Fragrance</div>' +
        '<div class="svNoMatchTitle">Tell us what you scanned</div>' +
        '<div class="svNoMatchText">Help us improve by submitting the fragrance details below.</div>' +
        '<div class="svMissingForm">' +
          '<label class="svMField">' +
            '<span class="svMLabel">Brand *</span>' +
            '<input class="svMInput" data-sv-missing-brand placeholder="e.g. Dior, Chanel, Lattafa" value="' + esc(LAST_DEBUG.detectedBrands && LAST_DEBUG.detectedBrands[0] ? LAST_DEBUG.detectedBrands[0] : '') + '">' +
          '</label>' +
          '<label class="svMField">' +
            '<span class="svMLabel">Fragrance Name *</span>' +
            '<input class="svMInput" data-sv-missing-name placeholder="e.g. Sauvage, Khamrah" value="' + esc(rawText) + '">' +
          '</label>' +
          '<label class="svMField">' +
            '<span class="svMLabel">Concentration (optional)</span>' +
            '<select class="svMInput svMSelect" data-sv-missing-conc>' +
              '<option value="">Select...</option>' +
              '<option value="EDT">Eau de Toilette (EDT)</option>' +
              '<option value="EDP">Eau de Parfum (EDP)</option>' +
              '<option value="EDC">Eau de Cologne (EDC)</option>' +
              '<option value="Parfum">Parfum / Extrait</option>' +
              '<option value="Other">Other</option>' +
            '</select>' +
          '</label>' +
          '<label class="svMField">' +
            '<span class="svMLabel">Year (optional)</span>' +
            '<input class="svMInput" data-sv-missing-year type="number" min="1900" max="2030" placeholder="e.g. 2024">' +
          '</label>' +
          '<label class="svMField">' +
            '<span class="svMLabel">Notes (optional, comma separated)</span>' +
            '<input class="svMInput" data-sv-missing-notes placeholder="e.g. Bergamot, Vanilla, Oud">' +
          '</label>' +
          '<div class="svMField">' +
            '<label class="svMCheckLabel">' +
              '<input type="checkbox" data-sv-missing-img> Include the scanned image with the report' +
            '</label>' +
          '</div>' +
        '</div>' +
        '<div class="svRActions">' +
          '<button class="svRAction svRActionPrimary" data-sv-missing-submit>&#x1F4E4; Submit Report</button>' +
          '<button class="svRAction svRActionSecondary" data-sv-missing-manual>&#x1F50E; Search manually</button>' +
          '<button class="svRAction svRActionGhost" data-sv-missing-back>&#x2190; Back</button>' +
        '</div>' +
      '</div>';

    results.style.display = 'flex';

    qs(results, '[data-sv-missing-submit]').addEventListener('click', function(){
      var brand = qs(results, '[data-sv-missing-brand]').value.trim();
      var name = qs(results, '[data-sv-missing-name]').value.trim();
      if (!brand || !name) { showToast('Please enter both brand and fragrance name.'); return; }
      var conc = qs(results, '[data-sv-missing-conc]').value;
      var year = qs(results, '[data-sv-missing-year]').value;
      var notes = qs(results, '[data-sv-missing-notes]').value;
      var includeImg = qs(results, '[data-sv-missing-img]').checked;
      try {
        var reports = JSON.parse(localStorage.getItem('sv_missing_reports') || '[]');
        reports.unshift({ brand: brand, name: name, concentration: conc, year: year, notes: notes, rawText: LAST_DEBUG.rawText.substring(0,200), includeImg: includeImg, ts: Date.now() });
        if (reports.length > 50) reports = reports.slice(0, 50);
        localStorage.setItem('sv_missing_reports', JSON.stringify(reports));
      } catch(e) {}
      svAnalyticsLog('scanner', 'missing_submitted', brand + '|' + name);
      results.innerHTML =
        '<div class="svRCard">' +
          '<div class="svSuccessAnim">' +
            '<div class="svSuccessIcon">&#x2713;</div>' +
            '<div class="svRBadge svRBadgeOk">Report Submitted</div>' +
            '<div class="svNoMatchTitle">Thank you for your contribution!</div>' +
            '<div class="svNoMatchText">Our team will review this fragrance and add it to the database.</div>' +
            '<div class="svRActions">' +
              '<button class="svRAction svRActionPrimary" data-sv-scan-close>Done</button>' +
              '<button class="svRAction svRActionSecondary" data-sv-scan-retry>&#x21BB; Scan Another</button>' +
            '</div>' +
          '</div>' +
        '</div>';
      results.style.display = 'flex';
      qs(results, '[data-sv-scan-close]').addEventListener('click', closeScan);
      qs(results, '[data-sv-scan-retry]').addEventListener('click', retake);
    });

    qs(results, '[data-sv-missing-manual]').addEventListener('click', function(){
      svAnalyticsLog('scanner', 'missing_to_manual');
      closeScan();
      setTimeout(function(){
        try {
          if (typeof sv309OpenFindLite === 'function') sv309OpenFindLite();
          else if (typeof svOpenCollectionFast === 'function') svOpenCollectionFast();
        } catch(e) {}
      }, 300);
    });

    qs(results, '[data-sv-missing-back]').addEventListener('click', function(){
      retake();
    });
  }

  function retake(){
    svAnalyticsLog('scanner', 'retake');
    CAPTURED = null;
    var ov = overlay();
    var progress = qs(ov, '[data-sv-progress]');
    var results = qs(ov, '[data-sv-results]');
    var cr = qs(ov, '[data-sv-cr]');
    if (progress) { progress.classList.remove('svProgressShow'); progress.style.display = 'none'; }
    if (results){ results.style.display = 'none'; results.innerHTML = ''; }
    if (cr) cr.classList.remove('svCRShow');
    stopVideo();
    showScannerHome();
  }

  function stopVideo(){
    if (MEDIA_STREAM){
      try { MEDIA_STREAM.getTracks().forEach(function(t){ t.stop(); }); } catch(e) {}
      MEDIA_STREAM = null;
    }
    var video = document.querySelector('[data-sv-video]');
    if (video && video.srcObject){
      try { video.srcObject.getTracks().forEach(function(t){ t.stop(); }); } catch(e) {}
      video.srcObject = null;
    }
  }

  function closeScan(){
    svAnalyticsLog('scanner', 'close');
    stopVideo();
    PIPELINE_FINISHED = true;
    if (PIPELINE_TIMEOUT) { clearTimeout(PIPELINE_TIMEOUT); PIPELINE_TIMEOUT = null; }
    var el = document.getElementById('svScanOverlay');
    if (el) el.remove();
    CAPTURED = null;
    CAPTURE_MODE = null;
  }

  /* Scanner History */
  function saveScanHistory(entry){
    try {
      var history = JSON.parse(localStorage.getItem('sv_scan_history') || '[]');
      entry.ts = Date.now();
      history.unshift(entry);
      if (history.length > 20) history = history.slice(0, 20);
      localStorage.setItem('sv_scan_history', JSON.stringify(history));
    } catch(e) {}
  }

  function renderScanHistory(){
    var ov = overlay();
    var historyEl = qs(ov, '[data-sv-history]');
    var listEl = qs(ov, '[data-sv-history-list]');
    if (!historyEl || !listEl) return;
    try {
      var history = JSON.parse(localStorage.getItem('sv_scan_history') || '[]');
      if (!history.length) { historyEl.style.display = 'none'; return; }
      historyEl.style.display = 'block';
      var recent = history.slice(0, 6);
      listEl.innerHTML = recent.map(function(h){
        var timeAgo = '';
        var diff = Date.now() - (h.ts || 0);
        if (diff < 60000) timeAgo = 'just now';
        else if (diff < 3600000) timeAgo = Math.floor(diff / 60000) + 'm ago';
        else if (diff < 86400000) timeAgo = Math.floor(diff / 3600000) + 'h ago';
        else timeAgo = Math.floor(diff / 86400000) + 'd ago';
        return '<div class="svHItem" data-sv-history-item=\'' + esc(JSON.stringify(h)) + '\'>' +
          '<div class="svHItemName">' + esc(h.name || 'Unknown') + '</div>' +
          '<div class="svHItemBrand">' + esc(h.brand || '') + '</div>' +
          '<div class="svHItemTime">' + timeAgo + '</div>' +
        '</div>';
      }).join('');
      qsa(listEl, '[data-sv-history-item]').forEach(function(el){
        el.addEventListener('click', function(){
          try {
            var data = JSON.parse(el.getAttribute('data-sv-history-item'));
            if (data.name) {
              var p = findInDB(data.name);
              var perfObj = { name: data.name, brand: data.brand || '', notes: [], gender: '', strength: 7 };
              showConfirmation(perfObj, data.confidence || 90, [{ d: 'History: ' + (data.source || 'previous scan') }], [{ perfume: perfObj, confidence: data.confidence || 90 }]);
            }
          } catch(e) {}
        });
      });
    } catch(e) {}
  }

  /* Image Quality Check */
  function checkImageQualityV2(imageData, callback){
    var results = {
      focus: true, lighting: true, position: true, reflection: false, blur: false,
      labelVisibility: true, bottleVisibility: true, bottleSize: true, cameraAngle: true,
      score: 100, qualityLabel: 'Excellent'
    };
    try {
      var img = new Image();
      img.onload = function(){
        var canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        var ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        var imageData2 = ctx.getImageData(0, 0, img.width, img.height);
        var data = imageData2.data;
        var w = img.width, h = img.height;

        var totalLuma = 0, darkPixels = 0, brightPixels = 0;
        for (var i = 0; i < data.length; i += 4) {
          var luma = 0.299 * data[i] + 0.587 * data[i+1] + 0.114 * data[i+2];
          totalLuma += luma;
          if (luma < 30) darkPixels++;
          if (luma > 220) brightPixels++;
        }
        var avgLuma = totalLuma / (data.length / 4);
        var darkRatio = darkPixels / (data.length / 4);
        var brightRatio = brightPixels / (data.length / 4);

        results.lighting = avgLuma > 40 && avgLuma < 200;
        results.reflection = brightRatio > 0.3;

        var cropX = Math.floor(w * 0.25), cropY = Math.floor(h * 0.25);
        var cropW = Math.floor(w * 0.5), cropH = Math.floor(h * 0.5);
        var centerData = ctx.getImageData(cropX, cropY, cropW, cropH);
        var cData = centerData.data;
        var laplacianSum = 0, lapCount = 0;
        for (var y = 1; y < cropH - 1; y++) {
          for (var x = 1; x < cropW - 1; x++) {
            var idx = (y * cropW + x) * 4;
            var top = ((y-1) * cropW + x) * 4;
            var bottom = ((y+1) * cropW + x) * 4;
            var left = (y * cropW + (x-1)) * 4;
            var right = (y * cropW + (x+1)) * 4;
            laplacianSum += Math.abs(-cData[top] - cData[left] + 4*cData[idx] - cData[right] - cData[bottom]);
            lapCount++;
          }
        }
        var sharpness = laplacianSum / lapCount;
        results.focus = sharpness > 8;
        results.blur = sharpness < 5;

        var centerRatio = darkPixels / (brightPixels || 1);
        results.position = centerRatio > 0.1 && centerRatio < 10;

        // Bottle visibility — check center region contrast variance
        var centerLumas = [];
        for (var cy = 0; cy < cropH; cy+=4) {
          for (var cx = 0; cx < cropW; cx+=4) {
            var ci = (cy * cropW + cx) * 4;
            centerLumas.push(0.299 * cData[ci] + 0.587 * cData[ci+1] + 0.114 * cData[ci+2]);
          }
        }
        var lumaMean = centerLumas.reduce(function(s,v){return s+v;},0) / centerLumas.length;
        var lumaVar = centerLumas.reduce(function(s,v){return s+(v-lumaMean)*(v-lumaMean);},0) / centerLumas.length;
        var lumaStd = Math.sqrt(lumaVar);
        results.labelVisibility = lumaStd > 25;
        results.bottleVisibility = lumaStd > 15;

        // Bottle size in frame — aspect ratio analysis
        results.bottleSize = w > 100 && h > 100 && (w/h > 0.3 && w/h < 2.0);

        // Camera angle — check edge density symmetry
        var edgeData = ctx.getImageData(0, 0, w, h);
        var eD = edgeData.data;
        var edgePixels = 0, totalEdge = 0;
        for (var ey = 1; ey < h - 1; ey+=2) {
          for (var ex = 1; ex < w - 1; ex+=2) {
            var ei = (ey * w + ex) * 4;
            var eL = Math.abs(0.299*eD[ei-4]+0.587*eD[ei-3]+0.114*eD[ei-2] - (0.299*eD[ei+4]+0.587*eD[ei+3]+0.114*eD[ei+2]));
            if (eL > 30) edgePixels++;
            totalEdge++;
          }
        }
        var edgeRatio = edgePixels / (totalEdge || 1);
        results.cameraAngle = edgeRatio > 0.02 && edgeRatio < 0.5;

        // Composite quality score (0-100)
        var qScore = 100;
        if (!results.focus) qScore -= 20;
        if (!results.lighting) qScore -= 15;
        if (results.reflection) qScore -= 15;
        if (results.blur) qScore -= 15;
        if (!results.position) qScore -= 10;
        if (!results.labelVisibility) qScore -= 10;
        if (!results.bottleVisibility) qScore -= 10;
        if (!results.bottleSize) qScore -= 5;
        if (!results.cameraAngle) qScore -= 5;
        if (qScore < 0) qScore = 0;
        results.score = qScore;

        if (qScore >= 85) results.qualityLabel = 'Excellent';
        else if (qScore >= 65) results.qualityLabel = 'Good';
        else if (qScore >= 40) results.qualityLabel = 'Fair';
        else results.qualityLabel = 'Poor';

        callback(results);
      };
      img.onerror = function(){ callback({ focus:true, lighting:true, position:true, reflection:false, blur:false, labelVisibility:true, bottleVisibility:true, bottleSize:true, cameraAngle:true, score:50, qualityLabel:'Fair' }); };
      img.src = imageData;
    } catch(e) { callback({ focus:true, lighting:true, position:true, reflection:false, blur:false, labelVisibility:true, bottleVisibility:true, bottleSize:true, cameraAngle:true, score:50, qualityLabel:'Fair' }); }
  }

  function detectObject(imageData, callback){
    try {
      var img = new Image();
      img.onload = function(){
        var canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        var ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        var w = img.width, h = img.height;
        var aspectRatio = w / h;
        var data = ctx.getImageData(0, 0, w, h).data;

        // Analyze color diversity and texture
        var colorBuckets = {}, totalPx = 0;
        for (var i = 0; i < data.length; i += 8) {
          var r = Math.round(data[i] / 32) * 32;
          var g = Math.round(data[i+1] / 32) * 32;
          var b = Math.round(data[i+2] / 32) * 32;
          var key = r+','+g+','+b;
          colorBuckets[key] = (colorBuckets[key] || 0) + 1;
          totalPx++;
        }
        var uniqueColors = Object.keys(colorBuckets).length;
        var colorDiversity = uniqueColors / (totalPx || 1);

        // Edge density
        var edgePixels = 0, edgeTotal = 0;
        for (var ey = 2; ey < h - 2; ey += 3) {
          for (var ex = 2; ex < w - 2; ex += 3) {
            var ei = (ey * w + ex) * 4;
            var gx = Math.abs(data[ei+4] - data[ei-4]) + Math.abs(data[ei+5] - data[ei-3]) + Math.abs(data[ei+6] - data[ei-2]);
            var gy = Math.abs(data[ei+w*4] - data[ei-w*4]) + Math.abs(data[ei+w*4+1] - data[ei-w*4+1]) + Math.abs(data[ei+w*4+2] - data[ei-w*4+2]);
            if (gx + gy > 80) edgePixels++;
            edgeTotal++;
          }
        }
        var edgeDensity = edgePixels / (edgeTotal || 1);

        // Check for text-like regions (high contrast small areas)
        var textRegions = 0;
        for (var ty = 10; ty < h - 10; ty += 10) {
          for (var tx = 10; tx < w - 10; tx += 10) {
            var ti = (ty * w + tx) * 4;
            var tl = 0.299*data[ti] + 0.587*data[ti+1] + 0.114*data[ti+2];
            var maxDelta = 0;
            for (var dy = -8; dy <= 8; dy += 4) {
              for (var dx = -8; dx <= 8; dx += 4) {
                if (dy === 0 && dx === 0) continue;
                var ni = ((ty+dy) * w + (tx+dx)) * 4;
                var nl = 0.299*data[ni] + 0.587*data[ni+1] + 0.114*data[ni+2];
                var delta = Math.abs(tl - nl);
                if (delta > maxDelta) maxDelta = delta;
              }
            }
            if (maxDelta > 50) textRegions++;
          }
        }
        var textRatio = textRegions / (((h-20)/10) * ((w-20)/10) || 1);

        // ADVISORY SCORING: Multi-dimensional bottle likelihood (never gatekeeps)
        var bottleShapeScore = 0;
        var bottleTextScore = 0;
        var bottleEdgeScore = 0;
        var bottleColorScore = 0;
        var bottleSilhouetteScore = 0;
        var reasons = [];

        // 1) Shape: perfume bottles are typically taller than wide (aspect 0.3-0.8)
        if (aspectRatio > 0.3 && aspectRatio < 0.8) {
          bottleShapeScore = 25;
          reasons.push('Tall/narrow proportions');
        } else if (aspectRatio >= 0.8 && aspectRatio <= 1.2) {
          bottleShapeScore = 15;
          reasons.push('Square-ish proportions');
        } else {
          bottleShapeScore = 5;
          reasons.push('Wide proportions');
        }

        // 2) Text regions: labels usually have text
        if (textRatio > 0.12) {
          bottleTextScore = 30;
          reasons.push('Strong text regions');
        } else if (textRatio > 0.06) {
          bottleTextScore = 20;
          reasons.push('Moderate text regions');
        } else if (textRatio > 0.02) {
          bottleTextScore = 10;
          reasons.push('Faint text regions');
        }

        // 3) Edge structure: bottles have defined but not cluttered edges
        if (edgeDensity > 0.08 && edgeDensity < 0.30) {
          bottleEdgeScore = 20;
          reasons.push('Good edge structure');
        } else if (edgeDensity > 0.04 && edgeDensity <= 0.08) {
          bottleEdgeScore = 12;
          reasons.push('Moderate edges');
        } else if (edgeDensity >= 0.30) {
          bottleEdgeScore = 5;
          reasons.push('Cluttered edges');
        }

        // 4) Color: labels have moderate color variation
        if (colorDiversity > 0.02) {
          bottleColorScore = 15;
          reasons.push('Rich color variation');
        } else if (colorDiversity > 0.008) {
          bottleColorScore = 10;
          reasons.push('Some color variation');
        }

        // 5) Silhouette clue: check top 20% of image for cap-like patterns
        var capLikeRegions = 0;
        for (var sy = 0; sy < Math.max(1, Math.floor(h * 0.2)); sy += 4) {
          for (var sx = 0; sx < w; sx += 4) {
            var si = (sy * w + sx) * 4;
            var sl = 0.299*data[si] + 0.587*data[si+1] + 0.114*data[si+2];
            if (sl < 60 || sl > 200) capLikeRegions++;
          }
        }
        var capRegionRatio = capLikeRegions / (Math.max(1, Math.floor(h * 0.2) * w / 16));
        if (capRegionRatio > 0.35) {
          bottleSilhouetteScore = 10;
          reasons.push('Cap-like top region');
        } else if (capRegionRatio > 0.15) {
          bottleSilhouetteScore = 5;
          reasons.push('Some top structure');
        }

        var bottleConfidence = bottleShapeScore + bottleTextScore + bottleEdgeScore + bottleColorScore + bottleSilhouetteScore;
        if (bottleConfidence > 99) bottleConfidence = 99;

        callback({
          classification: bottleConfidence >= 60 ? 'likely_bottle' : 'uncertain',
          confidence: bottleConfidence,
          reasons: reasons,
          bottleConfidence: bottleConfidence,
          shapeScore: bottleShapeScore,
          textScore: bottleTextScore,
          edgeScore: bottleEdgeScore,
          colorScore: bottleColorScore,
          silhouetteScore: bottleSilhouetteScore,
          aspectRatio: aspectRatio,
          edgeDensity: edgeDensity,
          textRatio: textRatio,
          colorDiversity: colorDiversity,
          capRegionRatio: capRegionRatio
        });
      };
      img.onerror = function(){ callback({ classification:'uncertain', confidence:10, reasons:['Could not load image'], bottleConfidence:10, shapeScore:0, textScore:0, edgeScore:0, colorScore:0, silhouetteScore:0, aspectRatio:1, edgeDensity:0, textRatio:0, colorDiversity:0, capRegionRatio:0 }); };
      img.src = imageData;
    } catch(e) { callback({ classification:'uncertain', confidence:10, reasons:['Error processing image'], bottleConfidence:10, shapeScore:0, textScore:0, edgeScore:0, colorScore:0, silhouetteScore:0, aspectRatio:1, edgeDensity:0, textRatio:0, colorDiversity:0, capRegionRatio:0 }); }
  }

  function showQualityScore(qualityResult){
    var ov = overlay();
    var hint = qs(ov, '[data-sv-hint]');
    var qEl = qs(ov, '[data-sv-quality]');
    if (!qEl) return;
    var score = qualityResult.score || 0;
    var label = qualityResult.qualityLabel || 'Fair';
    var labelClass = 'svQLPoor';
    if (label === 'Excellent') labelClass = 'svQLExcellent';
    else if (label === 'Good') labelClass = 'svQLGood';
    else if (label === 'Fair') labelClass = 'svQLFair';
    qEl.innerHTML = '<span class="svQL ' + labelClass + '">Quality: ' + label + ' (' + score + '%)</span>';
    if (score < 40 && hint) {
      hint.textContent = 'Low image quality. Try better lighting and hold steady.';
      hint.style.display = 'block';
    }
  }

  function showQualityCheck(results){
    var ov = overlay();
    var qEl = qs(ov, '[data-sv-quality]');
    var hint = qs(ov, '[data-sv-hint]');
    if (!qEl) return;
    var checks = [
      { key: 'focus', label: 'Focus', ok: results.focus },
      { key: 'lighting', label: 'Lighting', ok: results.lighting },
      { key: 'position', label: 'Position', ok: results.position },
      { key: 'reflection', label: 'Reflection', ok: !results.reflection },
      { key: 'blur', label: 'Sharpness', ok: !results.blur }
    ];
    qEl.innerHTML = checks.map(function(c){
      var cls = c.ok ? 'svQIOk' : 'svQIWarn';
      var icon = c.ok ? '\u2713' : '\u26A0';
      return '<span class="svQI ' + cls + '">' + icon + ' ' + c.label + '</span>';
    }).join('');
    var warnings = [];
    if (!results.focus) warnings.push('Hold device steady');
    if (!results.lighting && results.blur) warnings.push('Increase lighting');
    if (results.reflection) warnings.push('Reduce reflections');
    if (results.blur && results.lighting) warnings.push('Hold device steady');
    if (!results.position) warnings.push('Move closer to the bottle');
    if (warnings.length && hint) {
      hint.textContent = warnings[0];
      hint.style.display = 'block';
    }
  }

  function updateDebugPanel(){
    var ov = overlay();
    var panel = qs(ov, '[data-sv-debug-panel]');
    if (!panel) return;
    panel.style.display = DEBUG_ENABLED ? 'block' : 'none';
    if (!DEBUG_ENABLED) return;
    var d = LAST_DEBUG;
    var sourceStats = '';
    try {
      if (window.svScannerSourceManager) {
        var st = window.svScannerSourceManager.getStats();
        sourceStats = '<div class="svDebugSection">Source Manager</div>' +
          '<div class="svDebugRow"><span class="svDebugLabel">SM Version:</span><span class="svDebugVal">' + esc(st.version) + '</span></div>' +
          '<div class="svDebugRow"><span class="svDebugLabel">Sources:</span><span class="svDebugVal">' + st.sources + ' (' + st.enabled + ' enabled)</span></div>' +
          '<div class="svDebugRow"><span class="svDebugLabel">Cache:</span><span class="svDebugVal">' + st.cache.entries + ' entries, ' + st.cache.totalHits + ' hits</span></div>' +
          '<div class="svDebugRow"><span class="svDebugLabel">Learning:</span><span class="svDebugVal">' + st.learning.aliases + ' aliases, ' + st.learning.patterns + ' patterns, ' + st.learning.corrections + ' corrections</span></div>' +
          '<div class="svDebugRow"><span class="svDebugLabel">Pending:</span><span class="svDebugVal">' + st.pending + ' items</span></div>';
      }
    } catch(e) {}
    var objAdv = d.objectDetectionAdvisory || {};
    var objDet = d.objectDetection || {};
    var ocrTextDisplay = d.rawText || '';
    var brandingDisplay = (d.detectedBrands || []).join(', ') || 'none';
    var phraseDisplay = (d.detectedPhrases || []).join(', ') || 'none';
    var meb = d.multiEvidenceBreakdown || {};
    var report = d.recognitionReport || {};
    var timings = d.stageTimings || [];
    var timingHtml = '';
    if (timings.length > 1) {
      var startTs = timings[0].ts;
      timingHtml = timings.map(function(t, i){
        var elapsed = t.ts - startTs;
        var prevElapsed = i > 0 ? t.ts - timings[i-1].ts : 0;
        return '<div class="svDebugRow"><span class="svDebugLabel">' + esc(t.stage) + ':</span><span class="svDebugVal">+' + elapsed + 'ms (+' + prevElapsed + 'ms)</span></div>';
      }).join('');
    }
    var stageStatusHtml = '';
    if (timings.length > 0) {
      stageStatusHtml = '<div class="svDebugSection">Stage Status</div>' +
        timings.map(function(t, i){
          var isLast = i === timings.length - 1;
          var completed = !isLast || !d.failureReasons || d.failureReasons.length === 0;
          var icon = completed ? '&#10004;' : '&#10008;';
          var cls = completed ? 'svDebugVal' : 'svDebugError';
          return '<div class="svDebugRow"><span class="svDebugLabel">' + esc(t.stage) + ':</span><span class="' + cls + '">' + icon + ' +' + (t.ts - timings[0].ts) + 'ms</span></div>';
        }).join('');
    }
    var reasonsHtml = '';
    if (d.failureReasons && d.failureReasons.length > 0) {
      reasonsHtml = '<div class="svDebugSection">Failure Reasons</div>' +
        d.failureReasons.map(function(r){ return '<div class="svDebugRow"><span class="svDebugLabel">Reason:</span><span class="svDebugVal svDebugError">' + esc(r) + '</span></div>'; }).join('');
    }
    var brandLockInfo = '';
    if (d.brandLock) {
      brandLockInfo = '<div class="svDebugRow"><span class="svDebugLabel">Brand Lock:</span><span class="svDebugVal">' + esc(d.brandLock) + ' (hard filter — only this brand searched)' + (d.brandLockFilteredCount != null ? ' - ' + d.brandLockFilteredCount + ' matched' : '') + '</span></div>';
    }
    var brandInferredInfo = '';
    if (d.brandInferred) {
      brandInferredInfo = '<div class="svDebugRow"><span class="svDebugLabel">Brand Inferred:</span><span class="svDebugVal svDebugHighlight">From phrase "' + esc(d.brandInferred.from) + '" → ' + esc(d.brandInferred.to) + '</span></div>';
    }
    var visualInfo = '';
    if (d.visualBoost) {
      visualInfo = '<div class="svDebugRow"><span class="svDebugLabel">Visual Boost:</span><span class="svDebugVal">OD=' + d.visualBoost.objectDetection + ' IMG=' + d.visualBoost.imageAnalysis + ' TOTAL=' + d.visualBoost.total + '</span></div>';
    }
    if (d.visualBreakdown) {
      var vb = d.visualBreakdown;
      visualInfo += '<div class="svDebugRow"><span class="svDebugLabel">Visual Analysis:</span><span class="svDebugVal">Aspect=' + (vb.aspectRatio||0).toFixed(3) + ' ColorVar=' + Math.round(vb.colorVariance||0) + ' Edge=' + (vb.edgeDensity||0).toFixed(4) + '</span></div>';
    }
    var externalInfo = '';
    if (d.externalResults && d.externalResults.length > 0) {
      externalInfo = '<div class="svDebugRow"><span class="svDebugLabel">External Sources:</span><span class="svDebugVal">' + d.externalResults.length + ' results (top: ' + esc(d.externalResults[0].perfume.name) + ' by ' + esc(d.externalResults[0].perfume.brand) + ')</span></div>';
    }
    var rerankInfo = '';
    if (d.rerankApplied) {
      rerankInfo = '<div class="svDebugRow"><span class="svDebugLabel">Reranked:</span><span class="svDebugVal">Promoted ' + esc(d.rerankApplied.promotedName) + ' (' + esc(d.rerankApplied.promotedBrand) + ', OCR score ' + d.rerankApplied.ocrScore + ')</span></div>';
    }
    var candidatesBreakdown = '';
    if (d.candidates && d.candidates.length > 0) {
      candidatesBreakdown = '<div class="svDebugSection">Candidates (top 5)</div>' +
        d.candidates.slice(0,5).map(function(c){
          return '<div class="svDebugRow"><span class="svDebugLabel">' + esc(c.brand + ' ' + c.name) + ':</span><span class="svDebugVal">score=' + c.score + ' sources=[' + (c.sources||[]).join(',') + ']' + (c.confidence ? ' conf='+c.confidence : '') + '</span></div>';
        }).join('');
    }
    panel.innerHTML =
      '<div class="svDebugTitle">Scanner Debug v' + esc(d.version) + '</div>' +
      '<div class="svDebugSection">Pipeline Timing</div>' + timingHtml +
      stageStatusHtml +
      brandInferredInfo + visualInfo + externalInfo +
      '<div class="svDebugSection">Multi-Evidence Decision</div>' +
      '<div class="svDebugRow"><span class="svDebugLabel">Raw Score:</span><span class="svDebugVal">' + (meb.rawScore != null ? meb.rawScore : 'N/A') + '</span></div>' +
      '<div class="svDebugRow"><span class="svDebugLabel">Brand Boost:</span><span class="svDebugVal">' + esc(meb.brandBoost && meb.brandBoost.reason ? (meb.brandBoost.amount + ' - ' + meb.brandBoost.reason) : 'none') + '</span></div>' +
      '<div class="svDebugRow"><span class="svDebugLabel">Object Detection:</span><span class="svDebugVal">' + esc(meb.objectDetection && meb.objectDetection.reason ? (meb.objectDetection.amount + ' - ' + meb.objectDetection.reason) : 'none') + '</span></div>' +
      '<div class="svDebugRow"><span class="svDebugLabel">Evidence Sources:</span><span class="svDebugVal">' + (meb.evidenceSources || 0) + '</span></div>' +
      '<div class="svDebugRow"><span class="svDebugLabel">Final Confidence:</span><span class="svDebugVal">' + (meb.finalConfidence != null ? meb.finalConfidence + '% ' + (meb.label || '') : (d.confidence != null ? d.confidence + '%' : 'N/A')) + '</span></div>' +
      brandLockInfo + rerankInfo +
      reasonsHtml +
      '<div class="svDebugSection">Safety Caps</div>' +
      '<div class="svDebugRow"><span class="svDebugLabel">DB Match:</span><span class="svDebugVal">' + (meb.hasDbMatch ? 'Yes' : 'No') + '</span></div>' +
      '<div class="svDebugRow"><span class="svDebugLabel">Visual Only:</span><span class="svDebugVal">' + (meb.visualOnly ? 'Yes' : 'No') + '</span></div>' +
      '<div class="svDebugRow"><span class="svDebugLabel">OCR Contradicts:</span><span class="svDebugVal">' + (meb.ocrContradicts ? 'Yes' : 'No') + '</span></div>' +
      '<div class="svDebugRow"><span class="svDebugLabel">Brand Gate Penalty:</span><span class="svDebugVal">' + (meb.brandGatePenalty ? 'Yes' : 'No') + '</span></div>' +
      '<div class="svDebugRow"><span class="svDebugLabel">Brand Only:</span><span class="svDebugVal">' + (meb.brandOnly ? 'Yes' : 'No') + '</span></div>' +
      '<div class="svDebugSection">Object Detection Score (Advisory Only)</div>' +
      '<div class="svDebugRow"><span class="svDebugLabel">Bottle Confidence:</span><span class="svDebugVal">' + (objAdv.bottleConfidence != null ? objAdv.bottleConfidence + '%' : (objDet.bottleConfidence || 0) + '%') + '</span></div>' +
      '<div class="svDebugRow"><span class="svDebugLabel">Shape Score:</span><span class="svDebugVal">' + (objAdv.shapeScore || 0) + '/25</span></div>' +
      '<div class="svDebugRow"><span class="svDebugLabel">Text Score:</span><span class="svDebugVal">' + (objAdv.textScore || 0) + '/30</span></div>' +
      '<div class="svDebugRow"><span class="svDebugLabel">Edge Score:</span><span class="svDebugVal">' + (objAdv.edgeScore || 0) + '/20</span></div>' +
      '<div class="svDebugRow"><span class="svDebugLabel">Color Score:</span><span class="svDebugVal">' + (objAdv.colorScore || 0) + '/15</span></div>' +
      '<div class="svDebugRow"><span class="svDebugLabel">Silhouette Score:</span><span class="svDebugVal">' + (objAdv.silhouetteScore || 0) + '/10</span></div>' +
      '<div class="svDebugRow"><span class="svDebugLabel">Reasons:</span><span class="svDebugVal">' + esc((objDet.reasons || objAdv.reasons || []).slice(0,4).join(', ')) + '</span></div>' +
      '<div class="svDebugRow"><span class="svDebugLabel">Aspect Ratio:</span><span class="svDebugVal">' + (objDet.aspectRatio ? objDet.aspectRatio.toFixed(3) : 'N/A') + '</span></div>' +
      '<div class="svDebugRow"><span class="svDebugLabel">Edge Density:</span><span class="svDebugVal">' + (objDet.edgeDensity ? objDet.edgeDensity.toFixed(4) : 'N/A') + '</span></div>' +
      '<div class="svDebugRow"><span class="svDebugLabel">Text Ratio:</span><span class="svDebugVal">' + (objDet.textRatio ? objDet.textRatio.toFixed(4) : 'N/A') + '</span></div>' +
      '<div class="svDebugRow"><span class="svDebugLabel">Color Diversity:</span><span class="svDebugVal">' + (objDet.colorDiversity ? objDet.colorDiversity.toFixed(4) : 'N/A') + '</span></div>' +
      '<div class="svDebugSection">Google ML Kit OCR</div>' +
      '<div class="svDebugRow"><span class="svDebugLabel">Engine:</span><span class="svDebugVal">' + (d.mlKitUsed ? 'ML Kit (primary)' : (navigator.userAgent.indexOf('Android') >= 0 ? 'ML Kit (fallback)' : 'Tesseract.js (web)')) + '</span></div>' +
      '<div class="svDebugRow"><span class="svDebugLabel">ML Kit Conf:</span><span class="svDebugVal">' + (d.mlKitConfidence ? d.mlKitConfidence + '%' : 'N/A') + '</span></div>' +
      '<div class="svDebugRow"><span class="svDebugLabel">ML Kit Lines:</span><span class="svDebugVal">' + (d.mlKitLines ? d.mlKitLines.length : 'N/A') + '</span></div>' +
      '<div class="svDebugSection">Hybrid AI Confidence Breakdown</div>' +
      '<div class="svDebugRow"><span class="svDebugLabel">OCR Score:</span><span class="svDebugVal">' + (d.hybridResults && d.hybridResults[0] && d.hybridResults[0].breakdown ? d.hybridResults[0].breakdown.ocr + '/100' : 'N/A') + '</span></div>' +
      '<div class="svDebugRow"><span class="svDebugLabel">Logo Score:</span><span class="svDebugVal">' + (d.hybridResults && d.hybridResults[0] && d.hybridResults[0].breakdown ? d.hybridResults[0].breakdown.logo + '/100' : 'N/A') + '</span></div>' +
      '<div class="svDebugRow"><span class="svDebugLabel">Logo Detected:</span><span class="svDebugVal">' + esc((d.logoResult && d.logoResult.logo) || 'none') + '</span></div>' +
      '<div class="svDebugRow"><span class="svDebugLabel">Shape Score:</span><span class="svDebugVal">' + (d.hybridResults && d.hybridResults[0] && d.hybridResults[0].breakdown ? d.hybridResults[0].breakdown.shape + '/100' : 'N/A') + '</span></div>' +
      '<div class="svDebugRow"><span class="svDebugLabel">Visual Score:</span><span class="svDebugVal">' + (d.hybridResults && d.hybridResults[0] && d.hybridResults[0].breakdown ? d.hybridResults[0].breakdown.visual + '/100' : 'N/A') + '</span></div>' +
      '<div class="svDebugRow"><span class="svDebugLabel">Database Score:</span><span class="svDebugVal">' + (d.hybridResults && d.hybridResults[0] && d.hybridResults[0].breakdown ? d.hybridResults[0].breakdown.database + '/100' : 'N/A') + '</span></div>' +
      '<div class="svDebugRow"><span class="svDebugLabel">External Score:</span><span class="svDebugVal">' + (d.hybridResults && d.hybridResults[0] && d.hybridResults[0].breakdown ? d.hybridResults[0].breakdown.external + '/100' : 'N/A') + '</span></div>' +
      '<div class="svDebugRow"><span class="svDebugLabel">Fingerprint Score:</span><span class="svDebugVal">' + (d.hybridResults && d.hybridResults[0] && d.hybridResults[0].breakdown ? d.hybridResults[0].breakdown.fingerprint + '/100' : 'N/A') + '</span></div>' +
      '<div class="svDebugRow"><span class="svDebugLabel">Evidence Count:</span><span class="svDebugVal">' + (d.hybridResults && d.hybridResults[0] ? d.hybridResults[0].evidenceCount : 'N/A') + '</span></div>' +
      '<div class="svDebugRow"><span class="svDebugLabel">Hybrid Confidence:</span><span class="svDebugVal svDebugHighlight">' + (d.hybridResults && d.hybridResults[0] ? d.hybridResults[0].hybridConfidence + '%' : 'N/A') + '</span></div>' +
      '<div class="svDebugRow"><span class="svDebugLabel">Hybrid Reason:</span><span class="svDebugVal">' + esc((d.hybridResults && d.hybridResults[0] ? d.hybridResults[0].reason || '' : '')) + '</span></div>' +
      '<div class="svDebugSection">Pipeline Evidence</div>' +
      '<div class="svDebugRow"><span class="svDebugLabel">OCR Output:</span><span class="svDebugVal svDebugHighlight">' + esc((d.rawText || ocrTextDisplay || '').substring(0, 120)) + '</span></div>' +
      '<div class="svDebugRow"><span class="svDebugLabel">Detected Brand:</span><span class="svDebugVal svDebugHighlight">' + esc(brandingDisplay) + '</span></div>' +
      '<div class="svDebugRow"><span class="svDebugLabel">Detected Fragrance:</span><span class="svDebugVal svDebugHighlight">' + esc(phraseDisplay) + '</span></div>' +
      '<div class="svDebugRow"><span class="svDebugLabel">Database Match:</span><span class="svDebugVal">' + esc(report.databaseMatch || (meb.hasDbMatch ? 'Yes' : 'No')) + '</span></div>' +
      '<div class="svDebugRow"><span class="svDebugLabel">External Match:</span><span class="svDebugVal">' + esc(report.communityMatch || 'N/A') + '</span></div>' +
      '<div class="svDebugRow"><span class="svDebugLabel">Bottle Recognition:</span><span class="svDebugVal">' + ((d.visualBreakdown && d.visualBreakdown.bottleRecognitionScore) ? d.visualBreakdown.bottleRecognitionScore + '%' : (objAdv.bottleConfidence ? objAdv.bottleConfidence + '%' : 'N/A')) + '</span></div>' +
      '<div class="svDebugRow"><span class="svDebugLabel">Learning Boost:</span><span class="svDebugVal">' + ((d.topMatches && d.topMatches[0] && d.topMatches[0].learningBoost) ? '+' + d.topMatches[0].learningBoost : '0') + '</span></div>' +
      '<div class="svDebugRow"><span class="svDebugLabel">Final Decision:</span><span class="svDebugVal svDebugHighlight">' + esc(report.reason || meb.reason || (d.failureReasons && d.failureReasons.length ? d.failureReasons.join('; ') : 'Match found')) + '</span></div>' +
      '<div class="svDebugSection">Recognition</div>' +
      '<div class="svDebugRow"><span class="svDebugLabel">Mode:</span><span class="svDebugVal">' + esc(d.mode) + '</span></div>' +
      '<div class="svDebugRow"><span class="svDebugLabel">Status:</span><span class="svDebugVal">' + esc(d.lastStatus) + '</span></div>' +
      '<div class="svDebugRow"><span class="svDebugLabel">Confidence:</span><span class="svDebugVal">' + d.confidence + '</span></div>' +
      '<div class="svDebugRow"><span class="svDebugLabel">Chosen:</span><span class="svDebugVal">' + esc(d.chosenName) + '</span></div>' +
      '<div class="svDebugRow"><span class="svDebugLabel">Brand:</span><span class="svDebugVal">' + esc((d.detectedBrands || []).join(', ') || 'none') + '</span></div>' +
      '<div class="svDebugRow"><span class="svDebugLabel">Phrases:</span><span class="svDebugVal">' + esc((d.detectedPhrases || []).join(', ') || 'none') + '</span></div>' +
      '<div class="svDebugRow"><span class="svDebugLabel">Expanded Text:</span><div class="svDebugCode">' + esc((d.expandedText || '').substring(0, 200)) + '</div></div>' +
      '<div class="svDebugRow"><span class="svDebugLabel">Raw OCR:</span><div class="svDebugCode">' + esc((d.rawText || '').substring(0, 200)) + '</div></div>' +
      '<div class="svDebugRow"><span class="svDebugLabel">Normalized:</span><div class="svDebugCode">' + esc((d.normalizedText || '').substring(0, 150)) + '</div></div>' +
      '<div class="svDebugRow"><span class="svDebugLabel">Top 3:</span><div class="svDebugCode">' + esc(JSON.stringify((d.topMatches || []).slice(0,3).map(function(m){ return { n: m.name, c: m.confidence }; }))) + '</div></div>' +
      '<div class="svDebugRow"><span class="svDebugLabel">Candidates:</span><span class="svDebugVal">' + (d.candidates || []).length + '</span></div>' +
      '<div class="svDebugRow"><span class="svDebugLabel">OCR Retried:</span><span class="svDebugVal">' + (d.ocrRetried ? 'Yes (' + d.ocrRetryCount + 'x)' : 'No') + '</span></div>' +
      '<div class="svDebugRow"><span class="svDebugLabel">Errors:</span><div class="svDebugError">' + esc(d.lastError || '') + '</div></div>' +
      sourceStats;
  }

  function closeAndGo(){ closeScan(); }

  window.svScanClose = closeScan;

  /* ========== FRAGRANCE PROFILE — Premium Post-Scan Page ========== */

  var FRAGRANCE_PROFILE_CACHE = {};
  function loadFragranceCache(name){
    try {
      var key = 'sv_fp_' + n(name);
      var data = localStorage.getItem(key);
      return data ? JSON.parse(data) : null;
    } catch(e) { return null; }
  }
  function saveFragranceCache(name, data){
    try {
      var key = 'sv_fp_' + n(name);
      data._cachedAt = Date.now();
      localStorage.setItem(key, JSON.stringify(data));
      FRAGRANCE_PROFILE_CACHE[n(name)] = data;
    } catch(e) {}
  }
  function getFragranceFromDB(name, brand){
    var db = getDB();
    for (var i = 0; i < db.length; i++) {
      if (n(db[i].name) === n(name) && n(db[i].brand || '') === n(brand || '')) return db[i];
    }
    for (var j = 0; j < db.length; j++) {
      if (n(db[j].name) === n(name) || n(db[j].shortName || '') === n(name)) return db[j];
    }
    return null;
  }
  function getAccordsFromNotes(notes){
    if (!notes || notes.length === 0) return [{ name:'Fresh', score:50 }];
    var accordPatterns = {
      'Woody': ['wood','sandal','cedar','oud','oak','pine','vetiver','woody'],
      'Amber': ['amber','ambrox','labdanum','vanilla','benzoin','tonka'],
      'Vanilla': ['vanilla','vanillic','creamy','sweet gourmand'],
      'Fresh': ['citrus','bergamot','lemon','lime','grapefruit','orange','aquatic','marine','ozonic','fresh','green'],
      'Leather': ['leather','suede','cuir','smoky','birch','tar'],
      'Citrus': ['citrus','bergamot','lemon','lime','grapefruit','orange','mandarin','neroli','petitgrain'],
      'Green': ['green','grass','leaf','stem','herbal','moss','oakmoss','galbanum','fig leaf'],
      'Tobacco': ['tobacco','hay','dried','smoky','honey'],
      'Oud': ['oud','agar','woody','dark','resinous'],
      'Floral': ['rose','jasmine','lavender','iris','violet','peony','ylang','geranium','lily','frangipani','tuberose','narcissus','heliotrope','magnolia','gardenia','freesia','lilac','cherry blossom','orange blossom','neroli'],
      'Spicy': ['spice','cinnamon','clove','nutmeg','cardamom','pepper','saffron','ginger','coriander','cumin','pink pepper'],
      'Gourmand': ['chocolate','caramel','coffee','honey','praline','sugar','candy','marshmallow','coconut','almond','dessert','sweet','gourmand'],
      'Powdery': ['powder','iris','violet','musk','clean','soapy'],
      'Fruity': ['fruit','apple','peach','berry','raspberry','blackberry','cherry','plum','pineapple','mango','pear','lychee','red fruit','berry','currant','cassis','fig','date']
    };
    var scores = {};
    var allWords = notes.join(' ').toLowerCase();
    for (var accord in accordPatterns) {
      if (!accordPatterns.hasOwnProperty(accord)) continue;
      var matchCount = 0;
      accordPatterns[accord].forEach(function(keyword){
        if (allWords.indexOf(keyword) >= 0) matchCount++;
      });
      if (matchCount > 0) scores[accord] = Math.min(100, matchCount * 25);
    }
    var result = Object.keys(scores).map(function(k){ return { name:k, score:scores[k] }; });
    result.sort(function(a,b){ return b.score - a.score; });
    if (result.length === 0) result = [{ name:'Fresh', score:50 }];
    return result.slice(0, 6);
  }
  function getNotePyramid(notes){
    if (!notes || notes.length === 0) return { top:[], heart:[], base:[] };
    var topKeywords = ['citrus','bergamot','lemon','lime','grapefruit','orange','mandarin','neroli','green notes','aldehydes','ozonic','aquatic','fresh','apple','pear','berry','pineapple','mango','lychee','peach','plum','red fruit','fig','cardamom','cinnamon','saffron','pink pepper','ginger','coriander','clary sage','lavender','mint','basil','tarragon','artemisia','galbanum','bergamot','calabrian','sicilian'];
    var heartKeywords = ['rose','jasmine','iris','violet','ylang','geranium','lily','frangipani','tuberose','narcissus','heliotrope','magnolia','gardenia','freesia','lilac','cherry blossom','orange blossom','honey','cinnamon','clove','nutmeg','pepper','saffron','caramel','chocolate','coffee','praline','coconut','almond','vanilla'];
    var baseKeywords = ['vanilla','amber','musk','wood','sandalwood','cedar','oud','oakmoss','patchouli','vetiver','leather','tobacco','benzoin','labdanum','tonka','myrrh','frankincense','incense','opoponax','styrax','castoreum','civet','ambergris','moss','woody','resin','balsam','suede','cacao','sweet','marshmallow','sugar','powder','cashmeran','white musk','dry woods','guaiac wood'];
    var top=[], heart=[], base=[];
    notes.forEach(function(note){
      var lower = note.toLowerCase();
      var isTop = topKeywords.some(function(k){ return lower.indexOf(k) >= 0; });
      var isHeart = heartKeywords.some(function(k){ return lower.indexOf(k) >= 0; });
      var isBase = baseKeywords.some(function(k){ return lower.indexOf(k) >= 0; });
      if ((isTop && !isHeart && !isBase) || (isTop && !isBase)) top.push(note);
      else if ((isHeart && !isBase) || isHeart) heart.push(note);
      else if (isBase) base.push(note);
      else heart.push(note);
    });
    if (top.length === 0 && notes.length > 0) { top = notes.slice(0, Math.ceil(notes.length/3)); }
    if (heart.length === 0 && notes.length > 1) { heart = notes.slice(Math.ceil(notes.length/3), Math.ceil(notes.length*2/3)); }
    if (base.length === 0 && notes.length > 2) { base = notes.slice(Math.ceil(notes.length*2/3)); }
    return { top:top.slice(0,8), heart:heart.slice(0,8), base:base.slice(0,8) };
  }
  function getWhenToWear(notes, accords, gender){
    var allWords = (notes||[]).concat((accords||[]).map(function(a){ return a.name; })).join(' ').toLowerCase();
    var result = { season:'', temperature:'', time:'', occasions:[] };
    var warmWords = ['woody','amber','vanilla','oud','tobacco','leather','spicy','gourmand','incense','dark','resin','balsam','cinnamon','clove','nutmeg','saffron','patchouli'];
    var coolWords = ['fresh','citrus','aquatic','green','ozonic','marine','bergamot','lemon','lime','grapefruit','mint','herbal','light','clean','soapy','powder'];
    var warmCount = warmWords.filter(function(w){ return allWords.indexOf(w) >= 0; }).length;
    var coolCount = coolWords.filter(function(w){ return allWords.indexOf(w) >= 0; }).length;
    if (warmCount > coolCount) { result.season = 'Fall/Winter'; result.temperature = 'Cold to Mild'; result.time = 'Evening'; }
    else if (coolCount > warmCount) { result.season = 'Spring/Summer'; result.temperature = 'Warm to Hot'; result.time = 'Day'; }
    else { result.season = 'All Seasons'; result.temperature = 'All Temperatures'; result.time = 'All Day'; }
    result.occasions = [];
    if (allWords.indexOf('citrus') >= 0 || allWords.indexOf('fresh') >= 0 || allWords.indexOf('aquatic') >= 0) result.occasions.push('Office');
    if (allWords.indexOf('vanilla') >= 0 || allWords.indexOf('amber') >= 0 || allWords.indexOf('gourmand') >= 0) result.occasions.push('Date Night');
    if (allWords.indexOf('leather') >= 0 || allWords.indexOf('oud') >= 0 || allWords.indexOf('tobacco') >= 0) result.occasions.push('Formal');
    if (coolCount > 0) result.occasions.push('Casual');
    if (allWords.indexOf('spicy') >= 0 || allWords.indexOf('warm') >= 0 || warmCount > 2) result.occasions.push('Party');
    if (allWords.indexOf('oud') >= 0 || allWords.indexOf('incense') >= 0 || allWords.indexOf('resin') >= 0) result.occasions.push('Travel');
    if (allWords.indexOf('fresh') >= 0 || allWords.indexOf('aquatic') >= 0 || allWords.indexOf('citrus') >= 0) result.occasions.push('Gym');
    if (result.occasions.length === 0) result.occasions = ['Casual', 'Office'];
    result.occasions = result.occasions.slice(0, 7);
    return result;
  }
  function getPerformanceRating(notes, strength){
    var allWords = (notes||[]).join(' ').toLowerCase();
    var intensity = strength || 7;
    var longevityBoost = 0;
    if (allWords.indexOf('intense') >= 0 || allWords.indexOf('extreme') >= 0 || allWords.indexOf('elixir') >= 0) longevityBoost = 15;
    if (allWords.indexOf('oud') >= 0) longevityBoost += 10;
    if (allWords.indexOf('eau fraiche') >= 0 || allWords.indexOf('cologne') >= 0) longevityBoost -= 10;
    var longevity = Math.min(100, Math.max(30, intensity * 10 + longevityBoost + (Math.random() * 10 - 5)));
    var projection = Math.min(100, Math.max(20, longevity - 10 + (Math.random() * 10 - 5)));
    var sillage = Math.min(100, Math.max(15, projection - 5 + (Math.random() * 8 - 4)));
    var versatility = 0;
    if (intensity >= 7) versatility = 65 + Math.round(Math.random() * 15);
    else if (intensity >= 5) versatility = 75 + Math.round(Math.random() * 15);
    else versatility = 80 + Math.round(Math.random() * 10);
    var value = 70 + Math.round(Math.random() * 20);
    return {
      longevity: Math.round(longevity),
      projection: Math.round(projection),
      sillage: Math.round(sillage),
      versatility: Math.min(100, versatility),
      value: Math.min(100, value)
    };
  }
  function getFragranceFamily(notes, accords){
    var all = (notes||[]).concat((accords||[]).map(function(a){ return a.name; })).join(' ').toLowerCase();
    if (all.indexOf('citrus') >= 0 && all.indexOf('aromatic') >= 0) return 'Citrus Aromatic';
    if (all.indexOf('citrus') >= 0 && all.indexOf('woody') >= 0) return 'Citrus Woody';
    if (all.indexOf('floral') >= 0 && all.indexOf('aldehydic') >= 0) return 'Floral Aldehydic';
    if (all.indexOf('floral') >= 0 && all.indexOf('musk') >= 0) return 'Floral Musk';
    if (all.indexOf('floral') >= 0 && all.indexOf('woody') >= 0) return 'Floral Woody Musk';
    if (all.indexOf('floral') >= 0) return 'Floral';
    if (all.indexOf('oriental') >= 0 || (all.indexOf('amber') >= 0 && all.indexOf('vanilla') >= 0)) return 'Oriental';
    if (all.indexOf('woody') >= 0 && all.indexOf('spicy') >= 0) return 'Woody Spicy';
    if (all.indexOf('woody') >= 0 && all.indexOf('amber') >= 0) return 'Woody Amber';
    if (all.indexOf('woody') >= 0) return 'Woody';
    if (all.indexOf('leather') >= 0) return 'Leather';
    if (all.indexOf('gourmand') >= 0 || all.indexOf('vanilla') >= 0) return 'Gourmand';
    if (all.indexOf('oud') >= 0) return 'Oud';
    if (all.indexOf('fresh') >= 0 || all.indexOf('aquatic') >= 0) return 'Fresh';
    if (all.indexOf('green') >= 0) return 'Green';
    if (all.indexOf('fougere') >= 0 || (all.indexOf('lavender') >= 0 && all.indexOf('oakmoss') >= 0)) return 'Fougère';
    if (all.indexOf('chypre') >= 0 || (all.indexOf('bergamot') >= 0 && all.indexOf('oakmoss') >= 0)) return 'Chypre';
    return 'Mixed';
  }

  function getAIInsight(perfume, notes, accords, performance, whenToWear, gender){
    var parts = [];
    var name = perfume.shortName || perfume.name || '';
    var brand = perfume.brand || '';
    var accStr = (accords||[]).slice(0,3).map(function(a){ return a.name.toLowerCase(); }).join(', ');
    if (accStr) parts.push('known for its ' + accStr + ' character');
    if (whenToWear && whenToWear.season) parts.push('performs exceptionally well during ' + whenToWear.season.toLowerCase());
    if (performance) {
      if (performance.longevity >= 80) parts.push('is one of the strongest performers');
      else if (performance.longevity >= 60) parts.push('offers solid longevity');
      else parts.push('has moderate longevity');
    }
    if (gender && gender !== 'Unisex') {
      if (gender === 'Men') parts.push('designed for men');
      else if (gender === 'Women') parts.push('designed for women');
    }
    if (parts.length === 0) parts.push('is a well-balanced fragrance');
    var insight = brand + ' ' + name + ' ' + parts.join(', ') + '.';
    return insight.charAt(0).toUpperCase() + insight.slice(1);
  }
  function getSimilarFragrances(perfume, notes, limit){
    limit = limit || 5;
    var db = getDB();
    var results = [];
    var searchNotes = (notes||[]).map(function(n){ return n.toLowerCase(); });
    var brand = (perfume.brand || '').toLowerCase();
    var name = (perfume.name || '').toLowerCase();
    for (var i = 0; i < db.length; i++) {
      var p = db[i];
      var pName = (p.name || '').toLowerCase();
      var pBrand = (p.brand || '').toLowerCase();
      if (pBrand === brand && pName === name) continue;
      var pNotes = (p.notes || []).map(function(n){ return n.toLowerCase(); });
      var matchCount = 0;
      for (var j = 0; j < pNotes.length; j++) {
        if (searchNotes.indexOf(pNotes[j]) >= 0) matchCount++;
      }
      if (matchCount > 0) {
        results.push({ perfume:p, score:matchCount / Math.max(searchNotes.length, 1) });
      }
    }
    results.sort(function(a,b){ return b.score - a.score; });
    return results.slice(0, limit).map(function(r){ return r.perfume; });
  }
  function getFragranceHistory(perfume){
    var info = {};
    var name = n(perfume.name || '');
    var brand = n(perfume.brand || '');
    // Known perfumers by brand
    var knownPerfumers = {
      'chanel': 'Jacques Polge, Olivier Polge',
      'dior': 'François Demachy, Francis Kurkdjian',
      'creed': 'Olivier Creed, Erwin Creed',
      'tom ford': 'Tom Ford, Shyamala Maisondieu',
      'ysl': 'Olivier Cresp, Jacques Cavallier',
      'jean paul gaultier': 'Francis Kurkdjian, Quentin Bisch',
      'maison francis kurkdjian': 'Francis Kurkdjian',
      'nishane': 'Jorge Lee',
      'xerjoff': 'Chris Maurice',
      'roja': 'Roja Dove',
      'lattafa': 'in-house perfumers',
      'armaf': 'in-house perfumers',
      'afnan': 'in-house perfumers',
      'paris corner': 'in-house perfumers',
      'swiss arabian': 'in-house perfumers',
      'maison alhambra': 'in-house perfumers',
      'rasasi': 'in-house perfumers',
      'goldfield & banks': 'François Mercier',
      'goldfield and banks': 'François Mercier',
      'parfums de marly': 'in-house perfumers',
      'pdml': 'in-house perfumers'
    };
    for (var b in knownPerfumers) {
      if (knownPerfumers.hasOwnProperty(b) && brand.indexOf(b) >= 0) {
        info.perfumer = knownPerfumers[b];
        break;
      }
    }
    // Known launch years by fragrance
    var knownYears = {
      'aventus': 2010,
      'bleu de chanel': 2010,
      'sauvage': 2015,
      'sauvage elixir': 2022,
      'baccarat rouge 540': 2015,
      'grand soir': 2016,
      'br540': 2015,
      'club de nuit intense man': 2009,
      'khamrah': 2022,
      'khamrah qahwa': 2023,
      'khamrah waha': 2025,
      'detour noir': 2022,
      '9pm': 2022,
      'asad': 2022,
      'the kingdom': 2023,
      'honor and glory': 2023,
      'tobacco touch': 2023,
      'maahir legacy': 2022,
      'fakhar': 2022,
      'oud for glory': 2022,
      'ana abiyedh': 2021,
      'le male': 1995,
      'le male le parfum': 2020,
      'le male elixir': 2022,
      'ultra male': 2015,
      'le beau': 2019,
      'le beau le parfum': 2021,
      'genius ginger': 2024,
      'ingenious ginger': 2024,
      'goldfield & banks ingenious ginger': 2024,
      'sunshine': 2021,
      'pacific rock': 2020,
      'erba pura': 2019,
      'naxos': 2015,
      'layton': 2016,
      'delina': 2017,
      'pegasus': 2017,
      'carlisle': 2020,
      'percival': 2017,
      'essence de casablanca': 2021,
      'incense 01': 2022,
      'shaghaf': 2018,
      'club de nuit iconic': 2021,
      'supremacy silver': 2021
    };
    for (var fn in knownYears) {
      if (knownYears.hasOwnProperty(fn) && name.indexOf(fn) >= 0) {
        info.year = knownYears[fn];
        break;
      }
    }
    // Country by brand
    var brandCountries = {
      'chanel':'France','dior':'France','creed':'United Kingdom','tom ford':'USA','ysl':'France',
      'jean paul gaultier':'France','maison francis kurkdjian':'France','nishane':'Turkey',
      'xerjoff':'Italy','roja':'France/United Kingdom','lattafa':'United Arab Emirates',
      'armaf':'United Arab Emirates','afnan':'United Arab Emirates','paris corner':'United Arab Emirates',
      'swiss arabian':'Switzerland','maison alhambra':'United Arab Emirates','rasasi':'United Arab Emirates',
      'ajmal':'United Arab Emirates','al haramain':'Saudi Arabia','fragrance world':'United Arab Emirates',
      'burberry':'United Kingdom','versace':'Italy','paco rabanne':'France','hermes':'France',
      'gucci':'Italy','giorgio armani':'Italy','mancera':'France','montale':'France',
      'cartier':'France','bvlgari':'Italy','carolina herrera':'USA','givenchy':'France',
      'hugo boss':'Germany','prada':'Italy','valentino':'Italy','viktor&rolf':'Netherlands',
      'byredo':'Sweden','jo malone':'United Kingdom','diptyque':'France','l\'artisan':'France',
      'frederic malle':'France','amouage':'Oman','pdml':'France','parfums de marly':'France',
      'goldfield & banks':'Australia','goldfield and banks':'Australia'
    };
    for (var bc in brandCountries) {
      if (brandCountries.hasOwnProperty(bc) && brand.indexOf(bc) >= 0) {
        info.country = brandCountries[bc];
        break;
      }
    }
    return info;
  }
  function getCollectionStatus(perfume){
    try {
      var col = JSON.parse(localStorage.getItem('sv_collection') || '[]');
      for (var i = 0; i < col.length; i++) {
        if (n(col[i].name) === n(perfume.name) && n(col[i].brand || '') === n(perfume.brand || '')) {
          return { owned:true, item:col[i] };
        }
      }
    } catch(e) {}
    return { owned:false, item:null };
  }
  function getOwnedFragrances(){
    try { return JSON.parse(localStorage.getItem('sv_collection') || '[]'); } catch(e) { return []; }
  }
  function getBestLayeringPairs(perfume, limit){
    limit = limit || 3;
    var owned = getOwnedFragrances();
    var searchNotes = (perfume.notes||[]).map(function(n){ return n.toLowerCase(); });
    var results = [];
    for (var i = 0; i < owned.length; i++) {
      var o = owned[i];
      if (n(o.name) === n(perfume.name) && n(o.brand||'') === n(perfume.brand||'')) continue;
      var oNotes = (o.notes||[]).map(function(n2){ return n2.toLowerCase(); });
      var complement = 0;
      for (var j = 0; j < searchNotes.length; j++) {
        if (oNotes.indexOf(searchNotes[j]) >= 0) complement += 2;
      }
      if (complement > 0) results.push({ item:o, score:complement });
    }
    results.sort(function(a,b){ return b.score - a.score; });
    return results.slice(0, limit).map(function(r){ return r.item; });
  }

  function showFragranceProfile(perfume, confidence, sources){
    var ov = overlay();
    // Build or reuse profile container
    var container = qs(ov, '[data-sv-profile]');
    if (!container) {
      container = document.createElement('div');
      container.className = 'svProfile';
      container.setAttribute('data-sv-profile', '');
      qs(ov, '.svBody').appendChild(container);
    }

    var cached = loadFragranceCache(perfume.name);
    var dbEntry = getFragranceFromDB(perfume.name, perfume.brand);
    var notes = perfume.notes || (dbEntry && dbEntry.notes) || [];
    var gender = perfume.gender || (dbEntry && dbEntry.gender) || 'Unisex';
    var strength = perfume.strength || (dbEntry && dbEntry.strength) || 7;
    var shopUrl = perfume.shopUrl || (dbEntry && dbEntry.shopUrl) || '';
    var image = perfume.image || (dbEntry && dbEntry.image) || '';
    var concentration = perfume.concentration || dbEntry && dbEntry.concentration || '';

    var accords = cached && cached.accords || getAccordsFromNotes(notes);
    var pyramid = cached && cached.pyramid || getNotePyramid(notes);
    var whenToWear = cached && cached.whenToWear || getWhenToWear(notes, accords, gender);
    var performance = cached && cached.performance || getPerformanceRating(notes, strength);
    var history = cached && cached.history || getFragranceHistory(perfume);
    var insight = cached && cached.insight || getAIInsight(perfume, notes, accords, performance, whenToWear, gender);
    var similar = cached && cached.similar || getSimilarFragrances(perfume, notes);
    var collectionStatus = getCollectionStatus(perfume);
    var layeringPairs = getBestLayeringPairs(perfume);

    var fragranceFamily = getFragranceFamily(notes, accords);

    var profileData = {
      perfume: perfume,
      dbEntry: dbEntry,
      notes: notes,
      accords: accords,
      pyramid: pyramid,
      whenToWear: whenToWear,
      performance: performance,
      history: history,
      insight: insight,
      similar: similar,
      collectionStatus: collectionStatus,
      layeringPairs: layeringPairs,
      confidence: confidence,
      sources: sources || [],
      gender: gender,
      shopUrl: shopUrl,
      image: image,
      concentration: concentration,
      strength: strength,
      fragranceFamily: fragranceFamily
    };

    // Cache for next time
    if (!cached) {
      saveFragranceCache(perfume.name, {
        accords: accords,
        pyramid: pyramid,
        whenToWear: whenToWear,
        performance: performance,
        history: history,
        insight: insight,
        similar: similar
      });
    }

    renderProfilePage(profileData, container);
  }

  function renderProfilePage(data, container){
    var p = data.perfume;
    var name = p.shortName || p.name || 'Unknown';
    var brand = p.brand || '';
    var image = data.image || '';
    var concentration = data.concentration || '';
    var confidence = data.confidence || 0;

    // Collection status
    var col = data.collectionStatus;
    var colHtml = '';
    if (col.owned) {
      var ci = col.item || {};
      colHtml =
        '<div class="svProfSection svProfOwned">' +
          '<div class="svProfSectionTitle">&#x2713; In Your Collection</div>' +
          (ci.rating ? '<div class="svProfRow"><span class="svProfLabel">Your Rating:</span><span class="svProfVal">' + ci.rating + '/5</span></div>' : '') +
          (ci.dateAdded ? '<div class="svProfRow"><span class="svProfLabel">Added:</span><span class="svProfVal">' + ci.dateAdded + '</span></div>' : '') +
          (ci.wears ? '<div class="svProfRow"><span class="svProfLabel">Times Worn:</span><span class="svProfVal">' + ci.wears + '</span></div>' : '') +
          (ci.notes ? '<div class="svProfRow"><span class="svProfLabel">Personal Notes:</span><span class="svProfVal">' + esc(ci.notes) + '</span></div>' : '') +
        '</div>';
    } else {
      colHtml =
        '<div class="svProfSection">' +
          '<div class="svProfSectionTitle">&#x2795; Not in Your Collection</div>' +
          '<button class="svProfAction svProfActionPrimary" data-sv-profile-add="' + esc(encodeURIComponent(p.name)) + '">Add to Collection</button>' +
        '</div>';
    }

    // Layering pairs
    var layerHtml = '';
    if (data.layeringPairs && data.layeringPairs.length > 0) {
      layerHtml = '<div class="svProfSection"><div class="svProfSectionTitle">&#x1F9F6; Best Layering Combinations</div>';
      data.layeringPairs.forEach(function(lp){
        layerHtml += '<div class="svProfLayerItem"><span class="svProfLayerName">' + esc(lp.name || lp.shortName || '') + '</span><span class="svProfLayerBrand">' + esc(lp.brand || '') + '</span></div>';
      });
      layerHtml += '</div>';
    } else {
      layerHtml = '<div class="svProfSection"><div class="svProfSectionTitle">&#x1F9F6; Layering</div><div class="svProfEmpty">Add more fragrances to your collection for layering suggestions.</div></div>';
    }

    // Accords
    var accordHtml = '<div class="svProfSection"><div class="svProfSectionTitle">&#x1F3B5; Main Accords</div>';
    (data.accords || []).forEach(function(a){
      accordHtml += '<div class="svProfAccordRow"><span class="svProfAccordLabel">' + esc(a.name) + '</span><div class="svProfAccordBar"><div class="svProfAccordFill" style="width:' + a.score + '%"></div></div><span class="svProfAccordScore">' + a.score + '%</span></div>';
    });
    accordHtml += '</div>';

    // Note pyramid
    var pyr = data.pyramid || {top:[], heart:[], base:[]};
    function renderNotes(notes, label){
      if (!notes || notes.length === 0) return '';
      return '<div class="svProfNoteGroup"><div class="svProfNoteLabel">' + label + '</div><div class="svProfNoteChips">' +
        notes.map(function(n){ return '<span class="svProfNoteChip">' + esc(n) + '</span>'; }).join('') +
      '</div></div>';
    }
    var noteHtml = '<div class="svProfSection"><div class="svProfSectionTitle">&#x1F33F; Note Pyramid</div>' +
      renderNotes(pyr.top, 'Top Notes') +
      renderNotes(pyr.heart, 'Heart Notes') +
      renderNotes(pyr.base, 'Base Notes') +
    '</div>';

    // When to wear
    var wtw = data.whenToWear || {};
    var occasionIcons = {'Office':'&#x1F3E2;','Date Night':'&#x1F496;','Formal':'&#x1F457;','Casual':'&#x1F455;','Party':'&#x1F389;','Travel':'&#x2708;','Gym':'&#x1F3CB;'};
    var wtwHtml = '<div class="svProfSection"><div class="svProfSectionTitle">&#x1F4C5; When to Wear</div>' +
      '<div class="svProfWWRow"><span class="svProfLabel">Season:</span><span class="svProfVal svProfHighlight">' + esc(wtw.season || 'All Seasons') + '</span></div>' +
      '<div class="svProfWWRow"><span class="svProfLabel">Temperature:</span><span class="svProfVal">' + esc(wtw.temperature || 'All') + '</span></div>' +
      '<div class="svProfWWRow"><span class="svProfLabel">Time:</span><span class="svProfVal">' + esc(wtw.time || 'All Day') + '</span></div>' +
      '<div class="svProfOccasions">' + (wtw.occasions || []).map(function(o){
        return '<span class="svProfOccasion">' + (occasionIcons[o] || '&#x2728;') + ' ' + esc(o) + '</span>';
      }).join('') + '</div></div>';

    // Performance
    var perf = data.performance || {};
    function renderPerfBar(label, score, icon){
      var cls = score >= 70 ? 'svProfPerfHigh' : (score >= 45 ? 'svProfPerfMid' : 'svProfPerfLow');
      return '<div class="svProfPerfRow"><span class="svProfPerfIcon">' + icon + '</span><span class="svProfPerfLabel">' + label + '</span><div class="svProfPerfBar"><div class="svProfPerfFill ' + cls + '" style="width:' + score + '%"></div></div><span class="svProfPerfScore">' + score + '%</span></div>';
    }
    var perfHtml = '<div class="svProfSection"><div class="svProfSectionTitle">&#x26A1; Performance</div>' +
      renderPerfBar('Longevity', perf.longevity || 50, '&#x23F1;') +
      renderPerfBar('Projection', perf.projection || 50, '&#x27A1;') +
      renderPerfBar('Sillage', perf.sillage || 50, '&#x1F300;') +
      renderPerfBar('Versatility', perf.versatility || 50, '&#x1F3AF;') +
      renderPerfBar('Value', perf.value || 50, '&#x1F4B0;') +
    '</div>';

    // AI Insight
    var insightHtml = '<div class="svProfSection svProfInsight"><div class="svProfSectionTitle">&#x2728; AI Fragrance Insight</div><div class="svProfInsightText">' + esc(data.insight || '') + '</div></div>';

    // Similar fragrances
    var simHtml = '';
    if (data.similar && data.similar.length > 0) {
      simHtml = '<div class="svProfSection"><div class="svProfSectionTitle">&#x1F50D; You May Also Like</div>';
      data.similar.forEach(function(s){
        simHtml += '<div class="svProfSimItem"><span class="svProfSimName">' + esc(s.shortName || s.name || '') + '</span><span class="svProfSimBrand">' + esc(s.brand || '') + '</span></div>';
      });
      simHtml += '</div>';
    }

    // Purchase options
    var purchaseHtml = '';
    if (data.shopUrl) {
      purchaseHtml = '<div class="svProfSection"><div class="svProfSectionTitle">&#x1F6D2; Purchase Options</div>' +
        '<a class="svProfAction svProfActionPrimary svProfShopLink" href="' + esc(data.shopUrl) + '" target="_blank" rel="noopener">&#x1F310; View on ilmvatn.net</a>' +
      '</div>';
    }

    // Fragrance history
    var hist = data.history || {};
    var histHtml = '<div class="svProfSection"><div class="svProfSectionTitle">&#x1F4DC; Fragrance History</div>';
    if (hist.year) histHtml += '<div class="svProfRow"><span class="svProfLabel">Launch Year:</span><span class="svProfVal">' + hist.year + '</span></div>';
    else histHtml += '<div class="svProfRow"><span class="svProfLabel">Launch Year:</span><span class="svProfVal" style="color:rgba(255,255,255,.3);font-style:italic">Information not available yet</span></div>';
    if (hist.perfumer) histHtml += '<div class="svProfRow"><span class="svProfLabel">Perfumer:</span><span class="svProfVal">' + esc(hist.perfumer) + '</span></div>';
    else histHtml += '<div class="svProfRow"><span class="svProfLabel">Perfumer:</span><span class="svProfVal" style="color:rgba(255,255,255,.3);font-style:italic">Information not available yet</span></div>';
    if (hist.country) histHtml += '<div class="svProfRow"><span class="svProfLabel">Country:</span><span class="svProfVal">' + esc(hist.country) + '</span></div>';
    else histHtml += '<div class="svProfRow"><span class="svProfLabel">Country:</span><span class="svProfVal" style="color:rgba(255,255,255,.3);font-style:italic">Information not available yet</span></div>';
    histHtml += '</div>';

    // Verified badge
    var verifiedBadge = confidence >= 85 ? '<span class="svProfVerified">&#x2714; Verified</span>' : '<span class="svProfVerified svProfUnverified">&#x2014; Unverified</span>';

    // Fragrance family
    var familyLabel = data.fragranceFamily || '';
    var familyHtml = familyLabel ? '<span class="svProfFamilyLabel">' + esc(familyLabel) + '</span>' : '';

    // History details for header
    var hist = data.history || {};
    var histHeaderItems = [];
    if (hist.year) histHeaderItems.push('<span class="svProfHeaderInfoItem">&#x1F4C5; ' + hist.year + '</span>');
    if (hist.perfumer) histHeaderItems.push('<span class="svProfHeaderInfoItem">&#x1F3A8; ' + esc(hist.perfumer) + '</span>');
    if (hist.country) histHeaderItems.push('<span class="svProfHeaderInfoItem">&#x1F30D; ' + esc(hist.country) + '</span>');
    var histHeaderHtml = histHeaderItems.length > 0 ? '<div class="svProfHeaderInfo">' + histHeaderItems.join('') + '</div>' : '';

    // Header
    var headerHtml =
      '<div class="svProfHeader">' +
        '<div class="svProfHeaderTop">' +
          '<button class="svProfClose" data-sv-profile-close>&#x2715;</button>' +
          '<span class="svProfTitle">Fragrance Profile</span>' +
        '</div>' +
        '<div class="svProfHero">' +
          (image ? '<img class="svProfImage" src="' + esc(image) + '" alt="' + esc(name) + '">' : '<div class="svProfImagePlaceholder">&#x1F9F4;</div>') +
          '<div class="svProfHeroInfo">' +
            '<div class="svProfBrandName">' + esc(brand) + '</div>' +
            '<div class="svProfFragName">' + esc(name) + '</div>' +
            (concentration || familyLabel ? '<div class="svProfConcentration">' + (concentration ? esc(concentration) : '') + (concentration && familyLabel ? ' &middot; ' : '') + familyHtml + '</div>' : '') +
            histHeaderHtml +
            '<div class="svProfMeta">' +
              confidence + '% Confidence ' + verifiedBadge +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    container.innerHTML =
      headerHtml +
      insightHtml +
      accordHtml +
      noteHtml +
      wtwHtml +
      perfHtml +
      colHtml +
      layerHtml +
      simHtml +
      histHtml +
      purchaseHtml +
      '<div class="svProfActions">' +
        '<button class="svProfAction svProfActionSecondary" data-sv-profile-close>Close</button>' +
        '<button class="svProfAction svProfActionPrimary svProfHidden" data-sv-profile-scan>&#x21BB; Scan Another</button>' +
      '</div>';

    container.style.display = 'flex';
    container.style.animation = 'svProfFadeIn 0.3s ease';

    // Bind events
    var closeBtns = container.querySelectorAll('[data-sv-profile-close]');
    closeBtns.forEach(function(btn){ btn.addEventListener('click', function(){ container.style.display = 'none'; }); });
    var scanBtn = container.querySelector('[data-sv-profile-scan]');
    if (scanBtn) scanBtn.addEventListener('click', function(){ container.style.display = 'none'; /* Home shown by default on close */ });
    var addBtn = container.querySelector('[data-sv-profile-add]');
    if (addBtn) {
      addBtn.addEventListener('click', function(){
        var name2 = decodeURIComponent(this.getAttribute('data-sv-profile-add'));
        var db = getDB();
        for (var i = 0; i < db.length; i++) {
          if (n(db[i].name) === n(name2)) {
            saveToCollection(db[i]);
            renderProfilePage(data, container);
            break;
          }
        }
      });
    }

    // Hide scan results
    var results = qs(ov, '[data-sv-results]');
    if (results) results.style.display = 'none';
    var cr = qs(ov, '[data-sv-cr]');
    if (cr) cr.style.display = 'none';
  }

  window.svShowFragranceProfile = showFragranceProfile;

  function showScannerHome(){
    var ov = overlay();
    if (!ov) return;
    ov.style.display = 'flex';
    var home = qs(ov, '[data-sv-home]');
    var viewfinder = qs(ov, '[data-sv-viewfinder]');
    var bottombar = qs(ov, '[data-sv-bottombar]');
    var topbar = qs(ov, '[data-sv-topbar]');
    var progress = qs(ov, '[data-sv-progress]');
    var cr = qs(ov, '[data-sv-cr]');
    var results = qs(ov, '[data-sv-results]');
    var history = qs(ov, '[data-sv-history]');
    if (home) home.style.display = '';
    if (viewfinder) viewfinder.style.display = 'none';
    if (bottombar) bottombar.style.display = 'none';
    if (topbar) topbar.style.display = 'none';
    if (progress) { progress.classList.remove('svProgressShow'); progress.style.display = 'none'; }
    if (cr) cr.classList.remove('svCRShow');
    if (results) { results.style.display = 'none'; results.innerHTML = ''; }
    if (history) history.style.display = 'none';
    stopVideo();
    renderHomeHistory();
  }

  function openScannerCamera(){
    var ov = overlay();
    var home = qs(ov, '[data-sv-home]');
    var viewfinder = qs(ov, '[data-sv-viewfinder]');
    var bottombar = qs(ov, '[data-sv-bottombar]');
    var topbar = qs(ov, '[data-sv-topbar]');
    if (home) home.style.display = 'none';
    if (viewfinder) viewfinder.style.display = '';
    if (bottombar) bottombar.style.display = '';
    if (topbar) topbar.style.display = '';
    openCamera();
  }

  function openScannerGallery(){
    var ov = overlay();
    var home = qs(ov, '[data-sv-home]');
    var viewfinder = qs(ov, '[data-sv-viewfinder]');
    var bottombar = qs(ov, '[data-sv-bottombar]');
    var topbar = qs(ov, '[data-sv-topbar]');
    if (home) home.style.display = 'none';
    if (viewfinder) viewfinder.style.display = '';
    if (bottombar) bottombar.style.display = '';
    if (topbar) topbar.style.display = '';
    openGallery();
  }

  function renderHomeHistory(){
    var ov = overlay();
    var homeHistory = qs(ov, '[data-sv-home-history]');
    var homeList = qs(ov, '[data-sv-home-history-list]');
    if (!homeHistory || !homeList) return;
    try {
      var history = JSON.parse(localStorage.getItem('sv_scan_history') || '[]');
      if (!history.length) { homeHistory.style.display = 'none'; return; }
      homeHistory.style.display = '';
      var recent = history.slice(0, 6);
      homeList.innerHTML = recent.map(function(h){
        var timeAgo = '';
        var diff = Date.now() - (h.ts || 0);
        if (diff < 60000) timeAgo = 'just now';
        else if (diff < 3600000) timeAgo = Math.floor(diff / 60000) + 'm ago';
        else if (diff < 86400000) timeAgo = Math.floor(diff / 3600000) + 'h ago';
        else timeAgo = Math.floor(diff / 86400000) + 'd ago';
        return '<div class="svHomeHistoryItem" data-sv-home-history-item=\'' + esc(JSON.stringify(h)) + '\'>' +
          '<div class="svHomeHistoryItemName">' + esc(h.name || 'Unknown') + '</div>' +
          '<div class="svHomeHistoryItemBrand">' + esc(h.brand || '') + '</div>' +
          '<div class="svHomeHistoryItemTime">' + timeAgo + '</div>' +
        '</div>';
      }).join('');
    } catch(e) {}
  }

  /* Analytics */
  function svAnalyticsLog(category, action, label){
    try {
      var log = JSON.parse(localStorage.getItem('sv_analytics_log') || '[]');
      log.push({ cat: category, act: action, lbl: label || '', ts: Date.now() });
      if (log.length > 200) log = log.slice(-200);
      localStorage.setItem('sv_analytics_log', JSON.stringify(log));
    } catch(e) {}
  }

  window.svScanBottle = function(){
    CAPTURE_MODE = 'live';
    CAPTURED = null;
    PIPELINE_FINISHED = false;
    DEBUG_ENABLED = false;
    DEBUG_TAPS = 0;
    LAST_DEBUG = {
      version: BUILD,
      mode: "live",
      opened: false,
      permission: "not-requested",
      lastStatus: "",
      rawText: "",
      normalizedText: "",
      imagePreprocessed: false,
      ocrVariants: [],
      expandedText: "",
      candidates: [],
      topMatches: [],
      chosenName: "",
      chosenBrand: "",
      confidence: 0,
      lastAdded: "",
      lastError: "",
      permissionsLog: [],
      cameraErrorLog: [],
      selfCheck: [],
      detectedBrands: [],
      detectedPhrases: [],
      scoreBreakdown: [],
      instrumentation: []
    };
    LOG(0, 'Scanner started', { build: BUILD });
    svAnalyticsLog('scanner', 'open');
    showScannerHome();
  };

  window.svDebugScanner = function(){
    console.log('[SV Scanner V3 Debug]', LAST_DEBUG);
    return JSON.parse(JSON.stringify(LAST_DEBUG));
  };

  window.svScanManualSearch = function(){
    closeScan();
    setTimeout(function(){
      try {
        if (typeof sv309OpenFindLite === 'function') sv309OpenFindLite();
        else if (typeof svOpenCollectionFast === 'function') svOpenCollectionFast();
      } catch(e) {}
    }, 300);
  };

  window.svScanCollection = function(){
    closeScan();
    setTimeout(function(){
      var o = overlay();
      var r = qs(o, '[data-sv-results]');
      if (r){
        r.innerHTML = '<div class="svRCard"><div class="svSuccessAnim"><div class="svNoMatchTitle">Batch Scan</div><div class="svNoMatchText">Batch scanning is coming soon. You can scan one bottle at a time.</div><div class="svRActions"><button class="svRAction svRActionPrimary" data-sv-scan-close>Close</button></div></div></div>';
        r.style.display = 'flex';
        var closeBtn = qs(r, '[data-sv-scan-close]');
        if (closeBtn) closeBtn.addEventListener('click', closeScan);
      }
    }, 100);
  };

  try { document.querySelectorAll('.homeBuild').forEach(function(el){ el.textContent = BUILD; }); } catch(e) {}
})();