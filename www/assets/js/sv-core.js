console.log('BOOT 7');
window.svShow = function(id){
  try {
    document.querySelectorAll(".screen").forEach(function(s){ s.classList.remove("active"); });
    var el = document.getElementById(id);
    if (el) el.classList.add("active");
    window.scrollTo(0, 0);
  } catch(e) {}
};

/* source: sv358-daily-scent */
/* Build 3.1.314 Layering Engine V2 */
(function(){
  "use strict";
  var items = [
    {type:"Quote", text:"A good layer should feel like a familiar room with one new candle burning.", meta:"Scent Viking thought"},
    {type:"Fact", text:"The word perfume comes from the Latin per fumum, meaning through smoke.", meta:"Fragrance history"},
    {type:"Note", text:"Bergamot is the sparkle in many fresh colognes: bright, bitter citrus that lifts heavier notes.", meta:"Top note"},
    {type:"Quote", text:"The best compliment scent is not always the loudest. Sometimes it is the one people want to lean into.", meta:"Wearability"},
    {type:"Fact", text:"Ancient Egyptians used aromatic oils, resins and balms in ritual, grooming and burial practice.", meta:"Fragrance history"},
    {type:"Note", text:"Amber in perfumery is usually an accord, often built from resin, vanilla, benzoin or labdanum.", meta:"Warm accord"},
    {type:"Quote", text:"Layering works best when one scent leads and the other adds atmosphere.", meta:"Layering rule"},
    {type:"Fact", text:"Grasse became a perfume center after scented leather gloves helped connect tanning and fragrance craft.", meta:"French perfume history"},
    {type:"Note", text:"Orris, the perfume material from iris root, is prized for a powdery, elegant and buttery softness.", meta:"Luxury material"},
    {type:"Quote", text:"A sharp citrus can wake up vanilla. A little smoke can make sweetness feel dressed up.", meta:"Layering idea"},
    {type:"Fact", text:"Eau de Cologne became famous in the 18th century as a bright citrus-aromatic style.", meta:"Classic style"},
    {type:"Note", text:"Oud comes from agarwood, a resin-rich wood prized for dark, smoky and woody depth.", meta:"Base note"},
    {type:"Quote", text:"If two strong scents are fighting, lower the sprays before changing the pairing.", meta:"Practical tip"},
    {type:"Fact", text:"Kyphi was an ancient Egyptian incense blend associated with temples, ritual and evening burning.", meta:"Ancient aroma"},
    {type:"Note", text:"Musk often acts like soft focus in a fragrance, smoothing edges and helping notes sit closer to skin.", meta:"Texture note"},
    {type:"Quote", text:"A great evening blend should have contrast: something smooth, something bright, something with a shadow.", meta:"Blend mood"},
    {type:"Fact", text:"Many classic fragrances are built like music: top notes, heart notes and base notes unfold over time.", meta:"Perfume structure"},
    {type:"Note", text:"Leather notes can feel smoky, suede-like, dry or polished depending on what they are paired with.", meta:"Dark note"},
    {type:"Quote", text:"When in doubt, test on paper first. Skin tells the truth later.", meta:"Testing tip"},
    {type:"Fact", text:"Base notes are the slowest to fade and often shape what remains after the first hour.", meta:"Drydown"},
    {type:"Note", text:"Vanilla can soften spice, deepen amber and make woody scents feel warmer without always becoming sugary.", meta:"Layering note"}
  ];
  function todayIndex(){
    var d = new Date();
    return Math.floor(new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / 86400000);
  }
  function render(){
    var item = items[todayIndex() % items.length];
    document.querySelectorAll("[data-sv-daily-type]").forEach(function(el){ el.textContent = item.type; });
    document.querySelectorAll("[data-sv-daily-text]").forEach(function(el){ el.textContent = item.text; });
    document.querySelectorAll("[data-sv-daily-meta]").forEach(function(el){ el.textContent = item.meta; });
  }
  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", render);
  else render();
  window.sv358RenderDailyScent = render;
})();

/* source: let perfumes = [{"brand":"Afnan","name":"Afnan 9AM","shortName":"9AM", */
const strongNotes = ["oud","tobacco","leather","incense","smoky","cognac","rum","honey","saffron"];
const badCombos = [["oud","citrus"],["tobacco","fresh"],["smoky","sweet"],["marine","oud"],["leather","tropical"]];

function show(id) {
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  document.getElementById(id).classList.add("active");
  if (id === "recipes") renderRecipes();
  if (id === "saved") renderSaved();
  if (id === "collection") renderCollection();
  if (id === "brands") renderBrandLibrary();
  if (id === "blend") initBlendSelectors();
  if (id === "home" && typeof svWeatherLoad === 'function') {
    setTimeout(function(){ try { svWeatherLoad(); } catch(e) { console.error('Weather load:', e); } }, 200);
  }
}

let svBrandCache = null;
let svBrandCountCache = null;
function svBuildBrandCaches() {
  if (svBrandCache && svBrandCountCache) return { brands: svBrandCache, counts: svBrandCountCache };
  const seen = Object.create(null);
  const counts = Object.create(null);
  perfumes.forEach(p => {
    const brand = (p && p.brand) || "Other";
    counts[brand] = (counts[brand] || 0) + 1;
    seen[brand] = true;
  });
  svBrandCache = Object.keys(seen).sort();
  svBrandCountCache = counts;
  return { brands: svBrandCache, counts: svBrandCountCache };
}
function brands() { return svBuildBrandCaches().brands.slice(); }

function init() {
  try {
    const counter = document.getElementById("counter");
    if (counter) counter.innerText = perfumes.length + " fragrances | " + brands().length + " brands";

    const brand = document.getElementById("brand");
    if (brand) {
      brand.innerHTML = '<option value="">All brands</option>';
      brands().forEach(b => {
        const o = document.createElement("option");
        o.value = b;
        o.textContent = b;
        brand.appendChild(o);
      });
    }

    const bl = document.getElementById("brandLibrarySelect");
    if (bl) {
      bl.innerHTML = "";
      brands().forEach(b => {
        const count = svBuildBrandCaches().counts[b] || 0;
        const o = document.createElement("option");
        o.value = b;
        o.textContent = b + " (" + count + ")";
        bl.appendChild(o);
      });
    }

    if (document.getElementById("brand") && document.getElementById("gender") && document.getElementById("scent")) {
      fillScents();
    }
    if (typeof initCollectionBrandSelect === "function") initCollectionBrandSelect();
  } catch (e) {
    console.error("Scent Viking startup init error", e);
  }

  setTimeout(() => {
    const splash = document.getElementById("splash");
    if (splash) splash.classList.add("hide");
  }, 350);
}

function fillScents() {
  const brandEl = document.getElementById("brand");
  const genderEl = document.getElementById("gender");
  const s = document.getElementById("scent");
  if (!brandEl || !genderEl || !s) return;
  const brand = brandEl.value;
  const gender = genderEl.value;
  s.innerHTML = '<option value="">Select fragrance</option>';

  let list = perfumes.filter(p => (!brand || p.brand === brand) && (!gender || p.gender === gender));
  let fallbackText = "";

  // UX fix: if a brand is selected but category is too narrow, show the brand anyway.
  // Example: Argos is mostly Unisex, so Men + Argos should not look empty.
  if (brand && gender && list.length === 0) {
    list = perfumes.filter(p => p.brand === brand);
    fallbackText = "Showing all " + brand + " fragrances because none matched " + gender + ".";
  }

  list.forEach(p => {
    const o = document.createElement("option");
    o.value = p.name;
    o.textContent = brand ? (p.shortName || p.name.replace(brand + " ", "")) : p.name;
    s.appendChild(o);
  });

  const result = document.getElementById("findResult");
  if (list.length === 0) {
    result.innerHTML = "<div class='empty'>No fragrances found. Try All categories or another brand.</div>";
  } else {
    result.innerHTML =
      "<div class='small gold' style='margin-top:14px;'>" +
      list.length + " fragrances available" +
      (fallbackText ? "<br>" + fallbackText : "") +
      "</div>";
  }
}

function scorePair(a,b) {
  const shared = a.notes.filter(n => b.notes.includes(n));
  const sharedRatio = weightedSharedRatio(a,b);
  let score = 5;

  score += Math.round(sharedRatio * 5);

  const type = layerType(a,b);
  if (type === "Boost") score += 1;
  if (type === "Amplify") score += 1;
  if (type === "Twist") score -= 1;

  if (shared.some(n => strongNotes.includes(n))) score += 1;
  if (Math.abs((a.strength || 7) - (b.strength || 7)) >= 3) score -= 1;

  if (badCombos.some(pair => (a.notes.includes(pair[0]) && b.notes.includes(pair[1])) || (a.notes.includes(pair[1]) && b.notes.includes(pair[0])))) score -= 2;

  return Math.max(1, Math.min(10, Math.round(score)));
}


function brandInitials(name) {
  const p = perfumes.find(x => x.name === name);
  const brand = p ? (p.brand || name) : name;
  return brand.split(" ").map(w => w[0]).join("").slice(0,2).toUpperCase();
}

function fragranceThumb(name) {
  const p = perfumes.find(x => x.name === name);
  if (p && p.image) {
    return "<div class='fragThumb'><img src='" + p.image + "' alt=''></div>";
  }
  return "<div class='fragThumb'>" + brandInitials(name) + "</div>";
}


function noteGroup(note) {
  const groups = {
    sweet:["vanilla","sweet","caramel","honey","chocolate","cacao","toffee","marshmallow","praline","dates","pear","apple","fruity","cherry","strawberry","lychee","mango","pineapple","sugar","candy"],
    fresh:["fresh","citrus","marine","mint","green","clean","tea","bergamot","lemon","orange","lime","musk","soapy","aquatic"],
    spicy:["spice","pepper","cardamom","cinnamon","ginger","saffron","clove"],
    woody:["woody","oud","sandalwood","cedar","vetiver","patchouli","earthy","moss"],
    dark:["oud","tobacco","leather","incense","smoky","dark","rum","cognac","whiskey"],
    floral:["rose","floral","jasmine","tuberose","white floral","orange blossom","iris","violet"]
  };

  for (const [group, notes] of Object.entries(groups)) {
    if (notes.includes(note)) return group;
  }
  return "other";
}

function profileGroups(notes) {
  const out = {};
  notes.forEach(n => {
    const g = noteGroup(n);
    out[g] = (out[g] || 0) + 1;
  });
  return out;
}

function dominantGroup(notes) {
  const g = profileGroups(notes);
  return Object.entries(g).sort((a,b) => b[1] - a[1])[0]?.[0] || "other";
}

function noteWeight(note) {
  // Common notes should not make every blend look like a Boost.
  if (["vanilla","amber","musk","sweet","woody","fresh"].includes(note)) return 0.45;
  if (["oud","leather","tobacco","incense","rose","coffee","cherry","saffron"].includes(note)) return 1.25;
  return 1;
}

function weightedSharedRatio(a,b) {
  const shared = a.notes.filter(n => b.notes.includes(n));
  const unique = [...new Set(a.notes.concat(b.notes))];
  const sharedScore = shared.reduce((sum,n) => sum + noteWeight(n), 0);
  const totalScore = unique.reduce((sum,n) => sum + noteWeight(n), 0);
  return totalScore ? sharedScore / totalScore : 0;
}

function layerType(a,b) {
  const shared = a.notes.filter(n => b.notes.includes(n));
  const sharedRatio = weightedSharedRatio(a,b);

  const da = dominantGroup(a.notes);
  const db = dominantGroup(b.notes);

  const opposite =
    (da === "fresh" && (db === "dark" || db === "sweet")) ||
    (db === "fresh" && (da === "dark" || da === "sweet")) ||
    (da === "floral" && db === "dark") ||
    (db === "floral" && da === "dark") ||
    (da === "sweet" && db === "fresh") ||
    (db === "sweet" && da === "fresh");

  if (sharedRatio >= 0.60 && da === db && shared.length >= 3) return "Boost";
  if (sharedRatio >= 0.32) return "Amplify";
  if (opposite) return "Twist";
  return "Contrast";
}

function layerWhy(a,b,type,shared) {
  const da = dominantGroup(a.notes);
  const db = dominantGroup(b.notes);

  if (type === "Boost") {
    return "This should make the main idea stronger, not change it much. The shared notes are " + shared.join(", ") + ".";
  }
  if (type === "Amplify") {
    return "This looks like a good lift. It keeps the original vibe, but adds more shape and depth.";
  }
  if (type === "Twist") {
    return "This will probably change the scent quite a bit. Start with one spray each and see if the contrast works on skin.";
  }
  return "This is more of a contrast idea. It can be interesting, but I would test it lightly before wearing it out.";
}

function bestLayers(onlyCollection=false) {
  const name = document.getElementById("scent").value;
  const scent = perfumes.find(p => p.name === name);
  if (!scent) {
    document.getElementById("findResult").innerHTML = "<div class='empty'>Choose a fragrance first.</div>";
    return;
  }
  let pool = onlyCollection ? collectionPerfumes() : perfumes;
  if (onlyCollection && pool.length < 2) {
    document.getElementById("findResult").innerHTML = "<div class='empty'>Add at least 2 fragrances to My Collection first.</div>";
    return;
  }

  const list = pool.filter(p => p.name !== scent.name)
    .map(p => ({...p, layerScore:scorePair(scent,p)}))
    .sort((a,b) => b.layerScore - a.layerScore || b.strength - a.strength)
    .slice(0,5);

  document.getElementById("findResult").innerHTML =
    (onlyCollection ? "<div class='small gold' style='margin-top:14px;'>Showing matches from My Collection only</div>" : "") +
    list.map(m => {
    const shared = scent.notes.filter(n => m.notes.includes(n));
    const ratio = typeof svSprayRatio === "function" ? svSprayRatio(scent, m, m.layerScore * 10) : (m.layerScore >= 8 ? "Start 2:1. Use more of the softer scent and less of the louder one." : "Start 1:1 on skin.");
    const lType = layerType(scent, m);
    const whyText = layerWhy(scent, m, lType, shared);
    return "<div class='match'>" +
      "<div class='resultHeader'><div class='fragRow'>" + fragranceThumb(m.name) + "<div class='fragText'><div class='matchName'>" + m.name + "</div><div class='small'>" + (m.brand || "") + "</div></div></div><div class='score'>" + m.layerScore + "/10</div></div>" +
      "<span class='pill'>" + lType + "</span>" +
      "<span class='pill'>AI Suggested</span>" +
      "<span class='pill'>" + approvalStatus(scent.name,m.name) + "</span>" +
      "<div class='why'><strong>My take:</strong> " + whyText + "</div>" +
      "<div class='small'><strong>Ratio:</strong> " + ratio + "</div>" +
      "<div class='btnRow'><button class='btn btn2' onclick='saveCombo(`" + scent.name + "`,`" + m.name + "`," + m.layerScore + ")'>Save</button><button class='btn btn2' onclick='openShareCard(`" + scent.name + "`,`" + m.name + "`," + m.layerScore + ",`" + lType + "`,`" + whyText + "`,`" + ratio + "`)'>Share</button></div>" +
      "<div class='btnRow'><button class='btn btn2' onclick='toggleSVApproved(`" + scent.name + "`,`" + m.name + "`)'>SV Tested</button></div>" +
    "</div>";
  }).join("");
}

function renderRecipes() {
  const cat = document.getElementById("recipeCat").value;
  const q = document.getElementById("recipeSearch").value.toLowerCase().trim();
  const list = recipes.filter(r => (!cat || r.category === cat) && (!q || (r.title + " " + r.a + " " + r.b + " " + r.vibe + " " + r.use).toLowerCase().includes(q)));
  document.getElementById("recipeList").innerHTML =
    "<div class='small gold' style='margin-top:14px;'>" + list.length + " recipes found</div>" +
    list.map(r => "<div class='match'>" +
      "<div class='resultHeader'><div class='fragText'><div class='matchName'>" + r.title + "</div><div class='recipePair fragRow'>" + fragranceThumb(r.a) + fragranceThumb(r.b) + "<div class='small'>" + r.a + " + " + r.b + "</div></div></div><div class='score'>" + r.score + "/10</div></div>" +
      "<span class='pill'>" + r.category + "</span>" +
      "<span class='pill'>" + approvalStatus(r.a,r.b) + "</span>" +
      "<span class='pill'>AI Suggested</span>" +
      "<div class='why'><strong>My take:</strong> " + r.vibe + "</div>" +
      "<div class='small'><strong>Ratio:</strong> " + r.ratio + "</div>" +
      "<div class='small'><strong>Use:</strong> " + r.use + "</div>" +
      "<div class='btnRow'><button class='btn btn2' onclick='saveCombo(`" + r.a + "`,`" + r.b + "`," + r.score + ")'>Save</button></div>" +
    "</div>").join("");
}

function renderBrandLibrary() {
  const searchEl = document.getElementById("brandSearch");
  const q = searchEl ? searchEl.value.toLowerCase().trim() : "";
  const selectedBrand = document.getElementById("brandLibrarySelect").value || brands()[0];

  let list = perfumes.filter(p => {
    const text = ((p.brand || "") + " " + p.name + " " + (p.shortName || "") + " " + (p.notes || []).join(" ")).toLowerCase();
    if (q) return text.includes(q);
    return p.brand === selectedBrand;
  }).sort((a,b) => (a.brand + a.name).localeCompare(b.brand + b.name));

  const title = q ? (list.length + " matches") : (list.length + " fragrances under " + selectedBrand);
  document.getElementById("brandLibrary").innerHTML =
    "<div class='small gold' style='margin-top:12px;'>" + title + "</div>" +
    list.map(p => "<div class='match'><div class='matchName'>" + (p.shortName || p.name.replace((p.brand || '') + " ", "")) + "</div><div class='small'>" + (p.brand || "Other") + " · " + (p.gender || "Unisex") + " · Strength " + (p.strength || 7) + "/10 · " + (p.notes || []).join(", ") + "</div></div>").join("");
}


function comboKey(a,b) {
  return [a,b].sort().join(" + ");
}

function approvalStatus(a,b) {
  const approved = JSON.parse(localStorage.getItem("sv_approved") || "[]");
  return approved.includes(comboKey(a,b)) ? "Scent Viking Tested" : "AI Suggested";
}

function toggleSVApproved(a,b) {
  let approved = JSON.parse(localStorage.getItem("sv_approved") || "[]");
  const key = comboKey(a,b);
  if (approved.includes(key)) {
    approved = approved.filter(x => x !== key);
  } else {
    approved.unshift(key);
  }
  localStorage.setItem("sv_approved", JSON.stringify(approved));
  renderSaved();
  alert(approved.includes(key) ? "Marked as Scent Viking Tested." : "Removed Scent Viking Tested.");
}

function exportSaved() {
  const data = {
    saved: JSON.parse(localStorage.getItem("sv_saved") || "[]"),
    approved: JSON.parse(localStorage.getItem("sv_approved") || "[]")
  };
  const text = JSON.stringify(data, null, 2);
  navigator.clipboard.writeText(text).then(() => alert("Saved data copied."));
}

function toggleImportBox() {
  const el = document.getElementById("importArea");
  el.style.display = el.style.display === "none" ? "block" : "none";
}

function importSaved() {
  try {
    const data = JSON.parse(document.getElementById("importText").value);
    function repair(v){ return typeof v === 'string' ? v.replace(/\uFFFD/g, '\u00B7') : v; }
    if (Array.isArray(data.saved)) {
      data.saved = data.saved.map(function(item){ if (item && typeof item === 'object') { for (var k in item) item[k] = repair(item[k]); } return item; });
      localStorage.setItem("sv_saved", JSON.stringify(data.saved));
    }
    if (Array.isArray(data.approved)) {
      data.approved = data.approved.map(function(item){ if (item && typeof item === 'object') { for (var k in item) item[k] = repair(item[k]); } return item; });
      localStorage.setItem("sv_approved", JSON.stringify(data.approved));
    }
    renderSaved();
    alert("Imported.");
  } catch(e) {
    alert("Import failed. Check the JSON.");
  }
}

function saveCombo(a,b,score) {
  const saved = JSON.parse(localStorage.getItem("sv_saved") || "[]");
  saved.unshift({a,b,score,date:new Date().toLocaleDateString()});
  localStorage.setItem("sv_saved", JSON.stringify(saved.slice(0,100)));
  alert("Saved.");
}

function renderSaved() {
  const saved = JSON.parse(localStorage.getItem("sv_saved") || "[]");
  document.getElementById("savedList").innerHTML = saved.map(s =>
    "<div class='match'><div class='resultHeader'><div class='matchName'>" + s.a + " + " + s.b + "<div class='small'>" + s.date + "</div></div><div class='score'>" + s.score + "/10</div></div>" +
    "<span class='pill'>" + approvalStatus(s.a,s.b) + "</span>" +
    "<div class='btnRow'><button class='btn btn2' onclick='toggleSVApproved(`" + s.a + "`,`" + s.b + "`)'>Toggle SV Tested</button></div></div>"
  ).join("") || "<div class='empty'>No saved combos yet.</div>";
}

function clearSaved() { localStorage.removeItem("sv_saved"); renderSaved(); }

let blendRatioA = 1;
let blendRatioB = 1;

function initBlendSelectors() {
  var a = document.getElementById("blendA");
  var b = document.getElementById("blendB");
  if (!a || a.dataset.svBlendInit) return;
  a.dataset.svBlendInit = "1";
  b.dataset.svBlendInit = "1";

  var aBtn = document.getElementById("blendABtn");
  var bBtn = document.getElementById("blendBBtn");
  if (aBtn && !aBtn.dataset.svBlendBound) {
    aBtn.dataset.svBlendBound = "1";
    aBtn.addEventListener("click", function(){ svOpenBlendPicker("A"); });
  }
  if (bBtn && !bBtn.dataset.svBlendBound) {
    bBtn.dataset.svBlendBound = "1";
    bBtn.addEventListener("click", function(){ svOpenBlendPicker("B"); });
  }
}

function svOpenBlendPicker(slot){
  function _esc(v){ return String(v==null?'':v).replace(/[&<>"']/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  var label = slot === "A" ? "First fragrance" : "Second fragrance";
  var items = perfumes.map(function(p){ return {name: p.name, brand: p.brand || "", shortName: p.shortName || ""}; });
  window.svOpenPicker({
    title: label,
    items: items,
    selected: document.getElementById("blend" + slot).value,
    render: function(it){ return '<div class="svBlendPickItem"><div class="svBlendPickName">' + _esc(it.shortName || it.name) + '</div><div class="svBlendPickBrand">' + _esc(it.brand) + '</div></div>'; },
    filter: function(it, q){
      var text = (it.name + " " + it.brand + " " + it.shortName).toLowerCase();
      return text.indexOf(q.toLowerCase()) !== -1;
    },
    onSelect: function(val){
      document.getElementById("blend" + slot).value = val;
      var btn = document.getElementById("blend" + slot + "Btn");
      if (btn) btn.textContent = val;
    }
  });
}

function setBlendRatio(a,b) {
  blendRatioA = a;
  blendRatioB = b;
  previewBlend();
}

function profileFromNotes(notes, strength) {
  const p = {sweet:0, fresh:0, spicy:0, woody:0, dark:0, creamy:0};

  notes.forEach(n => {
    if (["vanilla","sweet","caramel","honey","chocolate","cacao","toffee","marshmallow","praline","dates","pear","apple","fruity","cherry","strawberry","lychee","mango","pineapple"].includes(n)) p.sweet += 2;
    if (["fresh","citrus","marine","mint","green","clean","tea","bergamot","lemon","orange","lime","musk"].includes(n)) p.fresh += 2;
    if (["spice","pepper","cardamom","cinnamon","ginger","saffron","clove"].includes(n)) p.spicy += 2;
    if (["woody","oud","sandalwood","cedar","vetiver","patchouli","earthy","moss"].includes(n)) p.woody += 2;
    if (["oud","tobacco","leather","incense","smoky","dark","rum","cognac","whiskey"].includes(n)) p.dark += 2;
    if (["vanilla","milk","cream","creamy","coconut","almond","tonka","powdery","musk"].includes(n)) p.creamy += 2;
  });

  Object.keys(p).forEach(k => p[k] = Math.min(10, Math.round(p[k] + strength * 0.25)));
  return p;
}

function mergeProfiles(pa, pb, wa, wb) {
  const total = wa + wb;
  const out = {};
  Object.keys(pa).forEach(k => {
    out[k] = Math.round(((pa[k] * wa) + (pb[k] * wb)) / total);
  });
  return out;
}

function vibeFromProfile(p) {
  const sorted = Object.entries(p).sort((a,b) => b[1] - a[1]);
  const top = sorted[0][0];
  const second = sorted[1][0];

  if (top === "sweet" && second === "creamy") return "Sweet creamy blend";
  if (top === "dark" && second === "woody") return "Dark woody statement";
  if (top === "fresh" && second === "woody") return "Fresh woody daily scent";
  if (top === "spicy" && second === "sweet") return "Warm spicy sweetness";
  if (top === "woody" && second === "dark") return "Deep woody blend";
  if (top === "fresh" && second === "sweet") return "Fresh sweet contrast";
  return top.charAt(0).toUpperCase() + top.slice(1) + " " + second + " blend";
}

function bar(label, value) {
  return "<div class='blendBar'>" +
    "<div class='blendBarTop'><span>" + label + "</span><span>" + value + "/10</span></div>" +
    "<div class='blendTrack'><div class='blendFill' style='width:" + (value*10) + "%'></div></div>" +
  "</div>";
}

function previewBlend() {
  initBlendSelectors();

  const aName = document.getElementById("blendA").value;
  const bName = document.getElementById("blendB").value;
  const a = perfumes.find(p => p.name === aName);
  const b = perfumes.find(p => p.name === bName);

  if (!a || !b) return;

  const pa = profileFromNotes(a.notes, a.strength || 7);
  const pb = profileFromNotes(b.notes, b.strength || 7);
  const merged = mergeProfiles(pa, pb, blendRatioA, blendRatioB);
  const shared = a.notes.filter(n => b.notes.includes(n));
  const direction = vibeFromProfile(merged);
  const projection = Math.min(10, Math.round(((a.strength || 7) * blendRatioA + (b.strength || 7) * blendRatioB) / (blendRatioA + blendRatioB)));
  const ratioText = blendRatioA + ":" + blendRatioB;

  let why = "";
  if (shared.length >= 2) {
    why = "They share " + shared.join(", ") + ", so the blend should feel connected and stronger in that direction.";
  } else if (shared.length === 1) {
    why = "They connect through " + shared[0] + ", while each fragrance adds a different side.";
  } else {
    why = "This is more of a contrast blend. It may feel more experimental because the profiles are different.";
  }

  const stronger = (a.strength || 7) >= (b.strength || 7) ? a.name : b.name;
  const warning = projection >= 9 ? "Go light. This can become very strong." : projection <= 6 ? "Easy to wear and likely close to skin." : "Moderate strength. Start with the selected ratio.";

  document.getElementById("blendResult").innerHTML =
    "<div class='match'>" +
      "<div class='resultHeader'><div class='fragText'><div class='fragRow'>" + fragranceThumb(a.name) + fragranceThumb(b.name) + "<div class='fragText'><div class='matchName'>" + a.name + " + " + b.name + "</div></div></div></div><div class='score'>" + ratioText + "</div></div>" +
      "<span class='pill'>AI Suggested</span><span class='pill'>Blend Preview</span>" +
      "<div class='why'><strong>Result:</strong> " + direction + "</div>" +
      "<div class='small'><strong>My take:</strong> " + why + "</div>" +
      "<div class='small'><strong>Strength:</strong> " + projection + "/10 · strongest side: " + stronger + "</div>" +
      "<div class='small'><strong>Use:</strong> " + warning + "</div>" +
      "<div class='blendBars'>" +
        bar("Sweet", merged.sweet) +
        bar("Fresh", merged.fresh) +
        bar("Spicy", merged.spicy) +
        bar("Woody", merged.woody) +
        bar("Dark", merged.dark) +
        bar("Creamy", merged.creamy) +
      "</div>" +
    "</div>";
}


let lastShareData = null;

function todayIndex(max) {
  const d = new Date();
  const seed = d.getFullYear() * 10000 + (d.getMonth()+1) * 100 + d.getDate();
  return seed % max;
}

function findGoodCombo(seedIndex=0) {
  const source = collectionPerfumes().length >= 2 ? collectionPerfumes() : perfumes;
  if (!source.length) return null;
  const a = source[seedIndex % source.length];
  const candidates = source
    .filter(p => p.name !== a.name)
    .map(p => ({...p, layerScore: scorePair(a,p)}))
    .sort((x,y) => y.layerScore - x.layerScore || (y.strength || 7) - (x.strength || 7));
  const b = candidates[0];
  if (!b) return null;
  const shared = a.notes.filter(n => b.notes.includes(n));
  const type = typeof layerType === "function" ? layerType(a,b) : (shared.length ? "Amplify" : "Contrast");
  const take = typeof layerWhy === "function" ? layerWhy(a,b,type,shared) : "This looks like a good layering idea. Test lightly first.";
  const ratio = typeof svSprayRatio === "function" ? svSprayRatio(a, b, b.layerScore * 10) : (b.layerScore >= 8 ? "Start 2:1. Use more of the softer scent and less of the louder one." : "Start 1:1 on skin.");
  return {a:a.name, b:b.name, score:b.layerScore, type, take, ratio};
}

function escapeSvgText(text) {
  return String(text || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function wrapText(text, maxLen) {
  const words = String(text || "").split(" ");
  const lines = [];
  let line = "";
  words.forEach(w => {
    if ((line + " " + w).trim().length > maxLen) {
      lines.push(line.trim());
      line = w;
    } else {
      line = (line + " " + w).trim();
    }
  });
  if (line) lines.push(line);
  return lines.slice(0, 5);
}

function makeShareSvg(a,b,score,type,take,ratio) {
  const title = escapeSvgText(a + " + " + b);
  const takeLines = wrapText(take, 44).map((l,i) => `<text x="70" y="${440 + i*42}" fill="#f3f1ea" font-size="28" font-family="Arial">${escapeSvgText(l)}</text>`).join("");
  const ratioLines = wrapText(ratio, 42).map((l,i) => `<text x="70" y="${720 + i*38}" fill="#c9a646" font-size="26" font-family="Arial">${escapeSvgText(l)}</text>`).join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350">
    <defs>
      <radialGradient id="bg" cx="50%" cy="10%" r="85%">
        <stop offset="0%" stop-color="#2a220e"/>
        <stop offset="45%" stop-color="#080808"/>
        <stop offset="100%" stop-color="#000000"/>
      </radialGradient>
    </defs>
    <rect width="1080" height="1350" rx="54" fill="url(#bg)"/>
    <rect x="38" y="38" width="1004" height="1274" rx="42" fill="none" stroke="#c9a646" stroke-opacity=".38" stroke-width="3"/>
    <text x="70" y="130" fill="#c9a646" font-size="34" font-family="Arial" font-weight="700">PERFUME LAYERING</text>
    <text x="70" y="178" fill="#8f8a7a" font-size="24" font-family="Arial">by Scent Viking</text>
    <text x="70" y="285" fill="#f3f1ea" font-size="54" font-family="Georgia" font-weight="700">${title}</text>
    <text x="70" y="355" fill="#c9a646" font-size="44" font-family="Arial" font-weight="800">${score}/10 · ${escapeSvgText(type)}</text>
    <text x="70" y="395" fill="#8f8a7a" font-size="24" font-family="Arial">AI Suggested</text>
    <text x="70" y="405" fill="#c9a646" font-size="24" font-family="Arial" opacity=".0">.</text>
    ${takeLines}
    <text x="70" y="670" fill="#8f8a7a" font-size="24" font-family="Arial" font-weight="700">RECIPE</text>
    ${ratioLines}
    <text x="70" y="1190" fill="#8f8a7a" font-size="24" font-family="Arial">Discover something new every time you layer.</text>
    <text x="70" y="1245" fill="#c9a646" font-size="28" font-family="Georgia">Perfume Layering · Scent Viking</text>
  </svg>`;
}

function openShareCard(a,b,score,type,take,ratio) {
  const svg = makeShareSvg(a,b,score,type,take,ratio);
  const dataUrl = "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
  lastShareData = {dataUrl, text: `${a} + ${b} = ${score}/10\n${type}\n${take}\nRatio: ${ratio}\nPerfume Layering by Scent Viking`};
  document.getElementById("shareCardImg").src = dataUrl;
  document.getElementById("shareModal").style.display = "block";
}

function closeShareModal() {
  document.getElementById("shareModal").style.display = "none";
}

function copyShareText() {
  if (!lastShareData) return;
  navigator.clipboard.writeText(lastShareData.text).then(() => alert("Copied."));
}



function svXmlEscape(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function svWrapText(text, maxChars) {
  const words = String(text || "").split(/\s+/);
  const lines = [];
  let line = "";
  words.forEach(word => {
    if ((line + " " + word).trim().length > maxChars) {
      if (line) lines.push(line);
      line = word;
    } else {
      line = (line + " " + word).trim();
    }
  });
  if (line) lines.push(line);
  return lines;
}

function shareCombo(a, b, score) {
  const pa = perfumes.find(p => p.name === a) || { name: a, brand: "", notes: [], strength: 7 };
  const pb = perfumes.find(p => p.name === b) || { name: b, brand: "", notes: [], strength: 7 };
  const info = svScorePairDetailed(pa, pb);
  const title = pa.name + " + " + pb.name;
  const subtitle = "Perfume Layering by Scent Viking";
  const ratio = info.ratio || "Start 1:1 and test lightly.";
  const why = info.why || "This combination is AI Suggested. Test on skin before wearing it out.";
  const status = approvalStatus(pa.name, pb.name);

  const titleLines = svWrapText(title, 29).slice(0, 4);
  const whyLines = svWrapText(why, 42).slice(0, 7);
  const ratioLines = svWrapText(ratio, 42).slice(0, 3);

  let y = 360;
  const titleSvg = titleLines.map(line => {
    const row = `<text x="90" y="${y}" font-size="54" font-weight="800" fill="#F3F1EA">${svXmlEscape(line)}</text>`;
    y += 66;
    return row;
  }).join("");

  y += 40;
  const whySvg = whyLines.map(line => {
    const row = `<text x="90" y="${y}" font-size="34" fill="#E9E3D1">${svXmlEscape(line)}</text>`;
    y += 46;
    return row;
  }).join("");

  y += 36;
  const ratioSvg = ratioLines.map(line => {
    const row = `<text x="90" y="${y}" font-size="32" fill="#B7AA83">${svXmlEscape(line)}</text>`;
    y += 42;
    return row;
  }).join("");

  const svg =
`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">
  <defs>
    <radialGradient id="goldGlow" cx="50%" cy="15%" r="70%">
      <stop offset="0%" stop-color="#C9A646" stop-opacity="0.28"/>
      <stop offset="55%" stop-color="#000000" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="card" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#171717"/>
      <stop offset="100%" stop-color="#050505"/>
    </linearGradient>
  </defs>

  <rect width="1080" height="1920" fill="#000000"/>
  <rect width="1080" height="1920" fill="url(#goldGlow)"/>

  <rect x="55" y="70" width="970" height="1780" rx="58" fill="url(#card)" stroke="#C9A646" stroke-width="3" opacity="0.98"/>

  <text x="540" y="190" text-anchor="middle" font-family="Georgia, serif" font-size="74" font-weight="700" fill="#F3F1EA" letter-spacing="5">PERFUME</text>
  <text x="540" y="270" text-anchor="middle" font-family="Georgia, serif" font-size="74" font-weight="700" fill="#F3F1EA" letter-spacing="5">LAYERING</text>
  <line x1="420" y1="315" x2="660" y2="315" stroke="#C9A646" stroke-width="3"/>
  <text x="540" y="365" text-anchor="middle" font-family="Arial, sans-serif" font-size="30" fill="#C9A646">${svXmlEscape(subtitle)}</text>

  <circle cx="540" cy="540" r="118" fill="none" stroke="#C9A646" stroke-width="3" opacity="0.8"/>
  <text x="540" y="580" text-anchor="middle" font-family="Georgia, serif" font-size="126" font-weight="700" fill="#C9A646">${info.score}</text>
  <text x="540" y="640" text-anchor="middle" font-family="Arial, sans-serif" font-size="34" fill="#B7AA83">SCORE / 100</text>

  <rect x="90" y="730" width="900" height="74" rx="37" fill="#070707" stroke="#C9A646" stroke-opacity="0.45"/>
  <text x="540" y="780" text-anchor="middle" font-family="Arial, sans-serif" font-size="34" font-weight="700" fill="#C9A646">${svXmlEscape(info.label)} · ${svXmlEscape(info.type)} · ${svXmlEscape(status)}</text>

  ${titleSvg}

  <text x="90" y="970" font-family="Arial, sans-serif" font-size="34" font-weight="800" fill="#C9A646">WHY IT WORKS</text>
  ${whySvg}

  <text x="90" y="${y + 36}" font-family="Arial, sans-serif" font-size="34" font-weight="800" fill="#C9A646">SPRAY RATIO</text>
  ${ratioSvg.replace(/y="(\d+)"/g, function(match, num) { return 'y="' + (Number(num) + 86) + '"'; })}

  <text x="540" y="1710" text-anchor="middle" font-family="Georgia, serif" font-size="58" font-weight="700" fill="#F3F1EA" letter-spacing="4">SCENT VIKING</text>
  <text x="540" y="1760" text-anchor="middle" font-family="Arial, sans-serif" font-size="28" fill="#B7AA83">AI Suggested until tested on skin</text>
</svg>`;

  const dataUrl = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);

  lastShareData = {
    dataUrl,
    text:
      "Perfume Layering by Scent Viking\n" +
      pa.name + " + " + pb.name + "\n" +
      "Score: " + info.score + "/100\n" +
      info.label + " · " + info.type + " · " + status + "\n" +
      "Ratio: " + ratio + "\n" +
      "Why: " + why
  };

  const img = document.getElementById("shareCardImg");
  const modal = document.getElementById("shareModal");
  if (img) img.src = dataUrl;
  if (modal) modal.style.display = "block";
}


let svCloudReady = false;
let svCloudStatus = "Local storage";
let svUserId = null;
let svCollectionCache = null;
let svCollectionUnsubscribe = null;
let svMigrationStarted = false;

function svSafeCollection() {
  try {
    const data = JSON.parse(localStorage.getItem("sv_collection") || "[]");
    return Array.isArray(data) ? data : [];
  } catch (e) {
    return [];
  }
}

function svDocId(name) {
  return encodeURIComponent(String(name)).replace(/\./g, "%2E");
}

function svCollectionRef() {
  if (!svUserId || typeof firebase === "undefined") return null;
  return firebase.firestore().collection("users").doc(svUserId).collection("collection");
}

function svPerfumeByName(name) {
  return perfumes.find(p => p.name === name) || { name };
}

function svPerfumePayload(name) {
  const p = svPerfumeByName(name);
  const payload = {
    name: p.name || name,
    brand: p.brand || "Other",
    shortName: p.shortName || "",
    notes: Array.isArray(p.notes) ? p.notes : [],
    strength: p.strength || 7,
    gender: p.gender || "Unisex",
    owned: true,
    updatedAt: firebase.firestore.FieldValue.serverTimestamp()
  };
  return payload;
}

function svEscapeHtml(value) {
  return String(value || "").replace(/[&<>"']/g, function(ch) {
    return ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#039;"})[ch];
  });
}

function initFirebaseCollection() {
  if (typeof firebase === "undefined" || !firebase.apps || !firebase.apps.length) {
    svCloudStatus = "Local only";
    console.warn("Firebase is not initialized. My Collection will use local storage.");
    return;
  }

  try {
    svCloudStatus = "Connecting cloud";
    const auth = firebase.auth();

    auth.onAuthStateChanged(user => {
      if (!user) return;
      svUserId = user.uid;
      svCloudReady = true;
      svCloudStatus = "Cloud sync active";
      startCollectionListener();
    });

    auth.signInAnonymously().catch(error => {
      svCloudReady = false;
      svCloudStatus = "Local only";
      console.warn("Anonymous Firebase login failed:", error);
      renderCollection();
    });
  } catch (error) {
    svCloudReady = false;
    svCloudStatus = "Local only";
    console.warn("Firebase setup failed:", error);
  }
}

function startCollectionListener() {
  const ref = svCollectionRef();
  if (!ref) return;

  if (svCollectionUnsubscribe) svCollectionUnsubscribe();

  const localBeforeCloud = svSafeCollection();

  svCollectionUnsubscribe = ref.onSnapshot(snapshot => {
    const names = [];
    snapshot.forEach(doc => {
      const data = doc.data() || {};
      if (data.name) names.push(data.name);
    });

    svCollectionCache = names;
    localStorage.setItem("sv_collection", JSON.stringify(names));

    if (!svMigrationStarted && names.length === 0 && localBeforeCloud.length > 0) {
      svMigrationStarted = true;
      syncLocalCollectionToCloud(localBeforeCloud);
    }

    renderCollection();
  }, error => {
    svCloudReady = false;
    svCloudStatus = "Local only";
    console.warn("Firestore collection listener failed:", error);
    renderCollection();
  });
}

function syncLocalCollectionToCloud(names) {
  const ref = svCollectionRef();
  if (!svCloudReady || !ref || !Array.isArray(names) || !names.length) return Promise.resolve();

  const batch = firebase.firestore().batch();
  names.forEach(name => {
    batch.set(ref.doc(svDocId(name)), svPerfumePayload(name), { merge: true });
  });

  return batch.commit().catch(error => console.warn("Cloud collection sync failed:", error));
}

function getCollection() {
  if (Array.isArray(svCollectionCache)) return svCollectionCache;
  return svSafeCollection();
}

function saveCollection(list) {
  const clean = Array.isArray(list) ? [...new Set(list)] : [];
  svCollectionCache = clean;
  localStorage.setItem("sv_collection", JSON.stringify(clean));
  if (svCloudReady) syncLocalCollectionToCloud(clean);
}

function toggleCollection(name) {
  let list = getCollection();
  const exists = list.includes(name);

  if (exists) {
    list = list.filter(x => x !== name);
  } else {
    list = [...list, name];
  }

  svCollectionCache = list;
  localStorage.setItem("sv_collection", JSON.stringify(list));
  renderCollection();

  const ref = svCollectionRef();
  if (!svCloudReady || !ref) return;

  if (exists) {
    ref.doc(svDocId(name)).delete().catch(error => console.warn("Cloud remove failed:", error));
  } else {
    ref.doc(svDocId(name)).set(svPerfumePayload(name), { merge: true }).catch(error => console.warn("Cloud add failed:", error));
  }

  try { if (typeof window.svTrackEvent === "function") window.svTrackEvent(exists ? "fragrance_removed" : "fragrance_added", { name: name }); } catch(e) {}
}

function isInCollection(name) {
  return getCollection().includes(name);
}

function initCollectionBrandSelect() {
  const s = document.getElementById("collectionBrand");
  if (!s || s.options.length) return;
  s.innerHTML = '<option value="">All brands</option>';
  brands().forEach(b => {
    const o = document.createElement("option");
    o.value = b;
    o.textContent = b;
    s.appendChild(o);
  });
}

function renderCollection() {
  initCollectionBrandSelect();

  const q = (document.getElementById("collectionSearch")?.value || "").toLowerCase().trim();
  const brand = document.getElementById("collectionBrand")?.value || "";
  const owned = getCollection();
  const statusText = svCloudStatus || "Local storage";

  const list = perfumes.filter(p => {
    const text = ((p.brand || "") + " " + p.name + " " + (p.shortName || "") + " " + (p.notes || []).join(" ")).toLowerCase();
    return (!brand || p.brand === brand) && (!q || text.includes(q));
  }).slice(0, 250);

  document.getElementById("collectionList").innerHTML =
    "<div class='small gold' style='margin-top:14px;'>" + owned.length + " fragrances in your collection · " + svEscapeHtml(statusText) + "</div>" +
    list.map(p =>
      "<div class='collectionItem'>" +
        "<div class='collectionInfo'>" +
          "<div class='collectionName'>" + svEscapeHtml(p.shortName || p.name.replace((p.brand || '') + " ", "")) + "</div>" +
          "<div class='collectionMeta'>" + svEscapeHtml((p.brand || "Other") + " · " + (p.gender || "Unisex") + " · " + (p.notes || []).join(", ")) + "</div>" +
        "</div>" +
        "<button class='switch " + (owned.includes(p.name) ? "on" : "") + "' onclick='toggleCollection(decodeURIComponent(\"" + encodeURIComponent(p.name) + "\"))'></button>" +
      "</div>"
    ).join("");
}

function clearCollection() {
  svCollectionCache = [];
  localStorage.removeItem("sv_collection");
  renderCollection();

  const ref = svCollectionRef();
  if (!svCloudReady || !ref) return;

  ref.get().then(snapshot => {
    const batch = firebase.firestore().batch();
    snapshot.forEach(doc => batch.delete(doc.ref));
    return batch.commit();
  }).catch(error => console.warn("Cloud clear failed:", error));
}

function exportCollection() {
  const owned = getCollection();
  const text = JSON.stringify(owned, null, 2);
  navigator.clipboard.writeText(text).then(() => alert("Collection copied."));
}

function collectionPerfumes() {
  const owned = getCollection();
  return perfumes.filter(p => owned.includes(p.name));
}


/* Perfume Layering by Scent Viking - Build 1.5 logic upgrade */
const SV_BUILD_VERSION = "Scent Viking Build 3.1.314 Collection Profile Scanner";

const SV_NOTE_GROUPS = {
  fresh: ["fresh","citrus","bergamot","lemon","lime","orange","grapefruit","marine","aquatic","mint","green","clean","aldehydic","tea","ginger"],
  sweet: ["vanilla","sweet","caramel","toffee","honey","chocolate","cacao","praline","marshmallow","dates","sugar","cotton candy"],
  fruity: ["apple","pear","peach","plum","berry","strawberry","raspberry","cherry","lychee","mango","pineapple","fruity","coconut"],
  floral: ["rose","jasmine","tuberose","white floral","floral","violet","iris","peony","lavender","ylang"],
  woody: ["woody","oud","sandalwood","cedar","vetiver","patchouli","moss","earthy","pine","teakwood"],
  amber: ["amber","ambroxan","resin","benzoin","labdanum","tonka","musk","powdery","suede"],
  dark: ["oud","tobacco","leather","incense","smoky","dark","rum","cognac","whiskey","boozy","absinthe"],
  spicy: ["spice","pepper","pink pepper","cardamom","cinnamon","saffron","clove","anise"]
};

const SV_COMPATIBLE_GROUPS = {
  fresh: ["fresh","woody","amber","fruity","floral"],
  sweet: ["sweet","amber","fruity","dark","spicy","floral"],
  fruity: ["fruity","fresh","sweet","floral","amber"],
  floral: ["floral","fresh","sweet","amber","woody","fruity"],
  woody: ["woody","fresh","amber","dark","spicy","floral"],
  amber: ["amber","sweet","woody","spicy","floral","dark"],
  dark: ["dark","amber","woody","sweet","spicy"],
  spicy: ["spicy","amber","woody","sweet","dark","fresh"]
};

const SV_RISKY_PAIRS = [
  ["marine","cream"], ["marine","cacao"], ["marine","chocolate"],
  ["clean","oud"], ["aldehydic","oud"], ["gasoline","white floral"],
  ["leather","marine"], ["incense","cotton candy"], ["metallic","sweet"]
];

const SV_OCCASIONS = {
  "gym":       { label: "Gym",       keys: ["fresh","citrus","aquatic","clean","musk","herbal"],           avoid: ["oud","tobacco","leather","incense","heavy","boozy","smoky","sweet","gourmand"] },
  "wedding":   { label: "Wedding",   keys: ["rose","iris","floral","white floral","sandalwood","musk"],   avoid: ["skanky","animalic","overpowering","loud","civet","castoreum"] },
  "office":    { label: "Office",    keys: ["clean","musk","citrus","light","herbal","soapy","tea"],      avoid: ["oud","tobacco","leather","smoky","boozy","gourmand","heavy"] },
  "date":      { label: "Date Night",keys: ["vanilla","amber","sweet","floral","rose","sandalwood"],      avoid: ["sharp","metallic","gasoline","rubber","overpowering"] },
  "beach":     { label: "Beach",     keys: ["citrus","aquatic","fresh","coconut","tropical","marine"],       avoid: ["heavy","oud","leather","tobacco","incense","boozy","gourmand"] },
  "casual":    { label: "Casual",    keys: ["fresh","light","woody","citrus","green","aquatic"],          avoid: [] },
  "daily":     { label: "Daily Wear",keys: ["clean","musk","citrus","light","woody","amber"],             avoid: ["heavy","loud","overpowering","boozy"] },
  "nightout":  { label: "Night Out", keys: ["amber","dark","sweet","vanilla","oud","boozy","tobacco"],    avoid: ["light","aquatic","weak","soapy"] },
  "formal":    { label: "Formal",    keys: ["iris","amber","sandalwood","woody","clean","rose"],          avoid: ["loud","sweet","gourmand","tropical","fruity"] },
  "business":  { label: "Business",  keys: ["woody","amber","citrus","clean","musk","tea","herbal"],      avoid: ["sweet","gourmand","loud","tropical","boozy"] },
  "travel":    { label: "Travel",    keys: ["fresh","citrus","green","light","clean","aquatic"],          avoid: ["heavy","loud","boozy","animalic"] },
  "rainy":     { label: "Rainy Day", keys: ["woody","amber","musk","earthy","tea","vetiver","patchouli"],  avoid: ["aquatic","marine","ozonic","fresh"] },
  "summer":    { label: "Summer",    keys: ["citrus","aquatic","fresh","green","coconut","tropical"],     avoid: ["heavy","oud","leather","tobacco","incense","boozy"] },
  "winter":    { label: "Winter",    keys: ["vanilla","tobacco","leather","spice","amber","woody","oud"],  avoid: ["light","aquatic","citrus","ozonic","fresh"] },
  "special":   { label: "Special",   keys: ["luxury","oud","rose","saffron","leather","iris","amber"],    avoid: ["cheap","synthetic","light","weak"] }
};

const SV_NOTE_COMPATIBILITY = {
  fresh: { sweet: 6, woody: 8, floral: 6, fruity: 5, amber: 5, spicy: 4, dark: 3 },
  sweet: { fresh: 6, woody: 5, amber: 7, dark: 8, spicy: 6, floral: 5, fruity: 5 },
  woody: { fresh: 8, sweet: 5, dark: 6, spicy: 7, floral: 6, amber: 6, fruity: 3 },
  dark: { sweet: 8, woody: 6, spicy: 5, amber: 5, floral: 3, fresh: 3, fruity: 2 },
  floral: { fresh: 6, sweet: 5, woody: 6, amber: 6, fruity: 5, spicy: 3, dark: 3 },
  fruity: { fresh: 5, sweet: 5, floral: 5, amber: 4, woody: 3, spicy: 2, dark: 2 },
  amber: { sweet: 7, woody: 6, fresh: 5, spicy: 6, dark: 5, floral: 6, fruity: 4 },
  spicy: { sweet: 6, woody: 7, amber: 6, fresh: 4, dark: 5, floral: 3, fruity: 2 }
};

const SV_CONTRAST_BONUS_PAIRS = [
  ["fresh", "dark"], ["fresh", "amber"], ["aquatic", "woody"], ["fresh", "spicy"],
  ["citrus", "vanilla"], ["clean", "woody"], ["floral", "woody"], ["green", "tobacco"],
  ["fresh", "smoky"], ["aquatic", "sweet"], ["clean", "dark"], ["green", "amber"]
];

function svNoteCompatibility(a, b) {
  const aNotes = svNormNotes(a);
  const bNotes = svNormNotes(b);
  let score = 0;
  aNotes.forEach(function(an){
    const ag = noteGroup(an);
    bNotes.forEach(function(bn){
      const bg = noteGroup(bn);
      if (ag && bg && ag !== bg && SV_NOTE_COMPATIBILITY[ag] && SV_NOTE_COMPATIBILITY[ag][bg]) {
        score += SV_NOTE_COMPATIBILITY[ag][bg] * 0.35;
      }
    });
  });
  return Math.min(15, Math.round(score));
}

function svContrastScore(aBrain, bBrain) {
  const aTop = aBrain.topGroups || [];
  const bTop = bBrain.topGroups || [];
  let score = 0;
  aTop.forEach(function(ag){
    bTop.forEach(function(bg){
      if (ag !== bg && SV_CONTRAST_BONUS_PAIRS.some(function(p){ return (p[0] === ag && p[1] === bg) || (p[0] === bg && p[1] === ag); })) {
        score += 4;
      }
    });
  });
  return Math.min(10, score);
}

function svComplementScore(aBrain, bBrain) {
  const aGroups = aBrain.topGroups || [];
  const bGroups = bBrain.topGroups || [];
  const aPrimary = aBrain.primary;
  const bPrimary = bBrain.primary;
  if (aPrimary === bPrimary) return 0;
  const aSecondary = aGroups.slice(1);
  const bSecondary = bGroups.slice(1);
  let score = 0;
  if (SV_COMPATIBLE_GROUPS[aPrimary] && SV_COMPATIBLE_GROUPS[aPrimary].includes(bPrimary)) score += 5;
  if (SV_COMPATIBLE_GROUPS[bPrimary] && SV_COMPATIBLE_GROUPS[bPrimary].includes(aPrimary)) score += 5;
  aSecondary.forEach(function(ag){
    if (SV_COMPATIBLE_GROUPS[ag] && SV_COMPATIBLE_GROUPS[ag].includes(bPrimary)) score += 2;
  });
  bSecondary.forEach(function(bg){
    if (SV_COMPATIBLE_GROUPS[bg] && SV_COMPATIBLE_GROUPS[bg].includes(aPrimary)) score += 2;
  });
  return Math.min(10, Math.round(score / 2));
}

function svSameLine(a, b) {
  if (!a || !b || !a.brand || !b.brand || a.brand !== b.brand) return false;
  const normA = svNormalizeName(a.name || "");
  const normB = svNormalizeName(b.name || "");
  if (!normA || !normB || normA === normB) return false;
  return normA.indexOf(normB) >= 0 || normB.indexOf(normA) >= 0;
}

function svSameFlanker(a, b) {
  if (!a || !b || !a.brand || !b.brand || a.brand !== b.brand) return false;
  if (svIsDuplicate(a, b) || svSameLine(a, b)) return false;
  const wordsA = svNormalizeName(a.name || "").split(/\s+/).filter(Boolean);
  const wordsB = svNormalizeName(b.name || "").split(/\s+/).filter(Boolean);
  return wordsA.length && wordsB.length && wordsA[0] === wordsB[0];
}

function svBrandIndependence(a, b) {
  if (!a || !b || !a.brand || !b.brand) return 0;
  return a.brand !== b.brand ? 5 : 0;
}

function svProjectionBalance(a, b) {
  const strA = Math.max(1, Math.min(10, Number((a && a.strength) || 7) || 7));
  const strB = Math.max(1, Math.min(10, Number((b && b.strength) || 7) || 7));
  const gap = Math.abs(strA - strB);
  if (gap <= 1) return 3;
  if (gap === 2) return 1;
  return -2;
}

function svOccasionScore(a, b, occasionKey) {
  if (!occasionKey || !SV_OCCASIONS[occasionKey]) return { score: 0, reason: "" };
  const occ = SV_OCCASIONS[occasionKey];
  const aNotes = svNormNotes(a);
  const bNotes = svNormNotes(b);
  const allNotes = [...aNotes, ...bNotes];
  let score = 0;
  const hits = [];
  occ.keys.forEach(function(k){
    if (allNotes.some(function(n){ return n.indexOf(k) >= 0 || k.indexOf(n) >= 0; })) {
      score += 4;
      hits.push(k);
    }
  });
  occ.avoid.forEach(function(k){
    if (allNotes.some(function(n){ return n.indexOf(k) >= 0 || k.indexOf(n) >= 0; })) {
      score -= 6;
    }
  });
  return {
    score: Math.max(-8, Math.min(16, score)),
    reason: hits.length ? "good fit for " + occ.label : ""
  };
}

function svNormalizeName(name) {
  return String(name || "").toLowerCase()
    .replace(/\b(edp|eau de parfum|parfum|pure perfume|toilette|edt|edc|cologne|intense|extreme|absolu|concentree)\b/g, "")
    .replace(/\b\d+\s*ml\b/g, "").replace(/\b\d+(?:\.\d+)?\s*oz\b/g, "").replace(/\b\d+\s*mln?\b/g, "")
    .replace(/\b(tester|spray|bottle|refill|travel|mini|vial|sample|gift set|set)\b/g, "")
    .replace(/[^a-z\s]/g, "").replace(/\s+/g, " ").trim();
}

function svIsDuplicate(a, b) {
  if (!a || !b) return false;
  const normA = svNormalizeName(a.name || "");
  const normB = svNormalizeName(b.name || "");
  if (!normA || !normB) return false;
  return normA === normB || (normA.includes(normB) && a.brand === b.brand) || (normB.includes(normA) && a.brand === b.brand);
}

function svValidateNotes(p) {
  const notes = svNormNotes(p);
  if (notes.length >= 3) return notes;
  if (p && p.family) {
    const familyNotes = { "Fragrance": ["amber", "woody", "musk"], "Oud": ["oud", "woody", "amber"], "Fresh": ["citrus", "fresh", "green"], "Sweet": ["vanilla", "sweet", "amber"], "Floral": ["rose", "floral", "white floral"] };
    const fallback = familyNotes[p.family] || ["amber", "woody", "musk"];
    return fallback;
  }
  if (p && p.brand) {
    return ["amber", "woody", "musk"];
  }
  return notes;
}

function svSafeJs(value) {
  return String(value || "").replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$/g, "\\$");
}

function svNormNotes(p) {
  return Array.isArray(p && p.notes) ? p.notes.map(n => String(n).toLowerCase().trim()).filter(Boolean) : [];
}

function svSharedNotes(a, b) {
  const an = svNormNotes(a);
  const bn = svNormNotes(b);
  return an.filter(n => bn.includes(n));
}

function svGroupScores(p) {
  const notes = svNormNotes(p);
  const scores = {};
  Object.keys(SV_NOTE_GROUPS).forEach(group => scores[group] = 0);
  notes.forEach(note => {
    Object.entries(SV_NOTE_GROUPS).forEach(([group, words]) => {
      if (words.includes(note)) scores[group] += 2;
    });
  });
  Object.keys(scores).forEach(group => {
    scores[group] += Math.max(0, Math.min(10, Number((p && p.strength) || 7))) * 0.15;
    scores[group] = Math.round(scores[group] * 10) / 10;
  });
  return scores;
}

function svTopGroups(p, count = 3) {
  return Object.entries(svGroupScores(p))
    .sort((a, b) => b[1] - a[1])
    .slice(0, count)
    .map(x => x[0]);
}

function svRiskHits(a, b) {
  const notes = [...svNormNotes(a), ...svNormNotes(b)];
  return SV_RISKY_PAIRS.filter(pair => pair.every(n => notes.includes(n)));
}

function svSharedNoteTexture(a, b, shared) {
  const generic = new Set(["fresh","sweet","woody","floral","fruity","spice","spicy","amber","musk","woods","dark","clean"]);
  const aNotes = svNormNotes(a);
  const bNotes = svNormNotes(b);
  let score = 0;
  shared.forEach(note => {
    const n = String(note || "").toLowerCase().trim();
    const ai = aNotes.indexOf(n);
    const bi = bNotes.indexOf(n);
    const bothTop = ai >= 0 && ai < 5 && bi >= 0 && bi < 5;
    const oneTop = (ai >= 0 && ai < 5) || (bi >= 0 && bi < 5);
    if (bothTop) score += 1.4;
    else if (oneTop) score += 0.7;
    if (!generic.has(n)) score += 0.8;
    if (n.length >= 8) score += 0.3;
  });
  return Math.min(8, Math.round(score));
}

function svProfileTexture(aBrain, bBrain, shared) {
  const groups = ["fresh","sweet","fruity","floral","woody","amber","dark","spicy"];
  let gap = 0;
  groups.forEach(group => {
    gap += Math.abs(((aBrain.scores || {})[group] || 0) - (((bBrain.scores || {})[group] || 0)));
  });
  const aSecondary = (aBrain.topGroups || []).slice(1);
  const bSecondary = (bBrain.topGroups || []).slice(1);
  const secondaryOverlap = aSecondary.filter(group => bSecondary.includes(group)).length;
  const secondaryComplement = aSecondary.filter(group => SV_COMPATIBLE_GROUPS[group] && SV_COMPATIBLE_GROUPS[group].includes(bBrain.primary)).length +
    bSecondary.filter(group => SV_COMPATIBLE_GROUPS[group] && SV_COMPATIBLE_GROUPS[group].includes(aBrain.primary)).length;
  let score = Math.round(Math.min(5, gap * 0.35) + secondaryOverlap * 1.2 + Math.min(3, secondaryComplement));
  if (aBrain.primary === bBrain.primary && shared.length >= 3 && gap < 4) score -= 2;
  return Math.max(-2, Math.min(9, score));
}

function svPairDataNudge(a, b) {
  const text = [a && a.name, b && b.name, svNormNotes(a).join(","), svNormNotes(b).join(",")].join("|");
  let hash = 0;
  for (let i = 0; i < text.length; i++) hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
  return (hash % 5) - 2;
}

function svScorePairDetailed(a, b) {
  if (!a || !b) return { score: 25, label: "Risky", type: "Risk Test", ratio: "No data", why: "Missing fragrance data.", shared: [], reasons: ["incomplete data"], riskHits: [], season: "All-season", occasion: "Versatile", familyCompatible: false, overlapGroups: [] };

  const aBrain = svBrainProfile(a);
  const bBrain = svBrainProfile(b);
  const shared = svSharedNotes(a, b);
  const primaryA = aBrain.primary;
  const primaryB = bBrain.primary;
  const strengthA = aBrain.strength;
  const strengthB = bBrain.strength;
  const strengthGap = Math.abs(strengthA - strengthB);
  const riskHits = svRiskHits(a, b);
  const overlapGroups = aBrain.topGroups.filter(g => bBrain.topGroups.includes(g));
  const familyCompatible = !!(SV_COMPATIBLE_GROUPS[primaryA] && SV_COMPATIBLE_GROUPS[primaryA].includes(primaryB));
  const seasonFit = svBrainSeasonFit(aBrain, bBrain);
  const occasionFit = svBrainOccasionFit(aBrain, bBrain);

  const reasons = [];

  if (svIsDuplicate(a, b)) {
    return {
      score: 25, label: "Risky", type: "Duplicate", ratio: "Not recommended — same fragrance, different bottle.",
      why: "This is the same fragrance in a different bottle, not a real layer.",
      shared: [], reasons: ["same fragrance in a different bottle"], riskHits: [],
      season: "All-season", occasion: "Versatile", familyCompatible: false, overlapGroups: []
    };
  }

  const sameLine = svSameLine(a, b);
  const sameFlanker = svSameFlanker(a, b);
  let score = 60;
  const noteCompat = svNoteCompatibility(a, b);
  const contrastScore = svContrastScore(aBrain, bBrain);
  const complementScore = svComplementScore(aBrain, bBrain);
  const brandBonus = svBrandIndependence(a, b);
  const projBalance = svProjectionBalance(a, b);

  score += noteCompat;
  if (noteCompat >= 6) reasons.push("the notes align well together (" + noteCompat + " compatible note pairs)");

  score += contrastScore;
  if (contrastScore >= 4) reasons.push("deliberate contrast gives the blend shape and interest");

  score += complementScore;
  if (complementScore >= 3) reasons.push("the profiles complement each other naturally");

  if (sameLine) {
    score -= 25;
    reasons.push("same fragrance line detected — " + a.brand + " " + svNormalizeName(a.name || "") + " is closely related to " + svNormalizeName(b.name || "") + "");
  } else if (sameFlanker) {
    score -= 15;
    reasons.push("same flanker family — these share a fragrance root, limiting contrast");
  }

  score += brandBonus;
  if (brandBonus > 0) reasons.push("different brands bring independent character to the blend");

  score += projBalance;
  if (projBalance >= 3) reasons.push("matched projection keeps the blend balanced");

  if (shared.length >= 4) {
    score += 10;
    reasons.push("a strong note bridge: " + shared.slice(0, 4).join(", "));
  } else if (shared.length === 3) {
    score += 7;
    reasons.push("a clear note bridge: " + shared.join(", "));
  } else if (shared.length === 2) {
    score += 5;
    reasons.push("two connecting notes: " + shared.join(", "));
  } else if (shared.length === 1) {
    score += 2;
    reasons.push("one bridge note: " + shared[0]);
  }

  if (primaryA && primaryB && primaryA === primaryB) {
    score += 6;
    reasons.push("the main profiles reinforce each other");
  } else if (familyCompatible) {
    score += 5;
    reasons.push(primaryA + " works naturally with " + primaryB);
  } else {
    score -= 5;
    reasons.push("the profiles are contrast-led rather than naturally aligned");
  }

  if (strengthGap <= 1) {
    score += 3;
    if (strengthGap === 0) reasons.push("matched strength gives each room to breathe");
  } else if (strengthGap >= 4) {
    score -= 5;
    reasons.push("one fragrance can overpower the other");
  } else if (strengthGap >= 3) {
    score -= 2;
  }

  score += seasonFit.score;
  score += occasionFit.score;
  if (seasonFit.reason) reasons.push(seasonFit.reason);
  if (occasionFit.reason) reasons.push(occasionFit.reason);

  if (riskHits.length) {
    score -= Math.min(22, 12 + riskHits.length * 4);
    reasons.push("there is a risky note contrast, so test lightly");
  }

  if (strengthA >= 9 && strengthB >= 9) {
    score -= 7;
    reasons.push("both are powerful, so low spray counts matter");
  }

  const aNoteCount = svNormNotes(a).length || 1;
  const bNoteCount = svNormNotes(b).length || 1;
  const minNoteCount = Math.min(aNoteCount, bNoteCount);
  const noteOverlapRatio = minNoteCount > 0 ? shared.length / minNoteCount : 0;
  if (noteOverlapRatio > 0.8 && shared.length >= 4 && !sameLine && !sameFlanker) {
    const sameBrand = a.brand && b.brand && a.brand === b.brand;
    if (sameBrand && noteOverlapRatio > 0.95) {
      score -= 20;
      reasons.push("same fragrance under a different name: " + Math.round(noteOverlapRatio * 100) + "% note overlap");
    } else if (sameBrand) {
      score -= 12;
      reasons.push("nearly identical scent profile from the same brand: " + Math.round(noteOverlapRatio * 100) + "% note overlap");
    } else if (noteOverlapRatio > 0.9) {
      score -= 8;
      reasons.push("very similar note profile: " + Math.round(noteOverlapRatio * 100) + "% note overlap, the blend may lack contrast");
    }
  }

  const sharedTexture = svSharedNoteTexture(a, b, shared);
  const profileTexture = svProfileTexture(aBrain, bBrain, shared);
  score += sharedTexture + profileTexture + svPairDataNudge(a, b);
  if (sharedTexture >= 3) reasons.push("the shared notes sit prominently enough to be noticed");
  if (profileTexture >= 3) reasons.push("the secondary profiles add useful texture");
  if (profileTexture < 0) reasons.push("the scents are very close in shape, so the blend may feel redundant");

  score = Math.max(25, Math.min(98, Math.round(score)));

  let label = "Risky";
  if (score >= 92) label = "Excellent";
  else if (score >= 78) label = "Good";
  else if (score >= 62) label = "Experimental";

  const ratio = svSprayRatio(a, b, score);
  const type = (score >= 92 && primaryA === primaryB && shared.length >= 4) ? "Boost" : svLayerType(a, b, score);
  const season = svBrainPairSeason(aBrain, bBrain);
  const occasion = svBrainPairOccasion(aBrain, bBrain);
  const why = svLayerWhy(a, b, {
    score, label, type, shared, reasons, riskHits,
    aBrain, bBrain, seasonFit, occasionFit, overlapGroups, familyCompatible,
    season, occasion
  });

  return {
    score, label, type, ratio, why, shared,
    aGroups: aBrain.topGroups,
    bGroups: bBrain.topGroups,
    reasons, riskHits,
    season,
    occasion,
    familyCompatible,
    overlapGroups
  };
}

function svBrainProfile(p) {
  const strength = Math.max(1, Math.min(10, Number((p && p.strength) || 7) || 7));
  const notes = svNormNotes(p);
  const scores = {};
  Object.keys(SV_NOTE_GROUPS).forEach(group => scores[group] = 0);
  notes.forEach(note => {
    Object.entries(SV_NOTE_GROUPS).forEach(([group, words]) => {
      if (words.some(word => svBrainWordMatch(note, word))) scores[group] += 2;
    });
  });
  if (!notes.length) scores.woody += 1;
  Object.keys(scores).forEach(group => {
    scores[group] = Math.round((scores[group] + strength * 0.12) * 10) / 10;
  });
  const topGroups = Object.entries(scores)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(x => x[0]);
  const primary = topGroups[0] || "woody";
  const seasons = svBrainSeasons(scores, strength);
  const occasions = svBrainOccasions(scores, strength);
  return {
    strength,
    notes,
    scores,
    topGroups,
    primary,
    seasons,
    occasions,
    sweetLevel: Math.round((scores.sweet || 0) + (scores.amber || 0) * 0.35),
    freshLevel: Math.round((scores.fresh || 0) + (scores.fruity || 0) * 0.25),
    darkLevel: Math.round((scores.dark || 0) + (scores.woody || 0) * 0.25)
  };
}

function svBrainWordMatch(note, word) {
  const n = String(note || "").toLowerCase().trim();
  const w = String(word || "").toLowerCase().trim();
  return !!(n && w && (n === w || n.includes(w) || w.includes(n)));
}

function svBrainSeasons(scores, strength) {
  const warm = (scores.fresh || 0) + (scores.fruity || 0) + (scores.floral || 0) * 0.65;
  const cool = (scores.amber || 0) + (scores.dark || 0) + (scores.spicy || 0) * 0.8 + (scores.sweet || 0) * 0.55;
  const all = (scores.woody || 0) + (scores.floral || 0) * 0.4 + (strength >= 6 && strength <= 8 ? 1.5 : 0);
  const out = [];
  if (warm >= cool + 1) out.push("Spring/Summer");
  if (cool >= warm + 1) out.push("Autumn/Winter");
  if (!out.length || all >= Math.max(warm, cool) * 0.7) out.push("All-season");
  return out.slice(0, 2);
}

function svBrainOccasions(scores, strength) {
  const fresh = (scores.fresh || 0) + (scores.fruity || 0) * 0.6;
  const floral = (scores.floral || 0);
  const evening = (scores.amber || 0) + (scores.dark || 0) + (scores.sweet || 0) * 0.7 + (scores.spicy || 0) * 0.55;
  const polished = (scores.woody || 0) + (scores.amber || 0) * 0.5 + floral * 0.35;
  const out = [];
  if (fresh >= evening && strength <= 8) out.push("Daytime");
  if (evening >= fresh || strength >= 8) out.push("Evening");
  if (polished >= 2.5) out.push("Smart casual");
  if (!out.length) out.push("Versatile");
  return out.slice(0, 2);
}

function svBrainSeasonFit(aBrain, bBrain) {
  const a = aBrain.seasons || [];
  const b = bBrain.seasons || [];
  if (a.some(x => b.includes(x))) return { score: 7, reason: "the weather profile stays aligned" };
  if (a.includes("All-season") || b.includes("All-season")) return { score: 4, reason: "one scent gives the pairing flexible season range" };
  return { score: -4, reason: "the weather moods pull in different directions" };
}

function svBrainOccasionFit(aBrain, bBrain) {
  const a = aBrain.occasions || [];
  const b = bBrain.occasions || [];
  if (a.some(x => b.includes(x))) return { score: 6, reason: "the wear occasion stays coherent" };
  if (a.includes("Smart casual") || b.includes("Smart casual") || a.includes("Versatile") || b.includes("Versatile")) return { score: 3, reason: "one scent makes the blend easier to wear" };
  return { score: -2, reason: "the occasions are a mild contrast" };
}

function svBrainPairSeason(aBrain, bBrain) {
  const shared = (aBrain.seasons || []).find(x => (bBrain.seasons || []).includes(x));
  return shared || (aBrain.seasons && aBrain.seasons[0]) || (bBrain.seasons && bBrain.seasons[0]) || "All-season";
}

function svBrainPairOccasion(aBrain, bBrain) {
  const shared = (aBrain.occasions || []).find(x => (bBrain.occasions || []).includes(x));
  return shared || (aBrain.occasions && aBrain.occasions[0]) || (bBrain.occasions && bBrain.occasions[0]) || "Versatile";
}

function svLayerType(a, b, score) {
  const pa = svBrainProfile(a);
  const pb = svBrainProfile(b);
  if (score >= 92 && pa.primary === pb.primary) return "Boost";
  if (score >= 78 && pa.primary !== pb.primary) return "Balance";
  if (score >= 70) return "Blend";
  if (score >= 62) return "Twist";
  return "Risk Test";
}

function svScentWeight(p) {
  if (!p || !p.notes) return 0;
  var heavy=["oud","leather","tobacco","incense","amber","patchouli","vetiver","saffron","caramel","vanilla","honey","chocolate","coffee","rum","whiskey","sandalwood","cedar","oakmoss","labdanum","benzoin","myrrh","frankincense","tonka","cacao","suede","castoreum","civet","animalic"];
  var light=["citrus","bergamot","lemon","grapefruit","orange","mandarin","lime","neroli","aquatic","marine","aldehydes","green","cucumber","melon","apple","pear","bamboo","tea","mint","eucalyptus","lavender","sage","rosemary","thyme","basil","chamomile","water","ozone"];
  var h=0,l=0;
  (p.notes||[]).forEach(function(n){
    var nl=n.toLowerCase();
    if(heavy.some(function(w){return nl.indexOf(w)>=0;}))h++;
    if(light.some(function(w){return nl.indexOf(w)>=0;}))l++;
  });
  var t=h+l||1;
  return (h-l)/t;
}

function svSprayRatio(a, b, score) {
  const strengthA = Math.max(1, Math.min(10, Number((a && a.strength) || 7) || 7));
  const strengthB = Math.max(1, Math.min(10, Number((b && b.strength) || 7) || 7));
  const nameA = (a && (a.shortName || a.name)) || "first scent";
  const nameB = (b && (b.shortName || b.name)) || "second scent";
  const diff = strengthA - strengthB;
  const weightDiff = svScentWeight(a) - svScentWeight(b);
  if (score < 62) return "Paper test first: 1 spray " + nameA + " + 1 spray " + nameB + ".";
  if (diff >= 3) return "Use much less of the stronger base: 1 spray " + nameA + " + 3 sprays " + nameB + ".";
  if (diff <= -3) return "Use much less of the stronger layer: 3 sprays " + nameA + " + 1 spray " + nameB + ".";
  if (diff >= 2) return "Use less of the stronger base: 1 spray " + nameA + " + 2 sprays " + nameB + ".";
  if (diff <= -2) return "Use less of the stronger layer: 2 sprays " + nameA + " + 1 spray " + nameB + ".";
  if (strengthA >= 9 && strengthB >= 9) return "Go very light: 1 spray " + nameA + " + 1 spray " + nameB + " on skin only.";
  if (weightDiff >= 0.5) return "The base is very heavy, minimize it: 1 spray " + nameA + " + 3 sprays " + nameB + ".";
  if (weightDiff <= -0.5) return "The layer is very heavy, minimize it: 3 sprays " + nameA + " + 1 spray " + nameB + ".";
  if (weightDiff >= 0.25) return "The base is heavier, use less of it: 1 spray " + nameA + " + 2 sprays " + nameB + ".";
  if (weightDiff <= -0.25) return "The layer is heavier, use less of it: 2 sprays " + nameA + " + 1 spray " + nameB + ".";
  if (diff === 0 && Math.abs(weightDiff) <= 0.1 && score >= 88) return "Start even: 1 spray " + nameA + " + 1 spray " + nameB + ".";
  if (weightDiff > 0) return "Tip toward the lighter scent: 2 sprays " + nameA + " + 1 spray " + nameB + ".";
  if (weightDiff < 0) return "Tip toward the lighter scent: 2 sprays " + nameB + " + 1 spray " + nameA + ".";
  if (Math.abs(diff) === 1) return "Slight strength difference: 2 sprays of the softer + 1 of the stronger: " + (diff > 0 ? "2 " + nameB + " + 1 " + nameA : "2 " + nameA + " + 1 " + nameB) + ".";
  if (score >= 80) return "Balanced approach: 2 sprays " + nameA + " + 1 spray " + nameB + ".";
  if (score >= 70) return "Try a lighter hand: 2 sprays " + nameA + " + 1 spray " + nameB + ".";
  return "Paper test carefully: 1 spray " + nameA + " + 1 spray " + nameB + " on skin first.";
}

function svLayerWhy(a, b, info) {
  const lines = [];
  const nameA = (a && (a.shortName || a.name)) || "the first scent";
  const nameB = (b && (b.shortName || b.name)) || "the second scent";
  if (info.shared && info.shared.length) {
    lines.push("Shared notes like " + info.shared.slice(0, 3).join(", ") + " connect " + nameA + " with " + nameB + ".");
  } else if (info.familyCompatible) {
    lines.push("The profile families complement each other even without a direct note overlap.");
  }
  if (info.aBrain && info.bBrain && info.aBrain.primary && info.bBrain.primary) {
    lines.push("The core move is " + info.aBrain.primary + " plus " + info.bBrain.primary + ".");
  }
  if (info.reasons && info.reasons.length) {
    const filtered = info.reasons.filter(r => r && r.length < 100).slice(0, 2);
    filtered.forEach(function(r){ lines.push(r.charAt(0).toUpperCase() + r.slice(1) + "."); });
  }
  if (info.season && info.occasion) lines.push("Best for " + info.season + ", " + info.occasion + ".");
  else if (info.season) lines.push("Best for " + info.season + ".");
  else if (info.occasion) lines.push("Best for " + info.occasion + ".");
  if (info.label === "Excellent") lines.push("Polished blend. Apply the stronger base first, then layer the softer scent on top.");
  else if (info.label === "Good") lines.push("Strong pairing. Apply to pulse points and let the blend settle before evaluating.");
  else if (info.label === "Experimental") lines.push("Experimental — test on skin before wearing out. Start with lighter sprays.");
  else lines.push("Risky pairing — paper test first. If it works, use very light application.");
  return lines.slice(0, 5).join(" ");
}

function scorePair(a, b) {
  return svScorePairDetailed(a, b).score;
}

function layerType(a, b) {
  return svScorePairDetailed(a, b).type;
}

function layerWhy(a, b) {
  return svScorePairDetailed(a, b).why;
}

function bestLayers(onlyCollection = false) {
  const name = document.getElementById("scent").value;
  const scent = perfumes.find(p => p.name === name);
  if (!scent) {
    document.getElementById("findResult").innerHTML = "<div class='empty'>Choose a fragrance first.</div>";
    return;
  }

  let pool = onlyCollection ? collectionPerfumes() : perfumes;
  if (onlyCollection && pool.length < 2) {
    document.getElementById("findResult").innerHTML = "<div class='empty'>Add at least 2 fragrances to My Collection first.</div>";
    return;
  }

  const list = pool
    .filter(p => p.name !== scent.name)
    .map(p => ({ ...p, sv: svScorePairDetailed(scent, p) }))
    .sort((a, b) => b.sv.score - a.sv.score || Math.abs((scent.strength || 7) - (a.strength || 7)) - Math.abs((scent.strength || 7) - (b.strength || 7)))
    .slice(0, 7);

  document.getElementById("findResult").innerHTML =
    (onlyCollection ? "<div class='small gold' style='margin-top:14px;'>Showing matches from My Collection only</div>" : "") +
    list.map(m => {
      const info = m.sv;
      const aSafe = svSafeJs(scent.name);
      const bSafe = svSafeJs(m.name);
      return "<div class='match'>" +
        "<div class='resultHeader'><div class='fragRow'>" + fragranceThumb(m.name) + "<div class='fragText'><div class='matchName'>" + m.name + "</div><div class='small'>" + (m.brand || "") + "</div></div></div><div class='score'>" + info.score + "</div></div>" +
        "<span class='pill'>" + info.label + "</span>" +
        "<span class='pill'>" + info.type + "</span>" +
        "<span class='pill'>" + approvalStatus(scent.name, m.name) + "</span>" +
        "<div class='why'><strong>Why it works:</strong> " + info.why + "</div>" +
        "<div class='small'><strong>Spray ratio:</strong> " + info.ratio + "</div>" +
        "<div class='small'><strong>Score:</strong> " + info.score + "/100</div>" +
        "<div class='btnRow'><button class='btn btn2' onclick='saveCombo(`" + aSafe + "`,`" + bSafe + "`," + info.score + ")'>Save</button><button class='btn btn2' onclick='shareCombo(`" + aSafe + "`,`" + bSafe + "`," + info.score + ")'>Share</button></div>" +
      "</div>";
    }).join("");
}

function saveCombo(a, b, score) {
  const saved = JSON.parse(localStorage.getItem("sv_saved") || "[]");
  const pa = perfumes.find(p => p.name === a) || { name: a, notes: [], strength: 7 };
  const pb = perfumes.find(p => p.name === b) || { name: b, notes: [], strength: 7 };
  const info = svScorePairDetailed(pa, pb);
  saved.unshift({ a, b, score: info.score, label: info.label, ratio: info.ratio, why: info.why, date: new Date().toLocaleDateString() });
  localStorage.setItem("sv_saved", JSON.stringify(saved.slice(0, 100)));
  alert("Saved.");
}

function renderSaved() {
  const saved = JSON.parse(localStorage.getItem("sv_saved") || "[]");
  document.getElementById("savedList").innerHTML = saved.map(s => {
    const pa = perfumes.find(p => p.name === s.a) || { name: s.a, notes: [], strength: 7 };
    const pb = perfumes.find(p => p.name === s.b) || { name: s.b, notes: [], strength: 7 };
    const info = svScorePairDetailed(pa, pb);
    const aSafe = svSafeJs(s.a);
    const bSafe = svSafeJs(s.b);
    return "<div class='match'><div class='resultHeader'><div class='matchName'>" + s.a + " + " + s.b + "<div class='small'>" + (s.date || "") + "</div></div><div class='score'>" + info.score + "</div></div>" +
      "<span class='pill'>" + info.label + "</span>" +
      "<span class='pill'>" + approvalStatus(s.a, s.b) + "</span>" +
      "<div class='small'><strong>Ratio:</strong> " + info.ratio + "</div>" +
      "<div class='why'><strong>Why:</strong> " + info.why + "</div>" +
      "<div class='btnRow'><button class='btn btn2' onclick='toggleSVApproved(`" + aSafe + "`,`" + bSafe + "`)'>Toggle SV Tested</button></div></div>";
  }).join("") || "<div class='empty'>No saved combos yet.</div>";
}

function findGoodCombo(seedIndex = 0) {
  const source = collectionPerfumes().length >= 2 ? collectionPerfumes() : perfumes;
  if (!source.length) return null;
  const a = source[seedIndex % source.length];
  const candidates = source
    .filter(p => p.name !== a.name)
    .map(p => ({ ...p, sv: svScorePairDetailed(a, p) }))
    .filter(p => p.sv.score >= 55)
    .sort((x, y) => y.sv.score - x.sv.score || (y.strength || 7) - (x.strength || 7));
  const b = candidates[0] || source.find(p => p.name !== a.name);
  if (!b) return null;
  const info = b.sv || svScorePairDetailed(a, b);
  return { a: a.name, b: b.name, score: info.score, type: info.type, label: info.label, take: info.why, ratio: info.ratio };
}

function previewBlend() {
  initBlendSelectors();
  var aName = document.getElementById("blendA").value;
  var bName = document.getElementById("blendB").value;
  if (!aName) aName = (document.getElementById("blendABtn") || {}).textContent;
  if (!bName) bName = (document.getElementById("blendBBtn") || {}).textContent;
  const a = perfumes.find(p => p.name === aName);
  const b = perfumes.find(p => p.name === bName);
  if (!a || !b || a.name === b.name) {
    document.getElementById("blendResult").innerHTML = "<div class='empty'>Choose two different fragrances.</div>";
    return;
  }

  const info = svScorePairDetailed(a, b);
  const pa = profileFromNotes(a.notes, a.strength);
  const pb = profileFromNotes(b.notes, b.strength);
  const merged = mergeProfiles(pa, pb, blendRatioA, blendRatioB);
  const ratioText = blendRatioA + ":" + blendRatioB;
  const projection = Math.min(10, Math.round(((a.strength || 7) * blendRatioA + (b.strength || 7) * blendRatioB) / (blendRatioA + blendRatioB)));

  document.getElementById("blendResult").innerHTML =
    "<div class='match'>" +
      "<div class='resultHeader'><div class='fragText'><div class='fragRow'>" + fragranceThumb(a.name) + fragranceThumb(b.name) + "<div class='fragText'><div class='matchName'>" + a.name + " + " + b.name + "</div><div class='small'>Ratio " + ratioText + "</div></div></div></div><div class='score'>" + info.score + "</div></div>" +
      "<span class='pill'>" + info.label + "</span><span class='pill'>Blend Preview</span><span class='pill'>" + info.type + "</span>" +
      "<div class='why'><strong>Result:</strong> " + info.why + "</div>" +
      "<div class='small'><strong>Suggested ratio:</strong> " + info.ratio + "</div>" +
      "<div class='small'><strong>Strength:</strong> " + projection + "/10</div>" +
      "<div class='blendBars'>" +
        bar("Sweet", merged.sweet) +
        bar("Fresh", merged.fresh) +
        bar("Spicy", merged.spicy) +
        bar("Woody", merged.woody) +
        bar("Dark", merged.dark) +
        bar("Creamy", merged.creamy) +
      "</div>" +
    "</div>";
}

function svApplyBuild15Labels() {
  const versionNodes = Array.from(document.querySelectorAll(".small"));
  versionNodes.forEach(node => {
    if ((node.textContent || "").includes("Version: Cloud Collection Build")) {
      node.textContent = "Version: " + SV_BUILD_VERSION;
    }
  });
  const counter = document.getElementById("counter");
  if (counter && Array.isArray(perfumes)) {
    const brandCount = [...new Set(perfumes.map(p => p.brand).filter(Boolean))].length;
    counter.textContent = perfumes.length + " fragrances | " + brandCount + " brands";
  }
}

svApplyBuild15Labels();



/* Build 1.5.4 Clean Share Override */
function svCleanShareTextLines(text, maxChars, maxLines) {
  const words = String(text || "").replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
  const lines = [];
  let line = "";

  words.forEach(word => {
    const next = (line + " " + word).trim();
    if (next.length > maxChars) {
      if (line) lines.push(line);
      line = word;
    } else {
      line = next;
    }
  });

  if (line) lines.push(line);
  return lines.slice(0, maxLines || 6);
}

function svCleanSvgText(lines, x, y, gap, size, color, weight, anchor) {
  return lines.map((line, i) => {
    return '<text x="' + x + '" y="' + (y + i * gap) + '" text-anchor="' + (anchor || 'start') + '" font-family="Arial, sans-serif" font-size="' + size + '" font-weight="' + (weight || 500) + '" fill="' + color + '">' + svXmlEscape(line) + '</text>';
  }).join("");
}

function svMakeCleanShareCard(a, b, score, type, take, ratio) {
  const pa = perfumes.find(p => p.name === a) || { name: a, brand: "", notes: [], strength: 7 };
  const pb = perfumes.find(p => p.name === b) || { name: b, brand: "", notes: [], strength: 7 };
  const info = (typeof svScorePairDetailed === "function") ? svScorePairDetailed(pa, pb) : { score: score || 0, label: "AI Suggested", type: type || "Layer", why: take || "", ratio: ratio || "" };

  const finalScore = info.score || score || 0;
  const finalLabel = info.label || "AI Suggested";
  const finalType = info.type || type || "Layer";
  const finalWhy = info.why || take || "This combination is AI Suggested. Test on skin before wearing it out.";
  const finalRatio = info.ratio || ratio || "Start 1:1 and test lightly.";
  const status = (typeof approvalStatus === "function") ? approvalStatus(pa.name, pb.name) : "AI Suggested";

  const titleLines = svCleanShareTextLines(pa.name + " + " + pb.name, 24, 4);
  const whyLines = svCleanShareTextLines(finalWhy, 42, 5);
  const ratioLines = svCleanShareTextLines(finalRatio, 42, 3);
  const scoreWidth = Math.max(20, Math.min(700, Math.round(700 * (finalScore / 100))));

  const titleSvg = svCleanSvgText(titleLines, 105, 440, 58, 44, "#F4F1EA", 800, "start");
  const whySvg = svCleanSvgText(whyLines, 105, 940, 43, 30, "#F1EBDD", 500, "start");
  const ratioSvg = svCleanSvgText(ratioLines, 105, 1245, 41, 30, "#E1D5B8", 500, "start");

  const svg =
'<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">' +
'<defs>' +
'<radialGradient id="g" cx="50%" cy="0%" r="80%"><stop offset="0%" stop-color="#C9A646" stop-opacity="0.20"/><stop offset="55%" stop-color="#050505" stop-opacity="0.0"/><stop offset="100%" stop-color="#000000" stop-opacity="0"/></radialGradient>' +
'<linearGradient id="panel" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#181818"/><stop offset="100%" stop-color="#050505"/></linearGradient>' +
'<linearGradient id="gold" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#7B5D1E"/><stop offset="50%" stop-color="#D0AD4D"/><stop offset="100%" stop-color="#7B5D1E"/></linearGradient>' +
'</defs>' +
'<rect width="1080" height="1920" fill="#000000"/>' +
'<rect width="1080" height="1920" fill="url(#g)"/>' +
'<rect x="56" y="58" width="968" height="1804" rx="58" fill="url(#panel)" stroke="#C9A646" stroke-width="3"/>' +
'<rect x="88" y="90" width="904" height="1740" rx="46" fill="none" stroke="#C9A646" stroke-width="1.5" opacity="0.45"/>' +

'<text x="540" y="170" text-anchor="middle" font-family="Georgia, serif" font-size="76" font-weight="700" fill="#F4F1EA" letter-spacing="4">PERFUME</text>' +
'<text x="540" y="250" text-anchor="middle" font-family="Georgia, serif" font-size="76" font-weight="700" fill="#F4F1EA" letter-spacing="4">LAYERING</text>' +
'<line x1="420" y1="305" x2="660" y2="305" stroke="url(#gold)" stroke-width="4"/>' +
'<text x="540" y="355" text-anchor="middle" font-family="Arial, sans-serif" font-size="28" fill="#C9A646">by Scent Viking</text>' +

'<text x="105" y="405" font-family="Arial, sans-serif" font-size="24" font-weight="800" fill="#C9A646" letter-spacing="2">LAYER COMBO</text>' +
titleSvg +

'<rect x="105" y="710" width="870" height="140" rx="32" fill="#080808" stroke="#C9A646" stroke-width="2" opacity="0.98"/>' +
'<text x="180" y="792" font-family="Georgia, serif" font-size="74" font-weight="700" fill="#C9A646">' + svXmlEscape(finalScore) + '</text>' +
'<text x="180" y="825" font-family="Arial, sans-serif" font-size="22" font-weight="800" fill="#B9AA81">SCORE / 100</text>' +
'<text x="360" y="773" font-family="Arial, sans-serif" font-size="34" font-weight="800" fill="#F4F1EA">' + svXmlEscape(finalLabel) + '</text>' +
'<text x="360" y="820" font-family="Arial, sans-serif" font-size="28" font-weight="700" fill="#C9A646">' + svXmlEscape(finalType) + ' · ' + svXmlEscape(status) + '</text>' +

'<text x="105" y="900" font-family="Arial, sans-serif" font-size="28" font-weight="900" fill="#C9A646" letter-spacing="1">WHY IT WORKS</text>' +
whySvg +

'<line x1="105" y1="1175" x2="975" y2="1175" stroke="#4B3915" stroke-width="2"/>' +
'<text x="105" y="1210" font-family="Arial, sans-serif" font-size="28" font-weight="900" fill="#C9A646" letter-spacing="1">SPRAY RATIO</text>' +
ratioSvg +

'<line x1="105" y1="1415" x2="975" y2="1415" stroke="#4B3915" stroke-width="2"/>' +
'<text x="105" y="1472" font-family="Arial, sans-serif" font-size="26" font-weight="800" fill="#B9AA81">Layer score</text>' +
'<rect x="105" y="1505" width="700" height="22" rx="11" fill="#090909" stroke="#3A2C12" stroke-width="1"/>' +
'<rect x="105" y="1505" width="' + scoreWidth + '" height="22" rx="11" fill="#C9A646"/>' +
'<text x="835" y="1526" font-family="Arial, sans-serif" font-size="26" font-weight="800" fill="#C9A646">' + svXmlEscape(finalScore) + '%</text>' +

'<rect x="105" y="1590" width="870" height="92" rx="28" fill="#070707" stroke="#C9A646" stroke-opacity="0.25"/>' +
'<text x="540" y="1645" text-anchor="middle" font-family="Arial, sans-serif" font-size="28" font-weight="800" fill="#C9A646">AI SUGGESTED</text>' +
'<text x="540" y="1682" text-anchor="middle" font-family="Arial, sans-serif" font-size="24" fill="#F1EBDD">Test on skin before wearing it out.</text>' +

'<text x="540" y="1775" text-anchor="middle" font-family="Georgia, serif" font-size="58" font-weight="700" fill="#F4F1EA" letter-spacing="4">SCENT VIKING</text>' +
'<text x="540" y="1820" text-anchor="middle" font-family="Arial, sans-serif" font-size="26" fill="#B9AA81">Perfume Layering</text>' +
'</svg>';

  const dataUrl = "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
  return {
    dataUrl,
    text: [
      "Perfume Layering by Scent Viking",
      pa.name + " + " + pb.name,
      "Score: " + finalScore + "/100",
      finalLabel + " · " + finalType + " · " + status,
      "Ratio: " + finalRatio,
      "Why: " + finalWhy
    ].join("\\n")
  };
}

function openShareCard(a, b, score, type, take, ratio) {
  lastShareData = svMakeCleanShareCard(a, b, score, type, take, ratio);
  const img = document.getElementById("shareCardImg");
  const modal = document.getElementById("shareModal");
  if (img) img.src = lastShareData.dataUrl;
  if (modal) modal.style.display = "block";
}

function shareCombo(a, b, score) {
  openShareCard(a, b, score, "", "", "");
}



/* Build 1.5.8 Simple Share Card Override */
function svCleanShareTextLines(text, maxChars, maxLines) {
  const words = String(text || "").replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
  const lines = [];
  let line = "";

  words.forEach(word => {
    const next = (line + " " + word).trim();
    if (next.length > maxChars) {
      if (line) lines.push(line);
      line = word;
    } else {
      line = next;
    }
  });

  if (line) lines.push(line);
  return lines.slice(0, maxLines || 6);
}

function svSvgText(lines, x, y, gap, size, color, weight, anchor) {
  return lines.map((line, i) => {
    return '<text x="' + x + '" y="' + (y + i * gap) + '" text-anchor="' + (anchor || 'start') + '" font-family="Arial, sans-serif" font-size="' + size + '" font-weight="' + (weight || 500) + '" fill="' + color + '">' + svXmlEscape(line) + '</text>';
  }).join("");
}

function svMakeCleanShareCard(a, b, score, type, take, ratio) {
  const pa = perfumes.find(p => p.name === a) || { name: a, brand: "", notes: [], strength: 7 };
  const pb = perfumes.find(p => p.name === b) || { name: b, brand: "", notes: [], strength: 7 };
  const info = (typeof svScorePairDetailed === "function") ? svScorePairDetailed(pa, pb) : { score: score || 0, label: "AI Suggested", type: type || "Layer", why: take || "", ratio: ratio || "" };

  const finalScore = info.score || score || 0;
  const finalLabel = info.label || "AI Suggested";
  const finalType = info.type || type || "Layer";
  const finalWhy = info.why || take || "Test on skin before wearing it out.";
  const finalRatio = info.ratio || ratio || "Start 1:1 and test lightly.";
  const status = (typeof approvalStatus === "function") ? approvalStatus(pa.name, pb.name) : "AI Suggested";

  const titleLines = svCleanShareTextLines(pa.name + " + " + pb.name, 24, 4);
  const ratioLines = svCleanShareTextLines(finalRatio, 34, 2);
  const whyLines = svCleanShareTextLines(finalWhy, 36, 3);
  const scoreWidth = Math.max(30, Math.min(720, Math.round(720 * (finalScore / 100))));

  const titleSvg = svSvgText(titleLines, 110, 405, 62, 46, "#F4F1EA", 850, "start");
  const ratioSvg = svSvgText(ratioLines, 110, 930, 44, 31, "#F1EBDD", 500, "start");
  const whySvg = svSvgText(whyLines, 110, 1165, 44, 31, "#F1EBDD", 500, "start");

  const svg =
'<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">' +
'<defs>' +
'<radialGradient id="bgGlow" cx="50%" cy="0%" r="85%"><stop offset="0%" stop-color="#C9A646" stop-opacity="0.18"/><stop offset="60%" stop-color="#000000" stop-opacity="0"/></radialGradient>' +
'<linearGradient id="panel" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#181818"/><stop offset="100%" stop-color="#050505"/></linearGradient>' +
'<linearGradient id="gold" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#7B5D1E"/><stop offset="50%" stop-color="#D0AD4D"/><stop offset="100%" stop-color="#7B5D1E"/></linearGradient>' +
'</defs>' +

'<rect width="1080" height="1920" fill="#000000"/>' +
'<rect width="1080" height="1920" fill="url(#bgGlow)"/>' +
'<rect x="56" y="56" width="968" height="1808" rx="62" fill="url(#panel)" stroke="#C9A646" stroke-width="3"/>' +
'<rect x="92" y="92" width="896" height="1736" rx="48" fill="none" stroke="#C9A646" stroke-width="1.5" opacity="0.42"/>' +

'<text x="540" y="175" text-anchor="middle" font-family="Georgia, serif" font-size="58" font-weight="700" fill="#F4F1EA" letter-spacing="4">PERFUME LAYERING</text>' +
'<line x1="390" y1="225" x2="690" y2="225" stroke="url(#gold)" stroke-width="3"/>' +
'<text x="540" y="278" text-anchor="middle" font-family="Arial, sans-serif" font-size="28" fill="#C9A646">by Scent Viking</text>' +

'<text x="110" y="355" font-family="Arial, sans-serif" font-size="25" font-weight="900" fill="#C9A646" letter-spacing="2">LAYER COMBO</text>' +
titleSvg +

'<rect x="110" y="675" width="860" height="150" rx="34" fill="#070707" stroke="#C9A646" stroke-width="2"/>' +
'<text x="190" y="770" font-family="Georgia, serif" font-size="86" font-weight="700" fill="#C9A646">' + svXmlEscape(finalScore) + '</text>' +
'<text x="190" y="805" font-family="Arial, sans-serif" font-size="21" font-weight="800" fill="#B9AA81">SCORE / 100</text>' +
'<text x="395" y="757" font-family="Arial, sans-serif" font-size="38" font-weight="850" fill="#F4F1EA">' + svXmlEscape(finalLabel) + '</text>' +
'<text x="395" y="805" font-family="Arial, sans-serif" font-size="30" font-weight="750" fill="#C9A646">' + svXmlEscape(finalType) + ' · ' + svXmlEscape(status) + '</text>' +

'<text x="110" y="890" font-family="Arial, sans-serif" font-size="29" font-weight="900" fill="#C9A646" letter-spacing="1">SPRAY RATIO</text>' +
ratioSvg +

'<line x1="110" y1="1055" x2="970" y2="1055" stroke="#4B3915" stroke-width="2"/>' +
'<text x="110" y="1125" font-family="Arial, sans-serif" font-size="29" font-weight="900" fill="#C9A646" letter-spacing="1">WHY IT WORKS</text>' +
whySvg +

'<line x1="110" y1="1350" x2="970" y2="1350" stroke="#4B3915" stroke-width="2"/>' +
'<text x="110" y="1420" font-family="Arial, sans-serif" font-size="26" font-weight="800" fill="#B9AA81">Layer score</text>' +
'<rect x="110" y="1460" width="720" height="24" rx="12" fill="#090909" stroke="#3A2C12" stroke-width="1"/>' +
'<rect x="110" y="1460" width="' + scoreWidth + '" height="24" rx="12" fill="#C9A646"/>' +
'<text x="865" y="1485" font-family="Arial, sans-serif" font-size="30" font-weight="850" fill="#C9A646">' + svXmlEscape(finalScore) + '%</text>' +

'<text x="540" y="1615" text-anchor="middle" font-family="Arial, sans-serif" font-size="27" font-weight="900" fill="#C9A646">AI SUGGESTED UNTIL TESTED</text>' +
'<text x="540" y="1735" text-anchor="middle" font-family="Georgia, serif" font-size="58" font-weight="700" fill="#F4F1EA" letter-spacing="4">SCENT VIKING</text>' +
'<text x="540" y="1780" text-anchor="middle" font-family="Arial, sans-serif" font-size="25" fill="#B9AA81">Perfume Layering</text>' +
'</svg>';

  const dataUrl = "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
  return {
    dataUrl,
    text: [
      "Perfume Layering by Scent Viking",
      pa.name + " + " + pb.name,
      "Score: " + finalScore + "/100",
      finalLabel + " · " + finalType + " · " + status,
      "Ratio: " + finalRatio,
      "Why: " + finalWhy
    ].join("\\n")
  };
}

function openShareCard(a, b, score, type, take, ratio) {
  lastShareData = svMakeCleanShareCard(a, b, score, type, take, ratio);
  const img = document.getElementById("shareCardImg");
  const modal = document.getElementById("shareModal");
  if (img) img.src = lastShareData.dataUrl;
  if (modal) modal.style.display = "block";
}

function shareCombo(a, b, score) {
  openShareCard(a, b, score, "", "", "");
}




/* Build 1.7.2 TikTok + Local Combo Ratings */
const SV_TIKTOK_URL = "https://www.tiktok.com/@scentviking";

function openScentVikingTikTok() {
  window.open(SV_TIKTOK_URL, "_blank", "noopener,noreferrer");
}

function svComboKey(a, b) {
  return [String(a || "").trim(), String(b || "").trim()].sort().join(" + ");
}

function svGetRatings() {
  try {
    return JSON.parse(localStorage.getItem("sv_combo_ratings") || "{}");
  } catch (e) {
    return {};
  }
}

function svSaveRatings(ratings) {
  localStorage.setItem("sv_combo_ratings", JSON.stringify(ratings || {}));
}

function svRateCombo(a, b, stars) {
  const ratings = svGetRatings();
  ratings[svComboKey(a, b)] = {
    stars: Number(stars),
    a: a,
    b: b,
    date: new Date().toISOString()
  };
  svSaveRatings(ratings);
  alert("Rating saved: " + stars + "/5");
}

function svRatingValue(a, b) {
  const ratings = svGetRatings();
  const item = ratings[svComboKey(a, b)];
  return item && item.stars ? Number(item.stars) : 0;
}

function svRatingStars(a, b) {
  const current = svRatingValue(a, b);
  const aSafe = String(a || "").replace(/`/g, "\\`");
  const bSafe = String(b || "").replace(/`/g, "\\`");
  let stars = "";

  for (let i = 1; i <= 5; i++) {
    const filled = i <= current ? "★" : "☆";
    stars += "<button class='btn btn2' style='padding:10px 6px; margin:0; text-align:center; font-size:22px;' onclick='svRateCombo(`" + aSafe + "`,`" + bSafe + "`," + i + ")'>" + filled + "</button>";
  }

  return "<div class='match' style='margin-top:12px; padding:14px;'>" +
    "<div class='small gold' style='font-weight:800; margin-bottom:8px;'>Rate this combo</div>" +
    "<div style='display:grid; grid-template-columns:repeat(5,1fr); gap:6px;'>" + stars + "</div>" +
    (current ? "<div class='small' style='margin-top:8px;'>Your rating: " + current + "/5</div>" : "<div class='small' style='margin-top:8px;'>Tap a star to save your rating.</div>") +
  "</div>";
}

/* Build 1.6 Affiliate Shop Patch */
const ILMVATN_COUPON = "ilmurinn";
const ILMVATN_HOME = "https://ilmvatn.net/?coupon=ilmurinn";

function ilmvatnSearchUrl(fragranceName) {
  return "https://ilmvatn.net/?route=product/search&search=" +
    encodeURIComponent(fragranceName || "") +
    "&coupon=" +
    encodeURIComponent(ILMVATN_COUPON);
}

function openIlmvatnSearch(fragranceName) {
  window.open(ilmvatnSearchUrl(fragranceName), "_blank", "noopener,noreferrer");
}

function openIlmvatnHome() {
  window.open(ILMVATN_HOME, "_blank", "noopener,noreferrer");
}

function shopComboButtons(aName, bName) {
  const aSafe = String(aName || "").replace(/`/g, "\`");
  const bSafe = String(bName || "").replace(/`/g, "\`");

  return svRatingStars(aName, bName) +
    "<div class='match' style='margin-top:12px; padding:14px;'>" +
      "<div class='small gold' style='font-weight:800; margin-bottom:8px;'>Shop this combo</div>" +
      "<span class='pill'>Available at ilmvatn.net</span>" +
      "<div class='small' style='margin:10px 0;'>Opens ilmvatn.net with coupon code ilmurinn.</div>" +
      "<div class='toolRow'>" +
        "<button class='btn btn2' onclick='openIlmvatnSearch(`" + aSafe + "`)'>Buy first bottle</button>" +
        "<button class='btn btn2' onclick='openIlmvatnSearch(`" + bSafe + "`)'>Buy second bottle</button>" +
      "</div>" +
      "<button class='btn btn2 shareMini' onclick='openIlmvatnHome()'>Open ilmvatn.net</button>" +
    "</div>";
}

function bestLayers(onlyCollection = false) {
  const name = document.getElementById("scent").value;
  const scent = perfumes.find(p => p.name === name);

  if (!scent) {
    document.getElementById("findResult").innerHTML = "<div class='empty'>Choose a fragrance first.</div>";
    return;
  }

  let pool = onlyCollection ? collectionPerfumes() : perfumes;

  if (onlyCollection && pool.length < 2) {
    document.getElementById("findResult").innerHTML =
      "<div class='empty'>Add at least 2 fragrances to My Collection first.</div>";
    return;
  }

  const list = pool
    .filter(p => p.name !== scent.name)
    .map(p => ({ ...p, sv: svScorePairDetailed(scent, p) }))
    .sort((a, b) =>
      b.sv.score - a.sv.score ||
      Math.abs((scent.strength || 7) - (a.strength || 7)) -
      Math.abs((scent.strength || 7) - (b.strength || 7))
    )
    .slice(0, 7);

  document.getElementById("findResult").innerHTML =
    (onlyCollection ? "<div class='small gold' style='margin-top:14px;'>Showing matches from My Collection only</div>" : "") +
    list.map(m => {
      const info = m.sv;
      const aSafe = scent.name.replace(/`/g, "\\`");
      const bSafe = m.name.replace(/`/g, "\\`");

      return "<div class='match'>" +
        "<div class='resultHeader'><div class='fragRow'>" +
          fragranceThumb(m.name) +
          "<div class='fragText'><div class='matchName'>" + m.name + "</div><div class='small'>" + (m.brand || "") + "</div></div>" +
        "</div><div class='score'>" + info.score + "</div></div>" +
        "<span class='pill'>" + info.label + "</span>" +
        "<span class='pill'>" + info.type + "</span>" +
        "<span class='pill'>AI Suggested</span>" +
        "<span class='pill'>" + approvalStatus(scent.name, m.name) + "</span>" +
        "<div class='why'><strong>Why it works:</strong> " + info.why + "</div>" +
        "<div class='small'><strong>Spray ratio:</strong> " + info.ratio + "</div>" +
        "<div class='small'><strong>Score:</strong> " + info.score + "/100</div>" +
        "<div class='btnRow'>" +
          "<button class='btn btn2' onclick='saveCombo(`" + aSafe + "`,`" + bSafe + "`," + info.score + ")'>Save</button>" +
          "<button class='btn btn2' onclick='shareCombo(`" + aSafe + "`,`" + bSafe + "`," + info.score + ")'>Share</button>" +
        "</div>" +
        shopComboButtons(scent.name, m.name) +
      "</div>";
    }).join("");
}

function renderSaved() {
  const saved = JSON.parse(localStorage.getItem("sv_saved") || "[]");

  document.getElementById("savedList").innerHTML = saved.map(s => {
    const pa = perfumes.find(p => p.name === s.a) || { name: s.a, notes: [], strength: 7 };
    const pb = perfumes.find(p => p.name === s.b) || { name: s.b, notes: [], strength: 7 };
    const info = svScorePairDetailed(pa, pb);
    const aSafe = String(s.a || "").replace(/`/g, "\\`");
    const bSafe = String(s.b || "").replace(/`/g, "\\`");

    return "<div class='match'>" +
      "<div class='resultHeader'><div class='matchName'>" + s.a + " + " + s.b +
        "<div class='small'>" + (s.date || "") + "</div></div><div class='score'>" + info.score + "</div></div>" +
      "<span class='pill'>" + info.label + "</span>" +
      "<span class='pill'>" + approvalStatus(s.a, s.b) + "</span>" +
      "<div class='small'><strong>Ratio:</strong> " + info.ratio + "</div>" +
      "<div class='why'><strong>Why:</strong> " + info.why + "</div>" +
      "<div class='btnRow'>" +
        "<button class='btn btn2' onclick='toggleSVApproved(`" + aSafe + "`,`" + bSafe + "`)'>Toggle SV Tested</button>" +
        "<button class='btn btn2' onclick='shareCombo(`" + aSafe + "`,`" + bSafe + "`," + info.score + ")'>Share</button>" +
      "</div>" +
      shopComboButtons(s.a, s.b) +
    "</div>";
  }).join("") || "<div class='empty'>No saved combos yet.</div>";
}

/* Build 1.7.3 Brands Search */
function svBrandNames() {
  return Array.from(new Set(perfumes.map(p => p.brand).filter(Boolean))).sort();
}

function svOpenBrand(name) {
  show("brandDetail");
  const list = perfumes.filter(p => p.brand === name).sort((a, b) => a.name.localeCompare(b.name));
  const target = document.getElementById("brandDetail");
  if (!target) return;

  target.innerHTML =
    "<div class='top'><h2>" + name + "</h2><button class='back' onclick='show(\"brands\")'>Back</button></div>" +
    "<div class='small'>" + list.length + " fragrances</div>" +
    list.map(p =>
      "<div class='match'>" +
        "<div class='resultHeader'><div class='fragRow'>" +
          fragranceThumb(p.name) +
          "<div class='fragText'><div class='matchName'>" + p.name + "</div><div class='small'>" + (p.brand || "") + "</div></div>" +
        "</div></div>" +
        "<span class='pill'>" + (p.family || "Fragrance") + "</span>" +
        "<span class='pill'>" + (p.gender || "Unisex") + "</span>" +
        "<div class='small'>Strength: " + (p.strength || 7) + "/10</div>" +
      "</div>"
    ).join("");
}

function svRenderBrandsSearch(query) {
  const q = String(query || "").trim().toLowerCase();
  const names = svBrandNames();
  const filtered = q ? names.filter(name => name.toLowerCase().includes(q)) : names;
  const list = document.getElementById("brandsList") || document.getElementById("brandList") || document.getElementById("brandsResult");

  const count = document.getElementById("svBrandsCount");
  if (count) count.textContent = "Showing " + filtered.length + " of " + names.length + " brands";

  if (!list) return;

  list.innerHTML = filtered.map(name => {
    const safe = String(name).replace(/`/g, "\\`");
    const amount = perfumes.filter(p => p.brand === name).length;
    return "<button class='btn btn2' onclick='svOpenBrand(`" + safe + "`)'>" +
      "<span>" + name + "</span><span class='small'>" + amount + "</span>" +
    "</button>";
  }).join("") || "<div class='empty'>No brands found.</div>";
}

function svSetupBrandsSearch() {
  const screen = document.getElementById("brands");
  if (!screen || document.getElementById("svBrandSearchBox")) return;

  const top = screen.querySelector(".top") || screen.querySelector("h2") || screen.firstElementChild;

  const box = document.createElement("div");
  box.id = "svBrandSearchBox";
  box.className = "match";
  box.style.marginTop = "14px";
  box.innerHTML =
    "<label class='small gold' style='font-weight:900;'>Search brand</label>" +
    "<input id='svBrandSearchInput' class='input' type='search' placeholder='Type brand name...' oninput='svRenderBrandsSearch(this.value)' style='margin-top:10px;'>" +
    "<div class='btnRow' style='margin-top:10px;'>" +
      "<button class='btn btn2' onclick='document.getElementById(\"svBrandSearchInput\").value=\"\"; svRenderBrandsSearch(\"\");'>Clear search</button>" +
    "</div>" +
    "<div id='svBrandsCount' class='small' style='margin-top:10px;'>Showing 0 brands</div>";

  if (top && top.parentNode === screen) {
    if (top.nextSibling) screen.insertBefore(box, top.nextSibling);
    else screen.appendChild(box);
  } else {
    screen.insertBefore(box, screen.firstChild);
  }

  svRenderBrandsSearch("");
}

const svOriginalRenderBrands173 = typeof renderBrands === "function" ? renderBrands : null;
if (svOriginalRenderBrands173) {
  renderBrands = function() {
    svOriginalRenderBrands173();
    setTimeout(svSetupBrandsSearch, 0);
    setTimeout(function() {
      const input = document.getElementById("svBrandSearchInput");
      svRenderBrandsSearch(input ? input.value : "");
    }, 50);
  };
}

setTimeout(svSetupBrandsSearch, 500);
setTimeout(svSetupBrandsSearch, 1200);



/* Build 1.7.4 Brands Dropdown Search Fix */
function svBrandLibraryNames() {
  return Array.from(new Set(perfumes.map(p => p.brand).filter(Boolean))).sort();
}

function svCurrentBrandSearch() {
  const input = document.getElementById("brandSearch");
  return input ? String(input.value || "").trim().toLowerCase() : "";
}

function svFillBrandLibrarySelect() {
  const select = document.getElementById("brandLibrarySelect");
  if (!select) return;

  const q = svCurrentBrandSearch();
  const allBrands = svBrandLibraryNames();
  const filteredBrands = q ? allBrands.filter(brand => brand.toLowerCase().includes(q)) : allBrands;

  select.innerHTML =
    "<option value=''>All matching brands</option>" +
    filteredBrands.map(brand => "<option value='" + brand.replace(/'/g, "&#39;") + "'>" + brand + "</option>").join("");

  if (filteredBrands.length === 1) {
    select.value = filteredBrands[0];
  } else {
    select.value = "";
  }

  let count = document.getElementById("svBrandLibraryCount");
  if (!count) {
    count = document.createElement("div");
    count.id = "svBrandLibraryCount";
    count.className = "small";
    count.style.marginTop = "10px";
    select.parentNode.insertBefore(count, select.nextSibling);
  }
  count.textContent = "Showing " + filteredBrands.length + " of " + allBrands.length + " brands";
}

function renderBrandLibrary() {
  const input = document.getElementById("brandSearch");
  const select = document.getElementById("brandLibrarySelect");
  const result = document.getElementById("brandLibrary");

  if (!input || !select || !result) return;

  const q = String(input.value || "").trim().toLowerCase();

  svFillBrandLibrarySelect();

  const selectedBrand = select.value;
  const allBrands = svBrandLibraryNames();
  const filteredBrands = selectedBrand
    ? [selectedBrand]
    : (q ? allBrands.filter(brand => brand.toLowerCase().includes(q)) : allBrands);

  const fragranceMatches = q
    ? perfumes.filter(p =>
        String(p.name || "").toLowerCase().includes(q) ||
        String(p.brand || "").toLowerCase().includes(q)
      )
    : [];

  if (q && fragranceMatches.length && !selectedBrand) {
    result.innerHTML =
      "<div class='small gold' style='margin-top:14px; font-weight:800;'>Matching fragrances</div>" +
      fragranceMatches.slice(0, 60).map(p =>
        "<div class='match'>" +
          "<div class='resultHeader'><div class='fragRow'>" +
            fragranceThumb(p.name) +
            "<div class='fragText'><div class='matchName'>" + p.name + "</div><div class='small'>" + (p.brand || "") + "</div></div>" +
          "</div></div>" +
          "<span class='pill'>" + (p.gender || "Unisex") + "</span>" +
          "<div class='small'>Strength: " + (p.strength || 7) + "/10</div>" +
        "</div>"
      ).join("");
    return;
  }

  result.innerHTML = filteredBrands.map(brand => {
    const list = perfumes.filter(p => p.brand === brand).sort((a, b) => a.name.localeCompare(b.name));
    return "<div class='match'>" +
      "<div class='resultHeader'><div><div class='matchName'>" + brand + "</div><div class='small'>" + list.length + " fragrances</div></div></div>" +
      list.slice(0, 12).map(p =>
        "<div class='collectionItem'>" +
          "<div class='collectionInfo'><div class='collectionName'>" + p.name + "</div>" +
          "<div class='collectionMeta'>" + (p.gender || "Unisex") + " · Strength " + (p.strength || 7) + "/10</div></div>" +
        "</div>"
      ).join("") +
      (list.length > 12 ? "<div class='small'>+" + (list.length - 12) + " more</div>" : "") +
    "</div>";
  }).join("") || "<div class='empty'>No brands found.</div>";
}

function svSetupRealBrandSearch() {
  const input = document.getElementById("brandSearch");
  const select = document.getElementById("brandLibrarySelect");
  if (!input || !select) return;

  input.setAttribute("placeholder", "Type brand or fragrance name...");
  input.oninput = function() {
    renderBrandLibrary();
  };

  select.onchange = function() {
    renderBrandLibrary();
  };

  if (!document.getElementById("svClearBrandSearch")) {
    const clear = document.createElement("button");
    clear.id = "svClearBrandSearch";
    clear.className = "btn btn2 shareMini";
    clear.textContent = "Clear brand search";
    clear.onclick = function() {
      input.value = "";
      svFillBrandLibrarySelect();
      renderBrandLibrary();
    };
    select.parentNode.insertBefore(clear, select.nextSibling);
  }

  svFillBrandLibrarySelect();
  renderBrandLibrary();
}

setTimeout(svSetupRealBrandSearch, 300);
setTimeout(svSetupRealBrandSearch, 1000);



/* Build 1.7.5 Remove Duplicate Brands Search */
function svRemoveDuplicateBrandSearch() {
  const oldBox = document.getElementById("svBrandSearchBox");
  if (oldBox && oldBox.parentNode) oldBox.parentNode.removeChild(oldBox);

  const oldCount = document.getElementById("svBrandsCount");
  if (oldCount && oldCount.parentNode && oldCount.closest("#svBrandSearchBox")) {
    oldCount.parentNode.removeChild(oldCount);
  }
}

/* Stop the old 1.7.3 fake brand search from being reinserted during navigation */
svSetupBrandsSearch = function() {
  svRemoveDuplicateBrandSearch();
};

setTimeout(svRemoveDuplicateBrandSearch, 100);
setTimeout(svRemoveDuplicateBrandSearch, 700);
setTimeout(svRemoveDuplicateBrandSearch, 1400);



/* Build 1.7.6 Combo Actions Everywhere */
function svSafeNameForOnclick(name) {
  return String(name || "").replace(/`/g, "\\`");
}

function svComboActions(aName, bName, score) {
  const aSafe = svSafeNameForOnclick(aName);
  const bSafe = svSafeNameForOnclick(bName);
  const finalScore = Number(score || 0);

  let html = "";
  html += "<div class='btnRow' style='margin-top:12px;'>" +
    "<button class='btn btn2' onclick='saveCombo(`" + aSafe + "`,`" + bSafe + "`," + finalScore + ")'>Save</button>" +
    "<button class='btn btn2' onclick='shareCombo(`" + aSafe + "`,`" + bSafe + "`," + finalScore + ")'>Share</button>" +
  "</div>";

  if (typeof svRatingStars === "function") {
    html += svRatingStars(aName, bName);
  }

  if (typeof shopComboButtons === "function") {
    html += shopComboButtons(aName, bName);
  }

  return html;
}

function blendPreview() {
  const aName = document.getElementById("blendA").value;
  const bName = document.getElementById("blendB").value;
  const a = perfumes.find(p => p.name === aName);
  const b = perfumes.find(p => p.name === bName);

  if (!a || !b || a.name === b.name) {
    document.getElementById("blendResult").innerHTML = "<div class='empty'>Choose two different fragrances.</div>";
    return;
  }

  const info = svScorePairDetailed(a, b);

  document.getElementById("blendResult").innerHTML =
    "<div class='match'>" +
      "<div class='resultHeader'><div class='fragRow'>" +
        fragranceThumb(a.name) + fragranceThumb(b.name) +
        "<div class='fragText'><div class='matchName'>" + a.name + " + " + b.name + "</div><div class='small'>Ratio 1:1</div></div>" +
      "</div><div class='score'>" + info.score + "</div></div>" +
      "<span class='pill'>" + info.label + "</span>" +
      "<span class='pill'>Blend Preview</span>" +
      "<span class='pill'>" + info.type + "</span>" +
      "<div class='why'><strong>Result:</strong> " + info.why + "</div>" +
      "<div class='small'><strong>Suggested ratio:</strong> " + info.ratio + "</div>" +
      "<div class='small'><strong>Strength:</strong> " + Math.round(((a.strength || 7) + (b.strength || 7)) / 2) + "/10</div>" +
      svComboActions(a.name, b.name, info.score) +
    "</div>";
}

/* Add action helper for any simple combo card missing controls */
function svAddMissingComboActionsToVisibleCards() {
  const cards = Array.from(document.querySelectorAll(".match"));
  cards.forEach(card => {
    const text = card.textContent || "";
    if (text.includes("Rate this combo") || text.includes("Shop this combo") || text.includes("Share")) return;
    if (!text.includes(" + ")) return;

    const scoreEl = card.querySelector(".score");
    const score = scoreEl ? Number(scoreEl.textContent.trim()) : 0;
    const titleEl = card.querySelector(".matchName");
    if (!titleEl) return;

    const title = (titleEl.childNodes[0] && titleEl.childNodes[0].textContent ? titleEl.childNodes[0].textContent : titleEl.textContent || "").trim();
    if (!title.includes(" + ")) return;

    const parts = title.split(" + ");
    if (parts.length < 2) return;

    const a = parts[0].trim();
    const b = parts.slice(1).join(" + ").trim();
    card.insertAdjacentHTML("beforeend", svComboActions(a, b, score));
  });
}

setInterval(svAddMissingComboActionsToVisibleCards, 1500);



/* Build 1.7.7 Recipe Actions Fix */
function svExtractRecipePairFromCard(card) {
  const text = card.textContent || "";
  const titleEl = card.querySelector(".matchName, .recipeName, h3, h2, strong");
  const title = titleEl ? titleEl.textContent.trim() : "Recipe";

  let pairText = "";
  const possible = Array.from(card.querySelectorAll(".small, .collectionMeta, div, p"))
    .map(el => (el.textContent || "").replace(/\s+/g, " ").trim())
    .filter(Boolean);

  for (const line of possible) {
    if (line.includes(" + ")) {
      pairText = line;
      break;
    }
  }

  if (!pairText && text.includes(" + ")) {
    const parts = text.split("\n").map(x => x.trim()).filter(Boolean);
    pairText = parts.find(x => x.includes(" + ")) || "";
  }

  if (!pairText) return null;

  pairText = pairText
    .replace(/^.*?:\s*/g, "")
    .replace(/\s+/g, " ")
    .trim();

  const parts = pairText.split(" + ");
  if (parts.length < 2) return null;

  const a = parts[0].trim();
  const b = parts.slice(1).join(" + ").trim();

  if (!a || !b) return null;

  const scoreText = text.match(/(\d+)\s*\/\s*10/);
  const score = scoreText ? Math.min(100, Number(scoreText[1]) * 10) : 80;

  return { a, b, score, title };
}

function svRecipeActions(aName, bName, score) {
  const aSafe = svSafeNameForOnclick ? svSafeNameForOnclick(aName) : String(aName || "").replace(/`/g, "\\`");
  const bSafe = svSafeNameForOnclick ? svSafeNameForOnclick(bName) : String(bName || "").replace(/`/g, "\\`");
  const finalScore = Number(score || 80);

  let html = "";
  html += "<div class='btnRow' style='margin-top:12px;'>" +
    "<button class='btn btn2' onclick='saveCombo(`" + aSafe + "`,`" + bSafe + "`," + finalScore + ")'>Save</button>" +
    "<button class='btn btn2' onclick='shareCombo(`" + aSafe + "`,`" + bSafe + "`," + finalScore + ")'>Share</button>" +
  "</div>";

  if (typeof svRatingStars === "function") {
    html += svRatingStars(aName, bName);
  }

  if (typeof shopComboButtons === "function") {
    html += shopComboButtons(aName, bName);
  }

  return html;
}

function svAddRecipeActions() {
  const recipeScreen = document.getElementById("recipes");
  if (!recipeScreen) return;

  const cards = Array.from(recipeScreen.querySelectorAll(".match"));
  cards.forEach(card => {
    if (card.dataset.svRecipeActions === "1") return;
    const text = card.textContent || "";
    if (!text.includes("My take:") && !text.includes("Ratio:") && !text.includes("Use:")) return;

    const pair = svExtractRecipePairFromCard(card);
    if (!pair) return;

    card.dataset.svRecipeActions = "1";

    const oldSaveOnly = Array.from(card.querySelectorAll("button")).find(btn => {
      const t = (btn.textContent || "").trim().toLowerCase();
      return t === "save";
    });
    if (oldSaveOnly && oldSaveOnly.parentNode) {
      oldSaveOnly.parentNode.removeChild(oldSaveOnly);
    }

    card.insertAdjacentHTML("beforeend", svRecipeActions(pair.a, pair.b, pair.score));
  });
}

const svOriginalShow177 = typeof show === "function" ? show : null;
if (svOriginalShow177) {
  show = function(id) {
    svOriginalShow177(id);
    if (id === "recipes") {
      setTimeout(svAddRecipeActions, 100);
      setTimeout(svAddRecipeActions, 700);
    }
  };
}

setTimeout(svAddRecipeActions, 500);
setInterval(svAddRecipeActions, 2000);




/* Build 1.7.9 disables old edge-swipe listener */
function svInstallSwipeBack() {
  window.__svSwipeBackInstalled = true;
}




/* Build 1.7.9 Browser Back Fix */
let svHistoryReady = false;
let svHandlingPopState = false;

function svCurrentScreenId() {
  const active = document.querySelector(".screen.active");
  return active ? active.id : "home";
}

function svSafeShowForHistory(id) {
  if (typeof show === "function") {
    show(id || "home");
  }
}

const svOriginalShow179 = typeof show === "function" ? show : null;

if (svOriginalShow179) {
  show = function(id) {
    const target = id || "home";
    const before = svCurrentScreenId();

    svOriginalShow179(target);

    const after = svCurrentScreenId();

    if (svHistoryReady && !svHandlingPopState && after && after !== before) {
      history.pushState({ svScreen: after }, "", location.pathname + location.search + "#" + after);
    }
  };
}

function svInitHistoryBack() {
  if (svHistoryReady) return;
  svHistoryReady = true;

  const current = svCurrentScreenId();
  history.replaceState({ svScreen: current || "home" }, "", location.pathname + location.search + "#" + (current || "home"));

  window.addEventListener("popstate", function(event) {
    const screen = event.state && event.state.svScreen ? event.state.svScreen : "home";
    svHandlingPopState = true;

    if (svOriginalShow179) {
      svOriginalShow179(screen);
    } else if (typeof show === "function") {
      show(screen);
    }

    setTimeout(function() {
      svHandlingPopState = false;
    }, 50);
  });
}

setTimeout(svInitHistoryBack, 300);



/* Build 1.8 Ilmvatn Direct Product Links */
function svWithCoupon(url) {
  if (!url) return "";
  if (url.includes("coupon=ilmurinn")) return url;
  return url + (url.includes("?") ? "&" : "?") + "coupon=ilmurinn";
}

function svFindPerfumeByNameExact(name) {
  const n = String(name || "").trim().toLowerCase();
  return perfumes.find(p => String(p.name || "").trim().toLowerCase() === n);
}

function svIlmvatnProductUrl(fragranceName) {
  const p = svFindPerfumeByNameExact(fragranceName);
  if (p && p.shopUrl) return svWithCoupon(p.shopUrl);
  return ilmvatnSearchUrl(fragranceName);
}

function openIlmvatnSearch(fragranceName) {
  window.open(svIlmvatnProductUrl(fragranceName), "_blank", "noopener,noreferrer");
}

function svHasDirectIlmvatnLink(name) {
  const p = svFindPerfumeByNameExact(name);
  return !!(p && p.shopUrl);
}



/* Build 1.8.1 Expand Brands +More Fix */
const svExpandedBrands = {};

function svToggleBrandExpanded(brand) {
  svExpandedBrands[brand] = !svExpandedBrands[brand];
  renderBrandLibrary();
}

function renderBrandLibrary() {
  const input = document.getElementById("brandSearch");
  const select = document.getElementById("brandLibrarySelect");
  const result = document.getElementById("brandLibrary");

  if (!input || !select || !result) return;

  const q = String(input.value || "").trim().toLowerCase();

  if (typeof svFillBrandLibrarySelect === "function") {
    svFillBrandLibrarySelect();
  }

  const selectedBrand = select.value;
  const allBrands = Array.from(new Set(perfumes.map(p => p.brand).filter(Boolean))).sort();
  const filteredBrands = selectedBrand
    ? [selectedBrand]
    : (q ? allBrands.filter(brand => brand.toLowerCase().includes(q)) : allBrands);

  const fragranceMatches = q
    ? perfumes.filter(p =>
        String(p.name || "").toLowerCase().includes(q) ||
        String(p.brand || "").toLowerCase().includes(q)
      )
    : [];

  if (q && fragranceMatches.length && !selectedBrand) {
    result.innerHTML =
      "<div class='small gold' style='margin-top:14px; font-weight:800;'>Matching fragrances</div>" +
      fragranceMatches.slice(0, 80).map(p =>
        "<div class='match'>" +
          "<div class='resultHeader'><div class='fragRow'>" +
            fragranceThumb(p.name) +
            "<div class='fragText'><div class='matchName'>" + p.name + "</div><div class='small'>" + (p.brand || "") + "</div></div>" +
          "</div></div>" +
          "<span class='pill'>" + (p.gender || "Unisex") + "</span>" +
          (p.shopUrl ? "<span class='pill'>Available at ilmvatn.net</span>" : "") +
          "<div class='small'>Strength: " + (p.strength || 7) + "/10</div>" +
        "</div>"
      ).join("");
    return;
  }

  result.innerHTML = filteredBrands.map(brand => {
    const list = perfumes.filter(p => p.brand === brand).sort((a, b) => a.name.localeCompare(b.name));
    const expanded = !!svExpandedBrands[brand];
    const visible = expanded ? list : list.slice(0, 12);
    const safeBrand = String(brand).replace(/`/g, "\\`");

    return "<div class='match'>" +
      "<div class='resultHeader'><div><div class='matchName'>" + brand + "</div><div class='small'>" + list.length + " fragrances</div></div></div>" +
      visible.map(p =>
        "<div class='collectionItem'>" +
          "<div class='collectionInfo'><div class='collectionName'>" + p.name + "</div>" +
          "<div class='collectionMeta'>" + (p.gender || "Unisex") + " · Strength " + (p.strength || 7) + "/10" + (p.shopUrl ? " · Available at ilmvatn.net" : "") + "</div></div>" +
        "</div>"
      ).join("") +
      (list.length > 12
        ? "<button class='btn btn2 shareMini' onclick='svToggleBrandExpanded(`" + safeBrand + "`)'>" +
            (expanded ? "Show less" : "+" + (list.length - 12) + " more") +
          "</button>"
        : "") +
    "</div>";
  }).join("") || "<div class='empty'>No brands found.</div>";
}



/* Build 1.8.4 Direct Buy + Coupon Fix */
function svIsDirectIlmvatnProductUrl(url) {
  const u = String(url || "");
  return u.includes("ilmvatn.net/vara/") || u.includes("route=product/product") || u.includes("product_id=");
}

function svWithCoupon(url) {
  if (!url) return "";
  if (url.includes("coupon=ilmurinn")) return url;
  return url + (url.includes("?") ? "&" : "?") + "coupon=ilmurinn";
}

function svFindPerfumeByNameExact(name) {
  const n = String(name || "").trim().toLowerCase();
  return perfumes.find(p => String(p.name || "").trim().toLowerCase() === n);
}

function svIlmvatnSearchUrl(fragranceName) {
  return "https://ilmvatn.net/?route=product/search&search=" +
    encodeURIComponent(fragranceName || "") +
    "&coupon=ilmurinn";
}

function svIlmvatnProductUrl(fragranceName) {
  const p = svFindPerfumeByNameExact(fragranceName);
  if (p && p.shopUrl && svIsDirectIlmvatnProductUrl(p.shopUrl)) {
    return svWithCoupon(p.shopUrl);
  }
  return svIlmvatnSearchUrl(fragranceName);
}

function svHasDirectIlmvatnLink(name) {
  const p = svFindPerfumeByNameExact(name);
  return !!(p && p.shopUrl && svIsDirectIlmvatnProductUrl(p.shopUrl));
}

function openIlmvatnSearch(fragranceName) {
  window.open(svIlmvatnProductUrl(fragranceName), "_blank", "noopener,noreferrer");
}

function svShopButtonLabel(name, fallback) {
  return svHasDirectIlmvatnLink(name) ? fallback : fallback.replace("Buy", "Find");
}

function shopComboButtons(aName, bName) {
  const aSafe = String(aName || "").replace(/`/g, "\\`");
  const bSafe = String(bName || "").replace(/`/g, "\\`");
  const aDirect = svHasDirectIlmvatnLink(aName);
  const bDirect = svHasDirectIlmvatnLink(bName);

  return "<div class='match' style='margin-top:12px; padding:14px;'>" +
    "<div class='small gold' style='font-weight:800; margin-bottom:8px;'>Shop this combo</div>" +
    "<span class='pill'>" + (aDirect || bDirect ? "Direct product links where available" : "Search on ilmvatn.net") + "</span>" +
    "<div class='small' style='margin:10px 0;'>Coupon code <strong>ilmurinn</strong> is added automatically.</div>" +
    "<div class='toolRow'>" +
      "<button class='btn btn2' onclick='openIlmvatnSearch(`" + aSafe + "`)'>" + (aDirect ? "Buy first bottle" : "Find first bottle") + "</button>" +
      "<button class='btn btn2' onclick='openIlmvatnSearch(`" + bSafe + "`)'>" + (bDirect ? "Buy second bottle" : "Find second bottle") + "</button>" +
    "</div>" +
    "<button class='btn btn2 shareMini' onclick='openIlmvatnHome()'>Open ilmvatn.net</button>" +
  "</div>";
}



/* Build 1.8.5 Direct Product + Copy Coupon */
function svIsDirectIlmvatnProductUrl(url) {
  const u = String(url || "");
  return u.includes("ilmvatn.net/vara/") || u.includes("route=product/product") || u.includes("product_id=");
}

function svFindPerfumeByNameExact(name) {
  const n = String(name || "").trim().toLowerCase();
  return perfumes.find(p => String(p.name || "").trim().toLowerCase() === n);
}

function svIlmvatnSearchUrl(fragranceName) {
  return "https://ilmvatn.net/?route=product/search&search=" +
    encodeURIComponent(fragranceName || "") +
    "&coupon=ilmurinn";
}

function svCleanDirectProductUrl(url) {
  if (!url) return "";
  return String(url)
    .replace(/[?&]coupon=ilmurinn/g, "")
    .replace(/[?&]coupon=[^&]+/g, "")
    .replace("?&", "?")
    .replace(/\/\?$/, "/")
    .replace(/\?$/, "");
}

function svIlmvatnProductUrl(fragranceName) {
  const p = svFindPerfumeByNameExact(fragranceName);
  if (p && p.shopUrl && svIsDirectIlmvatnProductUrl(p.shopUrl)) {
    return svCleanDirectProductUrl(p.shopUrl);
  }
  return svIlmvatnSearchUrl(fragranceName);
}

function svHasDirectIlmvatnLink(name) {
  const p = svFindPerfumeByNameExact(name);
  return !!(p && p.shopUrl && svIsDirectIlmvatnProductUrl(p.shopUrl));
}

function openIlmvatnSearch(fragranceName) {
  window.open(svIlmvatnProductUrl(fragranceName), "_blank", "noopener,noreferrer");
}

function copyIlmvatnCoupon() {
  const code = "ilmurinn";
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(code).then(function() {
      alert("Coupon code copied: ilmurinn");
    }).catch(function() {
      prompt("Copy coupon code:", code);
    });
  } else {
    prompt("Copy coupon code:", code);
  }
}

function shopComboButtons(aName, bName) {
  const aSafe = String(aName || "").replace(/`/g, "\\`");
  const bSafe = String(bName || "").replace(/`/g, "\\`");
  const aDirect = svHasDirectIlmvatnLink(aName);
  const bDirect = svHasDirectIlmvatnLink(bName);

  return "<div class='match' style='margin-top:12px; padding:14px;'>" +
    "<div class='small gold' style='font-weight:800; margin-bottom:8px;'>Shop this combo</div>" +
    "<span class='pill'>" + (aDirect || bDirect ? "Direct product links where available" : "Search on ilmvatn.net") + "</span>" +
    "<div class='small' style='margin:10px 0;'>Use code: <strong>ilmurinn</strong></div>" +
    "<div class='toolRow'>" +
      "<button class='btn btn2' onclick='openIlmvatnSearch(`" + aSafe + "`)'>" + (aDirect ? "Buy first bottle" : "Find first bottle") + "</button>" +
      "<button class='btn btn2' onclick='openIlmvatnSearch(`" + bSafe + "`)'>" + (bDirect ? "Buy second bottle" : "Find second bottle") + "</button>" +
    "</div>" +
    "<button class='btn btn2 shareMini' onclick='copyIlmvatnCoupon()'>Copy code: ilmurinn</button>" +
    "<button class='btn btn2 shareMini' onclick='openIlmvatnHome()'>Open ilmvatn.net</button>" +
  "</div>";
}



/* Build 1.8.6 Ilmvatn Search URL Fix */
function svIsDirectIlmvatnProductUrl(url) {
  const u = String(url || "");
  return u.includes("ilmvatn.net/vara/") || u.includes("route=product/product") || u.includes("product_id=");
}

function svFindPerfumeByNameExact(name) {
  const n = String(name || "").trim().toLowerCase();
  return perfumes.find(p => String(p.name || "").trim().toLowerCase() === n);
}

function svCleanDirectProductUrl(url) {
  if (!url) return "";
  return String(url)
    .replace(/[?&]coupon=ilmurinn/g, "")
    .replace(/[?&]coupon=[^&]+/g, "")
    .replace("?&", "?")
    .replace(/\/\?$/, "/")
    .replace(/\?$/, "");
}

function svIlmvatnSearchUrl(fragranceName) {
  return "https://ilmvatn.net/?s=" + encodeURIComponent(fragranceName || "") + "&post_type=product";
}

function svIlmvatnProductUrl(fragranceName) {
  const p = svFindPerfumeByNameExact(fragranceName);
  if (p && p.shopUrl && svIsDirectIlmvatnProductUrl(p.shopUrl)) {
    return svCleanDirectProductUrl(p.shopUrl);
  }
  return svIlmvatnSearchUrl(fragranceName);
}

function svHasDirectIlmvatnLink(name) {
  const p = svFindPerfumeByNameExact(name);
  return !!(p && p.shopUrl && svIsDirectIlmvatnProductUrl(p.shopUrl));
}

function openIlmvatnSearch(fragranceName) {
  window.open(svIlmvatnProductUrl(fragranceName), "_blank", "noopener,noreferrer");
}

function openIlmvatnHome() {
  window.open("https://ilmvatn.net/?coupon=ilmurinn", "_blank", "noopener,noreferrer");
}

function copyIlmvatnCoupon() {
  const code = "ilmurinn";
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(code).then(function() {
      alert("Coupon code copied: ilmurinn");
    }).catch(function() {
      prompt("Copy coupon code:", code);
    });
  } else {
    prompt("Copy coupon code:", code);
  }
}

function shopComboButtons(aName, bName) {
  const aSafe = String(aName || "").replace(/`/g, "\\`");
  const bSafe = String(bName || "").replace(/`/g, "\\`");
  const aDirect = svHasDirectIlmvatnLink(aName);
  const bDirect = svHasDirectIlmvatnLink(bName);

  return "<div class='match' style='margin-top:12px; padding:14px;'>" +
    "<div class='small gold' style='font-weight:800; margin-bottom:8px;'>Shop this combo</div>" +
    "<span class='pill'>" + (aDirect || bDirect ? "Direct product links where available" : "Product search") + "</span>" +
    "<div class='small' style='margin:10px 0;'>Use code: <strong>ilmurinn</strong></div>" +
    "<div class='toolRow'>" +
      "<button class='btn btn2' onclick='openIlmvatnSearch(`" + aSafe + "`)'>" + (aDirect ? "Buy first bottle" : "Find first bottle") + "</button>" +
      "<button class='btn btn2' onclick='openIlmvatnSearch(`" + bSafe + "`)'>" + (bDirect ? "Buy second bottle" : "Find second bottle") + "</button>" +
    "</div>" +
    "<button class='btn btn2 shareMini' onclick='copyIlmvatnCoupon()'>Copy code: ilmurinn</button>" +
    "<button class='btn btn2 shareMini' onclick='openIlmvatnHome()'>Open ilmvatn.net with coupon</button>" +
  "</div>";
}



/* Build 1.8.9 Recipe Shop Fix
   Fixes Recipes cards so Shop buttons use real fragrance names, not recipe titles.
*/

function renderRecipes() {
  const cat = document.getElementById("recipeCat").value;
  const q = document.getElementById("recipeSearch").value.toLowerCase().trim();

  const list = recipes.filter(r =>
    (!cat || r.category === cat) &&
    (!q || (r.title + " " + r.a + " " + r.b + " " + r.vibe + " " + r.use).toLowerCase().includes(q))
  );

  document.getElementById("recipeList").innerHTML =
    "<div class='small gold' style='margin-top:14px;'>" + list.length + " recipes found</div>" +
    list.map(r =>
      "<div class='match'>" +
        "<div class='resultHeader'>" +
          "<div class='fragText'>" +
            "<div class='matchName'>" + r.title + "</div>" +
            "<div class='recipePair fragRow'>" +
              fragranceThumb(r.a) +
              fragranceThumb(r.b) +
              "<div class='small'>" + r.a + " + " + r.b + "</div>" +
            "</div>" +
          "</div>" +
          "<div class='score'>" + r.score + "/10</div>" +
        "</div>" +
        "<span class='pill'>" + r.category + "</span>" +
        "<span class='pill'>" + approvalStatus(r.a, r.b) + "</span>" +
        "<span class='pill'>AI Suggested</span>" +
        "<div class='why'><strong>My take:</strong> " + r.vibe + "</div>" +
        "<div class='small'><strong>Ratio:</strong> " + r.ratio + "</div>" +
        "<div class='small'><strong>Use:</strong> " + r.use + "</div>" +
        svComboActions(r.a, r.b, r.score * 10) +
      "</div>"
    ).join("");
}

/* Stop older recipe auto-parser from adding wrong shop links */
function svAddRecipeActions() {
  return;
}



/* Build 1.9.6 Premium Brand Monograms */
function svNormalizeBrandName(brand) {
  return String(brand || "").trim();
}

function svBrandMonogramFromBrand(brand) {
  const b = svNormalizeBrandName(brand);
  const map = {
    "Afnan": "AF",
    "Zimaya": "ZY",
    "Ajmal": "AJ",
    "Al Haramain": "AH",
    "Armaf": "AR",
    "Carolina Herrera": "CH",
    "Chanel": "CH",
    "Creed": "CR",
    "Dior": "DI",
    "Escentric Molecules": "EM",
    "French Avenue": "FA",
    "Fragrance World": "FW",
    "Giorgio Armani": "GA",
    "Kayali": "KY",
    "Jo Malone": "JM",
    "Giardini Di Toscana": "GT",
    "Sora Dora": "SD",
    "Simone Andreoli": "SA",
    "Marc Jacobs": "MJ",
    "Narciso Rodriguez": "NR",
    "Clean Reserve": "CR",
    "Phlur": "PH",
    "Ellis Brooklyn": "EB",
    "Superz": "SZ",
    "Khadlaj": "KH",
    "Lattafa": "LA",
    "Lancôme": "LN",
    "Lancome": "LN",
    "Louis Vuitton": "LV",
    "Maison Alhambra": "MA",
    "MFK": "MF",
    "Montale": "MO",
    "Nishane": "NI",
    "Paris Corner": "PC",
    "Rasasi": "RA",
    "Swiss Arabian": "SA",
    "Tom Ford": "TF",
    "Viktor & Rolf": "VR",
    "Xerjoff": "XJ",
    "Yves Saint Laurent": "YS"
  };

  if (map[b]) return map[b];

  const words = b.replace(/&/g, " ").split(/\s+/).filter(Boolean);
  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return "SV";
}

function svFindPerfumeForThumb(name) {
  const n = String(name || "").trim().toLowerCase();
  return perfumes.find(p => String(p.name || "").trim().toLowerCase() === n)
      || perfumes.find(p => n.includes(String(p.name || "").trim().toLowerCase()))
      || perfumes.find(p => String(p.name || "").trim().toLowerCase().includes(n));
}

function svBrandLabelShort(brand) {
  const b = svNormalizeBrandName(brand);
  if (!b) return "";
  const words = b.split(/\s+/).filter(Boolean);
  if (words.length === 1) return words[0].slice(0, 8).toUpperCase();
  return words.map(w => w[0]).join("").slice(0, 4).toUpperCase();
}

function fragranceThumb(name) {
  const p = svFindPerfumeForThumb(name);
  const brand = p && p.brand ? p.brand : "";
  const mono = svBrandMonogramFromBrand(brand || name);
  const label = svBrandLabelShort(brand);

  return "<div class='fragThumb'>" +
    "<span class='brandMono'>" + mono + "</span>" +
    (label ? "<span class='brandMonoSmall'>" + label + "</span>" : "") +
  "</div>";
}



/* Build 1.9.7 Clean Bottle Monograms */
function fragranceThumb(name) {
  const p = svFindPerfumeForThumb(name);
  const brand = p && p.brand ? p.brand : "";
  const mono = svBrandMonogramFromBrand(brand || name);

  return "<div class='fragThumb'>" +
    "<span class='brandMono'>" + mono + "</span>" +
  "</div>";
}



/* Build 2.0.0 Google Play Route Support */
function svOpenHashRouteOnLoad() {
  const h = String(location.hash || "").replace("#", "").trim();
  if (h === "privacy" || h === "about") {
    setTimeout(function() {
      if (typeof show === "function") show(h);
    }, 250);
  }
}

window.addEventListener("hashchange", function() {
  const h = String(location.hash || "").replace("#", "").trim();
  if (h === "privacy" || h === "about") {
    if (typeof show === "function") show(h);
  }
});

setTimeout(svOpenHashRouteOnLoad, 300);



/* Build 2.0.7 Search Normalize Fix */
function svNormalizeSearchText(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['’`´]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function svPerfumeSearchBlob(p) {
  const name = p && p.name ? p.name : "";
  const brand = p && p.brand ? p.brand : "";
  const shortName = p && p.shortName ? p.shortName : "";
  const notes = p && p.notes ? p.notes.join(" ") : "";

  let extra = "";
  const n = svNormalizeSearchText(name + " " + brand + " " + shortName);

  if (n.includes("lancome") || n.includes("lancome") || n.includes("lancôme")) {
    extra += " lancome lancôme idole idôle tresor trésor hypnose hypnôse la vie est belle ";
  }

  if (n.includes("angel") && n.includes("share")) {
    extra += " angel share angels share angel's share angels' share kilian ";
  }

  return svNormalizeSearchText(name + " " + brand + " " + shortName + " " + notes + " " + extra);
}

function svPerfumeMatchesQuery(p, query) {
  const q = svNormalizeSearchText(query);
  if (!q) return true;
  const blob = svPerfumeSearchBlob(p);
  return q.split(" ").every(part => blob.includes(part));
}

function svFindPerfumeForThumb(name) {
  const q = svNormalizeSearchText(name);
  return perfumes.find(p => svNormalizeSearchText(p.name) === q)
      || perfumes.find(p => svPerfumeMatchesQuery(p, name))
      || perfumes.find(p => q.includes(svNormalizeSearchText(p.name)))
      || perfumes.find(p => svNormalizeSearchText(p.name).includes(q));
}

function svFindPerfumeByNameExact(name) {
  const q = svNormalizeSearchText(name);
  return perfumes.find(p => svNormalizeSearchText(p.name) === q)
      || perfumes.find(p => svPerfumeMatchesQuery(p, name));
}

/* Patch common search inputs without changing UI */
function svPatchSearchInputsNormalize() {
  const inputs = Array.from(document.querySelectorAll("input[type='search'], input"));
  inputs.forEach(input => {
    if (input.dataset.svNormalizeSearch === "1") return;
    input.dataset.svNormalizeSearch = "1";
    input.addEventListener("input", function() {
      setTimeout(function() {
        if (typeof renderBrandLibrary === "function") {
          const active = document.querySelector(".screen.active");
          if (active && active.id === "brands") renderBrandLibrary();
        }
      }, 20);
    });
  });
}

setInterval(svPatchSearchInputsNormalize, 1500);

/* Override brand library search to support accents and apostrophes */
function renderBrandLibrary() {
  const input = document.getElementById("brandSearch");
  const select = document.getElementById("brandLibrarySelect");
  const result = document.getElementById("brandLibrary");

  if (!input || !select || !result) return;

  const qRaw = String(input.value || "").trim();
  const q = svNormalizeSearchText(qRaw);

  if (typeof svFillBrandLibrarySelect === "function") {
    svFillBrandLibrarySelect();
  }

  const selectedBrand = select.value;
  const allBrands = Array.from(new Set(perfumes.map(p => p.brand).filter(Boolean))).sort();
  const filteredBrands = selectedBrand
    ? [selectedBrand]
    : (q ? allBrands.filter(brand => svNormalizeSearchText(brand).includes(q)) : allBrands);

  const fragranceMatches = q
    ? perfumes.filter(p => svPerfumeMatchesQuery(p, qRaw))
    : [];

  if (q && fragranceMatches.length && !selectedBrand) {
    result.innerHTML =
      "<div class='small gold' style='margin-top:14px; font-weight:800;'>Matching fragrances</div>" +
      fragranceMatches.slice(0, 120).map(p =>
        "<div class='match'>" +
          "<div class='resultHeader'><div class='fragRow'>" +
            fragranceThumb(p.name) +
            "<div class='fragText'><div class='matchName'>" + p.name + "</div><div class='small'>" + (p.brand || "") + "</div></div>" +
          "</div></div>" +
          "<span class='pill'>" + (p.gender || "Unisex") + "</span>" +
          (p.shopUrl ? "<span class='pill'>Shop search ready</span>" : "") +
          "<div class='small'>Strength: " + (p.strength || 7) + "/10</div>" +
        "</div>"
      ).join("");
    return;
  }

  result.innerHTML = filteredBrands.map(brand => {
    const list = perfumes.filter(p => p.brand === brand).sort((a, b) => a.name.localeCompare(b.name));
    const expanded = typeof svExpandedBrands !== "undefined" ? !!svExpandedBrands[brand] : false;
    const visible = expanded ? list : list.slice(0, 12);
    const safeBrand = String(brand).replace(/`/g, "\\`");

    return "<div class='match'>" +
      "<div class='resultHeader'><div><div class='matchName'>" + brand + "</div><div class='small'>" + list.length + " fragrances</div></div></div>" +
      visible.map(p =>
        "<div class='collectionItem'>" +
          "<div class='collectionInfo'><div class='collectionName'>" + p.name + "</div>" +
          "<div class='collectionMeta'>" + (p.gender || "Unisex") + " · Strength " + (p.strength || 7) + "/10" + (p.shopUrl ? " · Shop search ready" : "") + "</div></div>" +
        "</div>"
      ).join("") +
      (list.length > 12 && typeof svToggleBrandExpanded === "function"
        ? "<button class='btn btn2 shareMini' onclick='svToggleBrandExpanded(`" + safeBrand + "`)'>" +
            (expanded ? "Show less" : "+" + (list.length - 12) + " more") +
          "</button>"
        : "") +
    "</div>";
  }).join("") || "<div class='empty'>No brands found.</div>";
}



/* Build 2.0.8 Brand Search Count Fix */
function svBrandMatchesQuery(brand, query) {
  const q = svNormalizeSearchText(query);
  if (!q) return true;
  const b = svNormalizeSearchText(brand);
  return q.split(" ").every(part => b.includes(part));
}

function svMatchingBrandsForQuery(query) {
  const q = svNormalizeSearchText(query);
  const allBrands = Array.from(new Set(perfumes.map(p => p.brand).filter(Boolean))).sort();

  if (!q) return allBrands;

  const brandMatches = allBrands.filter(brand => svBrandMatchesQuery(brand, query));
  const fragranceMatches = perfumes
    .filter(p => svPerfumeMatchesQuery(p, query))
    .map(p => p.brand)
    .filter(Boolean);

  return Array.from(new Set([...brandMatches, ...fragranceMatches])).sort();
}

function svFillBrandLibrarySelect() {
  const input = document.getElementById("brandSearch");
  const select = document.getElementById("brandLibrarySelect");
  if (!select) return;

  const query = input ? input.value : "";
  const matchingBrands = svMatchingBrandsForQuery(query);

  const current = select.value;
  select.innerHTML =
    "<option value=''>All matching brands</option>" +
    matchingBrands.map(brand => "<option value='" + brand.replace(/'/g, "&#39;") + "'>" + brand + " (" + perfumes.filter(p => p.brand === brand).length + ")</option>").join("");

  if (current && matchingBrands.includes(current)) {
    select.value = current;
  }
}

function renderBrandLibrary() {
  const input = document.getElementById("brandSearch");
  const select = document.getElementById("brandLibrarySelect");
  const result = document.getElementById("brandLibrary");

  if (!input || !select || !result) return;

  const qRaw = String(input.value || "").trim();
  const q = svNormalizeSearchText(qRaw);
  const allBrands = Array.from(new Set(perfumes.map(p => p.brand).filter(Boolean))).sort();

  svFillBrandLibrarySelect();

  const selectedBrand = select.value;
  const matchingBrands = svMatchingBrandsForQuery(qRaw);
  const filteredBrands = selectedBrand ? [selectedBrand] : matchingBrands;

  const countLine = document.querySelector("#brands .small, #brands .brandCount, #brands .showingBrands");
  if (countLine && String(countLine.textContent || "").toLowerCase().includes("showing")) {
    countLine.textContent = "Showing " + filteredBrands.length + " of " + allBrands.length + " brands";
  }

  const fragranceMatches = q
    ? perfumes.filter(p => svPerfumeMatchesQuery(p, qRaw))
    : [];

  let html = "";

  html += "<div class='small gold' style='margin-top:14px; font-weight:800;'>Showing " + filteredBrands.length + " of " + allBrands.length + " brands</div>";

  if (q && fragranceMatches.length && !selectedBrand) {
    html += "<div class='small gold' style='margin-top:18px; font-weight:800;'>Matching fragrances</div>";
    html += fragranceMatches.slice(0, 160).map(p =>
      "<div class='match'>" +
        "<div class='resultHeader'><div class='fragRow'>" +
          fragranceThumb(p.name) +
          "<div class='fragText'><div class='matchName'>" + p.name + "</div><div class='small'>" + (p.brand || "") + "</div></div>" +
        "</div></div>" +
        "<span class='pill'>" + (p.gender || "Unisex") + "</span>" +
        (p.shopUrl ? "<span class='pill'>Shop search ready</span>" : "") +
        "<div class='small'>Strength: " + (p.strength || 7) + "/10</div>" +
      "</div>"
    ).join("");

    result.innerHTML = html;
    return;
  }

  html += filteredBrands.map(brand => {
    const list = perfumes.filter(p => p.brand === brand).sort((a, b) => a.name.localeCompare(b.name));
    const expanded = typeof svExpandedBrands !== "undefined" ? !!svExpandedBrands[brand] : false;
    const visible = expanded ? list : list.slice(0, 12);
    const safeBrand = String(brand).replace(/`/g, "\\`");

    return "<div class='match'>" +
      "<div class='resultHeader'><div><div class='matchName'>" + brand + "</div><div class='small'>" + list.length + " fragrances</div></div></div>" +
      visible.map(p =>
        "<div class='collectionItem'>" +
          "<div class='collectionInfo'><div class='collectionName'>" + p.name + "</div>" +
          "<div class='collectionMeta'>" + (p.gender || "Unisex") + " · Strength " + (p.strength || 7) + "/10" + (p.shopUrl ? " · Shop search ready" : "") + "</div></div>" +
        "</div>"
      ).join("") +
      (list.length > 12 && typeof svToggleBrandExpanded === "function"
        ? "<button class='btn btn2 shareMini' onclick='svToggleBrandExpanded(`" + safeBrand + "`)'>" +
            (expanded ? "Show less" : "+" + (list.length - 12) + " more") +
          "</button>"
        : "") +
    "</div>";
  }).join("");

  result.innerHTML = html || "<div class='empty'>No brands found.</div>";
}

/* Extra patch for old top brand count if it exists */
function svPatchVisibleBrandCountText() {
  const active = document.querySelector(".screen.active");
  if (!active || active.id !== "brands") return;

  const input = document.getElementById("brandSearch");
  const q = input ? input.value : "";
  const allBrands = Array.from(new Set(perfumes.map(p => p.brand).filter(Boolean))).sort();
  const matchingBrands = svMatchingBrandsForQuery(q);

  Array.from(active.querySelectorAll(".small")).forEach(el => {
    const t = String(el.textContent || "");
    if (/Showing\s+\d+\s+of\s+\d+\s+brands/i.test(t)) {
      el.textContent = "Showing " + matchingBrands.length + " of " + allBrands.length + " brands";
    }
  });
}

setInterval(svPatchVisibleBrandCountText, 700);



/* Build 2.0.9 Brands Default + Auto Select Fix */
let svBrandsHasOpenedOnce = false;

function svResetBrandsDropdownToAll() {
  const select = document.getElementById("brandLibrarySelect");
  if (select) select.value = "";
}

function svAutoSelectBrandForQuery(query) {
  const select = document.getElementById("brandLibrarySelect");
  if (!select) return;

  const q = svNormalizeSearchText(query);
  const matchingBrands = svMatchingBrandsForQuery(query);

  if (!q) {
    select.value = "";
    return;
  }

  if (matchingBrands.length === 1) {
    select.value = matchingBrands[0];
    return;
  }

  const directBrand = matchingBrands.find(brand => svNormalizeSearchText(brand) === q)
    || matchingBrands.find(brand => svNormalizeSearchText(brand).includes(q));

  if (directBrand) select.value = directBrand;
}

function svClearBrandSearchHard() {
  const input = document.getElementById("brandSearch");
  const select = document.getElementById("brandLibrarySelect");

  if (input) input.value = "";
  if (select) select.value = "";

  if (typeof renderBrandLibrary === "function") renderBrandLibrary();
}

function svFillBrandLibrarySelect() {
  const input = document.getElementById("brandSearch");
  const select = document.getElementById("brandLibrarySelect");
  if (!select) return;

  const query = input ? input.value : "";
  const q = svNormalizeSearchText(query);
  const matchingBrands = svMatchingBrandsForQuery(query);
  const previous = select.value;

  select.innerHTML =
    "<option value=''>All matching brands</option>" +
    matchingBrands.map(brand => "<option value='" + brand.replace(/'/g, "&#39;") + "'>" + brand + " (" + perfumes.filter(p => p.brand === brand).length + ")</option>").join("");

  if (q) {
    if (previous && matchingBrands.includes(previous)) {
      select.value = previous;
    } else if (matchingBrands.length === 1) {
      select.value = matchingBrands[0];
    } else {
      const directBrand = matchingBrands.find(brand => svNormalizeSearchText(brand) === q)
        || matchingBrands.find(brand => svNormalizeSearchText(brand).includes(q));
      select.value = directBrand || "";
    }
  } else {
    select.value = "";
  }
}

function renderBrandLibrary() {
  const input = document.getElementById("brandSearch");
  const select = document.getElementById("brandLibrarySelect");
  const result = document.getElementById("brandLibrary");

  if (!input || !select || !result) return;

  const qRaw = String(input.value || "").trim();
  const q = svNormalizeSearchText(qRaw);
  const allBrands = Array.from(new Set(perfumes.map(p => p.brand).filter(Boolean))).sort();

  svFillBrandLibrarySelect();

  const selectedBrand = select.value;
  const matchingBrands = svMatchingBrandsForQuery(qRaw);
  const filteredBrands = selectedBrand ? [selectedBrand] : matchingBrands;

  const fragranceMatches = q
    ? perfumes.filter(p => svPerfumeMatchesQuery(p, qRaw))
    : [];

  let html = "";
  html += "<div class='small gold showingBrands' style='margin-top:14px; font-weight:800;'>Showing " + filteredBrands.length + " of " + allBrands.length + " brands</div>";

  if (q && fragranceMatches.length && !selectedBrand) {
    html += "<div class='small gold' style='margin-top:18px; font-weight:800;'>Matching fragrances</div>";
    html += fragranceMatches.slice(0, 160).map(p =>
      "<div class='match'>" +
        "<div class='resultHeader'><div class='fragRow'>" +
          fragranceThumb(p.name) +
          "<div class='fragText'><div class='matchName'>" + p.name + "</div><div class='small'>" + (p.brand || "") + "</div></div>" +
        "</div></div>" +
        "<span class='pill'>" + (p.gender || "Unisex") + "</span>" +
        (p.shopUrl ? "<span class='pill'>Shop search ready</span>" : "") +
        "<div class='small'>Strength: " + (p.strength || 7) + "/10</div>" +
      "</div>"
    ).join("");
    result.innerHTML = html;
    return;
  }

  html += filteredBrands.map(brand => {
    const list = perfumes.filter(p => p.brand === brand).sort((a, b) => a.name.localeCompare(b.name));
    const expanded = typeof svExpandedBrands !== "undefined" ? !!svExpandedBrands[brand] : false;
    const visible = expanded ? list : list.slice(0, 12);
    const safeBrand = String(brand).replace(/`/g, "\\`");

    return "<div class='match'>" +
      "<div class='resultHeader'><div><div class='matchName'>" + brand + "</div><div class='small'>" + list.length + " fragrances</div></div></div>" +
      visible.map(p =>
        "<div class='collectionItem'>" +
          "<div class='collectionInfo'><div class='collectionName'>" + p.name + "</div>" +
          "<div class='collectionMeta'>" + (p.gender || "Unisex") + " · Strength " + (p.strength || 7) + "/10" + (p.shopUrl ? " · Shop search ready" : "") + "</div></div>" +
        "</div>"
      ).join("") +
      (list.length > 12 && typeof svToggleBrandExpanded === "function"
        ? "<button class='btn btn2 shareMini' onclick='svToggleBrandExpanded(`" + safeBrand + "`)'>" +
            (expanded ? "Show less" : "+" + (list.length - 12) + " more") +
          "</button>"
        : "") +
    "</div>";
  }).join("");

  result.innerHTML = html || "<div class='empty'>No brands found.</div>";
}

function svPatchBrandsOpenDefault() {
  const active = document.querySelector(".screen.active");
  if (!active || active.id !== "brands") {
    svBrandsHasOpenedOnce = false;
    return;
  }

  const input = document.getElementById("brandSearch");
  const select = document.getElementById("brandLibrarySelect");

  if (!input || !select) return;

  if (!svBrandsHasOpenedOnce) {
    svBrandsHasOpenedOnce = true;
    if (!String(input.value || "").trim()) {
      select.value = "";
      renderBrandLibrary();
    }
  }

  if (!String(input.value || "").trim() && select.value === "Afnan") {
    select.value = "";
    renderBrandLibrary();
  }
}

function svPatchBrandClearButton() {
  const active = document.querySelector(".screen.active");
  if (!active || active.id !== "brands") return;

  Array.from(active.querySelectorAll("button")).forEach(btn => {
    const text = String(btn.textContent || "").trim().toLowerCase();
    if (text.includes("clear brand search") || text.includes("clear search")) {
      if (btn.dataset.svClearPatched === "1") return;
      btn.dataset.svClearPatched = "1";
      btn.addEventListener("click", function(e) {
        setTimeout(svClearBrandSearchHard, 20);
      });
    }
  });
}

function svPatchBrandSearchInputAutoSelect() {
  const input = document.getElementById("brandSearch");
  if (!input || input.dataset.svAutoBrandSelect === "1") return;

  input.dataset.svAutoBrandSelect = "1";
  input.addEventListener("input", function() {
    setTimeout(function() {
      svFillBrandLibrarySelect();
      svAutoSelectBrandForQuery(input.value);
      renderBrandLibrary();
    }, 40);
  });
}

setInterval(function() {
  svPatchBrandsOpenDefault();
  svPatchBrandClearButton();
  svPatchBrandSearchInputAutoSelect();
}, 500);



/* Build 2.1.3 Brand Fragrance Details */
let svExpandedFragranceDetails = {};

function svSafeJsString(value) {
  return String(value || "").replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$/g, "\\$");
}

function svToggleFragranceDetails(name) {
  const key = svNormalizeSearchText(name);
  svExpandedFragranceDetails[key] = !svExpandedFragranceDetails[key];
  if (typeof renderBrandLibrary === "function") renderBrandLibrary();
}

function svAddBrandFragranceToCollection(name) {
  const p = svFindPerfumeByNameExact(name) || perfumes.find(x => svNormalizeSearchText(x.name) === svNormalizeSearchText(name));
  const perfumeName = p ? p.name : name;

  try {
    if (typeof myCollection !== "undefined" && Array.isArray(myCollection)) {
      if (!myCollection.includes(perfumeName)) {
        myCollection.push(perfumeName);
        if (typeof saveCollection === "function") saveCollection();
        alert("Added to My Collection: " + perfumeName);
      } else {
        alert("Already in My Collection: " + perfumeName);
      }
      return;
    }
  } catch (e) {}

  try {
    const raw = localStorage.getItem("myCollection");
    const arr = raw ? JSON.parse(raw) : [];
    if (!arr.includes(perfumeName)) arr.push(perfumeName);
    localStorage.setItem("myCollection", JSON.stringify(arr));
    alert("Added to My Collection: " + perfumeName);
  } catch (e) {
    alert("Could not add to My Collection.");
  }
}

function svBrandFragranceRow(p) {
  const key = svNormalizeSearchText(p.name);
  const expanded = !!svExpandedFragranceDetails[key];
  const safeName = svSafeJsString(p.name);
  const notes = Array.isArray(p.notes) ? p.notes : [];
  const hasDirect = typeof svHasDirectIlmvatnLink === "function" ? svHasDirectIlmvatnLink(p.name) : false;

  return "<div class='brandFragranceRow' onclick='svToggleFragranceDetails(`" + safeName + "`)'>" +
    "<div class='brandFragranceTop'>" +
      "<div>" +
        "<div class='brandFragranceName'>" + p.name + "</div>" +
        "<div class='brandFragranceMeta'>" + (p.gender || "Unisex") + " · Strength " + (p.strength || 7) + "/10</div>" +
      "</div>" +
      "<span class='pill'>" + (expanded ? "Hide" : "Details") + "</span>" +
    "</div>" +
    (expanded ? 
      "<div class='brandDetails' onclick='event.stopPropagation()'>" +
        "<div class='small gold' style='font-weight:800;'>Notes</div>" +
        "<div class='noteChips'>" + (notes.length ? notes.map(n => "<span class='noteChip'>" + n + "</span>").join("") : "<span class='noteChip'>No notes added</span>") + "</div>" +
        "<div class='small' style='margin-top:10px;'><strong>Brand:</strong> " + (p.brand || "") + "</div>" +
        "<div class='small'><strong>Type:</strong> " + (p.gender || "Unisex") + "</div>" +
        "<div class='small'><strong>Strength:</strong> " + (p.strength || 7) + "/10</div>" +
        "<div class='toolRow detailsMiniBtn'>" +
          "<button class='btn btn2 shareMini' onclick='svAddBrandFragranceToCollection(`" + safeName + "`)'>Add to My Collection</button>" +
          "<button class='btn btn2 shareMini' onclick='openIlmvatnSearch(`" + safeName + "`)'>" + (hasDirect ? "Buy bottle" : "Find bottle") + "</button>" +
        "</div>" +
        "<button class='btn btn2 shareMini' onclick='copyIlmvatnCoupon()'>Copy code: ilmurinn</button>" +
      "</div>"
      : "") +
  "</div>";
}

function renderBrandLibrary() {
  const input = document.getElementById("brandSearch");
  const select = document.getElementById("brandLibrarySelect");
  const result = document.getElementById("brandLibrary");

  if (!input || !select || !result) return;

  const qRaw = String(input.value || "").trim();
  const q = svNormalizeSearchText(qRaw);
  const allBrands = Array.from(new Set(perfumes.map(p => p.brand).filter(Boolean))).sort();

  svFillBrandLibrarySelect();

  const selectedBrand = select.value;
  const matchingBrands = svMatchingBrandsForQuery(qRaw);
  const filteredBrands = selectedBrand ? [selectedBrand] : matchingBrands;

  const fragranceMatches = q
    ? perfumes.filter(p => svPerfumeMatchesQuery(p, qRaw))
    : [];

  let html = "";
  html += "<div class='small gold showingBrands' style='margin-top:14px; font-weight:800;'>Showing " + filteredBrands.length + " of " + allBrands.length + " brands</div>";

  if (q && fragranceMatches.length && !selectedBrand) {
    html += "<div class='small gold' style='margin-top:18px; font-weight:800;'>Matching fragrances</div>";
    html += fragranceMatches.slice(0, 160).map(p => svBrandFragranceRow(p)).join("");
    result.innerHTML = html;
    return;
  }

  html += filteredBrands.map(brand => {
    const list = perfumes.filter(p => p.brand === brand).sort((a, b) => a.name.localeCompare(b.name));
    const expanded = typeof svExpandedBrands !== "undefined" ? !!svExpandedBrands[brand] : false;
    const visible = expanded ? list : list.slice(0, 12);
    const safeBrand = String(brand).replace(/`/g, "\\`");

    return "<div class='match'>" +
      "<div class='resultHeader'><div><div class='matchName'>" + brand + "</div><div class='small'>" + list.length + " fragrances</div></div></div>" +
      visible.map(p => svBrandFragranceRow(p)).join("") +
      (list.length > 12 && typeof svToggleBrandExpanded === "function"
        ? "<button class='btn btn2 shareMini' onclick='svToggleBrandExpanded(`" + safeBrand + "`)'>" +
            (expanded ? "Show less" : "+" + (list.length - 12) + " more") +
          "</button>"
        : "") +
    "</div>";
  }).join("");

  result.innerHTML = html || "<div class='empty'>No brands found.</div>";
}



/* Build 2.1.7 Submit Recipe MVP */
function getSubmittedRecipes() {
  try {
    return JSON.parse(localStorage.getItem("svSubmittedRecipes") || "[]");
  } catch (e) {
    return [];
  }
}

function saveSubmittedRecipes(list) {
  localStorage.setItem("svSubmittedRecipes", JSON.stringify(list));
}

function populateSubmitRecipeDatalist() {
  const dl = document.getElementById("submitRecipePerfumeList");
  if (!dl || !Array.isArray(perfumes)) return;

  dl.innerHTML = perfumes
    .slice()
    .sort((a, b) => String(a.name).localeCompare(String(b.name)))
    .map(p => "<option value='" + String(p.name || "").replace(/'/g, "&#39;") + "'></option>")
    .join("");
}

function clearSubmitRecipeForm() {
  ["submitFrag1Search", "submitFrag2Search", "submitWhy", "submitName"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = "";
  });

  const ratio = document.getElementById("submitRatio");
  const occasion = document.getElementById("submitOccasion");
  const season = document.getElementById("submitSeason");

  if (ratio) ratio.value = "1 spray + 1 spray";
  if (occasion) occasion.value = "Anytime";
  if (season) season.value = "All seasons";
}

function saveSubmittedRecipe() {
  const f1 = document.getElementById("submitFrag1Search");
  const f2 = document.getElementById("submitFrag2Search");
  const ratio = document.getElementById("submitRatio");
  const occasion = document.getElementById("submitOccasion");
  const season = document.getElementById("submitSeason");
  const why = document.getElementById("submitWhy");
  const name = document.getElementById("submitName");

  const recipe = {
    id: Date.now(),
    fragrance1: f1 ? String(f1.value || "").trim() : "",
    fragrance2: f2 ? String(f2.value || "").trim() : "",
    ratio: ratio ? ratio.value : "1 spray + 1 spray",
    occasion: occasion ? occasion.value : "Anytime",
    season: season ? season.value : "All seasons",
    why: why ? String(why.value || "").trim() : "",
    author: name ? String(name.value || "").trim() : "",
    createdAt: new Date().toISOString()
  };

  if (!recipe.fragrance1 || !recipe.fragrance2) {
    alert("Choose two fragrances first.");
    return;
  }

  if (svNormalizeSearchText(recipe.fragrance1) === svNormalizeSearchText(recipe.fragrance2)) {
    alert("Choose two different fragrances.");
    return;
  }

  if (!recipe.why) {
    recipe.why = "No reason added yet.";
  }

  const list = getSubmittedRecipes();
  list.unshift(recipe);
  saveSubmittedRecipes(list.slice(0, 100));
  clearSubmitRecipeForm();
  renderSubmittedRecipes();
  alert("Recipe saved locally.");
}

function deleteSubmittedRecipe(id) {
  const list = getSubmittedRecipes().filter(r => String(r.id) !== String(id));
  saveSubmittedRecipes(list);
  renderSubmittedRecipes();
}

function useSubmittedRecipe(fragranceName) {
  if (typeof show === "function") show("find");
  setTimeout(function() {
    const inputs = Array.from(document.querySelectorAll("input"));
    const target = inputs.find(i => /fragrance|search|choose|find/i.test(String(i.placeholder || "") + " " + String(i.id || "")));
    if (target) {
      target.value = fragranceName;
      target.dispatchEvent(new Event("input", { bubbles: true }));
    }
  }, 250);
}

function renderSubmittedRecipes() {
  const holder = document.getElementById("submittedRecipesList");
  if (!holder) return;

  const list = getSubmittedRecipes();

  if (!list.length) {
    holder.innerHTML = "<div class='empty'>No submitted recipes yet.</div>";
    return;
  }

  holder.innerHTML = list.map(r => {
    const author = r.author ? " · by " + r.author : "";
    return "<div class='submittedRecipeCard'>" +
      "<div class='recipePair'>" + r.fragrance1 + "<br>+<br>" + r.fragrance2 + "</div>" +
      "<div class='recipeMetaLine'>" + r.ratio + " · " + r.occasion + " · " + r.season + author + "</div>" +
      "<div class='recipeWhy'>" + r.why + "</div>" +
      "<div class='recipeActions'>" +
        "<button class='btn btn2 shareMini' onclick='useSubmittedRecipe(`" + svSafeJsString(r.fragrance1) + "`)'>Layer fragrance 1</button>" +
        "<button class='btn btn2 shareMini' onclick='useSubmittedRecipe(`" + svSafeJsString(r.fragrance2) + "`)'>Layer fragrance 2</button>" +
        "<button class='btn btn2 shareMini' onclick='deleteSubmittedRecipe(" + r.id + ")'>Delete</button>" +
      "</div>" +
    "</div>";
  }).join("");
}

function svPatchSubmitRecipeScreen() {
  const active = document.querySelector(".screen.active");
  if (!active || active.id !== "submitRecipe") return;
  populateSubmitRecipeDatalist();
  renderSubmittedRecipes();
}

setInterval(svPatchSubmitRecipeScreen, 1000);



/* Build 2.1.9 My Collection Alias Fix */
function svResolvePerfumeNameForCollection(value) {
  const raw = String(value || "").trim();
  const q = svNormalizeSearchText(raw);

  const aliasMap = {
    "angel share": "By Kilian Angels' Share",
    "angels share": "By Kilian Angels' Share",
    "angelshare": "By Kilian Angels' Share",
    "angelsshare": "By Kilian Angels' Share",
    "kilian angel share": "By Kilian Angels' Share",
    "kilian angels share": "By Kilian Angels' Share",
    "by kilian angel share": "By Kilian Angels' Share",
    "by kilian angels share": "By Kilian Angels' Share"
  };

  if (aliasMap[q]) return aliasMap[q];

  const exact = perfumes.find(p => svNormalizeSearchText(p.name) === q);
  if (exact) return exact.name;

  const match = perfumes.find(p => svPerfumeMatchesQuery(p, raw));
  if (match) return match.name;

  return raw;
}

function svAddToCollectionResolved(value) {
  const finalName = svResolvePerfumeNameForCollection(value);

  try {
    if (typeof myCollection !== "undefined" && Array.isArray(myCollection)) {
      if (!myCollection.includes(finalName)) {
        myCollection.push(finalName);
        if (typeof saveCollection === "function") saveCollection();
        if (typeof renderCollection === "function") renderCollection();
        alert("Added to My Collection: " + finalName);
      } else {
        alert("Already in My Collection: " + finalName);
      }
      return true;
    }
  } catch (e) {}

  try {
    const raw = localStorage.getItem("myCollection");
    const arr = raw ? JSON.parse(raw) : [];
    if (!arr.includes(finalName)) arr.push(finalName);
    localStorage.setItem("myCollection", JSON.stringify(arr));
    if (typeof renderCollection === "function") renderCollection();
    alert("Added to My Collection: " + finalName);
    return true;
  } catch (e) {
    alert("Could not add to My Collection.");
    return false;
  }
}

function svPatchCollectionAddButtons() {
  const active = document.querySelector(".screen.active");
  if (!active || active.id !== "collection") return;

  const inputs = Array.from(active.querySelectorAll("input"));
  const collectionInput = inputs.find(input => {
    const t = String(input.id || "") + " " + String(input.placeholder || "") + " " + String(input.name || "");
    return /collection|fragrance|perfume|search|add/i.test(t);
  });

  Array.from(active.querySelectorAll("button")).forEach(btn => {
    const text = String(btn.textContent || "").trim().toLowerCase();
    if (!text.includes("add")) return;
    if (btn.dataset.svCollectionAliasPatched === "1") return;

    btn.dataset.svCollectionAliasPatched = "1";
    btn.addEventListener("click", function(e) {
      const value = collectionInput ? collectionInput.value : "";
      const q = svNormalizeSearchText(value);
      if (q.includes("angel share") || q.includes("angels share") || q.includes("kilian angel") || q.includes("kilian angels")) {
        e.preventDefault();
        e.stopImmediatePropagation();
        svAddToCollectionResolved(value);
        if (collectionInput) collectionInput.value = "";
        return false;
      }
    }, true);
  });
}

function svAddBrandFragranceToCollection(name) {
  return svAddToCollectionResolved(name);
}

/* Build 2.2.0 Collection Toggle Fix */
function svCollectionCanonicalName(value) {
  const raw = String(value || "").trim();
  const q = svNormalizeSearchText(raw);

  const aliases = {
    "angel share": "By Kilian Angels' Share",
    "angels share": "By Kilian Angels' Share",
    "angelshare": "By Kilian Angels' Share",
    "angelsshare": "By Kilian Angels' Share",
    "kilian angel share": "By Kilian Angels' Share",
    "kilian angels share": "By Kilian Angels' Share",
    "by kilian angel share": "By Kilian Angels' Share",
    "by kilian angels share": "By Kilian Angels' Share",
    "angels s share": "By Kilian Angels' Share",
    "angel s share": "By Kilian Angels' Share"
  };

  if (aliases[q]) return aliases[q];

  const exact = perfumes.find(p => svNormalizeSearchText(p.name) === q);
  if (exact) return exact.name;

  const shortExact = perfumes.find(p => svNormalizeSearchText(p.shortName || "") === q);
  if (shortExact) return shortExact.name;

  const match = perfumes.find(p => svPerfumeMatchesQuery(p, raw));
  if (match) return match.name;

  return raw;
}

function svReadCollectionSafe() {
  try {
    if (typeof myCollection !== "undefined" && Array.isArray(myCollection)) {
      return myCollection.slice();
    }
  } catch (e) {}

  try {
    return JSON.parse(localStorage.getItem("myCollection") || "[]");
  } catch (e) {
    return [];
  }
}

function svWriteCollectionSafe(list) {
  const clean = Array.from(new Set((list || []).filter(Boolean)));
  try {
    if (typeof myCollection !== "undefined" && Array.isArray(myCollection)) {
      myCollection.length = 0;
      clean.forEach(x => myCollection.push(x));
      if (typeof saveCollection === "function") saveCollection();
    }
  } catch (e) {}
  try {
    localStorage.setItem("myCollection", JSON.stringify(clean));
  } catch (e) {}
  try {
    if (typeof renderCollection === "function") renderCollection();
  } catch (e) {}
}

function svIsInCollection(value) {
  const canonical = svCollectionCanonicalName(value);
  const cq = svNormalizeSearchText(canonical);
  return svReadCollectionSafe().some(x => svNormalizeSearchText(svCollectionCanonicalName(x)) === cq || svNormalizeSearchText(x) === cq);
}

function svToggleCollectionItem(value) {
  const canonical = svCollectionCanonicalName(value);
  const cq = svNormalizeSearchText(canonical);
  let list = svReadCollectionSafe();

  const exists = list.some(x => svNormalizeSearchText(svCollectionCanonicalName(x)) === cq || svNormalizeSearchText(x) === cq);

  if (exists) {
    list = list.filter(x => !(svNormalizeSearchText(svCollectionCanonicalName(x)) === cq || svNormalizeSearchText(x) === cq));
  } else {
    list.push(canonical);
  }

  svWriteCollectionSafe(list);
  return !exists;
}

function svGetTextNameFromCollectionRow(row) {
  if (!row) return "";
  const nameEl = row.querySelector(".collectionName, .matchName, .brandFragranceName, strong, b");
  if (nameEl) return String(nameEl.textContent || "").trim();

  const clone = row.cloneNode(true);
  Array.from(clone.querySelectorAll("button, input, select, svg")).forEach(x => x.remove());
  const lines = String(clone.textContent || "").split("\n").map(x => x.trim()).filter(Boolean);
  return lines[0] || "";
}

function svPatchCollectionToggles() {
  const active = document.querySelector(".screen.active");
  if (!active || active.id !== "collection") return;

  const possibleRows = Array.from(active.querySelectorAll(".collectionItem, .match, .brandFragranceRow, li, .resultHeader, div"));
  possibleRows.forEach(row => {
    const buttons = Array.from(row.querySelectorAll("button"));
    buttons.forEach(btn => {
      const text = String(btn.textContent || "").trim().toLowerCase();
      const looksToggle = text === "" || text.includes("add") || text.includes("remove") || btn.className.includes("toggle") || btn.className.includes("switch");
      if (!looksToggle) return;
      if (btn.dataset.svToggleFix === "1") return;

      const rowText = svGetTextNameFromCollectionRow(row);
      const q = svNormalizeSearchText(rowText);
      if (!(q.includes("angel") || q.includes("kilian"))) return;

      btn.dataset.svToggleFix = "1";
      btn.addEventListener("click", function(e) {
        e.preventDefault();
        e.stopImmediatePropagation();

        const name = svGetTextNameFromCollectionRow(row);
        svToggleCollectionItem(name);
        setTimeout(function() {
          if (typeof renderCollection === "function") renderCollection();
        }, 30);
        return false;
      }, true);
    });

    const inputs = Array.from(row.querySelectorAll("input[type='checkbox'], input[type='radio']"));
    inputs.forEach(input => {
      if (input.dataset.svToggleFix === "1") return;
      const rowText = svGetTextNameFromCollectionRow(row);
      const q = svNormalizeSearchText(rowText);
      if (!(q.includes("angel") || q.includes("kilian"))) return;

      input.dataset.svToggleFix = "1";
      input.addEventListener("click", function(e) {
        e.preventDefault();
        e.stopImmediatePropagation();

        const name = svGetTextNameFromCollectionRow(row);
        const nowIn = svToggleCollectionItem(name);
        input.checked = nowIn;
        setTimeout(function() {
          if (typeof renderCollection === "function") renderCollection();
        }, 30);
        return false;
      }, true);
    });
  });
}

/* Make the Angel row itself clickable if the small toggle misses */
function svPatchAngelRowsDirectClick() {
  const active = document.querySelector(".screen.active");
  if (!active || active.id !== "collection") return;

  Array.from(active.querySelectorAll(".collectionItem, .match, li")).forEach(row => {
    if (row.dataset.svAngelRowPatched === "1") return;
    const name = svGetTextNameFromCollectionRow(row);
    const q = svNormalizeSearchText(name);
    if (!(q === "angels share" || q === "angel share" || q.includes("kilian angels share"))) return;

    row.dataset.svAngelRowPatched = "1";
    row.addEventListener("dblclick", function(e) {
      e.preventDefault();
      svToggleCollectionItem(name);
      return false;
    }, true);
  });
}

/* Build 2.2.1 Collection Toggle Hard Fix */
function svCollectionStorageKeys() {
  return ["myCollection", "svMyCollection", "collection", "ownedFragrances"];
}

function svCanonicalForCollectionRowName(value) {
  const raw = String(value || "").trim();
  const q = svNormalizeSearchText(raw);

  const aliasMap = {
    "angels share": "By Kilian Angels' Share",
    "angel share": "By Kilian Angels' Share",
    "kilian angels share": "By Kilian Angels' Share",
    "kilian angel share": "By Kilian Angels' Share",
    "by kilian angels share": "By Kilian Angels' Share",
    "by kilian angel share": "By Kilian Angels' Share"
  };

  if (aliasMap[q]) return aliasMap[q];

  const exact = perfumes.find(p => svNormalizeSearchText(p.name) === q);
  if (exact) return exact.name;

  const shortExact = perfumes.find(p => svNormalizeSearchText(p.shortName || "") === q);
  if (shortExact) return shortExact.name;

  const byDisplay = perfumes.find(p => {
    const display = svNormalizeSearchText((p.shortName || p.name) + " " + (p.brand || ""));
    return display.includes(q) || q.includes(svNormalizeSearchText(p.shortName || p.name));
  });
  if (byDisplay) return byDisplay.name;

  return raw;
}

function svReadAnyCollection() {
  try {
    if (typeof myCollection !== "undefined" && Array.isArray(myCollection)) return myCollection.slice();
  } catch (e) {}

  for (const key of svCollectionStorageKeys()) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed.slice();
    } catch (e) {}
  }
  return [];
}

function svWriteAnyCollection(list) {
  const clean = Array.from(new Set((list || []).filter(Boolean)));

  try {
    if (typeof myCollection !== "undefined" && Array.isArray(myCollection)) {
      myCollection.length = 0;
      clean.forEach(x => myCollection.push(x));
      if (typeof saveCollection === "function") saveCollection();
    }
  } catch (e) {}

  for (const key of svCollectionStorageKeys()) {
    try { localStorage.setItem(key, JSON.stringify(clean)); } catch (e) {}
  }

  try { if (typeof renderCollection === "function") renderCollection(); } catch (e) {}
}

function svToggleOwnedFragranceByName(displayName) {
  const canonical = svCanonicalForCollectionRowName(displayName);
  const cq = svNormalizeSearchText(canonical);
  let list = svReadAnyCollection();

  const exists = list.some(x => {
    const xq = svNormalizeSearchText(svCanonicalForCollectionRowName(x));
    return xq === cq || svNormalizeSearchText(x) === cq;
  });

  if (exists) {
    list = list.filter(x => {
      const xq = svNormalizeSearchText(svCanonicalForCollectionRowName(x));
      return !(xq === cq || svNormalizeSearchText(x) === cq);
    });
  } else {
    list.push(canonical);
  }

  svWriteAnyCollection(list);
  return !exists;
}

function svNameFromCollectionResultRow(row) {
  if (!row) return "";
  const nameEl = row.querySelector(".collectionName, .matchName, .brandFragranceName");
  if (nameEl) return String(nameEl.textContent || "").trim();

  const strong = row.querySelector("strong, b");
  if (strong) return String(strong.textContent || "").trim();

  const clone = row.cloneNode(true);
  Array.from(clone.querySelectorAll("button, input, select, svg, .toggle, .switch")).forEach(x => x.remove());
  const text = String(clone.textContent || "");
  const lines = text.split("\n").map(x => x.trim()).filter(Boolean);
  return lines[0] || "";
}

function svFindCollectionRowFromTarget(target) {
  if (!target) return null;
  return target.closest(".collectionItem, .match, .brandFragranceRow, li, .submittedRecipeCard, .resultHeader") ||
         target.closest("div");
}

function svInstallCollectionHardClickCapture() {
  if (window.__svCollectionHardClickCaptureInstalled) return;
  window.__svCollectionHardClickCaptureInstalled = true;

  document.addEventListener("click", function(e) {
    const active = document.querySelector(".screen.active");
    if (!active || active.id !== "collection") return;

    const target = e.target;
    const clickedControl = target.closest("button, input[type='checkbox'], input[type='radio'], .toggle, .switch, [role='switch']");
    if (!clickedControl) return;

    const row = svFindCollectionRowFromTarget(clickedControl);
    const name = svNameFromCollectionResultRow(row);
    if (!name) return;

    const isCollectionResult = !!row && (
      row.classList.contains("collectionItem") ||
      row.classList.contains("match") ||
      String(row.textContent || "").includes("Strength") ||
      String(row.textContent || "").includes("Kilian") ||
      String(row.textContent || "").includes("Mugler") ||
      String(row.textContent || "").includes("Maison Alhambra")
    );

    if (!isCollectionResult) return;

    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();

    const nowIn = svToggleOwnedFragranceByName(name);

    if (clickedControl.tagName === "INPUT") {
      clickedControl.checked = nowIn;
    }

    setTimeout(function() {
      try { if (typeof renderCollection === "function") renderCollection(); } catch (e) {}
    }, 60);

    return false;
  }, true);
}

function svPatchCollectionSwitchVisualState() {
  const active = document.querySelector(".screen.active");
  if (!active || active.id !== "collection") return;

  const rows = Array.from(active.querySelectorAll(".collectionItem, .match, li"));
  rows.forEach(row => {
    const name = svNameFromCollectionResultRow(row);
    if (!name) return;

    const canonical = svCanonicalForCollectionRowName(name);
    const cq = svNormalizeSearchText(canonical);
    const inCollection = svReadAnyCollection().some(x => svNormalizeSearchText(svCanonicalForCollectionRowName(x)) === cq || svNormalizeSearchText(x) === cq);

    Array.from(row.querySelectorAll("input[type='checkbox'], input[type='radio']")).forEach(input => {
      input.checked = inCollection;
    });

    Array.from(row.querySelectorAll("button, .toggle, .switch, [role='switch']")).forEach(btn => {
      if (inCollection) {
        btn.classList.add("active", "on", "selected");
        btn.setAttribute("aria-checked", "true");
      } else {
        btn.classList.remove("active", "on", "selected");
        btn.setAttribute("aria-checked", "false");
      }
    });
  });
}

svInstallCollectionHardClickCapture();
/* Build 2.2.2 My Collection Polish */
let svCollectionDetailsOpen = {};
let svCollectionShowOwnedOnly = false;

function svCollectionFindPerfume(value) {
  const canonical = svCanonicalForCollectionRowName ? svCanonicalForCollectionRowName(value) : String(value || "");
  const q = svNormalizeSearchText(canonical);
  return perfumes.find(p => svNormalizeSearchText(p.name) === q)
      || perfumes.find(p => svNormalizeSearchText(p.shortName || "") === q)
      || perfumes.find(p => svPerfumeMatchesQuery(p, canonical))
      || null;
}

function svCollectionCountOwned() {
  return svReadAnyCollection().length;
}

function svCollectionRemove(value) {
  const canonical = svCanonicalForCollectionRowName(value);
  const cq = svNormalizeSearchText(canonical);
  const list = svReadAnyCollection().filter(x => {
    const xq = svNormalizeSearchText(svCanonicalForCollectionRowName(x));
    return !(xq === cq || svNormalizeSearchText(x) === cq);
  });
  svWriteAnyCollection(list);
}

function svCollectionToggleDetails(value) {
  const canonical = svCanonicalForCollectionRowName(value);
  const key = svNormalizeSearchText(canonical);
  svCollectionDetailsOpen[key] = !svCollectionDetailsOpen[key];
  try { if (typeof renderCollection === "function") renderCollection(); } catch (e) {}
}

function svSuggestLayersFromMyCollection(baseName) {
  const base = svCollectionFindPerfume(baseName);
  const ownedNames = svReadAnyCollection();
  if (!base || ownedNames.length < 2) {
    alert("Add at least two fragrances to My Collection first.");
    return;
  }

  const ownedPerfumes = ownedNames.map(n => svCollectionFindPerfume(n)).filter(Boolean);
  const others = ownedPerfumes.filter(p => svNormalizeSearchText(p.name) !== svNormalizeSearchText(base.name));

  const scored = others.map(p => {
    const baseNotes = new Set((base.notes || []).map(n => svNormalizeSearchText(n)));
    const pNotes = new Set((p.notes || []).map(n => svNormalizeSearchText(n)));
    let shared = 0;
    baseNotes.forEach(n => { if (pNotes.has(n)) shared++; });

    const strengthBalance = 10 - Math.abs((base.strength || 7) - (p.strength || 7));
    const score = Math.min(10, Math.max(1, shared * 2 + strengthBalance * 0.6));
    return { perfume: p, score: Math.round(score) };
  }).sort((a, b) => b.score - a.score).slice(0, 5);

  const text = scored.map(x => x.perfume.name + " · " + x.score + "/10").join("\n");
  alert("Best layers from your collection for:\n" + base.name + "\n\n" + text);
}

function svCollectionRowPolished(name) {
  const p = svCollectionFindPerfume(name) || { name: name, brand: "", gender: "Unisex", strength: 7, notes: [] };
  const canonical = p.name || svCanonicalForCollectionRowName(name);
  const key = svNormalizeSearchText(canonical);
  const open = !!svCollectionDetailsOpen[key];
  const notes = Array.isArray(p.notes) ? p.notes : [];
  const safe = svSafeJsString ? svSafeJsString(canonical) : String(canonical).replace(/`/g, "\\`");

  return "<div class='collectionItem'>" +
    "<div class='collectionInfo'>" +
      "<div class='collectionName'>" + canonical + "</div>" +
      "<div class='collectionMeta'>" + (p.brand || "") + " · " + (p.gender || "Unisex") + " · Strength " + (p.strength || 7) + "/10</div>" +
      (open ? "<div class='collectionDetailsPanel'>" +
        "<div class='small gold' style='font-weight:800;'>Notes</div>" +
        "<div class='noteChips'>" + (notes.length ? notes.map(n => "<span class='noteChip'>" + n + "</span>").join("") : "<span class='noteChip'>No notes added</span>") + "</div>" +
        "<div class='collectionMiniActions'>" +
          "<button class='btn btn2 shareMini' onclick='event.stopPropagation(); svSuggestLayersFromMyCollection(`" + safe + "`)'>Suggest from My Collection</button>" +
          "<button class='btn btn2 shareMini' onclick='event.stopPropagation(); openIlmvatnSearch(`" + safe + "`)'>Find bottle</button>" +
          "<button class='btn btn2 shareMini' onclick='event.stopPropagation(); svCollectionRemove(`" + safe + "`)'>Remove</button>" +
        "</div>" +
      "</div>" : "") +
    "</div>" +
    "<button class='btn btn2 shareMini' onclick='event.stopPropagation(); svCollectionToggleDetails(`" + safe + "`)'>" + (open ? "Hide" : "Details") + "</button>" +
  "</div>";
}

function svRenderCollectionPolishOverlay() {
  const active = document.querySelector(".screen.active");
  if (!active || active.id !== "collection") return;

  if (active.dataset.svPolished === "1") return;
  active.dataset.svPolished = "1";

  const card = active.querySelector(".card, .recipeFormCard, .match") || active;
  const stat = document.createElement("div");
  stat.className = "collectionStatsCard";
  stat.id = "svCollectionStats";
  stat.innerHTML =
    "<div class='collectionStatsBig'>" + svCollectionCountOwned() + "</div>" +
    "<div class='collectionStatsSmall'>bottles in your collection</div>" +
    "<div class='collectionPolishTools'>" +
      "<label class='collectionOwnedOnly'><input id='svOwnedOnlyToggle' type='checkbox'> Show only owned</label>" +
      "<button class='btn btn2 shareMini' id='svRefreshCollectionBtn'>Refresh collection</button>" +
    "</div>";

  const insertAfter = active.querySelector("button[onclick*='Export'], button") || null;
  if (insertAfter && insertAfter.parentNode) {
    insertAfter.parentNode.insertAdjacentElement("afterend", stat);
  } else {
    active.insertBefore(stat, active.firstChild);
  }

  const toggle = document.getElementById("svOwnedOnlyToggle");
  if (toggle) {
    toggle.checked = svCollectionShowOwnedOnly;
    toggle.addEventListener("change", function() {
      svCollectionShowOwnedOnly = toggle.checked;
      active.dataset.svPolished = "0";
      if (typeof renderCollection === "function") renderCollection();
      setTimeout(svRenderCollectionPolishOverlay, 100);
    });
  }

  const refresh = document.getElementById("svRefreshCollectionBtn");
  if (refresh) refresh.addEventListener("click", function() {
    active.dataset.svPolished = "0";
    if (typeof renderCollection === "function") renderCollection();
    setTimeout(svRenderCollectionPolishOverlay, 100);
  });
}

/* Override renderCollection when possible for cleaner owned list */
if (typeof renderCollection === "function" && !window.__svOriginalRenderCollection) {
  window.__svOriginalRenderCollection = renderCollection;
  renderCollection = function() {
    try {
      window.__svOriginalRenderCollection();
    } catch (e) {}

    const active = document.querySelector(".screen.active");
    if (!active || active.id !== "collection") return;

    const owned = svReadAnyCollection();
    const statOld = document.getElementById("svCollectionStats");
    if (statOld) statOld.remove();

    const listCandidates = Array.from(active.querySelectorAll("#collectionList, #myCollectionList, .collectionList, .results, .match"));
    let listHolder = listCandidates.find(el => /collection|owned|fragrance/i.test(String(el.id || "") + " " + String(el.className || "")));

    if (!listHolder) {
      const allCollectionItems = Array.from(active.querySelectorAll(".collectionItem"));
      if (allCollectionItems.length) listHolder = allCollectionItems[0].parentElement;
    }

    if (svCollectionShowOwnedOnly && listHolder) {
      listHolder.innerHTML = owned.length
        ? owned.map(n => svCollectionRowPolished(n)).join("")
        : "<div class='empty'>No fragrances in your collection yet.</div>";
    }

    active.dataset.svPolished = "0";
    setTimeout(svRenderCollectionPolishOverlay, 60);
  };
}

/* Build 2.2.3 My Collection Full Database Search */
let svCollectionSearchResultsLimit = 250;

function svCollectionSearchQuery() {
  const active = document.querySelector(".screen.active");
  if (!active || active.id !== "collection") return "";

  const inputs = Array.from(active.querySelectorAll("input"));
  const searchInput = inputs.find(input => {
    const t = String(input.id || "") + " " + String(input.placeholder || "") + " " + String(input.name || "");
    return /collection|fragrance|perfume|search|add|bottle/i.test(t);
  });

  return searchInput ? String(searchInput.value || "").trim() : "";
}

function svCollectionSearchResults(query) {
  const q = svNormalizeSearchText(query);
  if (!q) return [];

  return perfumes
    .filter(p => svPerfumeMatchesQuery(p, query))
    .sort((a, b) => {
      const aq = svNormalizeSearchText((a.brand || "") + " " + a.name + " " + (a.shortName || ""));
      const bq = svNormalizeSearchText((b.brand || "") + " " + b.name + " " + (b.shortName || ""));

      const aExact = aq.includes(q) ? 1 : 0;
      const bExact = bq.includes(q) ? 1 : 0;
      if (aExact !== bExact) return bExact - aExact;

      return String(a.name).localeCompare(String(b.name));
    })
    .slice(0, svCollectionSearchResultsLimit);
}

function svCollectionResultRow(p) {
  const canonical = p.name;
  const safe = svSafeJsString ? svSafeJsString(canonical) : String(canonical).replace(/`/g, "\\`");
  const owned = svIsInCollection ? svIsInCollection(canonical) : svReadAnyCollection().includes(canonical);
  const notes = Array.isArray(p.notes) ? p.notes.slice(0, 5).join(" · ") : "";

  return "<div class='collectionItem'>" +
    "<div class='collectionInfo'>" +
      "<div class='collectionName'>" + p.name + "</div>" +
      "<div class='collectionMeta'>" + (p.brand || "") + " · " + (p.gender || "Unisex") + " · Strength " + (p.strength || 7) + "/10</div>" +
      (notes ? "<div class='collectionMeta'>" + notes + "</div>" : "") +
    "</div>" +
    "<button class='btn btn2 shareMini' onclick='event.stopPropagation(); svToggleOwnedFragranceByName(`" + safe + "`)'>" + (owned ? "Remove" : "Add") + "</button>" +
  "</div>";
}

function svRenderCollectionFullSearch() {
  const active = document.querySelector(".screen.active");
  if (!active || active.id !== "collection") return;

  if (svCollectionShowOwnedOnly) return;

  const query = svCollectionSearchQuery();
  if (!query) return;

  let holder = document.getElementById("svCollectionFullSearchResults");
  if (!holder) {
    holder = document.createElement("div");
    holder.id = "svCollectionFullSearchResults";
    holder.className = "recipeFormCard";

    const stat = document.getElementById("svCollectionStats");
    if (stat && stat.parentNode) {
      stat.insertAdjacentElement("afterend", holder);
    } else {
      const firstCard = active.querySelector(".collectionStatsCard, .recipeFormCard, .match, .card");
      if (firstCard && firstCard.parentNode) {
        firstCard.insertAdjacentElement("afterend", holder);
      } else {
        active.appendChild(holder);
      }
    }
  }

  const results = svCollectionSearchResults(query);
  holder.innerHTML =
    "<div class='matchName'>Database search</div>" +
    "<div class='small'>Showing " + results.length + " matches from " + perfumes.length + " fragrances.</div>" +
    (results.length
      ? results.map(p => svCollectionResultRow(p)).join("")
      : "<div class='empty'>No fragrances found. Try brand name or shorter search.</div>");
}

function svPatchCollectionInputsForFullSearch() {
  const active = document.querySelector(".screen.active");
  if (!active || active.id !== "collection") return;

  const inputs = Array.from(active.querySelectorAll("input"));
  inputs.forEach(input => {
    const t = String(input.id || "") + " " + String(input.placeholder || "") + " " + String(input.name || "");
    if (!/collection|fragrance|perfume|search|add|bottle/i.test(t)) return;
    if (input.dataset.svFullDbSearch === "1") return;

    input.dataset.svFullDbSearch = "1";
    input.addEventListener("input", function() {
      setTimeout(svRenderCollectionFullSearch, 60);
    });
  });
}

/* Expand datalists used by My Collection to full database */
function svPatchCollectionDatalistsFullDb() {
  const active = document.querySelector(".screen.active");
  if (!active || active.id !== "collection") return;

  Array.from(active.querySelectorAll("datalist")).forEach(dl => {
    if (dl.dataset.svFullDb === "1") return;
    dl.dataset.svFullDb = "1";
    dl.innerHTML = perfumes
      .slice()
      .sort((a, b) => String(a.name).localeCompare(String(b.name)))
      .map(p => "<option value='" + String(p.name || "").replace(/'/g, "&#39;") + "'></option>")
      .join("");
  });
}

/* Keep full search alive after original collection render */
/* Build 2.2.5 My Collection Result Card Fix */
function svCollectionPrettyName(p) {
  return String((p && p.name) || "")
    .replace(/\s+/g, " ")
    .replace(/9\s+PM/g, "9PM")
    .replace(/9\s+AM/g, "9AM")
    .trim();
}

function svCollectionResultCardClean(p) {
  const canonical = svCollectionPrettyName(p);
  const safe = svSafeJsString ? svSafeJsString(canonical) : String(canonical).replace(/`/g, "\\`");
  const owned = svIsInCollection ? svIsInCollection(canonical) : svReadAnyCollection().includes(canonical);
  const notes = Array.isArray(p.notes) ? p.notes.slice(0, 6).join(" · ") : "";

  return "<div class='svCollectionSearchCard'>" +
    "<div class='svCollectionSearchName'>" + canonical + "</div>" +
    "<div class='svCollectionSearchMeta'>" + (p.brand || "") + " · " + (p.gender || "Unisex") + " · Strength " + (p.strength || 7) + "/10</div>" +
    (notes ? "<div class='svCollectionSearchNotes'>" + notes + "</div>" : "") +
    "<div class='svCollectionSearchActions'>" +
      "<button class='btn btn2 shareMini' onclick='event.stopPropagation(); svToggleOwnedFragranceByName(`" + safe + "`); setTimeout(svRenderCollectionFullSearchClean, 80);'>" + (owned ? "Remove" : "Add") + "</button>" +
      "<button class='btn btn2 shareMini' onclick='event.stopPropagation(); openIlmvatnSearch(`" + safe + "`)'>Find bottle</button>" +
    "</div>" +
  "</div>";
}

function svRenderCollectionFullSearchClean() {
  const active = document.querySelector(".screen.active");
  if (!active || active.id !== "collection") return;
  if (typeof svCollectionShowOwnedOnly !== "undefined" && svCollectionShowOwnedOnly) return;

  const query = typeof svCollectionSearchQuery === "function" ? svCollectionSearchQuery() : "";
  if (!query) {
    const old = document.getElementById("svCollectionFullSearchResults");
    if (old) old.innerHTML = "";
    return;
  }

  let holder = document.getElementById("svCollectionFullSearchResults");
  if (!holder) {
    holder = document.createElement("div");
    holder.id = "svCollectionFullSearchResults";
    holder.className = "recipeFormCard";
    const stat = document.getElementById("svCollectionStats");
    if (stat && stat.parentNode) {
      stat.insertAdjacentElement("afterend", holder);
    } else {
      const firstCard = active.querySelector(".collectionStatsCard, .recipeFormCard, .match, .card");
      if (firstCard && firstCard.parentNode) firstCard.insertAdjacentElement("afterend", holder);
      else active.appendChild(holder);
    }
  }

  const results = typeof svCollectionSearchResults === "function" ? svCollectionSearchResults(query) : [];
  holder.innerHTML =
    "<div class='matchName'>Database search</div>" +
    "<div class='small'>Showing " + results.length + " matches from " + perfumes.length + " fragrances.</div>" +
    (results.length
      ? results.map(p => svCollectionResultCardClean(p)).join("")
      : "<div class='empty'>No fragrances found. Try brand name or shorter search.</div>");
}

/* Override old full search renderer if present */
if (typeof svRenderCollectionFullSearch === "function") {
  svRenderCollectionFullSearch = svRenderCollectionFullSearchClean;
}

/* Build 2.2.6 My Collection Clean Layout Fix */
function svCleanCollectionNameText(value) {
  return String(value || "")
    .replace(/\s+/g, " ")
    .replace(/Afnan 9 PM/g, "Afnan 9PM")
    .replace(/Afnan 9 AM/g, "Afnan 9AM")
    .replace(/9 PM/g, "9PM")
    .replace(/9 AM/g, "9AM")
    .trim();
}

function svCollectionCardHTML(p, mode) {
  const name = svCleanCollectionNameText(p.name || "");
  const safe = svSafeJsString ? svSafeJsString(name) : String(name).replace(/`/g, "\\`");
  const notes = Array.isArray(p.notes) ? p.notes.slice(0, 6).join(" · ") : "";
  const owned = typeof svIsInCollection === "function" ? svIsInCollection(name) : false;
  const action = mode === "owned" ? "Details" : (owned ? "Remove" : "Add");

  return "<div class='collectionItem svCleanCollectionCard'>" +
    "<div class='collectionInfo'>" +
      "<div class='collectionName'>" + name + "</div>" +
      "<div class='collectionMeta'>" + (p.brand || "") + " · " + (p.gender || "Unisex") + " · Strength " + (p.strength || 7) + "/10</div>" +
      (notes ? "<div class='collectionMeta'>" + notes + "</div>" : "") +
    "</div>" +
    (mode === "owned"
      ? "<button class='btn btn2 shareMini' onclick='event.stopPropagation(); svCollectionToggleDetails(`" + safe + "`)'>" + action + "</button>"
      : "<button class='btn btn2 shareMini' onclick='event.stopPropagation(); svToggleOwnedFragranceByName(`" + safe + "`); setTimeout(svRenderCollectionFullSearchClean2, 80);'>" + action + "</button>"
    ) +
  "</div>";
}

function svRenderCollectionFullSearchClean2() {
  const active = document.querySelector(".screen.active");
  if (!active || active.id !== "collection") return;
  if (typeof svCollectionShowOwnedOnly !== "undefined" && svCollectionShowOwnedOnly) return;

  const query = typeof svCollectionSearchQuery === "function" ? svCollectionSearchQuery() : "";
  if (!query) return;

  let holder = document.getElementById("svCollectionFullSearchResults");
  if (!holder) {
    holder = document.createElement("div");
    holder.id = "svCollectionFullSearchResults";
    holder.className = "recipeFormCard";
    const stat = document.getElementById("svCollectionStats");
    if (stat && stat.parentNode) stat.insertAdjacentElement("afterend", holder);
    else active.appendChild(holder);
  }

  const results = typeof svCollectionSearchResults === "function" ? svCollectionSearchResults(query) : [];
  holder.innerHTML =
    "<div class='matchName'>Database search</div>" +
    "<div class='small'>Showing " + results.length + " matches from " + perfumes.length + " fragrances.</div>" +
    (results.length
      ? results.map(p => svCollectionCardHTML(p, "search")).join("")
      : "<div class='empty'>No fragrances found. Try brand name or shorter search.</div>");
}

function svRepairUglyCollectionRows() {
  const active = document.querySelector(".screen.active");
  if (!active || active.id !== "collection") return;

  Array.from(active.querySelectorAll(".collectionItem")).forEach(row => {
    if (row.classList.contains("svCleanCollectionCard")) return;

    const nameEl = row.querySelector(".collectionName");
    if (nameEl) {
      nameEl.textContent = svCleanCollectionNameText(nameEl.textContent);
    }

    Array.from(row.childNodes).forEach(node => {
      if (node.nodeType === Node.TEXT_NODE && String(node.textContent || "").trim() === ".") {
        node.textContent = "";
      }
    });
  });
}

/* Override search renderers again, later than prior patches */
if (typeof svRenderCollectionFullSearch === "function") {
  svRenderCollectionFullSearch = svRenderCollectionFullSearchClean2;
}
if (typeof svRenderCollectionFullSearchClean === "function") {
  svRenderCollectionFullSearchClean = svRenderCollectionFullSearchClean2;
}

/* Build 2.2.7 My Collection Toggle Button Visual Fix */
function svCollectionShortNotes(p) {
  return Array.isArray(p.notes) ? p.notes.slice(0, 5).join(" · ") : "";
}

function svCollectionCardHTMLFixed(p, mode) {
  const name = svCleanCollectionNameText ? svCleanCollectionNameText(p.name || "") : String(p.name || "");
  const safe = svSafeJsString ? svSafeJsString(name) : String(name).replace(/`/g, "\\`");
  const notes = svCollectionShortNotes(p);
  const owned = typeof svIsInCollection === "function" ? svIsInCollection(name) : false;

  if (mode === "owned") {
    return "<div class='collectionItem svCleanCollectionCard'>" +
      "<div class='collectionInfo'>" +
        "<div class='collectionName'>" + name + "</div>" +
        "<div class='collectionMeta'>" + (p.brand || "") + " · " + (p.gender || "Unisex") + " · Strength " + (p.strength || 7) + "/10</div>" +
        (notes ? "<div class='collectionMeta'>" + notes + "</div>" : "") +
        "<div class='svOwnedBadge'>Owned</div>" +
      "</div>" +
      "<button class='btn btn2 shareMini' onclick='event.stopPropagation(); svCollectionToggleDetails(`" + safe + "`)'>Details</button>" +
      "<button class='btn btn2 shareMini' onclick='event.stopPropagation(); svCollectionRemove(`" + safe + "`)'>Remove</button>" +
    "</div>";
  }

  return "<div class='svCollectionSearchCard'>" +
    "<div class='svCollectionSearchName'>" + name + "</div>" +
    "<div class='svCollectionSearchMeta'>" + (p.brand || "") + " · " + (p.gender || "Unisex") + " · Strength " + (p.strength || 7) + "/10</div>" +
    (notes ? "<div class='svCollectionSearchNotes'>" + notes + "</div>" : "") +
    (owned ? "<div class='svOwnedBadge'>Already owned</div>" : "") +
    "<div class='svCollectionSearchActions'>" +
      "<button class='btn btn2 shareMini' onclick='event.stopPropagation(); svToggleOwnedFragranceByName(`" + safe + "`); setTimeout(svRenderCollectionFullSearchFixed, 80);'>" + (owned ? "Remove" : "Add") + "</button>" +
      "<button class='btn btn2 shareMini' onclick='event.stopPropagation(); openIlmvatnSearch(`" + safe + "`)'>Find bottle</button>" +
    "</div>" +
  "</div>";
}

function svRenderCollectionFullSearchFixed() {
  const active = document.querySelector(".screen.active");
  if (!active || active.id !== "collection") return;
  if (typeof svCollectionShowOwnedOnly !== "undefined" && svCollectionShowOwnedOnly) return;

  const query = typeof svCollectionSearchQuery === "function" ? svCollectionSearchQuery() : "";
  if (!query) return;

  let holder = document.getElementById("svCollectionFullSearchResults");
  if (!holder) {
    holder = document.createElement("div");
    holder.id = "svCollectionFullSearchResults";
    holder.className = "recipeFormCard";
    const stat = document.getElementById("svCollectionStats");
    if (stat && stat.parentNode) stat.insertAdjacentElement("afterend", holder);
    else active.appendChild(holder);
  }

  const results = typeof svCollectionSearchResults === "function" ? svCollectionSearchResults(query) : [];
  holder.innerHTML =
    "<div class='matchName'>Database search</div>" +
    "<div class='small'>Showing " + results.length + " matches from " + perfumes.length + " fragrances.</div>" +
    (results.length
      ? results.map(p => svCollectionCardHTMLFixed(p, "search")).join("")
      : "<div class='empty'>No fragrances found. Try brand name or shorter search.</div>");
}

if (typeof svCollectionCardHTML === "function") svCollectionCardHTML = svCollectionCardHTMLFixed;
if (typeof svCollectionResultCardClean === "function") svCollectionResultCardClean = function(p) { return svCollectionCardHTMLFixed(p, "search"); };
if (typeof svRenderCollectionFullSearch === "function") svRenderCollectionFullSearch = svRenderCollectionFullSearchFixed;
if (typeof svRenderCollectionFullSearchClean === "function") svRenderCollectionFullSearchClean = svRenderCollectionFullSearchFixed;
if (typeof svRenderCollectionFullSearchClean2 === "function") svRenderCollectionFullSearchClean2 = svRenderCollectionFullSearchFixed;

function svRemoveGhostToggleDots() {
  const active = document.querySelector(".screen.active");
  if (!active || active.id !== "collection") return;

  Array.from(active.querySelectorAll(".collectionItem, .match, .svCollectionSearchCard")).forEach(row => {
    Array.from(row.children).forEach(child => {
      const text = String(child.textContent || "").trim();
      const cls = String(child.className || "");
      if (!text && !child.matches("button,input,select") && !cls.includes("homeIcon")) {
        child.style.display = "none";
      }
    });
  });
}

/* Build 2.2.8 My Collection Blank Button Text Fix */
function svCollectionButtonLabelForRow(row, btn) {
  const rawText = String(btn.textContent || "").trim();
  if (rawText) return rawText;

  const rowName = typeof svNameFromCollectionResultRow === "function"
    ? svNameFromCollectionResultRow(row)
    : (typeof svNameFromCollectionRow === "function" ? svNameFromCollectionRow(row) : "");

  if (!rowName) return "Add";

  const owned = typeof svIsInCollection === "function"
    ? svIsInCollection(rowName)
    : (typeof svReadAnyCollection === "function" ? svReadAnyCollection().includes(rowName) : false);

  return owned ? "Remove" : "Add";
}

function svFixBlankCollectionButtons() {
  const active = document.querySelector(".screen.active");
  if (!active || active.id !== "collection") return;

  const rows = Array.from(active.querySelectorAll(".collectionItem, .match, .svCollectionSearchCard"));
  rows.forEach(row => {
    const buttons = Array.from(row.querySelectorAll("button"));
    buttons.forEach(btn => {
      const current = String(btn.textContent || "").trim();
      const aria = String(btn.getAttribute("aria-label") || "").trim();

      if (!current && !aria) {
        const label = svCollectionButtonLabelForRow(row, btn);
        btn.textContent = label;
        btn.setAttribute("aria-label", label);
      }

      btn.classList.add("svFixedCollectionButton");

      if (String(btn.textContent || "").trim().toLowerCase() === "remove") {
        btn.setAttribute("data-action", "remove");
      } else if (String(btn.textContent || "").trim().toLowerCase() === "add") {
        btn.setAttribute("data-action", "add");
      }
    });
  });
}

/* Replace empty original buttons with working labelled buttons when needed */
function svRepairCollectionButtonClicks() {
  const active = document.querySelector(".screen.active");
  if (!active || active.id !== "collection") return;

  Array.from(active.querySelectorAll(".collectionItem, .match")).forEach(row => {
    const buttons = Array.from(row.querySelectorAll("button"));
    buttons.forEach(btn => {
      if (btn.dataset.svBlankButtonFixed === "1") return;

      const label = String(btn.textContent || btn.getAttribute("aria-label") || "").trim().toLowerCase();
      if (!["add", "remove"].includes(label)) return;

      btn.dataset.svBlankButtonFixed = "1";
      btn.addEventListener("click", function(e) {
        const name = typeof svNameFromCollectionResultRow === "function" ? svNameFromCollectionResultRow(row) : "";
        if (!name) return;

        e.preventDefault();
        e.stopImmediatePropagation();

        if (label === "remove" && typeof svCollectionRemove === "function") {
          svCollectionRemove(name);
        } else if (typeof svToggleOwnedFragranceByName === "function") {
          svToggleOwnedFragranceByName(name);
        }

        setTimeout(function() {
          if (typeof renderCollection === "function") renderCollection();
          svFixBlankCollectionButtons();
        }, 80);
        return false;
      }, true);
    });
  });
}

/* Build 2.3.0 My Collection Rebuild */
function svMCNorm(value) {
  return svNormalizeSearchText(String(value || ""));
}

function svMCGetOwned() {
  try {
    if (typeof getCollection === "function") return getCollection();
  } catch (e) {}

  try {
    if (typeof svCollectionCache !== "undefined" && Array.isArray(svCollectionCache)) return svCollectionCache.slice();
  } catch (e) {}

  try {
    return JSON.parse(localStorage.getItem("sv_collection") || "[]");
  } catch (e) {
    return [];
  }
}

function svMCSetOwned(list) {
  const clean = Array.from(new Set((list || []).filter(Boolean)));

  try {
    if (typeof svCollectionCache !== "undefined" && Array.isArray(svCollectionCache)) {
      svCollectionCache.length = 0;
      clean.forEach(x => svCollectionCache.push(x));
    }
  } catch (e) {}

  try {
    localStorage.setItem("sv_collection", JSON.stringify(clean));
    localStorage.setItem("myCollection", JSON.stringify(clean));
    localStorage.setItem("svMyCollection", JSON.stringify(clean));
  } catch (e) {}

  try {
    const ref = typeof svCollectionRef === "function" ? svCollectionRef() : null;
    if (typeof svCloudReady !== "undefined" && svCloudReady && ref && typeof firebase !== "undefined") {
      ref.get().then(snapshot => {
        const batch = firebase.firestore().batch();
        snapshot.forEach(doc => batch.delete(doc.ref));
        clean.forEach(name => batch.set(ref.doc(encodeURIComponent(name)), { name, updatedAt: Date.now() }));
        return batch.commit();
      }).catch(error => console.warn("Cloud collection sync failed:", error));
    }
  } catch (e) {}
}

function svMCCanonicalName(value) {
  const raw = String(value || "").trim();
  const q = svMCNorm(raw);

  const aliases = {
    "angel share": "By Kilian Angels' Share",
    "angels share": "By Kilian Angels' Share",
    "kilian angel share": "By Kilian Angels' Share",
    "kilian angels share": "By Kilian Angels' Share",
    "turathi electric": "Afnan Turathi Electric",
    "afnan turathi electric": "Afnan Turathi Electric",
    "turathi electric edp": "Afnan Turathi Electric"
  };

  if (aliases[q]) return aliases[q];

  const exact = perfumes.find(p => svMCNorm(p.name) === q);
  if (exact) return exact.name;

  const shortExact = perfumes.find(p => svMCNorm(p.shortName || "") === q);
  if (shortExact) return shortExact.name;

  return raw;
}

function svMCIsOwned(name) {
  const canonical = svMCCanonicalName(name);
  const cq = svMCNorm(canonical);
  return svMCGetOwned().some(x => svMCNorm(svMCCanonicalName(x)) === cq || svMCNorm(x) === cq);
}

function svMCToggle(name) {
  const canonical = svMCCanonicalName(name);
  const cq = svMCNorm(canonical);
  let owned = svMCGetOwned();

  const exists = owned.some(x => svMCNorm(svMCCanonicalName(x)) === cq || svMCNorm(x) === cq);

  if (exists) {
    owned = owned.filter(x => !(svMCNorm(svMCCanonicalName(x)) === cq || svMCNorm(x) === cq));
  } else {
    owned.push(canonical);
  }

  svMCSetOwned(owned);
  svMCRenderCollection();
}

function svMCFindPerfume(name) {
  const canonical = svMCCanonicalName(name);
  const q = svMCNorm(canonical);
  return perfumes.find(p => svMCNorm(p.name) === q)
      || perfumes.find(p => svMCNorm(p.shortName || "") === q)
      || perfumes.find(p => svPerfumeMatchesQuery(p, canonical))
      || null;
}

function svMCSearchResults(query, brand) {
  const q = svMCNorm(query);
  const ownedOnly = false;

  return perfumes.filter(p => {
    if (brand && p.brand !== brand) return false;
    if (!q) return false;

    const haystack = svMCNorm(
      (p.brand || "") + " " +
      (p.name || "") + " " +
      (p.shortName || "") + " " +
      ((p.notes || []).join(" "))
    );

    return haystack.includes(q);
  }).sort((a, b) => {
    const aq = svMCNorm((a.brand || "") + " " + a.name + " " + (a.shortName || ""));
    const bq = svMCNorm((b.brand || "") + " " + b.name + " " + (b.shortName || ""));

    const aStarts = aq.startsWith(q) ? 1 : 0;
    const bStarts = bq.startsWith(q) ? 1 : 0;
    if (aStarts !== bStarts) return bStarts - aStarts;

    return String(a.name).localeCompare(String(b.name));
  }).slice(0, 80);
}

function svMCCleanDisplayName(p) {
  const name = p ? (p.name || "") : "";
  return String(name)
    .replace(/\s+/g, " ")
    .replace(/9\s+PM/g, "9PM")
    .replace(/9\s+AM/g, "9AM")
    .trim();
}

function svMCCard(p) {
  const displayName = svMCCleanDisplayName(p);
  const safe = svSafeJsString ? svSafeJsString(displayName) : displayName.replace(/`/g, "\\`");
  const owned = svMCIsOwned(displayName);
  const notes = Array.isArray(p.notes) ? p.notes.slice(0, 6).join(" · ") : "";

  return "<div class='svCollectionCleanCard'>" +
    "<div class='svCollectionCleanName'>" + svEscapeHtml(displayName) + "</div>" +
    "<div class='svCollectionCleanMeta'>" + svEscapeHtml((p.brand || "Other") + " · " + (p.gender || "Unisex") + " · Strength " + (p.strength || 7) + "/10") + "</div>" +
    (notes ? "<div class='svCollectionCleanNotes'>" + svEscapeHtml(notes) + "</div>" : "") +
    (owned ? "<div class='svOwnedBadge'>Already owned</div>" : "") +
    "<div class='svCollectionCleanActions'>" +
      "<button class='svCollectionCleanBtn' onclick='svMCToggle(`" + safe + "`)'>" + (owned ? "Remove" : "Add") + "</button>" +
      "<button class='svCollectionCleanBtn' onclick='openIlmvatnSearch(`" + safe + "`)'>Find bottle</button>" +
    "</div>" +
  "</div>";
}

function svMCOwnedCard(name) {
  const p = svMCFindPerfume(name) || {
    name: svMCCanonicalName(name),
    brand: "Other",
    gender: "Unisex",
    strength: 7,
    notes: []
  };
  return svMCCard(p);
}

function svMCRenderCollection() {
  const listEl = document.getElementById("collectionList");
  if (!listEl) return;

  const q = (document.getElementById("collectionSearch")?.value || "").trim();
  const brand = document.getElementById("collectionBrand")?.value || "";
  const owned = svMCGetOwned();
  const statusText = typeof svCloudStatus !== "undefined" ? (svCloudStatus || "Local storage") : "Local storage";

  let results = [];
  let title = "";

  if (q) {
    results = svMCSearchResults(q, brand);
    title = "Showing " + results.length + " matches from " + perfumes.length + " fragrances";
  } else {
    results = owned.map(n => svMCFindPerfume(n) || { name: svMCCanonicalName(n), brand: "Other", gender: "Unisex", strength: 7, notes: [] });
    if (brand) results = results.filter(p => p.brand === brand);
    title = owned.length + " fragrances in your collection";
  }

  listEl.innerHTML =
    "<div class='svCollectionHeaderCard'>" +
      "<div class='svCollectionHeaderCount'>" + svEscapeHtml(title) + "</div>" +
      "<div class='svCollectionHeaderMeta'>" + svEscapeHtml(statusText) + "</div>" +
    "</div>" +
    (results.length
      ? results.map(p => svMCCard(p)).join("")
      : "<div class='svCollectionEmpty'>" + (q ? "No fragrances found. Try a shorter search." : "No fragrances in your collection yet.") + "</div>");
}

/* Replace old My Collection render completely */
renderCollection = svMCRenderCollection;

/* Disable old patch loops by replacing their work functions with no-ops */
[
  "svRenderCollectionFullSearch",
  "svRenderCollectionFullSearchClean",
  "svRenderCollectionFullSearchClean2",
  "svRenderCollectionFullSearchFixed",
  "svPatchCollectionInputsForFullSearch",
  "svPatchCollectionDatalistsFullDb",
  "svRenderCollectionPolishOverlay",
  "svFixBlankCollectionButtons",
  "svRepairCollectionButtonClicks",
  "svPatchCollectionToggles",
  "svPatchCollectionSwitchVisualState",
  "svRemoveGhostToggleDots",
  "svRepairUglyCollectionRows"
].forEach(name => {
  try { window[name] = function() {}; } catch (e) {}
});

function svMCInstallInputHandlers() {
  const search = document.getElementById("collectionSearch");
  const brand = document.getElementById("collectionBrand");

  if (search && search.dataset.svMCRebuild !== "1") {
    search.dataset.svMCRebuild = "1";
    search.removeAttribute("list");
    search.setAttribute("autocomplete", "off");
    search.addEventListener("input", function() {
      clearTimeout(window.__svMCTimer);
      window.__svMCTimer = setTimeout(svMCRenderCollection, 80);
    });
  }

  if (brand && brand.dataset.svMCRebuild !== "1") {
    brand.dataset.svMCRebuild = "1";
    brand.addEventListener("change", svMCRenderCollection);
  }
}

/* SV 3.0.25 removed old collection handler interval. */



/* Build 2.3.1 Alias Dedup Fix */
function svMCAliasKey(value) {
  let q = svMCNorm ? svMCNorm(value) : svNormalizeSearchText(value);

  q = q
    .replace(/\b9\s+pm\b/g, "9pm")
    .replace(/\b9\s+am\b/g, "9am")
    .replace(/\bcollector s\b/g, "collectors")
    .replace(/\bcollector's\b/g, "collectors")
    .replace(/\bcollector’s\b/g, "collectors")
    .replace(/\beau de parfum\b/g, "edp")
    .replace(/\bedp 90ml\b/g, "")
    .replace(/\bedp\b/g, "")
    .replace(/\s+/g, " ")
    .trim();

  const hardMap = {
    "afnan supremacy collector edition": "afnan supremacy collectors edition",
    "afnan supremacy collectors edition": "afnan supremacy collectors edition",
    "supremacy collector edition": "afnan supremacy collectors edition",
    "supremacy collectors edition": "afnan supremacy collectors edition",

    "afnan turathi electric": "afnan turathi electric",
    "turathi electric": "afnan turathi electric",

    "afnan 9pm night out": "afnan 9pm night out",
    "afnan 9 pm night out": "afnan 9pm night out",
    "9pm night out": "afnan 9pm night out",
    "9 pm night out": "afnan 9pm night out",

    "afnan 9pm rebel": "afnan 9pm rebel",
    "afnan 9 pm rebel": "afnan 9pm rebel",
    "9pm rebel": "afnan 9pm rebel",

    "afnan 9pm elixir": "afnan 9pm elixir",
    "afnan 9 pm elixir": "afnan 9pm elixir",
    "9pm elixir": "afnan 9pm elixir",

    "afnan 9am dive": "afnan 9am dive",
    "afnan 9 am dive": "afnan 9am dive",
    "9am dive": "afnan 9am dive"
  };

  return hardMap[q] || q;
}

function svMCPreferredAliasName(value) {
  const key = svMCAliasKey(value);
  const preferred = {
    "afnan supremacy collectors edition": "Afnan Supremacy Collector's Edition",
    "afnan turathi electric": "Afnan Turathi Electric",
    "afnan 9pm night out": "Afnan 9PM Night Out",
    "afnan 9pm rebel": "Afnan 9PM Rebel",
    "afnan 9pm elixir": "Afnan 9PM Elixir",
    "afnan 9am dive": "Afnan 9AM Dive"
  };
  return preferred[key] || value;
}

/* Override canonical resolver with alias dedup */
function svMCCanonicalName(value) {
  const raw = String(value || "").trim();
  const key = svMCAliasKey(raw);
  const preferred = svMCPreferredAliasName(raw);

  const preferredPerfume = perfumes.find(p => svMCAliasKey(p.name) === key && svMCNorm(p.name) === svMCNorm(preferred));
  if (preferredPerfume) return preferredPerfume.name;

  const exact = perfumes.find(p => svMCAliasKey(p.name) === key);
  if (exact) return svMCPreferredAliasName(exact.name);

  const shortExact = perfumes.find(p => svMCAliasKey(p.shortName || "") === key);
  if (shortExact) return svMCPreferredAliasName(shortExact.name);

  return preferred;
}

/* Override owned write to remove duplicate aliases */
function svMCSetOwned(list) {
  const byKey = new Map();

  (list || []).filter(Boolean).forEach(name => {
    const canonical = svMCCanonicalName(name);
    const key = svMCAliasKey(canonical);
    if (!byKey.has(key)) byKey.set(key, canonical);
  });

  const clean = Array.from(byKey.values());

  try {
    if (typeof svCollectionCache !== "undefined" && Array.isArray(svCollectionCache)) {
      svCollectionCache.length = 0;
      clean.forEach(x => svCollectionCache.push(x));
    }
  } catch (e) {}

  try {
    localStorage.setItem("sv_collection", JSON.stringify(clean));
    localStorage.setItem("myCollection", JSON.stringify(clean));
    localStorage.setItem("svMyCollection", JSON.stringify(clean));
  } catch (e) {}

  try {
    const ref = typeof svCollectionRef === "function" ? svCollectionRef() : null;
    if (typeof svCloudReady !== "undefined" && svCloudReady && ref && typeof firebase !== "undefined") {
      ref.get().then(snapshot => {
        const batch = firebase.firestore().batch();
        snapshot.forEach(doc => batch.delete(doc.ref));
        clean.forEach(name => batch.set(ref.doc(encodeURIComponent(name)), { name, updatedAt: Date.now() }));
        return batch.commit();
      }).catch(error => console.warn("Cloud collection sync failed:", error));
    }
  } catch (e) {}
}

function svMCIsOwned(name) {
  const key = svMCAliasKey(svMCCanonicalName(name));
  return svMCGetOwned().some(x => svMCAliasKey(svMCCanonicalName(x)) === key || svMCAliasKey(x) === key);
}

function svMCToggle(name) {
  const canonical = svMCCanonicalName(name);
  const key = svMCAliasKey(canonical);
  let owned = svMCGetOwned();

  const exists = owned.some(x => svMCAliasKey(svMCCanonicalName(x)) === key || svMCAliasKey(x) === key);

  if (exists) {
    owned = owned.filter(x => !(svMCAliasKey(svMCCanonicalName(x)) === key || svMCAliasKey(x) === key));
  } else {
    owned.push(canonical);
  }

  svMCSetOwned(owned);
  svMCRenderCollection();
}

function svMCDedupPerfumeResults(list) {
  const seen = new Set();
  const output = [];

  (list || []).forEach(p => {
    const key = svMCAliasKey(p.name);
    if (seen.has(key)) return;
    seen.add(key);

    const preferredName = svMCPreferredAliasName(p.name);
    const preferred = perfumes.find(x => svMCAliasKey(x.name) === key && svMCNorm(x.name) === svMCNorm(preferredName))
      || perfumes.find(x => svMCAliasKey(x.name) === key)
      || p;

    output.push(preferred);
  });

  return output;
}

/* Override search to show each fragrance only once */
function svMCSearchResults(query, brand) {
  const q = svMCNorm(query);
  if (!q) return [];

  const raw = perfumes.filter(p => {
    if (brand && p.brand !== brand) return false;

    const haystack = svMCNorm(
      (p.brand || "") + " " +
      (p.name || "") + " " +
      (p.shortName || "") + " " +
      ((p.notes || []).join(" "))
    );

    return haystack.includes(q);
  }).sort((a, b) => {
    const aq = svMCNorm((a.brand || "") + " " + a.name + " " + (a.shortName || ""));
    const bq = svMCNorm((b.brand || "") + " " + b.name + " " + (b.shortName || ""));

    const aStarts = aq.startsWith(q) ? 1 : 0;
    const bStarts = bq.startsWith(q) ? 1 : 0;
    if (aStarts !== bStarts) return bStarts - aStarts;

    return String(a.name).localeCompare(String(b.name));
  });

  return svMCDedupPerfumeResults(raw).slice(0, 80);
}

/* Clean existing collection once when screen opens */
function svMCCleanOwnedAliasesOnce() {
  if (window.__svMCAliasesCleaned) return;
  window.__svMCAliasesCleaned = true;
  svMCSetOwned(svMCGetOwned());
}


/* Build 2.3.2 My Collection Performance Cleanup */
const svMC_MAX_RESULTS = 40;
let svMCLastRenderKey = "";
let svMCRenderPending = false;

function svMCScheduleRender() {
  if (svMCRenderPending) return;
  svMCRenderPending = true;
  requestAnimationFrame(function() {
    svMCRenderPending = false;
    svMCRenderCollection();
  });
}

/* Override search again with lower result cap and no duplicate aliases */
function svMCSearchResults(query, brand) {
  const q = svMCNorm(query);
  if (!q) return [];

  const raw = [];
  for (const p of perfumes) {
    if (brand && p.brand !== brand) continue;

    const haystack = svMCNorm(
      (p.brand || "") + " " +
      (p.name || "") + " " +
      (p.shortName || "") + " " +
      ((p.notes || []).join(" "))
    );

    if (haystack.includes(q)) raw.push(p);
    if (raw.length > 220) break;
  }

  raw.sort((a, b) => {
    const aq = svMCNorm((a.brand || "") + " " + a.name + " " + (a.shortName || ""));
    const bq = svMCNorm((b.brand || "") + " " + b.name + " " + (b.shortName || ""));

    const aStarts = aq.startsWith(q) ? 1 : 0;
    const bStarts = bq.startsWith(q) ? 1 : 0;
    if (aStarts !== bStarts) return bStarts - aStarts;

    return String(a.name).localeCompare(String(b.name));
  });

  return svMCDedupPerfumeResults(raw).slice(0, svMC_MAX_RESULTS);
}

/* Override collection render with render-key guard */
function svMCRenderCollection() {
  const listEl = document.getElementById("collectionList");
  if (!listEl) return;

  const q = (document.getElementById("collectionSearch")?.value || "").trim();
  const brand = document.getElementById("collectionBrand")?.value || "";
  const owned = svMCGetOwned();
  const statusText = typeof svCloudStatus !== "undefined" ? (svCloudStatus || "Local storage") : "Local storage";
  const renderKey = q + "|" + brand + "|" + owned.join("||") + "|" + statusText;

  if (renderKey === svMCLastRenderKey) return;
  svMCLastRenderKey = renderKey;

  let results = [];
  let title = "";

  if (q) {
    results = svMCSearchResults(q, brand);
    title = "Showing " + results.length + " matches from " + perfumes.length + " fragrances";
  } else {
    results = owned
      .map(n => svMCFindPerfume(n) || { name: svMCCanonicalName(n), brand: "Other", gender: "Unisex", strength: 7, notes: [] });
    if (brand) results = results.filter(p => p.brand === brand);
    title = owned.length + " fragrances in your collection";
  }

  listEl.innerHTML =
    "<div class='svCollectionHeaderCard'>" +
      "<div class='svCollectionHeaderCount'>" + svEscapeHtml(title) + "</div>" +
      "<div class='svCollectionHeaderMeta'>" + svEscapeHtml(statusText) + "</div>" +
    "</div>" +
    (results.length
      ? results.map(p => svMCCard(p)).join("")
      : "<div class='svCollectionEmpty'>" + (q ? "No fragrances found. Try a shorter search." : "No fragrances in your collection yet.") + "</div>");
}

renderCollection = svMCRenderCollection;

/* Replace old interval-driven input checks with one light installer */
function svMCInstallInputHandlersOnce() {
  const search = document.getElementById("collectionSearch");
  const brand = document.getElementById("collectionBrand");

  if (search && search.dataset.svMCPerf !== "1") {
    search.dataset.svMCPerf = "1";
    search.removeAttribute("list");
    search.setAttribute("autocomplete", "off");
    search.addEventListener("input", function() {
      svMCLastRenderKey = "";
      clearTimeout(window.__svMCTimer);
      window.__svMCTimer = setTimeout(svMCScheduleRender, 120);
    });
  }

  if (brand && brand.dataset.svMCPerf !== "1") {
    brand.dataset.svMCPerf = "1";
    brand.addEventListener("change", function() {
      svMCLastRenderKey = "";
      svMCScheduleRender();
    });
  }
}

document.addEventListener("click", function() {
  const active = document.querySelector(".screen.active");
  if (active && active.id === "collection") {
    svMCInstallInputHandlersOnce();
  }
}, true);

setTimeout(function() {
  svMCSetOwned(svMCGetOwned());
  svMCInstallInputHandlersOnce();
}, 500);



/* Build 2.4.0 My Collection Proper Rebuild */
const svMC240_MAX_RESULTS = 30;
let svMC240Timer = null;
let svMC240Installed = false;
let svMC240LastKey = "";

function svMC240Norm(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\b9\s+pm\b/g, "9pm")
    .replace(/\b9\s+am\b/g, "9am")
    .replace(/\s+/g, " ")
    .trim();
}

function svMC240AliasKey(value) {
  let q = svMC240Norm(value)
    .replace(/\bcollector s\b/g, "collectors")
    .replace(/\bcollectors?\b/g, "collectors")
    .replace(/\beau de parfum\b/g, "")
    .replace(/\bedp\b/g, "")
    .replace(/\s+/g, " ")
    .trim();

  const hard = {
    "afnan supremacy collector edition": "afnan supremacy collectors edition",
    "afnan supremacy collectors edition": "afnan supremacy collectors edition",
    "supremacy collectors edition": "afnan supremacy collectors edition",
    "afnan turathi electric": "afnan turathi electric",
    "turathi electric": "afnan turathi electric",
    "afnan 9pm night out": "afnan 9pm night out",
    "9pm night out": "afnan 9pm night out",
    "afnan 9pm rebel": "afnan 9pm rebel",
    "9pm rebel": "afnan 9pm rebel",
    "afnan 9pm elixir": "afnan 9pm elixir",
    "9pm elixir": "afnan 9pm elixir",
    "afnan 9am dive": "afnan 9am dive",
    "9am dive": "afnan 9am dive",
    "angel share": "by kilian angels share",
    "angels share": "by kilian angels share",
    "kilian angels share": "by kilian angels share"
  };

  return hard[q] || q;
}

function svMC240PreferredName(value) {
  const key = svMC240AliasKey(value);
  const preferred = {
    "afnan supremacy collectors edition": "Afnan Supremacy Collector's Edition",
    "afnan turathi electric": "Afnan Turathi Electric",
    "afnan 9pm night out": "Afnan 9PM Night Out",
    "afnan 9pm rebel": "Afnan 9PM Rebel",
    "afnan 9pm elixir": "Afnan 9PM Elixir",
    "afnan 9am dive": "Afnan 9AM Dive",
    "by kilian angels share": "By Kilian Angels' Share"
  };
  return preferred[key] || value;
}

function svMC240Canonical(value) {
  const preferred = svMC240PreferredName(value);
  const key = svMC240AliasKey(preferred);

  const exactPreferred = perfumes.find(p => svMC240AliasKey(p.name) === key && svMC240Norm(p.name) === svMC240Norm(preferred));
  if (exactPreferred) return exactPreferred.name;

  const exact = perfumes.find(p => svMC240AliasKey(p.name) === key);
  if (exact) return svMC240PreferredName(exact.name);

  const shortExact = perfumes.find(p => svMC240AliasKey(p.shortName || "") === key);
  if (shortExact) return svMC240PreferredName(shortExact.name);

  return preferred;
}

function svMC240Escape(value) {
  if (typeof svEscapeHtml === "function") return svEscapeHtml(value);
  return String(value || "").replace(/[&<>"']/g, m => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[m]));
}

function svMC240SafeJs(value) {
  if (typeof svSafeJsString === "function") return svSafeJsString(value);
  return String(value || "").replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$/g, "\\$");
}

function svMC240ReadOwned() {
  let arr = [];
  try {
    arr = JSON.parse(localStorage.getItem("sv_collection") || "[]");
  } catch (e) {
    arr = [];
  }

  if ((!arr || !arr.length) && typeof svCollectionCache !== "undefined" && Array.isArray(svCollectionCache)) {
    arr = svCollectionCache.slice();
  }

  const map = new Map();
  (arr || []).filter(Boolean).forEach(name => {
    const canonical = svMC240Canonical(name);
    map.set(svMC240AliasKey(canonical), canonical);
  });

  return Array.from(map.values());
}

function svMC240WriteOwned(list) {
  const map = new Map();
  (list || []).filter(Boolean).forEach(name => {
    const canonical = svMC240Canonical(name);
    map.set(svMC240AliasKey(canonical), canonical);
  });

  const clean = Array.from(map.values());

  try {
    if (typeof svCollectionCache !== "undefined" && Array.isArray(svCollectionCache)) {
      svCollectionCache.length = 0;
      clean.forEach(x => svCollectionCache.push(x));
    }
  } catch (e) {}

  try {
    localStorage.setItem("sv_collection", JSON.stringify(clean));
    localStorage.setItem("myCollection", JSON.stringify(clean));
    localStorage.setItem("svMyCollection", JSON.stringify(clean));
  } catch (e) {}
}

function svMC240IsOwned(name) {
  const key = svMC240AliasKey(svMC240Canonical(name));
  return svMC240ReadOwned().some(x => svMC240AliasKey(x) === key || svMC240AliasKey(svMC240Canonical(x)) === key);
}

function svMC240Toggle(name) {
  const canonical = svMC240Canonical(name);
  const key = svMC240AliasKey(canonical);
  let owned = svMC240ReadOwned();

  if (owned.some(x => svMC240AliasKey(x) === key || svMC240AliasKey(svMC240Canonical(x)) === key)) {
    owned = owned.filter(x => !(svMC240AliasKey(x) === key || svMC240AliasKey(svMC240Canonical(x)) === key));
  } else {
    owned.push(canonical);
  }

  svMC240WriteOwned(owned);
  svMC240LastKey = "";
  svMC240Render(true);
}

function svMC240FindPerfume(name) {
  const key = svMC240AliasKey(name);
  return perfumes.find(p => svMC240AliasKey(p.name) === key)
      || perfumes.find(p => svMC240AliasKey(p.shortName || "") === key)
      || perfumes.find(p => svMC240Norm(p.name) === svMC240Norm(name))
      || null;
}

function svMC240Search(query, brand) {
  const q = svMC240Norm(query);
  if (!q) return [];

  const raw = [];
  for (const p of perfumes) {
    if (brand && p.brand !== brand) continue;

    const hay = svMC240Norm(
      (p.brand || "") + " " +
      (p.name || "") + " " +
      (p.shortName || "") + " " +
      ((p.notes || []).join(" "))
    );

    if (hay.includes(q)) raw.push(p);
    if (raw.length >= 160) break;
  }

  raw.sort((a, b) => {
    const an = svMC240Norm((a.brand || "") + " " + a.name + " " + (a.shortName || ""));
    const bn = svMC240Norm((b.brand || "") + " " + b.name + " " + (b.shortName || ""));
    const as = an.startsWith(q) ? 1 : 0;
    const bs = bn.startsWith(q) ? 1 : 0;
    if (as !== bs) return bs - as;
    return String(a.name).localeCompare(String(b.name));
  });

  const seen = new Set();
  const out = [];

  for (const p of raw) {
    const key = svMC240AliasKey(p.name);
    if (seen.has(key)) continue;
    seen.add(key);

    const preferred = svMC240PreferredName(p.name);
    out.push(svMC240FindPerfume(preferred) || p);

    if (out.length >= svMC240_MAX_RESULTS) break;
  }

  return out;
}

function svMC240DisplayName(p) {
  return String((p && p.name) || "")
    .replace(/\s+/g, " ")
    .replace(/9\s+PM/g, "9PM")
    .replace(/9\s+AM/g, "9AM")
    .trim();
}

function svMC240Card(p) {
  const name = svMC240DisplayName(p);
  const safe = svMC240SafeJs(name);
  const notes = Array.isArray(p.notes) ? p.notes.slice(0, 6).join(" · ") : "";
  const owned = svMC240IsOwned(name);

  return "<div class='svMC240Card'>" +
    "<div class='svMC240Name'>" + svMC240Escape(name) + "</div>" +
    "<div class='svMC240Meta'>" + svMC240Escape((p.brand || "Other") + " · " + (p.gender || "Unisex") + " · Strength " + (p.strength || 7) + "/10") + "</div>" +
    (notes ? "<div class='svMC240Notes'>" + svMC240Escape(notes) + "</div>" : "") +
    (owned ? "<div class='svMC240Badge'>Already owned</div>" : "") +
    "<div class='svMC240Actions'>" +
      "<button class='svMC240Btn' onclick='svMC240Toggle(`" + safe + "`)'>" + (owned ? "Remove" : "Add") + "</button>" +
      "<button class='svMC240Btn' onclick='openIlmvatnSearch(`" + safe + "`)'>Find bottle</button>" +
    "</div>" +
  "</div>";
}

function svMC240Render(force) {
  const listEl = document.getElementById("collectionList");
  if (!listEl) return;

  const input = document.getElementById("collectionSearch");
  const brandEl = document.getElementById("collectionBrand");

  if (input) {
    input.removeAttribute("list");
    input.setAttribute("autocomplete", "off");
  }

  const q = (input?.value || "").trim();
  const brand = brandEl?.value || "";
  const owned = svMC240ReadOwned();
  const statusText = typeof svCloudStatus !== "undefined" ? (svCloudStatus || "Local storage") : "Local storage";
  const renderKey = q + "|" + brand + "|" + owned.join("|") + "|" + statusText;

  if (!force && renderKey === svMC240LastKey) return;
  svMC240LastKey = renderKey;

  let results = [];
  let title = "";

  if (q) {
    results = svMC240Search(q, brand);
    title = "Showing " + results.length + " matches";
  } else {
    results = owned
      .map(n => svMC240FindPerfume(n) || { name: svMC240Canonical(n), brand: "Other", gender: "Unisex", strength: 7, notes: [] });
    if (brand) results = results.filter(p => p.brand === brand);
    title = owned.length + " fragrances in your collection";
  }

  listEl.innerHTML =
    "<div class='svMC240Summary'>" +
      "<div class='svMC240SummaryMain'>" + svMC240Escape(title) + "</div>" +
      "<div class='svMC240SummarySub'>" + svMC240Escape(statusText) + "</div>" +
    "</div>" +
    (results.length
      ? results.map(svMC240Card).join("")
      : "<div class='svMC240Empty'>" + (q ? "No fragrances found. Try a shorter search." : "No fragrances in your collection yet.") + "</div>");
}

function svMC240Install() {
  if (svMC240Installed) return;

  const oldSearch = document.getElementById("collectionSearch");
  const oldBrand = document.getElementById("collectionBrand");

  if (oldSearch) {
    const search = oldSearch.cloneNode(true);
    search.value = oldSearch.value || "";
    search.removeAttribute("oninput");
    search.removeAttribute("list");
    search.setAttribute("autocomplete", "off");
    oldSearch.parentNode.replaceChild(search, oldSearch);

    search.addEventListener("input", function() {
      clearTimeout(svMC240Timer);
      svMC240Timer = setTimeout(function() {
        svMC240Render(true);
      }, 180);
    });
  }

  if (oldBrand) {
    const brand = oldBrand.cloneNode(true);
    brand.value = oldBrand.value || "";
    brand.removeAttribute("onchange");
    oldBrand.parentNode.replaceChild(brand, oldBrand);

    brand.addEventListener("change", function() {
      clearTimeout(svMC240Timer);
      svMC240Timer = setTimeout(function() {
        svMC240Render(true);
      }, 60);
    });
  }

  svMC240WriteOwned(svMC240ReadOwned());
  svMC240Installed = true;
}

/* Kill old My Collection patch functions so old interval callbacks become cheap no-ops */
[
  "svRenderCollectionFullSearch",
  "svRenderCollectionFullSearchClean",
  "svRenderCollectionFullSearchClean2",
  "svRenderCollectionFullSearchFixed",
  "svPatchCollectionInputsForFullSearch",
  "svPatchCollectionDatalistsFullDb",
  "svRenderCollectionPolishOverlay",
  "svFixBlankCollectionButtons",
  "svRepairCollectionButtonClicks",
  "svPatchCollectionToggles",
  "svPatchCollectionSwitchVisualState",
  "svRemoveGhostToggleDots",
  "svRepairUglyCollectionRows",
  "svPatchCollectionAddButtons",
  "svPatchAngelRowsDirectClick",
  "svInstallCollectionHardClickCapture",
  "svMCInstallInputHandlers",
  "svMCInstallInputHandlersOnce"
].forEach(name => {
  try { window[name] = function() {}; } catch (e) {}
});

renderCollection = function() {
  svMC240Install();
  svMC240Render(true);
};



/* Build 2.4.1 My Collection Performance Hard Rebuild */
const svMC241_MAX_RESULTS = 20;
let svMC241Index = null;
let svMC241Timer = null;
let svMC241LastKey = "";
let svMC241Installed = false;

function svMC241BuildIndex() {
  if (svMC241Index) return svMC241Index;

  const seen = new Set();
  const rows = [];

  for (const p of perfumes) {
    const key = svMC240AliasKey ? svMC240AliasKey(p.name) : svMC240Norm(p.name);
    if (seen.has(key)) continue;
    seen.add(key);

    const display = svMC240DisplayName ? svMC240DisplayName(p) : String(p.name || "");
    const searchText = svMC240Norm(
      (p.brand || "") + " " +
      display + " " +
      (p.shortName || "")
    );

    rows.push({ p, key, display, searchText });
  }

  svMC241Index = rows;
  return rows;
}

function svMC241Search(query, brand) {
  const q = svMC240Norm(query);
  if (!q || q.length < 2) return [];

  const out = [];
  const indexRows = svMC241BuildIndex();

  for (const row of indexRows) {
    const p = row.p;
    if (brand && p.brand !== brand) continue;

    if (row.searchText.includes(q)) {
      out.push(row);
      if (out.length >= svMC241_MAX_RESULTS) break;
    }
  }

  out.sort((a, b) => {
    const as = a.searchText.startsWith(q) ? 1 : 0;
    const bs = b.searchText.startsWith(q) ? 1 : 0;
    if (as !== bs) return bs - as;
    return a.display.localeCompare(b.display);
  });

  return out.map(x => x.p);
}

function svMC241Render(force) {
  const active = document.querySelector(".screen.active");
  if (!active || active.id !== "collection") return;

  const listEl = document.getElementById("collectionList");
  if (!listEl) return;

  const input = document.getElementById("collectionSearch");
  const brandEl = document.getElementById("collectionBrand");

  if (input) {
    input.removeAttribute("list");
    input.setAttribute("autocomplete", "off");
    input.setAttribute("autocorrect", "off");
    input.setAttribute("spellcheck", "false");
  }

  const q = (input?.value || "").trim();
  const brand = brandEl?.value || "";
  const owned = svMC240ReadOwned ? svMC240ReadOwned() : [];
  const key = q + "|" + brand + "|" + owned.join("|");

  if (!force && key === svMC241LastKey) return;
  svMC241LastKey = key;

  let results = [];
  let title = "";

  if (q && q.length < 2) {
    title = "Type at least 2 letters";
    listEl.innerHTML =
      "<div class='svMC240Summary'>" +
        "<div class='svMC240SummaryMain'>" + svMC240Escape(title) + "</div>" +
        "<div class='svMC240SummarySub'>Search waits until 2 letters for better speed.</div>" +
      "</div>";
    return;
  }

  if (q) {
    results = svMC241Search(q, brand);
    title = "Showing " + results.length + " matches";
  } else {
    results = owned
      .map(n => svMC240FindPerfume(n) || { name: svMC240Canonical(n), brand: "Other", gender: "Unisex", strength: 7, notes: [] });
    if (brand) results = results.filter(p => p.brand === brand);
    title = owned.length + " fragrances in your collection";
  }

  const html =
    "<div class='svMC240Summary'>" +
      "<div class='svMC240SummaryMain'>" + svMC240Escape(title) + "</div>" +
      "<div class='svMC240SummarySub'>Fast search mode</div>" +
      "<div class='svMC241TopHint'>Search uses name, brand and short name. Notes search is disabled while typing to reduce lag.</div>" +
    "</div>" +
    (results.length
      ? results.map(svMC240Card).join("")
      : "<div class='svMC240Empty'>" + (q ? "No fragrances found. Try a shorter search." : "No fragrances in your collection yet.") + "</div>");

  listEl.innerHTML = html;
}

function svMC241Install() {
  if (svMC241Installed) return;

  const oldSearch = document.getElementById("collectionSearch");
  const oldBrand = document.getElementById("collectionBrand");

  if (oldSearch) {
    const search = oldSearch.cloneNode(true);
    search.value = oldSearch.value || "";
    search.removeAttribute("oninput");
    search.removeAttribute("list");
    search.setAttribute("autocomplete", "off");
    search.setAttribute("autocorrect", "off");
    search.setAttribute("spellcheck", "false");
    oldSearch.parentNode.replaceChild(search, oldSearch);

    search.addEventListener("input", function() {
      clearTimeout(svMC241Timer);
      svMC241Timer = setTimeout(function() {
        svMC241Render(true);
      }, 260);
    }, { passive: true });
  }

  if (oldBrand) {
    const brand = oldBrand.cloneNode(true);
    brand.value = oldBrand.value || "";
    brand.removeAttribute("onchange");
    oldBrand.parentNode.replaceChild(brand, oldBrand);

    brand.addEventListener("change", function() {
      clearTimeout(svMC241Timer);
      svMC241Timer = setTimeout(function() {
        svMC241Render(true);
      }, 80);
    }, { passive: true });
  }

  /* Remove leftover containers from old patch versions */
  ["svCollectionFullSearchResults", "svCollectionStats"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.remove();
  });

  svMC241BuildIndex();
  svMC241Installed = true;
}

/* Hard override */
renderCollection = function() {
  svMC241Install();
  svMC241Render(true);
};

/* Make old My Collection patch callbacks harmless */
[
  "svMC240Render",
  "svMCRenderCollection",
  "svRenderCollectionFullSearch",
  "svRenderCollectionFullSearchClean",
  "svRenderCollectionFullSearchClean2",
  "svRenderCollectionFullSearchFixed",
  "svFixBlankCollectionButtons",
  "svRepairCollectionButtonClicks",
  "svRemoveGhostToggleDots",
  "svRepairUglyCollectionRows",
  "svPatchCollectionInputsForFullSearch",
  "svPatchCollectionDatalistsFullDb"
].forEach(name => {
  try {
    if (name !== "svMC240Card" && name !== "svMC240ReadOwned" && name !== "svMC240FindPerfume" && name !== "svMC240Canonical") {
      window[name] = function() {};
    }
  } catch (e) {}
});



/* Build 2.4.2 Fast Collection Open */
let svMC242IndexPreloaded = false;

function svMC242PreloadIndex() {
  if (svMC242IndexPreloaded) return;
  svMC242IndexPreloaded = true;

  try {
    if (typeof requestIdleCallback === "function") {
      requestIdleCallback(function() {
        try { if (typeof svMC241BuildIndex === "function") svMC241BuildIndex(); } catch (e) {}
      }, { timeout: 1500 });
    } else {
      setTimeout(function() {
        try { if (typeof svMC241BuildIndex === "function") svMC241BuildIndex(); } catch (e) {}
      }, 700);
    }
  } catch (e) {}
}

function svOpenCollectionFast() {
  const collectionScreen = document.getElementById("collection");
  const listEl = document.getElementById("collectionList");

  try {
    document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
    if (collectionScreen) collectionScreen.classList.add("active");
  } catch (e) {
    if (typeof show === "function") show("collection");
    return;
  }

  if (listEl) {
    listEl.innerHTML =
      "<div class='svMC242Loading'>Opening My Collection...</div>" +
      "<div class='svMC242LoadingSub'>Loading your saved fragrances.</div>";
  }

  setTimeout(function() {
    try {
      if (typeof svMC241Install === "function") svMC241Install();
      if (typeof svMC241Render === "function") svMC241Render(true);
      else if (typeof renderCollection === "function") renderCollection();
    } catch (e) {
      console.warn("Fast collection open failed:", e);
      try { if (typeof renderCollection === "function") renderCollection(); } catch (_) {}
    }
  }, 40);
}

/* Wrap generic show() so any other path to collection is also fast */
if (typeof show === "function" && !window.__svShowFastCollectionWrapped) {
  window.__svShowFastCollectionWrapped = true;
  const svOriginalShow = show;

  show = function(screenName) {
    if (screenName === "collection") {
      return svOpenCollectionFast();
    }
    return svOriginalShow(screenName);
  };
}

setTimeout(svMC242PreloadIndex, 1200);



/* Build 2.4.3 Brand Search Load More Fix */
let svMC243VisibleLimit = 50;
let svMC243LastQuery = "";

function svMC243IsExactBrand(query) {
  const q = svMC240Norm ? svMC240Norm(query) : svNormalizeSearchText(query);
  if (!q) return "";
  const brand = Array.from(new Set(perfumes.map(p => p.brand).filter(Boolean)))
    .find(b => (svMC240Norm ? svMC240Norm(b) : svNormalizeSearchText(b)) === q);
  return brand || "";
}

function svMC243Search(query, brandFilter) {
  const q = svMC240Norm(query);
  if (!q || q.length < 2) return [];

  const exactBrand = svMC243IsExactBrand(query);
  const rows = typeof svMC241BuildIndex === "function" ? svMC241BuildIndex() : perfumes.map(p => ({
    p,
    key: svMC240AliasKey ? svMC240AliasKey(p.name) : svMC240Norm(p.name),
    display: p.name,
    searchText: svMC240Norm((p.brand || "") + " " + p.name + " " + (p.shortName || ""))
  }));

  let matched = [];

  if (exactBrand) {
    matched = rows.filter(row => row.p.brand === exactBrand);
  } else {
    matched = rows.filter(row => {
      const p = row.p;
      if (brandFilter && p.brand !== brandFilter) return false;
      return row.searchText.includes(q);
    });
  }

  matched.sort((a, b) => {
    if (exactBrand) return String(a.p.name).localeCompare(String(b.p.name));

    const as = a.searchText.startsWith(q) ? 1 : 0;
    const bs = b.searchText.startsWith(q) ? 1 : 0;
    if (as !== bs) return bs - as;
    return a.display.localeCompare(b.display);
  });

  const seen = new Set();
  const out = [];

  for (const row of matched) {
    const key = svMC240AliasKey ? svMC240AliasKey(row.p.name) : row.key;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(row.p);
  }

  return out;
}

function svMC243LoadMore() {
  svMC243VisibleLimit += 50;
  if (typeof svMC241Render === "function") svMC241Render(true);
  else if (typeof renderCollection === "function") renderCollection();
}

/* Override 2.4.1 search render to support exact brand load more */
function svMC241Render(force) {
  const active = document.querySelector(".screen.active");
  if (!active || active.id !== "collection") return;

  const listEl = document.getElementById("collectionList");
  if (!listEl) return;

  const input = document.getElementById("collectionSearch");
  const brandEl = document.getElementById("collectionBrand");

  if (input) {
    input.removeAttribute("list");
    input.setAttribute("autocomplete", "off");
    input.setAttribute("autocorrect", "off");
    input.setAttribute("spellcheck", "false");
  }

  const q = (input?.value || "").trim();
  const brand = brandEl?.value || "";
  const owned = svMC240ReadOwned ? svMC240ReadOwned() : [];
  const key = q + "|" + brand + "|" + owned.join("|") + "|" + svMC243VisibleLimit;

  if (q !== svMC243LastQuery) {
    svMC243LastQuery = q;
    svMC243VisibleLimit = 50;
  }

  if (!force && key === svMC241LastKey) return;
  svMC241LastKey = key;

  let results = [];
  let allResults = [];
  let title = "";
  let sub = "Fast search mode";

  if (q && q.length < 2) {
    listEl.innerHTML =
      "<div class='svMC240Summary'>" +
        "<div class='svMC240SummaryMain'>Type at least 2 letters</div>" +
        "<div class='svMC240SummarySub'>Search waits until 2 letters for better speed.</div>" +
      "</div>";
    return;
  }

  if (q) {
    allResults = svMC243Search(q, brand);
    results = allResults.slice(0, svMC243VisibleLimit);

    const exactBrand = svMC243IsExactBrand(q);
    if (exactBrand) {
      title = exactBrand + " · showing " + results.length + " of " + allResults.length;
      sub = "Brand mode. Use Load more to keep the app smooth.";
    } else {
      title = "Showing " + results.length + " matches";
    }
  } else {
    results = owned
      .map(n => svMC240FindPerfume(n) || { name: svMC240Canonical(n), brand: "Other", gender: "Unisex", strength: 7, notes: [] });
    if (brand) results = results.filter(p => p.brand === brand);
    title = owned.length + " fragrances in your collection";
  }

  const loadMore = q && allResults.length > results.length
    ? "<button class='svMC243LoadMore' onclick='svMC243LoadMore()'>Load more · " + (allResults.length - results.length) + " left</button>"
    : "";

  listEl.innerHTML =
    "<div class='svMC240Summary'>" +
      "<div class='svMC240SummaryMain'>" + svMC240Escape(title) + "</div>" +
      "<div class='svMC240SummarySub'>" + svMC240Escape(sub) + "</div>" +
    "</div>" +
    (results.length
      ? results.map(svMC240Card).join("") + loadMore
      : "<div class='svMC240Empty'>" + (q ? "No fragrances found. Try a shorter search." : "No fragrances in your collection yet.") + "</div>");
}

renderCollection = function() {
  if (typeof svMC241Install === "function") svMC241Install();
  svMC241Render(true);
};



/* Build 2.4.4 Brand Mode 20 Results Fix */
let svMC244BrandVisibleLimit = 20;
let svMC244LastQuery = "";

function svMC244LoadMore() {
  svMC244BrandVisibleLimit += 20;
  if (typeof svMC241Render === "function") svMC241Render(true);
  else if (typeof renderCollection === "function") renderCollection();
}

/* Override brand mode from 2.4.3 with 20 result chunks */
function svMC241Render(force) {
  const active = document.querySelector(".screen.active");
  if (!active || active.id !== "collection") return;

  const listEl = document.getElementById("collectionList");
  if (!listEl) return;

  const input = document.getElementById("collectionSearch");
  const brandEl = document.getElementById("collectionBrand");

  if (input) {
    input.removeAttribute("list");
    input.setAttribute("autocomplete", "off");
    input.setAttribute("autocorrect", "off");
    input.setAttribute("spellcheck", "false");
  }

  const q = (input?.value || "").trim();
  const brand = brandEl?.value || "";
  const owned = svMC240ReadOwned ? svMC240ReadOwned() : [];
  const key = q + "|" + brand + "|" + owned.join("|") + "|" + svMC244BrandVisibleLimit;

  if (q !== svMC244LastQuery) {
    svMC244LastQuery = q;
    svMC244BrandVisibleLimit = 20;
  }

  if (!force && key === svMC241LastKey) return;
  svMC241LastKey = key;

  let results = [];
  let allResults = [];
  let title = "";
  let sub = "Fast search mode";

  if (q && q.length < 2) {
    listEl.innerHTML =
      "<div class='svMC240Summary'>" +
        "<div class='svMC240SummaryMain'>Type at least 2 letters</div>" +
        "<div class='svMC240SummarySub'>Search waits until 2 letters for better speed.</div>" +
      "</div>";
    return;
  }

  if (q) {
    allResults = typeof svMC243Search === "function" ? svMC243Search(q, brand) : (typeof svMC241Search === "function" ? svMC241Search(q, brand) : []);
    const exactBrand = typeof svMC243IsExactBrand === "function" ? svMC243IsExactBrand(q) : "";

    if (exactBrand) {
      results = allResults.slice(0, svMC244BrandVisibleLimit);
      title = exactBrand + " · showing " + results.length + " of " + allResults.length;
      sub = "Brand mode. Load more adds 20 at a time.";
    } else {
      results = allResults.slice(0, 20);
      title = "Showing " + results.length + " matches";
    }
  } else {
    results = owned
      .map(n => svMC240FindPerfume(n) || { name: svMC240Canonical(n), brand: "Other", gender: "Unisex", strength: 7, notes: [] });
    if (brand) results = results.filter(p => p.brand === brand);
    title = owned.length + " fragrances in your collection";
  }

  const loadMore = q && allResults.length > results.length
    ? "<button class='svMC243LoadMore' onclick='svMC244LoadMore()'>Load more · " + (allResults.length - results.length) + " left</button>"
    : "";

  listEl.innerHTML =
    "<div class='svMC240Summary'>" +
      "<div class='svMC240SummaryMain'>" + svMC240Escape(title) + "</div>" +
      "<div class='svMC240SummarySub'>" + svMC240Escape(sub) + "</div>" +
    "</div>" +
    (results.length
      ? results.map(svMC240Card).join("") + loadMore
      : "<div class='svMC240Empty'>" + (q ? "No fragrances found. Try a shorter search." : "No fragrances in your collection yet.") + "</div>");
}

renderCollection = function() {
  if (typeof svMC241Install === "function") svMC241Install();
  svMC241Render(true);
};



/* Build 2.4.5 Load More Click Fix */
function svMC245LoadMore() {
  if (typeof svMC244BrandVisibleLimit === "number") {
    svMC244BrandVisibleLimit += 20;
  } else if (typeof svMC243VisibleLimit === "number") {
    svMC243VisibleLimit += 20;
  }

  if (typeof svMC241LastKey !== "undefined") svMC241LastKey = "";

  if (typeof svMC241Render === "function") {
    svMC241Render(true);
  } else if (typeof renderCollection === "function") {
    renderCollection();
  }
}

/* Override render again so Load more is a div, not a button. Old collection button capture cannot block it. */
function svMC241Render(force) {
  const active = document.querySelector(".screen.active");
  if (!active || active.id !== "collection") return;

  const listEl = document.getElementById("collectionList");
  if (!listEl) return;

  const input = document.getElementById("collectionSearch");
  const brandEl = document.getElementById("collectionBrand");

  if (input) {
    input.removeAttribute("list");
    input.setAttribute("autocomplete", "off");
    input.setAttribute("autocorrect", "off");
    input.setAttribute("spellcheck", "false");
  }

  const q = (input?.value || "").trim();
  const brand = brandEl?.value || "";
  const owned = svMC240ReadOwned ? svMC240ReadOwned() : [];
  const key = q + "|" + brand + "|" + owned.join("|") + "|" + svMC244BrandVisibleLimit;

  if (q !== svMC244LastQuery) {
    svMC244LastQuery = q;
    svMC244BrandVisibleLimit = 20;
  }

  if (!force && key === svMC241LastKey) return;
  svMC241LastKey = key;

  let results = [];
  let allResults = [];
  let title = "";
  let sub = "Fast search mode";

  if (q && q.length < 2) {
    listEl.innerHTML =
      "<div class='svMC240Summary'>" +
        "<div class='svMC240SummaryMain'>Type at least 2 letters</div>" +
        "<div class='svMC240SummarySub'>Search waits until 2 letters for better speed.</div>" +
      "</div>";
    return;
  }

  if (q) {
    allResults = typeof svMC243Search === "function" ? svMC243Search(q, brand) : (typeof svMC241Search === "function" ? svMC241Search(q, brand) : []);
    const exactBrand = typeof svMC243IsExactBrand === "function" ? svMC243IsExactBrand(q) : "";

    if (exactBrand) {
      results = allResults.slice(0, svMC244BrandVisibleLimit);
      title = exactBrand + " · showing " + results.length + " of " + allResults.length;
      sub = "Brand mode. Load more adds 20 at a time.";
    } else {
      results = allResults.slice(0, 20);
      title = "Showing " + results.length + " matches";
    }
  } else {
    results = owned
      .map(n => svMC240FindPerfume(n) || { name: svMC240Canonical(n), brand: "Other", gender: "Unisex", strength: 7, notes: [] });
    if (brand) results = results.filter(p => p.brand === brand);
    title = owned.length + " fragrances in your collection";
  }

  const loadMore = q && allResults.length > results.length
    ? "<div class='svMC245LoadMoreCard' onclick='svMC245LoadMore()'>Load more · " + (allResults.length - results.length) + " left</div>"
    : "";

  listEl.innerHTML =
    "<div class='svMC240Summary'>" +
      "<div class='svMC240SummaryMain'>" + svMC240Escape(title) + "</div>" +
      "<div class='svMC240SummarySub'>" + svMC240Escape(sub) + "</div>" +
    "</div>" +
    (results.length
      ? results.map(svMC240Card).join("") + loadMore
      : "<div class='svMC240Empty'>" + (q ? "No fragrances found. Try a shorter search." : "No fragrances in your collection yet.") + "</div>");
}

renderCollection = function() {
  if (typeof svMC241Install === "function") svMC241Install();
  svMC241Render(true);
};



/* Build 2.4.6 Collection Action Div Fix */
function svMC246Toggle(name) {
  try {
    if (typeof svMC240Toggle === "function") {
      svMC240Toggle(name);
      return;
    }
  } catch (e) {}

  try {
    if (typeof svMCToggle === "function") {
      svMCToggle(name);
      return;
    }
  } catch (e) {}

  alert("Could not update My Collection.");
}

function svMC240Card(p) {
  const name = svMC240DisplayName ? svMC240DisplayName(p) : String((p && p.name) || "");
  const safe = svMC240SafeJs ? svMC240SafeJs(name) : String(name).replace(/`/g, "\\`");
  const notes = Array.isArray(p.notes) ? p.notes.slice(0, 6).join(" · ") : "";
  const owned = svMC240IsOwned ? svMC240IsOwned(name) : false;

  return "<div class='svMC240Card'>" +
    "<div class='svMC240Name'>" + svMC240Escape(name) + "</div>" +
    "<div class='svMC240Meta'>" + svMC240Escape((p.brand || "Other") + " · " + (p.gender || "Unisex") + " · Strength " + (p.strength || 7) + "/10") + "</div>" +
    (notes ? "<div class='svMC240Notes'>" + svMC240Escape(notes) + "</div>" : "") +
    (owned ? "<div class='svMC240Badge'>Already owned</div>" : "") +
    "<div class='svMC240Actions'>" +
      "<div class='svMC246Action' onclick='event.stopPropagation(); svMC246Toggle(`" + safe + "`)'>" + (owned ? "Remove" : "Add") + "</div>" +
      "<div class='svMC246Action' onclick='event.stopPropagation(); openIlmvatnSearch(`" + safe + "`)'>Find bottle</div>" +
    "</div>" +
  "</div>";
}

/* Force a redraw after replacing card renderer */
setTimeout(function() {
  try {
    if (document.querySelector(".screen.active")?.id === "collection") {
      if (typeof svMC241Render === "function") svMC241Render(true);
      else if (typeof renderCollection === "function") renderCollection();
    }
  } catch (e) {}
}, 300);



/* Build 2.4.7 Standalone Add Remove Fix */
function svMC247ReadOwnedRaw() {
  const keys = ["sv_collection", "myCollection", "svMyCollection", "collection", "ownedFragrances"];

  for (const key of keys) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed.filter(Boolean);
    } catch (e) {}
  }

  try {
    if (typeof svCollectionCache !== "undefined" && Array.isArray(svCollectionCache)) {
      return svCollectionCache.slice().filter(Boolean);
    }
  } catch (e) {}

  return [];
}

function svMC247Canonical(name) {
  try {
    if (typeof svMC240Canonical === "function") return svMC240Canonical(name);
  } catch (e) {}

  try {
    if (typeof svMCCanonicalName === "function") return svMCCanonicalName(name);
  } catch (e) {}

  return String(name || "").trim();
}

function svMC247Key(name) {
  try {
    if (typeof svMC240AliasKey === "function") return svMC240AliasKey(name);
  } catch (e) {}

  try {
    if (typeof svMCAliasKey === "function") return svMCAliasKey(name);
  } catch (e) {}

  try {
    if (typeof svNormalizeSearchText === "function") return svNormalizeSearchText(name);
  } catch (e) {}

  return String(name || "").toLowerCase().trim();
}

function svMC247CleanOwned(list) {
  const map = new Map();

  (list || []).filter(Boolean).forEach(name => {
    const canonical = svMC247Canonical(name);
    const key = svMC247Key(canonical);
    if (key && !map.has(key)) map.set(key, canonical);
  });

  return Array.from(map.values());
}

function svMC247WriteOwned(list) {
  const clean = svMC247CleanOwned(list);

  try {
    if (typeof svCollectionCache !== "undefined" && Array.isArray(svCollectionCache)) {
      svCollectionCache.length = 0;
      clean.forEach(x => svCollectionCache.push(x));
    }
  } catch (e) {}

  ["sv_collection", "myCollection", "svMyCollection", "collection", "ownedFragrances"].forEach(key => {
    try {
      localStorage.setItem(key, JSON.stringify(clean));
    } catch (e) {}
  });

  return clean;
}

function svMC247IsOwned(name) {
  const canonical = svMC247Canonical(name);
  const key = svMC247Key(canonical);
  return svMC247ReadOwnedRaw().some(x => svMC247Key(svMC247Canonical(x)) === key || svMC247Key(x) === key);
}

function svMC247Add(name) {
  const canonical = svMC247Canonical(name);
  const owned = svMC247ReadOwnedRaw();

  if (!svMC247IsOwned(canonical)) {
    owned.push(canonical);
  }

  svMC247WriteOwned(owned);
  svMC247Refresh();
}

function svMC247Remove(name) {
  const canonical = svMC247Canonical(name);
  const key = svMC247Key(canonical);

  const owned = svMC247ReadOwnedRaw().filter(x => {
    const xKey = svMC247Key(svMC247Canonical(x));
    return !(xKey === key || svMC247Key(x) === key);
  });

  svMC247WriteOwned(owned);
  svMC247Refresh();
}

function svMC247Toggle(name) {
  if (svMC247IsOwned(name)) {
    svMC247Remove(name);
  } else {
    svMC247Add(name);
  }
}

function svMC247Refresh() {
  try {
    if (typeof svMC241LastKey !== "undefined") svMC241LastKey = "";
    if (typeof svMC240LastKey !== "undefined") svMC240LastKey = "";
    if (typeof svMC241Render === "function") {
      svMC241Render(true);
      return;
    }
    if (typeof svMC240Render === "function") {
      svMC240Render(true);
      return;
    }
    if (typeof renderCollection === "function") renderCollection();
  } catch (e) {
    console.warn("Collection refresh failed:", e);
  }
}

/* Replace card renderer. Add/Remove no longer uses old toggle functions. */
function svMC240Card(p) {
  const name = (typeof svMC240DisplayName === "function") ? svMC240DisplayName(p) : String((p && p.name) || "");
  const safe = (typeof svMC240SafeJs === "function") ? svMC240SafeJs(name) : String(name).replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$/g, "\\$");
  const notes = Array.isArray(p.notes) ? p.notes.slice(0, 6).join(" · ") : "";
  const owned = svMC247IsOwned(name);
  const brand = p.brand || "Other";
  const gender = p.gender || "Unisex";
  const strength = p.strength || 7;
  const esc = (typeof svMC240Escape === "function") ? svMC240Escape : (v => String(v || ""));

  return "<div class='svMC240Card'>" +
    "<div class='svMC240Name'>" + esc(name) + "</div>" +
    "<div class='svMC240Meta'>" + esc(brand + " · " + gender + " · Strength " + strength + "/10") + "</div>" +
    (notes ? "<div class='svMC240Notes'>" + esc(notes) + "</div>" : "") +
    (owned ? "<div class='svMC240Badge'>Already owned</div>" : "") +
    "<div class='svMC240Actions'>" +
      "<div class='svMC246Action' role='button' tabindex='0' onclick='event.preventDefault(); event.stopPropagation(); svMC247Toggle(`" + safe + "`)'>" + (owned ? "Remove" : "Add") + "</div>" +
      "<div class='svMC246Action' role='button' tabindex='0' onclick='event.preventDefault(); event.stopPropagation(); openIlmvatnSearch(`" + safe + "`)'>Find bottle</div>" +
    "</div>" +
  "</div>";
}

/* Keyboard support for action divs */
document.addEventListener("keydown", function(e) {
  const target = e.target;
  if (!target || !target.classList || !target.classList.contains("svMC246Action")) return;
  if (e.key !== "Enter" && e.key !== " ") return;
  e.preventDefault();
  target.click();
}, true);

/* Force redraw when this build loads */
setTimeout(function() {
  try {
    svMC247WriteOwned(svMC247ReadOwnedRaw());
    svMC247Refresh();
  } catch (e) {}
}, 250);



/* Build 2.4.8 Instant Add Remove Fix */
let svMC248OwnedSet = null;
let svMC248OwnedList = null;
let svMC248WriteTimer = null;

function svMC248LoadOwnedMemory() {
  if (svMC248OwnedSet && svMC248OwnedList) return;

  const raw = typeof svMC247ReadOwnedRaw === "function"
    ? svMC247ReadOwnedRaw()
    : (typeof svMC240ReadOwned === "function" ? svMC240ReadOwned() : []);

  svMC248OwnedList = [];
  svMC248OwnedSet = new Set();

  (raw || []).filter(Boolean).forEach(name => {
    const canonical = typeof svMC247Canonical === "function" ? svMC247Canonical(name) : name;
    const key = typeof svMC247Key === "function" ? svMC247Key(canonical) : String(canonical).toLowerCase();
    if (!svMC248OwnedSet.has(key)) {
      svMC248OwnedSet.add(key);
      svMC248OwnedList.push(canonical);
    }
  });
}

function svMC248Key(name) {
  const canonical = typeof svMC247Canonical === "function" ? svMC247Canonical(name) : name;
  return typeof svMC247Key === "function" ? svMC247Key(canonical) : String(canonical || "").toLowerCase().trim();
}

function svMC248IsOwned(name) {
  svMC248LoadOwnedMemory();
  return svMC248OwnedSet.has(svMC248Key(name));
}

function svMC248ScheduleWrite() {
  clearTimeout(svMC248WriteTimer);
  svMC248WriteTimer = setTimeout(function() {
    try {
      const clean = svMC248OwnedList || [];
      localStorage.setItem("sv_collection", JSON.stringify(clean));
      localStorage.setItem("myCollection", JSON.stringify(clean));
      localStorage.setItem("svMyCollection", JSON.stringify(clean));

      if (typeof svCollectionCache !== "undefined" && Array.isArray(svCollectionCache)) {
        svCollectionCache.length = 0;
        clean.forEach(x => svCollectionCache.push(x));
      }
    } catch (e) {
      console.warn("Collection write failed:", e);
    }
  }, 80);
}

function svMC248UpdateCard(card, owned) {
  if (!card) return;

  const action = card.querySelector("[data-sv-action='toggle-owned']");
  if (action) {
    action.textContent = owned ? "Remove" : "Add";
    action.classList.remove("svMC248Working");
  }

  let badge = card.querySelector(".svMC240Badge, .svMC248InstantBadge");

  if (owned) {
    if (!badge) {
      badge = document.createElement("div");
      badge.className = "svMC248InstantBadge";
      badge.textContent = "Already owned";

      const notes = card.querySelector(".svMC240Notes");
      const meta = card.querySelector(".svMC240Meta");
      if (notes && notes.parentNode) {
        notes.insertAdjacentElement("afterend", badge);
      } else if (meta && meta.parentNode) {
        meta.insertAdjacentElement("afterend", badge);
      } else {
        card.insertBefore(badge, card.querySelector(".svMC240Actions"));
      }
    } else {
      badge.textContent = "Already owned";
      badge.style.display = "inline-flex";
    }
  } else if (badge) {
    badge.remove();
  }
}

function svMC248Toggle(event, name) {
  if (event) {
    event.preventDefault();
    event.stopPropagation();
  }

  svMC248LoadOwnedMemory();

  const canonical = typeof svMC247Canonical === "function" ? svMC247Canonical(name) : name;
  const key = svMC248Key(canonical);
  const card = event && event.currentTarget ? event.currentTarget.closest(".svMC240Card") : null;
  const action = event && event.currentTarget ? event.currentTarget : null;

  if (action) action.classList.add("svMC248Working");

  let ownedNow;

  if (svMC248OwnedSet.has(key)) {
    svMC248OwnedSet.delete(key);
    svMC248OwnedList = svMC248OwnedList.filter(x => svMC248Key(x) !== key);
    ownedNow = false;
  } else {
    svMC248OwnedSet.add(key);
    svMC248OwnedList.push(canonical);
    ownedNow = true;
  }

  svMC248UpdateCard(card, ownedNow);
  svMC248ScheduleWrite();

  return false;
}

/* Override card renderer so Add/Remove is instant and does not full-render list */
function svMC240Card(p) {
  const name = (typeof svMC240DisplayName === "function") ? svMC240DisplayName(p) : String((p && p.name) || "");
  const safe = (typeof svMC240SafeJs === "function") ? svMC240SafeJs(name) : String(name).replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$/g, "\\$");
  const notes = Array.isArray(p.notes) ? p.notes.slice(0, 6).join(" · ") : "";
  const owned = svMC248IsOwned(name);
  const brand = p.brand || "Other";
  const gender = p.gender || "Unisex";
  const strength = p.strength || 7;
  const esc = (typeof svMC240Escape === "function") ? svMC240Escape : (v => String(v || ""));

  return "<div class='svMC240Card'>" +
    "<div class='svMC240Name'>" + esc(name) + "</div>" +
    "<div class='svMC240Meta'>" + esc(brand + " · " + gender + " · Strength " + strength + "/10") + "</div>" +
    (notes ? "<div class='svMC240Notes'>" + esc(notes) + "</div>" : "") +
    (owned ? "<div class='svMC240Badge'>Already owned</div>" : "") +
    "<div class='svMC240Actions'>" +
      "<div class='svMC246Action' data-sv-action='toggle-owned' role='button' tabindex='0' onclick='return svMC248Toggle(event, `" + safe + "`)'>" + (owned ? "Remove" : "Add") + "</div>" +
      "<div class='svMC246Action' role='button' tabindex='0' onclick='event.preventDefault(); event.stopPropagation(); openIlmvatnSearch(`" + safe + "`)'>Find bottle</div>" +
    "</div>" +
  "</div>";
}

/* Make existing 2.4.7 toggle route use instant toggle if any old card remains */
function svMC247Toggle(name) {
  return svMC248Toggle(null, name);
}

setTimeout(function() {
  try {
    svMC248LoadOwnedMemory();
    if (typeof svMC241LastKey !== "undefined") svMC241LastKey = "";
    if (document.querySelector(".screen.active")?.id === "collection") {
      if (typeof svMC241Render === "function") svMC241Render(true);
      else if (typeof renderCollection === "function") renderCollection();
    }
  } catch (e) {}
}, 250);



/* Build 2.5.2 Blend Picker Select Fix */
let svBlendPickerTarget = "first";
let svBlendPickerTimer = null;
let svBlendPickerIndex = null;
let svBlendFirstName = window.svBlendFirstName || "Afnan 9AM";
let svBlendSecondName = window.svBlendSecondName || "Afnan 9AM Dive";

function svBlendNorm(value){return String(value||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[’']/g,"").replace(/[^a-z0-9]+/g," ").replace(/\b9\s+pm\b/g,"9pm").replace(/\b9\s+am\b/g,"9am").replace(/\s+/g," ").trim();}
function svBlendEsc(value){if(typeof svEscapeHtml==="function")return svEscapeHtml(value);return String(value||"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));}
function svBlendSafe(value){if(typeof svSafeJsString==="function")return svSafeJsString(value);return String(value||"").replace(/\\/g,"\\\\").replace(/`/g,"\\`").replace(/\$/g,"\\$");}

function svBlendBuildIndex(){
  if(svBlendPickerIndex)return svBlendPickerIndex;
  const seen=new Set(), rows=[];
  for(const p of perfumes){
    const key=svBlendNorm((p.brand||"")+" "+(p.name||""));
    if(seen.has(key))continue;
    seen.add(key);
    rows.push({perfume:p,search:svBlendNorm((p.brand||"")+" "+(p.name||"")+" "+(p.shortName||"")),display:String(p.name||"")});
  }
  svBlendPickerIndex=rows;
  return rows;
}

function svBlendSearch(query){
  const q=svBlendNorm(query);
  if(!q||q.length<2)return [];
  const found=[];
  for(const row of svBlendBuildIndex()){
    if(row.search.includes(q)){found.push(row);if(found.length>=80)break;}
  }
  found.sort((a,b)=>{const as=a.search.startsWith(q)?1:0,bs=b.search.startsWith(q)?1:0;if(as!==bs)return bs-as;return a.display.localeCompare(b.display);});
  return found.slice(0,30).map(row=>row.perfume);
}

function svBlendSetName(target,name){
  if(target==="second"){
    svBlendSecondName=name;window.svBlendSecondName=name;window.blendSecond=name;window.blendB=name;window.selectedBlendSecond=name;
  }else{
    svBlendFirstName=name;window.svBlendFirstName=name;window.blendFirst=name;window.blendA=name;window.selectedBlendFirst=name;
  }
  svBlendPatchVisibleLabels();
}

function svBlendPatchVisibleLabels(){
  const blendScreen=document.getElementById("blend");
  if(!blendScreen)return;
  const rows=Array.from(blendScreen.querySelectorAll("div,button"));
  rows.forEach(el=>{
    const t=String(el.textContent||"").trim();
    if(t==="Afnan 9AM"||t===window.blendFirst||t===svBlendFirstName){
      if(el.children.length===0)el.textContent=svBlendFirstName;
    }
    if(t==="Afnan 9AM Dive"||t===window.blendSecond||t===svBlendSecondName){
      if(el.children.length===0)el.textContent=svBlendSecondName;
    }
  });
}

function svCloseBlendPicker(){const old=document.getElementById("svBlendPickerOverlay");if(old)old.remove();}

function svSelectBlendFragrance(target,name){
  svBlendSetName(target,name);
  svCloseBlendPicker();
  try{if(typeof renderBlend==="function")renderBlend();}catch(e){}
  try{if(typeof renderBlendPreview==="function")renderBlendPreview();}catch(e){}
  try{if(typeof updateBlendPreview==="function")updateBlendPreview();}catch(e){}
  setTimeout(svBlendPatchVisibleLabels,50);
}

function svRenderBlendPickerResults(){
  const input=document.getElementById("svBlendPickerInput");
  const result=document.getElementById("svBlendPickerResults");
  if(!input||!result)return;
  const q=input.value||"";
  const matches=svBlendSearch(q);
  if(!q||q.trim().length<2){result.innerHTML="<div class='svBlendPickerHint'>Type at least 2 letters.</div>";return;}
  result.innerHTML="<div class='svBlendPickerMeta'>Showing "+matches.length+" matches from "+perfumes.length+" fragrances.</div>"+
    (matches.length?matches.map(p=>{
      const name=p.name||"",safe=svBlendSafe(name);
      const info=(p.brand||"Other")+" · "+(p.gender||"Unisex")+" · Strength "+(p.strength||7)+"/10";
      return "<div class='svBlendPickerResult' role='button' tabindex='0' onclick='svSelectBlendFragrance(`"+svBlendPickerTarget+"`,`"+safe+"`)'>"+
        "<div class='svBlendPickerName'>"+svBlendEsc(name)+"</div><div class='svBlendPickerInfo'>"+svBlendEsc(info)+"</div></div>";
    }).join(""):"<div class='svBlendPickerHint'>No match found.</div>");
}

function svOpenBlendPicker(target){
  svBlendPickerTarget=target||"first";
  svCloseBlendPicker();
  const current=svBlendPickerTarget==="second"?svBlendSecondName:svBlendFirstName;
  const overlay=document.createElement("div");
  overlay.id="svBlendPickerOverlay";
  overlay.className="svBlendPickerOverlay";
  overlay.innerHTML="<div class='svBlendPickerPanel' onclick='event.stopPropagation()'>"+
    "<div class='svBlendPickerTop'><div class='svBlendPickerTitle'>Choose fragrance</div><div class='svBlendPickerClose' onclick='svCloseBlendPicker()'>Close</div></div>"+
    "<input id='svBlendPickerInput' class='svBlendPickerInput' value='"+svBlendEsc(current)+"' placeholder='Search brand or fragrance' autocomplete='off' autocorrect='off' spellcheck='false'>"+
    "<div id='svBlendPickerResults'></div></div>";
  overlay.addEventListener("click",svCloseBlendPicker);
  document.body.appendChild(overlay);
  const input=document.getElementById("svBlendPickerInput");
  if(input){input.focus();input.select();input.addEventListener("input",function(){clearTimeout(svBlendPickerTimer);svBlendPickerTimer=setTimeout(svRenderBlendPickerResults,120);});}
  svRenderBlendPickerResults();
}

document.addEventListener("keydown",function(e){
  const target=e.target;
  if(!target||!target.classList||!target.classList.contains("svBlendPickerResult"))return;
  if(e.key!=="Enter"&&e.key!==" ")return;
  e.preventDefault();target.click();
},true);

function svPatchBlendChangeButtons(){
  const blendScreen=document.getElementById("blend");
  if(!blendScreen)return;
  const changeEls=Array.from(blendScreen.querySelectorAll("button,.btn,div")).filter(el=>String(el.textContent||"").trim()==="Change");
  if(changeEls[0])changeEls[0].onclick=function(e){e.preventDefault();e.stopPropagation();svOpenBlendPicker("first");return false;};
  if(changeEls[1])changeEls[1].onclick=function(e){e.preventDefault();e.stopPropagation();svOpenBlendPicker("second");return false;};
  svBlendPatchVisibleLabels();
}

setTimeout(svPatchBlendChangeButtons,500);
/* SV 3.0.25 removed global tap patcher for mobile performance. */



/* Build 2.5.3 Blend Picker Native Dropdown Disable */
function svBlend253FindNativeFields() {
  const blend = document.getElementById("blend");
  if (!blend) return [];

  const fields = Array.from(blend.querySelectorAll("select, input[list]"));

  const likely = fields.filter(el => {
    const id = String(el.id || "").toLowerCase();
    const name = String(el.name || "").toLowerCase();
    const cls = String(el.className || "").toLowerCase();
    const txt = id + " " + name + " " + cls;
    return txt.includes("blend") || txt.includes("fragrance") || txt.includes("first") || txt.includes("second");
  });

  return likely.length ? likely.slice(0, 2) : fields.slice(0, 2);
}

function svBlend253ValueFromField(field, fallback) {
  if (!field) return fallback;
  if (field.tagName === "SELECT") {
    const opt = field.options[field.selectedIndex];
    return (opt && (opt.textContent || opt.value)) || field.value || fallback;
  }
  return field.value || fallback;
}

function svBlend253CreateFake(target, value) {
  const div = document.createElement("div");
  div.className = "svBlendFakeSelect";
  div.dataset.svBlendTarget = target;
  div.textContent = value || (target === "second" ? "Choose second fragrance" : "Choose first fragrance");
  div.onclick = function(e) {
    e.preventDefault();
    e.stopPropagation();
    svOpenBlendPicker(target);
    return false;
  };
  return div;
}

function svBlend253PatchNativeDropdowns() {
  const blend = document.getElementById("blend");
  if (!blend) return;

  const fields = svBlend253FindNativeFields();

  fields.forEach((field, idx) => {
    const target = idx === 1 ? "second" : "first";

    if (field.dataset.svNativeDisabled === "1") return;

    const value = svBlend253ValueFromField(field, target === "second" ? svBlendSecondName : svBlendFirstName);

    if (target === "second") {
      svBlendSecondName = value || svBlendSecondName;
      window.svBlendSecondName = svBlendSecondName;
    } else {
      svBlendFirstName = value || svBlendFirstName;
      window.svBlendFirstName = svBlendFirstName;
    }

    const fake = svBlend253CreateFake(target, value);
    fake.id = "svBlendFake_" + target;

    field.classList.add("svBlendNativeHidden");
    field.dataset.svNativeDisabled = "1";
    field.removeAttribute("onclick");
    field.removeAttribute("onchange");
    field.removeAttribute("oninput");
    field.setAttribute("tabindex", "-1");

    field.insertAdjacentElement("afterend", fake);
  });
}

function svBlend253UpdateFakeLabels() {
  const first = document.getElementById("svBlendFake_first");
  const second = document.getElementById("svBlendFake_second");

  if (first) first.textContent = svBlendFirstName || "Choose first fragrance";
  if (second) second.textContent = svBlendSecondName || "Choose second fragrance";
}

/* Override selector setter to update fake fields too */
const svBlend253OldSetName = typeof svBlendSetName === "function" ? svBlendSetName : null;
svBlendSetName = function(target, name) {
  if (svBlend253OldSetName) {
    try { svBlend253OldSetName(target, name); } catch (e) {}
  }

  if (target === "second") {
    svBlendSecondName = name;
    window.svBlendSecondName = name;
    window.blendSecond = name;
    window.blendB = name;
    window.selectedBlendSecond = name;
  } else {
    svBlendFirstName = name;
    window.svBlendFirstName = name;
    window.blendFirst = name;
    window.blendA = name;
    window.selectedBlendFirst = name;
  }

  const native = svBlend253FindNativeFields()[target === "second" ? 1 : 0];
  if (native) {
    if (native.tagName === "SELECT") {
      let found = false;
      Array.from(native.options).forEach((opt, i) => {
        if (String(opt.textContent || opt.value).trim() === name) {
          native.selectedIndex = i;
          found = true;
        }
      });
      if (!found) {
        const opt = document.createElement("option");
        opt.value = name;
        opt.textContent = name;
        native.appendChild(opt);
        native.value = name;
      }
    } else {
      native.value = name;
    }
  }

  svBlend253UpdateFakeLabels();
};

const svBlend253OldPatchVisible = typeof svBlendPatchVisibleLabels === "function" ? svBlendPatchVisibleLabels : null;
svBlendPatchVisibleLabels = function() {
  if (svBlend253OldPatchVisible) {
    try { svBlend253OldPatchVisible(); } catch (e) {}
  }
  svBlend253PatchNativeDropdowns();
  svBlend253UpdateFakeLabels();
};

setTimeout(function() {
  svBlend253PatchNativeDropdowns();
  svBlend253UpdateFakeLabels();
}, 300);

document.addEventListener("click", function() {
  setTimeout(function() {
    const active = document.querySelector(".screen.active");
    if (active && active.id === "blend") {
      svBlend253PatchNativeDropdowns();
      svBlend253UpdateFakeLabels();
    }
  }, 80);
}, true);



/* Build 2.5.4 Blend Picker Tap Select Hard Fix */
function svBlend254Encode(value) {
  return encodeURIComponent(String(value || ""));
}

function svBlend254Decode(value) {
  try { return decodeURIComponent(String(value || "")); }
  catch (e) { return String(value || ""); }
}

/* Override result renderer with data-name selection instead of fragile inline onclick */
function svRenderBlendPickerResults() {
  const input = document.getElementById("svBlendPickerInput");
  const result = document.getElementById("svBlendPickerResults");
  if (!input || !result) return;

  const q = input.value || "";
  const matches = typeof svBlendSearch === "function" ? svBlendSearch(q) : [];

  if (!q || q.trim().length < 2) {
    result.innerHTML = "<div class='svBlendPickerHint'>Type at least 2 letters.</div>";
    return;
  }

  result.innerHTML =
    "<div class='svBlendPickerMeta'>Showing " + matches.length + " matches from " + perfumes.length + " fragrances.</div>" +
    (matches.length
      ? matches.map(p => {
          const name = p.name || "";
          const encoded = svBlend254Encode(name);
          const info = (p.brand || "Other") + " · " + (p.gender || "Unisex") + " · Strength " + (p.strength || 7) + "/10";
          return "<div class='svBlendPickerResult' role='button' tabindex='0' data-blend-name='" + encoded + "'>" +
            "<div class='svBlendPickerName'>" + svBlendEsc(name) + "</div>" +
            "<div class='svBlendPickerInfo'>" + svBlendEsc(info) + "</div>" +
          "</div>";
        }).join("")
      : "<div class='svBlendPickerHint'>No match found.</div>");
}

function svBlend254SelectFromElement(el, event) {
  if (!el) return false;

  const encoded = el.getAttribute("data-blend-name");
  if (!encoded) return false;

  if (event) {
    event.preventDefault();
    event.stopPropagation();
    if (typeof event.stopImmediatePropagation === "function") event.stopImmediatePropagation();
  }

  const name = svBlend254Decode(encoded);
  const target = window.svBlendPickerTarget || svBlendPickerTarget || "first";

  if (typeof svSelectBlendFragrance === "function") {
    svSelectBlendFragrance(target, name);
  } else {
    if (target === "second") {
      window.svBlendSecondName = name;
      window.blendSecond = name;
      window.blendB = name;
      window.selectedBlendSecond = name;
    } else {
      window.svBlendFirstName = name;
      window.blendFirst = name;
      window.blendA = name;
      window.selectedBlendFirst = name;
    }

    const old = document.getElementById("svBlendPickerOverlay");
    if (old) old.remove();
  }

  setTimeout(function() {
    try { if (typeof svBlend253UpdateFakeLabels === "function") svBlend253UpdateFakeLabels(); } catch (e) {}
    try { if (typeof svBlendPatchVisibleLabels === "function") svBlendPatchVisibleLabels(); } catch (e) {}
  }, 50);

  return false;
}

/* Capture tap before overlay or old handlers can swallow it */
["pointerup", "touchend", "click"].forEach(type => {
  document.addEventListener(type, function(e) {
    const el = e.target && e.target.closest ? e.target.closest(".svBlendPickerResult") : null;
    if (!el) return;
    svBlend254SelectFromElement(el, e);
    return false;
  }, true);
});

document.addEventListener("keydown", function(e) {
  const el = e.target && e.target.closest ? e.target.closest(".svBlendPickerResult") : null;
  if (!el) return;
  if (e.key !== "Enter" && e.key !== " ") return;
  svBlend254SelectFromElement(el, e);
  return false;
}, true);



/* Build 2.5.5 Blend Preview Button State Fix */
function svBlend255FindPerfume(name) {
  const q = typeof svBlendNorm === "function" ? svBlendNorm(name) : String(name || "").toLowerCase().trim();

  return perfumes.find(p => (typeof svBlendNorm === "function" ? svBlendNorm(p.name) : String(p.name).toLowerCase()) === q)
    || perfumes.find(p => (typeof svBlendNorm === "function" ? svBlendNorm((p.brand || "") + " " + p.name) : String((p.brand || "") + " " + p.name).toLowerCase()).includes(q))
    || perfumes.find(p => q.includes(typeof svBlendNorm === "function" ? svBlendNorm(p.name) : String(p.name).toLowerCase()))
    || null;
}

function svBlend255GetSelected(target) {
  const custom = target === "second"
    ? (window.svBlendSecondName || window.blendSecond || window.blendB || window.selectedBlendSecond)
    : (window.svBlendFirstName || window.blendFirst || window.blendA || window.selectedBlendFirst);

  if (custom) return custom;

  const fake = document.getElementById(target === "second" ? "svBlendFake_second" : "svBlendFake_first");
  if (fake && fake.textContent) return fake.textContent.trim();

  return "";
}

function svBlend255SyncState() {
  const first = svBlend255GetSelected("first");
  const second = svBlend255GetSelected("second");

  if (first) {
    window.svBlendFirstName = first;
    window.blendFirst = first;
    window.blendA = first;
    window.selectedBlendFirst = first;
  }

  if (second) {
    window.svBlendSecondName = second;
    window.blendSecond = second;
    window.blendB = second;
    window.selectedBlendSecond = second;
  }

  const natives = typeof svBlend253FindNativeFields === "function" ? svBlend253FindNativeFields() : [];
  const firstNative = natives[0];
  const secondNative = natives[1];

  if (firstNative && first) {
    if (firstNative.tagName === "SELECT") {
      let found = false;
      Array.from(firstNative.options).forEach((opt, i) => {
        if (String(opt.textContent || opt.value).trim() === first) {
          firstNative.selectedIndex = i;
          found = true;
        }
      });
      if (!found) {
        const opt = document.createElement("option");
        opt.value = first;
        opt.textContent = first;
        firstNative.appendChild(opt);
        firstNative.value = first;
      }
    } else {
      firstNative.value = first;
    }
  }

  if (secondNative && second) {
    if (secondNative.tagName === "SELECT") {
      let found = false;
      Array.from(secondNative.options).forEach((opt, i) => {
        if (String(opt.textContent || opt.value).trim() === second) {
          secondNative.selectedIndex = i;
          found = true;
        }
      });
      if (!found) {
        const opt = document.createElement("option");
        opt.value = second;
        opt.textContent = second;
        secondNative.appendChild(opt);
        secondNative.value = second;
      }
    } else {
      secondNative.value = second;
    }
  }

  return { first, second };
}

function svBlend255Score(a, b) {
  const notesA = new Set((a.notes || []).map(n => String(n).toLowerCase()));
  const notesB = new Set((b.notes || []).map(n => String(n).toLowerCase()));

  let shared = 0;
  notesA.forEach(n => {
    if (notesB.has(n)) shared++;
  });

  const strengthBalance = 10 - Math.abs((a.strength || 7) - (b.strength || 7));
  const score = Math.min(10, Math.max(1, Math.round(shared * 1.6 + strengthBalance * 0.65)));

  return score;
}

function svBlend255RenderResult(a, b) {
  const blendScreen = document.getElementById("blend");
  if (!blendScreen) return;

  let holder = document.getElementById("svBlend255Result");
  if (!holder) {
    holder = document.createElement("div");
    holder.id = "svBlend255Result";
    holder.className = "svBlend255Result";

    const card = blendScreen.querySelector(".recipeFormCard, .card, .match") || blendScreen;
    card.appendChild(holder);
  }

  const score = svBlend255Score(a, b);
  const ratio =
    (a.strength || 7) > (b.strength || 7) + 1 ? "1:2" :
    (b.strength || 7) > (a.strength || 7) + 1 ? "2:1" :
    "1:1";

  const shared = (a.notes || []).filter(n => (b.notes || []).map(x => String(x).toLowerCase()).includes(String(n).toLowerCase())).slice(0, 4);

  holder.innerHTML =
    "<div class='svBlend255Title'>" + svBlendEsc(a.name) + " + " + svBlendEsc(b.name) + "</div>" +
    "<div class='svBlend255Score'>" + score + "/10</div>" +
    "<div class='svBlend255Text'><b>Suggested ratio:</b> " + ratio + "</div>" +
    "<div class='svBlend255Text'><b>Why:</b> " +
      (shared.length ? "They share " + svBlendEsc(shared.join(", ")) + "." : "The profile can work as an experimental contrast.") +
    "</div>" +
    "<div class='svBlend255Text'><b>Use:</b> Test one spray each first. Adjust based on strength.</div>";
}

function svBlend255Preview() {
  const selected = svBlend255SyncState();
  const firstName = selected.first;
  const secondName = selected.second;

  const msg = Array.from(document.querySelectorAll("#blend .small, #blend .empty, #blend p, #blend div"))
    .find(el => String(el.textContent || "").includes("Choose two different fragrances"));

  if (!firstName || !secondName || firstName === secondName) {
    if (msg) msg.textContent = "Choose two different fragrances.";
    return false;
  }

  const first = svBlend255FindPerfume(firstName) || { name: firstName, brand: "Other", strength: 7, notes: [] };
  const second = svBlend255FindPerfume(secondName) || { name: secondName, brand: "Other", strength: 7, notes: [] };

  if (msg) msg.textContent = "";

  svBlend255RenderResult(first, second);
  return false;
}

function svBlend255PatchPreviewButton() {
  const blendScreen = document.getElementById("blend");
  if (!blendScreen) return;

  const candidates = Array.from(blendScreen.querySelectorAll("button, .btn, div"))
    .filter(el => String(el.textContent || "").trim().toLowerCase().includes("preview blend"));

  candidates.forEach(el => {
    if (el.dataset.svBlend255 === "1") return;
    el.dataset.svBlend255 = "1";
    el.onclick = function(e) {
      e.preventDefault();
      e.stopPropagation();
      return svBlend255Preview();
    };
  });
}

/* Also patch selection to sync state immediately after picker choice */
const svBlend255OldSelect = typeof svSelectBlendFragrance === "function" ? svSelectBlendFragrance : null;
svSelectBlendFragrance = function(target, name) {
  if (target === "second") {
    window.svBlendSecondName = name;
    window.blendSecond = name;
    window.blendB = name;
    window.selectedBlendSecond = name;
  } else {
    window.svBlendFirstName = name;
    window.blendFirst = name;
    window.blendA = name;
    window.selectedBlendFirst = name;
  }

  if (svBlend255OldSelect) {
    try { svBlend255OldSelect(target, name); } catch (e) {}
  }

  svBlend255SyncState();
  svBlend255PatchPreviewButton();
};

setTimeout(svBlend255PatchPreviewButton, 500);
/* SV 3.0.25 removed global tap patcher for mobile performance. */



/* Build 2.5.6 Rich Blend Analysis */
function svBlend256LowerList(list) {
  return (list || []).map(n => String(n).toLowerCase().trim()).filter(Boolean);
}

function svBlend256SharedNotes(a, b) {
  const bNotes = new Set(svBlend256LowerList(b.notes));
  return (a.notes || []).filter(n => bNotes.has(String(n).toLowerCase().trim()));
}

function svBlend256UniqueNotes(a, b) {
  const bNotes = new Set(svBlend256LowerList(b.notes));
  return (a.notes || []).filter(n => !bNotes.has(String(n).toLowerCase().trim())).slice(0, 6);
}

function svBlend256Family(p) {
  const notes = svBlend256LowerList(p.notes).join(" ");

  if (/oud|saffron|incense|leather|smoke|tobacco/.test(notes)) return "Dark / resinous";
  if (/vanilla|caramel|tonka|cinnamon|honey|chocolate|sweet/.test(notes)) return "Sweet / gourmand";
  if (/citrus|bergamot|grapefruit|mandarin|lemon|orange/.test(notes)) return "Fresh citrus";
  if (/rose|jasmine|floral|flower|peony|violet|iris/.test(notes)) return "Floral";
  if (/musk|ambroxan|ambergris|clean/.test(notes)) return "Clean musky";
  if (/cedar|sandalwood|patchouli|vetiver|woods|oakmoss/.test(notes)) return "Woody";
  if (/pineapple|apple|pear|lychee|fruit|fruity|berry/.test(notes)) return "Fruity";

  return "Mixed profile";
}

function svBlend256Season(a, b) {
  const text = svBlend256LowerList([...(a.notes || []), ...(b.notes || [])]).join(" ");
  const avg = ((a.strength || 7) + (b.strength || 7)) / 2;

  if (/vanilla|amber|oud|tobacco|cinnamon|leather|incense/.test(text) && avg >= 8) return "Autumn / winter";
  if (/citrus|mint|grapefruit|bergamot|fresh|marine|green/.test(text) && avg <= 8) return "Spring / summer";
  if (/musk|ambroxan|woods|floral/.test(text)) return "All year";
  return "Flexible";
}

function svBlend256Occasion(a, b, score) {
  const text = svBlend256LowerList([...(a.notes || []), ...(b.notes || [])]).join(" ");
  const avg = ((a.strength || 7) + (b.strength || 7)) / 2;

  if (score >= 8 && /musk|amber|vanilla|woods|citrus/.test(text)) return "Evening, dates, dressed casual";
  if (avg >= 8.5) return "Night out, colder weather, confident use";
  if (/citrus|fresh|green|mint/.test(text)) return "Daytime, warm weather, casual wear";
  if (/floral|musk|soft/.test(text)) return "Office, clean daily wear";
  return "Casual testing first";
}

function svBlend256Risk(a, b, shared, score) {
  const diff = Math.abs((a.strength || 7) - (b.strength || 7));

  if (score >= 8 && shared.length >= 1 && diff <= 2) return "Low risk";
  if (score >= 6) return "Medium risk";
  return "Experimental";
}

function svBlend256Ratio(a, b) {
  const sa = a.strength || 7;
  const sb = b.strength || 7;

  if (sa >= sb + 2) return "1 spray first fragrance, 2 sprays second fragrance";
  if (sb >= sa + 2) return "2 sprays first fragrance, 1 spray second fragrance";
  return "1 spray each";
}

function svBlend256Method(a, b) {
  const sa = a.strength || 7;
  const sb = b.strength || 7;

  if (sa > sb) return "Apply the lighter fragrance first, then add one controlled spray of the stronger fragrance.";
  if (sb > sa) return "Apply the stronger fragrance lightly first, then soften it with the second fragrance.";
  return "Apply one spray of each on separate pulse points first. Test skin reaction before stacking on the same spot.";
}

function svBlend256Score(a, b) {
  const shared = svBlend256SharedNotes(a, b);
  const strengthBalance = 10 - Math.abs((a.strength || 7) - (b.strength || 7));

  const famA = svBlend256Family(a);
  const famB = svBlend256Family(b);
  const familyBonus = famA === famB ? 1.2 : 0.4;

  return Math.min(10, Math.max(1, Math.round(shared.length * 1.6 + strengthBalance * 0.65 + familyBonus)));
}

function svBlend256Chips(list) {
  if (!list || !list.length) return "<span class='svBlend256Chip'>None obvious</span>";
  return list.slice(0, 8).map(n => "<span class='svBlend256Chip'>" + svBlendEsc(n) + "</span>").join("");
}

function svBlend256RenderResult(a, b) {
  const blendScreen = document.getElementById("blend");
  if (!blendScreen) return;

  let old = document.getElementById("svBlend255Result");
  if (old) old.remove();

  let holder = document.getElementById("svBlend256Result");
  if (!holder) {
    holder = document.createElement("div");
    holder.id = "svBlend256Result";
    holder.className = "svBlend256Result";

    const card = blendScreen.querySelector(".recipeFormCard, .card, .match") || blendScreen;
    card.appendChild(holder);
  }

  const shared = svBlend256SharedNotes(a, b);
  const uniqueA = svBlend256UniqueNotes(a, b);
  const uniqueB = svBlend256UniqueNotes(b, a);
  const score = svBlend256Score(a, b);
  const risk = svBlend256Risk(a, b, shared, score);
  const ratio = svBlend256Ratio(a, b);
  const season = svBlend256Season(a, b);
  const occasion = svBlend256Occasion(a, b, score);

  holder.innerHTML =
    "<div class='svBlend256Title'>" + svBlendEsc(a.name) + " + " + svBlendEsc(b.name) + "</div>" +
    "<div class='svBlend256Score'>" + score + "/10</div>" +
    "<div>" +
      "<span class='svBlend256Label'>" + svBlendEsc(risk) + "</span>" +
      "<span class='svBlend256Label'>" + svBlendEsc(season) + "</span>" +
    "</div>" +

    "<div class='svBlend256Grid'>" +
      "<div class='svBlend256Mini'>" +
        "<div class='svBlend256MiniName'>" + svBlendEsc(a.name) + "</div>" +
        "<div class='svBlend256MiniText'>" + svBlendEsc(svBlend256Family(a)) + " · Strength " + (a.strength || 7) + "/10</div>" +
      "</div>" +
      "<div class='svBlend256Mini'>" +
        "<div class='svBlend256MiniName'>" + svBlendEsc(b.name) + "</div>" +
        "<div class='svBlend256MiniText'>" + svBlendEsc(svBlend256Family(b)) + " · Strength " + (b.strength || 7) + "/10</div>" +
      "</div>" +
    "</div>" +

    "<div class='svBlend256Section'>" +
      "<div class='svBlend256Heading'>Why it works</div>" +
      "<div class='svBlend256Text'>" +
        (shared.length
          ? "They connect through shared notes, especially " + svBlendEsc(shared.slice(0, 4).join(", ")) + ". This makes the blend feel more intentional."
          : "They do not share many obvious notes, so this is more of a contrast blend. Test lightly first.") +
      "</div>" +
    "</div>" +

    "<div class='svBlend256Section'>" +
      "<div class='svBlend256Heading'>Shared notes</div>" +
      "<div class='svBlend256Chips'>" + svBlend256Chips(shared) + "</div>" +
    "</div>" +

    "<div class='svBlend256Section'>" +
      "<div class='svBlend256Heading'>Contrast</div>" +
      "<div class='svBlend256Text'><b>" + svBlendEsc(a.name) + " adds:</b></div>" +
      "<div class='svBlend256Chips'>" + svBlend256Chips(uniqueA) + "</div>" +
      "<div class='svBlend256Text' style='margin-top:8px;'><b>" + svBlendEsc(b.name) + " adds:</b></div>" +
      "<div class='svBlend256Chips'>" + svBlend256Chips(uniqueB) + "</div>" +
    "</div>" +

    "<div class='svBlend256Section'>" +
      "<div class='svBlend256Heading'>Spray plan</div>" +
      "<div class='svBlend256Text'><b>Ratio:</b> " + svBlendEsc(ratio) + ".</div>" +
      "<div class='svBlend256Text'><b>How:</b> " + svBlendEsc(svBlend256Method(a, b)) + "</div>" +
    "</div>" +

    "<div class='svBlend256Section'>" +
      "<div class='svBlend256Heading'>Best use</div>" +
      "<div class='svBlend256Text'><b>Occasion:</b> " + svBlendEsc(occasion) + ".</div>" +
      "<div class='svBlend256Text'><b>Tip:</b> Wear it at home first for 30 minutes before using it outside.</div>" +
    "</div>";
}

/* Override previous preview render to rich result */
function svBlend255RenderResult(a, b) {
  svBlend256RenderResult(a, b);
}

function svBlend255Preview() {
  const selected = svBlend255SyncState();
  const firstName = selected.first;
  const secondName = selected.second;

  const msg = Array.from(document.querySelectorAll("#blend .small, #blend .empty, #blend p, #blend div"))
    .find(el => String(el.textContent || "").includes("Choose two different fragrances"));

  if (!firstName || !secondName || firstName === secondName) {
    if (msg) msg.textContent = "Choose two different fragrances.";
    return false;
  }

  const first = svBlend255FindPerfume(firstName) || { name: firstName, brand: "Other", strength: 7, notes: [] };
  const second = svBlend255FindPerfume(secondName) || { name: secondName, brand: "Other", strength: 7, notes: [] };

  if (msg) msg.textContent = "";

  svBlend256RenderResult(first, second);
  return false;
}



/* Build 2.5.7 Blend Picker Stable Selection */
function svBlend257Encode(value) {
  return encodeURIComponent(String(value || ""));
}

function svBlend257Decode(value) {
  try { return decodeURIComponent(String(value || "")); }
  catch (e) { return String(value || ""); }
}

/* Override picker open. Overlay no longer closes on outside tap. Close button only. */
function svOpenBlendPicker(target) {
  svBlendPickerTarget = target || "first";
  window.svBlendPickerTarget = svBlendPickerTarget;

  if (typeof svCloseBlendPicker === "function") svCloseBlendPicker();

  const current = svBlendPickerTarget === "second"
    ? (window.svBlendSecondName || window.blendSecond || "Afnan 9AM Dive")
    : (window.svBlendFirstName || window.blendFirst || "Afnan 9AM");

  const overlay = document.createElement("div");
  overlay.id = "svBlendPickerOverlay";
  overlay.className = "svBlendPickerOverlay";
  overlay.innerHTML =
    "<div class='svBlendPickerPanel'>" +
      "<div class='svBlendPickerTop'>" +
        "<div class='svBlendPickerTitle'>Choose fragrance</div>" +
        "<div class='svBlendPickerClose' id='svBlend257Close'>Close</div>" +
      "</div>" +
      "<input id='svBlendPickerInput' class='svBlendPickerInput' value='" + svBlendEsc(current) + "' placeholder='Search brand or fragrance' autocomplete='off' autocorrect='off' spellcheck='false'>" +
      "<div id='svBlendPickerResults'></div>" +
    "</div>";

  document.body.appendChild(overlay);

  const close = document.getElementById("svBlend257Close");
  if (close) {
    close.addEventListener("click", function(e) {
      e.preventDefault();
      e.stopPropagation();
      svCloseBlendPicker();
    });
  }

  const panel = overlay.querySelector(".svBlendPickerPanel");
  if (panel) {
    ["click", "touchend", "pointerup"].forEach(type => {
      panel.addEventListener(type, function(e) {
        e.stopPropagation();
      }, true);
    });
  }

  const input = document.getElementById("svBlendPickerInput");
  if (input) {
    input.focus();
    input.select();
    input.addEventListener("input", function() {
      clearTimeout(svBlendPickerTimer);
      svBlendPickerTimer = setTimeout(svRenderBlendPickerResults, 180);
    });
  }

  svRenderBlendPickerResults();
}

/* Override results. Card is display only. Select button does the action. */
function svRenderBlendPickerResults() {
  const input = document.getElementById("svBlendPickerInput");
  const result = document.getElementById("svBlendPickerResults");
  if (!input || !result) return;

  const q = input.value || "";
  const matches = typeof svBlendSearch === "function" ? svBlendSearch(q) : [];

  if (!q || q.trim().length < 2) {
    result.innerHTML = "<div class='svBlendPickerHint'>Type at least 2 letters.</div>";
    return;
  }

  result.innerHTML =
    "<div class='svBlendPickerMeta'>Showing " + matches.length + " matches from " + perfumes.length + " fragrances.</div>" +
    (matches.length
      ? matches.map(p => {
          const name = p.name || "";
          const encoded = svBlend257Encode(name);
          const info = (p.brand || "Other") + " · " + (p.gender || "Unisex") + " · Strength " + (p.strength || 7) + "/10";
          return "<div class='svBlendPickerResult' data-blend-name='" + encoded + "'>" +
            "<div class='svBlendPickerName'>" + svBlendEsc(name) + "</div>" +
            "<div class='svBlendPickerInfo'>" + svBlendEsc(info) + "</div>" +
            "<div class='svBlend257SelectBtn' role='button' tabindex='0' data-blend-select='" + encoded + "'>Select</div>" +
          "</div>";
        }).join("")
      : "<div class='svBlendPickerHint'>No match found.</div>");
}

/* Override hard tap selection from 2.5.4. Only Select button triggers selection. */
function svBlend254SelectFromElement(el, event) {
  if (!el) return false;

  const btn = el.classList && el.classList.contains("svBlend257SelectBtn")
    ? el
    : (el.closest ? el.closest(".svBlend257SelectBtn") : null);

  if (!btn) return false;

  const encoded = btn.getAttribute("data-blend-select");
  if (!encoded) return false;

  if (event) {
    event.preventDefault();
    event.stopPropagation();
    if (typeof event.stopImmediatePropagation === "function") event.stopImmediatePropagation();
  }

  const name = svBlend257Decode(encoded);
  const target = window.svBlendPickerTarget || svBlendPickerTarget || "first";

  if (typeof svSelectBlendFragrance === "function") {
    svSelectBlendFragrance(target, name);
  }

  setTimeout(function() {
    try { if (typeof svBlend253UpdateFakeLabels === "function") svBlend253UpdateFakeLabels(); } catch (e) {}
    try { if (typeof svBlendPatchVisibleLabels === "function") svBlendPatchVisibleLabels(); } catch (e) {}
  }, 50);

  return false;
}

/* New stable capture. Ignore card taps. Only Select button is active. */
["pointerup", "touchend", "click"].forEach(type => {
  document.addEventListener(type, function(e) {
    const btn = e.target && e.target.closest ? e.target.closest(".svBlend257SelectBtn") : null;
    if (!btn) return;

    svBlend254SelectFromElement(btn, e);
    return false;
  }, true);
});

document.addEventListener("keydown", function(e) {
  const btn = e.target && e.target.closest ? e.target.closest(".svBlend257SelectBtn") : null;
  if (!btn) return;
  if (e.key !== "Enter" && e.key !== " ") return;

  svBlend254SelectFromElement(btn, e);
  return false;
}, true);



/* Build 2.5.8 Blend Select Button Pointer Fix */
function svBlend258SelectButton(btn, event) {
  if (!btn) return false;

  if (event) {
    event.preventDefault();
    event.stopPropagation();
    if (typeof event.stopImmediatePropagation === "function") event.stopImmediatePropagation();
  }

  const encoded = btn.getAttribute("data-blend-select");
  if (!encoded) return false;

  const name = typeof svBlend257Decode === "function"
    ? svBlend257Decode(encoded)
    : decodeURIComponent(encoded);

  const target = window.svBlendPickerTarget || svBlendPickerTarget || "first";

  if (typeof svSelectBlendFragrance === "function") {
    svSelectBlendFragrance(target, name);
  } else {
    if (target === "second") {
      window.svBlendSecondName = name;
      window.blendSecond = name;
      window.blendB = name;
      window.selectedBlendSecond = name;
    } else {
      window.svBlendFirstName = name;
      window.blendFirst = name;
      window.blendA = name;
      window.selectedBlendFirst = name;
    }

    const old = document.getElementById("svBlendPickerOverlay");
    if (old) old.remove();
  }

  setTimeout(function() {
    try { if (typeof svBlend253UpdateFakeLabels === "function") svBlend253UpdateFakeLabels(); } catch (e) {}
    try { if (typeof svBlendPatchVisibleLabels === "function") svBlendPatchVisibleLabels(); } catch (e) {}
    try { if (typeof svBlend255PatchPreviewButton === "function") svBlend255PatchPreviewButton(); } catch (e) {}
  }, 50);

  return false;
}

/* Override prior selection function so it accepts the Select button directly */
function svBlend254SelectFromElement(el, event) {
  const btn = el && el.classList && el.classList.contains("svBlend257SelectBtn")
    ? el
    : (el && el.closest ? el.closest(".svBlend257SelectBtn") : null);

  if (!btn) return false;
  return svBlend258SelectButton(btn, event);
}

/* Strong direct capture for mobile */
["pointerdown", "pointerup", "touchstart", "touchend", "click"].forEach(type => {
  document.addEventListener(type, function(e) {
    const btn = e.target && e.target.closest ? e.target.closest(".svBlend257SelectBtn") : null;
    if (!btn) return;

    if (type === "pointerdown" || type === "touchstart") {
      e.stopPropagation();
      return;
    }

    svBlend258SelectButton(btn, e);
    return false;
  }, true);
});



/* Build 2.5.9 Blend Picker Card Click Final Fix */
function svBlend259Decode(value) {
  try { return decodeURIComponent(String(value || "")); }
  catch (e) { return String(value || ""); }
}

function svBlend259GetNameFromCard(card) {
  if (!card) return "";

  const encoded =
    card.getAttribute("data-blend-name") ||
    card.getAttribute("data-name") ||
    card.querySelector("[data-blend-name]")?.getAttribute("data-blend-name") ||
    card.querySelector("[data-blend-select]")?.getAttribute("data-blend-select");

  if (encoded) return svBlend259Decode(encoded);

  const nameEl = card.querySelector(".svBlendPickerName");
  if (nameEl && nameEl.textContent) return nameEl.textContent.trim();

  const lines = String(card.textContent || "")
    .split("\n")
    .map(x => x.trim())
    .filter(Boolean);

  return lines[0] || "";
}

function svBlend259SetAndClose(name, event) {
  if (!name) return false;

  if (event) {
    event.preventDefault();
    event.stopPropagation();
    if (typeof event.stopImmediatePropagation === "function") event.stopImmediatePropagation();
  }

  const target = window.svBlendPickerTarget || svBlendPickerTarget || "first";

  if (target === "second") {
    window.svBlendSecondName = name;
    window.blendSecond = name;
    window.blendB = name;
    window.selectedBlendSecond = name;
  } else {
    window.svBlendFirstName = name;
    window.blendFirst = name;
    window.blendA = name;
    window.selectedBlendFirst = name;
  }

  try {
    if (typeof svBlendSetName === "function") svBlendSetName(target, name);
  } catch (e) {}

  const overlay = document.getElementById("svBlendPickerOverlay");
  if (overlay) overlay.remove();

  setTimeout(function() {
    try { if (typeof svBlend253UpdateFakeLabels === "function") svBlend253UpdateFakeLabels(); } catch (e) {}
    try { if (typeof svBlendPatchVisibleLabels === "function") svBlendPatchVisibleLabels(); } catch (e) {}
    try { if (typeof svBlend255SyncState === "function") svBlend255SyncState(); } catch (e) {}
    try { if (typeof svBlend255PatchPreviewButton === "function") svBlend255PatchPreviewButton(); } catch (e) {}
  }, 40);

  return false;
}

/* Final card-click selector. Works even if prior Select button render is missing. */
function svBlend259SelectCardFromEvent(event) {
  const card = event.target && event.target.closest
    ? event.target.closest(".svBlendPickerResult")
    : null;

  if (!card) return;

  const name = svBlend259GetNameFromCard(card);
  if (!name) return;

  return svBlend259SetAndClose(name, event);
}

/* Override prior functions so every path selects from card/name */
function svBlend254SelectFromElement(el, event) {
  const card = el && el.closest ? el.closest(".svBlendPickerResult") : el;
  const name = svBlend259GetNameFromCard(card);
  return svBlend259SetAndClose(name, event);
}

function svBlend258SelectButton(btn, event) {
  const card = btn && btn.closest ? btn.closest(".svBlendPickerResult") : null;
  const name = svBlend259GetNameFromCard(card) || svBlend259Decode(btn?.getAttribute("data-blend-select") || "");
  return svBlend259SetAndClose(name, event);
}

/* Capture all mobile and desktop selection events. */
["pointerup", "touchend", "click"].forEach(type => {
  document.addEventListener(type, function(event) {
    const card = event.target && event.target.closest
      ? event.target.closest(".svBlendPickerResult")
      : null;

    if (!card) return;

    svBlend259SelectCardFromEvent(event);
    return false;
  }, true);
});

document.addEventListener("keydown", function(event) {
  const card = event.target && event.target.closest
    ? event.target.closest(".svBlendPickerResult")
    : null;

  if (!card) return;
  if (event.key !== "Enter" && event.key !== " ") return;

  svBlend259SelectCardFromEvent(event);
  return false;
}, true);



/* Build 2.5.18 Blend Picker Rollback Clean */
let svBlend2518Timer = null;

function svBlend2518Encode(value) {
  return encodeURIComponent(String(value || ""));
}

function svBlend2518Decode(value) {
  try { return decodeURIComponent(String(value || "")); }
  catch (e) { return String(value || ""); }
}

function svBlend2518CurrentName(target) {
  return target === "second"
    ? (window.svBlendSecondName || window.blendSecond || window.blendB || window.selectedBlendSecond || "Afnan 9AM Dive")
    : (window.svBlendFirstName || window.blendFirst || window.blendA || window.selectedBlendFirst || "Afnan 9AM");
}

function svBlend2518Close(event) {
  if (event) {
    event.preventDefault();
    event.stopPropagation();
    if (typeof event.stopImmediatePropagation === "function") event.stopImmediatePropagation();
  }

  const overlay = document.getElementById("svBlendPickerOverlay");
  if (overlay) overlay.remove();

  return false;
}

function svBlend2518Use(btn, event) {
  if (!btn) return false;

  if (event) {
    event.preventDefault();
    event.stopPropagation();
    if (typeof event.stopImmediatePropagation === "function") event.stopImmediatePropagation();
  }

  const encoded = btn.getAttribute("data-blend-use");
  if (!encoded) return false;

  const name = svBlend2518Decode(encoded);
  const target = window.svBlendPickerTarget || svBlendPickerTarget || "first";

  if (target === "second") {
    window.svBlendSecondName = name;
    window.blendSecond = name;
    window.blendB = name;
    window.selectedBlendSecond = name;
  } else {
    window.svBlendFirstName = name;
    window.blendFirst = name;
    window.blendA = name;
    window.selectedBlendFirst = name;
  }

  try {
    if (typeof svBlendSetName === "function") svBlendSetName(target, name);
  } catch (e) {}

  svBlend2518Close();

  setTimeout(function() {
    try { if (typeof svBlend253UpdateFakeLabels === "function") svBlend253UpdateFakeLabels(); } catch (e) {}
    try { if (typeof svBlendPatchVisibleLabels === "function") svBlendPatchVisibleLabels(); } catch (e) {}
    try { if (typeof svBlend255SyncState === "function") svBlend255SyncState(); } catch (e) {}
    try { if (typeof svBlend255PatchPreviewButton === "function") svBlend255PatchPreviewButton(); } catch (e) {}
  }, 40);

  return false;
}

function svRenderBlendPickerResults() {
  const input = document.getElementById("svBlendPickerInput");
  const result = document.getElementById("svBlendPickerResults");
  if (!input || !result) return;

  const q = input.value || "";
  const matches = typeof svBlendSearch === "function" ? svBlendSearch(q) : [];

  if (!q || q.trim().length < 2) {
    result.innerHTML = "<div class='svBlendPickerHint'>Type at least 2 letters.</div>";
    return;
  }

  result.innerHTML =
    "<div class='svBlendPickerMeta'>Showing " + matches.length + " matches from " + perfumes.length + " fragrances.</div>" +
    (matches.length
      ? matches.map(p => {
          const name = p.name || "";
          const encoded = svBlend2518Encode(name);
          const info = (p.brand || "Other") + " · " + (p.gender || "Unisex") + " · Strength " + (p.strength || 7) + "/10";
          return "<div class='svBlendPickerResult'>" +
            "<div class='svBlendPickerName'>" + svBlendEsc(name) + "</div>" +
            "<div class='svBlendPickerInfo'>" + svBlendEsc(info) + "</div>" +
            "<div class='svBlend2518UseBtn' role='button' tabindex='0' data-blend-use='" + encoded + "'>Use this fragrance</div>" +
          "</div>";
        }).join("")
      : "<div class='svBlendPickerHint'>No match found.</div>");
}

function svOpenBlendPicker(target) {
  svBlendPickerTarget = target || "first";
  window.svBlendPickerTarget = svBlendPickerTarget;

  svBlend2518Close();

  const current = svBlend2518CurrentName(svBlendPickerTarget);

  const overlay = document.createElement("div");
  overlay.id = "svBlendPickerOverlay";
  overlay.className = "svBlendPickerOverlay";
  overlay.innerHTML =
    "<div class='svBlendPickerPanel'>" +
      "<div class='svBlendPickerTop'>" +
        "<div class='svBlendPickerTitle'>Choose fragrance</div>" +
        "<div class='svBlendPickerClose' id='svBlend2518CloseBtn'>Close</div>" +
      "</div>" +
      "<div class='svBlend2518Current'>Current: " + svBlendEsc(current) + "</div>" +
      "<input id='svBlendPickerInput' class='svBlendPickerInput' value='' placeholder='Type to search, e.g. Lattafa' autocomplete='off' autocorrect='off' spellcheck='false'>" +
      "<div id='svBlendPickerResults'></div>" +
    "</div>";

  document.body.appendChild(overlay);

  const close = document.getElementById("svBlend2518CloseBtn");
  if (close) {
    close.addEventListener("click", svBlend2518Close, true);
    close.addEventListener("touchend", svBlend2518Close, true);
  }

  const input = document.getElementById("svBlendPickerInput");
  if (input) {
    input.addEventListener("input", function() {
      clearTimeout(svBlend2518Timer);
      svBlend2518Timer = setTimeout(svRenderBlendPickerResults, 140);
    });
    input.addEventListener("keydown", function(e) {
      if (e.key === "Enter") {
        e.preventDefault();
        input.blur();
      }
    });
  }

  svRenderBlendPickerResults();
}

/* Disable old unstable picker helpers from 2.5.10 to 2.5.17 */
function svBlend2510ShouldSelect() { return false; }
function svBlend2511PatchPickerHeader() {}
function svBlend2511PatchInput() {}
function svBlend2511PatchResultsBlur() {}
function svBlend2516KeyboardOpen() { return false; }
function svBlend2516BlurOnly() { return false; }
function svBlend2515Use(btn, event) { return svBlend2518Use(btn, event); }
function svBlend2512SelectButton(btn, event) {
  const use = btn && btn.closest ? btn.closest("[data-blend-use]") : null;
  return use ? svBlend2518Use(use, event) : false;
}
function svBlend259SelectCardFromEvent(event) {
  const use = event && event.target && event.target.closest ? event.target.closest("[data-blend-use]") : null;
  return use ? svBlend2518Use(use, event) : false;
}

/* Clean event routing. Card/name does nothing. Use and Close only. */
["pointerup", "touchend", "click"].forEach(type => {
  document.addEventListener(type, function(event) {
    const overlay = event.target && event.target.closest ? event.target.closest("#svBlendPickerOverlay") : null;
    if (!overlay) return;

    const close = event.target.closest(".svBlendPickerClose");
    if (close) return svBlend2518Close(event);

    const use = event.target.closest("[data-blend-use]");
    if (use) return svBlend2518Use(use, event);

    const card = event.target.closest(".svBlendPickerResult");
    if (card) {
      event.stopPropagation();
      return false;
    }
  }, true);
});



/* Build 2.5.19 Blend Picker Keyboard Viewport Fix */
function svBlend2519Viewport() {
  const vv = window.visualViewport;

  return {
    width: vv ? vv.width : window.innerWidth,
    height: vv ? vv.height : window.innerHeight,
    top: vv ? vv.offsetTop : 0,
    left: vv ? vv.offsetLeft : 0
  };
}

function svBlend2519FitPicker() {
  const overlay = document.getElementById("svBlendPickerOverlay");
  const panel = overlay ? overlay.querySelector(".svBlendPickerPanel") : null;
  if (!overlay || !panel) return;

  const vp = svBlend2519Viewport();
  const safeHeight = Math.max(420, Math.floor(vp.height - 12));
  const panelHeight = Math.max(360, Math.floor(safeHeight - 18));

  overlay.style.position = "fixed";
  overlay.style.top = vp.top + "px";
  overlay.style.left = vp.left + "px";
  overlay.style.width = vp.width + "px";
  overlay.style.height = vp.height + "px";
  overlay.style.bottom = "auto";
  overlay.style.padding = "8px";
  overlay.style.boxSizing = "border-box";
  overlay.style.alignItems = "flex-end";

  panel.style.height = panelHeight + "px";
  panel.style.maxHeight = panelHeight + "px";

  const input = document.getElementById("svBlendPickerInput");
  if (input && document.activeElement === input) {
    setTimeout(function() {
      try { input.scrollIntoView({ block: "nearest", inline: "nearest" }); } catch (e) {}
    }, 60);
  }
}

const svBlend2519OldOpen = typeof svOpenBlendPicker === "function" ? svOpenBlendPicker : null;
svOpenBlendPicker = function(target) {
  if (svBlend2519OldOpen) {
    svBlend2519OldOpen(target);
  }

  setTimeout(svBlend2519FitPicker, 30);
  setTimeout(svBlend2519FitPicker, 250);
  setTimeout(svBlend2519FitPicker, 600);

  const input = document.getElementById("svBlendPickerInput");
  if (input && input.dataset.svViewportFix !== "1") {
    input.dataset.svViewportFix = "1";

    input.addEventListener("focus", function() {
      setTimeout(svBlend2519FitPicker, 80);
      setTimeout(svBlend2519FitPicker, 300);
    });

    input.addEventListener("blur", function() {
      setTimeout(svBlend2519FitPicker, 80);
      setTimeout(svBlend2519FitPicker, 300);
    });

    input.addEventListener("input", function() {
      setTimeout(svBlend2519FitPicker, 40);
    });
  }
};

const svBlend2519OldRenderResults = typeof svRenderBlendPickerResults === "function" ? svRenderBlendPickerResults : null;
svRenderBlendPickerResults = function() {
  if (svBlend2519OldRenderResults) {
    svBlend2519OldRenderResults();
  }
  setTimeout(svBlend2519FitPicker, 30);
};

if (window.visualViewport) {
  visualViewport.addEventListener("resize", function() {
    setTimeout(svBlend2519FitPicker, 20);
    setTimeout(svBlend2519FitPicker, 180);
  });

  visualViewport.addEventListener("scroll", function() {
    setTimeout(svBlend2519FitPicker, 20);
  });
}

window.addEventListener("resize", function() {
  setTimeout(svBlend2519FitPicker, 20);
  setTimeout(svBlend2519FitPicker, 180);
});

document.addEventListener("click", function() {
  if (document.getElementById("svBlendPickerOverlay")) {
    setTimeout(svBlend2519FitPicker, 50);
  }
}, true);



/* Build 2.5.20 Blend Picker Prompt Search Stable */
let svBlend2520Query = "";

function svBlend2520Encode(value) {
  return encodeURIComponent(String(value || ""));
}

function svBlend2520Decode(value) {
  try { return decodeURIComponent(String(value || "")); }
  catch (e) { return String(value || ""); }
}

function svBlend2520CurrentName(target) {
  return target === "second"
    ? (window.svBlendSecondName || window.blendSecond || window.blendB || window.selectedBlendSecond || "Afnan 9AM Dive")
    : (window.svBlendFirstName || window.blendFirst || window.blendA || window.selectedBlendFirst || "Afnan 9AM");
}

function svBlend2520Close(event) {
  if (event) {
    event.preventDefault();
    event.stopPropagation();
    if (typeof event.stopImmediatePropagation === "function") event.stopImmediatePropagation();
  }

  const overlay = document.getElementById("svBlendPickerOverlay");
  if (overlay) overlay.remove();

  return false;
}

function svBlend2520Use(btn, event) {
  if (!btn) return false;

  if (event) {
    event.preventDefault();
    event.stopPropagation();
    if (typeof event.stopImmediatePropagation === "function") event.stopImmediatePropagation();
  }

  const encoded = btn.getAttribute("data-blend-use");
  if (!encoded) return false;

  const name = svBlend2520Decode(encoded);
  const target = window.svBlendPickerTarget || svBlendPickerTarget || "first";

  if (target === "second") {
    window.svBlendSecondName = name;
    window.blendSecond = name;
    window.blendB = name;
    window.selectedBlendSecond = name;
  } else {
    window.svBlendFirstName = name;
    window.blendFirst = name;
    window.blendA = name;
    window.selectedBlendFirst = name;
  }

  try {
    if (typeof svBlendSetName === "function") svBlendSetName(target, name);
  } catch (e) {}

  svBlend2520Close();

  setTimeout(function() {
    try { if (typeof svBlend253UpdateFakeLabels === "function") svBlend253UpdateFakeLabels(); } catch (e) {}
    try { if (typeof svBlendPatchVisibleLabels === "function") svBlendPatchVisibleLabels(); } catch (e) {}
    try { if (typeof svBlend255SyncState === "function") svBlend255SyncState(); } catch (e) {}
    try { if (typeof svBlend255PatchPreviewButton === "function") svBlend255PatchPreviewButton(); } catch (e) {}
  }, 40);

  return false;
}

function svBlend2520Search() {
  const next = prompt("Search fragrance", svBlend2520Query || "");
  if (next === null) return;

  svBlend2520Query = String(next || "").trim();
  svRenderBlendPickerResults();
}

function svRenderBlendPickerResults() {
  const result = document.getElementById("svBlendPickerResults");
  const queryEl = document.getElementById("svBlend2520Query");
  if (!result) return;

  const q = svBlend2520Query || "";
  const matches = typeof svBlendSearch === "function" ? svBlendSearch(q) : [];

  if (queryEl) {
    queryEl.textContent = q ? ("Search: " + q) : "No search yet.";
  }

  if (!q || q.trim().length < 2) {
    result.innerHTML = "<div class='svBlendPickerHint'>Tap Search fragrance and type at least 2 letters.</div>";
    return;
  }

  result.innerHTML =
    "<div class='svBlendPickerMeta'>Showing " + matches.length + " matches from " + perfumes.length + " fragrances.</div>" +
    (matches.length
      ? matches.map(p => {
          const name = p.name || "";
          const encoded = svBlend2520Encode(name);
          const info = (p.brand || "Other") + " · " + (p.gender || "Unisex") + " · Strength " + (p.strength || 7) + "/10";
          return "<div class='svBlendPickerResult'>" +
            "<div class='svBlendPickerName'>" + svBlendEsc(name) + "</div>" +
            "<div class='svBlendPickerInfo'>" + svBlendEsc(info) + "</div>" +
            "<div class='svBlend2520UseBtn' role='button' tabindex='0' data-blend-use='" + encoded + "'>Use this fragrance</div>" +
          "</div>";
        }).join("")
      : "<div class='svBlendPickerHint'>No match found. Tap Search fragrance and try a shorter search.</div>");
}

function svOpenBlendPicker(target) {
  svBlendPickerTarget = target || "first";
  window.svBlendPickerTarget = svBlendPickerTarget;
  svBlend2520Query = "";

  svBlend2520Close();

  const current = svBlend2520CurrentName(svBlendPickerTarget);

  const overlay = document.createElement("div");
  overlay.id = "svBlendPickerOverlay";
  overlay.className = "svBlendPickerOverlay";
  overlay.innerHTML =
    "<div class='svBlendPickerPanel'>" +
      "<div class='svBlendPickerTop'>" +
        "<div class='svBlendPickerTitle'>Choose fragrance</div>" +
        "<div class='svBlendPickerClose' id='svBlend2520CloseBtn'>Close</div>" +
      "</div>" +
      "<div class='svBlend2520Current'>Current: " + svBlendEsc(current) + "</div>" +
      "<div class='svBlend2520SearchBtn' id='svBlend2520SearchBtn'>Search fragrance</div>" +
      "<div class='svBlend2520Query' id='svBlend2520Query'>No search yet.</div>" +
      "<div id='svBlendPickerResults'></div>" +
    "</div>";

  document.body.appendChild(overlay);

  const close = document.getElementById("svBlend2520CloseBtn");
  const search = document.getElementById("svBlend2520SearchBtn");

  if (close) {
    close.addEventListener("click", svBlend2520Close, true);
    close.addEventListener("touchend", svBlend2520Close, true);
  }

  if (search) {
    search.addEventListener("click", function(e) {
      e.preventDefault();
      e.stopPropagation();
      svBlend2520Search();
    }, true);

    search.addEventListener("touchend", function(e) {
      e.preventDefault();
      e.stopPropagation();
      svBlend2520Search();
    }, true);
  }

  svRenderBlendPickerResults();
}

/* Disable all old picker keyboard/input hacks */
function svBlend2510ShouldSelect() { return false; }
function svBlend2511PatchPickerHeader() {}
function svBlend2511PatchInput() {}
function svBlend2511PatchResultsBlur() {}
function svBlend2516KeyboardOpen() { return false; }
function svBlend2516BlurOnly() { return false; }
function svBlend2519FitPicker() {}
function svBlend2515Use(btn, event) { return svBlend2520Use(btn, event); }
function svBlend2518Use(btn, event) { return svBlend2520Use(btn, event); }
function svBlend2517Use(btn, event) { return svBlend2520Use(btn, event); }
function svBlend2512SelectButton(btn, event) {
  const use = btn && btn.closest ? btn.closest("[data-blend-use]") : null;
  return use ? svBlend2520Use(use, event) : false;
}
function svBlend259SelectCardFromEvent(event) {
  const use = event && event.target && event.target.closest ? event.target.closest("[data-blend-use]") : null;
  return use ? svBlend2520Use(use, event) : false;
}

/* Clean event routing. Only Search, Use and Close do anything. */
["pointerup", "touchend", "click"].forEach(type => {
  document.addEventListener(type, function(event) {
    const overlay = event.target && event.target.closest ? event.target.closest("#svBlendPickerOverlay") : null;
    if (!overlay) return;

    const close = event.target.closest(".svBlendPickerClose");
    if (close) return svBlend2520Close(event);

    const search = event.target.closest("#svBlend2520SearchBtn");
    if (search) {
      event.preventDefault();
      event.stopPropagation();
      return false;
    }

    const use = event.target.closest("[data-blend-use]");
    if (use) return svBlend2520Use(use, event);

    const card = event.target.closest(".svBlendPickerResult");
    if (card) {
      event.stopPropagation();
      return false;
    }
  }, true);
});



/* Build 2.5.21 Blend Search Button Fix */
let svBlend2521LastSearchAt = 0;

function svBlend2521OpenSearch(event) {
  if (event) {
    event.preventDefault();
    event.stopPropagation();
    if (typeof event.stopImmediatePropagation === "function") event.stopImmediatePropagation();
  }

  const now = Date.now();
  if (now - svBlend2521LastSearchAt < 650) return false;
  svBlend2521LastSearchAt = now;

  if (typeof svBlend2520Search === "function") {
    svBlend2520Search();
  }

  return false;
}

/* Override open picker so Search button is wired after render */
const svBlend2521OldOpen = typeof svOpenBlendPicker === "function" ? svOpenBlendPicker : null;
svOpenBlendPicker = function(target) {
  if (svBlend2521OldOpen) {
    svBlend2521OldOpen(target);
  }

  setTimeout(function() {
    const search = document.getElementById("svBlend2520SearchBtn");
    if (search) {
      search.onclick = svBlend2521OpenSearch;
      search.ontouchend = svBlend2521OpenSearch;
      search.onpointerup = svBlend2521OpenSearch;
    }

    const close = document.getElementById("svBlend2520CloseBtn");
    if (close && typeof svBlend2520Close === "function") {
      close.onclick = svBlend2520Close;
      close.ontouchend = svBlend2520Close;
    }
  }, 30);
};

/* Replace the broken global route from 2.5.20: search must call search, not just block. */
["pointerup", "touchend", "click"].forEach(type => {
  document.addEventListener(type, function(event) {
    const overlay = event.target && event.target.closest ? event.target.closest("#svBlendPickerOverlay") : null;
    if (!overlay) return;

    const close = event.target.closest(".svBlendPickerClose");
    if (close && typeof svBlend2520Close === "function") return svBlend2520Close(event);

    const search = event.target.closest("#svBlend2520SearchBtn");
    if (search) return svBlend2521OpenSearch(event);

    const use = event.target.closest("[data-blend-use]");
    if (use && typeof svBlend2520Use === "function") return svBlend2520Use(use, event);

    const card = event.target.closest(".svBlendPickerResult");
    if (card) {
      event.stopPropagation();
      return false;
    }
  }, true);
});



/* Build 2.5.22 Blend Picker Isolated Rebuild */
let svIsoBlendTarget = "first";
let svIsoBlendTimer = null;
let svIsoBlendIndex = null;

function svIsoBlendNorm(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\b9\s+pm\b/g, "9pm")
    .replace(/\b9\s+am\b/g, "9am")
    .replace(/\s+/g, " ")
    .trim();
}

function svIsoBlendEsc(value) {
  if (typeof svEscapeHtml === "function") return svEscapeHtml(value);
  return String(value || "").replace(/[&<>"']/g, m => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[m]));
}

function svIsoBlendEncode(value) {
  return encodeURIComponent(String(value || ""));
}

function svIsoBlendDecode(value) {
  try { return decodeURIComponent(String(value || "")); }
  catch (e) { return String(value || ""); }
}

function svIsoBlendBuildIndex() {
  if (svIsoBlendIndex) return svIsoBlendIndex;

  const seen = new Set();
  const rows = [];

  for (const p of perfumes) {
    const key = svIsoBlendNorm((p.brand || "") + " " + (p.name || ""));
    if (!key || seen.has(key)) continue;
    seen.add(key);

    rows.push({
      perfume: p,
      search: svIsoBlendNorm((p.brand || "") + " " + (p.name || "") + " " + (p.shortName || "")),
      name: String(p.name || "")
    });
  }

  svIsoBlendIndex = rows;
  return rows;
}

function svIsoBlendSearch(query) {
  const q = svIsoBlendNorm(query);
  if (!q || q.length < 2) return [];

  const found = [];

  for (const row of svIsoBlendBuildIndex()) {
    if (row.search.includes(q)) {
      found.push(row);
      if (found.length >= 80) break;
    }
  }

  found.sort((a, b) => {
    const as = a.search.startsWith(q) ? 1 : 0;
    const bs = b.search.startsWith(q) ? 1 : 0;
    if (as !== bs) return bs - as;
    return a.name.localeCompare(b.name);
  });

  return found.slice(0, 35).map(row => row.perfume);
}

function svIsoBlendCurrentName(target) {
  const fake = document.getElementById(target === "second" ? "svBlendFake_second" : "svBlendFake_first");
  if (fake && fake.textContent && !/^choose/i.test(fake.textContent.trim())) {
    return fake.textContent.replace(/⌄/g, "").trim();
  }

  return target === "second"
    ? (window.svBlendSecondName || window.blendSecond || window.blendB || window.selectedBlendSecond || "Afnan 9AM Dive")
    : (window.svBlendFirstName || window.blendFirst || window.blendA || window.selectedBlendFirst || "Afnan 9AM");
}

function svIsoBlendClose(event) {
  if (event) {
    event.preventDefault();
    event.stopPropagation();
    if (typeof event.stopImmediatePropagation === "function") event.stopImmediatePropagation();
  }

  const overlay = document.getElementById("svIsoBlendOverlay");
  if (overlay) overlay.remove();

  return false;
}

function svIsoBlendSetName(target, name) {
  if (target === "second") {
    window.svBlendSecondName = name;
    window.blendSecond = name;
    window.blendB = name;
    window.selectedBlendSecond = name;
  } else {
    window.svBlendFirstName = name;
    window.blendFirst = name;
    window.blendA = name;
    window.selectedBlendFirst = name;
  }

  const fake = document.getElementById(target === "second" ? "svBlendFake_second" : "svBlendFake_first");
  if (fake) fake.textContent = name;

  try {
    if (typeof svBlendSetName === "function" && svBlendSetName !== svIsoBlendSetName) {
      svBlendSetName(target, name);
    }
  } catch (e) {}

  const fakeAgain = document.getElementById(target === "second" ? "svBlendFake_second" : "svBlendFake_first");
  if (fakeAgain) fakeAgain.textContent = name;

  try { if (typeof svBlend253UpdateFakeLabels === "function") svBlend253UpdateFakeLabels(); } catch (e) {}
  try { if (typeof svBlendPatchVisibleLabels === "function") svBlendPatchVisibleLabels(); } catch (e) {}
  try { if (typeof svBlend255SyncState === "function") svBlend255SyncState(); } catch (e) {}
  try { if (typeof svBlend255PatchPreviewButton === "function") svBlend255PatchPreviewButton(); } catch (e) {}
}

function svIsoBlendUse(btn, event) {
  if (!btn) return false;

  if (event) {
    event.preventDefault();
    event.stopPropagation();
    if (typeof event.stopImmediatePropagation === "function") event.stopImmediatePropagation();
  }

  const encoded = btn.getAttribute("data-iso-blend-use");
  if (!encoded) return false;

  const name = svIsoBlendDecode(encoded);
  svIsoBlendSetName(svIsoBlendTarget, name);
  svIsoBlendClose();

  return false;
}

function svIsoBlendRenderResults() {
  const input = document.getElementById("svIsoBlendSearch");
  const results = document.getElementById("svIsoBlendResults");
  if (!input || !results) return;

  const q = input.value || "";
  const matches = svIsoBlendSearch(q);

  if (!q || q.trim().length < 2) {
    results.innerHTML = "<div class='svIsoBlendHint'>Type at least 2 letters.</div>";
    return;
  }

  results.innerHTML =
    "<div class='svIsoBlendMeta'>Showing " + matches.length + " matches from " + perfumes.length + " fragrances.</div>" +
    (matches.length
      ? matches.map(p => {
          const name = p.name || "";
          const encoded = svIsoBlendEncode(name);
          const info = (p.brand || "Other") + " · " + (p.gender || "Unisex") + " · Strength " + (p.strength || 7) + "/10";

          return "<div class='svIsoBlendCard'>" +
            "<div class='svIsoBlendName'>" + svIsoBlendEsc(name) + "</div>" +
            "<div class='svIsoBlendInfo'>" + svIsoBlendEsc(info) + "</div>" +
            "<div class='svIsoBlendUse' role='button' tabindex='0' data-iso-blend-use='" + encoded + "'>Use this fragrance</div>" +
          "</div>";
        }).join("")
      : "<div class='svIsoBlendHint'>No match found. Try shorter search.</div>");
}

function svIsoOpenBlendPicker(target) {
  svIsoBlendTarget = target || "first";
  svIsoBlendClose();

  const current = svIsoBlendCurrentName(svIsoBlendTarget);

  const overlay = document.createElement("div");
  overlay.id = "svIsoBlendOverlay";
  overlay.innerHTML =
    "<div class='svIsoBlendSheet'>" +
      "<div class='svIsoBlendTop'>" +
        "<div class='svIsoBlendTitle'>Choose fragrance</div>" +
        "<div class='svIsoBlendClose' id='svIsoBlendClose'>Close</div>" +
      "</div>" +
      "<div class='svIsoBlendCurrent'>Current: " + svIsoBlendEsc(current) + "</div>" +
      "<input id='svIsoBlendSearch' class='svIsoBlendSearch' value='' placeholder='Search brand or fragrance' autocomplete='off' autocorrect='off' spellcheck='false'>" +
      "<div id='svIsoBlendResults' class='svIsoBlendResults'></div>" +
    "</div>";

  document.body.appendChild(overlay);

  const close = document.getElementById("svIsoBlendClose");
  const input = document.getElementById("svIsoBlendSearch");
  const results = document.getElementById("svIsoBlendResults");

  if (close) {
    close.addEventListener("click", svIsoBlendClose, true);
    close.addEventListener("touchend", svIsoBlendClose, true);
  }

  if (input) {
    input.addEventListener("input", function() {
      clearTimeout(svIsoBlendTimer);
      svIsoBlendTimer = setTimeout(svIsoBlendRenderResults, 120);
    });

    input.addEventListener("keydown", function(e) {
      if (e.key === "Enter") input.blur();
    });

    setTimeout(function() {
      try { input.focus(); } catch (e) {}
    }, 120);
  }

  if (results) {
    ["click", "touchend", "pointerup"].forEach(type => {
      results.addEventListener(type, function(event) {
        const use = event.target && event.target.closest ? event.target.closest("[data-iso-blend-use]") : null;
        if (use) return svIsoBlendUse(use, event);

        const card = event.target && event.target.closest ? event.target.closest(".svIsoBlendCard") : null;
        if (card) {
          event.stopPropagation();
          return false;
        }
      }, true);
    });
  }

  svIsoBlendRenderResults();
}

/* Hard override old picker entry point. Existing UI can keep calling svOpenBlendPicker. */
svOpenBlendPicker = function(target) {
  return svIsoOpenBlendPicker(target);
};

/* Patch Blend Preview fields/buttons to use isolated picker */
function svIsoPatchBlendPickers() {
  const blend = document.getElementById("blend");
  if (!blend) return;

  const fakeFirst = document.getElementById("svBlendFake_first");
  const fakeSecond = document.getElementById("svBlendFake_second");

  if (fakeFirst) {
    fakeFirst.onclick = function(e) {
      e.preventDefault();
      e.stopPropagation();
      svIsoOpenBlendPicker("first");
      return false;
    };
  }

  if (fakeSecond) {
    fakeSecond.onclick = function(e) {
      e.preventDefault();
      e.stopPropagation();
      svIsoOpenBlendPicker("second");
      return false;
    };
  }

  const changeEls = Array.from(blend.querySelectorAll("button, .btn, div"))
    .filter(el => String(el.textContent || "").trim() === "Change");

  if (changeEls[0]) {
    changeEls[0].onclick = function(e) {
      e.preventDefault();
      e.stopPropagation();
      svIsoOpenBlendPicker("first");
      return false;
    };
  }

  if (changeEls[1]) {
    changeEls[1].onclick = function(e) {
      e.preventDefault();
      e.stopPropagation();
      svIsoOpenBlendPicker("second");
      return false;
    };
  }
}

setTimeout(svIsoPatchBlendPickers, 400);
document.addEventListener("click", function() {
  setTimeout(svIsoPatchBlendPickers, 80);
}, true);

/* Isolated overlay event routing. Old handlers do not target this ID/classes. */
["click", "touchend", "pointerup"].forEach(type => {
  document.addEventListener(type, function(event) {
    const overlay = event.target && event.target.closest ? event.target.closest("#svIsoBlendOverlay") : null;
    if (!overlay) return;

    const close = event.target.closest(".svIsoBlendClose");
    if (close) return svIsoBlendClose(event);

    const use = event.target.closest("[data-iso-blend-use]");
    if (use) return svIsoBlendUse(use, event);
  }, true);
});



/* Build 2.5.23 Isolated Picker Scroll Guard */
let svIso2523Touch = {
  down: false,
  startX: 0,
  startY: 0,
  moved: false,
  button: null,
  lastMoveAt: 0,
  lastUseAt: 0
};

function svIso2523Point(event) {
  const t = event.touches && event.touches[0]
    ? event.touches[0]
    : (event.changedTouches && event.changedTouches[0] ? event.changedTouches[0] : event);

  return {
    x: Number(t.clientX || 0),
    y: Number(t.clientY || 0)
  };
}

function svIso2523Reset() {
  svIso2523Touch.down = false;
  svIso2523Touch.startX = 0;
  svIso2523Touch.startY = 0;
  svIso2523Touch.moved = false;
  svIso2523Touch.button = null;
}

function svIso2523Start(event) {
  const btn = event.target && event.target.closest
    ? event.target.closest("[data-iso-blend-use]")
    : null;

  const p = svIso2523Point(event);

  svIso2523Touch.down = true;
  svIso2523Touch.startX = p.x;
  svIso2523Touch.startY = p.y;
  svIso2523Touch.moved = false;
  svIso2523Touch.button = btn || null;
}

function svIso2523Move(event) {
  if (!svIso2523Touch.down) return;

  const p = svIso2523Point(event);
  const dx = Math.abs(p.x - svIso2523Touch.startX);
  const dy = Math.abs(p.y - svIso2523Touch.startY);

  if (dx > 6 || dy > 6) {
    svIso2523Touch.moved = true;
    svIso2523Touch.lastMoveAt = Date.now();
  }
}

function svIso2523CanUse(btn, event) {
  if (!btn) return false;

  const now = Date.now();

  if (now - svIso2523Touch.lastMoveAt < 260) return false;
  if (now - svIso2523Touch.lastUseAt < 450) return false;

  if (event && (event.type === "touchend" || event.type === "pointerup" || event.type === "click")) {
    if (svIso2523Touch.moved) return false;
    if (svIso2523Touch.button && svIso2523Touch.button !== btn) return false;
  }

  return true;
}

const svIso2523OldUse = typeof svIsoBlendUse === "function" ? svIsoBlendUse : null;
svIsoBlendUse = function(btn, event) {
  if (!svIso2523CanUse(btn, event)) {
    if (event) {
      event.stopPropagation();
      if (event.type === "click") event.preventDefault();
    }
    svIso2523Reset();
    return false;
  }

  svIso2523Touch.lastUseAt = Date.now();
  svIso2523Reset();

  if (svIso2523OldUse) return svIso2523OldUse(btn, event);
  return false;
};

/* Replace isolated event routing with scroll-safe routing */
["pointerdown", "touchstart", "mousedown"].forEach(type => {
  document.addEventListener(type, function(event) {
    const overlay = event.target && event.target.closest ? event.target.closest("#svIsoBlendOverlay") : null;
    if (!overlay) return;
    svIso2523Start(event);
  }, true);
});

["pointermove", "touchmove", "mousemove"].forEach(type => {
  document.addEventListener(type, function(event) {
    const overlay = event.target && event.target.closest ? event.target.closest("#svIsoBlendOverlay") : null;
    if (!overlay) return;
    svIso2523Move(event);
  }, true);
});

["pointercancel", "touchcancel"].forEach(type => {
  document.addEventListener(type, function(event) {
    const overlay = event.target && event.target.closest ? event.target.closest("#svIsoBlendOverlay") : null;
    if (!overlay) return;
    svIso2523Reset();
  }, true);
});

/* Strong capture. Scroll never selects. Only clean tap on Use button selects. */
["pointerup", "touchend", "click"].forEach(type => {
  document.addEventListener(type, function(event) {
    const overlay = event.target && event.target.closest ? event.target.closest("#svIsoBlendOverlay") : null;
    if (!overlay) return;

    const close = event.target.closest(".svIsoBlendClose");
    if (close) return svIsoBlendClose(event);

    const use = event.target.closest("[data-iso-blend-use]");
    if (use) {
      return svIsoBlendUse(use, event);
    }

    const card = event.target.closest(".svIsoBlendCard");
    if (card) {
      event.stopPropagation();
      if (type === "click") event.preventDefault();
      svIso2523Reset();
      return false;
    }
  }, true);
});

/* Keyboard still works on focused Use button */
document.addEventListener("keydown", function(event) {
  const overlay = event.target && event.target.closest ? event.target.closest("#svIsoBlendOverlay") : null;
  if (!overlay) return;

  const use = event.target.closest("[data-iso-blend-use]");
  if (!use) return;
  if (event.key !== "Enter" && event.key !== " ") return;

  svIso2523Touch.button = use;
  svIso2523Touch.moved = false;
  return svIsoBlendUse(use, event);
}, true);



/* Build 2.5.24 Live Search Picker Fix */
let svLiveBlendTarget = "first";
let svLiveBlendTimer = null;
let svLiveBlendIndex = null;
let svLiveBlendTouch = {
  down: false,
  startX: 0,
  startY: 0,
  moved: false,
  button: null
};

function svLiveBlendNorm(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\b9\s+pm\b/g, "9pm")
    .replace(/\b9\s+am\b/g, "9am")
    .replace(/\s+/g, " ")
    .trim();
}

function svLiveBlendEsc(value) {
  if (typeof svEscapeHtml === "function") return svEscapeHtml(value);
  return String(value || "").replace(/[&<>"']/g, m => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[m]));
}

function svLiveBlendEncode(value) {
  return encodeURIComponent(String(value || ""));
}

function svLiveBlendDecode(value) {
  try { return decodeURIComponent(String(value || "")); }
  catch (e) { return String(value || ""); }
}

function svLiveBlendBuildIndex() {
  if (svLiveBlendIndex) return svLiveBlendIndex;

  const seen = new Set();
  const rows = [];

  for (const p of perfumes) {
    const key = svLiveBlendNorm((p.brand || "") + " " + (p.name || ""));
    if (!key || seen.has(key)) continue;
    seen.add(key);

    rows.push({
      perfume: p,
      name: String(p.name || ""),
      search: svLiveBlendNorm((p.brand || "") + " " + (p.name || "") + " " + (p.shortName || ""))
    });
  }

  svLiveBlendIndex = rows;
  return rows;
}

function svLiveBlendSearch(query) {
  const q = svLiveBlendNorm(query);
  if (!q || q.length < 2) return [];

  const found = [];
  for (const row of svLiveBlendBuildIndex()) {
    if (row.search.includes(q)) {
      found.push(row);
      if (found.length >= 100) break;
    }
  }

  found.sort((a, b) => {
    const as = a.search.startsWith(q) ? 1 : 0;
    const bs = b.search.startsWith(q) ? 1 : 0;
    if (as !== bs) return bs - as;
    return a.name.localeCompare(b.name);
  });

  return found.slice(0, 40).map(row => row.perfume);
}

function svLiveBlendCurrentName(target) {
  const fake = document.getElementById(target === "second" ? "svBlendFake_second" : "svBlendFake_first");
  if (fake && fake.textContent && !/^choose/i.test(fake.textContent.trim())) {
    return fake.textContent.replace(/⌄/g, "").trim();
  }

  return target === "second"
    ? (window.svBlendSecondName || window.blendSecond || window.blendB || window.selectedBlendSecond || "Afnan 9AM Dive")
    : (window.svBlendFirstName || window.blendFirst || window.blendA || window.selectedBlendFirst || "Afnan 9AM");
}

function svLiveBlendFit() {
  const overlay = document.getElementById("svLiveBlendOverlay");
  if (!overlay) return;

  const vv = window.visualViewport;
  if (!vv) return;

  overlay.style.top = vv.offsetTop + "px";
  overlay.style.left = vv.offsetLeft + "px";
  overlay.style.width = vv.width + "px";
  overlay.style.height = vv.height + "px";
}

function svLiveBlendClose(event) {
  if (event) {
    event.preventDefault();
    event.stopPropagation();
    if (typeof event.stopImmediatePropagation === "function") event.stopImmediatePropagation();
  }

  const overlay = document.getElementById("svLiveBlendOverlay");
  if (overlay) overlay.remove();

  return false;
}

function svLiveBlendSetName(target, name) {
  if (target === "second") {
    window.svBlendSecondName = name;
    window.blendSecond = name;
    window.blendB = name;
    window.selectedBlendSecond = name;
  } else {
    window.svBlendFirstName = name;
    window.blendFirst = name;
    window.blendA = name;
    window.selectedBlendFirst = name;
  }

  const fake = document.getElementById(target === "second" ? "svBlendFake_second" : "svBlendFake_first");
  if (fake) fake.textContent = name;

  try {
    if (typeof svBlendSetName === "function" && svBlendSetName !== svLiveBlendSetName) svBlendSetName(target, name);
  } catch (e) {}

  const fakeAgain = document.getElementById(target === "second" ? "svBlendFake_second" : "svBlendFake_first");
  if (fakeAgain) fakeAgain.textContent = name;

  try { if (typeof svBlend253UpdateFakeLabels === "function") svBlend253UpdateFakeLabels(); } catch (e) {}
  try { if (typeof svBlendPatchVisibleLabels === "function") svBlendPatchVisibleLabels(); } catch (e) {}
  try { if (typeof svBlend255SyncState === "function") svBlend255SyncState(); } catch (e) {}
  try { if (typeof svBlend255PatchPreviewButton === "function") svBlend255PatchPreviewButton(); } catch (e) {}
}

function svLiveBlendRender() {
  const input = document.getElementById("svLiveBlendInput");
  const results = document.getElementById("svLiveBlendResults");
  const meta = document.getElementById("svLiveBlendMeta");
  if (!input || !results || !meta) return;

  const q = input.value || "";
  const matches = svLiveBlendSearch(q);

  if (!q || q.trim().length < 2) {
    meta.textContent = "";
    results.innerHTML = "<div class='svLiveBlendHint'>Type at least 2 letters. The list updates while you type.</div>";
    return;
  }

  meta.textContent = "Showing " + matches.length + " matches from " + perfumes.length + " fragrances.";

  results.innerHTML = matches.length
    ? matches.map(p => {
        const name = p.name || "";
        const encoded = svLiveBlendEncode(name);
        const info = (p.brand || "Other") + " · " + (p.gender || "Unisex") + " · Strength " + (p.strength || 7) + "/10";
        return "<div class='svLiveBlendCard'>" +
          "<div class='svLiveBlendName'>" + svLiveBlendEsc(name) + "</div>" +
          "<div class='svLiveBlendInfo'>" + svLiveBlendEsc(info) + "</div>" +
          "<div class='svLiveBlendUse' role='button' tabindex='0' data-live-blend-use='" + encoded + "'>Use this fragrance</div>" +
        "</div>";
      }).join("")
    : "<div class='svLiveBlendHint'>No match found. Try a shorter search.</div>";
}

function svLiveBlendUse(btn, event) {
  if (!btn) return false;

  if (event) {
    event.preventDefault();
    event.stopPropagation();
    if (typeof event.stopImmediatePropagation === "function") event.stopImmediatePropagation();
  }

  const encoded = btn.getAttribute("data-live-blend-use");
  if (!encoded) return false;

  const name = svLiveBlendDecode(encoded);
  svLiveBlendSetName(svLiveBlendTarget, name);
  svLiveBlendClose();

  return false;
}

function svLiveBlendPoint(event) {
  const t = event.touches && event.touches[0]
    ? event.touches[0]
    : (event.changedTouches && event.changedTouches[0] ? event.changedTouches[0] : event);
  return { x: Number(t.clientX || 0), y: Number(t.clientY || 0) };
}

function svLiveBlendStart(event) {
  const btn = event.target && event.target.closest ? event.target.closest("[data-live-blend-use]") : null;
  const p = svLiveBlendPoint(event);
  svLiveBlendTouch.down = true;
  svLiveBlendTouch.startX = p.x;
  svLiveBlendTouch.startY = p.y;
  svLiveBlendTouch.moved = false;
  svLiveBlendTouch.button = btn || null;
}

function svLiveBlendMove(event) {
  if (!svLiveBlendTouch.down) return;
  const p = svLiveBlendPoint(event);
  const dx = Math.abs(p.x - svLiveBlendTouch.startX);
  const dy = Math.abs(p.y - svLiveBlendTouch.startY);
  if (dx > 6 || dy > 6) svLiveBlendTouch.moved = true;
}

function svLiveBlendSafeUse(btn, event) {
  if (!btn) return false;
  if (svLiveBlendTouch.moved) return false;
  if (svLiveBlendTouch.button && svLiveBlendTouch.button !== btn) return false;
  svLiveBlendTouch.down = false;
  svLiveBlendTouch.moved = false;
  svLiveBlendTouch.button = null;
  return svLiveBlendUse(btn, event);
}

function svLiveOpenBlendPicker(target) {
  svLiveBlendTarget = target || "first";
  svLiveBlendClose();

  const current = svLiveBlendCurrentName(svLiveBlendTarget);

  const overlay = document.createElement("div");
  overlay.id = "svLiveBlendOverlay";
  overlay.innerHTML =
    "<div class='svLiveBlendPanel'>" +
      "<div class='svLiveBlendTop'>" +
        "<div class='svLiveBlendTitle'>Choose fragrance</div>" +
        "<div class='svLiveBlendClose' id='svLiveBlendClose'>Close</div>" +
      "</div>" +
      "<div class='svLiveBlendCurrent'>Current: " + svLiveBlendEsc(current) + "</div>" +
      "<input id='svLiveBlendInput' class='svLiveBlendInput' value='' placeholder='Search brand or fragrance' autocomplete='off' autocorrect='off' spellcheck='false'>" +
      "<div class='svLiveBlendMeta' id='svLiveBlendMeta'></div>" +
      "<div id='svLiveBlendResults' class='svLiveBlendResults'></div>" +
    "</div>";

  document.body.appendChild(overlay);
  svLiveBlendFit();

  const close = document.getElementById("svLiveBlendClose");
  const input = document.getElementById("svLiveBlendInput");
  const results = document.getElementById("svLiveBlendResults");

  if (close) {
    close.addEventListener("click", svLiveBlendClose, true);
    close.addEventListener("touchend", svLiveBlendClose, true);
  }

  if (input) {
    input.addEventListener("input", function() {
      clearTimeout(svLiveBlendTimer);
      svLiveBlendTimer = setTimeout(svLiveBlendRender, 100);
    });

    input.addEventListener("focus", function() {
      setTimeout(svLiveBlendFit, 80);
      setTimeout(svLiveBlendFit, 300);
    });

    input.addEventListener("blur", function() {
      setTimeout(svLiveBlendFit, 80);
    });

    input.addEventListener("keydown", function(e) {
      if (e.key === "Enter") input.blur();
    });

    setTimeout(function() {
      try { input.focus(); } catch (e) {}
    }, 140);
  }

  if (results) {
    ["pointerdown", "touchstart", "mousedown"].forEach(type => {
      results.addEventListener(type, svLiveBlendStart, true);
    });

    ["pointermove", "touchmove", "mousemove"].forEach(type => {
      results.addEventListener(type, svLiveBlendMove, true);
    });

    ["pointerup", "touchend", "click"].forEach(type => {
      results.addEventListener(type, function(event) {
        const use = event.target && event.target.closest ? event.target.closest("[data-live-blend-use]") : null;
        if (use) return svLiveBlendSafeUse(use, event);

        const card = event.target && event.target.closest ? event.target.closest(".svLiveBlendCard") : null;
        if (card) {
          event.stopPropagation();
          return false;
        }
      }, true);
    });
  }

  svLiveBlendRender();
}

/* Override old picker entry points with the live search picker */
svOpenBlendPicker = function(target) {
  return svLiveOpenBlendPicker(target);
};

function svLivePatchBlendPickers() {
  const blend = document.getElementById("blend");
  if (!blend) return;

  const fakeFirst = document.getElementById("svBlendFake_first");
  const fakeSecond = document.getElementById("svBlendFake_second");

  if (fakeFirst) {
    fakeFirst.onclick = function(e) {
      e.preventDefault();
      e.stopPropagation();
      svLiveOpenBlendPicker("first");
      return false;
    };
  }

  if (fakeSecond) {
    fakeSecond.onclick = function(e) {
      e.preventDefault();
      e.stopPropagation();
      svLiveOpenBlendPicker("second");
      return false;
    };
  }

  const changeEls = Array.from(blend.querySelectorAll("button, .btn, div"))
    .filter(el => String(el.textContent || "").trim() === "Change");

  if (changeEls[0]) {
    changeEls[0].onclick = function(e) {
      e.preventDefault();
      e.stopPropagation();
      svLiveOpenBlendPicker("first");
      return false;
    };
  }

  if (changeEls[1]) {
    changeEls[1].onclick = function(e) {
      e.preventDefault();
      e.stopPropagation();
      svLiveOpenBlendPicker("second");
      return false;
    };
  }
}

setTimeout(svLivePatchBlendPickers, 400);
/* SV 3.0.25 removed global tap patcher for mobile performance. */

if (window.visualViewport) {
  visualViewport.addEventListener("resize", function() {
    if (document.getElementById("svLiveBlendOverlay")) {
      setTimeout(svLiveBlendFit, 30);
      setTimeout(svLiveBlendFit, 180);
    }
  });
}

window.addEventListener("resize", function() {
  if (document.getElementById("svLiveBlendOverlay")) setTimeout(svLiveBlendFit, 40);
});



/* Build 2.6.2 Add Fragrance From Base */
let svAddLastQuery = "";

function svAddEsc(value) {
  if (typeof svMC240Escape === "function") return svMC240Escape(value);
  return String(value || "").replace(/[&<>"]/g, function(ch) {
    return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[ch];
  });
}

function svAddSafe(value) {
  if (typeof svMC240SafeJs === "function") return svMC240SafeJs(value);
  return String(value || "").replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$/g, "\\$");
}

function svAddDisplayName(p) {
  if (typeof svMC240DisplayName === "function") return svMC240DisplayName(p);
  return String((p && (p.name || p.shortName)) || "").trim();
}

function svAddNorm(value) {
  if (typeof svNormalizeSearchText === "function") return svNormalizeSearchText(value);
  return String(value || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function svAddIsOwned(name) {
  if (typeof svMC248IsOwned === "function") return svMC248IsOwned(name);
  if (typeof svMC247IsOwned === "function") return svMC247IsOwned(name);
  if (typeof isInCollection === "function") return isInCollection(name);
  return false;
}

function svAddAdd(name) {
  if (typeof svMC248Toggle === "function") {
    if (!svMC248IsOwned(name)) svMC248Toggle(null, name);
  } else if (typeof svMC247Add === "function") {
    svMC247Add(name);
  } else if (typeof toggleCollection === "function") {
    if (!svAddIsOwned(name)) toggleCollection(name);
  }
  svAddRender(true);
  try {
    if (typeof svMC241LastKey !== "undefined") svMC241LastKey = "";
    if (typeof renderCollection === "function") renderCollection();
  } catch (e) {}
}

function svAddFindBottle(name) {
  if (typeof openIlmvatnSearch === "function") openIlmvatnSearch(name);
}

function svAddRows(query) {
  const q = svAddNorm(query).trim();
  if (!q) return [];
  const words = q.split(/\s+/).filter(Boolean);
  return (perfumes || []).filter(function(p) {
    const text = svAddNorm([(p.brand || ""), (p.name || ""), (p.shortName || ""), Array.isArray(p.notes) ? p.notes.join(" ") : ""].join(" "));
    return words.every(function(w) { return text.includes(w); });
  }).slice(0, 40);
}

function svAddRender(force) {
  const input = document.getElementById("svAddSearch");
  const resultsEl = document.getElementById("svAddResults");
  if (!input || !resultsEl) return;
  const q = input.value || "";
  if (!force && q === svAddLastQuery) return;
  svAddLastQuery = q;

  if (!q.trim()) {
    resultsEl.innerHTML = "<div class='svAddEmpty'>Search Lattafa, Afnan, Khamrah, 9PM or any fragrance in the base.</div>";
    return;
  }
  if (q.trim().length < 2) {
    resultsEl.innerHTML = "<div class='svAddEmpty'>Type at least 2 letters.</div>";
    return;
  }

  const rows = svAddRows(q);
  if (!rows.length) {
    resultsEl.innerHTML = "<div class='svAddEmpty'>No fragrances found. Try a shorter search.</div>";
    return;
  }

  resultsEl.innerHTML = rows.map(function(p) {
    const name = svAddDisplayName(p);
    const safe = svAddSafe(name);
    const owned = svAddIsOwned(name);
    const notes = Array.isArray(p.notes) ? p.notes.slice(0, 6).join(" · ") : "";
    return "<div class='svAddRow'>" +
      "<div class='svAddName'>" + svAddEsc(name) + "</div>" +
      "<div class='svAddMeta'>" + svAddEsc((p.brand || "Other") + " · " + (p.gender || "Unisex") + (notes ? " · " + notes : "")) + "</div>" +
      "<div class='svAddActions'>" +
        (owned
          ? "<div class='svAddAction owned'>Already owned</div>"
          : "<div class='svAddAction primary' role='button' tabindex='0' onclick='svAddAdd(`" + safe + "`)'>Add</div>") +
        "<div class='svAddAction' role='button' tabindex='0' onclick='svAddFindBottle(`" + safe + "`)'>Find bottle</div>" +
      "</div>" +
    "</div>";
  }).join("");
}

function svAddOpen() {
  const overlay = document.getElementById("svAddOverlay");
  const input = document.getElementById("svAddSearch");
  if (!overlay) return;
  overlay.classList.add("open");
  overlay.setAttribute("aria-hidden", "false");
  svAddLastQuery = "";
  if (input) {
    input.value = "";
    setTimeout(function() { try { input.focus(); } catch(e) {} }, 90);
  }
  svAddRender(true);
}

function svAddClose() {
  const overlay = document.getElementById("svAddOverlay");
  if (!overlay) return;
  overlay.classList.remove("open");
  overlay.setAttribute("aria-hidden", "true");
}

function svAddUpdateFab() {
  const active = document.querySelector(".screen.active");
  document.body.classList.toggle("svCollectionOpen", !!active && active.id === "collection");
}

function svAddInstall() {
  const fab = document.getElementById("svAddFab");
  const overlay = document.getElementById("svAddOverlay");
  const input = document.getElementById("svAddSearch");
  if (fab && fab.dataset.svAddInstalled !== "1") {
    fab.dataset.svAddInstalled = "1";
    fab.addEventListener("click", svAddOpen);
    fab.addEventListener("keydown", function(e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        svAddOpen();
      }
    });
  }
  if (overlay && overlay.dataset.svAddInstalled !== "1") {
    overlay.dataset.svAddInstalled = "1";
    overlay.addEventListener("click", function(e) {
      if (e.target === overlay) svAddClose();
    });
  }
  if (input && input.dataset.svAddInstalled !== "1") {
    input.dataset.svAddInstalled = "1";
    input.addEventListener("input", function() {
      clearTimeout(window.__svAddTimer);
      window.__svAddTimer = setTimeout(function(){ svAddRender(false); }, 70);
    });
  }
  svAddUpdateFab();
}

const svAddOldShow = typeof show === "function" ? show : null;
if (svAddOldShow) {
  show = function(id) {
    svAddOldShow(id);
    setTimeout(svAddUpdateFab, 30);
  };
}

document.addEventListener("keydown", function(e) {
  if (e.key === "Escape") svAddClose();
}, true);

document.addEventListener("click", function(e) {
  const action = e.target && e.target.closest ? e.target.closest(".svAddAction[role='button']") : null;
  if (!action) return;
  if (action.getAttribute("onclick")) return;
}, true);

setInterval(svAddInstall, 700);
setTimeout(svAddInstall, 150);


/* Build 2.6.3 Layer This from My Collection */
function sv263Esc(v) {
  return String(v == null ? "" : v).replace(/[&<>'"]/g, function(c) {
    return {"&":"&amp;","<":"&lt;",">":"&gt;","'":"&#39;","\"":"&quot;"}[c];
  });
}
function sv263Safe(v) {
  return String(v == null ? "" : v).replace(/\\/g,"\\\\").replace(/`/g,"\\`").replace(/\$/g,"\\$");
}
function sv263Find(name) {
  if (typeof svMC240FindPerfume === "function") return svMC240FindPerfume(name);
  const n = String(name || "").toLowerCase();
  return (perfumes || []).find(function(p){ return String(p.name || "").toLowerCase() === n; });
}
function sv263OwnedPerfumes() {
  const owned = (typeof svMC240ReadOwned === "function") ? svMC240ReadOwned() : (typeof getCollection === "function" ? getCollection() : []);
  return owned.map(function(n){ return sv263Find(n) || { name:n, brand:"Other", gender:"Unisex", strength:7, notes:[] }; }).filter(Boolean);
}
function sv263Info(a,b) {
  if (typeof svScorePairDetailed === "function") return svScorePairDetailed(a,b);
  const score = typeof scorePair === "function" ? scorePair(a,b) : 70;
  return { score:score, label: score >= 85 ? "Excellent" : score >= 70 ? "Good" : score >= 55 ? "Experimental" : "Risky", type:"Layer", why:"Test this blend on paper first, then adjust sprays on skin.", ratio:"Start 1:1." };
}
function sv263EnsureModal() {
  if (document.getElementById("svLayerOverlay")) return;
  const div = document.createElement("div");
  div.id = "svLayerOverlay";
  div.className = "svLayerOverlay";
  div.innerHTML = "<div class='svLayerModal' role='dialog' aria-modal='true'><div class='svLayerTop'><div><div id='svLayerTitle' class='svLayerTitle'>Layer this</div><div id='svLayerSub' class='svLayerSub'>Best matches from My Collection</div></div><button class='svLayerClose' onclick='sv263Close()'>×</button></div><div id='svLayerResults'></div></div>";
  document.body.appendChild(div);
  div.addEventListener("click", function(e){ if (e.target === div) sv263Close(); });
}
function sv263Close() {
  const overlay = document.getElementById("svLayerOverlay");
  if (overlay) overlay.classList.remove("open");
}
function sv263Save(a,b,score) {
  if (typeof saveCombo === "function") return saveCombo(a,b,score);
  alert("Saved combo: " + a + " + " + b);
}
function sv263Share(a,b,score) {
  if (typeof shareCombo === "function") return shareCombo(a,b,score);
  const text = a + " + " + b + " = " + score + "/100\nPerfume Layering by Scent Viking";
  if (navigator.share) navigator.share({ text:text }).catch(function(){});
  else navigator.clipboard?.writeText(text);
}
function sv263OpenLayer(name) {
  sv263EnsureModal();
  const base = sv263Find(name) || { name:name, brand:"Other", gender:"Unisex", strength:7, notes:[] };
  const overlay = document.getElementById("svLayerOverlay");
  const title = document.getElementById("svLayerTitle");
  const sub = document.getElementById("svLayerSub");
  const resultsEl = document.getElementById("svLayerResults");
  title.textContent = "Layer " + (base.shortName || base.name);
  const owned = sv263OwnedPerfumes().filter(function(p){ return String(p.name || "").toLowerCase() !== String(base.name || "").toLowerCase(); });
  sub.textContent = owned.length ? "Best matches from My Collection" : "Add at least 2 fragrances to My Collection";
  if (!owned.length) {
    resultsEl.innerHTML = "<div class='svLayerEmpty'>You need at least one more fragrance in My Collection before this can create a blend.</div>";
    overlay.classList.add("open");
    return;
  }
  const rows = owned.map(function(p){ return { p:p, info:sv263Info(base,p) }; })
    .sort(function(x,y){ return (y.Math.max(55,Math.min(100,info.score||0))) - (x.Math.max(55,Math.min(100,info.score||0))); })
    .slice(0,5);
  resultsEl.innerHTML = rows.map(function(row){
    const p = row.p, info = row.info || {};
    const score = Math.round(Math.max(55,Math.min(100,info.score||0)));
    const label = info.label || (score >= 85 ? "Excellent" : score >= 70 ? "Good" : score >= 55 ? "Experimental" : "Risky");
    const type = info.type || "Layer";
    const why = info.why || "These scents have enough overlap to test as a blend.";
    const ratio = info.ratio || "Start 1:1 and adjust after 30 minutes.";
    const aSafe = sv263Safe(base.name), bSafe = sv263Safe(p.name);
    return "<div class='svLayerResultCard'>" +
      "<div class='svLayerResultHead'><div><div class='svLayerPair'>" + sv263Esc(base.name) + " +<br>" + sv263Esc(p.name) + "</div><div class='svLayerBrand'>" + sv263Esc((base.brand || "") + " + " + (p.brand || "")) + "</div></div><div class='svLayerScore'>" + score + "</div></div>" +
      "<div class='svLayerPills'><span class='svLayerPill'>" + sv263Esc(label) + "</span><span class='svLayerPill'>" + sv263Esc(type) + "</span><span class='svLayerPill'>" + score + "/100</span></div>" +
      "<div class='svLayerWhy'><strong>Why it works:</strong> " + sv263Esc(why) + "</div>" +
      "<div class='svLayerRatio'><strong>Spray ratio:</strong> " + sv263Esc(ratio) + "</div>" +
      "<div class='svLayerActions'><div class='svLayerAction' onclick='sv263Save(`" + aSafe + "`,`" + bSafe + "`," + score + ")'>Save</div><div class='svLayerAction' onclick='sv263Share(`" + aSafe + "`,`" + bSafe + "`," + score + ")'>Share</div></div>" +
    "</div>";
  }).join("");
  overlay.classList.add("open");
}

/* Override collection card to add Layer this as the primary action */
function svMC240Card(p) {
  const name = (typeof svMC240DisplayName === "function") ? svMC240DisplayName(p) : String((p && p.name) || "");
  const safe = (typeof svMC240SafeJs === "function") ? svMC240SafeJs(name) : sv263Safe(name);
  const notes = Array.isArray(p.notes) ? p.notes.slice(0, 6).join(" · ") : "";
  const owned = (typeof svMC248IsOwned === "function") ? svMC248IsOwned(name) : false;
  const brand = p.brand || "Other";
  const gender = p.gender || "Unisex";
  const strength = p.strength || 7;
  const esc = (typeof svMC240Escape === "function") ? svMC240Escape : sv263Esc;
  return "<div class='svMC240Card'>" +
    "<div class='svMC240Name'>" + esc(name) + "</div>" +
    "<div class='svMC240Meta'>" + esc(brand + " · " + gender + " · Strength " + strength + "/10") + "</div>" +
    (notes ? "<div class='svMC240Notes'>" + esc(notes) + "</div>" : "") +
    (owned ? "<div class='svMC240Badge'>Already owned</div>" : "") +
    "<div class='svMC240Actions'>" +
      (owned ? "<div class='svMC246Action svLayerThisPrimary' role='button' tabindex='0' onclick='event.preventDefault(); event.stopPropagation(); sv263OpenLayer(`" + safe + "`)'>Layer this</div>" : "") +
      "<div class='svMC246Action' data-sv-action='toggle-owned' role='button' tabindex='0' onclick='return svMC248Toggle(event, `" + safe + "`)'>" + (owned ? "Remove" : "Add") + "</div>" +
      "<div class='svMC246Action' role='button' tabindex='0' onclick='event.preventDefault(); event.stopPropagation(); openIlmvatnSearch(`" + safe + "`)'>Find bottle</div>" +
    "</div>" +
  "</div>";
}

document.addEventListener("keydown", function(e){ if (e.key === "Escape") sv263Close(); }, true);
setTimeout(function(){ try { if (typeof svMC241LastKey !== "undefined") svMC241LastKey = ""; if (document.querySelector(".screen.active")?.id === "collection") renderCollection(); } catch(e){} }, 400);



/* Build 2.6.9 Safe Database Layer Fix */
let sv269LayerMode = "owned";
let sv269CurrentBase = null;

function sv269AllPerfumes() {
  return (typeof perfumes !== "undefined" && Array.isArray(perfumes)) ? perfumes : [];
}
function sv269Key(v) {
  return String(v || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
}
function sv269OwnedNames() {
  try { if (typeof svMC240ReadOwned === "function") return svMC240ReadOwned() || []; } catch(e) {}
  try { if (typeof getCollection === "function") return getCollection() || []; } catch(e) {}
  try { return JSON.parse(localStorage.getItem("sv_collection") || "[]") || []; } catch(e) { return []; }
}
function sv269IsOwned(name) {
  try { if (typeof svMC248IsOwned === "function") return svMC248IsOwned(name); } catch(e) {}
  const k = sv269Key(name);
  return sv269OwnedNames().some(function(n){ return sv269Key(n) === k; });
}
function sv269Find(name) {
  try { if (typeof sv263Find === "function") return sv263Find(name); } catch(e) {}
  const k = sv269Key(name);
  return sv269AllPerfumes().find(function(p){ return sv269Key(p.name) === k || sv269Key(p.shortName) === k; });
}
function sv269Display(p) { return String((p && (p.shortName || p.name)) || "").trim(); }
function sv269Candidates(base, mode) {
  const baseKey = sv269Key(base && base.name);
  const source = mode === "all"
    ? sv269AllPerfumes()
    : sv269OwnedNames().map(function(n){ return sv269Find(n) || { name:n, brand:"Other", gender:"Unisex", strength:7, notes:[] }; });
  const seen = new Set();
  return source.filter(function(p){
    const k = sv269Key(p && p.name);
    if (!k || k === baseKey || seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}
function sv269OpenAdd() {
  if (typeof svAddOpen === "function") svAddOpen();
}
function sv269AddName(name) {
  try { if (typeof svAddAdd === "function") return svAddAdd(name); } catch(e) {}
  try { if (typeof toggleCollection === "function" && !sv269IsOwned(name)) toggleCollection(name); } catch(e) {}
  try { if (typeof renderCollection === "function") renderCollection(); } catch(e) {}
}
function sv269EnsureBaseBox() {
  const collection = document.getElementById("collection");
  if (!collection || document.getElementById("svDBLayerBox")) return;
  const list = document.getElementById("collectionList");
  const box = document.createElement("div");
  box.id = "svDBLayerBox";
  box.className = "svDBLayerBox";
  box.innerHTML = "<div class='svDBLayerTitle'>Layer from full database</div><div class='svDBLayerText'>Choose a base scent from the full database, then compare it with My Collection or all database scents.</div><button class='svDBLayerBtn' type='button' onclick='sv269OpenDatabaseSource()'>Choose base from database</button>";
  if (list && list.parentNode) list.parentNode.insertBefore(box, list);
  else collection.appendChild(box);
}
function sv269PatchShow() {
  try { document.body.classList.toggle("svCollectionOpen", document.querySelector(".screen.active")?.id === "collection"); } catch(e) {}
  sv269EnsureBaseBox();
}

function sv263EnsureModal() {
  if (document.getElementById("svLayerOverlay")) return;
  const div = document.createElement("div");
  div.id = "svLayerOverlay";
  div.className = "svLayerOverlay";
  div.innerHTML = "<div class='svLayerModal' role='dialog' aria-modal='true'><div class='svLayerTop'><div><div id='svLayerTitle' class='svLayerTitle'>Layer this</div><div id='svLayerSub' class='svLayerSub'>Choose source and match mode</div></div><button class='svLayerClose' onclick='sv263Close()'>×</button></div><div id='svLayerBody'></div><div id='svLayerResults'></div></div>";
  document.body.appendChild(div);
  div.addEventListener("click", function(e){ if (e.target === div) sv263Close(); });
}
function sv269RenderModes() {
  const body = document.getElementById("svLayerBody");
  if (!body) return;
  body.innerHTML = "<div class='svLayerModeTabs'><div id='svModeOwned' class='svLayerModeTab " + (sv269LayerMode === "owned" ? "active" : "") + "' onclick='sv269SetMode(\"owned\")'>My Collection</div><div id='svModeAll' class='svLayerModeTab " + (sv269LayerMode === "all" ? "active" : "") + "' onclick='sv269SetMode(\"all\")'>Full Database</div></div>";
}
function sv269SetMode(mode) {
  sv269LayerMode = mode === "all" ? "all" : "owned";
  if (sv269CurrentBase) sv269RenderLayerResults(sv269CurrentBase);
}
function sv269RenderLayerResults(base) {
  sv269CurrentBase = base;
  sv269RenderModes();
  const title = document.getElementById("svLayerTitle");
  const sub = document.getElementById("svLayerSub");
  const resultsEl = document.getElementById("svLayerResults");
  if (!resultsEl) return;
  const list = sv269Candidates(base, sv269LayerMode);
  if (title) title.textContent = "Layer " + (base.shortName || base.name);
  if (sub) sub.textContent = sv269LayerMode === "all"
    ? sv269AllPerfumes().length + " fragrances in full database"
    : sv269OwnedNames().length + " fragrances in My Collection";

  if (!list.length) {
    resultsEl.innerHTML = sv269LayerMode === "owned"
      ? "<div class='svLayerEmpty'><strong>My Collection has too few scents.</strong><br>Add more fragrances or switch to Full Database.</div>"
      : "<div class='svLayerEmpty'>No database matches found.</div>";
    return;
  }
  const rows = list.map(function(p){ return { p:p, info:(typeof sv263Info === "function" ? sv263Info(base,p) : {score:70,label:"Good",why:"Try this blend on paper first.",ratio:"Start 1:1."}) }; })
    .sort(function(x,y){ return (y.Math.max(55,Math.min(100,info.score||0))) - (x.Math.max(55,Math.min(100,info.score||0))); })
    .slice(0,10);
  resultsEl.innerHTML = rows.map(function(row){
    const p = row.p, info = row.info || {};
    const score = Math.round(Math.max(55,Math.min(100,info.score||0)));
    const label = info.label || (score >= 85 ? "Excellent" : score >= 70 ? "Good" : score >= 55 ? "Experimental" : "Risky");
    const type = sv269LayerMode === "all" ? "Full Database" : "My Collection";
    const why = info.why || "These scents have enough overlap to test as a blend.";
    const ratio = info.ratio || "Start 1:1 and adjust after 30 minutes.";
    const aSafe = sv263Safe ? sv263Safe(base.name) : String(base.name).replace(/`/g,"\\`");
    const bSafe = sv263Safe ? sv263Safe(p.name) : String(p.name).replace(/`/g,"\\`");
    return "<div class='svLayerResultCard'>" +
      "<div class='svLayerResultHead'><div><div class='svLayerPair'>" + sv263Esc(base.name) + " +<br>" + sv263Esc(p.name) + "</div><div class='svLayerBrand'>" + sv263Esc((base.brand || "") + " + " + (p.brand || "")) + "</div></div><div class='svLayerScore'>" + score + "</div></div>" +
      "<div class='svLayerPills'><span class='svLayerPill'>" + sv263Esc(label) + "</span><span class='svLayerPill'>" + sv263Esc(type) + "</span><span class='svLayerPill'>" + score + "/100</span></div>" +
      "<div class='svLayerWhy'><strong>Why it works:</strong> " + sv263Esc(why) + "</div>" +
      "<div class='svLayerRatio'><strong>Spray ratio:</strong> " + sv263Esc(ratio) + "</div>" +
      "<div class='svLayerActions'><div class='svLayerAction' onclick='sv263Save(`" + aSafe + "`,`" + bSafe + "`," + score + ")'>Save</div><div class='svLayerAction' onclick='sv263Share(`" + aSafe + "`,`" + bSafe + "`," + score + ")'>Share</div></div>" +
    "</div>";
  }).join("");
}
function sv263OpenLayer(name) {
  sv263EnsureModal();
  const base = sv269Find(name) || { name:name, brand:"Other", gender:"Unisex", strength:7, notes:[] };
  sv269LayerMode = "owned";
  sv269RenderLayerResults(base);
  document.getElementById("svLayerOverlay").classList.add("open");
}
function sv269OpenDatabaseSource() {
  sv263EnsureModal();
  const overlay = document.getElementById("svLayerOverlay");
  const title = document.getElementById("svLayerTitle");
  const sub = document.getElementById("svLayerSub");
  const body = document.getElementById("svLayerBody");
  const resultsEl = document.getElementById("svLayerResults");
  if (title) title.textContent = "Choose base scent";
  if (sub) sub.textContent = sv269AllPerfumes().length + " fragrances in full database";
  if (body) body.innerHTML = "<div class='svLayerDatabaseSearch'><input id='svLayerSourceSearch' placeholder='Search fragrance or brand...'></div>";
  function render(q) {
    const words = sv269Key(q).split(/\s+/).filter(Boolean);
    const rows = sv269AllPerfumes().filter(function(p){
      const text = sv269Key([p.brand || "", p.name || "", p.shortName || "", Array.isArray(p.notes) ? p.notes.join(" ") : ""].join(" "));
      return words.length ? words.every(function(w){ return text.includes(w); }) : false;
    }).slice(0,30);
    if (!q || q.trim().length < 2) {
      resultsEl.innerHTML = "<div class='svLayerEmpty'>Search the full database. Example: Afnan, Lattafa, Khamrah, 9PM.</div>";
      return;
    }
    if (!rows.length) { resultsEl.innerHTML = "<div class='svLayerEmpty'>No fragrance found. Try fewer words.</div>"; return; }
    resultsEl.innerHTML = rows.map(function(p){
      const name = sv269Display(p) || p.name;
      const safe = sv263Safe ? sv263Safe(p.name) : String(p.name).replace(/`/g,"\\`");
      const owned = sv269IsOwned(p.name);
      const notes = Array.isArray(p.notes) ? p.notes.slice(0,5).join(" · ") : "";
      return "<div class='svLayerSourceRow'><div class='svLayerSourceName'>" + sv263Esc(name) + "</div><div class='svLayerSourceMeta'>" + sv263Esc((p.brand || "Other") + " · " + (p.gender || "Unisex") + (notes ? " · " + notes : "")) + "</div><div class='svLayerSourceActions'><div class='svLayerSourceAction primary' onclick='sv263OpenLayer(`" + safe + "`); sv269LayerMode=\"all\"; sv269RenderLayerResults(sv269CurrentBase);'>Layer this</div>" + (owned ? "<div class='svLayerSourceAction owned'>Owned</div>" : "<div class='svLayerSourceAction' onclick='sv269AddName(`" + safe + "`)'>Add</div>") + "</div></div>";
    }).join("");
  }
  resultsEl.innerHTML = "<div class='svLayerEmpty'>Search the full database. Example: Afnan, Lattafa, Khamrah, 9PM.</div>";
  overlay.classList.add("open");
  setTimeout(function(){
    const input = document.getElementById("svLayerSourceSearch");
    if (input) {
      input.focus();
      input.addEventListener("input", function(){ render(input.value || ""); });
    }
  }, 60);
}

const sv269OldRenderCollection = typeof renderCollection === "function" ? renderCollection : null;
if (sv269OldRenderCollection) {
  renderCollection = function() {
    const r = sv269OldRenderCollection.apply(this, arguments);
    setTimeout(sv269EnsureBaseBox, 20);
    return r;
  };
}
const sv269OldShow = typeof show === "function" ? show : null;
if (sv269OldShow && !window.__sv269ShowPatched) {
  window.__sv269ShowPatched = true;
  show = function(id) {
    const r = sv269OldShow.apply(this, arguments);
    setTimeout(sv269PatchShow, 30);
    return r;
  };
}
/* SV 3.0.25 removed repeating sv269PatchShow interval. */
setTimeout(sv269PatchShow, 200);

init();
initFirebaseCollection();


/* source: /* Build 2.8.1 Bottle Focus * / */
/* Build 2.8.1 Bottle Focus */
(function() {
  window.SV_BOTTLE_IMAGES = window.SV_BOTTLE_IMAGES || {};

  function esc(value) {
    if (typeof sv263Esc === "function") return sv263Esc(value);
    if (typeof svMC240Escape === "function") return svMC240Escape(value);
    return String(value == null ? "" : value).replace(/[&<>'"]/g, function(c) {
      return {"&":"&amp;","<":"&lt;",">":"&gt;","'":"&#39;","\"":"&quot;"}[c];
    });
  }

  function safe(value) {
    if (typeof sv263Safe === "function") return sv263Safe(value);
    if (typeof svMC240SafeJs === "function") return svMC240SafeJs(value);
    return String(value == null ? "" : value).replace(/\\/g,"\\\\").replace(/`/g,"\\`").replace(/\$/g,"\\$");
  }

  function norm(value) {
    if (typeof sv269Key === "function") return sv269Key(value);
    if (typeof svNormalizeSearchText === "function") return svNormalizeSearchText(value);
    return String(value || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
  }

  function findPerfume(value) {
    if (value && typeof value === "object") return value;
    try { if (typeof sv269Find === "function") return sv269Find(value); } catch(e) {}
    try { if (typeof svFindPerfumeForThumb === "function") return svFindPerfumeForThumb(value); } catch(e) {}
    var q = norm(value);
    try {
      return (perfumes || []).find(function(p) {
        return norm(p.name) === q || norm(p.shortName) === q || norm((p.brand || "") + " " + (p.shortName || "")) === q;
      }) || null;
    } catch(e) {
      return null;
    }
  }

  function imageUrl(p) {
    if (!p) return "";
    var direct = p.imageUrl || p.image || p.imgUrl || p.photoUrl || p.bottleImage || p.thumbnailUrl || "";
    if (direct) return direct;

    var map = window.SV_BOTTLE_IMAGES || {};
    var candidates = [
      p.name,
      p.shortName,
      (p.brand || "") + " " + (p.name || ""),
      (p.brand || "") + " " + (p.shortName || "")
    ].map(norm).filter(Boolean);

    for (var i = 0; i < candidates.length; i++) {
      if (map[candidates[i]]) return map[candidates[i]];
    }
    return "";
  }

  function imageClass(url) {
    return /ilmvatn\.net|wp-content\/uploads/i.test(String(url || "")) ? " sv280BottleImgFocus" : "";
  }

  function initials(p, fallback) {
    var brand = (p && p.brand) || fallback || "SV";
    var words = String(brand).replace(/&/g, " ").split(/\s+/).filter(Boolean);
    if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
    return String(words[0] || brand).slice(0, 2).toUpperCase();
  }

  function hueFor(value) {
    var text = String(value || "Scent Viking");
    var hash = 0;
    for (var i = 0; i < text.length; i++) hash = ((hash << 5) - hash) + text.charCodeAt(i);
    var palette = [38, 48, 158, 185, 212, 286, 330, 12];
    return palette[Math.abs(hash) % palette.length];
  }

  function bottleThumb(value, sizeClass) {
    var p = findPerfume(value) || (value && typeof value === "object" ? value : { name: String(value || ""), brand: "" });
    var url = imageUrl(p);
    var label = initials(p, p.name);
    var hue = hueFor((p.brand || "") + " " + (p.name || ""));
    return "<div class='sv280BottleThumb " + (sizeClass || "") + (url ? " hasImage" : "") + "' style='--sv280h:" + hue + "'>" +
      (url ? "<img class='sv280BottleImg" + imageClass(url) + "' src='" + esc(url) + "' alt='" + esc(p.name || "Fragrance bottle") + "' loading='lazy' onerror='this.parentNode.classList.remove(\"hasImage\"); this.remove();'>" : "") +
      "<div class='sv280BottleFallback' aria-hidden='true'>" +
        "<div class='sv280BottleCap'></div><div class='sv280BottleNeck'></div>" +
        "<div class='sv280BottleBody'><div class='sv280BottleLabel'>" + esc(label) + "</div></div>" +
      "</div>" +
    "</div>";
  }

  window.sv280BottleThumb = bottleThumb;
  window.sv280ImageUrl = imageUrl;

  fragranceThumb = function(name) {
    return "<div class='fragThumb'>" + bottleThumb(name, "small") + "</div>";
  };

  svMC240Card = function(p) {
    var name = (typeof svMC240DisplayName === "function") ? svMC240DisplayName(p) : String((p && p.name) || "");
    var safeName = safe(name);
    var notes = Array.isArray(p.notes) ? p.notes.slice(0, 6).join(" · ") : "";
    var owned = (typeof svMC248IsOwned === "function") ? svMC248IsOwned(name) : false;
    var brand = p.brand || "Other";
    var gender = p.gender || "Unisex";
    var strength = p.strength || 7;
    return "<div class='svMC240Card sv280Card'>" +
      bottleThumb(p, "") +
      "<div class='sv280CardText'>" +
        "<div class='svMC240Name'>" + esc(name) + "</div>" +
        "<div class='svMC240Meta'>" + esc(brand + " · " + gender + " · Strength " + strength + "/10") + "</div>" +
        (notes ? "<div class='svMC240Notes'>" + esc(notes) + "</div>" : "") +
        (owned ? "<div class='svMC240Badge'>Already owned</div>" : "") +
      "</div>" +
      "<div class='svMC240Actions'>" +
        (owned ? "<div class='svMC246Action svLayerThisPrimary' role='button' tabindex='0' onclick='event.preventDefault(); event.stopPropagation(); sv263OpenLayer(`" + safeName + "`)'>Layer this</div>" : "") +
        "<div class='svMC246Action' data-sv-action='toggle-owned' role='button' tabindex='0' onclick='return svMC248Toggle(event, `" + safeName + "`)'>" + (owned ? "Remove" : "Add") + "</div>" +
        "<div class='svMC246Action' role='button' tabindex='0' onclick='event.preventDefault(); event.stopPropagation(); openIlmvatnSearch(`" + safeName + "`)'>Find bottle</div>" +
      "</div>" +
    "</div>";
  };

  svAddRender = function(force) {
    var input = document.getElementById("svAddSearch");
    var resultsEl = document.getElementById("svAddResults");
    if (!input || !resultsEl) return;
    var q = input.value || "";
    if (!force && typeof svAddLastQuery !== "undefined" && q === svAddLastQuery) return;
    if (typeof svAddLastQuery !== "undefined") svAddLastQuery = q;

    if (!q.trim()) {
      resultsEl.innerHTML = "<div class='svAddEmpty'>Search Lattafa, Afnan, Khamrah, 9PM or any fragrance in the base.</div>";
      return;
    }
    if (q.trim().length < 2) {
      resultsEl.innerHTML = "<div class='svAddEmpty'>Type at least 2 letters.</div>";
      return;
    }

    var rows = typeof svAddRows === "function" ? svAddRows(q) : [];
    if (!rows.length) {
      resultsEl.innerHTML = "<div class='svAddEmpty'>No fragrances found. Try a shorter search.</div>";
      return;
    }

    resultsEl.innerHTML = rows.map(function(p) {
      var name = (typeof svAddDisplayName === "function") ? svAddDisplayName(p) : (p.name || "");
      var safeName = safe(name);
      var owned = (typeof svAddIsOwned === "function") ? svAddIsOwned(name) : false;
      var notes = Array.isArray(p.notes) ? p.notes.slice(0, 5).join(" · ") : "";
      return "<div class='svAddRow sv280AddRow'>" +
        bottleThumb(p, "") +
        "<div class='sv280AddText'>" +
          "<div class='svAddName'>" + esc(name) + "</div>" +
          "<div class='svAddMeta'>" + esc((p.brand || "Other") + " · " + (p.gender || "Unisex") + (notes ? " · " + notes : "")) + "</div>" +
        "</div>" +
        "<div class='svAddActions'>" +
          (owned
            ? "<div class='svAddAction owned'>Already owned</div>"
            : "<div class='svAddAction primary' role='button' tabindex='0' onclick='svAddAdd(`" + safeName + "`)'>Add</div>") +
          "<div class='svAddAction' role='button' tabindex='0' onclick='svAddFindBottle(`" + safeName + "`)'>Find bottle</div>" +
        "</div>" +
      "</div>";
    }).join("");
  };

  sv269OpenDatabaseSource = function() {
    sv263EnsureModal();
    var overlay = document.getElementById("svLayerOverlay");
    var title = document.getElementById("svLayerTitle");
    var sub = document.getElementById("svLayerSub");
    var body = document.getElementById("svLayerBody");
    var resultsEl = document.getElementById("svLayerResults");
    if (title) title.textContent = "Choose base scent";
    if (sub) sub.textContent = (typeof sv269AllPerfumes === "function" ? sv269AllPerfumes().length : perfumes.length) + " fragrances in full database";
    if (body) body.innerHTML = "<div class='svLayerDatabaseSearch'><input id='svLayerSourceSearch' placeholder='Search fragrance or brand...'></div>";

    function render(q) {
      var words = norm(q).split(/\s+/).filter(Boolean);
      var rows = (perfumes || []).filter(function(p) {
        var text = norm([p.brand || "", p.name || "", p.shortName || "", Array.isArray(p.notes) ? p.notes.join(" ") : ""].join(" "));
        return words.length ? words.every(function(w) { return text.includes(w); }) : false;
      }).slice(0, 30);

      if (!q || q.trim().length < 2) {
        resultsEl.innerHTML = "<div class='svLayerEmpty'>Search the full database. Example: Afnan, Lattafa, Khamrah, 9PM.</div>";
        return;
      }
      if (!rows.length) {
        resultsEl.innerHTML = "<div class='svLayerEmpty'>No fragrance found. Try fewer words.</div>";
        return;
      }

      resultsEl.innerHTML = rows.map(function(p) {
        var name = (typeof sv269Display === "function" ? sv269Display(p) : (p.shortName || p.name)) || p.name;
        var safeName = safe(p.name);
        var owned = (typeof sv269IsOwned === "function") ? sv269IsOwned(p.name) : false;
        var notes = Array.isArray(p.notes) ? p.notes.slice(0, 5).join(" · ") : "";
        return "<div class='svLayerSourceRow sv280SourceRow'>" +
          bottleThumb(p, "") +
          "<div class='sv280SourceText'>" +
            "<div class='svLayerSourceName'>" + esc(name) + "</div>" +
            "<div class='svLayerSourceMeta'>" + esc((p.brand || "Other") + " · " + (p.gender || "Unisex") + (notes ? " · " + notes : "")) + "</div>" +
          "</div>" +
          "<div class='svLayerSourceActions'>" +
            "<div class='svLayerSourceAction primary' onclick='sv263OpenLayer(`" + safeName + "`); sv269LayerMode=\"all\"; sv269RenderLayerResults(sv269CurrentBase);'>Layer this</div>" +
            (owned ? "<div class='svLayerSourceAction owned'>Owned</div>" : "<div class='svLayerSourceAction' onclick='sv269AddName(`" + safeName + "`)'>Add</div>") +
          "</div>" +
        "</div>";
      }).join("");
    }

    resultsEl.innerHTML = "<div class='svLayerEmpty'>Search the full database. Example: Afnan, Lattafa, Khamrah, 9PM.</div>";
    overlay.classList.add("open");
    setTimeout(function() {
      var input = document.getElementById("svLayerSourceSearch");
      if (input) {
        input.focus();
        input.addEventListener("input", function() { render(input.value || ""); });
      }
    }, 60);
  };

  var oldRenderBrandLibrary = typeof renderBrandLibrary === "function" ? renderBrandLibrary : null;
  renderBrandLibrary = function() {
    if (!oldRenderBrandLibrary) return;
    oldRenderBrandLibrary.apply(this, arguments);
    setTimeout(function() {
      var result = document.getElementById("brandLibrary");
      if (!result || result.dataset.sv280Patched === "1") return;
      result.querySelectorAll(".collectionItem").forEach(function(row) {
        if (row.querySelector(".fragThumb")) return;
        var nameEl = row.querySelector(".collectionName");
        if (!nameEl) return;
        var p = findPerfume(nameEl.textContent);
        row.classList.add("sv280BrandItem");
        row.insertAdjacentHTML("afterbegin", fragranceThumb(p ? p.name : nameEl.textContent));
      });
    }, 20);
  };

  setTimeout(function() {
    try {
      if (document.querySelector(".screen.active")?.id === "collection" && typeof renderCollection === "function") renderCollection();
      if (document.querySelector(".screen.active")?.id === "brands" && typeof renderBrandLibrary === "function") renderBrandLibrary();
    } catch(e) {}
  }, 250);
})();


/* source: /* Build 2.9.0 Blend Studio * / */
/* Build 2.9.0 Blend Studio */
(function() {
  var state = {
    first: "",
    second: "",
    ratioA: 1,
    ratioB: 1,
    lastQueryFirst: "",
    lastQuerySecond: ""
  };

  function esc(value) {
    if (typeof sv263Esc === "function") return sv263Esc(value);
    if (typeof svMC240Escape === "function") return svMC240Escape(value);
    return String(value == null ? "" : value).replace(/[&<>'"]/g, function(c) {
      return {"&":"&amp;","<":"&lt;",">":"&gt;","'":"&#39;","\"":"&quot;"}[c];
    });
  }

  function safe(value) {
    if (typeof sv263Safe === "function") return sv263Safe(value);
    if (typeof svMC240SafeJs === "function") return svMC240SafeJs(value);
    return String(value == null ? "" : value).replace(/\\/g,"\\\\").replace(/`/g,"\\`").replace(/\$/g,"\\$");
  }

  function norm(value) {
    if (typeof sv269Key === "function") return sv269Key(value);
    if (typeof svNormalizeSearchText === "function") return svNormalizeSearchText(value);
    return String(value || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
  }

  function allPerfumes() {
    try { if (Array.isArray(perfumes)) return perfumes; } catch(e) {}
    return Array.isArray(window.perfumes) ? window.perfumes : [];
  }

  function findPerfume(name) {
    try { if (typeof sv263Find === "function") return sv263Find(name); } catch(e) {}
    var key = norm(name);
    return allPerfumes().find(function(p) {
      return norm(p.name) === key || norm(p.shortName) === key || norm((p.brand || "") + " " + (p.shortName || "")) === key;
    }) || null;
  }

  function ownedNames() {
    try { if (typeof svMC240ReadOwned === "function") return svMC240ReadOwned() || []; } catch(e) {}
    try { if (typeof getCollection === "function") return getCollection() || []; } catch(e) {}
    try { return JSON.parse(localStorage.getItem("sv_collection") || "[]") || []; } catch(e) { return []; }
  }

  function isOwned(name) {
    try { if (typeof svMC248IsOwned === "function") return svMC248IsOwned(name); } catch(e) {}
    var key = norm(name);
    return ownedNames().some(function(item) { return norm(item) === key; });
  }

  function setOwned(name) {
    if (!name || isOwned(name)) return;
    try { if (typeof svMC248Toggle === "function") { svMC248Toggle(null, name); return; } } catch(e) {}
    try { if (typeof toggleCollection === "function") { toggleCollection(name); return; } } catch(e) {}
    var list = ownedNames();
    list.push(name);
    try { localStorage.setItem("sv_collection", JSON.stringify(Array.from(new Set(list)))); } catch(e) {}
  }

  function notesText(p, limit) {
    return Array.isArray(p && p.notes) ? p.notes.slice(0, limit || 4).join(" - ") : "";
  }

  function thumb(p, size) {
    if (typeof sv280BottleThumb === "function") return sv280BottleThumb(p, size || "small");
    if (typeof fragranceThumb === "function") return fragranceThumb((p && p.name) || "");
    return "<div class='fragThumb'></div>";
  }

  function selectedCard(slot, label) {
    var p = findPerfume(state[slot]);
    if (!p) return "<div class='sv290EmptyPick'>Choose " + esc(label.toLowerCase()) + "</div>";
    return "<div class='sv290Selected'>" +
      thumb(p, "small") +
      "<div class='sv290SelectedText'>" +
        "<div class='sv290SelectedName'>" + esc(p.name) + "</div>" +
        "<div class='sv290SelectedMeta'>" + esc((p.brand || "Other") + " - " + (p.gender || "Unisex") + " - Strength " + (p.strength || 7) + "/10") + "</div>" +
      "</div>" +
    "</div>";
  }

  function searchRows(query, slot) {
    var q = norm(query);
    var owned = ownedNames().map(findPerfume).filter(Boolean);
    var pool = q ? allPerfumes() : (owned.length ? owned : allPerfumes().slice(0, 12));
    var words = q.split(/\s+/).filter(Boolean);
    return pool.filter(function(p) {
      if (!p || p.name === state[slot === "first" ? "second" : "first"]) return false;
      if (!words.length) return true;
      var text = norm([p.brand || "", p.name || "", p.shortName || "", notesText(p, 8)].join(" "));
      return words.every(function(w) { return text.includes(w); });
    }).sort(function(a, b) {
      return (isOwned(b.name) ? 1 : 0) - (isOwned(a.name) ? 1 : 0);
    }).slice(0, 7);
  }

  function resultMarkup(p, slot) {
    var encoded = encodeURIComponent(p.name);
    return "<div class='sv290Result' role='button' tabindex='0' data-sv290-slot='" + slot + "' data-sv290-name='" + encoded + "'>" +
      thumb(p, "small") +
      "<div><div class='sv290ResultName'>" + esc(p.name) + "</div><div class='sv290ResultMeta'>" + esc((p.brand || "Other") + " - " + notesText(p, 4)) + "</div></div>" +
      "<div class='sv290ResultAdd'>" + (isOwned(p.name) ? "Owned" : "Use") + "</div>" +
    "</div>";
  }

  function slotMarkup(slot, label, placeholder) {
    var query = slot === "first" ? state.lastQueryFirst : state.lastQuerySecond;
    var rows = searchRows(query, slot);
    var p = findPerfume(state[slot]);
    return "<div class='sv290Slot'>" +
      "<div class='sv290SlotHead'><span>" + label + "</span>" + (p && isOwned(p.name) ? "<span class='sv290OwnedTag'>Owned</span>" : "") + "</div>" +
      selectedCard(slot, label) +
      "<div class='sv290SearchBox'><input data-sv290-search='" + slot + "' value='" + esc(query) + "' placeholder='" + placeholder + "' autocomplete='off' autocorrect='off' spellcheck='false'></div>" +
      "<div class='sv290Results'>" + (rows.length ? rows.map(function(row) { return resultMarkup(row, slot); }).join("") : "<div class='sv290Empty'>No match. Try fewer words.</div>") + "</div>" +
    "</div>";
  }

  function ratioValue() {
    return state.ratioA + ":" + state.ratioB;
  }

  function ratioButton(a, b, label) {
    var active = state.ratioA === a && state.ratioB === b ? " active" : "";
    return "<div class='sv290RatioBtn" + active + "' role='button' tabindex='0' data-sv290-ratio='" + a + ":" + b + "'>" + label + "</div>";
  }

  function blendInfo(a, b) {
    try { if (typeof svScorePairDetailed === "function") return svScorePairDetailed(a, b); } catch(e) {}
    try { if (typeof sv263Info === "function") return sv263Info(a, b); } catch(e) {}
    return { score: 70, label: "Good", type: "Layer", why: "Test this blend on paper first, then adjust on skin.", ratio: "Start 1:1." };
  }

  function profile(p) {
    try { if (typeof profileFromNotes === "function") return profileFromNotes(p.notes || [], p.strength || 7); } catch(e) {}
    return { sweet: 0, fresh: 0, spicy: 0, woody: 0, dark: 0, creamy: 0 };
  }

  function mergedProfile(a, b) {
    try { if (typeof mergeProfiles === "function") return mergeProfiles(profile(a), profile(b), state.ratioA, state.ratioB); } catch(e) {}
    return profile(a);
  }

  function barMarkup(label, value) {
    var n = Math.max(0, Math.min(10, Number(value || 0)));
    return "<div><div class='sv290BarTop'><span>" + label + "</span><span>" + n + "/10</span></div><div class='sv290Track'><div class='sv290Fill' style='width:" + (n * 10) + "%'></div></div></div>";
  }

  function sharedNotes(a, b) {
    var bKeys = new Set((b.notes || []).map(norm));
    return (a.notes || []).filter(function(note) { return bKeys.has(norm(note)); }).slice(0, 6);
  }

  function resultPanel() {
    var a = findPerfume(state.first);
    var b = findPerfume(state.second);
    if (!a || !b) {
      return "<div class='sv290Empty'>Choose two fragrances to preview the blend.</div>";
    }
    if (a.name === b.name) {
      return "<div class='sv290Empty'>Choose two different fragrances.</div>";
    }

    var info = blendInfo(a, b);
    var score = Math.round(Math.max(55,Math.min(100,info.score||0)));
    var merged = mergedProfile(a, b);
    var shared = sharedNotes(a, b);
    var projection = Math.min(10, Math.round(((a.strength || 7) * state.ratioA + (b.strength || 7) * state.ratioB) / (state.ratioA + state.ratioB)));
    var ratioAdvice = state.ratioA === state.ratioB ? "Start with one spray of each." : "Use " + state.ratioA + " spray" + (state.ratioA > 1 ? "s" : "") + " first, then " + state.ratioB + " spray" + (state.ratioB > 1 ? "s" : "") + " second.";
    var why = info.why || "Test this blend on paper first, then adjust after 30 minutes.";
    var connection = shared.length ? "Shared notes: " + shared.join(", ") + "." : "No obvious shared notes. Treat this as a contrast blend.";
    var aSafe = safe(a.name);
    var bSafe = safe(b.name);

    return "<div class='sv290ResultPanel'>" +
      "<div class='sv290ResultHead'>" +
        "<div class='sv290Pair'>" + thumb(a, "small") + thumb(b, "small") + "<div class='sv290PairTitle'>" + esc(a.name) + " +<br>" + esc(b.name) + "</div></div>" +
        "<div class='sv290Score'>" + score + "</div>" +
      "</div>" +
      "<div class='sv290Pills'><span class='sv290Pill'>" + esc(info.label || "Blend") + "</span><span class='sv290Pill'>Ratio " + esc(ratioValue()) + "</span><span class='sv290Pill'>Strength " + projection + "/10</span></div>" +
      "<div class='sv290Why'><strong>Result:</strong> " + esc(why) + "</div>" +
      "<div class='sv290Advice'><strong>Start:</strong> " + esc(ratioAdvice) + " " + esc(connection) + "</div>" +
      "<div class='sv290Bars'>" +
        barMarkup("Sweet", merged.sweet) +
        barMarkup("Fresh", merged.fresh) +
        barMarkup("Spicy", merged.spicy) +
        barMarkup("Woody", merged.woody) +
        barMarkup("Dark", merged.dark) +
        barMarkup("Creamy", merged.creamy) +
      "</div>" +
      "<div class='sv290ResultActions'>" +
        "<div class='sv290Action primary' role='button' tabindex='0' onclick='saveCombo(`" + aSafe + "`,`" + bSafe + "`," + score + ")'>Save</div>" +
        "<div class='sv290Action' role='button' tabindex='0' onclick='shareCombo(`" + aSafe + "`,`" + bSafe + "`," + score + ")'>Share</div>" +
        "<div class='sv290Action' role='button' tabindex='0' data-sv290-addboth='1'>Own both</div>" +
        "<div class='sv290Action' role='button' tabindex='0' onclick='openIlmvatnSearch(`" + aSafe + "`)'>Find first</div>" +
        "<div class='sv290Action' role='button' tabindex='0' onclick='openIlmvatnSearch(`" + bSafe + "`)'>Find second</div>" +
      "</div>" +
    "</div>";
  }

  function syncLegacyFields() {
    var a = document.getElementById("blendA");
    var b = document.getElementById("blendB");
    if (a && state.first) a.value = state.first;
    if (b && state.second) b.value = state.second;
    window.blendFirst = state.first;
    window.blendA = state.first;
    window.blendSecond = state.second;
    window.blendB = state.second;
    window.svBlendFirstName = state.first;
    window.svBlendSecondName = state.second;
    window.blendRatioA = state.ratioA;
    window.blendRatioB = state.ratioB;
    try { blendRatioA = state.ratioA; blendRatioB = state.ratioB; } catch(e) {}
  }

  function render() {
    var blend = document.getElementById("blend");
    if (!blend) return;
    blend.innerHTML =
      "<div class='topbar'><div class='screenTitle'>Blend Preview</div><button class='btn btn2 back' onclick='show(\"home\")'>Back</button></div>" +
      "<div class='sv290BlendShell'>" +
        "<div class='sv290BlendHero'>" +
          "<div class='sv290Eyebrow'>Blend Studio</div>" +
          "<div class='sv290Title'>Build a clean test blend</div>" +
          "<div class='sv290Text'>Pick two scents, set the spray direction, then preview the result before you wear it.</div>" +
        "</div>" +
        "<div class='sv290Studio'>" +
          "<div class='sv290Slots'>" +
            slotMarkup("first", "First scent", "Search first fragrance...") +
            "<div class='sv290Swap' role='button' tabindex='0' data-sv290-swap='1' aria-label='Swap scents'>Swap</div>" +
            slotMarkup("second", "Second scent", "Search second fragrance...") +
          "</div>" +
          "<div class='sv290Ratio'>" +
            ratioButton(1, 1, "1:1") +
            ratioButton(2, 1, "2:1") +
            ratioButton(1, 2, "1:2") +
            ratioButton(1, 3, "Light top") +
          "</div>" +
          "<div class='sv290Actions'>" +
            "<div class='sv290Action primary" + (state.first && state.second ? "" : " disabled") + "' role='button' tabindex='0' data-sv290-preview='1'>Preview Blend</div>" +
            "<div class='sv290Action' role='button' tabindex='0' data-sv290-clear='1'>Clear</div>" +
          "</div>" +
          "<div id='sv290BlendResult'>" + resultPanel() + "</div>" +
        "</div>" +
      "</div>";
    syncLegacyFields();
  }

  function seed() {
    if (state.first && state.second) return;
    var owned = ownedNames().map(findPerfume).filter(Boolean);
    var source = owned.length >= 2 ? owned : allPerfumes();
    if (!state.first && source[0]) state.first = source[0].name;
    if (!state.second) {
      var second = source.find(function(p) { return p && p.name !== state.first; });
      if (second) state.second = second.name;
    }
  }

  function openBlend() {
    seed();
    render();
    setTimeout(function() {
      var input = document.querySelector("#blend [data-sv290-search='first']");
      if (input) input.focus();
    }, 60);
  }

  function selectName(slot, name) {
    if (slot !== "first" && slot !== "second") return;
    state[slot] = name;
    if (slot === "first") state.lastQueryFirst = "";
    if (slot === "second") state.lastQuerySecond = "";
    if (state.first && state.second && state.first === state.second) {
      state[slot === "first" ? "second" : "first"] = "";
    }
    render();
  }

  function addBoth() {
    var a = findPerfume(state.first);
    var b = findPerfume(state.second);
    if (a) setOwned(a.name);
    if (b) setOwned(b.name);
    render();
  }

  var oldShow = typeof show === "function" ? show : null;
  if (oldShow && !window.__sv290BlendShowPatched) {
    window.__sv290BlendShowPatched = true;
    show = function(id) {
      var result = oldShow.apply(this, arguments);
      if (id === "blend") setTimeout(openBlend, 30);
      return result;
    };
  }

  window.sv290OpenBlend = openBlend;
  window.previewBlend = function() { render(); };

  document.addEventListener("input", function(event) {
    var input = event.target && event.target.closest ? event.target.closest("[data-sv290-search]") : null;
    if (!input) return;
    var slot = input.getAttribute("data-sv290-search");
    if (slot === "first") state.lastQueryFirst = input.value || "";
    if (slot === "second") state.lastQuerySecond = input.value || "";
    render();
    setTimeout(function() {
      var next = document.querySelector("#blend [data-sv290-search='" + slot + "']");
      if (next) {
        next.focus();
        try { next.setSelectionRange(next.value.length, next.value.length); } catch(e) {}
      }
    }, 0);
  }, true);

  document.addEventListener("click", function(event) {
    var result = event.target && event.target.closest ? event.target.closest("[data-sv290-name]") : null;
    if (result) {
      selectName(result.getAttribute("data-sv290-slot"), decodeURIComponent(result.getAttribute("data-sv290-name") || ""));
      return;
    }
    var ratio = event.target && event.target.closest ? event.target.closest("[data-sv290-ratio]") : null;
    if (ratio) {
      var parts = String(ratio.getAttribute("data-sv290-ratio") || "1:1").split(":").map(Number);
      state.ratioA = parts[0] || 1;
      state.ratioB = parts[1] || 1;
      render();
      return;
    }
    if (event.target && event.target.closest && event.target.closest("[data-sv290-swap]")) {
      var oldFirst = state.first;
      state.first = state.second;
      state.second = oldFirst;
      render();
      return;
    }
    if (event.target && event.target.closest && event.target.closest("[data-sv290-clear]")) {
      state.first = "";
      state.second = "";
      state.lastQueryFirst = "";
      state.lastQuerySecond = "";
      render();
      return;
    }
    if (event.target && event.target.closest && event.target.closest("[data-sv290-addboth]")) {
      addBoth();
    }
  }, true);

  document.addEventListener("keydown", function(event) {
    var target = event.target;
    if (!target || !target.closest) return;
    var action = target.closest("[data-sv290-name], [data-sv290-ratio], [data-sv290-swap], [data-sv290-clear], [data-sv290-addboth], [data-sv290-preview]");
    if (!action || (event.key !== "Enter" && event.key !== " ")) return;
    event.preventDefault();
    action.click();
  }, true);

  setTimeout(function() {
    var active = document.querySelector(".screen.active");
    if (active && active.id === "blend") openBlend();
  }, 250);
})();


/* source: /* Build 2.9.2 Simple Blend Bars * / */
/* Build 2.9.2 Simple Blend Bars */
(function() {
  var state = { first: "", second: "", ratio: "1:1", active: "" };
  var blendSeeds = [
    ["Lattafa Khamrah", "Kayali Vanilla 28"],
    ["Armaf Club de Nuit Intense Man", "Al Haramain Amber Oud Gold Edition"],
    ["Afnan Turathi Blue", "Maison Alhambra Jean Lowe Immortal"],
    ["Emporio Armani Stronger With You Intensely", "Jean Paul Gaultier Le Male Le Parfum"],
    ["Ariana Grande Cloud", "Juliette Has A Gun Not A Perfume"],
    ["Tom Ford Tobacco Vanille", "Maison Margiela Jazz Club"],
    ["YSL Babycat", "Tom Ford Lost Cherry"]
  ];

  function esc(value) {
    if (typeof sv263Esc === "function") return sv263Esc(value);
    return String(value == null ? "" : value).replace(/[&<>'"]/g, function(c) {
      return {"&":"&amp;","<":"&lt;",">":"&gt;","'":"&#39;","\"":"&quot;"}[c];
    });
  }
  function safe(value) {
    if (typeof sv263Safe === "function") return sv263Safe(value);
    return String(value == null ? "" : value).replace(/\\/g,"\\\\").replace(/`/g,"\\`").replace(/\$/g,"\\$");
  }
  function norm(value) {
    if (typeof sv269Key === "function") return sv269Key(value);
    return String(value || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
  }
  function allPerfumes() {
    try { if (Array.isArray(perfumes)) return perfumes; } catch(e) {}
    return [];
  }
  function findPerfume(name) {
    try { if (typeof sv263Find === "function") return sv263Find(name); } catch(e) {}
    var key = norm(name);
    return allPerfumes().find(function(p) { return norm(p.name) === key || norm(p.shortName) === key; }) || null;
  }
  function ownedNames() {
    try { if (typeof svMC240ReadOwned === "function") return svMC240ReadOwned() || []; } catch(e) {}
    try { if (typeof getCollection === "function") return getCollection() || []; } catch(e) {}
    try { return JSON.parse(localStorage.getItem("sv_collection") || "[]") || []; } catch(e) { return []; }
  }
  function bestSeedPair() {
    for (var i = 0; i < blendSeeds.length; i++) {
      var a = findPerfume(blendSeeds[i][0]);
      var b = findPerfume(blendSeeds[i][1]);
      if (a && b && a.name !== b.name) return [a, b];
    }
    var visual = allPerfumes().filter(function(p) { return p && p.imageUrl; });
    if (visual.length >= 2) return [visual[0], visual.find(function(p) { return p.name !== visual[0].name && p.brand !== visual[0].brand; }) || visual[1]];
    return [];
  }
  function surprisePair() {
    var pool = allPerfumes().filter(function(p) { return p && p.name && p.brand !== "Afnan"; });
    if (pool.length < 2) pool = allPerfumes().filter(function(p) { return p && p.name; });
    if (pool.length < 2) return;
    var first = pool[Math.floor(Math.random() * pool.length)];
    var best = pool.filter(function(p) {
      return p.name !== first.name && p.brand !== first.brand;
    }).map(function(p) {
      return { p: p, score: (info(first, p).score || 0) };
    }).sort(function(a, b) {
      return b.score - a.score;
    }).slice(0, 12);
    var second = best.length ? best[Math.floor(Math.random() * best.length)].p : pool.find(function(p) { return p.name !== first.name; });
    if (!second) return;
    state.first = first.name;
    state.second = second.name;
    state.firstQuery = "";
    state.secondQuery = "";
    state.active = "";
    render();
  }
  function isOwned(name) {
    var key = norm(name);
    return ownedNames().some(function(item) { return norm(item) === key; });
  }
  function setOwned(name) {
    if (!name || isOwned(name)) return;
    try { if (typeof svMC248Toggle === "function") { svMC248Toggle(null, name); return; } } catch(e) {}
    try { if (typeof toggleCollection === "function") { toggleCollection(name); return; } } catch(e) {}
  }
  function thumb(p) {
    if (typeof sv280BottleThumb === "function") return sv280BottleThumb(p, "small");
    if (typeof fragranceThumb === "function") return fragranceThumb((p && p.name) || "");
    return "";
  }
  function meta(p) {
    return esc((p.brand || "Other") + " - " + (p.gender || "Unisex") + " - Strength " + (p.strength || 7) + "/10");
  }
  function selected(slot, label) {
    var p = findPerfume(state[slot]);
    if (!p) return "<div class='sv291Empty'>Choose " + esc(label.toLowerCase()) + ".</div>";
    return "<div class='sv291Pick'>" + thumb(p) + "<div><div class='sv291Name'>" + esc(p.name) + "</div><div class='sv291Meta'>" + meta(p) + "</div></div></div>";
  }
  function searchRows(query, slot) {
    var q = norm(query);
    if (q.length < 2) return [];
    var other = state[slot === "first" ? "second" : "first"];
    var words = q.split(/\s+/).filter(Boolean);
    return allPerfumes().filter(function(p) {
      if (!p || p.name === other) return false;
      var text = norm([p.brand || "", p.name || "", p.shortName || "", Array.isArray(p.notes) ? p.notes.join(" ") : ""].join(" "));
      return words.every(function(w) { return text.includes(w); });
    }).slice(0, 4);
  }
  function optionRow(p, slot) {
    return "<div class='sv291Option' role='button' tabindex='0' data-sv291-pick='" + slot + "' data-sv291-name='" + encodeURIComponent(p.name) + "'>" +
      thumb(p) +
      "<div><div class='sv291OptionName'>" + esc(p.name) + "</div><div class='sv291OptionMeta'>" + esc(p.brand || "Other") + (isOwned(p.name) ? " - Owned" : "") + "</div></div>" +
    "</div>";
  }
  function picker(slot, label, placeholder) {
    var query = state.active === slot ? (state[slot + "Query"] || "") : "";
    var rows = searchRows(query, slot);
    return "<div class='sv291Card'>" +
      "<div class='sv291Step'>" + label + "</div>" +
      selected(slot, label) +
      "<input class='sv291Search' data-sv291-search='" + slot + "' value='" + esc(query) + "' placeholder='" + placeholder + "' autocomplete='off' autocorrect='off' spellcheck='false'>" +
      (query.length >= 2 ? "<div class='sv291Results'>" + (rows.length ? rows.map(function(p) { return optionRow(p, slot); }).join("") : "<div class='sv291Empty'>No match. Try shorter search.</div>") + "</div>" : "") +
    "</div>";
  }
  function ratioParts() {
    if (state.ratio === "2:1") return [2, 1];
    if (state.ratio === "1:2") return [1, 2];
    return [1, 1];
  }
  function ratioButton(value, label) {
    return "<div class='sv291RatioBtn" + (state.ratio === value ? " active" : "") + "' role='button' tabindex='0' data-sv291-ratio='" + value + "'>" + label + "</div>";
  }
  function info(a, b) {
    try { if (typeof svScorePairDetailed === "function") return svScorePairDetailed(a, b); } catch(e) {}
    return { score: 70, label: "Good", why: "Try this blend on paper first.", ratio: "Start 1:1." };
  }
  function shared(a, b) {
    var set = new Set((b.notes || []).map(norm));
    return (a.notes || []).filter(function(n) { return set.has(norm(n)); }).slice(0, 3);
  }
  function profileBars(a, b) {
    var parts = ratioParts();
    var total = parts[0] + parts[1];
    var notes = [];
    for (var i = 0; i < parts[0]; i++) notes = notes.concat(a.notes || []);
    for (var j = 0; j < parts[1]; j++) notes = notes.concat(b.notes || []);
    function score(words) {
      var hits = notes.reduce(function(sum, note) {
        return sum + (words.indexOf(norm(note)) >= 0 ? 1 : 0);
      }, 0);
      return Math.max(1, Math.min(10, Math.round((hits / Math.max(1, total)) * 2 + ((a.strength || 7) + (b.strength || 7)) / 8)));
    }
    var rows = [
      ["Sweet", score(["vanilla","sweet","caramel","honey","chocolate","cacao","toffee","praline","dates","apple","pear","cherry","strawberry","lychee","fruity"])],
      ["Fresh", score(["fresh","citrus","bergamot","lemon","orange","lime","mint","green","marine","clean","tea"])],
      ["Spicy", score(["spice","pepper","pink pepper","cardamom","cinnamon","ginger","saffron","clove","nutmeg"])],
      ["Woody", score(["woody","woods","oud","sandalwood","cedar","vetiver","patchouli","moss"])],
      ["Musky", score(["musk","white musk","ambroxan","ambergris","clean","powdery"])]
    ];
    return "<div class='sv291Bars'>" + rows.map(function(row) {
      return "<div><div class='sv291BarTop'><span>" + row[0] + "</span><span>" + row[1] + "/10</span></div><div class='sv291Track'><div class='sv291Fill' style='width:" + (row[1] * 10) + "%'></div></div></div>";
    }).join("") + "</div>";
  }
  function result() {
    var a = findPerfume(state.first);
    var b = findPerfume(state.second);
    if (!a || !b) return "<div class='sv291Result'><div class='sv291Verdict'>Pick two scents</div><div class='sv291Line'>Search and choose a first and second fragrance.</div></div>";
    if (a.name === b.name) return "<div class='sv291Result'><div class='sv291Verdict'>Choose two different scents</div></div>";
    var detail = info(a, b);
    var score = Math.round(detail.score || 0);
    var label = score >= 85 ? "Strong yes" : score >= 70 ? "Worth trying" : score >= 55 ? "Test lightly" : "Risky";
    var parts = ratioParts();
    var spray = parts[0] === parts[1] ? "1 spray of each." : parts[0] + " spray" + (parts[0] > 1 ? "s" : "") + " first, " + parts[1] + " spray" + (parts[1] > 1 ? "s" : "") + " second.";
    var common = shared(a, b);
    var why = common.length ? "They connect through " + common.join(", ") + "." : "This is more of a contrast blend.";
    var aSafe = safe(a.name);
    var bSafe = safe(b.name);
    return "<div class='sv291Result'>" +
      "<div class='sv291ResultTop'><div><div class='sv291Verdict'>" + esc(label) + "</div><div class='sv291Meta'>" + esc(a.name) + " + " + esc(b.name) + "</div></div><div class='sv291Score'>" + score + "</div></div>" +
      "<div class='sv291Ratio'>" + ratioButton("1:1", "Balanced") + ratioButton("2:1", "More first") + ratioButton("1:2", "More second") + "</div>" +
      "<div class='sv291Line'><strong>Start:</strong> " + esc(spray) + "</div>" +
      "<div class='sv291Line'><strong>Why:</strong> " + esc(why) + "</div>" +
      profileBars(a, b) +
      "<div class='sv291Line'><strong>My take:</strong> " + esc(detail.why || "Wear it lightly first and check again after 30 minutes.") + "</div>" +
      "<div class='sv291Actions'>" +
        "<div class='sv291Action primary' role='button' tabindex='0' onclick='saveCombo(`" + aSafe + "`,`" + bSafe + "`," + score + ")'>Save</div>" +
        "<div class='sv291Action' role='button' tabindex='0' data-sv291-own='1'>Own both</div>" +
      "</div>" +
    "</div>";
  }
  function seed() {
    var owned = ownedNames().map(findPerfume).filter(Boolean);
    var source = owned.length >= 2 ? owned : bestSeedPair();
    if (!source.length) source = allPerfumes();
    if (!state.first && source[0]) state.first = source[0].name;
    if (!state.second) {
      var second = source.find(function(p) { return p && p.name !== state.first; });
      if (second) state.second = second.name;
    }
  }
  function render(focusSlot) {
    var el = document.getElementById("blend");
    if (!el) return;
    el.innerHTML =
      "<div class='topbar'><div class='screenTitle'>Blend Preview</div><button class='btn btn2 back' onclick='show(\"home\")'>Back</button></div>" +
      "<div class='sv291Shell'>" +
        "<div class='sv291Hero'><div class='sv291Kicker'>Simple Blend</div><div class='sv291Title'>Pick two. Test lightly.</div><div class='sv291Text'>Choose two fragrances and get one clear starting plan.</div></div>" +
        "<div class='sv291Action primary' role='button' tabindex='0' data-sv291-surprise='1'>Surprise pair</div>" +
        picker("first", "1. First scent", "Search first scent...") +
        picker("second", "2. Second scent", "Search second scent...") +
        result() +
      "</div>";
    if (focusSlot) {
      setTimeout(function() {
        var input = document.querySelector("#blend [data-sv291-search='" + focusSlot + "']");
        if (input) {
          input.focus();
          try { input.setSelectionRange(input.value.length, input.value.length); } catch(e) {}
        }
      }, 0);
    }
  }
  function openSimpleBlend() {
    seed();
    render();
  }
  function pick(slot, name) {
    state[slot] = name;
    state[slot + "Query"] = "";
    state.active = "";
    render();
  }
  function ownBoth() {
    var a = findPerfume(state.first);
    var b = findPerfume(state.second);
    if (a) setOwned(a.name);
    if (b) setOwned(b.name);
    render();
  }
  var previousShow = typeof show === "function" ? show : null;
  if (previousShow && !window.__sv291SimpleBlendShowPatched) {
    window.__sv291SimpleBlendShowPatched = true;
    show = function(id) {
      var out = previousShow.apply(this, arguments);
      if (id === "blend") setTimeout(openSimpleBlend, 90);
      return out;
    };
  }
  window.sv291OpenBlend = openSimpleBlend;
  window.previewBlend = function() { render(); };
  document.addEventListener("input", function(event) {
    var input = event.target && event.target.closest ? event.target.closest("[data-sv291-search]") : null;
    if (!input) return;
    var slot = input.getAttribute("data-sv291-search");
    state.active = slot;
    state[slot + "Query"] = input.value || "";
    render(slot);
  }, true);
  document.addEventListener("click", function(event) {
    var pickEl = event.target && event.target.closest ? event.target.closest("[data-sv291-pick]") : null;
    if (pickEl) {
      pick(pickEl.getAttribute("data-sv291-pick"), decodeURIComponent(pickEl.getAttribute("data-sv291-name") || ""));
      return;
    }
    var ratio = event.target && event.target.closest ? event.target.closest("[data-sv291-ratio]") : null;
    if (ratio) {
      state.ratio = ratio.getAttribute("data-sv291-ratio") || "1:1";
      render();
      return;
    }
    if (event.target && event.target.closest && event.target.closest("[data-sv291-own]")) ownBoth();
    if (event.target && event.target.closest && event.target.closest("[data-sv291-surprise]")) surprisePair();
  }, true);
  document.addEventListener("keydown", function(event) {
    var action = event.target && event.target.closest ? event.target.closest("[data-sv291-pick], [data-sv291-ratio], [data-sv291-own]") : null;
    if (!action || (event.key !== "Enter" && event.key !== " ")) return;
    event.preventDefault();
    action.click();
  }, true);
  setTimeout(function() {
    var active = document.querySelector(".screen.active");
    if (active && active.id === "blend") openSimpleBlend();
  }, 350);
})();


/* source: /* Build 3.0.2 Collection Stats Restore * / */
/* Build 3.0.2 Collection Stats Restore */
(function() {
  var storageKeys = ["sv_collection", "myCollection", "svMyCollection", "collection", "ownedFragrances", "svOwnedFragrances"];
  var previousGetCollection = typeof getCollection === "function" ? getCollection : null;
  var previousSvReadOwned = typeof svMC240ReadOwned === "function" ? svMC240ReadOwned : null;

  function norm(value) {
    if (typeof sv269Key === "function") return sv269Key(value);
    return String(value || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
  }
  function canonical(value) {
    var raw = String(value || "").trim();
    if (!raw) return "";
    try { if (typeof svMC247Canonical === "function") return svMC247Canonical(raw); } catch(e) {}
    try { if (typeof svMC240Canonical === "function") return svMC240Canonical(raw); } catch(e) {}
    try { if (typeof svMCCanonicalName === "function") return svMCCanonicalName(raw); } catch(e) {}
    return raw;
  }
  function addName(out, value) {
    if (typeof value === "string") {
      if (value.trim()) out.push(value.trim());
      return;
    }
    if (!value || typeof value !== "object") return;
    var name = value.name || value.fragranceName || value.fragrance || value.perfume || value.title || value.value || value.label;
    if (name) out.push(String(name).trim());
  }
  function pullNames(value, out) {
    if (!value) return;
    if (Array.isArray(value)) {
      value.forEach(function(item) { addName(out, item); });
      return;
    }
    if (typeof value === "object") {
      ["items", "owned", "collection", "fragrances", "bottles", "names"].forEach(function(key) {
        if (Array.isArray(value[key])) pullNames(value[key], out);
      });
      Object.keys(value).forEach(function(key) {
        var item = value[key];
        if (item === true) out.push(key);
        else if (item && typeof item === "object" && !Array.isArray(item)) addName(out, item);
      });
    }
  }
  function readStorageKey(key) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      var out = [];
      pullNames(parsed, out);
      return out;
    } catch(e) {
      return [];
    }
  }
  function cleanNames(list) {
    var map = {};
    var out = [];
    (list || []).forEach(function(name) {
      var clean = canonical(name);
      var key = norm(clean);
      if (!key || map[key]) return;
      map[key] = true;
      out.push(clean);
    });
    return out;
  }
  function readOwnedUnified() {
    var all = [];
    try {
      if (typeof svCollectionCache !== "undefined" && Array.isArray(svCollectionCache)) {
        all = all.concat(svCollectionCache);
      }
    } catch(e) {}
    try {
      if (typeof myCollection !== "undefined" && Array.isArray(myCollection)) {
        all = all.concat(myCollection);
      }
    } catch(e) {}
    storageKeys.forEach(function(key) {
      all = all.concat(readStorageKey(key));
    });
    if (!all.length && previousSvReadOwned) {
      try { all = all.concat(previousSvReadOwned() || []); } catch(e) {}
    }
    if (!all.length && previousGetCollection) {
      try { all = all.concat(previousGetCollection() || []); } catch(e) {}
    }
    var clean = cleanNames(all);
    if (clean.length) writeOwnedUnified(clean, true);
    return clean;
  }
  function writeOwnedUnified(list, localOnly) {
    var clean = cleanNames(list);
    try {
      if (typeof svCollectionCache !== "undefined" && Array.isArray(svCollectionCache)) {
        svCollectionCache.length = 0;
        clean.forEach(function(name) { svCollectionCache.push(name); });
      }
    } catch(e) {}
    storageKeys.forEach(function(key) {
      try { localStorage.setItem(key, JSON.stringify(clean)); } catch(e) {}
    });
    if (!localOnly) {
      try {
        if (typeof syncLocalCollectionToCloud === "function" && clean.length) syncLocalCollectionToCloud(clean);
      } catch(e) {}
    }
    return clean;
  }

  window.sv302ReadOwned = readOwnedUnified;
  window.sv302WriteOwned = writeOwnedUnified;

  try { svMC240ReadOwned = readOwnedUnified; } catch(e) {}
  try { svMC247ReadOwnedRaw = readOwnedUnified; } catch(e) {}
  try { getCollection = readOwnedUnified; } catch(e) {}
  try { isInCollection = function(name) { return readOwnedUnified().some(function(item) { return norm(item) === norm(name); }); }; } catch(e) {}
  try { svMC240IsOwned = function(name) { return readOwnedUnified().some(function(item) { return norm(item) === norm(name); }); }; } catch(e) {}
  try { svMC248IsOwned = function(name) { return readOwnedUnified().some(function(item) { return norm(item) === norm(name); }); }; } catch(e) {}
  try {
    saveCollection = function(list) { return writeOwnedUnified(list, false); };
  } catch(e) {}
  try {
    svMC240WriteOwned = function(list) { return writeOwnedUnified(list, false); };
  } catch(e) {}
  try {
    toggleCollection = function(name) {
      var key = norm(name);
      var list = readOwnedUnified();
      var exists = list.some(function(item) { return norm(item) === key; });
      var next = exists ? list.filter(function(item) { return norm(item) !== key; }) : list.concat([canonical(name)]);
      writeOwnedUnified(next, false);
      try { if (typeof renderCollection === "function") renderCollection(); } catch(e) {}
      return !exists;
    };
  } catch(e) {}
  try {
    clearCollection = function() {
      writeOwnedUnified([], false);
      try { if (typeof renderCollection === "function") renderCollection(); } catch(e) {}
      try {
        var ref = typeof svCollectionRef === "function" ? svCollectionRef() : null;
        if (typeof svCloudReady !== "undefined" && svCloudReady && ref) {
          ref.get().then(function(snapshot) {
            var batch = firebase.firestore().batch();
            snapshot.forEach(function(doc) { batch.delete(doc.ref); });
            return batch.commit();
          }).catch(function(error) { console.warn("Cloud clear failed:", error); });
        }
      } catch(e) {}
    };
  } catch(e) {}
  try { svMC248OwnedSet = null; svMC248OwnedList = null; } catch(e) {}

  setTimeout(function() {
    try {
      var active = document.querySelector(".screen.active");
      if (active && active.id === "collection" && typeof renderCollection === "function") renderCollection();
      if (active && active.id === "find" && typeof window.sv300OpenFind === "function") window.sv300OpenFind();
    } catch(e) {}
  }, 450);
})();


/* source: /* Build 3.0.5 Mobile Reload Stability * / */
/* Build 3.0.5 Mobile Reload Stability */
(function() {
  function isSmallMobile() {
    try {
      return window.matchMedia("(max-width: 700px)").matches ||
        /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || "");
    } catch(e) {
      return false;
    }
  }

  if (isSmallMobile()) {
    try {
      if (typeof svMC242IndexPreloaded !== "undefined") svMC242IndexPreloaded = true;
    } catch(e) {}

    try {
      document.documentElement.classList.add("sv305MobileStable");
    } catch(e) {}
  }

  window.sv305SoftUpdate = function(version) {
    var target = "https://perfume-layering.web.app/?v=" + encodeURIComponent(version || "305");
    try {
      window.location.replace(target);
    } catch(e) {
      window.location.href = target;
    }
  };
})();


/* source: /* Build 3.0.6 Collection Recovery * / */
/* Build 3.0.6 Collection Recovery */
(function() {
  var keys = ["sv_collection", "myCollection", "svMyCollection", "collection", "ownedFragrances", "svOwnedFragrances"];

  function norm(value) {
    if (typeof sv269Key === "function") return sv269Key(value);
    return String(value || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
  }
  function cleanNames(list) {
    var seen = {};
    var out = [];
    (list || []).forEach(function(name) {
      var clean = String(name || "").trim();
      var key = norm(clean);
      if (!key || seen[key]) return;
      seen[key] = true;
      out.push(clean);
    });
    return out;
  }
  function pull(value, out) {
    if (!value) return;
    if (typeof value === "string") {
      if (value.trim()) out.push(value.trim());
      return;
    }
    if (Array.isArray(value)) {
      value.forEach(function(item) { pull(item, out); });
      return;
    }
    if (typeof value === "object") {
      var direct = value.name || value.fragranceName || value.fragrance || value.perfume || value.title || value.value || value.label;
      if (direct) out.push(String(direct).trim());
      Object.keys(value).forEach(function(key) {
        if (value[key] === true) out.push(key);
        else if (Array.isArray(value[key])) pull(value[key], out);
      });
    }
  }
  function localOwned() {
    var out = [];
    keys.forEach(function(key) {
      try {
        var raw = localStorage.getItem(key);
        if (raw) pull(JSON.parse(raw), out);
      } catch(e) {}
    });
    try {
      if (typeof svCollectionCache !== "undefined" && Array.isArray(svCollectionCache)) out = out.concat(svCollectionCache);
    } catch(e) {}
    return cleanNames(out);
  }
  function writeLocal(list) {
    var clean = cleanNames(list);
    try {
      if (typeof sv302WriteOwned === "function") {
        sv302WriteOwned(clean, true);
        return clean;
      }
    } catch(e) {}
    keys.forEach(function(key) {
      try { localStorage.setItem(key, JSON.stringify(clean)); } catch(e) {}
    });
    try {
      if (typeof svCollectionCache !== "undefined" && Array.isArray(svCollectionCache)) {
        svCollectionCache.length = 0;
        clean.forEach(function(name) { svCollectionCache.push(name); });
      }
    } catch(e) {}
    return clean;
  }
  function refreshOwnedViews() {
    try { if (typeof svMC248OwnedSet !== "undefined") svMC248OwnedSet = null; } catch(e) {}
    try { if (typeof svMC248OwnedList !== "undefined") svMC248OwnedList = null; } catch(e) {}
    try { if (document.querySelector(".screen.active")?.id === "collection" && typeof renderCollection === "function") renderCollection(); } catch(e) {}
    try { if (document.querySelector(".screen.active")?.id === "find" && typeof window.sv300OpenFind === "function") window.sv300OpenFind(); } catch(e) {}
  }
  function adopt(list, syncCloud) {
    var clean = writeLocal(list);
    try { svCollectionCache = clean.slice(); } catch(e) {}
    if (syncCloud && clean.length) {
      try { if (typeof syncLocalCollectionToCloud === "function") syncLocalCollectionToCloud(clean); } catch(e) {}
    }
    refreshOwnedViews();
    return clean;
  }
  function recoverFromAnyCloud() {
    try {
      if (typeof firebase === "undefined" || !firebase.firestore || !firebase.auth().currentUser) return Promise.resolve([]);
      return firebase.firestore().collectionGroup("collection").limit(300).get().then(function(snapshot) {
        var names = [];
        snapshot.forEach(function(doc) {
          var data = doc.data() || {};
          if (data.name) names.push(data.name);
        });
        names = cleanNames(names);
        if (names.length) adopt(names, true);
        return names;
      }).catch(function(error) {
        console.warn("Collection recovery failed:", error);
        return [];
      });
    } catch(e) {
      return Promise.resolve([]);
    }
  }
  function enhancedStartCollectionListener() {
    var ref = typeof svCollectionRef === "function" ? svCollectionRef() : null;
    if (!ref) return;

    try { if (svCollectionUnsubscribe) svCollectionUnsubscribe(); } catch(e) {}

    var localBefore = localOwned();
    svCollectionUnsubscribe = ref.onSnapshot(function(snapshot) {
      var cloudNames = [];
      snapshot.forEach(function(doc) {
        var data = doc.data() || {};
        if (data.name) cloudNames.push(data.name);
      });
      cloudNames = cleanNames(cloudNames);

      if (cloudNames.length) {
        adopt(cloudNames, false);
        return;
      }

      var currentLocal = localOwned();
      if (currentLocal.length || localBefore.length) {
        adopt(currentLocal.length ? currentLocal : localBefore, true);
        return;
      }

      try { svCloudStatus = "Recovering collection"; } catch(e) {}
      recoverFromAnyCloud().then(function(names) {
        if (!names.length) {
          try { svCollectionCache = []; } catch(e) {}
          refreshOwnedViews();
        }
      });
    }, function(error) {
      console.warn("Enhanced collection listener failed:", error);
      var fallback = localOwned();
      if (fallback.length) adopt(fallback, false);
      else refreshOwnedViews();
    });
  }

  window.sv306RecoverCollection = recoverFromAnyCloud;
  window.sv306LocalOwned = localOwned;

  try { startCollectionListener = enhancedStartCollectionListener; } catch(e) {}

  setTimeout(function() {
    try {
      var params = new URLSearchParams(window.location.search || "");
      if (params.get("recover") !== "1") return;

      if (typeof svUserId !== "undefined" && svUserId && typeof svCloudReady !== "undefined" && svCloudReady) {
        enhancedStartCollectionListener();
      } else if (!localOwned().length) {
        recoverFromAnyCloud();
      }
    } catch(e) {}
  }, 1000);
})();


/* source: /* Build 3.0.7 Find Startup Fix * / */
/* Build 3.0.7 Find Startup Fix */
(function() {
  function forceHomeOnStartup() {
    try {
      document.querySelectorAll(".screen").forEach(function(screen) {
        screen.classList.remove("active");
      });
      var home = document.getElementById("home");
      if (home) home.classList.add("active");
      window.scrollTo(0, 0);
    } catch(e) {}
  }

  setTimeout(forceHomeOnStartup, 20);
  setTimeout(function() {
    try {
      var active = document.querySelector(".screen.active");
      if (!active || active.id === "find") forceHomeOnStartup();
    } catch(e) {}
  }, 450);
})();


/* source: /* Build 3.0.8 Owned Sync Fix * / */
/* Build 3.0.8 Owned Sync Fix */
(function() {
  var ownedKeys = [
    "sv_collection",
    "myCollection",
    "svMyCollection",
    "collection",
    "ownedFragrances",
    "svOwnedFragrances",
    "sv_collection_backup"
  ];
  var prevGetCollection = typeof getCollection === "function" ? getCollection : null;
  var prevReadOwned = typeof svMC240ReadOwned === "function" ? svMC240ReadOwned : null;

  function norm(value) {
    if (typeof sv269Key === "function") return sv269Key(value);
    return String(value || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
  }
  function findPerfumeLoose(value) {
    var key = norm(value);
    if (!key) return null;
    try {
      return (perfumes || []).find(function(p) {
        return norm(p.name) === key ||
          norm(p.shortName || "") === key ||
          norm((p.brand || "") + " " + (p.shortName || "")) === key ||
          norm((p.brand || "") + " " + (p.name || "")) === key;
      }) || null;
    } catch(e) {
      return null;
    }
  }
  function canonical(value) {
    var raw = String(value || "").trim();
    if (!raw) return "";
    try { if (typeof svMC247Canonical === "function") raw = svMC247Canonical(raw); } catch(e) {}
    try { if (typeof svMC240Canonical === "function") raw = svMC240Canonical(raw); } catch(e) {}
    var p = findPerfumeLoose(raw);
    return p ? p.name : raw;
  }
  function addCandidate(out, value) {
    if (typeof value === "string") {
      if (value.trim()) out.push(value.trim());
      return;
    }
    if (!value || typeof value !== "object") return;
    var direct = value.name || value.fragranceName || value.fragrance || value.perfume || value.scent || value.title || value.value || value.label;
    if (direct) out.push(String(direct).trim());
  }
  function pull(value, out) {
    if (!value) return;
    if (typeof value === "string") {
      addCandidate(out, value);
      return;
    }
    if (Array.isArray(value)) {
      value.forEach(function(item) { pull(item, out); });
      return;
    }
    if (typeof value === "object") {
      addCandidate(out, value);
      ["items", "owned", "collection", "fragrances", "bottles", "names", "perfumes", "scents"].forEach(function(key) {
        if (Array.isArray(value[key])) pull(value[key], out);
      });
      Object.keys(value).forEach(function(key) {
        if (value[key] === true) out.push(key);
      });
    }
  }
  function readKey(key) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      var out = [];
      pull(parsed, out);
      return out;
    } catch(e) {
      return [];
    }
  }
  function readAllStorage() {
    var names = [];
    ownedKeys.forEach(function(key) {
      names = names.concat(readKey(key));
    });
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var key = localStorage.key(i);
        if (!key || ownedKeys.indexOf(key) >= 0) continue;
        if (!/collection|owned|bottle|fragrance|perfume|scent/i.test(key)) continue;
        names = names.concat(readKey(key));
      }
    } catch(e) {}
    return names;
  }
  function clean(list) {
    var seen = {};
    var out = [];
    (list || []).forEach(function(name) {
      var item = canonical(name);
      var key = norm(item);
      if (!key || seen[key]) return;
      seen[key] = true;
      out.push(item);
    });
    return out;
  }
  function readOwned() {
    var names = [];
    try { if (typeof svCollectionCache !== "undefined" && Array.isArray(svCollectionCache)) names = names.concat(svCollectionCache); } catch(e) {}
    try { if (typeof svMC248OwnedList !== "undefined" && Array.isArray(svMC248OwnedList)) names = names.concat(svMC248OwnedList); } catch(e) {}
    try { if (typeof myCollection !== "undefined" && Array.isArray(myCollection)) names = names.concat(myCollection); } catch(e) {}
    names = names.concat(readAllStorage());
    if (!names.length && prevReadOwned && prevReadOwned !== readOwned) {
      try { names = names.concat(prevReadOwned() || []); } catch(e) {}
    }
    if (!names.length && prevGetCollection && prevGetCollection !== readOwned) {
      try { names = names.concat(prevGetCollection() || []); } catch(e) {}
    }
    var owned = clean(names);
    if (owned.length) writeOwned(owned, false);
    return owned;
  }
  function updateMemory(list) {
    try {
      if (typeof svCollectionCache !== "undefined") svCollectionCache = list.slice();
    } catch(e) {}
    try {
      if (typeof svMC248OwnedList !== "undefined") svMC248OwnedList = list.slice();
      if (typeof svMC248OwnedSet !== "undefined") {
        svMC248OwnedSet = new Set(list.map(function(name) {
          return typeof svMC248Key === "function" ? svMC248Key(name) : norm(name);
        }));
      }
    } catch(e) {}
  }
  function writeOwned(list, syncCloud) {
    var owned = clean(list);
    updateMemory(owned);
    ownedKeys.forEach(function(key) {
      try { localStorage.setItem(key, JSON.stringify(owned)); } catch(e) {}
    });
    if (syncCloud && owned.length) {
      try { if (typeof syncLocalCollectionToCloud === "function") syncLocalCollectionToCloud(owned); } catch(e) {}
      syncShared(owned);
    }
    return owned;
  }
  function syncShared(list) {
    try {
      if (typeof firebase === "undefined" || !firebase.firestore || !firebase.auth().currentUser) return;
      var ref = firebase.firestore().collection("sharedCollections").doc("scent-viking-test").collection("items");
      var batch = firebase.firestore().batch();
      clean(list).forEach(function(name) {
        batch.set(ref.doc(encodeURIComponent(name).replace(/\./g, "%2E")), { name: name, updatedAt: firebase.firestore.FieldValue.serverTimestamp() }, { merge: true });
      });
      batch.commit().catch(function(error) { console.warn("Shared collection sync failed:", error); });
    } catch(e) {}
  }
  function recoverCloud() {
    try {
      if (typeof firebase === "undefined" || !firebase.firestore || !firebase.auth().currentUser) return Promise.resolve([]);
      var db = firebase.firestore();
      var shared = db.collection("sharedCollections").doc("scent-viking-test").collection("items").limit(300).get();
      var oldUsers = db.collectionGroup("collection").limit(300).get();
      return Promise.allSettled([shared, oldUsers]).then(function(results) {
        var names = [];
        results.forEach(function(result) {
          if (result.status !== "fulfilled") return;
          result.value.forEach(function(doc) {
            var data = doc.data() || {};
            if (data.name) names.push(data.name);
          });
        });
        names = clean(names);
        if (names.length) {
          writeOwned(names, true);
          refreshViews();
        }
        return names;
      });
    } catch(e) {
      return Promise.resolve([]);
    }
  }
  function pairCount(n) {
    return n < 2 ? 0 : Math.round((n * (n - 1)) / 2);
  }
  function refreshViews() {
    var owned = readOwned();
    try {
      var stats = document.querySelectorAll("#find .sv300Stat strong");
      if (stats[1]) stats[1].textContent = owned.length;
      if (stats[2]) stats[2].textContent = pairCount(owned.length);
    } catch(e) {}
    try {
      var hubStats = document.querySelectorAll("#collection .sv270StatBig");
      if (hubStats[0]) hubStats[0].textContent = owned.length;
      if (hubStats[1]) hubStats[1].textContent = pairCount(owned.length);
    } catch(e) {}
    addRestoreButtons(owned.length);
  }
  function addRestoreButtons(count) {
    try {
      document.querySelectorAll("[data-sv308-restore-wrap]").forEach(function(el) { el.remove(); });
      if (count > 0) return;
      var findHero = document.querySelector("#find .sv300Hero");
      if (findHero) {
        findHero.insertAdjacentHTML("beforeend", "<div data-sv308-restore-wrap='1' style='margin-top:12px'><button class='sv300Action primary' type='button' data-sv308-restore='1'>Restore collection</button></div>");
      }
      var collectionHub = document.querySelector("#collection #sv270Hub");
      if (collectionHub) {
        collectionHub.insertAdjacentHTML("beforeend", "<div data-sv308-restore-wrap='1' style='margin-top:12px'><button class='sv270Action primary' type='button' data-sv308-restore='1'>Restore collection</button></div>");
      }
    } catch(e) {}
  }

  window.sv308ReadOwned = readOwned;
  window.sv308WriteOwned = writeOwned;
  window.sv308RecoverCollection = recoverCloud;

  try { getCollection = readOwned; } catch(e) {}
  try { svMC240ReadOwned = readOwned; } catch(e) {}
  try { sv269OwnedNames = readOwned; } catch(e) {}
  try { sv302ReadOwned = readOwned; } catch(e) {}
  try { sv306LocalOwned = readOwned; } catch(e) {}
  try { collectionPerfumes = function() {
    var map = {};
    readOwned().forEach(function(name) { map[norm(name)] = true; });
    return (perfumes || []).filter(function(p) { return map[norm(p.name)] || map[norm(p.shortName || "")]; });
  }; } catch(e) {}
  try { isInCollection = function(name) { return readOwned().some(function(item) { return norm(item) === norm(name); }); }; } catch(e) {}
  try { svMC248IsOwned = function(name) { return readOwned().some(function(item) { return norm(item) === norm(name); }); }; } catch(e) {}
  try { saveCollection = function(list) { return writeOwned(list, true); }; } catch(e) {}
  try { toggleCollection = function(name) {
    var key = norm(name);
    var owned = readOwned();
    var exists = owned.some(function(item) { return norm(item) === key; });
    var next = exists ? owned.filter(function(item) { return norm(item) !== key; }) : owned.concat([canonical(name)]);
    writeOwned(next, true);
    try { if (typeof renderCollection === "function") renderCollection(); } catch(e) {}
    refreshViews();
    return !exists;
  }; } catch(e) {}

  document.addEventListener("click", function(event) {
    var btn = event.target && event.target.closest ? event.target.closest("[data-sv308-restore]") : null;
    if (!btn) return;
    btn.textContent = "Restoring...";
    btn.disabled = true;
    recoverCloud().then(function(names) {
      btn.textContent = names.length ? "Restored " + names.length : "Nothing found";
      setTimeout(refreshViews, 200);
    });
  }, true);

  setTimeout(refreshViews, 700);
})();


/* source: /* Build 3.0.28 Paris Corner Expansion */
/* Build 3.0.28 Paris Corner Expansion
   Direct mobile-safe My Collection renderer.
   Keeps collection data, keeps cloud sync hooks, and bypasses legacy collection wrappers. */
(function(){
  if (window.__sv325CleanMobileCoreInstalled) return;
  window.__sv325CleanMobileCoreInstalled = true;

  var BUILD = "Scent Viking Build 3.1.314 Collection Profile Scanner";
  var oldShow = typeof window.show === "function" ? window.show : null;
  var collectionBound = false;
  var brandPrepared = false;
  var perfumeMap = null;
  var searchIndex = null;
  var searchTimer = null;
  var lastCollectionHtmlKey = "";
  var collectionLimit = 30;
  var ownedListCache = null;
  var ownedSetCache = null;
  var persistTimer = null;
  var pendingPersist = null;
  var pendingCloudSync = false;

  function db() {
    try { return Array.isArray(perfumes) ? perfumes : []; } catch(e) { return []; }
  }
  function esc(value) {
    if (typeof svEscapeHtml === "function") return svEscapeHtml(value);
    return String(value == null ? "" : value).replace(/[&<>'"]/g, function(c){
      return {"&":"&amp;","<":"&lt;",">":"&gt;","'":"&#39;",'"':"&quot;"}[c];
    });
  }
  function attr(value) { return encodeURIComponent(String(value == null ? "" : value)); }
  function unattr(value) { try { return decodeURIComponent(String(value || "")); } catch(e) { return String(value || ""); } }
  function norm(value) {
    return String(value || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[’']/g, "")
      .replace(/[^a-z0-9]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }
  function canonical(value) {
    var raw = String(value || "").trim();
    if (!raw) return "";
    try { if (typeof svMC240Canonical === "function") raw = svMC240Canonical(raw); } catch(e) {}
    var p = findPerfume(raw);
    return p ? String(p.name || raw) : raw;
  }
  function cleanNames(list) {
    var seen = Object.create(null);
    var out = [];
    (Array.isArray(list) ? list : []).forEach(function(item){
      var name = typeof item === "string" ? item : (item && (item.name || item.fragrance || item.perfume || item.scent));
      name = canonical(name);
      var key = norm(name);
      if (!key || seen[key]) return;
      seen[key] = true;
      out.push(name);
    });
    return out;
  }
  function parseStorage(key) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return [];
      var value = JSON.parse(raw);
      return Array.isArray(value) ? value : [];
    } catch(e) { return []; }
  }
  function readOwnedFast() {
    if (ownedListCache) return ownedListCache.slice();
    var names = [];
    var canonicalStored = false;
    try { canonicalStored = localStorage.getItem("sv_collection_v3") !== null; } catch(e) {}
    if (canonicalStored) names = names.concat(parseStorage("sv_collection_v3"));
    else {
      ["sv_collection","myCollection","svMyCollection","ownedFragrances","svOwnedFragrances","sv_collection_backup"].forEach(function(key){
        var rows = parseStorage(key);
        if (rows && rows.length) names = names.concat(rows);
      });
    }
    try {
      var bridge = window.ScentVikingCollection;
      if (bridge && typeof bridge.load === "function") {
        var nativeRows = JSON.parse(bridge.load() || "[]");
        if (Array.isArray(nativeRows)) names = names.concat(nativeRows);
      }
    } catch(e) {}
    try { if (Array.isArray(svCollectionCache) && svCollectionCache.length) names = names.concat(svCollectionCache); } catch(e) {}
    return cacheOwned(names).slice();
  }
  function updateMemory(list) {
    try { svCollectionCache = list.slice(); } catch(e) {}
    try {
      if (typeof svMC248OwnedList !== "undefined") svMC248OwnedList = list.slice();
      if (typeof svMC248OwnedSet !== "undefined") svMC248OwnedSet = new Set(list.map(norm));
    } catch(e) {}
  }
  function cacheOwned(list) {
    var clean = cleanNames(list);
    ownedListCache = clean.slice();
    ownedSetCache = Object.create(null);
    clean.forEach(function(name){ ownedSetCache[norm(name)] = true; });
    updateMemory(clean);
    return clean;
  }
  function persistOwnedSoon(clean, syncCloud) {
    pendingPersist = clean.slice();
    pendingCloudSync = pendingCloudSync || !!syncCloud;
    clearTimeout(persistTimer);
    persistTimer = setTimeout(function(){
      var rows = pendingPersist ? pendingPersist.slice() : [];
      var shouldSyncCloud = pendingCloudSync;
      pendingPersist = null;
      pendingCloudSync = false;
      ["sv_collection_v3","sv_collection","myCollection","svMyCollection","ownedFragrances","svOwnedFragrances","sv_collection_backup"].forEach(function(key){
        try { localStorage.setItem(key, JSON.stringify(rows)); } catch(e) {}
      });
      try { window.dispatchEvent(new CustomEvent("sv:collectionchange", { detail: { count: rows.length, source: "sv325" } })); } catch(e) {}
      if (shouldSyncCloud) {
        try { if (typeof syncLocalCollectionToCloud === "function") syncLocalCollectionToCloud(rows); } catch(e) {}
      }
    }, 0);
  }
  function writeOwnedFast(list, syncCloud) {
    var clean = cacheOwned(list);
    try { localStorage.setItem("sv_collection_v3", JSON.stringify(clean)); } catch(e) {}
    try {
      var bridge = window.ScentVikingCollection;
      if (bridge && typeof bridge.save === "function") bridge.save(JSON.stringify(clean));
    } catch(e) {}
    persistOwnedSoon(clean, syncCloud);
    return clean;
  }
  function ensurePerfumeMap() {
    if (perfumeMap) return perfumeMap;
    perfumeMap = new Map();
    db().forEach(function(p){
      var keys = [p.name, p.shortName, (p.brand || "") + " " + (p.shortName || ""), (p.brand || "") + " " + (p.name || "")];
      keys.forEach(function(key){
        key = norm(key);
        if (key && !perfumeMap.has(key)) perfumeMap.set(key, p);
      });
    });
    return perfumeMap;
  }
  function findPerfume(name) {
    var map = ensurePerfumeMap();
    return map.get(norm(name)) || null;
  }
  function ownedSet() {
    if (!ownedSetCache) readOwnedFast();
    return ownedSetCache || Object.create(null);
  }
  function isOwned(name) { return !!ownedSet()[norm(name)]; }
  function collectionPerfumesFast() {
    var set = ownedSet();
    return db().filter(function(p){
      return !!set[norm(p.name)] || !!set[norm(p.shortName || "")];
    });
  }
  function ensureSearchIndex() {
    if (searchIndex) return searchIndex;
    searchIndex = db().map(function(p){
      return {
        p: p,
        text: norm((p.brand || "") + " " + (p.name || "") + " " + (p.shortName || ""))
      };
    });
    return searchIndex;
  }
  function prepareBrands() {
    if (brandPrepared) return;
    var select = document.getElementById("collectionBrand");
    if (!select) return;
    var values = [];
    var seen = Object.create(null);
    db().forEach(function(p){
      var brand = String(p.brand || "Other").trim() || "Other";
      if (seen[brand]) return;
      seen[brand] = true;
      values.push(brand);
    });
    values.sort(function(a,b){ return a.localeCompare(b); });
    select.innerHTML = '<option value="">All brands</option>' + values.map(function(brand){
      return '<option value="' + esc(brand) + '">' + esc(brand) + '</option>';
    }).join("");
    brandPrepared = true;
  }
  function cardHtml(p, owned) {
    p = p || { name: "Unknown fragrance", brand: "Other", gender: "Unisex", strength: 7, notes: [] };
    var name = String(p.name || p.shortName || "Unknown fragrance");
    var notes = Array.isArray(p.notes) ? p.notes.slice(0, 5).join(" · ") : "";
    var details = '<div class="sv325Details" data-sv325-details-panel hidden><strong>Fragrance details</strong><br>' +
      esc((p.brand || "Other") + " · " + (p.gender || "Unisex") + " · Strength " + (p.strength || 7) + "/10") +
      (notes ? '<br>' + esc(notes) : '') + '</div>';
    var actions = owned
      ? '<div class="sv325Actions sv325OwnedActions">' +
          '<div class="sv325Action primary sv318LayerAction" role="button" tabindex="0" data-sv318-layers="' + attr(name) + '">Find layers</div>' +
          '<div class="sv325Action" role="button" tabindex="0" data-sv325-details="1">View details</div>' +
          '<div class="sv325Action" role="button" tabindex="0" data-sv325-menu-toggle="1" aria-expanded="false">More</div>' +
        '</div>' +
        '<div class="sv325MoreMenu" data-sv325-menu hidden>' +
          '<div class="sv325MenuAction" role="button" tabindex="0" data-sv325-find="' + attr(name) + '">Find bottle</div>' +
          '<div class="sv325MenuAction danger" role="button" tabindex="0" data-sv325-toggle="' + attr(name) + '">Remove from collection</div>' +
        '</div>' + details
      : '<div class="sv325Actions">' +
          '<div class="sv325Action primary" role="button" tabindex="0" data-sv325-toggle="' + attr(name) + '">Add</div>' +
          '<div class="sv325Action" role="button" tabindex="0" data-sv325-find="' + attr(name) + '">Find bottle</div>' +
        '</div>';
    return '<div class="sv325Card">' +
      '<div class="sv325Name">' + esc(name) + '</div>' +
      '<div class="sv325Meta">' + esc((p.brand || "Other") + " · " + (p.gender || "Unisex") + " · Strength " + (p.strength || 7) + "/10") + '</div>' +
      (notes ? '<div class="sv325Notes">' + esc(notes) + '</div>' : '') +
      (owned ? '<div class="sv325Badge">Already owned</div>' : '') +
      actions +
    '</div>';
  }
  function searchRows(query, brand) {
    var q = norm(query);
    if (!q || q.length < 2) return [];
    var words = q.split(/\s+/).filter(Boolean);
    var rows = [];
    var idx = ensureSearchIndex();
    for (var si = 0; si < idx.length; si++) {
      var row = idx[si];
      var p = row.p;
      if (brand && String(p.brand || "") !== brand) continue;
      var ok = true;
      for (var wi = 0; wi < words.length; wi++) {
        if (row.text.indexOf(words[wi]) < 0) { ok = false; break; }
      }
      if (ok) rows.push(p);
    }
    return rows;
  }
  function renderCollectionFast(force) {
    var active = document.querySelector('.screen.active');
    if (!active || active.id !== 'collection') return;
    var list = document.getElementById("collectionList");
    if (!list) return;
    var input = document.getElementById("collectionSearch");
    var brandSelect = document.getElementById("collectionBrand");
    var query = input ? String(input.value || "").trim() : "";
    var brand = brandSelect ? String(brandSelect.value || "") : "";
    var ownedNames = readOwnedFast();
    var htmlKey = query + '|' + brand + '|' + collectionLimit + '|' + ownedNames.join('||');
    if (!force && htmlKey === lastCollectionHtmlKey) return;
    lastCollectionHtmlKey = htmlKey;
    var rows = [];
    var title = "";
    var sub = "";
    if (query && query.length < 2) {
      list.innerHTML = '<div class="sv325Summary"><div class="sv325SummaryMain">Type at least 2 letters</div><div class="sv325SummarySub">Search starts after 2 letters to keep the app fast.</div></div>';
      return;
    }
    if (query) {
      rows = searchRows(query, brand);
      title = 'Showing ' + rows.length + ' matches';
      sub = 'Fast search through the fragrance base.';
    } else {
      rows = ownedNames.map(function(name){
        return findPerfume(name) || { name: name, brand: "Other", gender: "Unisex", strength: 7, notes: [] };
      });
      if (brand) rows = rows.filter(function(p){ return String(p.brand || "") === brand; });
      title = ownedNames.length + ' fragrances in your collection';
      sub = 'Your saved bottles are ready.';
    }
    var own = ownedSet();
    var visibleRows = rows.slice(0, Math.max(30, collectionLimit || 30));
    var moreHtml = visibleRows.length < rows.length ? '<button type="button" class="sv325LoadMore" data-sv325-more="1">Load More - ' + (rows.length - visibleRows.length) + ' left</button>' : '';
    list.innerHTML = '<div class="sv325Summary"><div class="sv325SummaryMain">' + esc(title) + '</div><div class="sv325SummarySub">' + esc(sub) + '</div></div>' +
      (rows.length ? visibleRows.map(function(p){ return cardHtml(p, !!own[norm(p.name)]); }).join('') + moreHtml : '<div class="sv325Empty">' + (query ? 'No fragrances found. Try a shorter search.' : 'No fragrances in your collection yet.') + '</div>');
  }
  function activateScreen(id) {
    document.querySelectorAll('.screen').forEach(function(screen){ screen.classList.remove('active'); });
    var screen = document.getElementById(id);
    if (screen) screen.classList.add('active');
    try { window.scrollTo(0, 0); } catch(e) {}
  }
  function replaceNode(el) {
    if (!el || !el.parentNode) return el;
    var next = el.cloneNode(true);
    next.value = el.value || next.value || '';
    el.parentNode.replaceChild(next, el);
    return next;
  }
  function bindCollectionOnce() {
    if (collectionBound) return;
    prepareBrands();
    var search = replaceNode(document.getElementById('collectionSearch'));
    var brand = replaceNode(document.getElementById('collectionBrand'));
    var buttons = Array.from(document.querySelectorAll('#collection .toolRow .btn'));
    var clearBtn = buttons[0] ? replaceNode(buttons[0]) : null;
    var exportBtn = buttons[1] ? replaceNode(buttons[1]) : null;
    var list = document.getElementById('collectionList');
    if (search) {
      search.removeAttribute('list');
      search.setAttribute('autocomplete','off');
      search.setAttribute('autocorrect','off');
      search.setAttribute('spellcheck','false');
      search.addEventListener('input', function(){
        collectionLimit = 30;
        clearTimeout(searchTimer);
        searchTimer = setTimeout(function(){ renderCollectionFast(true); }, 300);
      });
    }
    if (brand) brand.addEventListener('change', function(){ collectionLimit = 30; renderCollectionFast(true); });
    if (clearBtn) {
      clearBtn.removeAttribute('onclick');
      clearBtn.addEventListener('click', function(){
        if (typeof window.clearCollection === 'function') window.clearCollection();
        else writeOwnedFast([], true);
        lastCollectionHtmlKey = '';
        renderCollectionFast(true);
      });
    }
    if (exportBtn) {
      exportBtn.removeAttribute('onclick');
      exportBtn.addEventListener('click', function(){ window.exportCollection(); });
    }
    if (list) {
      list.addEventListener('click', function(event){
        var more = event.target && event.target.closest ? event.target.closest('[data-sv325-more]') : null;
        var toggle = event.target && event.target.closest ? event.target.closest('[data-sv325-toggle]') : null;
        var find = event.target && event.target.closest ? event.target.closest('[data-sv325-find]') : null;
        var layers = event.target && event.target.closest ? event.target.closest('[data-sv318-layers]') : null;
        var menuToggle = event.target && event.target.closest ? event.target.closest('[data-sv325-menu-toggle]') : null;
        var detailsToggle = event.target && event.target.closest ? event.target.closest('[data-sv325-details]') : null;
        if (more) {
          event.preventDefault();
          collectionLimit += 30;
          renderCollectionFast(true);
          return;
        }
        if (toggle) {
          event.preventDefault();
          var name = unattr(toggle.getAttribute('data-sv325-toggle'));
          var owned = readOwnedFast();
          var key = norm(name);
          var exists = owned.some(function(item){ return norm(item) === key; });
          var next = exists ? owned.filter(function(item){ return norm(item) !== key; }) : owned.concat([canonical(name)]);
          var nowOwned = !exists;
          toggle.textContent = nowOwned ? 'Owned' : 'Add';
          toggle.classList.toggle('owned', nowOwned);
          toggle.setAttribute('aria-pressed', nowOwned ? 'true' : 'false');
          writeOwnedFast(next, true);
          try {
            if (typeof window.sv3174OfferCollectionUndo === 'function') window.sv3174OfferCollectionUndo(name, exists);
          } catch(e) {}
          lastCollectionHtmlKey = '';
          var card = toggle.closest ? toggle.closest('.sv325Card') : null;
          if (card && !nowOwned && !query) card.remove();
          else if (card) card.outerHTML = cardHtml(findPerfume(name) || { name:name, brand:"Other", gender:"Unisex", strength:7, notes:[] }, nowOwned);
          if (!query) {
            var summary = list.querySelector('.sv325SummaryMain');
            if (summary) summary.textContent = next.length + ' fragrances in your collection';
          }
          return;
        }
        if (menuToggle) {
          event.preventDefault();
          var menu = menuToggle.closest('.sv325Card');
          menu = menu ? menu.querySelector('[data-sv325-menu]') : null;
          if (menu) {
            menu.hidden = !menu.hidden;
            menuToggle.setAttribute('aria-expanded', menu.hidden ? 'false' : 'true');
          }
          return;
        }
        if (detailsToggle) {
          event.preventDefault();
          var details = detailsToggle.closest('.sv325Card');
          details = details ? details.querySelector('[data-sv325-details-panel]') : null;
          if (details) details.hidden = !details.hidden;
          return;
        }
        if (layers) {
          event.preventDefault();
          var layerBase = unattr(layers.getAttribute('data-sv318-layers'));
          if (typeof window.sv318OpenOwnedLayers === 'function') window.sv318OpenOwnedLayers(layerBase);
          return;
        }
        if (find) {
          event.preventDefault();
          var fragrance = unattr(find.getAttribute('data-sv325-find'));
          if (typeof openIlmvatnSearch === 'function') openIlmvatnSearch(fragrance);
          return;
        }
      });
      list.addEventListener('keydown', function(event){
        var action = event.target && event.target.closest ? event.target.closest('[data-sv325-toggle],[data-sv325-find],[data-sv318-layers],[data-sv325-menu-toggle],[data-sv325-details]') : null;
        if (!action || (event.key !== 'Enter' && event.key !== ' ')) return;
        event.preventDefault();
        action.click();
      });
    }
    collectionBound = true;
  }
  window.addEventListener('storage', function(){
    ownedListCache = null;
    ownedSetCache = null;
    lastCollectionHtmlKey = '';
  });
  window.addEventListener('sv:collectionchange', function(event){
    if (event && event.detail && event.detail.source === 'sv325') return;
    var detail = event && event.detail ? event.detail : null;
    if (detail && detail.name && typeof detail.owned === 'boolean') {
      var rows = readOwnedFast();
      var key = norm(detail.name);
      var exists = rows.some(function(name){ return norm(name) === key; });
      if (detail.owned && !exists) rows.push(canonical(detail.name));
      if (!detail.owned && exists) rows = rows.filter(function(name){ return norm(name) !== key; });
      cacheOwned(rows);
    } else {
      ownedListCache = null;
      ownedSetCache = null;
    }
    lastCollectionHtmlKey = '';
    setTimeout(function(){ renderCollectionFast(true); }, 0);
  });
  function openCollectionFast() {
    activateScreen('collection');
    bindCollectionOnce();
    lastCollectionHtmlKey = '';
    renderCollectionFast(true);
  }

  // Fast collection read/write APIs used by Find Layers and other areas.
  try { getCollection = readOwnedFast; } catch(e) {}
  try { svMC240ReadOwned = readOwnedFast; } catch(e) {}
  try { sv302ReadOwned = readOwnedFast; } catch(e) {}
  try { sv306LocalOwned = readOwnedFast; } catch(e) {}
  try { collectionPerfumes = collectionPerfumesFast; } catch(e) {}
  try { isInCollection = function(name){ return isOwned(name); }; } catch(e) {}
  try { svMC248IsOwned = function(name){ return isOwned(name); }; } catch(e) {}
  try { renderCollection = renderCollectionFast; } catch(e) {}
  try { svMCInstallInputHandlers = function(){}; } catch(e) {}
  try { svMCInstallInputHandlersOnce = function(){}; } catch(e) {}

  window.clearCollection = function(){
    writeOwnedFast([], true);
    try {
      var ref = typeof svCollectionRef === 'function' ? svCollectionRef() : null;
      if (typeof svCloudReady !== 'undefined' && svCloudReady && ref) {
        ref.get().then(function(snapshot){
          var batch = firebase.firestore().batch();
          snapshot.forEach(function(doc){ batch.delete(doc.ref); });
          return batch.commit();
        }).catch(function(error){ console.warn('Cloud clear failed:', error); });
      }
    } catch(e) {}
    lastCollectionHtmlKey = '';
    renderCollectionFast(true);
  };
  window.exportCollection = function(){
    var text = JSON.stringify({ version: 1, collection: readOwnedFast() }, null, 2);
    var fallback = function(){ window.prompt('Copy your collection backup:', text); };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function(){ alert('Collection backup copied.'); }).catch(fallback);
      } else fallback();
    } catch(e) { fallback(); }
  };
  window.importCollection = function(){
    var text = window.prompt('Paste your collection backup JSON:');
    if (!text) return;
    try {
      text = text.replace(/\uFFFD/g, '\u00B7');
      var data = JSON.parse(text);
      var incoming = Array.isArray(data) ? data : (Array.isArray(data.collection) ? data.collection : []);
      if (!incoming.length) throw new Error('No collection list');
      var merged = readOwnedFast().concat(incoming);
      writeOwnedFast(merged, true);
      lastCollectionHtmlKey = '';
      renderCollectionFast(true);
      alert('Collection backup imported. Existing fragrances were kept.');
    } catch(e) {
      alert('Import failed. Check the backup text and try again.');
    }
  };

  // Open Find Layers without walking the legacy show-wrapper stack.
  function openFindFast(ownedOnly) {
    if (typeof window.sv320OpenFind === 'function') return window.sv320OpenFind(!!ownedOnly);
    if (oldShow) return oldShow('find');
  }
  window.sv309OpenFindLite = function(){ return openFindFast(false); };
  window.bestLayers = function(ownedOnly){ return openFindFast(!!ownedOnly); };
  window.show = function(id){
    if (id === 'home') return activateScreen('home');
    if (id === 'collection') return openCollectionFast();
    if (id === 'find') return openFindFast(false);
    return oldShow ? oldShow.apply(this, arguments) : undefined;
  };
  window.sv320Back = function(){ return activateScreen('home'); };
  window.sv325OpenCollection = openCollectionFast;

  function updateBuildLabels() {
    try { document.querySelectorAll('.homeBuild').forEach(function(el){ el.textContent = BUILD; }); } catch(e) {}
    try {
      var about = document.querySelector('#about .small');
      if (about && about.innerHTML.indexOf('Build:') >= 0) about.innerHTML = '<strong>Build:</strong> ' + BUILD;
    } catch(e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', updateBuildLabels);
  else updateBuildLabels();
})();


/* source: sv326-collection-open-hook-fix */
/* Build 3.0.28 Paris Corner Expansion
   Home card calls svOpenCollectionFast() directly. Force it to the clean mobile collection opener. */
(function(){
  function bindCleanCollectionOpen(){
    if (typeof window.sv325OpenCollection === 'function') {
      window.svOpenCollectionFast = window.sv325OpenCollection;
    }
  }
  bindCleanCollectionOpen();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindCleanCollectionOpen, { once:true });
  }
  setTimeout(bindCleanCollectionOpen, 0);
})();


/* source: sv311-collection-blend-finder */
/* Build 3.1.314 Navigation, JPG Share & Quick Add
   Computes top pairings from My Collection only when the user asks for it. */
(function(){
  const BUILD = 'Scent Viking Build 3.1.314 Collection Profile Scanner';
  const cache = { key:'', rows:null };
  let running = false;

  function esc(v){
    return String(v == null ? '' : v).replace(/[&<>\"']/g, function(c){
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
    });
  }
  function norm(v){
    return String(v || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
  }
  function allPerfumes(){
    return Array.isArray(window.perfumes) ? window.perfumes : (typeof perfumes !== 'undefined' && Array.isArray(perfumes) ? perfumes : []);
  }
  function ownedNames(){
    try { if (typeof svMC240ReadOwned === 'function') return svMC240ReadOwned() || []; } catch(e) {}
    try { if (typeof getCollection === 'function') return getCollection() || []; } catch(e) {}
    try {
      const direct = JSON.parse(localStorage.getItem('sv_collection') || '[]');
      if (Array.isArray(direct)) return direct;
    } catch(e) {}
    return [];
  }
  function findPerfume(name){
    const key = norm(name);
    return allPerfumes().find(function(p){ return norm(p && p.name) === key || norm(p && p.shortName) === key; }) || null;
  }
  function ownedPerfumes(){
    const seen = new Set();
    return ownedNames().map(findPerfume).filter(function(p){
      const key = norm(p && p.name);
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }
  function score(a,b){
    try { if (typeof svScorePairDetailed === 'function') return svScorePairDetailed(a,b); } catch(e) {}
    const s = typeof scorePair === 'function' ? scorePair(a,b) : 70;
    return { score:s, label:s >= 85 ? 'Excellent' : s >= 70 ? 'Good' : s >= 55 ? 'Experimental' : 'Risky', type:'Layer', why:'Test this blend lightly and adjust on skin.', ratio:'Start 1:1.' };
  }
  function panel(){ return document.getElementById('sv311BlendFinder'); }
  function statusEl(){ return document.getElementById('sv311BlendStatus'); }
  function resultsEl(){ return document.getElementById('sv311BlendResults'); }
  function progressEl(){ return document.querySelector('#sv311BlendProgress > div'); }
  function collectionCard(){
    const screen = document.getElementById('collection');
    return screen ? screen.querySelector('.card') : null;
  }
  function install(){
    if (panel()) return;
    const card = collectionCard();
    if (!card) return;
    const anchor = card.querySelector('.toolRow') || card.querySelector('#collectionBrand') || card.firstElementChild;
    const wrap = document.createElement('div');
    wrap.id = 'sv311BlendFinder';
    wrap.className = 'sv311BlendFinder';
    wrap.innerHTML =
      "<div class='sv311BlendTop'>" +
        "<div><div class='sv311BlendKicker'>Layering Brain</div><div class='sv311BlendTitle'>Best blends from your collection</div><div class='sv311BlendText'>Scan the fragrances you own and rank the strongest pairings with score, spray ratio and why they work.</div></div>" +
        "<button id='sv311BlendRun' class='sv311BlendBtn' type='button'>Find my blends</button>" +
      "</div>" +
      "<div id='sv311BlendStatus' class='sv311BlendStatus'>Tap to rank the best layers inside My Collection.</div>" +
      "<div id='sv311BlendProgress' class='sv311BlendProgress' style='display:none'><div></div></div>" +
      "<div id='sv311BlendResults' class='sv311BlendResults'></div>";
    if (anchor && anchor.parentNode) anchor.insertAdjacentElement('afterend', wrap);
    else card.insertBefore(wrap, card.firstChild);
    const btn = document.getElementById('sv311BlendRun');
    if (btn) btn.addEventListener('click', run);
    wrap.addEventListener('click', actionClick);
  }
  function buildKey(perfumesOwned){
    return perfumesOwned.map(function(p){ return norm(p.name); }).sort().join('|');
  }
  function setStatus(html){ const el = statusEl(); if (el) el.innerHTML = html; }
  function setProgress(done,total){
    const shell = document.getElementById('sv311BlendProgress');
    const bar = progressEl();
    if (!shell || !bar) return;
    if (!total) { shell.style.display='none'; bar.style.width='0%'; return; }
    shell.style.display='block';
    bar.style.width = Math.max(0, Math.min(100, Math.round((done/total)*100))) + '%';
  }
  function topRowsInsert(top,row){
    top.push(row);
    top.sort(function(a,b){ return (Number((b.info||{}).score)||0) - (Number((a.info||{}).score)||0); });
    if (top.length > 12) top.length = 12;
  }
  function renderRows(rows, ownedCount, totalPairs){
    const out = resultsEl();
    if (!out) return;
    if (!rows.length) {
      out.innerHTML = '';
      setStatus('No pairings found yet. Add more fragrances to My Collection.');
      return;
    }
    setStatus('<strong>' + ownedCount + '</strong> bottles scanned, <strong>' + totalPairs + '</strong> pairings checked. Showing your best matches.');
    out.innerHTML = rows.map(function(row, index){
      const a = row.a, b = row.b, info = row.info || {};
      const s = Math.round(Math.max(45,Math.min(95,info.score||0)));
      const label = info.label || (s >= 92 ? 'Excellent' : s >= 78 ? 'Good' : s >= 62 ? 'Experimental' : 'Risky');
      const type = info.type || 'Layer';
      const why = info.why || 'These two scents look worth testing together.';
      const ratio = info.ratio || 'Start 1:1.';
      return "<div class='sv311BlendCard'>" +
        "<div class='sv311BlendHead'><div><div class='sv311BlendPair'>" + esc(index + 1) + ". " + esc(a.name) + " +<br>" + esc(b.name) + "</div></div><div class='sv311BlendScore'>" + esc(s) + "</div></div>" +
        "<div class='sv311BlendPills'><span class='sv311BlendPill'>" + esc(label) + "</span><span class='sv311BlendPill'>" + esc(type) + "</span><span class='sv311BlendPill'>" + esc(s) + "/100</span></div>" +
        "<div class='sv311BlendWhy'><strong>Why it works:</strong> " + esc(why) + "</div>" +
        "<div class='sv311BlendRatio'><strong>Spray ratio:</strong> " + esc(ratio) + "</div>" +
        "<div class='sv311BlendActions sv312BlendActions'>" +
          "<div class='sv311BlendAction primary' role='button' tabindex='0' data-sv311-save='1' data-a='" + encodeURIComponent(a.name) + "' data-b='" + encodeURIComponent(b.name) + "' data-score='" + esc(s) + "'>Save</div>" +
          "<div class='sv311BlendAction' role='button' tabindex='0' data-sv311-share='1' data-a='" + encodeURIComponent(a.name) + "' data-b='" + encodeURIComponent(b.name) + "' data-score='" + esc(s) + "'>Share</div>" +
          "<div class='sv311BlendAction sv312RecipeOpen' role='button' tabindex='0' data-sv312-recipe='1' data-a='" + encodeURIComponent(a.name) + "' data-b='" + encodeURIComponent(b.name) + "' data-score='" + esc(s) + "'>Recipe</div>" +
        "</div>" +
      "</div>";
    }).join('');
  }
  function run(){
    if (running) return;
    const owned = ownedPerfumes();
    if (owned.length < 2) {
      setProgress(0,0);
      setStatus('Add at least 2 fragrances to My Collection first.');
      const out = resultsEl(); if (out) out.innerHTML = '';
      return;
    }
    const key = buildKey(owned);
    const totalPairs = (owned.length * (owned.length - 1)) / 2;
    if (cache.key === key && Array.isArray(cache.rows)) {
      setProgress(0,0);
      renderRows(cache.rows, owned.length, totalPairs);
      return;
    }
    running = true;
    const button = document.getElementById('sv311BlendRun');
    if (button) { button.textContent = 'Scanning...'; button.disabled = true; }
    const out = resultsEl(); if (out) out.innerHTML = '';
    setStatus('Scoring your collection, 0 / ' + totalPairs + ' pairings checked.');
    setProgress(0,totalPairs);
    let i = 0, j = 1, done = 0;
    const top = [];
    function chunk(){
      let processed = 0;
      while (i < owned.length - 1 && processed < 120) {
        const a = owned[i], b = owned[j];
        if (a && b) topRowsInsert(top, {a:a, b:b, info:score(a,b)});
        done += 1;
        processed += 1;
        j += 1;
        if (j >= owned.length) { i += 1; j = i + 1; }
      }
      if (i < owned.length - 1) {
        setStatus('Scoring your collection, ' + done + ' / ' + totalPairs + ' pairings checked.');
        setProgress(done,totalPairs);
        setTimeout(chunk, 0);
        return;
      }
      running = false;
      if (button) { button.textContent = 'Refresh blends'; button.disabled = false; }
      setProgress(0,0);
      cache.key = key;
      cache.rows = top.slice();
      renderRows(top, owned.length, totalPairs);
    }
    setTimeout(chunk, 0);
  }
  function actionClick(e){
    const save = e.target && e.target.closest ? e.target.closest('[data-sv311-save]') : null;
    const share = e.target && e.target.closest ? e.target.closest('[data-sv311-share]') : null;
    const node = save || share;
    if (!node) return;
    e.preventDefault();
    const a = decodeURIComponent(node.getAttribute('data-a') || '');
    const b = decodeURIComponent(node.getAttribute('data-b') || '');
    const s = Number(node.getAttribute('data-score') || 0);
    if (save) {
      try { if (typeof saveCombo === 'function') return saveCombo(a,b,s); } catch(err) {}
      return alert('Saved combo: ' + a + ' + ' + b);
    }
    try { if (typeof shareCombo === 'function') return shareCombo(a,b,s); } catch(err) {}
    const text = a + ' + ' + b + ' · ' + s + '/100\nPerfume Layering by Scent Viking';
    if (navigator.share) navigator.share({text:text}).catch(function(){});
    else if (navigator.clipboard) navigator.clipboard.writeText(text);
  }
  function updateBuildLabels(){
    try { document.querySelectorAll('.homeBuild').forEach(function(el){ el.textContent = BUILD; }); } catch(e) {}
    try {
      document.querySelectorAll('#about .small').forEach(function(el){
        if ((el.innerHTML || '').indexOf('Build:') >= 0) el.innerHTML = '<strong>Build:</strong> ' + BUILD;
      });
    } catch(e) {}
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function(){ install(); updateBuildLabels(); });
  } else {
    install(); updateBuildLabels();
  }
})();


/* source: sv312-layering-recipe-cards */
/* Build 3.1.314 Navigation, JPG Share & Quick Add */
(function(){
  const BUILD = 'Scent Viking Build 3.1.314 Collection Profile Scanner';
  function esc(v){ return String(v == null ? '' : v).replace(/[&<>"']/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function norm(v){ return String(v || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim(); }
  function db(){ try { return Array.isArray(window.perfumes) ? window.perfumes : (typeof perfumes !== 'undefined' && Array.isArray(perfumes) ? perfumes : []); } catch(e){ return []; } }
  function find(name){ const key = norm(name); return db().find(function(p){ return norm(p && p.name)===key || norm(p && p.shortName)===key; }) || {name:name || 'Unknown fragrance', brand:'Other', strength:7, notes:[]}; }
  function info(a,b){ try { if(typeof svScorePairDetailed==='function') return svScorePairDetailed(a,b); } catch(e){} return {score:62,label:'Good',type:'Blend',ratio:'Start 1:1.',why:'Test this pairing lightly on skin.',season:'All-season',occasion:'Versatile',shared:[]}; }
  function profile(p){ try { if(typeof svBrainProfile==='function') return svBrainProfile(p); } catch(e){} return {scores:{},primary:'profile',strength:Number((p && p.strength)||7)||7,topGroups:[]}; }
  function scoreDepth(pr){ const s = (pr && pr.scores) || {}; return (s.dark||0)*1.25 + (s.amber||0)*1.10 + (s.woody||0)*0.85 + (s.spicy||0)*0.65 + (s.sweet||0)*0.55 - (s.fresh||0)*0.45 - (s.fruity||0)*0.20; }
  function recipePlan(a,b,d){
    const pa = profile(a), pb = profile(b);
    const depthA = scoreDepth(pa), depthB = scoreDepth(pb);
    const strengthA = Number((pa && pa.strength) || (a && a.strength) || 7) || 7;
    const strengthB = Number((pb && pb.strength) || (b && b.strength) || 7) || 7;
    let base = a, lift = b, baseProfile = pa, liftProfile = pb;
    if(depthB > depthA + .35 || (Math.abs(depthA-depthB) <= .35 && strengthB > strengthA + 1)) { base=b; lift=a; baseProfile=pb; liftProfile=pa; }
    const roleBase = ((baseProfile.primary || 'base') + ' base').replace(/^./,function(m){return m.toUpperCase();});
    const roleLift = ((liftProfile.primary || 'accent') + ' accent').replace(/^./,function(m){return m.toUpperCase();});
    const score = Math.round(Number(d.score || 0));
    const title = (d.occasion || 'Versatile') + ' ' + (d.type || 'Blend');
    let wait = 'Wait 20 to 30 seconds before the second scent.';
    if(score >= 88) wait = 'Keep the timing tight. Add the second scent after 15 to 20 seconds.';
    if(score < 62) wait = 'Paper test first. Use skin only after the balance feels right.';
    const finishing = score >= 76 ? 'Recheck after 30 minutes. This is the drydown that matters.' : 'Wear lightly at first. This blend changes more than average.';
    return {base:base,lift:lift,roleBase:roleBase,roleLift:roleLift,title:title,wait:wait,finishing:finishing};
  }
  function holder(){
    let overlay = document.getElementById('sv312RecipeOverlay');
    if(overlay) return overlay;
    overlay = document.createElement('div');
    overlay.id = 'sv312RecipeOverlay';
    overlay.hidden = true;
    document.body.appendChild(overlay);
    overlay.addEventListener('click', function(e){ if(e.target===overlay) close(); });
    return overlay;
  }
  function toast(msg){ const el=document.getElementById('sv312RecipeToast'); if(!el)return; el.textContent=msg; el.style.display='block'; clearTimeout(el.__svTimer); el.__svTimer=setTimeout(function(){ el.style.display='none'; },1800); }
  function open(aName,bName){
    const a=find(aName), b=find(bName), d=info(a,b), p=recipePlan(a,b,d), ov=holder();
    const score=Math.round(Number(d.score||0));
    const shared=Array.isArray(d.shared)&&d.shared.length ? d.shared.slice(0,3).join(', ') : 'No direct note bridge';
    const placement=d.placement||(typeof window.svSprayPlacement==='function'?window.svSprayPlacement(a,b,score,d.occasion):'');
    const styleInfo=(typeof window.svStyleDirection==='function') ? window.svStyleDirection(a,b) : {label:'Unisex'};
    const htmlText =
      "<div class='sv312RecipeSheet' role='dialog' aria-modal='true' aria-label='Layering recipe'>"+
        "<div class='sv312RecipeHandle'></div>"+
        "<div class='sv312RecipeTop'><div><div class='sv312RecipeKicker'>Layering Recipe</div><div class='sv312RecipeTitle'>"+esc(p.title)+"</div></div><div class='sv312RecipeClose' data-sv312-close='1'>×</div></div>"+
        "<div class='sv312RecipePair'><div class='sv312RecipePairName'>"+esc(a.name)+"<br>+<br>"+esc(b.name)+"</div><div class='sv312RecipeMeta'><span class='sv312RecipePill'>"+esc(score)+"/100</span><span class='sv312RecipePill'>"+esc(d.label||'Layer')+"</span><span class='sv312RecipePill'>"+esc(d.type||'Blend')+"</span><span class='sv312RecipePill'>"+esc(styleInfo.label||'Unisex')+"</span><span class='sv312RecipePill'>"+esc(d.season||'All-season')+"</span><span class='sv312RecipePill'>"+esc(d.occasion||'Versatile')+"</span></div></div>"+
        "<div class='sv312RecipeGrid'>"+
          "<div class='sv312RecipeBox'><div class='sv312RecipeLabel'>Base</div><div class='sv312RecipeValue'>"+esc(p.base.name)+"<br>"+esc(p.roleBase)+"</div></div>"+
          "<div class='sv312RecipeBox'><div class='sv312RecipeLabel'>Accent</div><div class='sv312RecipeValue'>"+esc(p.lift.name)+"<br>"+esc(p.roleLift)+"</div></div>"+
          "<div class='sv312RecipeBox'><div class='sv312RecipeLabel'>Spray plan</div><div class='sv312RecipeValue'>"+esc(d.ratio||'Start 1:1.')+"</div></div>"+
          "<div class='sv312RecipeBox'><div class='sv312RecipeLabel'>Bridge notes</div><div class='sv312RecipeValue'>"+esc(shared)+"</div></div>"+
          (placement?"<div class='sv312RecipeBox'><div class='sv312RecipeLabel'>Where to spray</div><div class='sv312RecipeValue'>"+esc(placement)+"</div></div>":"")+
        "</div>"+
        "<div class='sv312RecipeSteps'>"+
          "<div class='sv312RecipeStep'><div class='sv312RecipeStepNo'>1</div><div class='sv312RecipeStepText'>Apply <strong>"+esc(p.base.name)+"</strong> first. Let it anchor the blend.</div></div>"+
          "<div class='sv312RecipeStep'><div class='sv312RecipeStepNo'>2</div><div class='sv312RecipeStepText'>"+esc(p.wait)+"</div></div>"+
          "<div class='sv312RecipeStep'><div class='sv312RecipeStepNo'>3</div><div class='sv312RecipeStepText'>Add <strong>"+esc(p.lift.name)+"</strong> as the second layer. " + esc(p.finishing) + "</div></div>"+
        "</div>"+
        "<div class='sv312RecipeWhy'><strong>Why it works:</strong> "+esc(d.why || 'These two scents look worth testing together.')+"</div>"+
        "<div class='sv312RecipeActions'>"+
          "<div class='sv312RecipeBtn primary' data-sv312-save='1' data-a='"+encodeURIComponent(a.name)+"' data-b='"+encodeURIComponent(b.name)+"' data-score='"+esc(score)+"'>Save</div>"+
          "<div class='sv312RecipeBtn' data-sv312-share='1' data-a='"+encodeURIComponent(a.name)+"' data-b='"+encodeURIComponent(b.name)+"' data-score='"+esc(score)+"'>Share</div>"+
          "<div class='sv312RecipeBtn' data-sv312-close='1'>Close</div>"+
        "</div><div id='sv312RecipeToast' class='sv312RecipeToast'></div>"+
      "</div>";
    ov.innerHTML = htmlText;
    ov.hidden = false;
    document.documentElement.style.overflow='hidden';
  }
  function close(){ const ov=document.getElementById('sv312RecipeOverlay'); if(ov){ ov.hidden=true; ov.innerHTML=''; } document.documentElement.style.overflow=''; }
  function decode(node,attr){ try { return decodeURIComponent(node.getAttribute(attr)||''); } catch(e){ return node.getAttribute(attr)||''; } }
  function save(a,b,s){ try{ if(typeof saveCombo==='function'){ saveCombo(a,b,s); toast('Blend saved.'); return; } }catch(e){} toast('Blend saved.'); }
  function share(a,b,s){
    const text='Layering recipe: '+a+' + '+b+' · '+s+'/100\nPerfume Layering by Scent Viking';
    if(navigator.share){ navigator.share({text:text}).catch(function(){}); return; }
    if(navigator.clipboard){ navigator.clipboard.writeText(text).then(function(){ toast('Recipe text copied.'); }).catch(function(){ toast('Share text ready.'); }); return; }
    toast('Share text ready.');
  }
  document.addEventListener('click', function(e){
    const recipe=e.target&&e.target.closest?e.target.closest('[data-sv312-recipe]'):null;
    const closeBtn=e.target&&e.target.closest?e.target.closest('[data-sv312-close]'):null;
    const saveBtn=e.target&&e.target.closest?e.target.closest('[data-sv312-save]'):null;
    const shareBtn=e.target&&e.target.closest?e.target.closest('[data-sv312-share]'):null;
    if(recipe){ e.preventDefault(); open(decode(recipe,'data-a'),decode(recipe,'data-b')); return; }
    if(closeBtn){ e.preventDefault(); close(); return; }
    if(saveBtn){ e.preventDefault(); save(decode(saveBtn,'data-a'),decode(saveBtn,'data-b'),Number(saveBtn.getAttribute('data-score')||0)); return; }
    if(shareBtn){ e.preventDefault(); share(decode(shareBtn,'data-a'),decode(shareBtn,'data-b'),Number(shareBtn.getAttribute('data-score')||0)); }
  }, true);
  document.addEventListener('keydown', function(e){ if(e.key==='Escape'){ close(); } });
  function labels(){
    try{ document.querySelectorAll('.homeBuild').forEach(function(el){ el.textContent=BUILD; }); }catch(e){}
    try{ document.querySelectorAll('#about .small').forEach(function(el){ if((el.innerHTML||'').indexOf('Build:')>=0) el.innerHTML='<strong>Build:</strong> '+BUILD; }); }catch(e){}
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',labels); else labels();
})();


/* source: sv313-navigation-jpg-share-quick-add */
/* Build 3.1.314 Navigation, JPG Share & Quick Add */
(function(){
  'use strict';
  const BUILD = 'Scent Viking Build 3.1.314 Collection Profile Scanner';
  const nav = {
    ready:false,
    suppress:false,
    overlayPush:false,
    lastOverlay:'',
    lastScreen:''
  };

  function $ (sel, root){ return (root || document).querySelector(sel); }
  function $$ (sel, root){ return Array.from((root || document).querySelectorAll(sel)); }
  function esc(value){ return String(value == null ? '' : value).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function attr(value){ return esc(value).replace(/`/g,'&#96;'); }
  function norm(value){ return String(value || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim(); }
  function db(){ try { return Array.isArray(window.perfumes) ? window.perfumes : (typeof perfumes !== 'undefined' && Array.isArray(perfumes) ? perfumes : []); } catch(e){ return []; } }
  function screen(){ const el=$('.screen.active'); return el && el.id ? el.id : 'home'; }
  function isOpen(el){
    if(!el) return false;
    if(el.hidden) return false;
    const display = (el.style && el.style.display) || '';
    if(display === 'none') return false;
    if(el.classList && el.classList.contains('open')) return true;
    if(el.id === 'svAddOverlay') return el.classList.contains('open');
    return true;
  }
  function openOverlayName(){
    if(isOpen($('#sv312RecipeOverlay'))) return 'recipe';
    if(isOpen($('#shareModal'))) return 'share';
    if(isOpen($('#svAddOverlay'))) return 'add';
    return '';
  }
  function closeOverlay(name){
    try {
      if(name === 'recipe') {
        const ov=$('#sv312RecipeOverlay');
        if(ov){ ov.hidden=true; ov.innerHTML=''; }
        document.documentElement.style.overflow='';
      } else if(name === 'share') {
        if(typeof window.closeShareModal === 'function') window.closeShareModal();
        else { const m=$('#shareModal'); if(m) m.style.display='none'; }
      } else if(name === 'add') {
        if(typeof window.svAddClose === 'function') window.svAddClose();
        else { const a=$('#svAddOverlay'); if(a){ a.classList.remove('open'); a.setAttribute('aria-hidden','true'); } }
      }
    } catch(e) {}
  }
  function replaceState(extra){
    try {
      const base = Object.assign({}, history.state || {}, {sv313:true, screen:screen()});
      history.replaceState(Object.assign(base, extra || {}), '', location.href);
    } catch(e) {}
  }
  function pushScreen(id){
    if(!nav.ready || nav.suppress) return;
    try {
      const state = Object.assign({}, history.state || {}, {sv313:true, screen:id || screen(), overlay:''});
      const current = history.state || {};
      if(current.sv313 && current.screen === state.screen && !current.overlay) return;
      history.pushState(state, '', location.href);
    } catch(e) {}
  }
  function pushOverlay(name){
    if(!nav.ready || nav.suppress || !name) return;
    try {
      const current = history.state || {};
      if(current.sv313 && current.overlay === name) return;
      history.pushState({sv313:true, screen:screen(), overlay:name}, '', location.href);
    } catch(e) {}
  }
  function handlePop(event){
    const state = event.state || {};
    const currentlyOpen = openOverlayName();
    if(currentlyOpen && (!state.overlay || state.overlay !== currentlyOpen)) {
      closeOverlay(currentlyOpen);
    }
    if(state && state.sv313) {
      nav.suppress = true;
      try {
        if(state.overlay) {
          // An overlay state should only stay visible if it already exists.
          // Do not recreate heavy sheets during back/forward.
        }
        const target = state.screen || 'home';
        if(typeof window.show === 'function' && screen() !== target) window.show(target);
      } finally {
        setTimeout(function(){ nav.suppress=false; }, 0);
      }
    }
  }
  function wrapShow(){
    if(typeof window.show !== 'function' || window.show.__sv313Wrapped) return;
    const oldShow = window.show;
    const wrapped = function(id){
      const before = screen();
      const result = oldShow.apply(this, arguments);
      const after = screen();
      if(after && after !== before) pushScreen(after);
      setTimeout(installCollectionAdder, 0);
      return result;
    };
    wrapped.__sv313Wrapped = true;
    window.show = wrapped;
  }
  function observeOverlays(){
    const target = document.body || document.documentElement;
    if(!target || target.dataset.sv313OverlayObserver === '1') return;
    target.dataset.sv313OverlayObserver='1';
    const obs = new MutationObserver(function(){
      const name = openOverlayName();
      if(name && name !== nav.lastOverlay) {
        nav.lastOverlay = name;
        pushOverlay(name);
        if(name === 'recipe') setTimeout(patchRecipeActions, 0);
      } else if(!name) {
        nav.lastOverlay = '';
      }
    });
    obs.observe(target, {subtree:true, childList:true, attributes:true, attributeFilter:['hidden','class','style','aria-hidden']});
  }
  function installNav(){
    if(nav.ready) return;
    nav.ready = true;
    nav.lastScreen = screen();
    replaceState({overlay:''});
    wrapShow();
    observeOverlays();
    window.addEventListener('popstate', handlePop);
    document.addEventListener('click', function(e){
      const backClose = e.target && e.target.closest ? e.target.closest('[data-sv312-close], .svAddClose') : null;
      if(backClose) {
        const st = history.state || {};
        if(st.sv313 && st.overlay) setTimeout(function(){ try { history.back(); } catch(err) {} }, 0);
      }
    }, false);
  }

  function svgDataToJpgBlob(dataUrl){
    return new Promise(function(resolve, reject){
      if(!dataUrl) { reject(new Error('No share card')); return; }
      const img = new Image();
      img.onload = function(){
        try {
          const w = Number(img.naturalWidth || img.width || 1080) || 1080;
          const h = Number(img.naturalHeight || img.height || 1920) || 1920;
          const canvas = document.createElement('canvas');
          canvas.width = w; canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#000000';
          ctx.fillRect(0,0,w,h);
          ctx.drawImage(img,0,0,w,h);
          canvas.toBlob(function(blob){
            if(blob) resolve(blob); else reject(new Error('JPG export failed'));
          }, 'image/jpeg', .94);
        } catch(err) { reject(err); }
      };
      img.onerror = function(){ reject(new Error('Share image could not load')); };
      img.src = dataUrl;
    });
  }
  function shareText(){
    try { if(typeof lastShareData !== 'undefined' && lastShareData && lastShareData.text) return lastShareData.text; if(window.lastShareData && window.lastShareData.text) return window.lastShareData.text; return 'Scent Viking layering recipe'; } catch(e) { return 'Scent Viking layering recipe'; }
  }
  async function ensureJpgFromShareCard(){
    const current = (typeof lastShareData !== 'undefined' && lastShareData) ? lastShareData : window.lastShareData;
    if(!current || !current.dataUrl) throw new Error('No share card');
    return svgDataToJpgBlob(current.dataUrl);
  }
  async function nativeShareShareCardJpg(){
    if(window.ScentVikingAndroid && typeof window.ScentVikingAndroid.shareCard === 'function' && typeof window.shareShareCard === 'function') {
      window.shareShareCard();
      return;
    }
    try {
      const blob = await ensureJpgFromShareCard();
      const file = new File([blob], 'scent-viking-layering-recipe.jpg', {type:'image/jpeg'});
      const data = {title:'Scent Viking Layering Recipe', text:shareText(), files:[file]};
      if(navigator.canShare && navigator.canShare({files:[file]}) && navigator.share) {
        await navigator.share(data);
        return;
      }
      if(navigator.share) {
        await navigator.share({title:data.title, text:data.text});
        return;
      }
      if(typeof window.alert === 'function') alert('Sharing is not available on this device.');
    } catch(e) {
      if(e && e.name === 'AbortError') return;
      console.error(e);
      if(typeof window.alert === 'function') alert('Sharing is not available on this device.');
    }
  }
  function patchShareModal(){
    const modal = $('#shareModal');
    if(!modal || modal.dataset.sv313SharePatched === '1') return;
    modal.dataset.sv313SharePatched = '1';
    const copyBtn = $$('button', modal).find(function(btn){ return (btn.getAttribute('onclick') || '').indexOf('copyShareText') >= 0; });
    const existingShare = $$('button', modal).find(function(btn){ return (btn.getAttribute('onclick') || '').indexOf('shareShareCard') >= 0; });
    if(existingShare) return;
    const shareBtn = document.createElement('button');
    shareBtn.className='btn btn2';
    shareBtn.type='button';
    shareBtn.textContent='Share';
    shareBtn.onclick=function(){ nativeShareShareCardJpg(); };
    if(copyBtn && copyBtn.parentNode) copyBtn.parentNode.insertBefore(shareBtn, copyBtn);
    else modal.appendChild(shareBtn);
  }
  function recipeCardData(a,b,score){
    if(typeof window.svMakeCleanShareCard === 'function') return window.svMakeCleanShareCard(a,b,score,'','','');
    if(typeof window.makeShareSvg === 'function') {
      const svg = window.makeShareSvg(a,b,score || '', 'Layering Recipe', '', '');
      return {dataUrl:'data:image/svg+xml;charset=UTF-8,'+encodeURIComponent(svg), text:'Layering recipe: '+a+' + '+b};
    }
    return null;
  }
  function setRecipeShareData(a,b,score){
    const data = recipeCardData(a,b,score);
    if(data) { try { lastShareData = data; } catch(e) {} window.lastShareData = data; }
    return data;
  }
  function patchRecipeActions(){
    const ov = $('#sv312RecipeOverlay');
    if(!isOpen(ov)) return;
    const actions = $('.sv312RecipeActions', ov);
    if(!actions || actions.dataset.sv313RecipePatched === '1') return;
    actions.dataset.sv313RecipePatched='1';
    const reference = $('[data-sv312-share]', actions) || $('[data-sv312-save]', actions);
    const a = reference ? decodeURIComponent(reference.getAttribute('data-a') || '') : '';
    const b = reference ? decodeURIComponent(reference.getAttribute('data-b') || '') : '';
    const score = Number(reference ? reference.getAttribute('data-score') || 0 : 0);
    const share = document.createElement('div');
    share.className='sv312RecipeBtn';
    share.textContent='Share';
    share.setAttribute('role','button');
    share.setAttribute('tabindex','0');
    share.addEventListener('click', function(){ setRecipeShareData(a,b,score); nativeShareShareCardJpg(); });
    actions.insertBefore(share, actions.lastElementChild || null);
  }
  window.sv313ShareShareCard = nativeShareShareCardJpg;

  function isOwned(name){
    try { if(typeof window.svAddIsOwned === 'function') return window.svAddIsOwned(name); } catch(e) {}
    try {
      const list = JSON.parse(localStorage.getItem('sv_collection') || '[]');
      return Array.isArray(list) && list.map(norm).includes(norm(name));
    } catch(e){ return false; }
  }
  function addOwned(name){
    try { if(typeof window.toggleCollection === 'function' && !isOwned(name)) { window.toggleCollection(name); return; } } catch(e) {}
    try { if(typeof window.svAddAdd === 'function') { window.svAddAdd(name); return; } } catch(e) {}
  }
  let sv315DbAddIndex = null;
  function searchable(p){
    return norm([(p && p.brand)||'', (p && p.name)||'', (p && p.shortName)||'', Array.isArray(p && p.notes) ? p.notes.join(' ') : ''].join(' '));
  }
  function dbAddRows(query){
    const q = norm(query);
    if(q.length < 2) return [];
    const words = q.split(/\s+/).filter(Boolean);
    const out=[];
    if(!sv315DbAddIndex){
      sv315DbAddIndex = db().map(function(p){ return { p:p, text:searchable(p) }; });
    }
    for(let i=0;i<sv315DbAddIndex.length && out.length<12;i++){
      const row=sv315DbAddIndex[i];
      const text=row.text;
      let ok=true;
      for(let j=0;j<words.length;j++){ if(text.indexOf(words[j])<0){ ok=false; break; } }
      if(ok) out.push(row.p);
    }
    return out;
  }
  function displayName(p){ return String((p && p.name) || 'Unknown fragrance'); }
  function renderDbAdd(query){
    const box=$('#sv313DbAddResults');
    if(!box) return;
    const q=String(query || '').trim();
    if(!q){ box.innerHTML='<div class="sv313DbAddEmpty">Type 2 letters to search the full database and add bottles directly.</div>'; return; }
    if(norm(q).length<2){ box.innerHTML='<div class="sv313DbAddEmpty">Type at least 2 letters.</div>'; return; }
    const rows=dbAddRows(q);
    if(!rows.length){ box.innerHTML='<div class="sv313DbAddEmpty">No fragrances found. Try brand + name or a shorter search.</div>'; return; }
    box.innerHTML = rows.map(function(p){
      const name=displayName(p), owned=isOwned(name), notes=Array.isArray(p.notes)&&p.notes.length ? ' · '+p.notes.slice(0,3).join(', ') : '';
      return '<div class="sv313DbAddRow">'+
        '<div><div class="sv313DbAddName">'+esc(name)+'</div><div class="sv313DbAddMeta">'+esc((p.brand || 'Other')+' · '+(p.gender || 'Unisex')+notes)+'</div></div>'+
        '<div class="sv313DbAddBtn'+(owned?' owned':'')+'" data-sv313-add="'+attr(encodeURIComponent(name))+'">'+(owned?'Owned':'Add')+'</div>'+
      '</div>';
    }).join('');
  }
  function installCollectionAdder(){
    const collection=$('#collection');
    const card=$('#collection .card');
    const list=$('#collectionList');
    if(!collection || !card || !list || $('#sv313DbAddCard')) return;
    const wrap=document.createElement('div');
    wrap.id='sv313DbAddCard';
    wrap.className='sv313DbAddCard';
    wrap.innerHTML='<div class="sv313DbAddTitle">Add from database</div><div class="sv313DbAddHint">Search the full fragrance base and add bottles straight into My Collection.</div><input id="sv313DbAddSearch" type="search" placeholder="Search Paris Corner, Armani, Lattafa..." autocomplete="off" autocorrect="off" spellcheck="false"><div id="sv313DbAddResults" class="sv313DbAddResults"><div class="sv313DbAddEmpty">Type 2 letters to search the full database and add bottles directly.</div></div>';
    card.insertBefore(wrap, list);
    const input=$('#sv313DbAddSearch');
    if(input){ input.addEventListener('input', function(){ clearTimeout(input.__sv313Timer); input.__sv313Timer=setTimeout(function(){ renderDbAdd(input.value); }, 70); }); }
    wrap.addEventListener('click', function(e){
      const btn=e.target && e.target.closest ? e.target.closest('[data-sv313-add]') : null;
      if(!btn || btn.classList.contains('owned')) return;
      let name=''; try { name=decodeURIComponent(btn.getAttribute('data-sv313-add') || ''); } catch(err){ name=btn.getAttribute('data-sv313-add') || ''; }
      if(!name) return;
      addOwned(name);
      btn.classList.add('owned');
      btn.textContent='Owned';
    });
  }
  function labels(){
    try { $$('.homeBuild').forEach(function(el){ el.textContent=BUILD; }); } catch(e) {}
    try { $$('#about .small').forEach(function(el){ if((el.innerHTML||'').indexOf('Build:')>=0) el.innerHTML='<strong>Build:</strong> '+BUILD; }); } catch(e) {}
  }
  function start(){
    labels();
    installNav();
    patchShareModal();
    installCollectionAdder();
    setTimeout(function(){ wrapShow(); installCollectionAdder(); patchShareModal(); }, 300);
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();


/* source: sv314-my-collection-add-upgrade */
/* Build 3.1.314 Brand Browser List Fix */
(function(){
  'use strict';
  const BUILD = 'Scent Viking Build 3.1.314 Collection Profile Scanner';
  const sv315Cache = { brands:null, fragrancesByBrand:new Map(), ownedKeys:null };

  function $(sel, root){ return (root || document).querySelector(sel); }
  function $$(sel, root){ return Array.from((root || document).querySelectorAll(sel)); }
  function esc(value){ return String(value == null ? '' : value).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function norm(value){ return String(value || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim(); }
  function db(){ try { return Array.isArray(window.perfumes) ? window.perfumes : (typeof perfumes !== 'undefined' && Array.isArray(perfumes) ? perfumes : []); } catch(e){ return []; } }
  function displayName(p){ return String((p && p.name) || 'Unknown fragrance'); }
  function brandName(p){ return String((p && p.brand) || 'Other'); }
  function isOwned(name){
    try { if(typeof window.svAddIsOwned === 'function') return window.svAddIsOwned(name); } catch(e) {}
    try {
      const list = JSON.parse(localStorage.getItem('sv_collection') || '[]');
      return Array.isArray(list) && list.map(norm).includes(norm(name));
    } catch(e){ return false; }
  }
  function currentOwnedKeys(){
    if(sv315Cache.ownedKeys) return sv315Cache.ownedKeys;
    const keys = Object.create(null);
    let rows = [];
    try { if(typeof window.getCollection === 'function') rows = window.getCollection() || []; } catch(e) {}
    if(!Array.isArray(rows) || !rows.length){
      try {
        const stored = JSON.parse(localStorage.getItem('sv_collection') || '[]');
        if(Array.isArray(stored)) rows = stored;
      } catch(e) {}
    }
    (Array.isArray(rows) ? rows : []).forEach(function(name){ keys[norm(name)] = true; });
    sv315Cache.ownedKeys = keys;
    return keys;
  }
  function resetOwnedKeys(){ sv315Cache.ownedKeys = null; }
  function isOwnedFast(name){ return !!currentOwnedKeys()[norm(name)]; }
  function addOwned(name){
    if(!name || isOwnedFast(name)) return false;
    try {
      if(typeof window.toggleCollection === 'function') {
        window.toggleCollection(name);
        resetOwnedKeys();
        return true;
      }
    } catch(e) {}
    try {
      if(typeof window.svAddAdd === 'function') {
        window.svAddAdd(name);
        resetOwnedKeys();
        return true;
      }
    } catch(e) {}
    return false;
  }
  function cleanBrandFragranceName(p){
    const shortName = String((p && p.shortName) || '').trim();
    if(shortName) return shortName;
    const fullName = displayName(p);
    const brand = brandName(p).trim();
    if(brand && norm(fullName).indexOf(norm(brand)+' ') === 0){
      return fullName.slice(brand.length).trim() || fullName;
    }
    return fullName;
  }
  function fragranceLabel(p){ return cleanBrandFragranceName(p); }
  function fragranceRowsForBrand(brand){
    const target = norm(brand);
    if(!target) return [];
    if(sv315Cache.fragrancesByBrand.has(target)) return sv315Cache.fragrancesByBrand.get(target);
    const rows = db().filter(function(p){ return p && norm(brandName(p)) === target; }).sort(function(a,b){
      try {
        return (cleanBrandFragranceName(a) || '').localeCompare(cleanBrandFragranceName(b) || '', undefined, {sensitivity:'base'});
      } catch(e) { return 0; }
    });
    sv315Cache.fragrancesByBrand.set(target, rows);
    return rows;
  }
  function brandList(){
    if(sv315Cache.brands) return sv315Cache.brands;
    const seen = new Map();
    db().forEach(function(p){
      const b = brandName(p).trim() || 'Other';
      const key = norm(b);
      if(key && !seen.has(key)) seen.set(key,b);
    });
    sv315Cache.brands = Array.from(seen.values()).sort(function(a,b){ return a.localeCompare(b, undefined, {sensitivity:'base'}); });
    return sv315Cache.brands;
  }
  function updateBuildLabels(){
    try { $$('.homeBuild').forEach(function(el){ el.textContent = BUILD; }); } catch(e) {}
    try { $$('#about .small').forEach(function(el){ if((el.innerHTML || '').indexOf('Build:') >= 0) el.innerHTML='<strong>Build:</strong> '+BUILD; }); } catch(e) {}
  }
  function ownedState(button, status, name){
    const owned = !!name && isOwnedFast(name);
    if(button){
      button.disabled = !name || owned;
      button.classList.toggle('owned', owned);
      button.textContent = owned ? 'Already owned' : 'Add to collection';
    }
    if(status){
      status.textContent = !name ? 'Choose a fragrance, then add it with one tap.' : (owned ? 'This bottle is already in My Collection.' : 'Ready to add this fragrance to My Collection.');
    }
  }
  function populateBrandSelect(select){
    if(!select || select.dataset.sv314Ready === '1') return;
    const brands = brandList();
    select.innerHTML = '<option value="">Choose brand</option>' + brands.map(function(b){
      return '<option value="'+esc(b)+'">'+esc(b)+'</option>';
    }).join('');
    select.dataset.sv314Ready = '1';
  }
  function brandSearchText(p){
    return norm([cleanBrandFragranceName(p), displayName(p), brandName(p), (p && p.gender) || '', Array.isArray(p && p.notes) ? p.notes.join(' ') : ''].join(' '));
  }
  function renderBrandList(list, brand, query, limit){
    if(!list) return;
    console.log('[renderBrandList] brand='+brand+' query='+query+' limit='+limit);
    const rawRows = fragranceRowsForBrand(brand);
    console.log('[renderBrandList] rawRows='+(rawRows?rawRows.length:'null'));
    const q = norm(query);
    const words = q.split(/\s+/).filter(Boolean);
    const rows = words.length ? rawRows.filter(function(p){
      const text = brandSearchText(p);
      return words.every(function(word){ return text.indexOf(word) >= 0; });
    }) : rawRows;
    const safeLimit = Math.max(18, Number(limit) || 18);
    list.dataset.sv316Limit = String(safeLimit);
    list.dataset.sv316Brand = brand || '';
    list.dataset.sv316Query = query || '';
    if(!brand){
      list.innerHTML = '<div class="sv316BrandEmpty">Choose a brand to browse fragrances. You can still use the full database search below.</div>';
      return;
    }
    if(!rows.length){
      list.innerHTML = '<div class="sv316BrandEmpty">No fragrances match this search inside '+esc(brand)+'.</div>';
      return;
    }
    const owned = currentOwnedKeys();
    const visible = rows.slice(0, safeLimit);
    let html = visible.map(function(p){
      const name = displayName(p);
      const clean = cleanBrandFragranceName(p);
      const ownedNow = !!owned[norm(name)];
      const notes = Array.isArray(p && p.notes) && p.notes.length ? ' · '+p.notes.slice(0,2).join(', ') : '';
      return '<div class="sv316BrandRow">'+
        '<div><div class="sv316BrandRowName">'+esc(clean)+'</div><div class="sv316BrandRowMeta">'+esc(((p && p.gender) || 'Unisex')+notes)+'</div></div>'+
        '<button class="sv316BrandRowBtn'+(ownedNow?' owned':'')+'" type="button" data-sv316-add="'+esc(encodeURIComponent(name))+'">'+(ownedNow?'Owned':'Add')+'</button>'+
      '</div>';
    }).join('');
    list.innerHTML = html;
    if(rows.length > visible.length){
      var footer = document.createElement('div');
      footer.className = 'sv316BrandListFooter';
      var info = document.createElement('div');
      info.textContent = 'Showing '+visible.length+' of '+rows.length+' fragrances. Search within '+esc(brand)+' or load more.';
      footer.appendChild(info);
      var moreBtn = document.createElement('button');
      moreBtn.className = 'sv316BrandMoreBtn';
      moreBtn.type = 'button';
      moreBtn.textContent = 'Show 18 more';
      footer.appendChild(moreBtn);
      list.appendChild(footer);
    }
  }
  function buildPanel(card){
    if(!card || $('#sv314BrandBrowser', card)) return;
    if(!$('#sv314DbAddBadge', card)){
      const badge = document.createElement('div');
      badge.id = 'sv314DbAddBadge';
      badge.className = 'sv314DbAddBadge';
      badge.textContent = 'My Collection Builder';
      card.insertBefore(badge, card.firstChild);
    }
    const title = $('.sv313DbAddTitle', card);
    if(title) title.textContent = 'Add from database';
    const hint = $('.sv313DbAddHint', card);
    if(hint) hint.textContent = 'Search by name, or choose a brand and fragrance from the dropdowns below.';
    const browser = document.createElement('div');
    browser.id = 'sv314BrandBrowser';
    browser.className = 'sv314BrandBrowser';
    browser.innerHTML =
      '<div class="sv314DbPathLabel">Browse by brand</div>'+
      '<div class="sv316BrandBrowserIntro">Choose a brand, then add fragrances directly from a cleaner list.</div>'+
      '<div class="sv314BrandGrid">'+
        '<div class="sv314Field"><label for="sv314BrandSelect">Brand</label><select id="sv314BrandSelect"><option value="">Loading brands...</option></select></div>'+
      '</div>'+
      '<input id="sv316BrandSearch" class="sv316BrandSearch" type="search" placeholder="Choose a brand first" autocomplete="off" autocorrect="off" spellcheck="false" disabled>'+
      '<div id="sv316BrandList" class="sv316BrandList"><div class="sv316BrandEmpty">Choose a brand to browse fragrances. You can still use the full database search below.</div></div>';
    if(hint && hint.parentNode) hint.parentNode.insertBefore(browser, hint.nextSibling);
    else card.insertBefore(browser, card.firstChild);
    const search = $('#sv313DbAddSearch', card);
    if(search && !$('#sv314OrRow', card)){
      const or = document.createElement('div');
      or.id = 'sv314OrRow';
      or.className = 'sv314OrRow';
      or.textContent = 'or search directly';
      search.parentNode.insertBefore(or, search);
    }
    const brandSelect = $('#sv314BrandSelect', card);
    const brandSearch = $('#sv316BrandSearch', card);
    const brandList = $('#sv316BrandList', card);
    if(!window.__sv316CaptureBound){
      window.__sv316CaptureBound = true;
      window.addEventListener('click', function(e){
        var btn = e.target && e.target.closest && e.target.closest('.sv316BrandMoreBtn');
        if (!btn) return;
        e.preventDefault();
        e.stopPropagation();
        var list = document.getElementById('sv316BrandList');
        if (!list) return;
        renderBrandList(list, list.dataset.sv316Brand || '', list.dataset.sv316Query || '', Number(list.dataset.sv316Limit || 18) + 18);
      }, true);
    }
    populateBrandSelect(brandSelect);
    brandSelect.addEventListener('change', function(){
      if(brandSearch){
        brandSearch.disabled = !brandSelect.value;
        brandSearch.value = '';
        brandSearch.placeholder = brandSelect.value ? 'Search within '+brandSelect.value+'...' : 'Choose a brand first';
      }
      renderBrandList(brandList, brandSelect.value, '', 18);
    });
    if(brandSearch){
      brandSearch.addEventListener('input', function(){
        clearTimeout(brandSearch.__sv316Timer);
        brandSearch.__sv316Timer = setTimeout(function(){
          renderBrandList(brandList, brandSelect.value, brandSearch.value, 18);
        }, 70);
      });
    }
    if(typeof window._sv316ClickInstalled === 'undefined'){
      window._sv316ClickInstalled = true;
      document.addEventListener('click', function(e){
        var target = e.target;
        if(target && target.closest){
          var btn = target.closest('[data-sv316-add]');
          if(!btn || btn.classList.contains('owned')) return;
          var name = '';
          try { name = decodeURIComponent(btn.getAttribute('data-sv316-add') || ''); } catch(err){ name = btn.getAttribute('data-sv316-add') || ''; }
          if(!name || isOwnedFast(name)){
            btn.classList.add('owned');
            btn.disabled = true;
            btn.textContent = 'Owned';
            return;
          }
          var added = addOwned(name);
          if(!added) return;
          resetOwnedKeys();
          btn.classList.add('owned');
          btn.disabled = true;
          btn.textContent = 'Owned';
          try {
            var searchInput = $('#sv313DbAddSearch');
            if(searchInput && String(searchInput.value || '').trim()){
              clearTimeout(searchInput.__sv315RefreshTimer);
              searchInput.__sv315RefreshTimer = setTimeout(function(){ searchInput.dispatchEvent(new Event('input', {bubbles:true})); }, 0);
            }
          } catch(e) {}
        }
      });
    }
  }
  function install(){
    updateBuildLabels();
    const card = $('#sv313DbAddCard');
    if(card) buildPanel(card);
  }
  function start(){
    install();
    setTimeout(install, 250);
    setTimeout(install, 900);
    setTimeout(updateBuildLabels, 1200);
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();


/* source: sv317-added-button-state */
/* Build 3.1.314 Added Button State */
(function(){
  'use strict';
  const BUILD = 'Scent Viking Build 3.1.314 Collection Profile Scanner';
  let raf = 0;
  function $(sel, root){ return (root || document).querySelector(sel); }
  function $$(sel, root){ return Array.from((root || document).querySelectorAll(sel)); }
  function norm(value){ return String(value || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim(); }
  function decode(value){ try { return decodeURIComponent(String(value || '')); } catch(e){ return String(value || ''); } }
  function ownedKeys(){
    const keys = Object.create(null);
    let rows = [];
    try { if(typeof window.getCollection === 'function') rows = window.getCollection() || []; } catch(e) {}
    if(!Array.isArray(rows) || !rows.length){
      try {
        const stored = JSON.parse(localStorage.getItem('sv_collection') || '[]');
        if(Array.isArray(stored)) rows = stored;
      } catch(e) {}
    }
    (Array.isArray(rows) ? rows : []).forEach(function(name){ keys[norm(name)] = true; });
    return keys;
  }
  function updateBuildLabels(){
    try { $$('.homeBuild').forEach(function(el){ el.textContent = BUILD; }); } catch(e) {}
    try { $$('#about .small').forEach(function(el){ if((el.innerHTML || '').indexOf('Build:') >= 0) el.innerHTML = '<strong>Build:</strong> '+BUILD; }); } catch(e) {}
  }
  function syncVisibleAddButtons(){
    raf = 0;
    const owned = ownedKeys();
    $$('[data-sv316-add]').forEach(function(btn){
      const name = decode(btn.getAttribute('data-sv316-add'));
      if(!name) return;
      const added = !!owned[norm(name)];
      if(added){
        btn.classList.add('owned');
        btn.disabled = true;
        btn.textContent = 'Owned';
        btn.setAttribute('aria-disabled','true');
      } else {
        btn.classList.remove('owned');
        btn.disabled = false;
        btn.textContent = 'Add';
        btn.removeAttribute('aria-disabled');
      }
    });
    $$('[data-sv313-add]').forEach(function(btn){
      const name = decode(btn.getAttribute('data-sv313-add'));
      if(!name) return;
      const added = !!owned[norm(name)];
      if(added){
        btn.classList.add('owned');
        btn.textContent = 'Owned';
        btn.setAttribute('aria-disabled','true');
      } else {
        btn.classList.remove('owned');
        btn.textContent = 'Add';
        btn.removeAttribute('aria-disabled');
      }
    });
  }
  function scheduleSync(){
    if(raf) return;
    raf = requestAnimationFrame(syncVisibleAddButtons);
  }
  function observeTarget(target){
    if(!target || target.__sv317Observed) return;
    target.__sv317Observed = true;
    const observer = new MutationObserver(function(){ scheduleSync(); });
    observer.observe(target, {childList:true, subtree:true});
  }
  function bind(){
    updateBuildLabels();
    scheduleSync();
    const card = $('#sv313DbAddCard');
    const list = $('#collectionList');
    if(card){
      observeTarget(card);
      if(!card.__sv317ClickBound){
        card.__sv317ClickBound = true;
        card.addEventListener('click', function(e){
          if(e.target && e.target.closest && (e.target.closest('[data-sv316-add]') || e.target.closest('[data-sv313-add]'))){
            setTimeout(scheduleSync, 0);
          }
        });
      }
    }
    observeTarget(list);
  }
  function start(){
    bind();
    setTimeout(bind, 250);
    setTimeout(bind, 900);
    setTimeout(updateBuildLabels, 1200);
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();


/* source: sv318-one-tap-owned-layers */
/* Build 3.1.314 One-Tap Collection Layering */
(function(){
  'use strict';
  const BUILD = 'Scent Viking Build 3.1.314 Collection Profile Scanner';
  let overlay = null;
  let openedWithHistory = false;

  function $(sel, root){ return (root || document).querySelector(sel); }
  function $$(sel, root){ return Array.from((root || document).querySelectorAll(sel)); }
  function esc(value){ return String(value == null ? '' : value).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function attr(value){ return esc(value).replace(/`/g,'&#96;'); }
  function norm(value){ return String(value || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim(); }
  function decode(value){ try { return decodeURIComponent(String(value || '')); } catch(e){ return String(value || ''); } }
  function db(){ try { return Array.isArray(window.perfumes) ? window.perfumes : (typeof perfumes !== 'undefined' && Array.isArray(perfumes) ? perfumes : []); } catch(e){ return []; } }
  function ownedNames(){
    try { if(typeof window.getCollection === 'function'){ const rows = window.getCollection(); if(Array.isArray(rows)) return rows; } } catch(e) {}
    try { if(typeof window.svMC240ReadOwned === 'function'){ const rows = window.svMC240ReadOwned(); if(Array.isArray(rows)) return rows; } } catch(e) {}
    try { const rows = JSON.parse(localStorage.getItem('sv_collection') || '[]'); if(Array.isArray(rows)) return rows; } catch(e) {}
    return [];
  }
  function perfumeMap(){
    const map = new Map();
    db().forEach(function(p){
      if(!p) return;
      [p.name,p.shortName,(p.brand||'')+' '+(p.name||''),(p.brand||'')+' '+(p.shortName||'')].forEach(function(key){
        key = norm(key);
        if(key && !map.has(key)) map.set(key,p);
      });
    });
    return map;
  }
  function findPerfume(name, map){ return (map || perfumeMap()).get(norm(name)) || null; }
  function scorePair(a,b){
    try { if(typeof window.svScorePairDetailed === 'function') return window.svScorePairDetailed(a,b); } catch(e) {}
    try { if(typeof svScorePairDetailed === 'function') return svScorePairDetailed(a,b); } catch(e) {}
    const score = 70;
    return { score:score, label:'Good', type:'Layer', ratio:'Start 1:1.', why:'These scents look worth testing together.', season:'All-season', occasion:'Versatile' };
  }
  function ensureOverlay(){
    overlay = $('#sv318OwnedLayerOverlay');
    if(overlay) return overlay;
    overlay = document.createElement('div');
    overlay.id = 'sv318OwnedLayerOverlay';
    overlay.hidden = true;
    overlay.innerHTML = '<div class="sv318Sheet"><div class="sv318Empty">Loading...</div></div>';
    document.body.appendChild(overlay);
    overlay.addEventListener('click', function(e){ if(e.target === overlay) close(false); });
    return overlay;
  }
  function updateBuildLabels(){
    try { $$('.homeBuild').forEach(function(el){ el.textContent = BUILD; }); } catch(e) {}
    try { $$('#about .small').forEach(function(el){ if((el.innerHTML || '').indexOf('Build:') >= 0) el.innerHTML = '<strong>Build:</strong> ' + BUILD; }); } catch(e) {}
  }
  function ownedNoteTools(active){
    const current=String(active||'').trim();
    const buttons=['vanilla','tobacco','cherry','amber','oud','leather','citrus','coconut','rose','coffee'].map(function(note){return '<button type="button" class="sv319OwnedNoteChip'+(norm(current)===norm(note)?' active':'')+'" data-sv319-owned-note="'+attr(note)+'">'+esc(note.charAt(0).toUpperCase()+note.slice(1))+'</button>';}).join('');
    return '<div class="sv319OwnedIntent"><div class="sv319OwnedIntentTitle">Find layers that add a note</div><div class="sv319OwnedIntentText">Filter your own collection by what you want the partner scent to bring.</div><div class="sv319OwnedNoteChips">'+buttons+'</div><input class="sv319OwnedInput" data-sv319-owned-input type="search" value="'+attr(current)+'" placeholder="Type vanilla, leather, coffee..." autocomplete="off" autocorrect="off" spellcheck="false"><div class="sv319OwnedControls"><button type="button" class="sv319OwnedApply" data-sv319-owned-apply="1">Apply note</button><button type="button" class="sv319OwnedClear" data-sv319-owned-clear="1">Clear</button></div></div>';
  }
  function resultCard(base, partner, info){
    const score = Number(info && Math.max(55,Math.min(100,info.score||0)));
    const label = (info && info.label) || (score >= 88 ? 'Excellent' : score >= 76 ? 'Good' : score >= 62 ? 'Experimental' : 'Risky');
    const type = (info && info.type) || 'Layer';
    const ratio = (info && info.ratio) || 'Start 1:1.';
    const placement = (info && info.placement) || (typeof window.svSprayPlacement === 'function' ? window.svSprayPlacement(base, partner, score, occasion) : '');
    const why = (info && info.why) || 'Test this pairing lightly and adjust on skin.';
    const season = (info && info.season) || 'All-season';
    const occasion = (info && info.occasion) || 'Versatile';
    const a = encodeURIComponent(base.name || '');
    const b = encodeURIComponent(partner.name || '');
    return '<div class="sv318Card">' +
      '<div class="sv318Head"><div><div class="sv318Name">' + esc(partner.name || partner.shortName || 'Unknown fragrance') + '</div><div class="sv318Meta">' + esc((partner.brand || 'Other') + ' · ' + (partner.gender || 'Unisex')) + '</div></div><div class="sv318Score">' + esc(score) + '</div></div>' +
      '<div class="sv318Pills"><span class="sv318Pill">' + esc(label) + '</span><span class="sv318Pill">' + esc(type) + '</span><span class="sv318Pill">' + esc(season) + '</span><span class="sv318Pill">' + esc(occasion) + '</span></div>' +
      '<div class="sv318Ratio"><strong>Spray ratio:</strong> ' + esc(ratio) + '</div>' +
      (placement ? '<div class="sv318Ratio"><strong>Where to spray:</strong> ' + esc(placement) + '</div>' : '') +
      '<div class="sv318Why"><strong>Why it works:</strong> ' + esc(why) + '</div>' +
      '<div class="sv318Actions"><button class="sv318Btn primary" type="button" data-sv312-recipe="1" data-a="' + attr(a) + '" data-b="' + attr(b) + '">Recipe</button><button class="sv318Btn" type="button" data-sv318-open-find="' + attr(a) + '" data-sv318-partner="' + attr(b) + '">Open in Find Layers</button></div>' +
    '</div>';
  }
  function open(baseName, noteQuery){
    const map = perfumeMap();
    const base = findPerfume(baseName, map);
    const ov = ensureOverlay();
    const activeNote = String(noteQuery || '').trim();
    document.documentElement.style.overflow = 'hidden';
    ov.hidden = false;
    ov.setAttribute('data-sv319-base', base ? String(base.name || baseName || '') : String(baseName || ''));
    ov.setAttribute('data-sv319-note', activeNote);
    if(!base){
      ov.innerHTML = '<div class="sv318Sheet"><div class="sv318Top"><div><div class="sv318Kicker">My Collection</div><div class="sv318Title">Could not find this fragrance</div></div><button class="sv318Close" type="button" data-sv318-close="1">Close</button></div><div class="sv318Empty">This bottle is saved in your collection, but it does not match a database record closely enough yet.</div></div>';
      return;
    }
    const owned = ownedNames().map(function(name){ return findPerfume(name, map); }).filter(Boolean);
    const seen = Object.create(null);
    const noteNeedle = norm(activeNote);
    const rows = owned.filter(function(p){
      const key = norm(p && p.name);
      if(!key || key === norm(base.name) || seen[key]) return false;
      seen[key] = true;
      if(noteNeedle && !(Array.isArray(p && p.notes) && p.notes.some(function(note){ const n = norm(note); return n && (n.indexOf(noteNeedle) >= 0 || noteNeedle.indexOf(n) >= 0); }))) return false;
      return true;
    }).map(function(partner){ return { partner:partner, info:scorePair(base,partner) }; })
      .sort(function(a,b){
        var bs = Number(b.info && b.info.score) || 0;
        var as = Number(a.info && a.info.score) || 0;
        return bs - as;
      })
      .slice(0,8);
    const baseMeta = (base.brand || 'Other') + ' · ' + (base.gender || 'Unisex') + ' · ' + 'Strength ' + (base.strength || 7) + '/10';
    ov.innerHTML = '<div class="sv318Sheet">' +
      '<div class="sv318Top"><div><div class="sv318Kicker">One-tap collection layering</div><div class="sv318Title">Best layers for this scent</div><div class="sv318Sub">Only perfumes already saved in My Collection are ranked here.</div></div><button class="sv318Close" type="button" data-sv318-close="1">Close</button></div>' +
      '<div class="sv318Base"><div class="sv318BaseName">' + esc(base.name || base.shortName || baseName) + '</div><div class="sv318BaseMeta">' + esc(baseMeta) + '</div></div>' +
      ownedNoteTools(activeNote) +
      (rows.length ? '<div class="sv318Results">' + rows.map(function(row){ return resultCard(base,row.partner,row.info); }).join('') + '</div>' : '<div class="sv318Empty">' + (activeNote ? 'No saved collection matches add ' + esc(activeNote) + '. Try another note or clear the filter.' : 'Add at least one more database-matched fragrance to My Collection to get recommendations for this scent.') + '</div>') +
    '</div>';
    try { if(!openedWithHistory){ history.pushState({sv318:true, overlay:'ownedLayers'}, '', location.href); openedWithHistory = true; } } catch(e) {}
  }
  function close(useBack){
    const ov = ensureOverlay();
    ov.hidden = true;
    ov.innerHTML = '<div class="sv318Sheet"><div class="sv318Empty">Loading...</div></div>';
    document.documentElement.style.overflow = '';
    if(useBack && openedWithHistory){ openedWithHistory = false; try { history.back(); } catch(e) {} }
  }
  function openFindLayers(a,b){
    close(false);
    try {
      const decodedA = decode(a);
      if(typeof window.bestLayers === 'function') window.bestLayers(true);
      else if(typeof window.sv309OpenFindLite === 'function') window.sv309OpenFindLite();
      // Keep this button safe and non-blocking. Find Layers still starts clean.
      setTimeout(function(){
        try {
          const search = document.querySelector('[data-sv320-search]');
          if(search){ search.value = decodedA; search.dispatchEvent(new Event('input',{bubbles:true})); }
        } catch(e) {}
      }, 0);
    } catch(e) {}
  }
  window.sv318OpenOwnedLayers = open;
  document.addEventListener('click', function(e){
    const closeBtn = e.target && e.target.closest ? e.target.closest('[data-sv318-close]') : null;
    const findBtn = e.target && e.target.closest ? e.target.closest('[data-sv318-open-find]') : null;
    if(closeBtn){ e.preventDefault(); close(true); return; }
    if(findBtn){ e.preventDefault(); openFindLayers(findBtn.getAttribute('data-sv318-open-find') || '', findBtn.getAttribute('data-sv318-partner') || ''); }
  }, true);
  window.addEventListener('popstate', function(){
    const ov = $('#sv318OwnedLayerOverlay');
    if(ov && !ov.hidden){
      openedWithHistory = false;
      close(false);
    }
  });
  function start(){ updateBuildLabels(); setTimeout(updateBuildLabels, 350); setTimeout(updateBuildLabels, 1100); }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();


/* source: sv319-note-search-intent */
/* Build 3.1.314 Note Search & Layering Intent */
(function(){
  'use strict';
  const BUILD='Scent Viking Build 3.1.314 Collection Profile Scanner';
  const POPULAR=['vanilla','tobacco','cherry','amber','oud','leather','citrus','coconut','rose','coffee'];
  let noteDbTimer=0;
  function $(sel,root){return (root||document).querySelector(sel)}
  function $$(sel,root){return Array.from((root||document).querySelectorAll(sel))}
  function esc(value){return String(value==null?'':value).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function norm(value){return String(value||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim()}
  function db(){try{return Array.isArray(window.perfumes)?window.perfumes:(typeof perfumes!=='undefined'&&Array.isArray(perfumes)?perfumes:[])}catch(e){return []}}
  function notes(p){return Array.isArray(p&&p.notes)?p.notes.map(function(n){return String(n||'')}).filter(Boolean):[]}
  function noteMatch(p,q){const needle=norm(q);if(!needle)return false;return notes(p).some(function(note){const n=norm(note);return n&&(n.indexOf(needle)>=0||needle.indexOf(n)>=0)})}
  function perfumeName(p){return String((p&&p.name)||'Unknown fragrance')}
  function perfumeBrand(p){return String((p&&p.brand)||'Other')}
  function cleanShort(p){const shortName=String((p&&p.shortName)||'').trim();if(shortName)return shortName;const name=perfumeName(p),brand=perfumeBrand(p);return norm(name).indexOf(norm(brand)+' ')===0?name.slice(brand.length).trim()||name:name}
  const COLLECTION_KEYS=['sv_collection_v3','sv_collection','myCollection','svMyCollection','collection','ownedFragrances','svOwnedFragrances','sv_collection_backup'];
  let ownedRefreshTimer=0;
  function ownedName(item){
    if(typeof item==='string')return item;
    if(item&&typeof item==='object')return item.name||item.fragrance||item.perfume||item.scent||item.title||item.value||item.label||'';
    return '';
  }
  function ownedKey(value){return norm(value).replace(/&/g,' and ').replace(/[^a-z0-9]+/g,' ').replace(/\s+/g,' ').trim()}
  function cleanOwned(list){const seen=Object.create(null),out=[];(Array.isArray(list)?list:[]).forEach(function(item){const name=String(ownedName(item)||'').trim(),key=ownedKey(name);if(key&&!seen[key]){seen[key]=true;out.push(name)}});return out}
  function readOwnedFast(){
    let rows=[];
    COLLECTION_KEYS.forEach(function(key){try{const parsed=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(parsed))rows=rows.concat(parsed)}catch(e){}});
    try{if(typeof svCollectionCache!=='undefined'&&Array.isArray(svCollectionCache))rows=rows.concat(svCollectionCache)}catch(e){}
    return cleanOwned(rows);
  }
  function writeOwnedFast(list){
    const clean=cleanOwned(list);
    COLLECTION_KEYS.forEach(function(key){try{localStorage.setItem(key,JSON.stringify(clean))}catch(e){}});
    try{if(typeof svCollectionCache!=='undefined')svCollectionCache=clean.slice()}catch(e){}
    try{if(typeof svMC248OwnedList!=='undefined')svMC248OwnedList=clean.slice();if(typeof svMC248OwnedSet!=='undefined')svMC248OwnedSet=new Set(clean.map(ownedKey))}catch(e){}
    clearTimeout(ownedRefreshTimer);
    ownedRefreshTimer=setTimeout(function(){
      try{if(typeof syncLocalCollectionToCloud==='function')syncLocalCollectionToCloud(clean)}catch(e){}
      try{
        const active=document.querySelector('.screen.active');
        if(active&&active.id==='collection'&&typeof renderCollection==='function'){
          (window.requestIdleCallback||function(fn){return setTimeout(fn,600)})(function(){try{renderCollection()}catch(err){}});
        }
      }catch(e){}
    },450);
    return clean;
  }
  function ownedKeys(){const keys=Object.create(null);readOwnedFast().forEach(function(name){keys[ownedKey(name)]=true});return keys}
  function toggleOwnedFast(name){
    if(!name)return false;
    const key=ownedKey(name),list=readOwnedFast(),exists=list.some(function(item){return ownedKey(item)===key});
    writeOwnedFast(exists?list.filter(function(item){return ownedKey(item)!==key}):list.concat([name]));
    return !exists;
  }
  function syncNoteToggleButtons(name,owned){
    const key=ownedKey(name);
    $$('[data-sv319-note-toggle]').forEach(function(btn){let btnName='';try{btnName=decodeURIComponent(btn.getAttribute('data-sv319-note-toggle')||'')}catch(e){btnName=btn.getAttribute('data-sv319-note-toggle')||''}if(ownedKey(btnName)!==key)return;btn.classList.toggle('owned',!!owned);btn.disabled=false;btn.removeAttribute('disabled');btn.removeAttribute('aria-disabled');btn.setAttribute('aria-pressed',owned?'true':'false');btn.textContent=owned?'Remove':'Add'});
  }
  function chipsHtml(active,attrName,klass){return POPULAR.map(function(note){return '<button type="button" class="'+klass+(norm(active)===norm(note)?' active':'')+'" '+attrName+'="'+esc(note)+'">'+esc(note.charAt(0).toUpperCase()+note.slice(1))+'</button>'}).join('')}
  function syncBuild(){try{$$('.homeBuild').forEach(function(el){el.textContent=BUILD})}catch(e){}try{$$('#about .small').forEach(function(el){if((el.innerHTML||'').indexOf('Build:')>=0)el.innerHTML='<strong>Build:</strong> '+BUILD})}catch(e){}}
  function installDbNoteSearch(){
    const card=$('#sv313DbAddCard');
    if(!card||$('#sv319DbNoteCard',card))return;
    const box=document.createElement('div');box.id='sv319DbNoteCard';box.className='sv319DbNoteCard';
    box.innerHTML='<div class="sv319DbTitle">Search by note</div><div class="sv319DbText">Find fragrances by a note, then add them straight to My Collection.</div><div class="sv319DbNoteChips">'+chipsHtml('','data-sv319-db-note-chip','sv319NoteChip')+'</div><input id="sv319DbNoteInput" class="sv319DbNoteInput" type="search" placeholder="Search vanilla, tobacco, cherry..." autocomplete="off" autocorrect="off" spellcheck="false"><div id="sv319DbNoteResults" class="sv319DbResults"><div class="sv319DbEmpty">Choose a note or type at least 2 letters.</div></div>';
    const browser=$('#sv314BrandBrowser',card);
    if(browser&&browser.parentNode)browser.parentNode.insertBefore(box,browser.nextSibling);else card.insertBefore(box,card.firstChild);
  }
  function renderDbNoteResults(query){
    const card=$('#sv319DbNoteCard'),out=$('#sv319DbNoteResults',card||document),input=$('#sv319DbNoteInput',card||document);if(!out)return;
    const q=String(query||'').trim();
    $$('.sv319DbNoteChips [data-sv319-db-note-chip]',card||document).forEach(function(btn){btn.classList.toggle('active',norm(btn.getAttribute('data-sv319-db-note-chip'))===norm(q)&&!!q)});
    if(input&&input.value!==q)input.value=q;
    if(norm(q).length<2){out.innerHTML='<div class="sv319DbEmpty">Choose a note or type at least 2 letters.</div>';return;}
    const rows=[];const list=db();for(let i=0;i<list.length&&rows.length<60;i++){if(noteMatch(list[i],q))rows.push(list[i])}
    const owned=ownedKeys();
    const visible=rows.slice(0,18);
    if(!visible.length){out.innerHTML='<div class="sv319DbEmpty">No database fragrances with the note '+esc(q)+'. Try another note.</div>';return;}
    let html=visible.map(function(p){const name=perfumeName(p),ownedNow=!!owned[ownedKey(name)],relevant=notes(p).filter(function(n){return norm(n).indexOf(norm(q))>=0||norm(q).indexOf(norm(n))>=0}).slice(0,3).join(', ');return '<div class="sv316BrandRow"><div><div class="sv316BrandRowName">'+esc(cleanShort(p))+'</div><div class="sv319DbMeta">'+esc(perfumeBrand(p)+' '+String.fromCharCode(183)+' '+((p&&p.gender)||'Unisex')+(relevant?' '+String.fromCharCode(183)+' '+relevant:''))+'</div></div><button class="sv316BrandRowBtn'+(ownedNow?' owned':'')+'" type="button" data-sv319-note-toggle="'+esc(encodeURIComponent(name))+'" aria-pressed="'+(ownedNow?'true':'false')+'">'+(ownedNow?'Remove':'Add')+'</button></div>'}).join('');
    html+='<div class="sv319DbFooter">Showing '+visible.length+' of '+rows.length+' database fragrances with '+esc(q)+'.</div>';
    out.innerHTML=html;
  }
  function bindDbNoteSearch(){
    const card=$('#sv319DbNoteCard');if(!card||card.__sv319Bound)return;card.__sv319Bound=true;
    card.addEventListener('click',function(e){
      const chip=e.target&&e.target.closest?e.target.closest('[data-sv319-db-note-chip]'):null;if(chip){e.preventDefault();renderDbNoteResults(chip.getAttribute('data-sv319-db-note-chip')||'');return;}
      const toggle=e.target&&e.target.closest?e.target.closest('[data-sv319-note-toggle]'):null;if(toggle){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();let name='';try{name=decodeURIComponent(toggle.getAttribute('data-sv319-note-toggle')||'')}catch(err){name=toggle.getAttribute('data-sv319-note-toggle')||''}const ownedNow=toggleOwnedFast(name);syncNoteToggleButtons(name,ownedNow);return;}
    });
    const input=$('#sv319DbNoteInput',card);if(input)input.addEventListener('input',function(){clearTimeout(noteDbTimer);noteDbTimer=setTimeout(function(){renderDbNoteResults(input.value||'')},300)});
  }
  function enhanceOwnedLayerOverlay(){
    const ov=$('#sv318OwnedLayerOverlay');if(!ov||ov.__sv319Observer)return;
    ov.__sv319Observer=true;
    ov.addEventListener('click',function(e){
      const chip=e.target&&e.target.closest?e.target.closest('[data-sv319-owned-note]'):null;if(chip){e.preventDefault();const base=ov.getAttribute('data-sv319-base')||'';if(typeof window.sv318OpenOwnedLayers==='function')window.sv318OpenOwnedLayers(base,chip.getAttribute('data-sv319-owned-note')||'');return;}
      const apply=e.target&&e.target.closest?e.target.closest('[data-sv319-owned-apply]'):null;if(apply){e.preventDefault();const base=ov.getAttribute('data-sv319-base')||'',input=$('[data-sv319-owned-input]',ov);if(typeof window.sv318OpenOwnedLayers==='function')window.sv318OpenOwnedLayers(base,input?input.value||'':'');return;}
      const clear=e.target&&e.target.closest?e.target.closest('[data-sv319-owned-clear]'):null;if(clear){e.preventDefault();const base=ov.getAttribute('data-sv319-base')||'';if(typeof window.sv318OpenOwnedLayers==='function')window.sv318OpenOwnedLayers(base,'');return;}
    },true);
  }
  function install(){syncBuild();installDbNoteSearch();bindDbNoteSearch();enhanceOwnedLayerOverlay()}
  function start(){install();setTimeout(install,250);setTimeout(install,900);setTimeout(syncBuild,1200)}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();


/* source: sv3110-collection-layout-reorder */
/* Build 3.1.314 Collection Layout Reorder */
(function(){
  'use strict';
  const BUILD='Scent Viking Build 3.1.314 Collection Profile Scanner';
  function $(sel,root){return (root||document).querySelector(sel)}
  function $$(sel,root){return Array.from((root||document).querySelectorAll(sel))}
  function syncBuild(){
    try{$$('.homeBuild').forEach(function(el){el.textContent=BUILD})}catch(e){}
    try{$$('#about .small').forEach(function(el){if((el.innerHTML||'').indexOf('Build:')>=0)el.innerHTML='<strong>Build:</strong> '+BUILD})}catch(e){}
  }
  function directLabel(card,text){
    return Array.from(card.children||[]).find(function(el){
      return el && el.tagName==='LABEL' && String(el.textContent||'').trim()===text;
    }) || null;
  }
  function ensureFilterCard(){
    const card=$('#collection .card');
    if(!card) return null;
    let wrap=$('#sv3110CollectionFilterCard',card);
    if(wrap) return wrap;
    const search=$('#collectionSearch',card), brand=$('#collectionBrand',card), tools=$('.toolRow',card);
    if(!search || !brand || !tools) return null;
    const searchLabel=directLabel(card,'Search your fragrances') || search.previousElementSibling;
    const brandLabel=directLabel(card,'Brand') || brand.previousElementSibling;
    wrap=document.createElement('section');
    wrap.id='sv3110CollectionFilterCard';
    wrap.className='sv3110CollectionFilterCard';
    wrap.innerHTML='<div class="sv3110CollectionFilterTitle">Search & filter your collection</div><div class="sv3110CollectionFilterHint">Find bottles you already own, filter by brand, or export your saved list.</div><div class="sv3110CollectionFilterFields"></div>';
    const fields=$('.sv3110CollectionFilterFields',wrap);
    if(searchLabel) fields.appendChild(searchLabel);
    fields.appendChild(search);
    if(brandLabel) fields.appendChild(brandLabel);
    fields.appendChild(brand);
    fields.appendChild(tools);
    const list=$('#collectionList',card);
    if(list) card.insertBefore(wrap,list); else card.appendChild(wrap);
    return wrap;
  }
  function reorder(){
    const card=$('#collection .card');
    if(!card) return;
    const filter=ensureFilterCard();
    const add=$('#sv313DbAddCard',card);
    const blends=$('#sv311BlendFinder',card);
    const list=$('#collectionList',card);
    const firstTarget=add || filter || list || card.firstChild;
    if(blends && firstTarget && blends!==firstTarget) card.insertBefore(blends,firstTarget);
    if(add){
      const target=filter || list || null;
      if(target && add.nextSibling!==target) card.insertBefore(add,target);
    }
    if(filter && list && filter.nextSibling!==list) card.insertBefore(filter,list);
  }
  function install(){syncBuild();reorder()}
  function start(){
    install();
    setTimeout(install,120);
    setTimeout(install,450);
    setTimeout(install,1100);
    try{
      const oldShow=window.show;
      if(typeof oldShow==='function' && !oldShow.__sv3110Wrapped){
        const wrapped=function(id){const out=oldShow.apply(this,arguments);if(id==='collection')setTimeout(install,0);return out};
        wrapped.__sv3110Wrapped=true;
        window.show=wrapped;
      }
    }catch(e){}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();


/* source: (function(){ */
(function(){
  const BUILD='Scent Viking Build 3.1.314 Collection Profile Scanner';
  function applyBuild(){
    document.querySelectorAll('.homeBuild').forEach(el=>{el.textContent=BUILD;});
    document.querySelectorAll('.small').forEach(el=>{
      const txt=(el.textContent||'').trim();
      if(txt.startsWith('Build:')) el.innerHTML='<strong>Build:</strong> '+BUILD;
    });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', applyBuild);
  else applyBuild();
})();


/* source: sv315-layering-vault-script */
(function(){
  const BUILD='Scent Viking Build 3.1.314 Collection Profile Scanner';
  const previousShow = typeof window.show === 'function' ? window.show : null;
  const state = { sort:'newest' };
  const $ = function(sel,root){return (root||document).querySelector(sel);};
  const $$ = function(sel,root){return Array.from((root||document).querySelectorAll(sel));};
  const esc = function(v){return String(v==null?'':v).replace(/[&<>"']/g,function(ch){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch];});};
  const attr = function(v){return esc(v).replace(/`/g,'&#96;');};
  const decode = function(v){try{return decodeURIComponent(String(v||''));}catch(e){return String(v||'');}};
  function safeSaved(){try{const v=JSON.parse(localStorage.getItem('sv_saved')||'[]');return Array.isArray(v)?v:[];}catch(e){return [];}}
  function writeSaved(list){localStorage.setItem('sv_saved',JSON.stringify((Array.isArray(list)?list:[]).slice(0,100)));}
  function perfume(name){try{const data=(typeof perfumes!=='undefined'&&Array.isArray(perfumes))?perfumes:(Array.isArray(window.perfumes)?window.perfumes:[]);return data.find(function(p){return p&&p.name===name;}) || {name:name||'',brand:'',notes:[],strength:7};}catch(e){return {name:name||'',brand:'',notes:[],strength:7};}}
  function infoFor(s){
    const pa=perfume(s.a), pb=perfume(s.b);
    try{if(typeof window.svScorePairDetailed==='function') return window.svScorePairDetailed(pa,pb);}catch(e){}
    return {score:Number(s.score)||0,label:s.label||'Saved',type:s.type||'Layer',ratio:s.ratio||'Test lightly.',why:s.why||'',season:s.season||'',occasion:s.occasion||''};
  }
  function scoreOf(row){const info=infoFor(row.s);return Number(info.score||row.s.score||0)||0;}
  function sortedRows(){
    const rows=safeSaved().map(function(s,rawIndex){return {s:s||{},rawIndex:rawIndex};});
    if(state.sort==='score') rows.sort(function(a,b){return scoreOf(b)-scoreOf(a)||a.rawIndex-b.rawIndex;});
    else rows.sort(function(a,b){return a.rawIndex-b.rawIndex;});
    return rows;
  }
  function currentSummary(rows){
    let excellent=0, best=0;
    rows.forEach(function(row){const n=scoreOf(row); if(n>=88) excellent++; if(n>best) best=n;});
    return {count:rows.length,excellent:excellent,best:best};
  }
  function recipeBtn(a,b,score){return '<button class="sv315Btn primary" type="button" data-sv312-recipe="1" data-a="'+attr(encodeURIComponent(a))+'" data-b="'+attr(encodeURIComponent(b))+'" data-score="'+attr(score)+'">Open Recipe</button>';}
  function card(row){
    const s=row.s||{}, a=String(s.a||''), b=String(s.b||''), info=infoFor(s), score=Number(info.score||s.score||0)||0;
    const label=info.label||s.label||'Saved';
    const type=info.type||s.type||'Layer';
    const ratio=info.ratio||s.ratio||'Test lightly.';
    const why=info.why||s.why||'Open the recipe to see the layering direction.';
    const season=Array.isArray(info.season)?info.season.join(' · '):String(info.season||s.season||'');
    const occasion=Array.isArray(info.occasion)?info.occasion.join(' · '):String(info.occasion||s.occasion||'');
    const placement=info.placement||(typeof window.svSprayPlacement==='function'?window.svSprayPlacement(perfume(a),perfume(b),score,occasion):'');
    const tested=(typeof window.approvalStatus==='function')?window.approvalStatus(a,b):'';
    return '<article class="sv315Card">'+
      '<div class="sv315CardTop"><div><div class="sv315Pair">'+esc(a)+' + '+esc(b)+'</div><div class="sv315Date">Saved '+esc(s.date||'')+'</div></div><div class="sv315Score">'+esc(score)+'</div></div>'+
      '<div class="sv315Pills"><span class="sv315Pill">'+esc(label)+'</span><span class="sv315Pill">'+esc(type)+'</span>'+(season?'<span class="sv315Pill">'+esc(season)+'</span>':'')+(occasion?'<span class="sv315Pill">'+esc(occasion)+'</span>':'')+(tested?'<span class="sv315Pill">'+esc(tested)+'</span>':'')+'</div>'+
      '<div class="sv315Meta"><div class="sv315Line"><strong>Spray ratio:</strong> '+esc(ratio)+'</div>'+(placement?'<div class="sv315Line"><strong>Where to spray:</strong> '+esc(placement)+'</div>':'')+'<div class="sv315Line sv315Why"><strong>Why it works:</strong> '+esc(why)+'</div></div>'+
      '<div class="sv315CardActions">'+recipeBtn(a,b,score)+'<button class="sv315Btn" type="button" data-sv315-share="1" data-a="'+attr(encodeURIComponent(a))+'" data-b="'+attr(encodeURIComponent(b))+'" data-score="'+attr(score)+'">Share</button>'+(typeof window.toggleSVApproved==='function'?'<button class="sv315Btn" type="button" data-sv315-tested="1" data-a="'+attr(encodeURIComponent(a))+'" data-b="'+attr(encodeURIComponent(b))+'">Toggle tested</button>':'')+'<button class="sv315Btn danger" type="button" data-sv315-delete="'+attr(row.rawIndex)+'">Delete</button></div>'+
    '</article>';
  }
  function empty(){return '<div class="sv315Empty"><div class="sv315EmptyTitle">Your vault is empty.</div><div>Save blends from Find Layers, My Collection or Blend Preview. They will appear here with recipe cards and share tools.</div></div>';}
  function renderVault(){
    const screen=$('#saved'); if(!screen)return;
    const rows=sortedRows(), sum=currentSummary(rows);
    screen.innerHTML='<div class="topbar"><div class="screenTitle">Layering Vault</div><button class="btn btn2 back" onclick="sv315Back()">Back</button></div>'+
      '<div class="sv315VaultShell">'+
        '<section class="sv315Hero"><div class="sv315Kicker">Saved Combos</div><div class="sv315Title">Your Layering Vault.</div><div class="sv315Text">Return to blends worth trying again. Open the recipe, share a JPG card, or keep only your strongest combinations.</div><div class="sv315Stats"><span class="sv315Stat">'+esc(sum.count)+' saved</span><span class="sv315Stat">'+esc(sum.excellent)+' excellent</span><span class="sv315Stat">Best score '+esc(sum.best||0)+'</span></div></section>'+
        '<section class="sv315Tools"><div class="sv315ToolsTop"><div><div class="sv315ToolsTitle">Manage your vault</div><div class="sv315ToolsText">Sort your saved blends or move them between devices with export and import.</div></div><label class="sv315SelectWrap"><span class="sv315SelectLabel">Sort by</span><select class="sv315Select" data-sv315-sort><option value="newest"'+(state.sort==='newest'?' selected':'')+'>Newest saved</option><option value="score"'+(state.sort==='score'?' selected':'')+'>Highest score</option></select></label></div><div class="sv315Actions"><button class="sv315Btn" type="button" data-sv315-export="1">Export Saved</button><button class="sv315Btn" type="button" data-sv315-import-toggle="1">Import Saved</button><button class="sv315Btn danger" type="button" data-sv315-clear="1">Clear Vault</button></div><div class="sv315Import" data-sv315-import-area><textarea data-sv315-import-text placeholder="Paste saved JSON here"></textarea><div class="sv315Actions"><button class="sv315Btn primary" type="button" data-sv315-import-run="1">Import</button></div></div></section>'+
        '<section class="sv315Grid">'+(rows.length?rows.map(card).join(''):empty())+'</section>'+
      '</div>';
  }
  function activate(){ $$('.screen').forEach(function(el){el.classList.remove('active');}); const screen=$('#saved'); if(screen)screen.classList.add('active'); try{window.scrollTo(0,0);}catch(e){} }
  function openVault(){activate();renderVault();}
  function removeRaw(index){const list=safeSaved(); index=Number(index); if(Number.isNaN(index)||index<0||index>=list.length)return; list.splice(index,1); writeSaved(list); renderVault();}
  function clearVault(){if(typeof window.confirm==='function' && !confirm('Clear all saved combos?')) return; localStorage.removeItem('sv_saved'); renderVault();}
  function exportVault(){try{if(typeof window.exportSaved==='function'){window.exportSaved();return;}}catch(e){} const text=JSON.stringify({saved:safeSaved()},null,2); try{navigator.clipboard.writeText(text).then(function(){alert('Saved data copied.');});}catch(e){alert(text);}}
  function importVault(){
    const input=$('[data-sv315-import-text]'); if(!input)return;
    try{const data=JSON.parse(input.value||''); const saved=Array.isArray(data)?data:(Array.isArray(data.saved)?data.saved:null); if(!saved)throw new Error('No saved list'); writeSaved(saved); renderVault(); alert('Imported.');}
    catch(e){alert('Import failed. Check the JSON.');}
  }
  function shareSaved(a,b,score){
    a=decode(a); b=decode(b);
    try{
      if(typeof window.svMakeCleanShareCard==='function'){ const data=window.svMakeCleanShareCard(a,b,Number(score)||0,'','',''); try{window.lastShareData=data;}catch(e){} try{lastShareData=data;}catch(e){} if(typeof window.sv313ShareShareCard==='function'){window.sv313ShareShareCard();return;} }
      if(typeof window.shareCombo==='function'){window.shareCombo(a,b,Number(score)||0);return;}
    }catch(e){console.error(e);}
  }
  function syncBuild(){try{$$('.homeBuild').forEach(function(el){el.textContent=BUILD;});}catch(e){} try{$$('#about .small').forEach(function(el){if((el.textContent||'').trim().indexOf('Build:')===0)el.innerHTML='<strong>Build:</strong> '+BUILD;});}catch(e){} try{$$('.homeActionTitle').forEach(function(el){if((el.textContent||'').trim()==='Saved Combos')el.textContent='Layering Vault';}); $$('.homeActionText').forEach(function(el){if((el.textContent||'').indexOf('Return to your favorites')>=0)el.textContent='Open saved layers, recipes and share cards.';});}catch(e){} }
  window.sv315Back=function(){try{if(previousShow)previousShow('home');}catch(e){}};
  window.sv315OpenVault=openVault;
  window.renderSaved=renderVault;
  window.clearSaved=clearVault;
  window.saveCombo=function(a,b,score){
    const pa=perfume(a), pb=perfume(b); let info={score:Number(score)||0,label:'Saved',type:'Layer',ratio:'Test lightly.',why:'',season:'',occasion:''};
    try{if(typeof window.svScorePairDetailed==='function')info=window.svScorePairDetailed(pa,pb);}catch(e){}
    const saved=safeSaved();
    saved.unshift({id:'sv-'+Date.now()+'-'+Math.random().toString(36).slice(2,8),a:String(a||''),b:String(b||''),score:Math.max(55,Math.min(100,Number(info.score||score||0)))||0,label:info.label||'Saved',type:info.type||'Layer',ratio:info.ratio||'',why:info.why||'',season:info.season||'',occasion:info.occasion||'',date:new Date().toLocaleDateString(),savedAt:Date.now()});
    writeSaved(saved);
    try{if($('#saved')&&$('#saved').classList.contains('active'))renderVault();}catch(e){}
    alert('Saved.');
  };
  document.addEventListener('change',function(e){const sort=e.target&&e.target.closest?e.target.closest('[data-sv315-sort]'):null; if(!sort)return; e.stopImmediatePropagation(); state.sort=sort.value==='score'?'score':'newest'; renderVault();},true);
  document.addEventListener('click',function(e){
    const del=e.target&&e.target.closest?e.target.closest('[data-sv315-delete]'):null; if(del){e.preventDefault();e.stopImmediatePropagation();removeRaw(del.getAttribute('data-sv315-delete'));return;}
    const share=e.target&&e.target.closest?e.target.closest('[data-sv315-share]'):null; if(share){e.preventDefault();e.stopImmediatePropagation();shareSaved(share.getAttribute('data-a'),share.getAttribute('data-b'),share.getAttribute('data-score'));return;}
    const tested=e.target&&e.target.closest?e.target.closest('[data-sv315-tested]'):null; if(tested){e.preventDefault();e.stopImmediatePropagation();try{window.toggleSVApproved(decode(tested.getAttribute('data-a')),decode(tested.getAttribute('data-b')));renderVault();}catch(err){}return;}
    const exp=e.target&&e.target.closest?e.target.closest('[data-sv315-export]'):null; if(exp){e.preventDefault();e.stopImmediatePropagation();exportVault();return;}
    const toggle=e.target&&e.target.closest?e.target.closest('[data-sv315-import-toggle]'):null; if(toggle){e.preventDefault();e.stopImmediatePropagation();const area=$('[data-sv315-import-area]'); if(area)area.style.display=area.style.display==='block'?'none':'block';return;}
    const run=e.target&&e.target.closest?e.target.closest('[data-sv315-import-run]'):null; if(run){e.preventDefault();e.stopImmediatePropagation();importVault();return;}
    const clear=e.target&&e.target.closest?e.target.closest('[data-sv315-clear]'):null; if(clear){e.preventDefault();e.stopImmediatePropagation();clearVault();return;}
  },true);
  window.show=function(id){if(id==='saved'){openVault();return;}return previousShow?previousShow.apply(this,arguments):undefined;};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',syncBuild);else syncBuild();
})();


/* source: sv3152-brand-add-owned */
(function(){
  "use strict";

  const KEYS = [
    "sv_collection",
    "myCollection",
    "svMyCollection",
    "collection",
    "ownedFragrances",
    "svOwnedFragrances"
  ];

  const BAD_KEYS = [
    "sv_owned_persistent_names_v2",
    "scent_viking_owned_names_v2",
    "sv_owned_ui_names_3138",
    "sv_owned_names_3139",
    "sv_owned_persistent_names_3142",
    "sv_owned_persistent_names_3144",
    "sv_owned_persistent_names_3145",
    "sv_owned_persistent_names_3146"
  ];

  function norm(v){
    return String(v || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g,"")
      .replace(/[^a-z0-9]+/g," ")
      .replace(/\s+/g," ")
      .trim();
  }

  function same(a,b){
    const na = norm(a), nb = norm(b);
    if (!na || !nb) return false;
    return na === nb || na.endsWith(" " + nb) || nb.endsWith(" " + na);
  }

  function readArray(key){
    try {
      const data = JSON.parse(localStorage.getItem(key) || "[]");
      return Array.isArray(data) ? data.filter(Boolean) : [];
    } catch(e) {
      return [];
    }
  }

  function unique(list){
    const out = [];
    (list || []).forEach(name => {
      if (!name) return;
      if (!out.some(x => same(x, name))) out.push(String(name).trim());
    });
    return out;
  }

  function readOwned(){
    let out = [];
    KEYS.forEach(k => out = out.concat(readArray(k)));
    try {
      if (typeof svCollectionCache !== "undefined" && Array.isArray(svCollectionCache)) {
        out = out.concat(svCollectionCache);
      }
    } catch(e){}
    return unique(out);
  }

  function writeOwned(list){
    const clean = unique(list);
    KEYS.forEach(k => {
      try { localStorage.setItem(k, JSON.stringify(clean)); } catch(e){}
    });
    // Keep historical keys untouched. Older app builds may still need them
    // when restoring a collection after an update.

    try {
      if (typeof svCollectionCache !== "undefined") svCollectionCache = clean.slice();
    } catch(e){}

    return clean;
  }

  function isOwned(name){
    return readOwned().some(x => same(x, name));
  }

  function addOwned(name){
    if (!name) return false;
    const list = readOwned();
    if (!list.some(x => same(x, name))) list.push(name);
    writeOwned(list);
    return true;
  }

  function removeOwned(name){
    if (!name) return false;
    writeOwned(readOwned().filter(x => !same(x, name)));
    return true;
  }

  function decodeName(v){
    try { return decodeURIComponent(String(v || "")); }
    catch(e){ return String(v || ""); }
  }

  function mark(btn){
    btn.classList.add("owned");
    btn.disabled = true;
    btn.setAttribute("aria-disabled","true");
    btn.textContent = "Owned";
  }

  function unmark(btn){
    btn.classList.remove("owned");
    btn.disabled = false;
    btn.removeAttribute("aria-disabled");
    btn.textContent = "Add";
  }

  function syncButtons(){
    document.querySelectorAll("[data-sv316-add], [data-sv313-add]").forEach(btn => {
      const name = decodeName(btn.getAttribute("data-sv316-add") || btn.getAttribute("data-sv313-add") || "");
      if (!name) return;
      if (isOwned(name)) mark(btn);
      else unmark(btn);
    });
  }

  // Hard override old app collection functions.
  window.getCollection = readOwned;
  window.saveCollection = function(list){ return writeOwned(list || []); };
  window.isInCollection = isOwned;
  window.svMC240ReadOwned = readOwned;
  window.svMC247ReadOwnedRaw = readOwned;
  window.sv308ReadOwned = readOwned;
  window.sv302ReadOwned = readOwned;
  window.svMC240WriteOwned = writeOwned;
  window.svMC247WriteOwned = writeOwned;
  window.sv308WriteOwned = writeOwned;
  window.sv302WriteOwned = writeOwned;
  window.svMC240IsOwned = isOwned;
  window.svMC247IsOwned = isOwned;
  window.svMC248IsOwned = isOwned;
  window.svMC247Add = addOwned;
  window.svMC247Remove = removeOwned;
  window.svMC240Toggle = function(name){
    if (isOwned(name)) removeOwned(name);
    else addOwned(name);
    try { if (typeof renderCollection === "function") renderCollection(); } catch(e){}
    syncButtons();
  };
  window.svMC247Toggle = window.svMC240Toggle;
  window.svMCToggle = window.svMC240Toggle;
  window.svMC246Toggle = window.svMC240Toggle;
  window.toggleCollection = window.svMC240Toggle;

  // Critical fix: capture Add before the old brand-list handler.
  ["pointerdown","mousedown","touchstart","click"].forEach(type => {
    document.addEventListener(type, function(e){
      const btn = e.target && e.target.closest ? e.target.closest("[data-sv316-add], [data-sv313-add]") : null;
      if (!btn) return;

      const name = decodeName(btn.getAttribute("data-sv316-add") || btn.getAttribute("data-sv313-add") || "");
      if (!name) return;

      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();

      addOwned(name);
      mark(btn);

      setTimeout(syncButtons, 0);
      setTimeout(syncButtons, 150);
      return false;
    }, true);
  });

  // Critical fix: capture Remove before old handlers and remove from same source.
  ["pointerdown","mousedown","touchstart","click"].forEach(type => {
    document.addEventListener(type, function(e){
      const action = e.target && e.target.closest ? e.target.closest(".svMC246Action, button, [role='button']") : null;
      if (!action) return;

      const text = norm(action.textContent);
      if (text !== "remove") return;

      const card = action.closest(".svMC240Card, .svCollectionCleanCard, .collectionItem, .match");
      const nameEl = card && card.querySelector(".svMC240Name, .svCollectionCleanName, .collectionName, .matchName");
      const name = nameEl ? String(nameEl.textContent || "").trim() : "";
      if (!name) return;

      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();

      removeOwned(name);
      if (card) card.remove();

      try { if (typeof renderCollection === "function") renderCollection(); } catch(err){}
      setTimeout(syncButtons, 0);
      return false;
    }, true);
  });

  // Do not let old cloud recovery overwrite local state after Add/Remove.
  try {
    if (typeof svCollectionUnsubscribe === "function") svCollectionUnsubscribe();
    svCollectionUnsubscribe = null;
    svCloudReady = false;
    svCloudStatus = "Local storage";
  } catch(e){}

  window.startCollectionListener = function(){};
  window.syncLocalCollectionToCloud = function(){ return Promise.resolve(); };
  window.sv306RecoverCollection = function(){ return Promise.resolve(readOwned()); };
  window.sv308RecoverCollection = function(){ return Promise.resolve(readOwned()); };

  readOwned();
  syncButtons();
  window.addEventListener("pageshow", syncButtons);
  setTimeout(syncButtons, 300);
})();


/* source: sv3160-quality-guard */
(function(){
  "use strict";

  const BUILD = "Scent Viking Build 3.1.314 Collection Profile Scanner";
  const ADD_BUTTONS = "[data-sv316-add], [data-sv313-add], [data-sv319-note-add], [data-sv319-note-toggle]";
  const COLLECTION_KEYS = [
    "sv_collection_v3",
    "sv_collection",
    "sv_collection_backup",
    "myCollection",
    "svMyCollection",
    "collection",
    "ownedFragrances",
    "svOwnedFragrances"
  ];
  const STALE_KEYS = [
    "sv_owned_persistent_names_v2",
    "scent_viking_owned_names_v2",
    "sv_owned_ui_names_3138",
    "sv_owned_names_3139",
    "sv_owned_persistent_names_3142",
    "sv_owned_persistent_names_3144",
    "sv_owned_persistent_names_3145",
    "sv_owned_persistent_names_3146"
  ];

  function $(selector, root){ return (root || document).querySelector(selector); }
  function $$(selector, root){ return Array.from((root || document).querySelectorAll(selector)); }
  function norm(value){
    return String(value || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/&/g, " and ")
      .replace(/[^a-z0-9]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }
  function compact(value){ return norm(value).replace(/\s+/g, ""); }
  function decodeAttr(value){
    try { return decodeURIComponent(String(value || "")); }
    catch(e){ return String(value || ""); }
  }
  function displayName(p){
    return String((p && (p.name || p.shortName)) || p || "").trim();
  }
  function bareTitle(name, brand){
    var title = norm(name);
    var b = norm(brand);
    if (b && title.indexOf(b + " ") === 0) title = title.slice(b.length + 1);
    title = title.replace(/\b(edp|eau de parfum|edt|eau de toilette|edc|eau de cologne|parfum|pure perfume|extrait|intense|absolu|concentree|ml|\d+\s*ml|\d+\s*oz|50ml|75ml|100ml|125ml|150ml|200ml)\b/g, "");
    return title.replace(/\s+/g, " ").trim();
  }
  function perfumeKey(p){
    if (!p) return "";
    var brand = norm(p.brand || "");
    var title = compact((p.shortName || bareTitle(p.name || "", p.brand || "") || p.name || ""));
    return brand && title ? brand + "|" + title : compact((p.brand || "") + " " + (p.name || p.shortName || ""));
  }
  function noteKey(note){ return norm(note); }
  function mergePerfume(base, incoming){
    var out = Object.assign({}, base || {});
    ["brand","name","shortName","gender","shopUrl","source","imageUrl","image"].forEach(function(key){
      if (!out[key] && incoming && incoming[key]) out[key] = incoming[key];
    });
    if (incoming && incoming.name && (!out.name || String(incoming.name).length > String(out.name || "").length)) {
      out.name = incoming.name;
    }
    if (incoming && incoming.shortName && (!out.shortName || String(incoming.shortName).length < String(out.shortName || "").length)) {
      out.shortName = incoming.shortName;
    }
    out.strength = Math.max(Number(out.strength || 0), Number((incoming && incoming.strength) || 0)) || out.strength || (incoming && incoming.strength) || 7;
    var seen = Object.create(null);
    out.notes = [];
    [base && base.notes, incoming && incoming.notes].forEach(function(list){
      (Array.isArray(list) ? list : []).forEach(function(note){
        var key = noteKey(note);
        if (key && !seen[key]) {
          seen[key] = true;
          out.notes.push(String(note).trim());
        }
      });
    });
    return out;
  }
  function uniquePerfumes(list){
    var byKey = Object.create(null);
    var out = [];
    (Array.isArray(list) ? list : []).forEach(function(p){
      var key = perfumeKey(p);
      if (!key) return;
      if (!byKey[key]) {
        byKey[key] = Object.assign({}, p);
        out.push(byKey[key]);
      } else {
        var merged = mergePerfume(byKey[key], p);
        byKey[key] = merged;
        out[out.indexOf(out.find(function(item){ return perfumeKey(item) === key; }))] = merged;
      }
    });
    return out;
  }
  function db(){
    try {
      if (typeof perfumes !== "undefined" && Array.isArray(perfumes)) return perfumes;
    } catch(e) {}
    return Array.isArray(window.perfumes) ? window.perfumes : [];
  }
  function dedupeDatabase(){
    var current = db();
    if (!current.length) return;
    var unique = uniquePerfumes(current);
    try { if (typeof perfumes !== "undefined") perfumes = unique; } catch(e) {}
    window.perfumes = unique;
    window.svPerfumeCanonicalKey = perfumeKey;
    window.svUniquePerfumes = uniquePerfumes;
    window.svQualityGuardStats = {
      before: current.length,
      after: unique.length,
      removed: Math.max(0, current.length - unique.length)
    };
  }
  var ownedListCache = null;
  var ownedSetCache = null;
  var perfumeLookupCache = null;
  var persistTimer = null;

  function perfumeLookup(){
    if (perfumeLookupCache) return perfumeLookupCache;
    var map = Object.create(null);
    db().forEach(function(p){
      if (!p) return;
      var names = [
        p.name,
        p.shortName,
        bareTitle(p.name || "", p.brand || ""),
        (p.brand || "") + " " + (p.shortName || ""),
        (p.brand || "") + " " + (p.name || "")
      ];
      names.forEach(function(name){
        var n = norm(name), c = compact(name);
        if (n && !map[n]) map[n] = p;
        if (c && !map[c]) map[c] = p;
      });
    });
    perfumeLookupCache = map;
    return map;
  }
  function findPerfume(name){
    var q = norm(name), cq = compact(name), map = perfumeLookup();
    return (q && map[q]) || (cq && map[cq]) || null;
  }
  function ownedKey(name){
    var p = findPerfume(name);
    return p ? perfumeKey(p) : compact(name);
  }
  function canonicalOwnedName(name){
    var p = findPerfume(name);
    return p && p.name ? p.name : String(name || "").trim();
  }
  function readArray(key){
    try {
      var parsed = JSON.parse(localStorage.getItem(key) || "[]");
      return Array.isArray(parsed) ? parsed.filter(Boolean) : [];
    } catch(e) {
      return [];
    }
  }
  function readNativeOwned(){
    try {
      var bridge = window.ScentVikingCollection;
      if (!bridge || typeof bridge.load !== "function") return [];
      var parsed = JSON.parse(bridge.load() || "[]");
      return Array.isArray(parsed) ? parsed.filter(Boolean) : [];
    } catch(e) {
      return [];
    }
  }
  function cleanOwnedList(list){
    var seen = Object.create(null);
    var clean = [];
    (Array.isArray(list) ? list : []).forEach(function(name){
      var raw = typeof name === "string" ? name : (name && (name.name || name.fragrance || name.perfume || name.scent || name.title || name.value || name.label));
      var key = ownedKey(raw);
      if (!key || seen[key]) return;
      seen[key] = true;
      clean.push(canonicalOwnedName(raw));
    });
    return clean;
  }
  function resetOwnedCache(list){
    ownedListCache = cleanOwnedList(list);
    ownedSetCache = new Set(ownedListCache.map(ownedKey).filter(Boolean));
    try { if (typeof svCollectionCache !== "undefined") svCollectionCache = ownedListCache.slice(); } catch(e) {}
    try {
      if (typeof svMC248OwnedList !== "undefined") svMC248OwnedList = ownedListCache.slice();
      if (typeof svMC248OwnedSet !== "undefined") svMC248OwnedSet = new Set(ownedListCache.map(ownedKey).filter(Boolean));
    } catch(e) {}
    return ownedListCache;
  }
  function readOwned(){
    if (ownedListCache) return ownedListCache.slice();
    var rows = readNativeOwned();
    COLLECTION_KEYS.forEach(function(key){ rows = rows.concat(readArray(key)); });
    try {
      if (typeof svCollectionCache !== "undefined" && Array.isArray(svCollectionCache)) rows = rows.concat(svCollectionCache);
    } catch(e) {}
    return resetOwnedCache(rows).slice();
  }
  function persistOwnedSoon(clean){
    clearTimeout(persistTimer);
    persistTimer = setTimeout(function(){
      COLLECTION_KEYS.forEach(function(key){
        try { localStorage.setItem(key, JSON.stringify(clean)); } catch(e) {}
      });
      // Migration is additive: never delete a historical collection key.
      try {
        var bridge = window.ScentVikingCollection;
        if (bridge && typeof bridge.save === "function") bridge.save(JSON.stringify(clean));
      } catch(e) {}
      try { if (typeof syncLocalCollectionToCloud === "function") syncLocalCollectionToCloud(clean.slice()); } catch(e) {}
    }, 0);
  }
  function writeOwned(list){
    var clean = resetOwnedCache(list).slice();
    persistOwnedSoon(clean);
    return clean;
  }
  function isOwned(name){
    var key = ownedKey(name);
    if (!key) return false;
    if (!ownedSetCache) readOwned();
    return !!(ownedSetCache && ownedSetCache.has(key));
  }
  function setOwned(name, owned){
    if (!name) return false;
    var key = ownedKey(name);
    if (!key) return false;
    var list = readOwned();
    var exists = isOwned(name);
    if (exists === !!owned) {
      syncMatchingButtons(name, !!owned, document);
      return !!owned;
    }
    if (owned && !exists) list.push(canonicalOwnedName(name));
    if (!owned && exists) list = list.filter(function(item){ return ownedKey(item) !== key; });
    writeOwned(list);
    syncMatchingButtons(name, !!owned, document);
    notifyCollectionChanged(name, !!owned);
    try {
      if (!window.__sv3174UndoRunning && typeof window.sv3174OfferCollectionUndo === "function") {
        window.sv3174OfferCollectionUndo(name, exists);
      }
    } catch(e) {}
    return !!owned;
  }
  function addOwned(name){ return setOwned(name, true); }
  function removeOwned(name){ return setOwned(name, false); }
  function toggleOwned(name){ return setOwned(name, !isOwned(name)); }
  function buttonName(button){
    return decodeAttr(
      button.getAttribute("data-sv316-add") ||
      button.getAttribute("data-sv313-add") ||
      button.getAttribute("data-sv319-note-add") ||
      button.getAttribute("data-sv319-note-toggle") ||
      ""
    );
  }
  function setButton(button, owned){
    if (!button) return;
    button.disabled = false;
    button.removeAttribute("disabled");
    button.removeAttribute("aria-disabled");
    button.setAttribute("aria-pressed", owned ? "true" : "false");
    button.classList.toggle("owned", !!owned);
    button.setAttribute("title", owned ? "Tap to remove from My Collection" : "Add to My Collection");
    var text = owned ? "Owned" : "Add";
    if ((button.textContent || "").trim() !== text) button.textContent = text;
  }
  function syncMatchingButtons(name, owned, root){
    var key = ownedKey(name);
    if (!key) return;
    $$(ADD_BUTTONS, root || document).forEach(function(button){
      var btnName = buttonName(button);
      if (btnName && ownedKey(btnName) === key) setButton(button, owned);
    });
  }
  function syncButtons(root){
    $$(ADD_BUTTONS, root || document).forEach(function(button){
      var name = buttonName(button);
      if (name) setButton(button, isOwned(name));
    });
  }
  var collectionRenderTimer = null;
  function notifyCollectionChanged(name, owned){
    try {
      window.dispatchEvent(new CustomEvent("sv:collectionchange", {
        detail: { name: canonicalOwnedName(name), owned: !!owned, count: readOwned().length }
      }));
    } catch(e) {}
    clearTimeout(collectionRenderTimer);
    collectionRenderTimer = setTimeout(function(){
      try {
        var active = document.querySelector(".screen.active");
        if (active && active.id === "collection" && typeof renderCollection === "function") renderCollection(true);
      } catch(e) {}
    }, 0);
  }
  var syncTimer = null;
  function scheduleSync(root){
    clearTimeout(syncTimer);
    var run = function(){ syncButtons(root || document); syncBuild(); };
    syncTimer = setTimeout(function(){
      if (window.requestIdleCallback) requestIdleCallback(run, { timeout: 500 });
      else run();
    }, 180);
  }
  function bindCollectionChangeRefresh(){
    if (window.__sv3174CollectionCacheRefreshBound) return;
    window.__sv3174CollectionCacheRefreshBound = true;
    window.addEventListener("sv:collectionchange", function(){
      ownedListCache = null;
      ownedSetCache = null;
      readOwned();
      scheduleSync(document);
    });
  }
  function swallowEvent(e){
    if (e.cancelable) e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
  }
  function instantToggleButton(button, e){
    var name = buttonName(button);
    if (!name) return false;
    swallowEvent(e);
    var ownedNow = !isOwned(name);
    setButton(button, ownedNow);
    button.__sv3166HandledUntil = Date.now() + 700;
    syncMatchingButtons(name, ownedNow, document);
    setOwned(name, ownedNow);
    return false;
  }
  var pendingTap = null;
  var cancelClickUntil = 0;
  function eventPoint(e){
    var touch = e.changedTouches && e.changedTouches[0] ? e.changedTouches[0] : null;
    return { x: Number(touch ? touch.clientX : e.clientX) || 0, y: Number(touch ? touch.clientY : e.clientY) || 0 };
  }
  function blockLegacyStart(e){
    var button = e.target && e.target.closest ? e.target.closest(ADD_BUTTONS) : null;
    if (!button) return;
    var point = eventPoint(e);
    pendingTap = { button: button, x: point.x, y: point.y, started: Date.now(), moved: false };
    e.stopPropagation();
    e.stopImmediatePropagation();
  }
  function watchTapMove(e){
    if (!pendingTap) return;
    var point = eventPoint(e);
    if (Math.abs(point.x - pendingTap.x) > 10 || Math.abs(point.y - pendingTap.y) > 10) {
      pendingTap.moved = true;
      cancelClickUntil = Date.now() + 800;
    }
  }
  function finishTap(e){
    if (!pendingTap) return;
    var tap = pendingTap;
    pendingTap = null;
    if (tap.moved || Date.now() - tap.started > 850) {
      cancelClickUntil = Date.now() + 800;
      return;
    }
    return instantToggleButton(tap.button, e);
  }
  function cancelTap(){
    pendingTap = null;
    cancelClickUntil = Date.now() + 800;
  }
  function guardClick(e){
    var button = e.target && e.target.closest ? e.target.closest(ADD_BUTTONS) : null;
    if (!button) return;
    var now = Date.now();
    if (cancelClickUntil > now || (button.__sv3166HandledUntil && button.__sv3166HandledUntil > now)) {
      swallowEvent(e);
      return false;
    }
    return instantToggleButton(button, e);
  }
  function bindAddButtons(){
    if (window.__sv3166InstantAddBound) return;
    window.__sv3166InstantAddBound = true;
    if (window.PointerEvent) {
      window.addEventListener("pointerdown", blockLegacyStart, { capture: true, passive: true });
      window.addEventListener("pointermove", watchTapMove, { capture: true, passive: true });
      window.addEventListener("pointerup", finishTap, { capture: true, passive: false });
      window.addEventListener("pointercancel", cancelTap, { capture: true, passive: true });
      // Some WebViews also emit compatibility touch/mouse starts.
      window.addEventListener("touchstart", blockLegacyStart, { capture: true, passive: true });
      window.addEventListener("mousedown", blockLegacyStart, { capture: true, passive: true });
    } else {
      window.addEventListener("touchstart", blockLegacyStart, { capture: true, passive: true });
      window.addEventListener("touchmove", watchTapMove, { capture: true, passive: true });
      window.addEventListener("touchend", finishTap, { capture: true, passive: false });
      window.addEventListener("touchcancel", cancelTap, { capture: true, passive: true });
      window.addEventListener("mousedown", blockLegacyStart, { capture: true, passive: true });
      window.addEventListener("mousemove", watchTapMove, { capture: true, passive: true });
      window.addEventListener("mouseup", finishTap, { capture: true, passive: false });
    }
    window.addEventListener("click", guardClick, { capture: true, passive: false });
  }
  function listText(items){
    items = (items || []).filter(Boolean);
    if (!items.length) return "";
    if (items.length === 1) return items[0];
    if (items.length === 2) return items[0] + " and " + items[1];
    return items.slice(0, -1).join(", ") + " and " + items[items.length - 1];
  }
  function groupLabel(group){
    return String(group || "scent").replace(/^./, function(ch){ return ch.toUpperCase(); });
  }
  function qualityWhy(a, b, info){
    info = info || {};
    var nameA = (a && (a.shortName || a.name)) || "the first scent";
    var nameB = (b && (b.shortName || b.name)) || "the second scent";
    var aBrain = info.aBrain || (typeof svBrainProfile === "function" ? svBrainProfile(a) : {});
    var bBrain = info.bBrain || (typeof svBrainProfile === "function" ? svBrainProfile(b) : {});
    var shared = Array.isArray(info.shared) ? info.shared.slice(0, 4) : [];
    var score = Number(info.score || 0);
    var lines = [];

    if (shared.length >= 2) {
      lines.push("Bridge notes: " + listText(shared.slice(0, 3)) + " tie " + nameA + " to " + nameB + ".");
    } else if (shared.length === 1) {
      lines.push("The main bridge is " + shared[0] + ", so the blend needs a lighter skin test.");
    } else if (info.familyCompatible) {
      lines.push("There is no obvious shared note, but the scent families still point in the same direction.");
    } else {
      lines.push("This is a contrast blend, so start small and judge it on the drydown.");
    }

    if (aBrain.primary && bBrain.primary) {
      if (aBrain.primary === bBrain.primary) {
        lines.push("Both lean " + aBrain.primary + ", which makes the result focused instead of random.");
      } else {
        lines.push("The main contrast is " + aBrain.primary + " against " + bBrain.primary + ", giving the layer some movement.");
      }
    }

    if (info.riskHits && info.riskHits.length) {
      lines.push("There is a sharper note clash here, so test on paper before wearing it out.");
    } else if (score >= 92) {
      lines.push("High score because the notes, strength and wear setting all line up cleanly.");
    } else if (score >= 78) {
      lines.push("Good score because the pairing has a clear direction without feeling too heavy.");
    } else if (score >= 62) {
      lines.push("Experimental because it changes the character of the first scent noticeably.");
    } else {
      lines.push("Lower score because the profiles need careful dosing to avoid fighting each other.");
    }

    if (info.season || info.occasion) {
      lines.push("Best fit: " + (info.season || "All-season") + ". Most natural use: " + (info.occasion || "Versatile") + ".");
    }
    return lines.slice(0, 4).join(" ");
  }
  function installScoreCalibration(){
    var original = null;
    try { original = typeof svScorePairDetailed === "function" ? svScorePairDetailed : null; } catch(e) {}
    if (!original && typeof window.svScorePairDetailed === "function") original = window.svScorePairDetailed;
    if (!original || original.__sv3160Calibrated) return;

    var generic = Object.create(null);
    ["fresh","sweet","woody","floral","fruity","spice","spicy","amber","musk","woods","dark","clean"].forEach(function(note){ generic[note] = true; });
    function pairNudge(a, b){
      var text = [displayName(a), displayName(b), (a && a.brand) || "", (b && b.brand) || ""].join("|");
      var hash = 0;
      for (var i = 0; i < text.length; i++) hash = (hash * 33 + text.charCodeAt(i)) >>> 0;
      return (hash % 5) - 2;
    }

    function calibratedScore(a, b){
      var info = original(a, b) || {};
      var score = Number(info.score || 0) || 62;
      var shared = Array.isArray(info.shared) ? info.shared.slice() : [];
      var aBrain = info.aBrain || (typeof svBrainProfile === "function" ? svBrainProfile(a) : {});
      var bBrain = info.bBrain || (typeof svBrainProfile === "function" ? svBrainProfile(b) : {});
      var overlap = Array.isArray(info.overlapGroups) ? info.overlapGroups : [];
      var riskHits = Array.isArray(info.riskHits) ? info.riskHits : [];
      var strengthGap = Math.abs(Number(aBrain.strength || (a && a.strength) || 7) - Number(bBrain.strength || (b && b.strength) || 7));
      var specificShared = shared.filter(function(note){ return !generic[norm(note)]; }).length;
      var lift = 0;

      if (shared.length >= 5) lift += 5;
      else if (shared.length === 4) lift += 3;
      else if (shared.length === 3) lift += 2;
      else if (shared.length === 2) lift += 1;
      else if (!shared.length) lift -= 4;

      if (info.familyCompatible) lift += 1;
      if (overlap.length >= 2) lift += 2;
      else if (overlap.length === 1) lift += 1;
      if (specificShared >= 3) lift += 1;
      else if (specificShared >= 2) lift += 1;
      if (strengthGap <= 1) lift += 1;
      else if (strengthGap >= 4) lift -= 5;
      if (riskHits.length) lift -= Math.min(12, 6 + riskHits.length * 3);
      if (aBrain.primary && aBrain.primary === bBrain.primary && shared.length >= 4) lift += 1;
      var hasDnaOverlap = info.reasons && info.reasons.some(function(r){
        return r.indexOf("same fragrance") >= 0 || r.indexOf("same scent") >= 0;
      });
      if (!hasDnaOverlap) {
        var aCount = (a && a.notes) ? a.notes.length : 0;
        var bCount = (b && b.notes) ? b.notes.length : 0;
        var minCount = Math.min(aCount, bCount) || 1;
        var overlapPct = shared.length / minCount;
        if (overlapPct > 0.85) hasDnaOverlap = true;
      }
      if (hasDnaOverlap) lift = Math.min(lift, 0) - 8;
      if (score < 62 && lift > 5) lift = 5;
      lift = Math.max(-12, Math.min(7, lift)) + pairNudge(a, b);

      score = Math.max(25, Math.min(98, Math.round(score + lift)));
      var label = "Risky";
      if (score >= 92) label = "Excellent";
      else if (score >= 78) label = "Good";
      else if (score >= 62) label = "Experimental";

      var type = "Risk Test";
      if (score >= 92 && aBrain.primary && aBrain.primary === bBrain.primary && shared.length >= 4) type = "Boost";
      else if (score >= 78 && aBrain.primary && bBrain.primary && aBrain.primary !== bBrain.primary) type = "Balance";
      else if (score >= 70) type = "Blend";
      else if (score >= 62) type = "Twist";

      var out = Object.assign({}, info, {
        score: score,
        label: label,
        type: type,
        shared: shared,
        aBrain: aBrain,
        bBrain: bBrain,
        overlapGroups: overlap,
        riskHits: riskHits
      });
      if (typeof svSprayRatio === "function") out.ratio = svSprayRatio(a, b, score);
      if (typeof window.svSprayPlacement === "function") out.placement = window.svSprayPlacement(a, b, score, out.occasion);
      out.why = qualityWhy(a, b, out);
      return out;
    }
    calibratedScore.__sv3160Calibrated = true;
    calibratedScore.__sv3160Original = original;
    try { svScorePairDetailed = calibratedScore; } catch(e) {}
    window.svScorePairDetailed = calibratedScore;
    try { scorePair = function(a, b){ return calibratedScore(a, b).score; }; } catch(e) {}
    window.scorePair = function(a, b){ return calibratedScore(a, b).score; };
  }
  function installWhyOverride(){
    try { svLayerWhy = qualityWhy; } catch(e) {}
    window.svLayerWhy = qualityWhy;
  }
  function syncBuild(){
    try { $$(".homeBuild").forEach(function(el){ el.textContent = BUILD; }); } catch(e) {}
    try {
      $$("#about .small").forEach(function(el){
        if ((el.textContent || "").trim().indexOf("Build:") === 0) el.innerHTML = "<strong>Build:</strong> " + BUILD;
      });
    } catch(e) {}
    try {
      var counter = $("#counter");
      var brands = Object.create(null);
      db().forEach(function(p){ if (p && p.brand) brands[norm(p.brand)] = true; });
      if (counter) counter.textContent = db().length + " fragrances | " + Object.keys(brands).length + " brands";
    } catch(e) {}
  }
  function installCollectionApi(){
    window.getCollection = readOwned;
    window.saveCollection = function(list){ return writeOwned(list || []); };
    window.isInCollection = isOwned;
    window.svMC240ReadOwned = readOwned;
    window.svMC247ReadOwnedRaw = readOwned;
    window.sv308ReadOwned = readOwned;
    window.sv302ReadOwned = readOwned;
    window.svMC240WriteOwned = writeOwned;
    window.svMC247WriteOwned = writeOwned;
    window.sv308WriteOwned = writeOwned;
    window.sv302WriteOwned = writeOwned;
    window.svMC240IsOwned = isOwned;
    window.svMC247IsOwned = isOwned;
    window.svMC248IsOwned = isOwned;
    window.svAddIsOwned = isOwned;
    window.svMC247Add = addOwned;
    window.svAddAdd = function(name){ addOwned(name); scheduleSync(); return true; };
    window.svMC247Remove = removeOwned;
    window.svAddRemove = function(name){ removeOwned(name); scheduleSync(); return true; };
    window.svMC248Toggle = function(event, name){
      if (event && event.preventDefault) {
        event.preventDefault();
        event.stopPropagation();
      } else if (!name) {
        name = event;
      }
      toggleOwned(name);
      return false;
    };
    window.toggleCollection = function(name){ toggleOwned(name); };
    window.svMC240Toggle = window.toggleCollection;
    window.svMC247Toggle = window.toggleCollection;
    window.svMCToggle = window.toggleCollection;
    window.svMC246Toggle = window.toggleCollection;
    try { getCollection = readOwned; } catch(e) {}
    try { isInCollection = isOwned; } catch(e) {}
    try { toggleCollection = window.toggleCollection; } catch(e) {}
  }
  function hydrateNativeBackup(){
    ownedListCache = null;
    ownedSetCache = null;
    writeOwned(readOwned());
    syncButtons();
  }
  function observeNewRows(){
    if (!window.MutationObserver || !document.body) return;
    var observer = new MutationObserver(function(mutations){
      for (var i = 0; i < mutations.length; i++) {
        if (mutations[i].addedNodes && mutations[i].addedNodes.length) { scheduleSync(document.body); break; }
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }
  function start(){
    dedupeDatabase();
    installCollectionApi();
    bindCollectionChangeRefresh();
    installScoreCalibration();
    installWhyOverride();
    bindAddButtons();
    hydrateNativeBackup();
    syncButtons();
    syncBuild();
    observeNewRows();
    setTimeout(function(){ syncButtons(); syncBuild(); }, 250);
    setTimeout(hydrateNativeBackup, 450);
    setTimeout(function(){ syncButtons(); syncBuild(); }, 1000);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();


/* source: sv3162-app-back-guard */
(function(){
  "use strict";
  if (window.__sv3162AppBackGuardInstalled) return;
  window.__sv3162AppBackGuardInstalled = true;

  var BUILD = "Scent Viking Build 3.1.314 Collection Profile Scanner";
  var suppress = false;
  var lastScreen = "";
  var recordTimer = null;

  function activeScreen(){
    var active = document.querySelector(".screen.active");
    return active && active.id ? active.id : "home";
  }
  function urlFor(id){
    return location.pathname + location.search + "#" + (id || "home");
  }
  function stateFor(id){
    var base = {};
    try { base = Object.assign({}, history.state || {}); } catch(e) {}
    base.sv3162 = true;
    base.sv313 = true;
    base.svScreen = id || "home";
    base.screen = id || "home";
    base.overlay = "";
    return base;
  }
  function replaceScreenState(id){
    try { history.replaceState(stateFor(id), "", urlFor(id)); } catch(e) {}
  }
  function pushScreenState(id){
    try {
      var current = history.state || {};
      var currentScreen = current.screen || current.svScreen || "";
      if (currentScreen === id && (current.sv3162 || current.sv313 || current.svScreen)) return;
      history.pushState(stateFor(id), "", urlFor(id));
    } catch(e) {}
  }
  function showScreen(id){
    id = id || "home";
    try {
      if (typeof window.show === "function") {
        window.show(id);
        return;
      }
    } catch(e) {}
    try {
      document.querySelectorAll(".screen").forEach(function(screen){ screen.classList.remove("active"); });
      var target = document.getElementById(id) || document.getElementById("home");
      if (target) target.classList.add("active");
      window.scrollTo(0, 0);
    } catch(e) {}
  }
  function recordScreen(){
    if (suppress) return;
    var id = activeScreen();
    if (!id || id === lastScreen) return;
    lastScreen = id;
    if (id === "home") replaceScreenState(id);
    else pushScreenState(id);
  }
  function scheduleRecord(){
    clearTimeout(recordTimer);
    recordTimer = setTimeout(recordScreen, 40);
  }
  function wrapShow(){
    if (typeof window.show !== "function" || window.show.__sv3162Wrapped) return;
    var oldShow = window.show;
    var wrapped = function(){
      var result = oldShow.apply(this, arguments);
      scheduleRecord();
      return result;
    };
    wrapped.__sv3162Wrapped = true;
    window.show = wrapped;
  }
  function syncBuild(){
    try { document.querySelectorAll(".homeBuild").forEach(function(el){ el.textContent = BUILD; }); } catch(e) {}
    try {
      document.querySelectorAll("#about .small").forEach(function(el){
        if ((el.textContent || "").trim().indexOf("Build:") === 0) el.innerHTML = "<strong>Build:</strong> " + BUILD;
      });
    } catch(e) {}
  }
  function handlePop(event){
    var state = event.state || {};
    var target = state.screen || state.svScreen || "";
    if (!target && activeScreen() !== "home") target = "home";
    if (!target) return;

    suppress = true;
    try {
      showScreen(target);
      lastScreen = target;
    } finally {
      setTimeout(function(){
        suppress = false;
        replaceScreenState(activeScreen());
      }, 0);
    }
  }
  function bindBackButtons(){
    document.addEventListener("click", function(event){
      var back = event.target && event.target.closest ? event.target.closest(".back,[data-sv-back]") : null;
      if (!back || activeScreen() === "home") return;
      var state = history.state || {};
      if (!state.sv3162 && !state.sv313 && !state.svScreen) return;
      event.preventDefault();
      event.stopPropagation();
      try { history.back(); } catch(e) { showScreen("home"); }
    }, true);
  }
  function start(){
    lastScreen = activeScreen();
    replaceScreenState(lastScreen || "home");
    wrapShow();
    syncBuild();
    bindBackButtons();
    try {
      var observer = new MutationObserver(scheduleRecord);
      observer.observe(document.body || document.documentElement, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ["class"]
      });
    } catch(e) {}
    window.addEventListener("popstate", handlePop, true);
    setTimeout(function(){ wrapShow(); syncBuild(); scheduleRecord(); }, 250);
    setTimeout(function(){ wrapShow(); syncBuild(); scheduleRecord(); }, 1000);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();


/* source: sv3168-style-intent */
(function(){
  if (window.svStyleDirection) return;
  function txt(v){ return String(v == null ? "" : v); }
  function arr(v){ return Array.isArray(v) ? v : []; }
  function norm(v){ return txt(v).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim(); }
  function has(h, term){ var t = norm(term); return !!(t && (" " + h + " ").indexOf(" " + t + " ") >= 0); }
  var feminineTerms = ["floral","white floral","rose","jasmine","tuberose","peony","violet","iris","ylang","orange blossom","vanilla","marshmallow","sugar","caramel","praline","pear","peach","lychee","raspberry","strawberry","cherry","coconut","powdery","soft musk"];
  var masculineTerms = ["woody","woods","cedar","sandalwood","vetiver","oakmoss","patchouli","oud","leather","suede","tobacco","smoke","smoky","incense","birch","dark","rum","whiskey","cognac","pepper","cardamom","saffron","spice","spicy"];
  var unisexTerms = ["citrus","bergamot","lemon","lime","grapefruit","orange","mandarin","musk","amber","ambroxan","fresh","clean","green","aquatic","marine","tea","lavender","mint","ginger","aromatic"];
  function textFor(p){
    if (!p) return "";
    return norm([p.name,p.brand,p.gender,p.category,p.family,p.scentFamily,p.profile,p.type].concat(arr(p.notes),arr(p.accords),arr(p.families)).join(" "));
  }
  function scoreOne(p){
    var h = textFor(p), feminine = 0, masculine = 0, unisex = 0;
    feminineTerms.forEach(function(t){ if(has(h,t)) feminine += 1; });
    masculineTerms.forEach(function(t){ if(has(h,t)) masculine += 1; });
    unisexTerms.forEach(function(t){ if(has(h,t)) unisex += 1; });
    var gender = norm((p && (p.gender || p.category)) || "");
    if (gender === "women" || gender === "woman" || gender === "female") feminine += 0.75;
    if (gender === "men" || gender === "man" || gender === "male") masculine += 0.75;
    if (gender === "unisex") unisex += 1.25;
    var strength = Number((p && (p.strength || p.intensity)) || 0) || 0;
    if (strength >= 9 && masculine > feminine) masculine += 0.35;
    if (!h) unisex += 1;
    return {feminine:feminine, masculine:masculine, unisex:unisex};
  }
  window.svStyleDirection = function(a,b){
    var sa = scoreOne(a), sb = b ? scoreOne(b) : {feminine:0,masculine:0,unisex:0};
    var feminine = sa.feminine + sb.feminine;
    var masculine = sa.masculine + sb.masculine;
    var unisex = sa.unisex + sb.unisex;
    var diff = feminine - masculine;
    if (Math.abs(diff) < 1.35 || unisex >= Math.max(feminine, masculine) * 0.8) return {style:"unisex", label:"Unisex", feminine:feminine, masculine:masculine, unisex:unisex};
    if (diff > 0) return {style:"feminine", label:"Feminine leaning", feminine:feminine, masculine:masculine, unisex:unisex};
    return {style:"masculine", label:"Masculine leaning", feminine:feminine, masculine:masculine, unisex:unisex};
  };
  window.svStyleMatches = function(info, target){
    target = norm(target || "all");
    if (!target || target === "all") return true;
    if (!info || !info.style) return true;
    if (info.style === target) return true;
    return info.style === "unisex";
  };
})();


/* source: sv3167-lazy-feature-loader */
(function(){
  "use strict";
  var BUILD = "Scent Viking Build 3.1.314 Collection Profile Scanner";
  var VERSION = "3.1.314";
  var featureFiles = {
    find: "assets/js/features/find-layers.js?v=" + VERSION,
    blend: "assets/js/features/blend-preview.js?v=" + VERSION,
    personal: "assets/js/features/personal-recommendations.js?v=" + VERSION,
    stats: "assets/js/features/scent-profile.js?v=" + VERSION
  };
  var featurePromises = Object.create(null);
  var baseShow = typeof window.show === "function" ? window.show : null;

  function showScreen(id){
    try {
      document.querySelectorAll(".screen").forEach(function(screen){ screen.classList.remove("active"); });
      var screen = document.getElementById(id);
      if (screen) screen.classList.add("active");
      window.scrollTo(0, 0);
    } catch(e) {}
  }
  function loadFeature(name){
    if (featurePromises[name]) return featurePromises[name];
    featurePromises[name] = new Promise(function(resolve, reject){
      var src = featureFiles[name];
      if (!src) { reject(new Error("Unknown feature " + name)); return; }
      var existing = document.querySelector('script[data-sv-feature="' + name + '"]');
      if (existing && existing.__svLoaded) { resolve(); return; }
      var script = existing || document.createElement("script");
      script.src = src;
      script.async = false;
      script.defer = false;
      script.setAttribute("data-sv-feature", name);
      script.onload = function(){ script.__svLoaded = true; resolve(); };
      script.onerror = function(){ reject(new Error("Could not load " + src)); };
      if (!existing) document.head.appendChild(script);
    });
    return featurePromises[name];
  }
  function syncBuild(){
    try { document.querySelectorAll(".homeBuild").forEach(function(el){ el.textContent = BUILD; }); } catch(e) {}
    try { document.querySelectorAll("#about .small").forEach(function(el){ if ((el.textContent || "").trim().indexOf("Build:") === 0) el.innerHTML = "<strong>Build:</strong> " + BUILD; }); } catch(e) {}
  }
  function scheduleHomePreview(){
    var run = function(){
      try {
        var active = document.querySelector(".screen.active");
        if (active && active.id && active.id !== "home") return;
      } catch(e) {}
      loadFeature("personal").then(function(){
        if (typeof window.sv3176RefreshHomePreview === "function") window.sv3176RefreshHomePreview();
      }).catch(function(){});
    };
    if ("requestIdleCallback" in window) {
      try { window.requestIdleCallback(run, { timeout: 1800 }); return; } catch(e) {}
    }
    setTimeout(run, 700);
  }
  function openFind(ownedOnly){
    showScreen("find");
    return loadFeature("find").then(function(){
      if (typeof window.sv320OpenFind === "function") return window.sv320OpenFind(!!ownedOnly);
      if (typeof window.bestLayers === "function" && window.bestLayers !== openFind) return window.bestLayers(!!ownedOnly);
    });
  }
  function openBlend(){
    showScreen("blend");
    return loadFeature("blend").then(function(){
      if (typeof window.sv314OpenBlend === "function" && !window.sv314OpenBlend.__svLazyBlend) return window.sv314OpenBlend();
      if (typeof window.previewBlend === "function" && !window.previewBlend.__svLazyBlend) return window.previewBlend();
    });
  }
  function openPersonal(mode){
    showScreen("personal");
    return loadFeature("personal").then(function(){
      if (typeof window.sv3176OpenPersonal === "function" && !window.sv3176OpenPersonal.__svLazyPersonal) return window.sv3176OpenPersonal(mode || "best");
    });
  }
  function lazyBlend(){ return openBlend(); }
  function lazyPersonal(mode){ return openPersonal(mode || "best"); }
  lazyBlend.__svLazyBlend = true;
  lazyPersonal.__svLazyPersonal = true;

  window.svLoadFeature = loadFeature;
  window.sv309OpenFindLite = function(){ return openFind(false); };
  window.bestLayers = function(ownedOnly){ return openFind(!!ownedOnly); };
  window.previewBlend = lazyBlend;
  window.sv314OpenBlend = lazyBlend;
  window.sv3176OpenPersonal = lazyPersonal;

  function openProfile(){
    showScreen("stats");
    return loadFeature("stats").then(function(){
      if (typeof window.svRenderProfile === "function") window.svRenderProfile();
    });
  }

  window.svOpenProfile = openProfile;

  window.show = function(id){
    if (id === "find") return openFind(false);
    if (id === "blend") return openBlend();
    if (id === "personal") return openPersonal("best");
    if (id === "stats") return openProfile();
    if (id === "home") {
      try {
        document.querySelectorAll(".screen").forEach(function(s){ s.classList.remove("active"); });
        var t = document.getElementById(id);
        if (t) t.classList.add("active");
        window.scrollTo(0, 0);
      } catch(e) {}
      return;
    }
    return showScreen(id);
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function(){ syncBuild(); scheduleHomePreview(); });
  } else {
    syncBuild();
    scheduleHomePreview();
  }
  setTimeout(syncBuild, 250);
})();


/* source: sv3169-navigation-back-fix */
(function(){
  "use strict";
  if (window.__sv3169NavigationBackFixInstalled) return;
  window.__sv3169NavigationBackFixInstalled = true;

  var BUILD = "Scent Viking Build 3.1.314 Collection Profile Scanner";
  var baseShow = typeof window.show === "function" ? window.show : null;
  var suppress = false;
  var lastScreen = "";
  var recordTimer = null;
  var stack = [];

  function activeScreen(){
    var active = document.querySelector(".screen.active");
    return active && active.id ? active.id : "home";
  }
  function urlFor(id){
    return location.pathname + location.search + "#" + (id || "home");
  }
  function stateFor(id){
    var state = {};
    try { state = Object.assign({}, history.state || {}); } catch(e) {}
    state.sv3169 = true;
    state.sv3162 = true;
    state.sv313 = true;
    state.svScreen = id || "home";
    state.screen = id || "home";
    state.overlay = "";
    return state;
  }
  function replaceState(id){
    try { history.replaceState(stateFor(id), "", urlFor(id)); } catch(e) {}
  }
  function pushState(id){
    try {
      var current = history.state || {};
      var currentScreen = current.screen || current.svScreen || "";
      if (currentScreen === id && (current.sv3169 || current.sv3162 || current.sv313 || current.svScreen)) return;
      history.pushState(stateFor(id), "", urlFor(id));
    } catch(e) {}
  }
  function manualShow(id){
    id = id || "home";
    try {
      document.querySelectorAll(".screen").forEach(function(screen){
        screen.classList.remove("active");
        if (screen.style.display) screen.style.display = "";
      });
      var target = document.getElementById(id) || document.getElementById("home");
      if (target) {
        target.classList.add("active");
        if (target.style.display) target.style.display = "";
      }
      window.scrollTo(0, 0);
    } catch(e) {}
  }
  function directShow(id){
    suppress = true;
    try {
      try {
        document.querySelectorAll(".screen").forEach(function(s){
          if (s.style.display) s.style.display = "";
        });
      } catch(e) {}
      if (baseShow && baseShow !== window.show) baseShow(id || "home");
      else manualShow(id || "home");
    } catch(e) {
      manualShow(id || "home");
    } finally {
      setTimeout(function(){ suppress = false; }, 0);
    }
  }
  function remember(id){
    id = id || activeScreen() || "home";
    if (!stack.length) stack.push("home");
    if (id === "home") {
      stack = ["home"];
      return;
    }
    if (stack[stack.length - 1] !== id) stack.push(id);
    if (stack.length > 12) stack = ["home"].concat(stack.slice(-11));
  }
  function trimStackTo(id){
    id = id || "home";
    var idx = -1;
    for (var i = stack.length - 1; i >= 0; i--) {
      if (stack[i] === id) { idx = i; break; }
    }
    if (idx >= 0) stack = stack.slice(0, idx + 1);
    else remember(id);
  }
  function recordScreen(preferred){
    if (suppress) return;
    var id = preferred || activeScreen() || "home";
    if (!id) return;
    if (id === lastScreen) return;
    lastScreen = id;
    remember(id);
    if (id === "home") replaceState(id);
    else pushState(id);
  }
  function scheduleRecord(preferred){
    clearTimeout(recordTimer);
    recordTimer = setTimeout(function(){ recordScreen(preferred); }, 60);
  }
  function wrapShow(){
    if (typeof window.show !== "function" || window.show.__sv3169Wrapped) return;
    baseShow = window.show;
    var wrapped = function(id){
      var result = baseShow.apply(this, arguments);
      try {
        var target = document.getElementById(id || activeScreen());
        if (target && target.style.display) target.style.display = "";
      } catch(e) {}
      scheduleRecord(id || activeScreen());
      return result;
    };
    wrapped.__sv3169Wrapped = true;
    window.show = wrapped;
  }
  function wrapOpeners(){
    var targets = {
      sv309OpenFindLite: "find",
      bestLayers: "find",
      sv320OpenFind: "find",
      svOpenCollectionFast: "collection",
      sv325OpenCollection: "collection",
      previewBlend: "blend",
      sv314OpenBlend: "blend",
      svOpenProfile: "stats"
    };
    Object.keys(targets).forEach(function(name){
      var fn = window[name];
      if (typeof fn !== "function" || fn.__sv3169Wrapped) return;
      var target = targets[name];
      var wrapped = function(){
        var result = fn.apply(this, arguments);
        scheduleRecord(target);
        return result;
      };
      wrapped.__sv3169Wrapped = true;
      window[name] = wrapped;
    });
    window.sv320Back = function(){ goBackInsideApp(); };
    window.sv3169GoBackInsideApp = goBackInsideApp;
  }
  function goBackInsideApp(){
    var current = activeScreen();
    if (!current || current === "home") {
      replaceState("home");
      stack = ["home"];
      return;
    }
    if (!stack.length) stack = ["home", current];
    if (stack[stack.length - 1] === current && stack.length > 1) stack.pop();
    var target = stack[stack.length - 1] || "home";
    directShow(target);
    lastScreen = target;
    replaceState(target);
    if (target === "home") stack = ["home"];
  }
  function bindBackButtons(){
    if (document.documentElement.dataset.sv3169BackBound === "1") return;
    document.documentElement.dataset.sv3169BackBound = "1";
    document.addEventListener("click", function(event){
      var back = event.target && event.target.closest ? event.target.closest(".back,[data-sv-back]") : null;
      if (!back || activeScreen() === "home") return;
      event.preventDefault();
      event.stopImmediatePropagation();
      goBackInsideApp();
    }, true);
  }
  function handlePop(event){
    var state = event.state || {};
    var target = state.screen || state.svScreen || "";
    if (!target && activeScreen() !== "home") target = "home";
    if (!target) {
      replaceState("home");
      stack = ["home"];
      return;
    }
    directShow(target);
    lastScreen = target;
    trimStackTo(target);
    setTimeout(function(){ replaceState(activeScreen() || target); }, 10);
  }
  function syncBuild(){
    try { document.querySelectorAll(".homeBuild").forEach(function(el){ el.textContent = BUILD; }); } catch(e) {}
    try {
      document.querySelectorAll("#about .small").forEach(function(el){
        if ((el.textContent || "").trim().indexOf("Build:") === 0) el.innerHTML = "<strong>Build:</strong> " + BUILD;
      });
    } catch(e) {}
  }
  function start(){
    lastScreen = activeScreen() || "home";
    stack = [lastScreen || "home"];
    replaceState(lastScreen || "home");
    wrapShow();
    wrapOpeners();
    bindBackButtons();
    syncBuild();
    window.addEventListener("popstate", handlePop, true);
    try {
      new MutationObserver(function(){ setTimeout(wrapOpeners, 0); }).observe(document.documentElement, {childList:true, subtree:true});
    } catch(e) {}
    setTimeout(function(){ wrapShow(); wrapOpeners(); syncBuild(); scheduleRecord(); }, 250);
    setTimeout(function(){ wrapShow(); wrapOpeners(); syncBuild(); scheduleRecord(); }, 1000);
    setTimeout(function(){ wrapShow(); wrapOpeners(); syncBuild(); scheduleRecord(); }, 2500);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();

/* source: sv3170-button-hardening */
(function(){
  "use strict";
  if (window.__sv3170ButtonHardeningInstalled) return;
  window.__sv3170ButtonHardeningInstalled = true;

  function hardenButtons(root){
    try {
      (root || document).querySelectorAll("button:not([type])").forEach(function(button){
        button.setAttribute("type", "button");
      });
    } catch(e) {}
  }
  function isDisabled(el){
    return !el || el.getAttribute("aria-disabled") === "true" || el.classList.contains("disabled") || el.classList.contains("owned") && el.tagName !== "BUTTON";
  }
  function installRoleButtonKeyboard(){
    if (document.documentElement.dataset.sv3170RoleButtons === "1") return;
    document.documentElement.dataset.sv3170RoleButtons = "1";
    document.addEventListener("keydown", function(event){
      if (event.defaultPrevented) return;
      if (event.key !== "Enter" && event.key !== " ") return;
      var target = event.target && event.target.closest ? event.target.closest('[role="button"]') : null;
      if (!target || /^(BUTTON|A|INPUT|TEXTAREA|SELECT)$/i.test(target.tagName || "")) return;
      if (isDisabled(target)) return;
      event.preventDefault();
      target.click();
    }, true);
  }
  function start(){
    hardenButtons(document);
    installRoleButtonKeyboard();
    try {
      new MutationObserver(function(records){
        records.forEach(function(record){
          record.addedNodes && Array.prototype.forEach.call(record.addedNodes, function(node){
            if (node && node.nodeType === 1) hardenButtons(node);
          });
        });
      }).observe(document.documentElement, {childList:true, subtree:true});
    } catch(e) {}
    setTimeout(function(){ hardenButtons(document); }, 300);
    setTimeout(function(){ hardenButtons(document); }, 1200);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();

/* source: sv3171-capacitor-back-navigation */
(function(){
  "use strict";
  if (window.__sv3171CapacitorBackNavigationInstalled) return;
  window.__sv3171CapacitorBackNavigationInstalled = true;

  var BUILD = "Scent Viking Build 3.1.314 Collection Profile Scanner";
  var listenerInstalled = false;

  function activeScreen(){
    var active = document.querySelector(".screen.active");
    return active && active.id ? active.id : "home";
  }
  function isVisible(el){
    if (!el) return false;
    if (el.hidden) return false;
    var style = window.getComputedStyle ? window.getComputedStyle(el) : null;
    return !style || (style.display !== "none" && style.visibility !== "hidden" && Number(style.opacity || 1) !== 0);
  }
  function closeOverlays(){
    var closed = false;
    try {
      var share = document.getElementById("shareModal");
      if (share && isVisible(share)) {
        if (typeof window.closeShareModal === "function") window.closeShareModal();
        else share.style.display = "none";
        closed = true;
      }
    } catch(e) {}
    try {
      var add = document.getElementById("svAddOverlay");
      if (add && add.getAttribute("aria-hidden") !== "true" && isVisible(add)) {
        if (typeof window.svAddClose === "function") window.svAddClose();
        else add.setAttribute("aria-hidden", "true");
        closed = true;
      }
    } catch(e) {}
    try {
      ["sv312RecipeOverlay", "sv318OwnedLayerOverlay", "svLiveBlendOverlay", "svBlendPickerOverlay", "svIsoBlendOverlay", "sv3171LegacyBlendPicker"].forEach(function(id){
        var el = document.getElementById(id);
        if (el && isVisible(el)) { el.remove(); closed = true; }
      });
    } catch(e) {}
    try {
      var scan = document.getElementById("svScanOverlay");
      if (scan && isVisible(scan)) {
        if (typeof window.svScanClose === "function") window.svScanClose();
        else scan.remove();
        closed = true;
      }
    } catch(e) {}
    try {
      document.querySelectorAll(".sv3171RecipeDropdown:not([hidden])").forEach(function(el){ el.hidden = true; closed = true; });
    } catch(e) {}
    try {
      document.querySelectorAll("#blend [data-sv319-brand-menu]:not([hidden])").forEach(function(menu){
        menu.hidden = true;
        closed = true;
      });
      document.querySelectorAll("#blend [data-sv319-brand-toggle].active").forEach(function(btn){
        btn.classList.remove("active");
        btn.setAttribute("aria-expanded", "false");
      });
    } catch(e) {}
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
    return closed;
  }
  function goBackInsideApp(){
    var current = activeScreen();
    if (!current || current === "home") return false;
    try {
      if (typeof window.sv3169GoBackInsideApp === "function") {
        window.sv3169GoBackInsideApp();
        return true;
      }
    } catch(e) {}
    try {
      if (typeof window.show === "function") window.show("home");
      else {
        document.querySelectorAll(".screen").forEach(function(screen){ screen.classList.remove("active"); });
        var home = document.getElementById("home");
        if (home) home.classList.add("active");
      }
      window.scrollTo(0, 0);
      return true;
    } catch(e) { return false; }
  }
  function handleBack(){
    if (closeOverlays()) return true;
    return goBackInsideApp();
  }
  function syncBuild(){
    try { document.querySelectorAll(".homeBuild").forEach(function(el){ el.textContent = BUILD; }); } catch(e) {}
    try { document.querySelectorAll("#about .small").forEach(function(el){ if ((el.textContent || "").trim().indexOf("Build:") === 0) el.innerHTML = "<strong>Build:</strong> " + BUILD; }); } catch(e) {}
  }
  function installCapacitorBack(){
    if (listenerInstalled) return;
    var cap = window.Capacitor || null;
    var app = cap && cap.Plugins && cap.Plugins.App ? cap.Plugins.App : (window.CapacitorApp || null);
    if (!app || typeof app.addListener !== "function") return;
    listenerInstalled = true;
    try {
      app.addListener("backButton", function(){
        var consumed = handleBack();
        if (!consumed && activeScreen() === "home" && typeof app.exitApp === "function") app.exitApp();
      });
    } catch(e) { listenerInstalled = false; }
  }
  window.sv3171HandleAndroidBack = handleBack;
  function start(){
    syncBuild();
    installCapacitorBack();
    setTimeout(installCapacitorBack, 250);
    setTimeout(installCapacitorBack, 1200);
    setTimeout(syncBuild, 500);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();

/* source: sv3171-submit-recipe-search-fix */
(function(){
  "use strict";
  if (window.__sv3171SubmitRecipeSearchFixInstalled) return;
  window.__sv3171SubmitRecipeSearchFixInstalled = true;

  var timers = Object.create(null);
  var cache = null;
  var suppressInputUntil = 0;
  function txt(v){ return String(v == null ? "" : v); }
  function esc(v){ return txt(v).replace(/[&<>"']/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]; }); }
  function norm(v){ return txt(v).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim(); }
  function data(){
    if (cache) return cache;
    var rows = [];
    try {
      var source = Array.isArray(window.perfumes) ? window.perfumes : (typeof perfumes !== "undefined" && Array.isArray(perfumes) ? perfumes : []);
      rows = source.map(function(p, index){
        var name = txt(p && (p.name || p.shortName));
        var brand = txt(p && (p.brand || p.house || "Other"));
        var shortName = txt(p && p.shortName);
        var gender = txt(p && (p.gender || p.category || "Unisex"));
        var notes = Array.isArray(p && p.notes) ? p.notes.slice(0, 4).join(", ") : "";
        return { index:index, name:name, brand:brand, shortName:shortName, gender:gender, notes:notes, search:norm([brand, name, shortName, gender, notes].join(" ")) };
      }).filter(function(row){ return row.name; });
      rows.sort(function(a,b){ return (a.brand + " " + (a.shortName || a.name)).localeCompare(b.brand + " " + (b.shortName || b.name), undefined, {sensitivity:"base"}); });
    } catch(e) { rows = []; }
    cache = rows;
    return rows;
  }
  function matches(q){
    q = norm(q);
    if (q.length < 2) return [];
    var words = q.split(/\s+/).filter(Boolean);
    var out = [];
    var rows = data();
    for (var i = 0; i < rows.length && out.length < 30; i++) {
      var ok = true;
      for (var w = 0; w < words.length; w++) {
        if (rows[i].search.indexOf(words[w]) < 0) { ok = false; break; }
      }
      if (ok) out.push(rows[i]);
    }
    return out;
  }
  function inputSlot(input){ return input && input.id === "submitFrag2Search" ? "2" : "1"; }
  function dropdownFor(input){
    var wrap = input && input.closest ? input.closest(".sv3171RecipeSuggestWrap") : null;
    return wrap ? wrap.querySelector(".sv3171RecipeDropdown") : null;
  }
  function ensure(input){
    if (!input) return null;
    input.removeAttribute("list");
    input.setAttribute("autocomplete", "off");
    input.setAttribute("autocorrect", "off");
    input.setAttribute("spellcheck", "false");
    input.setAttribute("inputmode", "search");
    var parent = input.parentNode;
    if (!parent) return null;
    var wrap = input.closest && input.closest(".sv3171RecipeSuggestWrap");
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.className = "sv3171RecipeSuggestWrap";
      parent.insertBefore(wrap, input);
      wrap.appendChild(input);
    }
    var dropdown = wrap.querySelector(".sv3171RecipeDropdown");
    if (!dropdown) {
      dropdown = document.createElement("div");
      dropdown.className = "sv3171RecipeDropdown";
      dropdown.setAttribute("role", "listbox");
      dropdown.setAttribute("data-sv3171-recipe-dropdown", inputSlot(input));
      dropdown.hidden = true;
      wrap.appendChild(dropdown);
    }
    return dropdown;
  }
  function render(input){
    var dropdown = ensure(input);
    if (!dropdown) return;
    var q = input.value || "";
    var rows = matches(q);
    if (norm(q).length < 2) {
      dropdown.innerHTML = '<div class="sv3171RecipeEmpty">Type 2 letters to search the fragrance database.</div>';
      return;
    }
    if (!rows.length) {
      dropdown.innerHTML = '<div class="sv3171RecipeEmpty">No fragrance found. Try fewer words.</div>';
      return;
    }
    dropdown.innerHTML = rows.map(function(row){
      var title = row.shortName || row.name;
      var meta = row.brand + " - " + row.gender + (row.notes ? " - " + row.notes : "");
      return '<button type="button" class="sv3171RecipeOption" role="option" data-sv3171-recipe-pick="' + esc(encodeURIComponent(row.name)) + '"><span class="sv3171RecipeOptionName">' + esc(title) + '</span><span class="sv3171RecipeOptionMeta">' + esc(meta) + '</span></button>';
    }).join("");
  }
  function show(input){
    var dropdown = ensure(input);
    if (!dropdown) return;
    render(input);
    dropdown.hidden = false;
  }
  function hide(input){
    var dropdown = dropdownFor(input);
    if (dropdown) dropdown.hidden = true;
  }
  function install(){
    ["submitFrag1Search", "submitFrag2Search"].forEach(function(id){
      var input = document.getElementById(id);
      if (input) ensure(input);
    });
    try {
      var dl = document.getElementById("submitRecipePerfumeList");
      if (dl) dl.innerHTML = "";
    } catch(e) {}
  }
  document.addEventListener("focusin", function(event){
    var input = event.target && event.target.closest ? event.target.closest("#submitFrag1Search,#submitFrag2Search") : null;
    if (input) show(input);
  }, true);
  document.addEventListener("input", function(event){
    var input = event.target && event.target.closest ? event.target.closest("#submitFrag1Search,#submitFrag2Search") : null;
    if (!input) return;
    if (Date.now && Date.now() < suppressInputUntil) return;
    clearTimeout(timers[input.id]);
    timers[input.id] = setTimeout(function(){ show(input); }, 300);
  }, true);
  document.addEventListener("focusout", function(event){
    var input = event.target && event.target.closest ? event.target.closest("#submitFrag1Search,#submitFrag2Search") : null;
    if (!input) return;
    setTimeout(function(){
      var active = document.activeElement;
      var dropdown = dropdownFor(input);
      if (dropdown && active && dropdown.contains(active)) return;
      hide(input);
    }, 220);
  }, true);
  document.addEventListener("pointerdown", function(event){
    var option = event.target && event.target.closest ? event.target.closest("[data-sv3171-recipe-pick]") : null;
    if (!option) return;
    var dropdown = option.closest(".sv3171RecipeDropdown");
    var wrap = dropdown && dropdown.closest(".sv3171RecipeSuggestWrap");
    var input = wrap && wrap.querySelector("input");
    if (!input) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    var value = "";
    try { value = decodeURIComponent(option.getAttribute("data-sv3171-recipe-pick") || ""); } catch(e) { value = option.getAttribute("data-sv3171-recipe-pick") || ""; }
    input.value = value;
    suppressInputUntil = Date.now ? Date.now() + 350 : 0;
    clearTimeout(timers[input.id]);
    input.dispatchEvent(new Event("input", {bubbles:true}));
    input.dispatchEvent(new Event("change", {bubbles:true}));
    hide(input);
    try { input.focus({preventScroll:true}); } catch(e) { try { input.focus(); } catch(err) {} }
  }, true);
  document.addEventListener("keydown", function(event){
    var input = event.target && event.target.closest ? event.target.closest("#submitFrag1Search,#submitFrag2Search") : null;
    if (!input) return;
    if (event.key === "Escape") { hide(input); input.blur(); }
  }, true);
  function wrapShow(){
    if (typeof window.show !== "function" || window.show.__sv3171RecipeWrapped) return;
    var oldShow = window.show;
    var wrapped = function(id){
      var result = oldShow.apply(this, arguments);
      if (id === "submitRecipe") setTimeout(install, 0);
      return result;
    };
    wrapped.__sv3171RecipeWrapped = true;
    window.show = wrapped;
  }
  function start(){ install(); wrapShow(); setTimeout(install, 400); setTimeout(wrapShow, 800); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();

/* source: sv3171-blend-native-select-guard */
(function(){
  "use strict";
  if (window.__sv3171BlendNativeSelectGuardInstalled) return;
  window.__sv3171BlendNativeSelectGuardInstalled = true;

  function txt(v){ return String(v == null ? "" : v); }
  function esc(v){ return txt(v).replace(/[&<>"']/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]; }); }
  function norm(v){ return txt(v).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim(); }
  function optionLabel(select){
    var option = select && select.options ? select.options[select.selectedIndex] : null;
    return option && option.textContent ? option.textContent : "Choose fragrance";
  }
  function syncButton(select){
    var button = document.querySelector('[data-sv3171-select-for="' + select.id + '"]');
    if (button) button.querySelector("span").textContent = optionLabel(select);
  }
  function enhance(){
    var blend = document.getElementById("blend");
    if (!blend || blend.querySelector(".sv316Shell")) return;
    ["blendA", "blendB"].forEach(function(id){
      var select = document.getElementById(id);
      if (!select || select.dataset.sv3171Enhanced === "1") return;
      select.dataset.sv3171Enhanced = "1";
      select.classList.add("sv3171HiddenSelect");
      var button = document.createElement("button");
      button.type = "button";
      button.className = "sv3171SelectButton";
      button.setAttribute("data-sv3171-select-for", id);
      button.innerHTML = '<span>' + esc(optionLabel(select)) + '</span><b>Choose</b>';
      select.parentNode.insertBefore(button, select);
    });
  }
  function rows(select, query){
    var q = norm(query || "");
    var opts = Array.prototype.slice.call(select.options || []).filter(function(option){ return option.value; });
    if (q) opts = opts.filter(function(option){ return norm(option.textContent || option.value).indexOf(q) >= 0; });
    return opts.slice(0, 60);
  }
  function renderList(overlay, select, query){
    var list = overlay.querySelector(".sv3171PickerList");
    var opts = rows(select, query);
    if (!opts.length) {
      list.innerHTML = '<div class="sv3171PickerEmpty">No fragrances found.</div>';
      return;
    }
    list.innerHTML = opts.map(function(option){
      return '<button type="button" class="sv3171PickerRow" data-sv3171-option="' + esc(encodeURIComponent(option.value)) + '">' + esc(option.textContent || option.value) + '</button>';
    }).join("");
  }
  function closePicker(){
    var old = document.getElementById("sv3171LegacyBlendPicker");
    if (old) old.remove();
  }
  function openPicker(select){
    closePicker();
    var overlay = document.createElement("div");
    overlay.id = "sv3171LegacyBlendPicker";
    overlay.className = "sv3171PickerOverlay";
    overlay.innerHTML = '<div class="sv3171PickerSheet" role="dialog" aria-modal="true"><div class="sv3171PickerTop"><div><div class="sv3171PickerKicker">Blend Preview</div><div class="sv3171PickerTitle">Choose fragrance</div></div><button type="button" class="sv3171PickerClose" data-sv3171-close="1">Close</button></div><input class="sv3171PickerSearch" type="search" placeholder="Search fragrances..." autocomplete="off" autocorrect="off" spellcheck="false"><div class="sv3171PickerList"></div></div>';
    document.body.appendChild(overlay);
    var search = overlay.querySelector(".sv3171PickerSearch");
    renderList(overlay, select, "");
    search.addEventListener("input", function(){ renderList(overlay, select, search.value || ""); });
    overlay.addEventListener("click", function(event){
      if (event.target === overlay || event.target.closest("[data-sv3171-close]")) { closePicker(); return; }
      var row = event.target.closest("[data-sv3171-option]");
      if (!row) return;
      var value = "";
      try { value = decodeURIComponent(row.getAttribute("data-sv3171-option") || ""); } catch(e) { value = row.getAttribute("data-sv3171-option") || ""; }
      select.value = value;
      select.dispatchEvent(new Event("change", {bubbles:true}));
      syncButton(select);
      closePicker();
    });
    setTimeout(function(){ try { search.focus({preventScroll:true}); } catch(e) { try { search.focus(); } catch(err) {} } }, 60);
  }
  document.addEventListener("click", function(event){
    var button = event.target && event.target.closest ? event.target.closest("[data-sv3171-select-for]") : null;
    if (!button) return;
    var select = document.getElementById(button.getAttribute("data-sv3171-select-for") || "");
    if (!select) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    openPicker(select);
  }, true);
  document.addEventListener("change", function(event){
    var select = event.target && event.target.closest ? event.target.closest("#blendA,#blendB") : null;
    if (select) syncButton(select);
  }, true);
  function start(){ enhance(); setTimeout(enhance, 400); setTimeout(enhance, 1200); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
  try { new MutationObserver(enhance).observe(document.documentElement, {childList:true, subtree:true}); } catch(e) {}
})();
/* source: sv3172-native-share-sheet */
(function(){
  "use strict";
  if(window.__sv3172NativeShareInstalled) return;
  window.__sv3172NativeShareInstalled = true;

  function shareText(){
    var custom = document.getElementById("svShareMessage");
    var message = custom && custom.value ? custom.value.trim() : "";
    var cardText = lastShareData && lastShareData.text ? String(lastShareData.text).trim() : "";
    return [message, cardText].filter(Boolean).join("\n\n");
  }

  function toBlob(dataUrl){
    var parts = String(dataUrl || "").split(",");
    var mimeMatch = parts[0].match(/data:([^;]+)/i);
    var mime = mimeMatch ? mimeMatch[1] : "image/png";
    var bytes = atob(parts[1] || "");
    var output = new Uint8Array(bytes.length);
    for(var index = 0; index < bytes.length; index += 1) output[index] = bytes.charCodeAt(index);
    return new Blob([output], { type: mime });
  }

  function toPngDataUrl(dataUrl){
    if(/^data:image\/png/i.test(dataUrl || "")) return Promise.resolve(dataUrl);
    return new Promise(function(resolve, reject){
      var image = new Image();
      image.onload = function(){
        try{
          var canvas = document.createElement("canvas");
          canvas.width = image.naturalWidth || 1080;
          canvas.height = image.naturalHeight || 1920;
          var context = canvas.getContext("2d");
          context.fillStyle = "#050505";
          context.fillRect(0, 0, canvas.width, canvas.height);
          context.drawImage(image, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL("image/png", .92));
        }catch(error){
          reject(error);
        }
      };
      image.onerror = reject;
      image.src = dataUrl;
    });
  }

  function shareInBrowser(pngDataUrl, text){
    if(!navigator.share) return Promise.reject(new Error("share-unavailable"));
    try{
      var imageFile = new File([toBlob(pngDataUrl)], "scent-viking-layering.png", { type:"image/png" });
      if(navigator.canShare && navigator.canShare({ files:[imageFile] })){
        return navigator.share({ files:[imageFile], text:text });
      }
    }catch(error){}
    return navigator.share({ text:text });
  }

  window.shareShareCard = function(button){
    if(!lastShareData || !lastShareData.dataUrl) return;
    var label = button ? button.textContent : "";
    if(button){
      button.disabled = true;
      button.textContent = "Preparing...";
    }
    toPngDataUrl(lastShareData.dataUrl).then(function(pngDataUrl){
      var androidShare = window.ScentVikingAndroid;
      if(androidShare && typeof androidShare.shareCard === "function"){
        androidShare.shareCard(pngDataUrl, shareText());
        return null;
      }
      return shareInBrowser(pngDataUrl, shareText());
    }).catch(function(error){
      if(error && error.name === "AbortError") return;
      alert("Sharing is not available on this device.");
    }).finally(function(){
      if(button){
        button.disabled = false;
        button.textContent = label || "Share";
      }
    });
  };
})();

/* source: sv3172-home-action-guard */
(function(){
  "use strict";
  if(window.__sv3172HomeActionGuardInstalled) return;
  window.__sv3172HomeActionGuardInstalled = true;

  function activeScreen(){
    var active = document.querySelector(".screen.active");
    return active && active.id ? active.id : "home";
  }

  function recordScreen(id, previous){
    try{
      var current = activeScreen();
      var state = Object.assign({}, history.state || {});
      state.sv3169 = true;
      state.sv3162 = true;
      state.sv313 = true;
      state.svScreen = id;
      state.screen = id;
      state.overlay = "";
      var url = location.pathname + location.search + "#" + id;
      if(previous === id) history.replaceState(state, "", url);
      else history.pushState(state, "", url);
    }catch(error){}
  }

  function activate(id){
    var before = activeScreen();
    document.querySelectorAll(".screen").forEach(function(screen){
      screen.classList.remove("active");
    });
    var screen = document.getElementById(id);
    if(screen) screen.classList.add("active");
    try{ window.scrollTo(0, 0); }catch(error){}
    if(before !== id) recordScreen(id, before);
  }

  window.sv3172OpenSubmitRecipeHome = function(){
    activate("submitRecipe");
  };

  window.sv3172OpenBlendHome = function(){
    activate("blend");
    if(typeof window.svLoadFeature !== "function") return;
    window.svLoadFeature("blend").then(function(){
      var open = window.sv316OpenBlend || window.sv314OpenBlend;
      if(typeof open === "function" && !open.__svLazyBlend) open();
    }).catch(function(){
      try{
        if(typeof window.initBlendSelectors === "function") window.initBlendSelectors();
      }catch(error){}
    });
  };
})();

/* source: sv3174-collection-undo */
(function(){
  "use strict";
  if(window.__sv3174CollectionUndoInstalled) return;
  window.__sv3174CollectionUndoInstalled = true;

  var lastAction = null;
  var closeTimer = null;
  var scrollTap = null;
  var cancelCollectionClickUntil = 0;

  function ensureToast(){
    var toast = document.getElementById("sv3174CollectionUndo");
    if(toast) return toast;
    toast = document.createElement("div");
    toast.id = "sv3174CollectionUndo";
    toast.className = "sv3174CollectionUndo";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    toast.hidden = true;
    toast.innerHTML = '<span data-sv3174-undo-text></span><button type="button" data-sv3174-undo="1">Undo</button>';
    document.body.appendChild(toast);
    return toast;
  }
  function hideToast(){
    var toast = document.getElementById("sv3174CollectionUndo");
    if(toast) toast.hidden = true;
    lastAction = null;
  }
  function offerUndo(name, wasOwned){
    if(window.__sv3174UndoRunning || !name) return;
    var toast = ensureToast();
    var text = toast.querySelector("[data-sv3174-undo-text]");
    lastAction = { name: String(name), wasOwned: !!wasOwned };
    if(text) text.textContent = wasOwned ? "Removed from My Collection." : "Added to My Collection.";
    toast.hidden = false;
    clearTimeout(closeTimer);
    closeTimer = setTimeout(hideToast, 4200);
  }
  function runUndo(){
    if(!lastAction) return;
    var action = lastAction;
    clearTimeout(closeTimer);
    window.__sv3174UndoRunning = true;
    try {
      if(action.wasOwned && typeof window.svAddAdd === "function") window.svAddAdd(action.name);
      else if(!action.wasOwned && typeof window.svAddRemove === "function") window.svAddRemove(action.name);
    } finally {
      window.__sv3174UndoRunning = false;
      hideToast();
    }
  }
  function point(event){
    var touch = event.changedTouches && event.changedTouches[0] ? event.changedTouches[0] : null;
    return { x:Number(touch ? touch.clientX : event.clientX) || 0, y:Number(touch ? touch.clientY : event.clientY) || 0 };
  }
  function collectionToggle(event){
    return event.target && event.target.closest ? event.target.closest("[data-sv325-toggle]") : null;
  }
  function startScrollWatch(event){
    var target = collectionToggle(event);
    if(!target) return;
    var p = point(event);
    scrollTap = { x:p.x, y:p.y };
  }
  function watchScroll(event){
    if(!scrollTap) return;
    var p = point(event);
    if(Math.abs(p.x - scrollTap.x) > 10 || Math.abs(p.y - scrollTap.y) > 10) {
      cancelCollectionClickUntil = Date.now() + 800;
      scrollTap = null;
    }
  }
  function endScrollWatch(){ scrollTap = null; }

  document.addEventListener("click", function(event){
    var undo = event.target && event.target.closest ? event.target.closest("[data-sv3174-undo]") : null;
    if(undo) {
      event.preventDefault();
      event.stopImmediatePropagation();
      runUndo();
      return;
    }
    if(collectionToggle(event) && cancelCollectionClickUntil > Date.now()) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }, true);
  if(window.PointerEvent) {
    document.addEventListener("pointerdown", startScrollWatch, { capture:true, passive:true });
    document.addEventListener("pointermove", watchScroll, { capture:true, passive:true });
    document.addEventListener("pointerup", endScrollWatch, { capture:true, passive:true });
    document.addEventListener("pointercancel", endScrollWatch, { capture:true, passive:true });
  } else {
    document.addEventListener("touchstart", startScrollWatch, { capture:true, passive:true });
    document.addEventListener("touchmove", watchScroll, { capture:true, passive:true });
    document.addEventListener("touchend", endScrollWatch, { capture:true, passive:true });
    document.addEventListener("touchcancel", endScrollWatch, { capture:true, passive:true });
  }
  window.sv3174OfferCollectionUndo = offerUndo;
})();


/* source: sv3174-dynamic-spray-guidance */
(function(){
  "use strict";
  if(window.__sv3174DynamicSprayGuidanceInstalled) return;
  window.__sv3174DynamicSprayGuidanceInstalled = true;

  var cache = Object.create(null);
  var cacheSize = 0;
  var HEAVY = ["oud","leather","tobacco","amber","resin","incense","vanilla","boozy","rum","cognac","whiskey","smoke","smoky","labdanum","benzoin"];
  var LIGHT = ["citrus","lemon","lime","bergamot","orange","grapefruit","aquatic","marine","fresh","green","mint","neroli","clean musk","light floral","floral"];

  function text(value){ return String(value == null ? "" : value); }
  function norm(value){ return text(value).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim(); }
  function notes(perfume){ return Array.isArray(perfume && perfume.notes) ? perfume.notes.map(norm) : []; }
  function hasAny(perfume, words){
    var list = notes(perfume);
    var hits = 0;
    list.forEach(function(note){
      if(words.some(function(word){ var key=norm(word); return note===key || note.indexOf(key)>=0 || key.indexOf(note)>=0; })) hits++;
    });
    return hits;
  }
  function name(perfume, fallback){ return text(perfume && (perfume.shortName || perfume.name) || fallback || "the scent"); }
  function strength(perfume){ return Math.max(1, Math.min(10, Number(perfume && perfume.strength || 7) || 7)); }
  function weight(perfume){ return strength(perfume) + hasAny(perfume, HEAVY) * .78 - hasAny(perfume, LIGHT) * .18; }
  function sprayText(count){ return count + (count === 1 ? " spray" : " sprays"); }
  function cacheKey(a,b,score,occasion){
    return [name(a,"A"),name(b,"B"),strength(a),strength(b),notes(a).join(","),notes(b).join(","),Math.round(Number(score)||0),norm(occasion)].join("|");
  }
  function counts(a,b,score){
    var wa=weight(a), wb=weight(b), gap=Math.abs(wa-wb);
    if(Number(score||0)<62 || (wa>=10.2 && wb>=10.2)) return [1,1];
    var lighter=1;
    if(gap>=4) lighter=4;
    else if(gap>=2.8) lighter=3;
    else if(gap>=1.35) lighter=2;
    if(lighter===1) return [1,1];
    return wa>wb ? [1,lighter] : [lighter,1];
  }
  function ratio(a,b,score){
    var pair=counts(a,b,score), aName=name(a,"the first scent"), bName=name(b,"the second scent");
    if(Number(score||0)<62) return "Paper test first: 1 spray " + aName + " + 1 spray " + bName + ".";
    if(pair[0]===1 && pair[1]===1 && weight(a)>=10.2 && weight(b)>=10.2) return "Go light: 1 spray " + aName + " + 1 spray " + bName + ". Both scents are powerful.";
    if(pair[0]===1 && pair[1]===1) return "Start balanced: 1 spray " + aName + " + 1 spray " + bName + ".";
    var lighter=pair[0]>pair[1]?aName:bName;
    var stronger=pair[0]>pair[1]?bName:aName;
    return "Use " + sprayText(pair[0]) + " " + aName + " + " + sprayText(pair[1]) + " " + bName + ". Use more of " + lighter + " so " + stronger + " does not overpower the blend.";
  }
  function placement(a,b,score,occasion){
    var pair=counts(a,b,score), wa=weight(a), wb=weight(b);
    var heavier=wa>=wb?a:b, lighter=wa>=wb?b:a;
    var heavyCount=wa>=wb?pair[0]:pair[1], lightCount=wa>=wb?pair[1]:pair[0];
    var heavyName=name(heavier,"the heavier scent"), lightName=name(lighter,"the lighter scent");
    var use=norm(occasion);
    if(Number(score||0)<62) return "Test one spray of each on paper before applying to skin.";
    if(use.indexOf("office")>=0 || use.indexOf("daytime")>=0 || use.indexOf("smart casual")>=0) {
      return sprayText(lightCount) + " " + lightName + " on the neck under clothing, then " + sprayText(heavyCount) + " " + heavyName + " on the chest under clothing.";
    }
    if(use.indexOf("date")>=0 || use.indexOf("evening")>=0 || use.indexOf("night")>=0) {
      return sprayText(lightCount) + " " + lightName + " on the neck, then " + sprayText(heavyCount) + " " + heavyName + " on the chest.";
    }
    if(use.indexOf("outdoor")>=0) {
      return sprayText(lightCount) + " " + lightName + " on the neck and clothing, then " + sprayText(heavyCount) + " " + heavyName + " on the chest.";
    }
    return sprayText(lightCount) + " " + lightName + " on the neck, then " + sprayText(heavyCount) + " " + heavyName + " on the chest under clothing.";
  }
  function plan(a,b,score,occasion){
    var key=cacheKey(a,b,score,occasion);
    if(cache[key]) return cache[key];
    if(cacheSize>350){ cache=Object.create(null); cacheSize=0; }
    cacheSize++;
    return cache[key]={ ratio:ratio(a,b,score), placement:placement(a,b,score,occasion) };
  }

  window.svSprayPlan = plan;
  window.svSprayRatio = function(a,b,score){ return plan(a,b,score,"").ratio; };
  window.svSprayPlacement = function(a,b,score,occasion){ return plan(a,b,score,occasion).placement; };
  try { svSprayRatio = window.svSprayRatio; } catch(e) {}
})();

/* source: sv3175-native-find-bottle */
(function(){
  "use strict";
  if(window.__sv3175NativeFindBottleInstalled) return;
  window.__sv3175NativeFindBottleInstalled = true;

  var lastUrl = "";
  var lastOpenedAt = 0;

  function openExternalUrl(url){
    var target = String(url || "").trim();
    if(!/^https?:\/\//i.test(target)) return false;
    var now = Date.now();
    if(target === lastUrl && now - lastOpenedAt < 800) return true;
    lastUrl = target;
    lastOpenedAt = now;
    try {
      var bridge = window.ScentVikingAndroid;
      if(bridge && typeof bridge.openExternalUrl === "function") {
        bridge.openExternalUrl(target);
        return true;
      }
    } catch(error) {}
    try {
      window.open(target, "_blank", "noopener,noreferrer");
      return true;
    } catch(error) {
      try { window.location.href = target; return true; } catch(fallbackError) {}
    }
    return false;
  }

  window.svOpenExternalUrl = openExternalUrl;
  window.openIlmvatnSearch = function(fragranceName){
    var url = typeof svIlmvatnProductUrl === "function"
      ? svIlmvatnProductUrl(fragranceName)
      : "https://ilmvatn.net/?s=" + encodeURIComponent(String(fragranceName || "")) + "&post_type=product";
    return openExternalUrl(url);
  };
  window.openIlmvatnHome = function(){
    return openExternalUrl("https://ilmvatn.net/?coupon=ilmurinn");
  };
  try { openIlmvatnSearch = window.openIlmvatnSearch; } catch(error) {}
  try { openIlmvatnHome = window.openIlmvatnHome; } catch(error) {}
})();

/* source: sv-shared-picker */
(function(){
  "use strict";
  if (window.__svSharedPickerInstalled) return;
  window.__svSharedPickerInstalled = true;
  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  window.svOpenPicker = function svOpenPicker(opts){
    var title = opts.title || "Select";
    var items = opts.items || [];
    var selected = opts.selected || "";
    var onSelect = opts.onSelect || function(){};
    var onClose = opts.onClose || function(){};
    var render = opts.render || function(item){ return esc(item.name || item.label || item); };
    var filter = opts.filter || function(item, query){
      var text = (item.name || item.label || item).toLowerCase();
      return text.indexOf(query.toLowerCase()) !== -1;
    };
    var old = document.getElementById("svSharedPicker");
    if (old) old.remove();
    var overlay = document.createElement("div");
    overlay.id = "svSharedPicker";
    overlay.className = "svBlendPickerOverlay";
    overlay.style.zIndex = "100000";
    var panel = document.createElement("div");
    panel.className = "svBlendPickerPanel";
    panel.innerHTML = '<div class="svBlendPickerTop"><div class="svBlendPickerTitle">'+esc(title)+'</div><button class="svBlendPickerClose" data-sv-picker-close>✕</button></div><input class="svBlendPickerInput" data-sv-picker-query placeholder="Search..." autofocus><div class="svBlendPickerMeta"><span data-sv-picker-count>'+items.length+'</span> options</div><div data-sv-picker-results style="overflow-y:auto;max-height:calc(84vh - 130px)"></div>';
    overlay.appendChild(panel);
    document.body.appendChild(overlay);
    var resultsEl = panel.querySelector("[data-sv-picker-results]");
    var queryEl = panel.querySelector("[data-sv-picker-query]");
    var countEl = panel.querySelector("[data-sv-picker-count]");
    function renderResults(){
      var q = (queryEl.value || "").trim();
      var matched = q ? items.filter(function(it){ return filter(it, q); }) : items;
      if (countEl) countEl.textContent = matched.length;
      if (!matched.length){
        resultsEl.innerHTML = '<div class="svBlendPickerHint">No matches found.</div>';
        return;
      }
      resultsEl.innerHTML = matched.map(function(it, i){
        var val = it.name || it.label || it;
        var sel = String(val) === String(selected) ? ' style="background:rgba(201,166,70,.15);border-color:#c9a646;"' : "";
        return '<button class="svBlendPickerResult" data-sv-picker-value="'+esc(val)+'"'+sel+'><div class="svBlendPickerName">'+render(it)+'</div></button>';
      }).join("");
    }
    renderResults();
    queryEl.addEventListener("input", renderResults);
    panel.addEventListener("click", function(e){
      var result = e.target.closest("[data-sv-picker-value]");
      if (result){
        var val = result.getAttribute("data-sv-picker-value");
        try { onSelect(val); } catch(e) {}
        overlay.remove();
        onClose();
        return;
      }
      if (e.target.closest("[data-sv-picker-close]")){
        overlay.remove();
        onClose();
      }
    });
    overlay.addEventListener("click", function(e){
      if (e.target === overlay){
        overlay.remove();
        onClose();
      }
    });
    setTimeout(function(){ if (queryEl) queryEl.focus(); }, 100);
  };
})();

/* source: svNavManager — Navigation System V2 */
(function(){
  "use strict";
  if (window.__svNavManagerInstalled) return;
  window.__svNavManagerInstalled = true;

  var stack = ["home"];
  var suppressMyRecord = false;
  var lastScreen = "home";
  var initialized = false;

  /* Disable the old 1.7.9 wrapper's history push permanently */
  try { svHandlingPopState = true; } catch(e) {}
  try { svHistoryReady = false; } catch(e) {}

  function activeScreen(){
    var active = document.querySelector(".screen.active");
    return active && active.id ? active.id : "home";
  }
  function isVisible(el){
    if (!el || !el.parentNode) return false;
    if (el.hidden) return false;
    var style = window.getComputedStyle ? window.getComputedStyle(el) : null;
    return !style || (style.display !== "none" && style.visibility !== "hidden" && Number(style.opacity || 1) !== 0);
  }
  function stateFor(screen){
    var base = {};
    try { base = Object.assign({}, history.state || {}); } catch(e) {}
    base.svNav = true;
    base.sv3169 = true;
    base.sv3162 = true;
    base.sv313 = true;
    base.svScreen = screen;
    base.screen = screen;
    base.overlay = "";
    return base;
  }
  function urlFor(screen){
    return location.pathname + location.search + "#" + (screen || "home");
  }
  function replaceState(screen){
    screen = screen || activeScreen() || "home";
    try { history.replaceState(stateFor(screen), "", urlFor(screen)); } catch(e) {}
  }
  function pushState(screen){
    screen = screen || activeScreen() || "home";
    var current = history.state || {};
    var currentScreen = current.screen || current.svScreen || "";
    if (currentScreen === screen && (current.svNav || current.sv3169 || current.sv313)) return;
    try { history.pushState(stateFor(screen), "", urlFor(screen)); } catch(e) {}
  }
  function remember(screen){
    screen = screen || activeScreen() || "home";
    if (screen === "home") { stack = ["home"]; return; }
    if (stack[stack.length - 1] !== screen) stack.push(screen);
    if (stack.length > 20) stack = ["home"].concat(stack.slice(-19));
  }
  function trimTo(screen){
    screen = screen || "home";
    var idx = -1;
    for (var i = stack.length - 1; i >= 0; i--) {
      if (stack[i] === screen) { idx = i; break; }
    }
    if (idx >= 0) stack = stack.slice(0, idx + 1);
    else remember(screen);
  }

  function closeModals(){
    var closed = false;
    var overlayIds = [
      "svScanOverlay", "shareModal", "svAddOverlay",
      "sv312RecipeOverlay", "sv318OwnedLayerOverlay",
      "svLiveBlendOverlay", "svBlendPickerOverlay",
      "svIsoBlendOverlay", "sv3171LegacyBlendPicker", "svSharedPicker"
    ];
    for (var i = 0; i < overlayIds.length; i++) {
      var el = document.getElementById(overlayIds[i]);
      if (el && isVisible(el)) {
        if (overlayIds[i] === "svScanOverlay" && typeof window.svScanClose === "function") {
          window.svScanClose();
        } else {
          el.remove();
        }
        closed = true;
      }
    }
    try {
      document.querySelectorAll(".sv3171RecipeDropdown:not([hidden])").forEach(function(el){ el.hidden = true; closed = true; });
    } catch(e) {}
    try {
      document.querySelectorAll("#blend [data-sv319-brand-menu]:not([hidden])").forEach(function(menu){ menu.hidden = true; closed = true; });
      document.querySelectorAll("#blend [data-sv319-brand-toggle].active").forEach(function(btn){ btn.classList.remove("active"); btn.setAttribute("aria-expanded", "false"); });
    } catch(e) {}
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
    if (closed) replaceState(activeScreen());
    return closed;
  }

  function activateDOM(screen){
    screen = screen || "home";
    document.querySelectorAll(".screen").forEach(function(s){ s.classList.remove("active"); });
    var target = document.getElementById(screen) || document.getElementById("home");
    if (target) target.classList.add("active");
    try { window.scrollTo(0, 0); } catch(e) {}
    if (screen === "recipes" && typeof renderRecipes === "function") renderRecipes();
    if (screen === "saved" && typeof renderSaved === "function") renderSaved();
    if (screen === "collection" && typeof renderCollection === "function") renderCollection();
    if (screen === "brands" && typeof renderBrandLibrary === "function") renderBrandLibrary();
    if (screen === "blend" && typeof initBlendSelectors === "function") initBlendSelectors();
    if (screen === "home" && typeof svWeatherLoad === "function") {
      setTimeout(function(){ try { svWeatherLoad(); } catch(e) {} }, 200);
    }
  }

  function record(id){
    if (suppressMyRecord) return;
    id = id || activeScreen() || "home";
    if (id === lastScreen) return;
    lastScreen = id;
    if (id === "home") { stack = ["home"]; replaceState(id); }
    else { remember(id); pushState(id); }
  }

  function navigateTo(screen){
    screen = screen || "home";
    var before = activeScreen();
    activateDOM(screen);
    var after = activeScreen();
    if (after !== before) record(after);
  }

  /* Scan DOM text nodes for corrupted UTF-8 and repair in place */
  function scanAndRepairDom(){
    var repaired = 0;
    try {
      var walker = document.createTreeWalker(document.body, 4, null, false);
      var nodes = [];
      while (walker.nextNode()) { nodes.push(walker.currentNode); }
      for (var ni = 0; ni < nodes.length; ni++){
        var node = nodes[ni];
        if (node.nodeValue && node.nodeValue.indexOf('\uFFFD') >= 0) {
          node.nodeValue = node.nodeValue.replace(/\uFFFD/g, '\u00B7');
          repaired++;
        }
      }
    } catch(e) {}
    if (repaired > 0) console.log('[SV DOM Repair] Repainted ' + repaired + ' text nodes with corrupted chars');
  }

  /* Validate and repair corrupted UTF-8 in localStorage data */
  function validateAndRepairData(){
    var repaired = 0;
    var keys = [];
    try { keys = Object.keys(localStorage); } catch(e) { return; }
    for (var ki = 0; ki < keys.length; ki++){
      try {
        var val = localStorage.getItem(keys[ki]);
        if (typeof val !== 'string') continue;
        if (val.indexOf('\uFFFD') >= 0) {
          var repairedVal = val.replace(/\uFFFD/g, '\u00B7');
          localStorage.setItem(keys[ki], repairedVal);
          repaired++;
          console.log('[SV Data Validation] Repaired corrupted chars in localStorage key: ' + keys[ki]);
        }
      } catch(e) {}
    }
    /* Also scan any svScannerCache entries */
    try {
      if (window.svScannerCache && typeof window.svScannerCache.getAll === 'function') {
        var cacheEntries = window.svScannerCache.getAll();
        for (var key in cacheEntries) {
          if (cacheEntries.hasOwnProperty(key)) {
            var entry = cacheEntries[key];
            if (typeof entry === 'string' && entry.indexOf('\uFFFD') >= 0) {
              cacheEntries[key] = entry.replace(/\uFFFD/g, '\u00B7');
              repaired++;
              console.log('[SV Data Validation] Repaired corrupted chars in cache key: ' + key);
            }
          }
        }
      }
    } catch(e) {}
    if (repaired > 0) console.log('[SV Data Validation] Total repaired entries: ' + repaired);
  }

  function goBack(){
    if (closeModals()) return true;
    var current = activeScreen();
    if (!current || current === "home") {
      /* On home screen with nothing to close — try scanner cleanup as fallback */
      try {
        var scan = document.getElementById('svScanOverlay');
        if (scan && scan.style.display !== 'none' && typeof window.svScanClose === 'function') {
          window.svScanClose(); return true;
        }
      } catch(e) {}
      return false;
    }
    if (stack.length > 1) {
      stack.pop();
      var target = stack[stack.length - 1] || "home";
      suppressMyRecord = true;
      try { navigateTo(target); } finally { suppressMyRecord = false; }
      if (target === "home") stack = ["home"];
      else replaceState(target);
      return true;
    }
    /* Stack only has 1 entry but we're not on home — fallback: go home */
    if (current !== "home") { navigateTo("home"); stack = ["home"]; return true; }
    return false;
  }

  /* Capture-phase popstate handler — fires BEFORE all old handlers */
  function handlePop(event){
    event.stopImmediatePropagation();
    try { svHandlingPopState = true; } catch(e) {}
    var state = event.state || {};
    var target = state.screen || state.svScreen || "";
    if (!target && activeScreen() !== "home") target = "home";
    if (!target) { replaceState("home"); stack = ["home"]; return; }
    if (closeModals() && target === activeScreen()) return;
    suppressMyRecord = true;
    try {
      activateDOM(target);
    } finally {
      suppressMyRecord = false;
    }
    lastScreen = target;
    trimTo(target);
    setTimeout(function(){ replaceState(activeScreen() || target); }, 10);
  }

  /* Outermost show() wrapper — suppresses inner wrappers' history pushes */
  var previousShow = window.show;
  window.show = function(id){
    id = id || "home";
    var before = activeScreen();
    try { svHandlingPopState = true; } catch(e) {}
    try {
      var preState = stateFor(id);
      history.replaceState(preState, "", location.href);
    } catch(e) {}
    var result = previousShow(id);
    var after = activeScreen();
    record(after);
    return result;
  };

  function wrapOpeners(){
    var targets = {
      sv309OpenFindLite: "find", bestLayers: "find", sv320OpenFind: "find",
      svOpenCollectionFast: "collection", sv325OpenCollection: "collection",
      previewBlend: "blend", sv314OpenBlend: "blend",
      svOpenProfile: "stats",
      sv3172OpenSubmitRecipeHome: "submitRecipe", sv3172OpenBlendHome: "blend"
    };
    Object.keys(targets).forEach(function(name){
      var fn = window[name];
      if (typeof fn !== "function" || fn.__svNavWrapped) return;
      var target = targets[name];
      var wrapped = function(){
        var result = fn.apply(this, arguments);
        var after = activeScreen();
        if (after !== lastScreen) record(after);
        return result;
      };
      wrapped.__svNavWrapped = true;
      window[name] = wrapped;
    });
    window.svNavGoBack = goBack;
  }

  /* Pre-close modals before back button clicks reach the old handler */
  function preCloseModals(event){
    var back = event.target && event.target.closest ? event.target.closest(".back,[data-sv-back]") : null;
    if (back) closeModals();
  }

  function init(){
    if (initialized) return;
    initialized = true;
    try { validateAndRepairData(); } catch(e) {}
    setTimeout(function(){
      try { validateAndRepairData(); } catch(e) {}
      try { scanAndRepairDom(); } catch(e) {}
    }, 2000);
    setTimeout(function(){ try { scanAndRepairDom(); } catch(e) {} }, 500);
    lastScreen = activeScreen() || "home";
    stack = [lastScreen];
    replaceState(lastScreen);
    wrapOpeners();
    try {
      window.addEventListener("popstate", handlePop, true);
    } catch(e) {}
    try {
      document.addEventListener("touchstart", preCloseModals, true);
      document.addEventListener("mousedown", preCloseModals, true);
    } catch(e) {}
    try {
      var observer = new MutationObserver(function(){
        setTimeout(function(){
          var current = activeScreen();
          if (current && current !== lastScreen) navigateTo(current);
          try { scanAndRepairDom(); } catch(e) {}
        }, 0);
      });
      observer.observe(document.body || document.documentElement, {
        subtree: true, childList: true, attributes: true, attributeFilter: ["class"]
      });
    } catch(e) {}
    setTimeout(function(){ wrapOpeners(); }, 250);
    setTimeout(function(){ wrapOpeners(); }, 1000);
    setTimeout(function(){ wrapOpeners(); }, 2500);
    setInterval(function(){ try { scanAndRepairDom(); } catch(e) {} }, 5000);
  }

  /* Override the 3.1.3169 back function so Capacitor back and old handlers use our logic */
  window.sv3169GoBackInsideApp = goBack;

  window.svNavManager = {
    navigateTo: navigateTo,
    goBack: goBack,
    closeModals: closeModals,
    activeScreen: activeScreen,
    init: init
  };
  window.svNavigateTo = navigateTo;

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else setTimeout(init, 0);
})();

/* Build 3.1.444 - Swipe-back controller (fixed) */
(function(){
  if (window.__svSwipeBack444Installed) return;
  window.__svSwipeBack444Installed = true;

  var state = { active: false, startX: 0, startY: 0, startTime: 0, cancelled: false };
  var navLock = 0;
  var EDGE = 48;
  var MIN_DX = 70;
  var MAX_TIME = 900;
  var LOCK_MS = 500;

  var initialized = false;

  function isGenuinelyVisible(el){
    if (!el || !el.parentNode) return false;
    if (el.hidden) return false;
    if (el.offsetWidth <= 0 || el.offsetHeight <= 0) return false;
    try {
      var style = window.getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden') return false;
      if (parseFloat(style.opacity || 1) === 0) return false;
      return true;
    } catch(e) { return false; }
  }

  function isCameraActive(){
    try {
      var scan = document.getElementById('svScanOverlay');
      if (!scan || !isGenuinelyVisible(scan)) return false;
      var video = scan.querySelector('[data-sv-video]');
      if (!video || video.style.display === 'none') return false;
      if (video.srcObject) {
        var tracks = video.srcObject.getTracks();
        for (var i = 0; i < tracks.length; i++) {
          if (tracks[i].readyState === 'live') return true;
        }
      }
      return false;
    } catch(e) { return false; }
  }

  function isModalVisible(){
    try {
      var ids = [
        'svAddOverlay', 'shareModal', 'sv312RecipeOverlay',
        'sv318OwnedLayerOverlay', 'svLiveBlendOverlay', 'svIsoBlendOverlay',
        'svBlendPickerOverlay', 'svSharedPicker'
      ];
      for (var i = 0; i < ids.length; i++) {
        var el = document.getElementById(ids[i]);
        if (el && isGenuinelyVisible(el)) return true;
      }
      try {
        var dropdowns = document.querySelectorAll('.sv3171RecipeDropdown:not([hidden])');
        if (dropdowns.length > 0) return true;
      } catch(e) {}
      return false;
    } catch(e) { return false; }
  }

  function isInputActive(){
    try {
      var a = document.activeElement;
      if (!a) return false;
      var tag = (a.tagName || '').toLowerCase();
      if (/^(input|textarea|select)$/.test(tag)) return true;
      if (a.contentEditable === 'true') return true;
      return false;
    } catch(e) { return false; }
  }

  function isGenuinelyScrollable(el, limit){
    if (!el) return false;
    try {
      if (el.scrollWidth > el.clientWidth + 3) return true;
      var tag = (el.tagName || '').toLowerCase();
      if (tag === 'canvas' || tag === 'img' || tag === 'video') return false;
      var role = el.getAttribute && el.getAttribute('role');
      if (role === 'slider' || role === 'scrollbar') return true;
      return false;
    } catch(e) { return false; }
  }

  function isHorizontalControl(el){
    try {
      if (!el || !el.closest) return false;
      if (el.closest('[data-sv-capture]') || el.closest('[role="slider"]') || el.closest('[role="scrollbar"]')) return true;
      if (el.closest('[data-no-swipe-back]')) return true;
      var limit = el.closest('.screen') || document.getElementById('home');
      var current = el;
      while (current && current !== limit) {
        if (isGenuinelyScrollable(current, limit)) return true;
        current = current.parentElement;
      }
      return false;
    } catch(e) { return false; }
  }

  function performBack(){
    var now = Date.now();
    if (now - navLock < LOCK_MS) return;
    navLock = now;
    var handled = false;
    try {
      if (typeof window.svNavGoBack === 'function') {
        handled = window.svNavGoBack() === true;
      } else if (window.svNavManager && typeof window.svNavManager.goBack === 'function') {
        handled = window.svNavManager.goBack() === true;
      } else {
        window.history.back();
        handled = true;
      }
    } catch(e) {
      try { window.history.back(); } catch(e2) {}
    }
    if (!handled) { navLock = 0; }
  }

  function onStart(e){
    if (!initialized) return;
    if (e.touches.length !== 1) { state.active = false; return; }
    if (isCameraActive()) { state.active = false; return; }
    if (isModalVisible()) { state.active = false; return; }
    if (isInputActive()) { state.active = false; return; }

    var t = e.touches[0];
    if (t.clientX > EDGE) { state.active = false; return; }
    if (isHorizontalControl(e.target)) { state.active = false; return; }

    state.active = true;
    state.cancelled = false;
    state.startX = t.clientX;
    state.startY = t.clientY;
    state.startTime = Date.now();
  }

  function onMove(e){
    if (!state.active || state.cancelled || e.touches.length !== 1) return;
    var t = e.touches[0];
    var dx = t.clientX - state.startX;
    var dy = Math.abs(t.clientY - state.startY);
    if (dx <= 0 || dy > Math.abs(dx) * 1.5) { state.cancelled = true; return; }
    if (dx >= MIN_DX) {
      var dt = Date.now() - state.startTime;
      if (dt <= MAX_TIME) {
        e.preventDefault();
        state.active = false;
        performBack();
      } else {
        state.cancelled = true;
      }
    }
  }

  function onEnd(e){
    if (!state.active) return;
    state.active = false;
    if (state.cancelled) return;
    if (!e.changedTouches || e.changedTouches.length < 1) return;
    var t = e.changedTouches[0];
    var dx = t.clientX - state.startX;
    var dy = Math.abs(t.clientY - state.startY);
    var dt = Date.now() - state.startTime;
    if (dx >= MIN_DX && dy <= dx * 1.5 && dt <= MAX_TIME) {
      performBack();
    }
  }

  function initializeSwipeBack(){
    if (initialized) return;
    initialized = true;
    document.addEventListener('touchstart', onStart, { passive: true, capture: true });
    document.addEventListener('touchmove', onMove, { capture: true, passive: false });
    document.addEventListener('touchend', onEnd, { passive: true, capture: true });
    document.addEventListener('touchcancel', function(){ state.active = false; }, { passive: true, capture: true });
  }

  window.svSwipeBack = { initialize: initializeSwipeBack };
  initializeSwipeBack();
})();

