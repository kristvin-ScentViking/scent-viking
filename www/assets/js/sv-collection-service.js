/* Scent Viking 3.1.309 canonical collection service */
(function(){
  "use strict";

  var VERSION = "3.1.309";
  var CANONICAL_KEY = "sv_collection_v3";
  var COLLECTION_KEYS = [
    "sv_collection_v3",
    "sv_collection",
    "sv_collection_backup",
    "myCollection",
    "svMyCollection",
    "collection",
    "ownedFragrances",
    "svOwnedFragrances"
  ];
  var STALE_KEYS = [
    "sv_owned_persistent_names_v2",
    "scent_viking_owned_names_v2",
    "sv_owned_ui_names_3138",
    "sv_owned_names_3139",
    "sv_owned_persistent_names_3142",
    "sv_owned_persistent_names_3144",
    "sv_owned_persistent_names_3145",
    "sv_owned_persistent_names_3146"
  ];
  var cache = null;
  var lastChange = null;
  var rebuildTimer = 0;
  var migrated = false;
  var debug = false;

  function db(){
    try {
      if (typeof perfumes !== "undefined" && Array.isArray(perfumes)) return perfumes;
    } catch(e) {}
    return Array.isArray(window.perfumes) ? window.perfumes : [];
  }

  function text(value){
    if (value == null) return "";
    if (typeof value === "string") return value;
    return String(value.name || value.fragrance || value.perfume || value.scent || value.title || value.value || value.label || "");
  }

  function normalizeFragranceName(value){
    return text(value)
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[’‘`]/g, "'")
      .replace(/[“”]/g, '"')
      .replace(/&/g, " and ")
      .replace(/\beau\s+de\s+parfum\b/g, "edp")
      .replace(/\beau\s+de\s+toilette\b/g, "edt")
      .replace(/\beau\s+de\s+cologne\b/g, "edc")
      .replace(/\bextrait\s+de\s+parfum\b/g, "extrait")
      .replace(/\bparfum\s+extrait\b/g, "extrait")
      .replace(/\b(\d+)\s*(ml|oz)\b/g, " ")
      .replace(/\b(edp|edt|edc|eau de parfum|eau de toilette|parfum|extrait|intense|absolu)\b/g, function(match){
        return " " + match + " ";
      })
      .replace(/[^a-z0-9]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function compact(value){
    return normalizeFragranceName(value).replace(/\s+/g, "");
  }

  function brandAlias(brand){
    var key = normalizeFragranceName(brand);
    var aliases = {
      "bdk": "bdk parfums",
      "bdk parfum": "bdk parfums",
      "by kilian": "kilian",
      "kilian paris": "kilian",
      "maison alhambra": "maison alhambra",
      "alhambra": "maison alhambra",
      "armaf": "armaf",
      "christian dior": "dior",
      "dior": "dior"
    };
    return aliases[key] || key;
  }

  function bareName(name, brand){
    var out = normalizeFragranceName(name);
    var b = brandAlias(brand);
    if (b && out.indexOf(b + " ") === 0) out = out.slice(b.length + 1);
    out = out
      .replace(/\bby\s+[a-z0-9 ]+$/g, "")
      .replace(/\b(edp|edt|edc|eau de parfum|eau de toilette|parfum|extrait|intense|absolu)\b/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    return out;
  }

  function perfumeIdentity(perfume){
    if (!perfume) return "";
    var brand = brandAlias(perfume.brand || "");
    var name = bareName(perfume.shortName || perfume.name || "", perfume.brand || "");
    var concentration = "";
    var raw = normalizeFragranceName(perfume.name || "");
    if (/\bedp\b/.test(raw)) concentration = "edp";
    else if (/\bedt\b/.test(raw)) concentration = "edt";
    else if (/\bextrait\b/.test(raw)) concentration = "extrait";
    else if (/\bparfum\b/.test(raw)) concentration = "parfum";
    return [brand, name, concentration].filter(Boolean).join("|") || compact((perfume.brand || "") + " " + (perfume.name || ""));
  }

  function findPerfume(value){
    var raw = text(value);
    if (!raw) return null;
    var q = normalizeFragranceName(raw);
    var cq = compact(raw);
    var list = db();
    var exact = list.find(function(p){ return normalizeFragranceName(p.name) === q; });
    if (exact) return exact;
    var shortExact = list.find(function(p){ return normalizeFragranceName(p.shortName || "") === q; });
    if (shortExact) return shortExact;
    var byBrandName = list.find(function(p){
      return normalizeFragranceName((p.brand || "") + " " + (p.shortName || "")) === q ||
        compact((p.brand || "") + " " + (p.shortName || "")) === cq ||
        compact((p.brand || "") + " " + (p.name || "")) === cq;
    });
    if (byBrandName) return byBrandName;
    var loose = list.find(function(p){
      var hay = normalizeFragranceName((p.brand || "") + " " + (p.name || "") + " " + (p.shortName || ""));
      return hay.indexOf(q) >= 0 || q.indexOf(hay) >= 0;
    });
    return loose || null;
  }

  function normalizeFragranceIdentity(value){
    var perfume = typeof value === "object" && value ? value : findPerfume(value);
    if (perfume) return perfumeIdentity(perfume);
    return compact(value);
  }

  function canonicalName(value){
    var perfume = typeof value === "object" && value ? value : findPerfume(value);
    return perfume && perfume.name ? perfume.name : text(value).trim();
  }

  function readArray(key){
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch(e) {
      return [];
    }
  }

  function cleanCollection(list){
    var seen = Object.create(null);
    var clean = [];
    (Array.isArray(list) ? list : []).forEach(function(item){
      var name = canonicalName(item);
      var identity = normalizeFragranceIdentity(item);
      if (!name || !identity || seen[identity]) return;
      seen[identity] = true;
      clean.push(name);
    });
    return clean;
  }

  function writeAllKeys(clean){
    try { localStorage.setItem(CANONICAL_KEY, JSON.stringify(clean)); } catch(e) {}
    COLLECTION_KEYS.forEach(function(key){
      if (key === CANONICAL_KEY) return;
      try { localStorage.setItem(key, JSON.stringify(clean)); } catch(e) {}
    });
    STALE_KEYS.forEach(function(key){
      try { localStorage.removeItem(key); } catch(e) {}
    });
    try {
      if (typeof svCollectionCache !== "undefined") svCollectionCache = clean.slice();
      if (typeof svMC248OwnedList !== "undefined") svMC248OwnedList = clean.slice();
      if (typeof svMC248OwnedSet !== "undefined") svMC248OwnedSet = new Set(clean.map(normalizeFragranceIdentity));
    } catch(e) {}
  }

  function migrateOldCollectionKeys(){
    var rows = [];
    COLLECTION_KEYS.forEach(function(key){ rows = rows.concat(readArray(key)); });
    try {
      if (typeof svCollectionCache !== "undefined" && Array.isArray(svCollectionCache)) rows = rows.concat(svCollectionCache);
    } catch(e) {}
    var clean = cleanCollection(rows);
    cache = clean;
    writeAllKeys(clean);
    migrated = true;
    return clean.slice();
  }

  function getCollection(){
    if (!migrated || !cache) return migrateOldCollectionKeys();
    return cache.slice();
  }

  function setCollection(list, meta){
    var before = cache ? cache.slice() : getCollection();
    var clean = cleanCollection(list);
    cache = clean;
    writeAllKeys(clean);
    notifyCollectionChanged({
      type: meta && meta.type || "set",
      name: meta && meta.name || "",
      before: before.length,
      count: clean.length
    });
    return clean.slice();
  }

  function isOwned(name){
    var id = normalizeFragranceIdentity(name);
    return getCollection().some(function(item){ return normalizeFragranceIdentity(item) === id; });
  }

  function addToCollection(name){
    if (!name) return false;
    if (isOwned(name)) {
      notifyCollectionChanged({ type: "noop", name: canonicalName(name), count: getCollection().length });
      return true;
    }
    var list = getCollection();
    list.push(canonicalName(name));
    setCollection(list, { type: "add", name: canonicalName(name) });
    return true;
  }

  function removeFromCollection(name){
    if (!name) return false;
    var id = normalizeFragranceIdentity(name);
    var list = getCollection().filter(function(item){ return normalizeFragranceIdentity(item) !== id; });
    setCollection(list, { type: "remove", name: canonicalName(name) });
    return true;
  }

  function collectionPerfumes(){
    return getCollection().map(findPerfume).filter(Boolean);
  }

  function syncOwnedButtons(root){
    var selector = "[data-sv316-add], [data-sv313-add], [data-sv319-note-add], [data-sv319-note-toggle], [data-sv325-toggle]";
    Array.prototype.forEach.call((root || document).querySelectorAll(selector), function(button){
      var name = "";
      ["data-sv316-add","data-sv313-add","data-sv319-note-add","data-sv319-note-toggle","data-sv325-toggle"].some(function(attr){
        var value = button.getAttribute(attr);
        if (!value) return false;
        try { name = decodeURIComponent(value); } catch(e) { name = value; }
        return true;
      });
      if (!name) return;
      var owned = isOwned(name);
      button.classList.toggle("owned", owned);
      button.classList.toggle("on", owned);
      button.setAttribute("aria-pressed", owned ? "true" : "false");
      if (/^(add|owned|remove)$/i.test((button.textContent || "").trim())) {
        button.textContent = owned ? "Owned" : "Add";
      }
    });
  }

  function rebuildAfterCollectionChange(){
    clearTimeout(rebuildTimer);
    rebuildTimer = setTimeout(function(){
      try { syncOwnedButtons(document); } catch(e) {}
      try {
        var active = document.querySelector(".screen.active");
        if (active && active.id === "collection" && typeof window.renderCollection === "function") window.renderCollection(true);
      } catch(e) {}
      try {
        var profileActive = document.querySelector(".screen.active#stats");
        if (profileActive && typeof window.svRenderProfile === "function") window.svRenderProfile();
      } catch(e) {}
      try {
        if (typeof window.svWeatherLoad === "function") window.svWeatherLoad();
      } catch(e) {}
      try {
        if (typeof window.sv3176RefreshHomePreview === "function") window.sv3176RefreshHomePreview();
      } catch(e) {}
    }, 40);
  }

  function notifyCollectionChanged(detail){
    lastChange = Object.assign({ at: new Date().toISOString(), canonicalKey: CANONICAL_KEY }, detail || {});
    try {
      window.dispatchEvent(new CustomEvent("sv:collectionchange", { detail: lastChange }));
    } catch(e) {}
    rebuildAfterCollectionChange();
    if (debug) console.log("[SV Collection]", lastChange);
  }

  function toggleCollection(name){
    if (isOwned(name)) return removeFromCollection(name);
    return addToCollection(name);
  }

  function installApi(){
    window.SV_COLLECTION_KEY = CANONICAL_KEY;
    window.getCollection = getCollection;
    window.setCollection = setCollection;
    window.saveCollection = setCollection;
    window.addToCollection = addToCollection;
    window.removeFromCollection = removeFromCollection;
    window.isOwned = isOwned;
    window.isInCollection = isOwned;
    window.normalizeFragranceName = normalizeFragranceName;
    window.normalizeFragranceIdentity = normalizeFragranceIdentity;
    window.notifyCollectionChanged = notifyCollectionChanged;
    window.migrateOldCollectionKeys = migrateOldCollectionKeys;
    window.rebuildAfterCollectionChange = rebuildAfterCollectionChange;
    window.collectionPerfumes = collectionPerfumes;
    window.getOwnedNames = getCollection;
    window.readOwnedFast = getCollection;
    window.svFindPerfumeByName = findPerfume;
    window.svCollectionPerfumes = collectionPerfumes;
    window.toggleCollection = toggleCollection;
    window.svMCToggle = toggleCollection;
    window.svMC240Toggle = toggleCollection;
    window.svMC247Toggle = toggleCollection;
    window.svMC246Toggle = toggleCollection;
    window.svMC248Toggle = function(event, name){
      if (event && event.preventDefault) {
        event.preventDefault();
        event.stopPropagation();
      }
      return toggleCollection(name || "");
    };
    window.svAddAdd = function(name){ return addToCollection(name); };
    window.svAddRemove = function(name){ return removeFromCollection(name); };
    window.svAddIsOwned = isOwned;
    window.svMC247Add = addToCollection;
    window.svMC247Remove = removeFromCollection;
    window.svMC240ReadOwned = getCollection;
    window.svMC247ReadOwnedRaw = getCollection;
    window.sv308ReadOwned = getCollection;
    window.sv302ReadOwned = getCollection;
    window.svMC240WriteOwned = setCollection;
    window.svMC247WriteOwned = setCollection;
    window.sv308WriteOwned = setCollection;
    window.sv302WriteOwned = setCollection;
    window.svMC240IsOwned = isOwned;
    window.svMC247IsOwned = isOwned;
    window.svMC248IsOwned = isOwned;
    window.clearCollection = function(){ setCollection([], { type: "clear" }); };
  }

  window.svToggleDebug = function(){
    debug = !debug;
    console.log("Scent Viking debug " + (debug ? "on" : "off"));
    return debug;
  };
  window.svDebugCollection = function(){
    var legacy = {};
    COLLECTION_KEYS.forEach(function(key){ legacy[key] = readArray(key).length; });
    var duplicates = [];
    var seen = Object.create(null);
    getCollection().forEach(function(name){
      var id = normalizeFragranceIdentity(name);
      if (seen[id]) duplicates.push(name);
      seen[id] = true;
    });
    var report = {
      version: VERSION,
      canonicalKey: CANONICAL_KEY,
      count: getCollection().length,
      legacyKeyCounts: legacy,
      duplicatesFound: duplicates,
      lastCollectionChange: lastChange
    };
    console.table ? console.table(report.legacyKeyCounts) : console.log(report.legacyKeyCounts);
    console.log("[SV Collection Debug]", report);
    return report;
  };

  installApi();
  migrateOldCollectionKeys();
  window.addEventListener("storage", function(event){
    if (COLLECTION_KEYS.indexOf(event.key) < 0) return;
    migrateOldCollectionKeys();
    notifyCollectionChanged({ type: "storage", count: getCollection().length });
  });
  window.addEventListener("sv:collectionchange", function(){ setTimeout(function(){ syncOwnedButtons(document); }, 0); });
  setTimeout(function(){ syncOwnedButtons(document); }, 250);
})();
