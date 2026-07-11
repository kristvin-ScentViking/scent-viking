/* source: sv3176-personal-recommendations */
(function(){
  "use strict";
  if (window.__sv3176PersonalRecommendations) return;
  window.__sv3176PersonalRecommendations = true;

  var BUILD = "Scent Viking Build 3.1.309 Collection Profile Scanner";
  var state = { mode: "best", limit: 5, scenario: "auto" };
  var pairCache = { key: "", rows: null };
  var renderToken = 0;

  var SCENARIOS = {
    auto: { label: "Today", keys: [], occasion: "Daily wear" },
    office: { label: "Office", keys: ["clean","musk","citrus","iris","lavender","fresh","soft","tea","neroli"], avoid: ["oud","smoke","incense","beast","tobacco"], occasion: "Office" },
    date: { label: "Date Night", keys: ["vanilla","amber","rose","tonka","cardamom","tobacco","cinnamon","saffron","musk"], occasion: "Date night" },
    casual: { label: "Casual", keys: ["fresh","citrus","woody","musk","apple","lavender","green","clean"], occasion: "Casual" },
    formal: { label: "Formal", keys: ["iris","amber","sandalwood","oud","rose","vetiver","musk","cedar","incense"], occasion: "Formal" },
    summer: { label: "Summer", keys: ["citrus","bergamot","lemon","lime","orange","grapefruit","aquatic","marine","mint","neroli","green","coconut"], avoid: ["incense","leather","tobacco","heavy","oud"], season: "Summer" },
    winter: { label: "Winter", keys: ["vanilla","amber","tobacco","cinnamon","oud","leather","incense","resin","coffee","tonka","spice"], season: "Winter" },
    outdoor: { label: "Outdoor", keys: ["fresh","citrus","green","aquatic","marine","woody","mint","pine","vetiver"], occasion: "Outdoor" },
    gym: { label: "Gym", keys: ["fresh","clean","musk","citrus","mint","aquatic","green"], avoid: ["oud","leather","tobacco","incense","vanilla","boozy"], occasion: "Gym" },
    wedding: { label: "Wedding", keys: ["floral","iris","rose","musk","amber","sandalwood","jasmine","clean","soft"], occasion: "Wedding" }
  };

  function $(sel, root){ return (root || document).querySelector(sel); }
  function $$(sel, root){ return Array.from((root || document).querySelectorAll(sel)); }
  function text(v){ return String(v == null ? "" : v); }
  function esc(v){ return text(v).replace(/[&<>"']/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]; }); }
  function attr(v){ try { return encodeURIComponent(text(v)); } catch(e) { return text(v); } }
  function unattr(v){ try { return decodeURIComponent(text(v)); } catch(e) { return text(v); } }
  function norm(v){ return text(v).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim(); }
  function arr(v){ return Array.isArray(v) ? v : []; }
  function allPerfumes(){ try { return Array.isArray(window.perfumes) ? window.perfumes : []; } catch(e) { return []; } }
  function noteText(p){ return arr(p && p.notes).map(norm).join(" "); }
  function hay(p){ return norm([p && p.name, p && p.shortName, p && p.brand, p && p.gender, noteText(p)].join(" ")); }
  function displayName(p){ return text((p && (p.name || p.shortName)) || "Unknown fragrance"); }
  function initials(p){
    var s = text((p && (p.brand || p.name)) || "SV").match(/[A-Za-z0-9]/g) || ["S","V"];
    return s.slice(0,2).join("").toUpperCase();
  }
  function findPerfume(name){
    var key = norm(name), list = allPerfumes();
    if (!key) return null;
    return list.find(function(p){ return norm(p && p.name) === key; })
      || list.find(function(p){ return norm(p && p.shortName) === key; })
      || list.find(function(p){ return norm((p && p.brand) + " " + (p && p.name)) === key; });
  }
  function ownedNames(){
    var out = [];
    function pull(v){
      if (!v) return;
      if (typeof v === "string") { out.push(v); return; }
      if (Array.isArray(v)) { v.forEach(pull); return; }
      if (typeof v === "object") {
        var d = v.name || v.fragranceName || v.fragrance || v.perfume || v.title || v.value || v.label;
        if (d) out.push(d);
      }
    }
    try { if (typeof window.svMC240ReadOwned === "function") pull(window.svMC240ReadOwned()); } catch(e) {}
    try { if (typeof window.getCollection === "function") pull(window.getCollection()); } catch(e) {}
    try { if (!out.length) pull(JSON.parse(localStorage.getItem("sv_collection_v3") || "[]")); } catch(e) {}
    var seen = Object.create(null), clean = [];
    out.forEach(function(name){
      var key = norm(name);
      if (key && !seen[key]) { seen[key] = true; clean.push(text(name)); }
    });
    return clean;
  }
  function ownedPerfumes(){
    var seen = Object.create(null), out = [];
    ownedNames().forEach(function(name){
      var p = findPerfume(name) || { name: name, brand: "My Collection", gender: "Unisex", strength: 7, notes: [] };
      var key = norm(displayName(p));
      if (key && !seen[key]) { seen[key] = true; out.push(p); }
    });
    return out;
  }
  function currentSeason(){
    var month = new Date().getMonth();
    if (month === 11 || month <= 1) return "Winter";
    if (month >= 2 && month <= 4) return "Spring";
    if (month >= 5 && month <= 7) return "Summer";
    return "Autumn";
  }
  function todayKey(){
    var d = new Date();
    return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
  }
  function scoreDetails(a,b){
    try { if (typeof window.svScorePairDetailed === "function") return window.svScorePairDetailed(a,b); } catch(e) {}
    try { if (typeof svScorePairDetailed === "function") return svScorePairDetailed(a,b); } catch(e) {}
    return { score: 62, label: "Good", type: "Blend", ratio: "Start balanced: 1 spray each.", why: "Test this pairing lightly on skin.", season: "All-season", occasion: "Versatile", shared: [] };
  }
  function placement(a,b,info){
    try { if (info && info.placement) return info.placement; } catch(e) {}
    try { if (typeof window.svSprayPlacement === "function") return window.svSprayPlacement(a,b,info && info.score,info && info.occasion); } catch(e) {}
    return "";
  }
  function styleLabel(a,b){
    try { if (typeof window.svStyleDirection === "function") return (window.svStyleDirection(a,b) || {}).label || "Unisex"; } catch(e) {}
    return "Unisex";
  }
  function scenarioScore(a,b,scenario){
    var cfg = SCENARIOS[scenario] || SCENARIOS.auto;
    var h = hay(a) + " " + hay(b);
    var bonus = 0;
    (cfg.keys || []).forEach(function(k){ if (h.indexOf(norm(k)) >= 0) bonus += 3; });
    (cfg.avoid || []).forEach(function(k){ if (h.indexOf(norm(k)) >= 0) bonus -= 5; });
    return Math.max(-18, Math.min(18, bonus));
  }
  function seasonScore(info,scenario){
    var now = currentSeason();
    var target = (SCENARIOS[scenario] && SCENARIOS[scenario].season) || now;
    var s = norm((info && info.season) || "");
    if (!s || s.indexOf("all") >= 0) return 4;
    if (s.indexOf(norm(target)) >= 0) return 8;
    if ((target === "Summer" && (s.indexOf("winter") >= 0 || s.indexOf("autumn") >= 0)) || (target === "Winter" && s.indexOf("summer") >= 0)) return -7;
    return 0;
  }
  function applyContext(a,b,info,scenario){
    var score = Number((info && info.score) || 62);
    var adjusted = Math.max(45, Math.min(96, Math.round(score + seasonScore(info,scenario) + scenarioScore(a,b,scenario))));
    var label = adjusted >= 92 ? "Excellent" : adjusted >= 78 ? "Good" : adjusted >= 62 ? "Experimental" : "Risky";
    return Object.assign({}, info, {
      score: adjusted,
      label: label,
      styleLabel: styleLabel(a,b),
      placement: placement(a,b,info),
      scenario: (SCENARIOS[scenario] || SCENARIOS.auto).label
    });
  }
  function scoreSingle(p,scenario){
    var cfg = SCENARIOS[scenario] || SCENARIOS.auto;
    var h = hay(p), s = Number((p && p.strength) || 7), score = 58 + Math.min(14, s);
    (cfg.keys || []).forEach(function(k){ if (h.indexOf(norm(k)) >= 0) score += 4; });
    (cfg.avoid || []).forEach(function(k){ if (h.indexOf(norm(k)) >= 0) score -= 8; });
    if (scenario === "gym" && s >= 8) score -= 10;
    if ((scenario === "office" || scenario === "gym") && s <= 7) score += 6;
    if (scenario === "winter" && s >= 8) score += 4;
    if (scenario === "summer" && (h.indexOf("citrus") >= 0 || h.indexOf("fresh") >= 0)) score += 8;
    return Math.max(45, Math.min(94, Math.round(score)));
  }
  function cacheKey(){
    return ownedNames().map(norm).sort().join("|") + "::" + currentSeason();
  }
  function computePairs(done){
    var key = cacheKey();
    if (pairCache.key === key && pairCache.rows) { done(pairCache.rows.slice()); return; }
    var owned = ownedPerfumes();
    if (owned.length < 2) { pairCache = { key: key, rows: [] }; done([]); return; }
    var rows = [], i = 0, j = 1, token = ++renderToken;
    function step(){
      if (token !== renderToken) return;
      var started = Date.now(), n = owned.length;
      while (i < n - 1 && Date.now() - started < 18) {
        var a = owned[i], b = owned[j], info = scoreDetails(a,b);
        rows.push({ a: a, b: b, base: info, info: applyContext(a,b,info,"auto") });
        j++;
        if (j >= n) { i++; j = i + 1; }
      }
      if (i < n - 1) { setTimeout(step, 0); return; }
      rows.sort(function(x,y){ return y.info.score - x.info.score; });
      pairCache = { key: key, rows: rows.slice(0, 60) };
      done(pairCache.rows.slice());
    }
    step();
  }
  function pickLayerOfDay(rows){
    var pool = rows.slice(0, Math.min(8, rows.length));
    if (!pool.length) return null;
    var seed = todayKey().split("").reduce(function(a,c){ return ((a * 31) + c.charCodeAt(0)) >>> 0; }, 7);
    return pool[seed % pool.length];
  }
  function homeText(key,value){
    var el = $('[data-sv3176-home-text="'+key+'"]');
    if (el) el.textContent = value;
  }
  function homeMeta(key,value){
    var el = $('[data-sv3176-home-meta="'+key+'"]');
    if (el) el.textContent = value;
  }
  function shortRatio(value){
    var ratio = text(value).replace(/\s+/g," ").trim();
    if (!ratio) return "Spray ratio ready.";
    if (ratio.length <= 82) return ratio;
    return ratio.slice(0,79).replace(/\s+\S*$/,"") + "...";
  }
  function updateDailyPreview(row){
    if (!row) return;
    var info = row.info || applyContext(row.a,row.b,row.base || scoreDetails(row.a,row.b),"auto");
    $$("[data-sv-daily-type]").forEach(function(el){ el.textContent = info.score + "/100"; });
    $$("[data-sv-daily-text]").forEach(function(el){ el.textContent = displayName(row.a) + " + " + displayName(row.b); });
    $$("[data-sv-daily-meta]").forEach(function(el){ el.textContent = (info.occasion || "Today") + " | " + (info.ratio || "Start balanced: 1 spray each."); });
  }
  function refreshHomePreview(){
    var owned = ownedPerfumes();
    if (!owned.length) {
      $$("[data-sv-daily-type]").forEach(function(el){ el.textContent = "Collection"; });
      $$("[data-sv-daily-text]").forEach(function(el){ el.textContent = "Add bottles to unlock personal recommendations."; });
      $$("[data-sv-daily-meta]").forEach(function(el){ el.textContent = "Best Layers and Layer of the Day use My Collection only."; });
      homeText("today","Unlocks after you add two bottles.");
      homeText("best","Ranks layers from bottles you own.");
      homeText("wear","Choose office, date night, gym and more.");
      homeMeta("today","Owned only. No fake recommendation.");
      homeMeta("best","Add 2+ bottles to calculate scores.");
      homeMeta("wear","Works after My Collection has scents.");
      return;
    }
    if (owned.length === 1) {
      var p = owned[0], singleScore = scoreSingle(p,"auto");
      $$("[data-sv-daily-type]").forEach(function(el){ el.textContent = singleScore + "/100"; });
      $$("[data-sv-daily-text]").forEach(function(el){ el.textContent = displayName(p); });
      $$("[data-sv-daily-meta]").forEach(function(el){ el.textContent = "Single scent from My Collection."; });
      homeText("today","Add one more bottle to unlock layering.");
      homeText("best","Needs two owned fragrances.");
      homeText("wear","Best single today: " + displayName(p) + ".");
      homeMeta("today","Current single score: " + singleScore + "/100.");
      homeMeta("best","Layer scoring starts at 2 bottles.");
      homeMeta("wear","Fast single-scent fallback is ready.");
      return;
    }
    computePairs(function(rows){
      if (!rows.length) return;
      var today = pickLayerOfDay(rows) || rows[0], best = rows[0];
      updateDailyPreview(today);
      homeText("today",displayName(today.a) + " + " + displayName(today.b) + " | " + today.info.score + "/100");
      homeText("best","Top score " + best.info.score + "/100 from " + owned.length + " bottles.");
      homeText("wear","Office, date night, gym and more are ready.");
      homeMeta("today",(today.info.occasion || "Today") + " | " + shortRatio(today.info.ratio));
      homeMeta("best","Best: " + displayName(best.a) + " + " + displayName(best.b) + ".");
      homeMeta("wear",currentSeason() + " aware. Tap to choose the occasion.");
    });
  }
  function showScreen(){
    try {
      document.querySelectorAll(".screen").forEach(function(s){ s.classList.remove("active"); });
      var p = $("#personal"); if (p) p.classList.add("active");
      window.scrollTo(0,0);
    } catch(e) {}
  }
  function shell(){
    var host = $("#personal");
    if (!host) return null;
    host.innerHTML = '<div class="topbar"><div class="screenTitle">Personal Picks</div><button class="btn btn2 back" onclick="show(\'home\')">Back</button></div>' +
      '<div class="sv3176Shell">' +
        '<section class="sv3176Hero"><div><div class="sv3176Kicker">Scent Viking</div><div class="sv3176Title">Your fragrance assistant.</div><div class="sv3176Text">Recommendations from bottles you already own. Calculated only when opened, so the app stays quick.</div></div><div class="sv3176Season">'+esc(currentSeason())+'</div><div class="sv3176Build">'+esc(BUILD)+'</div></section>' +
        '<section class="sv3176Card"><div class="sv3176ModeGrid"><button class="sv3176Mode" data-sv3176-mode="today">Layer of the Day</button><button class="sv3176Mode" data-sv3176-mode="best">Best Layers</button><button class="sv3176Mode" data-sv3176-mode="wear">Wear Today</button></div><div class="sv3176ScenarioWrap" data-sv3176-scenarios hidden></div></section>' +
        '<section class="sv3176Card"><div data-sv3176-output><div class="sv3176Empty">Choose a recommendation path.</div></div></section>' +
      '</div>';
    return host;
  }
  function loading(message){
    var out = $("[data-sv3176-output]");
    if (out) out.innerHTML = '<div class="sv3176Empty"><strong>'+esc(message || "Finding your best options...")+'</strong><br>Using your collection only.</div>';
  }
  function emptyOwned(){
    return '<div class="sv3176Empty"><strong>Add at least two fragrances.</strong><br>Best Layers and Layer of the Day work from My Collection, so add bottles first.</div>';
  }
  function renderModes(){
    $$("[data-sv3176-mode]").forEach(function(btn){ btn.classList.toggle("active", btn.getAttribute("data-sv3176-mode") === state.mode); });
  }
  function renderScenarioPicker(){
    var box = $("[data-sv3176-scenarios]");
    if (!box) return;
    box.hidden = state.mode !== "wear";
    if (box.hidden) return;
    box.innerHTML = Object.keys(SCENARIOS).map(function(key){
      return '<button type="button" class="sv3176Scenario'+(state.scenario===key?' active':'')+'" data-sv3176-scenario="'+esc(key)+'">'+esc(SCENARIOS[key].label)+'</button>';
    }).join("");
  }
  function card(row,index,tag){
    var info = row.info || applyContext(row.a,row.b,row.base || scoreDetails(row.a,row.b),state.scenario);
    var shared = arr(info.shared).slice(0,4).join(", ") || "Complementary notes";
    return '<article class="sv3176Rec">' +
      '<div class="sv3176RecTop"><div class="sv3176Bottle">'+esc(initials(row.a))+'</div><div><div class="sv3176Pair">'+esc(displayName(row.a))+' + '+esc(displayName(row.b))+'</div><div class="sv3176Meta">#'+esc(index + 1)+' | '+esc(tag || info.scenario || "Recommendation")+'</div></div><div class="sv3176Score">'+esc(info.score)+'</div></div>' +
      '<div class="sv3176Pills"><span>'+esc(info.label || "Good")+'</span><span>'+esc(info.type || "Blend")+'</span><span>'+esc(info.styleLabel || "Unisex")+'</span><span>'+esc(info.season || currentSeason())+'</span><span>'+esc(info.occasion || "Versatile")+'</span></div>' +
      '<div class="sv3176Grid"><div><strong>Spray ratio</strong><br>'+esc(info.ratio || "Start balanced: 1 spray each.")+'</div><div><strong>Bridge notes</strong><br>'+esc(shared)+'</div></div>' +
      (info.placement ? '<div class="sv3176Why"><strong>Where to spray:</strong> '+esc(info.placement)+'</div>' : '') +
      '<div class="sv3176Why"><strong>Why it works:</strong> '+esc(info.why || "This pairing fits your collection and today&apos;s context.")+'</div>' +
      '<div class="sv3176Actions"><button type="button" class="sv3176Action primary" data-sv3176-recipe="1" data-a="'+attr(displayName(row.a))+'" data-b="'+attr(displayName(row.b))+'" data-score="'+esc(info.score)+'">Recipe</button><button type="button" class="sv3176Action" data-sv3176-save="1" data-a="'+attr(displayName(row.a))+'" data-b="'+attr(displayName(row.b))+'" data-score="'+esc(info.score)+'">Save</button><button type="button" class="sv3176Action" data-sv3176-share="1" data-a="'+attr(displayName(row.a))+'" data-b="'+attr(displayName(row.b))+'" data-score="'+esc(info.score)+'">Share</button></div><div class="sv3176Toast" data-sv3176-toast></div>' +
    '</article>';
  }
  function singleCard(p,score,scenario){
    return '<article class="sv3176Rec"><div class="sv3176RecTop"><div class="sv3176Bottle">'+esc(initials(p))+'</div><div><div class="sv3176Pair">'+esc(displayName(p))+'</div><div class="sv3176Meta">'+esc((p.brand || "My Collection") + " | " + (SCENARIOS[scenario] || SCENARIOS.auto).label)+'</div></div><div class="sv3176Score">'+esc(score)+'</div></div><div class="sv3176Pills"><span>Single scent</span><span>'+esc(p.gender || "Unisex")+'</span><span>Strength '+esc(p.strength || 7)+'/10</span></div><div class="sv3176Why"><strong>Why it fits:</strong> This is the cleanest option from your collection for this moment. Use it alone if you want lower risk and faster wear.</div></article>';
  }
  function topControls(){
    return '<div class="sv3176LimitRow"><button class="sv3176Limit'+(state.limit===5?' active':'')+'" data-sv3176-limit="5">Top 5</button><button class="sv3176Limit'+(state.limit===10?' active':'')+'" data-sv3176-limit="10">Top 10</button><button class="sv3176Limit'+(state.limit===20?' active':'')+'" data-sv3176-limit="20">Top 20</button></div>';
  }
  function renderBest(){
    loading("Ranking Best Layers...");
    computePairs(function(rows){
      var out = $("[data-sv3176-output]"); if (!out) return;
      if (!rows.length) { out.innerHTML = emptyOwned(); return; }
      out.innerHTML = '<div class="sv3176SectionTop"><div><div class="sv3176Kicker">Best Layers From My Collection</div><div class="sv3176Sub">Sorted by score using only owned fragrances.</div></div></div>' + topControls() + rows.slice(0,state.limit).map(function(row,i){ return card(row,i,"Best layer"); }).join("");
    });
  }
  function renderLayerOfDay(){
    loading("Choosing Layer of the Day...");
    computePairs(function(rows){
      var out = $("[data-sv3176-output]"); if (!out) return;
      if (!rows.length) { out.innerHTML = emptyOwned(); return; }
      var row = pickLayerOfDay(rows) || rows[0];
      out.innerHTML = '<div class="sv3176SectionTop"><div><div class="sv3176Kicker">Layer of the Day</div><div class="sv3176Sub">'+esc(currentSeason())+' pick from your collection.</div></div></div>' + card(row,0,"Today");
    });
  }
  function renderWear(){
    loading("Finding what to wear...");
    var owned = ownedPerfumes();
    var out = $("[data-sv3176-output]"); if (!out) return;
    if (!owned.length) { out.innerHTML = '<div class="sv3176Empty"><strong>Add a few fragrances.</strong><br>Wear Today works best after you build My Collection.</div>'; return; }
    computePairs(function(rows){
      var scenario = state.scenario || "auto";
      var rankedPairs = rows.map(function(row){
        return { a: row.a, b: row.b, base: row.base, info: applyContext(row.a,row.b,row.base || scoreDetails(row.a,row.b),scenario) };
      }).sort(function(a,b){ return b.info.score - a.info.score; });
      var singles = owned.map(function(p){ return { p:p, score:scoreSingle(p,scenario) }; }).sort(function(a,b){ return b.score - a.score; });
      var html = '<div class="sv3176SectionTop"><div><div class="sv3176Kicker">What Should I Wear Today?</div><div class="sv3176Sub">'+esc((SCENARIOS[scenario] || SCENARIOS.auto).label)+' recommendation from your collection.</div></div></div>';
      if (rankedPairs[0] && scenario !== "gym") html += card(rankedPairs[0],0,(SCENARIOS[scenario] || SCENARIOS.auto).label);
      if (singles[0]) html += '<div class="sv3176Kicker sv3176SoloKicker">Low-risk single scent</div>' + singleCard(singles[0].p,singles[0].score,scenario);
      out.innerHTML = html;
    });
  }
  function render(){
    renderModes();
    renderScenarioPicker();
    if (state.mode === "today") return renderLayerOfDay();
    if (state.mode === "wear") return renderWear();
    return renderBest();
  }
  function toast(btn,message){
    var rec = btn && btn.closest ? btn.closest(".sv3176Rec") : null;
    var el = rec && rec.querySelector("[data-sv3176-toast]");
    if (!el) return;
    el.textContent = message;
    el.style.display = "block";
    clearTimeout(el.__sv3176Timer);
    el.__sv3176Timer = setTimeout(function(){ el.style.display = "none"; }, 1800);
  }
  function openRecipe(a,b,score){
    try {
      var proxy = document.createElement("button");
      proxy.type = "button"; proxy.hidden = true;
      proxy.setAttribute("data-sv312-recipe","1");
      proxy.setAttribute("data-a", attr(a));
      proxy.setAttribute("data-b", attr(b));
      proxy.setAttribute("data-score", text(score || 0));
      document.body.appendChild(proxy); proxy.click();
      setTimeout(function(){ try { proxy.remove(); } catch(e) {} }, 0);
    } catch(e) {}
  }
  document.addEventListener("click", function(event){
    var mode = event.target && event.target.closest ? event.target.closest("[data-sv3176-mode]") : null;
    var limit = event.target && event.target.closest ? event.target.closest("[data-sv3176-limit]") : null;
    var scenario = event.target && event.target.closest ? event.target.closest("[data-sv3176-scenario]") : null;
    var recipe = event.target && event.target.closest ? event.target.closest("[data-sv3176-recipe]") : null;
    var save = event.target && event.target.closest ? event.target.closest("[data-sv3176-save]") : null;
    var share = event.target && event.target.closest ? event.target.closest("[data-sv3176-share]") : null;
    if (mode) { event.preventDefault(); state.mode = mode.getAttribute("data-sv3176-mode") || "best"; render(); return; }
    if (limit) { event.preventDefault(); state.limit = Number(limit.getAttribute("data-sv3176-limit")) || 5; renderBest(); return; }
    if (scenario) { event.preventDefault(); state.scenario = scenario.getAttribute("data-sv3176-scenario") || "auto"; render(); return; }
    var action = recipe || save || share;
    if (!action) return;
    event.preventDefault();
    var a = unattr(action.getAttribute("data-a") || ""), b = unattr(action.getAttribute("data-b") || ""), score = Number(action.getAttribute("data-score") || 0);
    if (recipe) { openRecipe(a,b,score); return; }
    if (save) { try { if (typeof window.saveCombo === "function") { window.saveCombo(a,b,score); toast(save,"Saved to Layering Vault."); return; } } catch(e) {} toast(save,"Could not save."); return; }
    if (share) { try { if (typeof window.shareCombo === "function") { window.shareCombo(a,b,score); toast(share,"Share opened."); return; } } catch(e) {} toast(share,"Share unavailable."); return; }
  }, true);
  window.sv3176OpenPersonal = function(mode){
    state.mode = mode || state.mode || "best";
    showScreen();
    shell();
    setTimeout(render, 20);
  };
  window.sv3176RefreshHomePreview = refreshHomePreview;
})();

