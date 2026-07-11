/* Scent Viking Build 322 Scanner Source Manager */
(function(){
  "use strict";
  var VERSION = "3.1.322";

  function LOG(area, msg, data){
    try { console.log('[SV_SM] [' + area + '] ' + msg, data || ''); } catch(e) {}
  }

  function esc(v){
    return String(v == null ? "" : v).replace(/[&<>"']/g,function(c){
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
    });
  }

  function norm(v){
    return String(v == null ? "" : v).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/&/g,' ').replace(/[^a-z0-9 ]/g,'').replace(/\s+/g,' ').trim();
  }

  function n(v){ return norm(v); }

  function getDB(){
    if (typeof perfumes !== 'undefined' && Array.isArray(perfumes)) return perfumes;
    if (typeof window.perfumes !== 'undefined' && Array.isArray(window.perfumes)) return window.perfumes;
    return [];
  }

  function storageGet(key, def){
    try { var v = localStorage.getItem(key); return v ? JSON.parse(v) : def; } catch(e) { return def; }
  }

  function storageSet(key, val){
    try { localStorage.setItem(key, JSON.stringify(val)); } catch(e) {}
  }

  /* ======================== STANDARD RESULT ======================== */
  function stdResult(source, perfume, score){
    return {
      source: source,
      brand: perfume.brand || '',
      name: perfume.name || '',
      shortName: perfume.shortName || '',
      concentration: perfume.concentration || '',
      barcode: perfume.barcode || '',
      notes: Array.isArray(perfume.notes) ? perfume.notes.slice(0,10) : [],
      gender: perfume.gender || '',
      strength: perfume.strength || 0,
      releaseYear: perfume.releaseYear || 0,
      manufacturer: perfume.manufacturer || '',
      perfumer: perfume.perfumer || '',
      imageUrl: perfume.imageUrl || '',
      imageLicense: perfume.imageLicense || '',
      productUrl: perfume.productUrl || '',
      category: perfume.category || '',
      availability: perfume.availability || '',
      score: score || 0,
      confidence: 0,
      confidenceLabel: 'Unknown',
      raw: perfume
    };
  }

  /* ======================== STORE KEYS ======================== */
  var KEYS = {
    CACHE: 'sv_sm_cache',
    CORRECTIONS: 'sv_sm_corrections',
    LEARNING: 'sv_sm_learning',
    PENDING: 'sv_sm_pending',
    LOG: 'sv_sm_log',
    STATS: 'sv_sm_stats'
  };

  /* ======================== CACHE MANAGER ======================== */
  var CacheManager = {
    _cache: null,
    _dirty: false,
    MAX_AGE: 90 * 24 * 60 * 60 * 1000,
    MAX_ENTRIES: 500,

    load: function(){
      if (!this._cache) {
        this._cache = storageGet(KEYS.CACHE, {});
        this._dirty = false;
      }
      return this;
    },

    save: function(){
      if (this._dirty && this._cache) {
        storageSet(KEYS.CACHE, this._cache);
        this._dirty = false;
      }
    },

    get: function(key){
      this.load();
      var entry = this._cache[key];
      if (!entry) return null;
      if (Date.now() - entry.ts > this.MAX_AGE) {
        delete this._cache[key];
        this._dirty = true;
        return null;
      }
      entry.hits = (entry.hits || 0) + 1;
      this._dirty = true;
      return entry.data;
    },

    set: function(key, data, source){
      this.load();
      this._cache[key] = { data: data, source: source || 'unknown', ts: Date.now(), hits: 0 };
      this._dirty = true;
      var keys = Object.keys(this._cache);
      if (keys.length > this.MAX_ENTRIES) {
        var oldest = keys.sort(function(a,b){ return (this._cache[a].ts || 0) - (this._cache[b].ts || 0); }.bind(this));
        for (var i = 0; i < keys.length - this.MAX_ENTRIES; i++) delete this._cache[oldest[i]];
      }
      this.save();
    },

    findByOcr: function(ocrText){
      this.load();
      var key = n(ocrText).substring(0, 80);
      if (!key) return null;
      for (var k in this._cache) {
        if (k.indexOf(key) >= 0 || key.indexOf(k) >= 0) return this._cache[k].data;
      }
      return null;
    },

    findByBarcode: function(barcode){
      if (!barcode) return null;
      this.load();
      var bc = String(barcode).replace(/\D/g, '');
      if (!bc) return null;
      for (var k in this._cache) {
        var d = this._cache[k].data;
        if (d && d.barcode === bc) return d;
      }
      return null;
    },

    stats: function(){
      this.load();
      var total = 0, hits = 0;
      for (var k in this._cache) { total++; hits += (this._cache[k].hits || 0); }
      return { entries: total, totalHits: hits, maxEntries: this.MAX_ENTRIES, maxAgeDays: 90 };
    },

    clear: function(){
      this._cache = {};
      this._dirty = true;
      this.save();
    },

    flush: function(){
      if (this._dirty) this.save();
    }
  };

  /* ======================== CONFIDENCE ENGINE ======================== */
  var ConfidenceEngine = {
    factors: {},

    calculate: function(candidate, query, context){
      var score = candidate.score || 0;
      var boost = 0;
      var reasons = [];

      if (context && context.barcode && candidate.barcode === context.barcode) {
        boost += 30;
        reasons.push({ f:'Barcode exact', w:30 });
      }

      if (context && context.brandMatch) {
        boost += 15;
        reasons.push({ f:'Brand match', w:15 });
      }

      if (context && context.fromCache) {
        boost += 10;
        reasons.push({ f:'Cached result', w:10 });
      }

      if (context && context.confirmationCount) {
        boost += Math.min(context.confirmationCount, 20);
        reasons.push({ f:'User confirmed x' + context.confirmationCount, w:Math.min(context.confirmationCount, 20) });
      }

      if (context && context.sourcePriority) {
        var prioMap = { internal: 10, cache: 8, ilmvatn: 6, wikidata: 3, openbeautyfacts: 3, barcode: 5, manufacturer: 3 };
        var prio = prioMap[context.sourcePriority] || 0;
        boost += prio;
        reasons.push({ f:'Source priority', w:prio });
      }

      var total = Math.min(score + boost, 100);
      var label = this.getLabel(total);

      return { confidence: Math.round(total), label: label, score: score, boost: boost, reasons: reasons };
    },

    getLabel: function(score){
      if (score >= 96) return 'Perfect Match';
      if (score >= 85) return 'Strong Match';
      if (score >= 75) return 'Good Match';
      if (score >= 60) return 'Possible Match';
      if (score >= 40) return 'Weak Match';
      return 'Very Low';
    },

    classify: function(conf){
      if (conf >= 85) return 'high';
      if (conf >= 60) return 'medium';
      return 'low';
    },

    needsAlternatives: function(conf){
      return conf < 85;
    },

    bestOf: function(candidates){
      if (!candidates || !candidates.length) return null;
      return candidates.reduce(function(best, c){
        return (!best || c.confidence > best.confidence) ? c : best;
      }, null);
    },

    topCandidates: function(candidates, count){
      if (!candidates || !candidates.length) return [];
      return candidates.slice(0, count || 5).filter(function(c){ return c.confidence > 0; });
    }
  };

  /* ======================== LEARNING ENGINE ======================== */
  var LearningEngine = {
    _data: null,

    load: function(){
      if (!this._data) this._data = storageGet(KEYS.LEARNING, { aliases:{}, corrections:[], patterns:{} });
      return this;
    },

    save: function(){
      if (this._data) storageSet(KEYS.LEARNING, this._data);
    },

    recordCorrect: function(scanData){
      this.load();
      var key = scanData.normalizedOcr ? n(scanData.normalizedOcr).substring(0,100) : '';
      if (key && scanData.name) {
        if (!this._data.patterns[key]) this._data.patterns[key] = { count:0, name:'', brand:'' };
        this._data.patterns[key].count = (this._data.patterns[key].count || 0) + 1;
        this._data.patterns[key].name = scanData.name;
        this._data.patterns[key].brand = scanData.brand || '';
        this._data.patterns[key].barcode = scanData.barcode || '';
        this._data.patterns[key].lastSeen = Date.now();
      }

      if (scanData.correction) {
        this._data.corrections.push({
          ocr: scanData.ocrText || '',
          normalized: key,
          correctName: scanData.name,
          correctBrand: scanData.brand || '',
          barcode: scanData.barcode || '',
          ts: Date.now()
        });
        if (this._data.corrections.length > 500) this._data.corrections = this._data.corrections.slice(-500);
      }

      this.save();
    },

    recordIncorrect: function(scanData, correctPerfume){
      this.load();
      var key = scanData.normalizedOcr ? n(scanData.normalizedOcr).substring(0,100) : '';
      var wrongKey = scanData.wrongName ? n(scanData.wrongName) : '';

      if (key && wrongKey) {
        if (!this._data.patterns[key]) this._data.patterns[key] = { count:0, name:'', brand:'' };
        this._data.patterns[key].count = Math.max(0, (this._data.patterns[key].count || 0) - 1);
        if (this._data.patterns[key].count <= 0) delete this._data.patterns[key];
      }

      if (key && correctPerfume) {
        if (!this._data.patterns[key]) this._data.patterns[key] = { count:0, name:'', brand:'' };
        this._data.patterns[key].count = (this._data.patterns[key].count || 0) + 2;
        this._data.patterns[key].name = correctPerfume.name || '';
        this._data.patterns[key].brand = correctPerfume.brand || '';
        this._data.patterns[key].lastSeen = Date.now();
      }

      this._data.corrections.push({
        ocr: scanData.ocrText || '',
        normalized: key,
        wrongName: scanData.wrongName || '',
        correctName: correctPerfume ? correctPerfume.name : '',
        correctBrand: correctPerfume ? correctPerfume.brand : '',
        ts: Date.now()
      });
      if (this._data.corrections.length > 500) this._data.corrections = this._data.corrections.slice(-500);

      this.save();
    },

    learnAlias: function(alias, brand, name){
      this.load();
      var key = n(alias);
      if (key && brand && name) {
        this._data.aliases[key] = [brand, name];
        this.save();
      }
    },

    lookupAlias: function(text){
      this.load();
      var key = n(text);
      if (this._data.aliases[key]) return this._data.aliases[key];
      for (var a in this._data.aliases) {
        if (key.indexOf(a) >= 0 || a.indexOf(key) >= 0) return this._data.aliases[a];
      }
      return null;
    },

    getLearnedPatterns: function(){
      this.load();
      return this._data.patterns;
    },

    getStats: function(){
      this.load();
      var aliasCount = Object.keys(this._data.aliases).length;
      var patternCount = Object.keys(this._data.patterns).length;
      var correctionCount = this._data.corrections.length;
      return { aliases: aliasCount, patterns: patternCount, corrections: correctionCount };
    },

    clear: function(){
      this._data = { aliases:{}, corrections:[], patterns:{} };
      this.save();
    }
  };

  /* ======================== PENDING REVIEW ======================== */
  var PendingReview = {
    load: function(){
      return storageGet(KEYS.PENDING, []);
    },

    save: function(list){
      storageSet(KEYS.PENDING, list);
    },

    add: function(submission){
      var list = this.load();
      submission.id = 'p' + Date.now() + Math.random().toString(36).substr(2,4);
      submission.ts = Date.now();
      submission.status = 'pending';
      list.push(submission);
      this.save(list);
      return submission.id;
    },

    getAll: function(){
      return this.load();
    },

    getPending: function(){
      return this.load().filter(function(s){ return s.status === 'pending'; });
    },

    approve: function(id, brand, name){
      var list = this.load();
      for (var i = 0; i < list.length; i++) {
        if (list[i].id === id) {
          list[i].status = 'approved';
          list[i].reviewedName = name;
          list[i].reviewedBrand = brand;
          list[i].reviewedTs = Date.now();
          this.save(list);
          return true;
        }
      }
      return false;
    },

    reject: function(id){
      var list = this.load();
      for (var i = 0; i < list.length; i++) {
        if (list[i].id === id) {
          list[i].status = 'rejected';
          list[i].reviewedTs = Date.now();
          this.save(list);
          return true;
        }
      }
      return false;
    },

    count: function(){
      return this.getPending().length;
    }
  };

  /* ======================== LOGGER ======================== */
  var Logger = {
    _log: null,
    MAX_LOG: 200,

    load: function(){
      if (!this._log) this._log = storageGet(KEYS.LOG, []);
      return this;
    },

    save: function(){
      if (this._log) storageSet(KEYS.LOG, this._log);
    },

    log: function(event){
      this.load();
      var entry = { ts: Date.now(), type: event.type || 'info', msg: event.msg || '', data: event.data || null };
      this._log.push(entry);
      if (this._log.length > this.MAX_LOG) this._log = this._log.slice(-this.MAX_LOG);
      this.save();
      LOG(event.type || 'info', event.msg, event.data);
    },

    search: function(type, limit){
      this.load();
      var filtered = type ? this._log.filter(function(e){ return e.type === type; }) : this._log.slice();
      return filtered.slice(-(limit || 50));
    },

    getStats: function(){
      this.load();
      var counts = {};
      this._log.forEach(function(e){ counts[e.type] = (counts[e.type] || 0) + 1; });
      return { total: this._log.length, byType: counts };
    },

    clear: function(){
      this._log = [];
      this.save();
    }
  };

  /* ======================== INTERNAL DB SOURCE ======================== */
  var InternalDBSource = {
    name: 'internal',
    priority: 10,

    validate: function(){ return true; },

    search: function(query){
      return new Promise(function(resolve){
        var db = getDB();
        if (!db || !db.length) { resolve([]); return; }
        var ocrText = query.ocrText || '';
        var cleaned = query.cleaned || n(ocrText);
        var detectedBrands = query.detectedBrands || [];
        var detectedPhrases = query.detectedPhrases || [];
        var barcode = query.barcode || '';
        var expanded = query.expanded || cleaned;
        var candidates = [];

        for (var i = 0; i < db.length; i++){
          var p = db[i];
          var pb = n(p.brand || '');
          var pn = n(p.name || '');
          var psn = n(p.shortName || '');
          var score = 0;
          var breakdown = [];

          if (barcode && p.barcode === barcode) {
            score += 50;
            breakdown.push({ a:'Barcode', s:50, d:'Barcode match' });
          }

          var brandMatch = detectedBrands.some(function(db2){ return pb.indexOf(db2) >= 0; });
          if (brandMatch) { score += 20; breakdown.push({ a:'Brand match', s:20, d:'Brand: ' + p.brand }); }

          var nameMatch = pn && cleaned.indexOf(pn) >= 0;
          if (nameMatch) { score += 30; breakdown.push({ a:'Name match', s:30, d:'Name: ' + p.name }); }

          var shortMatch = psn && psn !== pn && cleaned.indexOf(psn) >= 0;
          if (shortMatch) { score += 20; breakdown.push({ a:'Short name', s:20, d:'Short: ' + p.shortName }); }

          if (!nameMatch && pn) {
            var words = pn.split(/\s+/).filter(function(w){ return w.length > 2; });
            var m = 0;
            words.forEach(function(w){ if (cleaned.indexOf(w) >= 0) m++; });
            if (words.length > 0 && m > 0) {
              var ps = Math.round((m / words.length) * 20);
              score += ps;
              breakdown.push({ a:'Partial name', s:ps, d:m + '/' + words.length + ' words' });
            }
          }

          if (detectedPhrases && detectedPhrases.length > 0) {
            var phraseMatch = detectedPhrases.some(function(dp){ return pn.indexOf(n(dp)) >= 0 || pb.indexOf(n(dp)) >= 0; });
            if (phraseMatch) { score += 10; breakdown.push({ a:'Phrase', s:10, d:'Phrase detected' }); }
          }

          if (score > 0) {
            var result = stdResult('internal', p, Math.min(score, 100));
            result.score = Math.min(score, 100);
            result.breakdown = breakdown;
            candidates.push(result);
          }
        }

        candidates.sort(function(a,b){ return b.score - a.score; });
        resolve(candidates);
      });
    },

    normalize: function(raw){ return raw; },
    confidence: function(result, query){ return ConfidenceEngine.calculate(result, query, { sourcePriority: 'internal', brandMatch: true }); },
    mapResult: function(raw){ return raw; },
    merge: function(a, b){ return a; },
    log: function(action, data){ Logger.log({ type:'source', msg:'InternalDB: ' + action, data: data }); }
  };

  /* ======================== CACHE SOURCE ======================== */
  var CacheSource = {
    name: 'cache',
    priority: 8,

    validate: function(){ return true; },

    search: function(query){
      return new Promise(function(resolve){
        var results = [];
        var ocrText = query.ocrText || '';
        var cleaned = query.cleaned || n(ocrText);
        var barcode = query.barcode || '';

        if (cleaned) {
          var cached = CacheManager.findByOcr(cleaned);
          if (cached) {
            var r = stdResult('cache', cached, 95);
            r.confidence = 95;
            r.confidenceLabel = 'Strong Match';
            r.breakdown = [{ a:'Cached OCR match', s:95, d:'Previously verified scan' }];
            results.push(r);
          }
        }

        if (barcode) {
          var bcCached = CacheManager.findByBarcode(barcode);
          if (bcCached) {
            var alreadyIn = results.some(function(r){ return r.name === bcCached.name && r.brand === bcCached.brand; });
            if (!alreadyIn) {
              var r2 = stdResult('cache', bcCached, 90);
              r2.confidence = 90;
              r2.confidenceLabel = 'Strong Match';
              r2.breakdown = [{ a:'Cached barcode match', s:90, d:'Previously verified barcode' }];
              results.push(r2);
            }
          }
        }

        resolve(results);
      });
    },

    normalize: function(raw){ return raw; },
    confidence: function(result, query){ return ConfidenceEngine.calculate(result, query, { fromCache: true }); },
    mapResult: function(raw){ return raw; },
    merge: function(a, b){ return a; },
    log: function(action, data){ Logger.log({ type:'source', msg:'Cache: ' + action, data: data }); }
  };

  /* ======================== ILMVATN SOURCE (Stub) ======================== */
  var IlmvatnSource = {
    name: 'ilmvatn',
    priority: 6,
    _enabled: false,

    validate: function(){ return this._enabled; },

    enable: function(){ this._enabled = true; this.log('enabled', {}); },

    search: function(query){
      return new Promise(function(resolve){
        if (!IlmvatnSource._enabled) { resolve([]); return; }
        // TODO: Implement ilmvatn.net API lookup
        resolve([]);
      });
    },

    normalize: function(raw){ return raw; },
    confidence: function(result, query){ return ConfidenceEngine.calculate(result, query, { sourcePriority: 'ilmvatn' }); },
    mapResult: function(raw){ return raw; },
    merge: function(a, b){ return b; },
    log: function(action, data){ Logger.log({ type:'source', msg:'Ilmvatn: ' + action, data: data }); }
  };

  /* ======================== WIKIDATA SOURCE (Stub) ======================== */
  var WikidataSource = {
    name: 'wikidata',
    priority: 3,
    _enabled: false,

    validate: function(){ return this._enabled; },

    enable: function(){
      this._enabled = true;
      this.log('enabled', { msg: 'Wikidata SPARQL endpoint: https://query.wikidata.org/sparql' });
    },

    search: function(query){
      return new Promise(function(resolve){
        if (!WikidataSource._enabled) { resolve([]); return; }
        // TODO: Query Wikidata SPARQL endpoint
        resolve([]);
      });
    },

    normalize: function(raw){ return raw; },
    confidence: function(result, q){ return ConfidenceEngine.calculate(result, q, { sourcePriority: 'wikidata' }); },
    mapResult: function(raw){ return raw; },
    merge: function(a, b){ return b; },
    log: function(action, data){ Logger.log({ type:'source', msg:'Wikidata: ' + action, data: data }); }
  };

  /* ======================== OPEN BEAUTY FACTS SOURCE (Stub) ======================== */
  var OpenBeautyFactsSource = {
    name: 'openbeautyfacts',
    priority: 3,
    _enabled: false,

    validate: function(){ return this._enabled; },

    enable: function(){
      this._enabled = true;
      this.log('enabled', { msg: 'Open Beauty Facts API: https://world.openbeautyfacts.org/api/v2' });
    },

    search: function(query){
      return new Promise(function(resolve){
        if (!OpenBeautyFactsSource._enabled) { resolve([]); return; }
        // TODO: Query Open Beauty Facts by barcode or name
        resolve([]);
      });
    },

    normalize: function(raw){ return raw; },
    confidence: function(result, q){ return ConfidenceEngine.calculate(result, q, { sourcePriority: 'openbeautyfacts' }); },
    mapResult: function(raw){ return raw; },
    merge: function(a, b){ return b; },
    log: function(action, data){ Logger.log({ type:'source', msg:'OBF: ' + action, data: data }); }
  };

  /* ======================== BARCODE LOOKUP SOURCE (Stub) ======================== */
  var BarcodeSource = {
    name: 'barcode',
    priority: 5,
    _enabled: false,

    validate: function(){ return this._enabled; },

    enable: function(){
      this._enabled = true;
      this.log('enabled', { msg: 'Barcode lookup ready' });
    },

    search: function(query){
      return new Promise(function(resolve){
        if (!BarcodeSource._enabled) { resolve([]); return; }
        // TODO: Implement barcode lookup via free databases
        resolve([]);
      });
    },

    normalize: function(raw){ return raw; },
    confidence: function(result, q){ return ConfidenceEngine.calculate(result, q, { sourcePriority: 'barcode' }); },
    mapResult: function(raw){ return raw; },
    merge: function(a, b){ return b; },
    log: function(action, data){ Logger.log({ type:'source', msg:'Barcode: ' + action, data: data }); }
  };

  /* ======================== MANUFACTURER SOURCE (Stub) ======================== */
  var ManufacturerSource = {
    name: 'manufacturer',
    priority: 3,
    _enabled: false,
    _sites: [],

    validate: function(){ return this._enabled; },

    enable: function(sites){
      this._enabled = true;
      this._sites = Array.isArray(sites) ? sites : [];
      this.log('enabled', { sites: this._sites.length });
    },

    search: function(query){
      return new Promise(function(resolve){
        if (!ManufacturerSource._enabled) { resolve([]); return; }
        // TODO: Implement manufacturer website lookups
        resolve([]);
      });
    },

    normalize: function(raw){ return raw; },
    confidence: function(result, q){ return ConfidenceEngine.calculate(result, q, { sourcePriority: 'manufacturer' }); },
    mapResult: function(raw){ return raw; },
    merge: function(a, b){ return b; },
    log: function(action, data){ Logger.log({ type:'source', msg:'Manufacturer: ' + action, data: data }); }
  };

  /* ======================== COMMUNITY LEARNING SOURCE ======================== */
  var CommunitySource = {
    name: 'community',
    priority: 2,

    validate: function(){ return true; },

    search: function(query){
      return new Promise(function(resolve){
        var results = [];
        var cleaned = query.cleaned || '';
        if (!cleaned) { resolve(results); return; }

        var patterns = LearningEngine.getLearnedPatterns();
        for (var key in patterns) {
          var p = patterns[key];
          if (p.count > 0 && p.name && (cleaned.indexOf(key) >= 0 || key.indexOf(cleaned) >= 0 || cleaned.indexOf(n(p.name)) >= 0)) {
            var r = stdResult('community', { brand:p.brand, name:p.name }, Math.min(40 + p.count * 5, 85));
            r.score = Math.min(40 + p.count * 5, 85);
            r.breakdown = [{ a:'Community pattern', s:r.score, d:'User confirmed x' + p.count }];
            results.push(r);
          }
        }

        results.sort(function(a,b){ return b.score - a.score; });
        resolve(results);
      });
    },

    normalize: function(raw){ return raw; },
    confidence: function(result, q){ return ConfidenceEngine.calculate(result, q, { sourcePriority: 'community', confirmationCount: result.confirmationCount || 0 }); },
    mapResult: function(raw){ return raw; },
    merge: function(a, b){ return b; },
    log: function(action, data){ Logger.log({ type:'source', msg:'Community: ' + action, data: data }); }
  };

  /* ======================== SOURCE MANAGER ======================== */
  var SourceManager = {
    VERSION: VERSION,
    sources: {},
    sourceOrder: [],

    registerSource: function(name, source){
      if (!source || typeof source.search !== 'function') {
        LOG('error', 'Invalid source: ' + name);
        return false;
      }
      this.sources[name] = source;
      this.sourceOrder.push(name);
      this.sourceOrder.sort(function(a,b){
        return (this.sources[b] ? this.sources[b].priority || 0 : 0) - (this.sources[a] ? this.sources[a].priority || 0 : 0);
      }.bind(this));
      LOG('source', 'Registered source: ' + name + ' (priority: ' + (source.priority || 0) + ')');
      return true;
    },

    getSource: function(name){
      return this.sources[name] || null;
    },

    getEnabledSources: function(){
      var enabled = [];
      for (var i = 0; i < this.sourceOrder.length; i++) {
        var s = this.sources[this.sourceOrder[i]];
        if (s && s.validate()) enabled.push(s);
      }
      return enabled;
    },

    search: function(query){
      var start = Date.now();
      var ocrText = query.ocrText || '';
      var cleaned = query.cleaned || n(ocrText);
      var expanded = query.expanded || '';

      return new Promise(function(resolve){
        var enabled = SourceManager.getEnabledSources();
        if (!enabled.length) {
          resolve({ results: [], sourceCount: 0, duration: Date.now() - start });
          return;
        }

        var merged = {};
        var searches = enabled.map(function(source){
          return source.search(query).then(function(results){
            if (results && results.length) {
              results.forEach(function(r){
                var key = n((r.brand || '') + '|' + (r.name || ''));
                if (!merged[key] || merged[key].score < r.score) {
                  if (merged[key]) {
                    source.merge(merged[key], r);
                  }
                  merged[key] = r;
                  merged[key].querySource = source.name;
                  merged[key].confidence = source.confidence(r, query).confidence;
                  merged[key].confidenceLabel = ConfidenceEngine.getLabel(merged[key].confidence);
                }
              });
            }
          }).catch(function(err){
            source.log('error', { error: err.message });
          });
        });

        Promise.all(searches).then(function(){
          var all = Object.keys(merged).map(function(k){ return merged[k]; });
          all.sort(function(a,b){ return (b.confidence || 0) - (a.confidence || 0); });
          Logger.log({ type:'search', msg:'Search completed', data: { sources: enabled.length, results: all.length, duration: Date.now() - start, ocrPrefix: cleaned.substring(0,40) } });
          resolve({ results: all, sourceCount: enabled.length, duration: Date.now() - start });
        });
      });
    },

    searchSync: function(query){
      var enabled = this.getEnabledSources();
      var merged = {};

      for (var si = 0; si < enabled.length; si++) {
        var source = enabled[si];
        try {
          var results = source.search(query);
          if (!results || !results.then) continue;
        } catch(e) { continue; }
      }

      var all = Object.keys(merged).map(function(k){ return merged[k]; });
      all.sort(function(a,b){ return (b.confidence || 0) - (a.confidence || 0); });
      return { results: all, sourceCount: enabled.length };
    },

    searchAndCache: function(query){
      var self = this;
      return this.search(query).then(function(result){
        if (result.results && result.results.length > 0) {
          var best = result.results[0];
          if (best.confidence >= 85) {
            CacheManager.set(n(query.ocrText || query.cleaned || '').substring(0, 80), {
              brand: best.brand,
              name: best.name,
              shortName: best.shortName,
              concentration: best.concentration,
              barcode: best.barcode,
              notes: best.notes,
              gender: best.gender,
              source: best.source || best.querySource
            }, best.querySource || 'sourceManager');
          }
        }
        return result;
      });
    },

    getStats: function(){
      return {
        version: this.VERSION,
        sources: this.sourceOrder.length,
        enabled: this.getEnabledSources().length,
        cache: CacheManager.stats(),
        learning: LearningEngine.getStats(),
        pending: PendingReview.count(),
        logger: Logger.getStats()
      };
    }
  };

  /* ======================== REGISTER BUILT-IN SOURCES ======================== */
  SourceManager.registerSource('internal', InternalDBSource);
  SourceManager.registerSource('cache', CacheSource);
  SourceManager.registerSource('community', CommunitySource);

  /* ======================== EXPOSE GLOBALLY ======================== */
  window.svScannerSourceManager = SourceManager;
  window.svSourceManager = SourceManager;
  window.svScannerCache = CacheManager;
  window.svScannerConfidence = ConfidenceEngine;
  window.svScannerLearning = LearningEngine;
  window.svScannerPending = PendingReview;
  window.svScannerLogger = Logger;

  /* ======================== INTEGRATION WITH EXISTING SCANNER ======================== */
  function integrateWithScanner(){
    if (typeof window.svScanBottle !== 'function') {
      setTimeout(integrateWithScanner, 200);
      return;
    }

    var origMatchAndShow = window.__svOrigMatchAndShow;
    try {
      if (window.__svScanBottleV3 && window.__svScanBottleV3.matchAndShow) {
        origMatchAndShow = window.__svScanBottleV3.matchAndShow;
      }
    } catch(e) {}

    if (!window.svSMIntegrated) {
      window.svSMIntegrated = true;
      window.dispatchEvent(new CustomEvent('sv-source-manager-ready', { detail: { version: VERSION } }));
      LOG('integration', 'Source Manager integrated with scanner');
    }
  }

  function boot(){
    integrateWithScanner();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else setTimeout(boot, 100);
  setTimeout(boot, 500);
  setTimeout(boot, 1500);
})();
