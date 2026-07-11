/* Scent Viking Build 3.1.333 Premium My Scent Profile Dashboard */
(function(){
  "use strict";

  var VERSION = "3.1.333";
  var FAMILIES = {
    fresh: ["fresh","clean","aldehydic","soapy","musk"],
    citrus: ["citrus","bergamot","lemon","lime","orange","grapefruit","mandarin","neroli"],
    woody: ["woody","cedar","sandalwood","vetiver","patchouli","oakmoss","moss"],
    aromatic: ["aromatic","lavender","sage","rosemary","thyme","basil","juniper"],
    aquatic: ["aquatic","marine","sea","water","ozonic"],
    amber: ["amber","labdanum","benzoin","resin","resins"],
    vanilla: ["vanilla","tonka"],
    sweet: ["sweet","caramel","toffee","honey","praline","sugar","cotton candy"],
    fruity: ["apple","pear","pineapple","mango","peach","cherry","lychee","fruity","berries","strawberry"],
    spicy: ["spice","spicy","pepper","cardamom","cinnamon","ginger","saffron","clove","nutmeg"],
    smoky: ["smoke","smoky","incense","birch","burnt"],
    leather: ["leather","suede"],
    floral: ["floral","rose","jasmine","tuberose","orange blossom","violet","iris","ylang"],
    green: ["green","mint","tea","fig","grass"],
    powdery: ["powder","powdery","iris","orris"],
    gourmand: ["gourmand","chocolate","coffee","cacao","marshmallow","dates","rum","cognac"],
    musky: ["musk","musky","clean musk","white musk"]
  };
  var OCCASIONS = {
    daily: ["fresh","clean","musk","citrus","woody","versatile"],
    office: ["clean","musk","iris","vetiver","tea","lavender","bergamot"],
    casual: ["fresh","woody","aromatic","citrus","apple"],
    gym: ["fresh","citrus","aquatic","mint","clean","marine"],
    travel: ["versatile","fresh","clean","woody","musk"],
    beach: ["coconut","aquatic","marine","citrus","tropical"],
    wedding: ["iris","floral","amber","woody","musk","elegant"],
    formal: ["iris","leather","amber","woody","vetiver","oud"],
    business: ["vetiver","iris","woody","clean","musk","lavender"],
    date: ["vanilla","amber","sweet","tonka","cardamom","jasmine"],
    night: ["amber","vanilla","leather","tobacco","oud","spicy","smoky"],
    signature: ["woody","amber","fresh","musk","aromatic"]
  };
  var DESIGNER = ["dior","chanel","prada","versace","dolce","gabbana","yves saint laurent","ysl","armani","guerlain","hermes","hugo boss","boss","lacoste","kenzo","ralph lauren","tom ford","burberry","calvin klein","valentino","paco rabanne","jean paul gaultier","gaultier","bvlgari","bulgari","givenchy","cartier","montblanc","carolina herrera","mugler","jimmy choo","salvatore ferragamo","ferragamo","diesel","davidoff","marc jacobs","gucci","coach","tommy hilfiger","hilfiger","moschino","lancome","estee lauder","bottega veneta","viktor rolf","issey miyake","narciso rodriguez","chloe","loewe","celine","balenciaga","fendi","dkny","nautica","polo"];
  var NICHE = ["creed","amouage","parfums de marly","pdm","by kilian","kilian","roja dove","roja parfums","roja","maison francis kurkdjian","mfk","nishane","xerjoff","initio","tiziana terenzi","byredo","le labo","diptyque","frederic malle","editions de parfums frederic malle","jo malone","acqua di parma","penhaligon","serge lutens","l artisan parfumeur","etat libre d orange","escentric molecules","juliette has a gun","zoologist","imaginary authors","montale","mancera","bond no 9","nasomatto","orto parisi","memo paris","maison margiela","profumum roma","aesop","liore","piguet","slumberhouse","papillon","ormonde jayne","thameen","fueguia","ds durga","santa maria novella","annick goutal","lubin","caron","molinard","profumum"];

  var PROFILE_NAMES = [
    { match: function(f,s,m){ return f.indexOf("winter")>=0||f.indexOf("vanilla")>=0||f.indexOf("amber")>=0; }, name:"Winter Specialist", desc:"You thrive in the cold." },
    { match: function(f,s,m){ return f.indexOf("summer")>=0||f.indexOf("aquatic")>=0||f.indexOf("citrus")>=0; }, name:"Summer Explorer", desc:"Bright and breezy." },
    { match: function(f,s,m){ return f.indexOf("fresh")>=0||f.indexOf("citrus")>=0||f.indexOf("clean")>=0; }, name:"Fresh Collector", desc:"Crisp and invigorating." },
    { match: function(f,s,m){ return s.indexOf("signature")>=0||s.indexOf("date")>=0; }, name:"Signature Scent Hunter", desc:"Chasing that one perfect scent." },
    { match: function(f,s,m){ return m.designer>m.niche; }, name:"Designer Enthusiast", desc:"Classic elegance." },
    { match: function(f,s,m){ return m.niche>=m.designer&&m.niche>0; }, name:"Niche Explorer", desc:"Beyond the mainstream." },
    { match: function(f,s,m){ return Object.keys(f).length>=10; }, name:"Versatility Master", desc:"Ready for any moment." },
    { match: function(f,s,m){ return m.niche>0&&m.designer>0; }, name:"Luxury Collector", desc:"The best of both worlds." },
    { match: function(f,s,m){ return f.indexOf("sweet")>=0||f.indexOf("vanilla")>=0||f.indexOf("gourmand")>=0; }, name:"Sweet Addict", desc:"All things delicious." },
    { match: function(f,s,m){ return f.indexOf("amber")>=0||f.indexOf("vanilla")>=0; }, name:"Amber Specialist", desc:"Warmth and depth." },
    { match: function(f,s,m){ return f.indexOf("leather")>=0||f.indexOf("tobacco")>=0||f.indexOf("smoky")>=0||f.indexOf("oud")>=0; }, name:"Dark Fragrance Lover", desc:"Bold and mysterious." },
    { match: function(){ return true; }, name:"Perfume Connoisseur", desc:"An appreciation for fine scents." }
  ];

  function esc(value){
    return String(value == null ? "" : value).replace(/[&<>"']/g,function(c){
      return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];
    });
  }
  function norm(value){
    return String(value || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim();
  }
  function db(){
    try { if (Array.isArray(window.perfumes)) return window.perfumes; } catch(e) {}
    try { if (typeof perfumes !== "undefined" && Array.isArray(perfumes)) return perfumes; } catch(e) {}
    return [];
  }
  function collectionNames(){
    try { if (typeof window.getCollection === "function") return window.getCollection(); } catch(e) {}
    return [];
  }
  function findPerfume(name){
    try {
      if (typeof window.svFindPerfumeByName === "function") return window.svFindPerfumeByName(name);
    } catch(e) {}
    var key = norm(name);
    return db().find(function(p){ return norm(p.name) === key || norm(p.shortName || "") === key; }) || null;
  }
  function collectionPerfumes(){
    return collectionNames().map(findPerfume).filter(Boolean);
  }
  function notes(perfume){
    return Array.isArray(perfume && perfume.notes) ? perfume.notes.map(norm).filter(Boolean) : [];
  }
  function hasAny(perfume, words){
    var list = notes(perfume);
    return list.some(function(note){
      return words.some(function(word){
        var w = norm(word);
        return note === w || note.indexOf(w) >= 0 || w.indexOf(note) >= 0;
      });
    });
  }
  function countBy(list, fn){
    var map = Object.create(null);
    list.forEach(function(item){
      var key = fn(item);
      if (!key) return;
      map[key] = (map[key] || 0) + 1;
    });
    return Object.keys(map).sort(function(a,b){ return map[b] - map[a]; }).map(function(key){ return { key:key, count:map[key] }; });
  }
  function familyScores(owned){
    var scores = {};
    Object.keys(FAMILIES).forEach(function(family){ scores[family] = 0; });
    owned.forEach(function(perfume){
      Object.keys(FAMILIES).forEach(function(family){
        if (hasAny(perfume, FAMILIES[family])) scores[family] += 1;
      });
    });
    return scores;
  }
  function sortedScores(scores){
    return Object.keys(scores).sort(function(a,b){ return scores[b] - scores[a]; }).map(function(key){ return { key:key, count:scores[key] }; });
  }
  function seasonScores(owned){
    var result = { spring:0, summer:0, autumn:0, winter:0 };
    owned.forEach(function(perfume){
      if (hasAny(perfume, ["fresh","citrus","green","floral","tea","bergamot"])) result.spring++;
      if (hasAny(perfume, ["fresh","citrus","aquatic","marine","mint","neroli","coconut"])) result.summer++;
      if (hasAny(perfume, ["woody","spicy","amber","tobacco","leather","patchouli"])) result.autumn++;
      if (hasAny(perfume, ["vanilla","amber","tobacco","oud","leather","sweet","smoky","incense","gourmand"])) result.winter++;
    });
    return result;
  }
  function occasionScores(owned){
    var result = {};
    Object.keys(OCCASIONS).forEach(function(key){
      result[key] = owned.filter(function(perfume){ return hasAny(perfume, OCCASIONS[key]); }).length;
    });
    return result;
  }
  function concentrationBreakdown(owned){
    return countBy(owned, function(p){
      var text = norm((p.name || "") + " " + (p.shortName || ""));
      if (/\bextrait\b/.test(text)) return "Extrait";
      if (/\bedp\b|\beau de parfum\b/.test(text)) return "EDP";
      if (/\bedt\b|\beau de toilette\b/.test(text)) return "EDT";
      if (/\bparfum\b/.test(text)) return "Parfum";
      return "Unknown";
    });
  }
  function genderBreakdown(owned){
    return countBy(owned, function(p){ return p.gender || "Unisex"; });
  }
  function brandMatch(brand, list){
    return list.some(function(item){
      if (brand.indexOf(item) >= 0) return true;
      if (brand.length >= 4 && item.indexOf(brand) >= 0) return true;
      return false;
    });
  }
  function marketBreakdown(owned){
    var designer = 0, niche = 0;
    owned.forEach(function(p){
      var brand = norm(p.brand || "");
      if (!brand) { niche++; return; }
      if (brandMatch(brand, NICHE)) {
        niche++;
      } else if (brandMatch(brand, DESIGNER)) {
        designer++;
      } else {
        niche++;
      }
    });
    return { designer: designer, niche: niche };
  }
  function topNotes(owned){
    var map = Object.create(null);
    owned.forEach(function(p){ notes(p).forEach(function(note){ map[note] = (map[note] || 0) + 1; }); });
    return Object.keys(map).sort(function(a,b){ return map[b] - map[a]; }).slice(0, 12).map(function(key){ return { key:key, count:map[key] }; });
  }
  function strengths(owned, families, occasions, seasons){
    var out = [];
    var topFamilies = sortedScores(families).filter(function(x){ return x.count >= Math.max(2, owned.length * 0.18); }).slice(0, 3);
    topFamilies.forEach(function(item){ out.push("Strong " + item.key + " profile."); });
    if ((occasions.office || 0) >= 3) out.push("Great office-safe rotation.");
    if ((occasions.date || 0) >= 3) out.push("Good date night options.");
    if ((occasions.night || 0) >= 3) out.push("Strong evening depth.");
    if ((seasons.summer || 0) >= 4) out.push("Strong summer rotation.");
    if ((seasons.winter || 0) >= 4) out.push("Strong winter depth.");
    if (!out.length) out.push("Balanced starter collection with room to define a clearer signature.");
    return out.slice(0, 6);
  }
  function gaps(owned, families, occasions, seasons){
    var out = [];
    Object.keys(FAMILIES).forEach(function(family){
      if ((families[family] || 0) === 0) out.push("more " + family);
    });
    if ((occasions.gym || 0) < 2) out.push("more clean gym scents");
    if ((occasions.formal || 0) < 2) out.push("more formal scents");
    if ((seasons.winter || 0) < 2) out.push("more winter depth");
    if ((families.smoky || 0) < 1) out.push("more smoky incense");
    if ((families.powdery || 0) < 1) out.push("more elegant iris");
    if ((families.green || 0) < 1) out.push("more green aromatic scents");
    return out.slice(0, 8);
  }
  function nextPurchaseTypes(gapList){
    var base = ["fresh citrus","dry woody","clean musk","green aromatic","smoky incense","leather amber","elegant iris","summer aquatic"];
    var picks = [];
    gapList.forEach(function(gap){
      if (/citrus|fresh/.test(gap)) picks.push("fresh citrus");
      if (/leather/.test(gap)) picks.push("leather amber");
      if (/winter|amber/.test(gap)) picks.push("leather amber");
      if (/gym|clean|musk/.test(gap)) picks.push("clean musk");
      if (/green|aromatic/.test(gap)) picks.push("green aromatic");
      if (/smoky|incense/.test(gap)) picks.push("smoky incense");
      if (/iris|powder/.test(gap)) picks.push("elegant iris");
      if (/summer|aquatic/.test(gap)) picks.push("summer aquatic");
    });
    base.forEach(function(item){ if (picks.indexOf(item) < 0) picks.push(item); });
    return picks.slice(0, 6);
  }
  function layeringPotential(owned, families){
    var flexible = owned.slice().sort(function(a,b){ return (Number(b.strength || 7) - Number(a.strength || 7)); }).slice(0, 5);
    var safe = sortedScores(families).filter(function(x){ return ["fresh","citrus","woody","musky","vanilla","amber"].indexOf(x.key) >= 0 && x.count > 0; }).slice(0, 4);
    var weak = sortedScores(families).filter(function(x){ return x.count === 0; }).slice(0, 4);
    return { flexible:flexible, safe:safe, weak:weak };
  }

  function aiCollectionScore(owned, families, seasons, market){
    if (owned.length < 5) return 0;
    var score = 30;
    score += Math.min(20, owned.length);
    var activeFamilies = sortedScores(families).filter(function(x){ return x.count > 0; }).length;
    score += Math.min(15, activeFamilies * 2);
    var seasonActive = Object.keys(seasons).filter(function(s){ return seasons[s] > 0; }).length;
    score += Math.min(10, seasonActive * 3);
    if (market.niche > 0) score += Math.min(10, market.niche);
    if (market.designer > 0) score += Math.min(5, market.designer);
    var avgStrength = owned.reduce(function(s,p){ return s + (Number(p.strength||7)||7); }, 0) / owned.length;
    if (avgStrength >= 7) score += 5;
    if (owned.length >= 10) score += 5;
    if (owned.length >= 25) score += 5;
    if (owned.length >= 50) score += 5;
    return Math.min(100, Math.max(0, score));
  }

  function aiProfileName(stats){
    var families = sortedScores(stats.families).filter(function(x){ return x.count > 0; }).map(function(x){ return x.key; });
    var seasons = Object.keys(stats.seasons).filter(function(s){ return stats.seasons[s] >= stats.owned.length * 0.3; });
    for (var i = 0; i < PROFILE_NAMES.length; i++){
      if (PROFILE_NAMES[i].match(families, seasons, stats.market)) return PROFILE_NAMES[i];
    }
    return PROFILE_NAMES[PROFILE_NAMES.length - 1];
  }

  function aiCollectionRank(total){
    if (total >= 100) return { title:"Master Collector", tier:"S" };
    if (total >= 50) return { title:"Serious Enthusiast", tier:"A" };
    if (total >= 25) return { title:"Dedicated Hobbyist", tier:"B" };
    if (total >= 15) return { title:"Growing Explorer", tier:"C" };
    if (total >= 10) return { title:"Aspiring Collector", tier:"D" };
    return { title:"Scent Beginner", tier:"E" };
  }

  function aiSummary(stats){
    var owned = stats.owned, families = stats.families, seasons = stats.seasons, occasions = stats.occasions, market = stats.market, brands = stats.brands;
    if (owned.length < 5) return "Add at least 5 fragrances to unlock your scent profile.";
    var parts = [];
    var top = sortedScores(families).filter(function(x){ return x.count > 0; }).slice(0, 3);
    if (top.length > 0){
      var topNames = top.map(function(x){ return x.key; });
      parts.push("Your collection is heavily focused on " + topNames.join(", ") + (topNames.length === 1 ? " scents" : " scents") + ".");
    }
    if (market.niche > market.designer && market.niche > 0){
      parts.push("You have a strong niche selection with " + market.niche + " niche fragrances.");
    } else if (market.designer > market.niche && market.designer > 0){
      parts.push("Designer fragrances dominate your collection at " + market.designer + " bottles.");
    }
    var hasWinter = seasons.winter >= owned.length * 0.3;
    var hasSummer = seasons.summer >= owned.length * 0.3;
    var hasSpring = seasons.spring >= owned.length * 0.3;
    var hasAutumn = seasons.autumn >= owned.length * 0.3;
    if (hasWinter && !hasSummer) parts.push("Winter coverage is exceptional, but summer versatility is more limited.");
    if (hasSummer && !hasWinter) parts.push("Summer options are plentiful, but winter depth could be improved.");
    if (hasWinter && hasSummer) parts.push("You have solid year-round coverage across seasons.");
    if (!hasWinter && !hasSummer) parts.push("Your collection leans toward transitional seasons, which gives you flexibility.");
    var missing = [];
    if (stats.gaps.length > 0){
      var needAquatic = stats.gaps.some(function(g){ return /aquatic/.test(g); });
      var needCitrus = stats.gaps.some(function(g){ return /citrus/.test(g); });
      var needGreen = stats.gaps.some(function(g){ return /green/.test(g); });
      if (needAquatic) missing.push("adding aquatic");
      if (needCitrus) missing.push("adding bright citrus");
      if (needGreen) missing.push("adding green");
      if (missing.length > 0) parts.push("Adding " + missing.join(" or ") + " fragrances would significantly improve year-round flexibility.");
    }
    var brandCount = brands.length;
    if (brandCount >= 10) parts.push("Your collection spans " + brandCount + " different brands, showing impressive brand diversity.");
    if (brandCount >= 5 && brandCount < 10) parts.push("You have a nice variety across " + brandCount + " brands.");
    return parts.join(" ");
  }

  function collectionBalance(stats){
    var items = [];
    if (stats.seasons.winter >= stats.owned.length * 0.3) items.push("Excellent winter coverage.");
    else if (stats.seasons.winter < 2) items.push("Limited winter fragrances.");
    if (stats.seasons.summer >= stats.owned.length * 0.3) items.push("Strong summer rotation.");
    else if (stats.seasons.summer < 2) items.push("Limited summer options.");
    if ((stats.families.aquatic || 0) < 1) items.push("No aquatic fragrances found.");
    if ((stats.families.green || 0) < 1) items.push("No green fragrances found.");
    if ((stats.families.leather || 0) < 1) items.push("No leather fragrances found.");
    if ((stats.families.tobacco || 0) < 1) items.push("No tobacco fragrances found.");
    if ((stats.families.iris || 0) < 1) items.push("No iris fragrances found.");
    if ((stats.families.powdery || 0) < 1) items.push("No powdery iris scents.");
    if (stats.market.niche > 0 && stats.market.niche >= stats.owned.length * 0.3) items.push("Excellent niche diversity.");
    if (stats.market.designer > stats.market.niche && stats.market.designer > stats.owned.length * 0.6) items.push("Designer heavy collection.");
    var variety = sortedScores(stats.families).filter(function(x){ return x.count > 0; }).length;
    if (variety >= 12) items.push("Exceptionally well-rounded collection.");
    else if (variety >= 8) items.push("Well-balanced across many scent profiles.");
    else if (variety <= 4 && stats.owned.length > 5) items.push("Collection is focused on a narrow range of scent families.");
    if ((stats.occasions.office || 0) < 2) items.push("Few office-friendly scents.");
    if ((stats.occasions.formal || 0) < 2) items.push("Limited formal event options.");
    if ((stats.occasions.gym || 0) < 2) items.push("Few gym-appropriate scents.");
    return items;
  }

  function collectionInsights(owned, families, occasions){
    var insights = {};
    var topStrength = owned.slice().sort(function(a,b){ return (Number(b.strength||7)||7) - (Number(a.strength||7)||7); });
    var topVersatile = owned.slice().sort(function(a,b){
      var aCount = sortedScores(families).filter(function(f){ return hasAny(a, FAMILIES[f.key]); }).length;
      var bCount = sortedScores(families).filter(function(f){ return hasAny(b, FAMILIES[f.key]); }).length;
      return bCount - aCount;
    });
    insights.strongest = topStrength[0] || null;
    insights.mostVersatile = topVersatile[0] || null;
    if (owned.length >= 3){
      insights.bestOffice = owned.filter(function(p){ return hasAny(p, OCCASIONS.office); }).sort(function(a,b){ return (Number(b.strength||7)||7) - (Number(a.strength||7)||7); })[0] || null;
      insights.bestDate = owned.filter(function(p){ return hasAny(p, OCCASIONS.date); }).sort(function(a,b){ return (Number(b.strength||7)||7) - (Number(a.strength||7)||7); })[0] || null;
      insights.bestSummer = owned.filter(function(p){ return hasAny(p, ["fresh","citrus","aquatic","marine","mint","coconut"]); }).sort(function(a,b){ return (Number(b.strength||7)||7) - (Number(a.strength||7)||7); })[0] || null;
      insights.bestWinter = owned.filter(function(p){ return hasAny(p, ["vanilla","amber","tobacco","oud","leather","gourmand"]); }).sort(function(a,b){ return (Number(b.strength||7)||7) - (Number(a.strength||7)||7); })[0] || null;
      insights.bestGym = owned.filter(function(p){ return hasAny(p, ["fresh","citrus","aquatic","mint","clean"]); }).sort(function(a,b){ return (Number(b.strength||7)||7) - (Number(a.strength||7)||7); })[0] || null;
    }
    return insights;
  }

  function achievements(stats){
    var list = [];
    var owned = stats.owned, families = stats.families, seasons = stats.seasons, market = stats.market, brands = stats.brands;
    if (owned.length >= 100) list.push({ icon:"🏆", title:"Collection Veteran", desc:"100+ fragrances owned" });
    else if (owned.length >= 50) list.push({ icon:"🏆", title:"Serious Collector", desc:"50+ fragrances" });
    else if (owned.length >= 25) list.push({ icon:"🏆", title:"Dedicated Hobbyist", desc:"25+ fragrances" });
    if (seasons.winter >= 10) list.push({ icon:"❄️", title:"Winter King", desc:"10+ winter-ready fragrances" });
    if (seasons.summer >= 10) list.push({ icon:"☀️", title:"Summer Specialist", desc:"10+ summer-friendly fragrances" });
    var lattafa = owned.filter(function(p){ return norm(p.brand||"").indexOf("lattafa") >= 0; }).length;
    if (lattafa >= 3) list.push({ icon:"🧴", title:"Lattafa Collector", desc: lattafa + " Lattafa fragrances" });
    if (market.niche >= 5) list.push({ icon:"✨", title:"Niche Enthusiast", desc:"5+ niche fragrances" });
    if (market.designer >= 10) list.push({ icon:"👔", title:"Designer Expert", desc:"10+ designer fragrances" });
    var beastCount = owned.filter(function(p){ return (Number(p.strength||7)||7) >= 9; }).length;
    if (beastCount >= 3) list.push({ icon:"💪", title:"Beast Mode Lover", desc: beastCount + " powerhouse fragrances" });
    if ((stats.occasions.office || 0) >= 5) list.push({ icon:"💼", title:"Office Master", desc:"5+ office-safe scents" });
    if (owned.filter(function(p){ return hasAny(p, OCCASIONS.signature); }).length >= 3) list.push({ icon:"⭐", title:"Signature Scent Found", desc:"Scents with signature potential" });
    if (brands.length >= 15) list.push({ icon:"🌍", title:"Explorer", desc: brands.length + " different brands explored" });
    if (Object.keys(families).filter(function(f){ return families[f] > 0; }).length >= 10) list.push({ icon:"🎨", title:"Scent Palette", desc:"10+ scent families represented" });
    if (owned.length >= 5 && owned.length < 25 && brands.length >= 5) list.push({ icon:"🌱", title:"Growing Collection", desc:"Building something special" });
    return list;
  }

  function wearData(){
    try {
      var data = JSON.parse(localStorage.getItem("sv_wear_log") || "[]");
      return Array.isArray(data) ? data : [];
    } catch(e){ return []; }
  }

  function donutChart(pct, size, strokeWidth, color, bgColor){
    var r = (size - strokeWidth) / 2;
    var c = 2 * Math.PI * r;
    var offset = c * (1 - Math.min(1, Math.max(0, pct / 100)));
    return '<svg width="'+size+'" height="'+size+'" viewBox="0 0 '+size+' '+size+'">' +
      '<circle cx="'+size/2+'" cy="'+size/2+'" r="'+r+'" fill="none" stroke="'+(bgColor||'rgba(255,255,255,.06)')+'" stroke-width="'+strokeWidth+'"/>' +
      '<circle cx="'+size/2+'" cy="'+size/2+'" r="'+r+'" fill="none" stroke="'+color+'" stroke-width="'+strokeWidth+'" stroke-linecap="round" stroke-dasharray="'+c+'" stroke-dashoffset="'+offset+'" transform="rotate(-90,'+size/2+','+size/2+')" style="transition:stroke-dashoffset 1s ease"/>' +
    '</svg>';
  }

  function renderHero(stats){
    var profile = aiProfileName(stats);
    var score = aiCollectionScore(stats.owned, stats.families, stats.seasons, stats.market);
    var rank = aiCollectionRank(stats.owned.length);
    var heroBg = stats.owned[0] && stats.owned[0].imageUrl ? stats.owned[0].imageUrl : "";
    return '<div class="svPrHero' + (heroBg ? ' svPrHeroHasBg' : '') + '">' +
      (heroBg ? '<div class="svPrHeroBg"><img src="'+esc(heroBg)+'" alt=""/><div class="svPrHeroOverlay"></div></div>' : '<div class="svPrHeroGradient"></div>') +
      '<div class="svPrHeroContent">' +
        '<div class="svPrHeroBadge">' + rank.tier + ' · ' + esc(rank.title) + '</div>' +
        '<div class="svPrHeroCount">' + stats.owned.length + '</div>' +
        '<div class="svPrHeroLabel">fragrances in collection</div>' +
        '<div class="svPrHeroName">' + esc(profile.name) + '</div>' +
        '<div class="svPrHeroDesc">' + esc(profile.desc) + '</div>' +
        '<div class="svPrHeroScoreWrap">' +
          '<div class="svPrHeroScore">' +
            donutChart(score, 64, 6, '#c9a646', 'rgba(255,255,255,.06)') +
            '<div class="svPrHeroScoreNum">'+score+'</div>' +
          '</div>' +
          '<div class="svPrHeroScoreLabel">Collection Score</div>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function renderStatCards(stats){
    var avgStrength = stats.owned.length ? Math.round(stats.owned.reduce(function(s,p){ return s + (Number(p.strength||7)||7); },0) / stats.owned.length * 10) / 10 : 0;
    var seasonActive = Object.keys(stats.seasons).filter(function(s){ return stats.seasons[s] > 0; }).length;
    var seasonCoverage = Math.round(seasonActive / 4 * 100);
    var brandDiversity = Math.round(stats.brands.length / Math.max(1, stats.owned.length) * 100);
    var varietyCount = sortedScores(stats.families).filter(function(x){ return x.count > 0; }).length;
    var versatilityScore = Math.min(100, Math.round(varietyCount / Object.keys(FAMILIES).length * 100));
    var avgValue = stats.owned.length ? Math.round(stats.owned.reduce(function(s,p){
      var str = Number(p.strength||7)||7;
      return s + Math.min(10, Math.round(str * 0.6 + (p.notes ? Math.min(p.notes.length, 10) * 0.4 : 5)));
    }, 0) / stats.owned.length * 10) / 10 : 0;

    var cards = [
      { icon:"🧴", label:"Total Fragrances", value:stats.owned.length },
      { icon:"👔", label:"Designer", value:stats.market.designer },
      { icon:"✨", label:"Niche", value:stats.market.niche },
      { icon:"💪", label:"Avg Strength", value:avgStrength + "/10" },
      { icon:"📊", label:"Avg Value", value:avgValue + "/10" },
      { icon:"🎯", label:"Versatility", value:versatilityScore + "%" },
      { icon:"🌿", label:"Scent Families", value:varietyCount },
      { icon:"🏷️", label:"Brands", value:stats.brands.length },
      { icon:"📅", label:"Season Coverage", value:seasonCoverage + "%" },
      { icon:"⭐", label:"Collection Score", value:aiCollectionScore(stats.owned, stats.families, stats.seasons, stats.market) }
    ];
    return '<div class="svPrSectionLabel">Collection Statistics</div>' +
      '<div class="svPrStatGrid">' +
      cards.map(function(c){
        return '<div class="svPrStatCard">' +
          '<div class="svPrStatIcon">' + c.icon + '</div>' +
          '<div class="svPrStatValue">' + esc(String(c.value)) + '</div>' +
          '<div class="svPrStatLabel">' + esc(c.label) + '</div>' +
        '</div>';
      }).join("") +
      '</div>';
  }

  function renderMarketChart(stats){
    var total = stats.market.designer + stats.market.niche || 1;
    var dPct = Math.round(stats.market.designer / total * 100);
    var nPct = Math.round(stats.market.niche / total * 100);
    return '<div class="svPrSectionLabel">Designer vs Niche</div>' +
      '<div class="svPrDonutRow">' +
      '<div class="svPrDonutWrap">' +
        donutChart(dPct, 100, 12, '#c9a646', 'rgba(201,166,70,.08)') +
        '<div class="svPrDonutCenter"><span class="svPrDonutPct">'+dPct+'%</span><span class="svPrDonutSub">Designer</span></div>' +
      '</div>' +
      '<div class="svPrDonutWrap">' +
        donutChart(nPct, 100, 12, '#a09070', 'rgba(160,144,112,.08)') +
        '<div class="svPrDonutCenter"><span class="svPrDonutPct">'+nPct+'%</span><span class="svPrDonutSub">Niche</span></div>' +
      '</div>' +
      '<div class="svPrDonutLegend">' +
        '<div class="svPrDonutLegItem"><span class="svPrDonutLegDot" style="background:#c9a646"></span> Designer: '+stats.market.designer+'</div>' +
        '<div class="svPrDonutLegItem"><span class="svPrDonutLegDot" style="background:#a09070"></span> Niche: '+stats.market.niche+'</div>' +
      '</div>' +
      '</div>';
  }

  function renderSeasonChart(stats){
    var maxSeason = Math.max(1, stats.seasons.spring, stats.seasons.summer, stats.seasons.autumn, stats.seasons.winter);
    var seasonLabels = { spring:"Spring", summer:"Summer", autumn:"Autumn", winter:"Winter" };
    var seasonColors = { spring:"#7fcf7f", summer:"#f1c16c", autumn:"#d8a0a0", winter:"#8090c0" };
    var strongest = Object.keys(stats.seasons).sort(function(a,b){ return stats.seasons[b] - stats.seasons[a]; })[0];
    var weakest = Object.keys(stats.seasons).sort(function(a,b){ return stats.seasons[a] - stats.seasons[b]; })[0];
    var total = Math.max(1, stats.seasons.spring + stats.seasons.summer + stats.seasons.autumn + stats.seasons.winter);
    return '<div class="svPrSectionLabel">Season Coverage</div>' +
      '<div class="svPrSeasonGrid">' +
      Object.keys(stats.seasons).map(function(s){
        var pct = Math.round(stats.seasons[s] / maxSeason * 100);
        var totalPct = Math.round(stats.seasons[s] / total * 100);
        var isStrong = s === strongest;
        var isWeak = s === weakest;
        return '<div class="svPrSeasonCard' + (isStrong ? ' svPrSeasonStrong' : '') + (isWeak ? ' svPrSeasonWeak' : '') + '">' +
          '<div class="svPrSeasonName">' + seasonLabels[s] + '</div>' +
          '<div class="svPrSeasonDonut">' +
            donutChart(totalPct, 72, 8, seasonColors[s], 'rgba(255,255,255,.04)') +
            '<div class="svPrSeasonPct">'+totalPct+'%</div>' +
          '</div>' +
          '<div class="svPrSeasonCount">'+stats.seasons[s]+' scents</div>' +
          (isStrong ? '<div class="svPrSeasonTag">Strongest</div>' : '') +
          (isWeak ? '<div class="svPrSeasonTag svPrSeasonTagWeak">Weakest</div>' : '') +
        '</div>';
      }).join("") +
      '</div>';
  }

  function renderFamilyBars(stats){
    var familyLabels = {
      fresh:"Fresh", citrus:"Citrus", woody:"Woody", amber:"Amber", vanilla:"Vanilla",
      sweet:"Sweet", fruity:"Fruity", spicy:"Spicy", smoky:"Smoky", leather:"Leather",
      floral:"Floral", green:"Green", powdery:"Powdery", gourmand:"Gourmand",
      aquatic:"Aquatic", aromatic:"Aromatic", musky:"Musky"
    };
    var items = sortedScores(stats.families).filter(function(x){ return x.count > 0; });
    var maxVal = items.length > 0 ? items[0].count : 1;
    return '<div class="svPrSectionLabel">Fragrance Family Analysis</div>' +
      '<div class="svPrBars">' +
      items.map(function(item){
        var pct = Math.round(item.count / maxVal * 100);
        return '<div class="svPrBarRow">' +
          '<div class="svPrBarLabel">' + esc(familyLabels[item.key] || item.key) + '</div>' +
          '<div class="svPrBarTrack">' +
            '<div class="svPrBarFill" style="width:'+pct+'%"><span class="svPrBarCount">'+item.count+'</span></div>' +
          '</div>' +
        '</div>';
      }).join("") +
      '</div>';
  }

  function renderOccasionCards(stats){
    var occasionLabels = { daily:"Daily Wear", office:"Office", casual:"Casual", gym:"Gym", travel:"Travel", beach:"Beach", wedding:"Wedding", formal:"Formal", business:"Business", date:"Date Night", night:"Night Out", signature:"Signature" };
    var maxOcc = Math.max(1, Object.keys(occasionLabels).reduce(function(m,k){ return Math.max(m, stats.occasions[k]||0); }, 0));
    return '<div class="svPrSectionLabel">Occasion Coverage</div>' +
      '<div class="svPrOccGrid">' +
      Object.keys(occasionLabels).map(function(k){
        var val = stats.occasions[k] || 0;
        var pct = Math.round(val / maxOcc * 100);
        var iconMap = { daily:"👔", office:"💼", casual:"👕", gym:"🏋️", travel:"✈️", beach:"🏖️", wedding:"💍", formal:"🎩", business:"📋", date:"🌹", night:"🌙", signature:"⭐" };
        return '<div class="svPrOccCard">' +
          '<div class="svPrOccIcon">' + (iconMap[k]||"•") + '</div>' +
          '<div class="svPrOccInfo">' +
            '<div class="svPrOccName">' + occasionLabels[k] + '</div>' +
            '<div class="svPrOccBar"><div class="svPrOccFill" style="width:'+pct+'%"></div></div>' +
            '<div class="svPrOccCount">' + val + ' scents</div>' +
          '</div>' +
        '</div>';
      }).join("") +
      '</div>';
  }

  function renderBrands(stats){
    var total = stats.owned.length || 1;
    return '<div class="svPrSectionLabel">Top Brands</div>' +
      '<div class="svPrBrandGrid">' +
      stats.brands.slice(0, 10).map(function(b){
        var pct = Math.round(b.count / total * 100);
        return '<div class="svPrBrandCard">' +
          '<div class="svPrBrandName">' + esc(b.key) + '</div>' +
          '<div class="svPrBrandCount">' + b.count + '</div>' +
          '<div class="svPrBrandPct">' + pct + '% of collection</div>' +
          '<div class="svPrBrandBar"><div class="svPrBrandFill" style="width:'+pct+'%"></div></div>' +
        '</div>';
      }).join("") +
      '</div>';
  }

  function renderInsights(stats){
    var ins = collectionInsights(stats.owned, stats.families, stats.occasions);
    var items = [
      { label:"Most Versatile", perfume:ins.mostVersatile },
      { label:"Strongest", perfume:ins.strongest },
      { label:"Best Office", perfume:ins.bestOffice },
      { label:"Best Date Night", perfume:ins.bestDate },
      { label:"Best Summer", perfume:ins.bestSummer },
      { label:"Best Winter", perfume:ins.bestWinter },
      { label:"Best Gym", perfume:ins.bestGym }
    ];
    var validItems = items.filter(function(i){ return i.perfume; });
    if (validItems.length === 0) return "";
    return '<div class="svPrSectionLabel">Collection Insights</div>' +
      '<div class="svPrInsightGrid">' +
      validItems.map(function(i){
        return '<div class="svPrInsightCard">' +
          '<div class="svPrInsightLabel">' + esc(i.label) + '</div>' +
          '<div class="svPrInsightName">' + esc(i.perfume.shortName || i.perfume.name) + '</div>' +
          '<div class="svPrInsightBrand">' + esc(i.perfume.brand || "") + '</div>' +
        '</div>';
      }).join("") +
      '</div>';
  }

  function renderBalance(stats){
    var items = collectionBalance(stats);
    if (items.length === 0) return "";
    var positive = items.filter(function(i){ return /excellent|strong|well|nice|diversity|variety/i.test(i); });
    var negative = items.filter(function(i){ return /limited|no|few|narrow|heavy/i.test(i); });
    return '<div class="svPrSectionLabel">Collection Balance</div>' +
      '<div class="svPrBalanceGrid">' +
      (positive.length > 0 ? '<div class="svPrBalanceCol"><div class="svPrBalanceHead">Strengths</div>' +
        positive.map(function(i){ return '<div class="svPrBalanceItem svPrBalancePos">✓ ' + esc(i) + '</div>'; }).join("") +
        '</div>' : "") +
      (negative.length > 0 ? '<div class="svPrBalanceCol"><div class="svPrBalanceHead">Opportunities</div>' +
        negative.map(function(i){ return '<div class="svPrBalanceItem svPrBalanceNeg">○ ' + esc(i) + '</div>'; }).join("") +
        '</div>' : "") +
      '</div>';
  }

  function renderTimeline(stats){
    var names = collectionNames();
    var total = names.length;
    if (total < 2) return "";
    var first = names[0];
    var last = names[total - 1];
    var firstP = findPerfume(first);
    var lastP = findPerfume(last);
    return '<div class="svPrSectionLabel">Collection Timeline</div>' +
      '<div class="svPrTimeline">' +
      '<div class="svPrTimelineItem">' +
        '<div class="svPrTimelineDot"></div>' +
        '<div class="svPrTimelineInfo">' +
          '<div class="svPrTimelineLabel">Newest Addition</div>' +
          '<div class="svPrTimelineName">' + esc(lastP ? (lastP.shortName || lastP.name) : last) + '</div>' +
          '<div class="svPrTimelineBrand">' + esc(lastP ? (lastP.brand || "") : "") + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="svPrTimelineItem">' +
        '<div class="svPrTimelineDot"></div>' +
        '<div class="svPrTimelineInfo">' +
          '<div class="svPrTimelineLabel">First Acquired</div>' +
          '<div class="svPrTimelineName">' + esc(firstP ? (firstP.shortName || firstP.name) : first) + '</div>' +
          '<div class="svPrTimelineBrand">' + esc(firstP ? (firstP.brand || "") : "") + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="svPrTimelineItem">' +
        '<div class="svPrTimelineDot"></div>' +
        '<div class="svPrTimelineInfo">' +
          '<div class="svPrTimelineLabel">Collection Size</div>' +
          '<div class="svPrTimelineName">' + total + ' fragrances</div>' +
        '</div>' +
      '</div>' +
      '</div>';
  }

  function renderWearStats(stats){
    var wears = wearData();
    if (wears.length === 0){
      return '<div class="svPrSectionLabel">Usage Analytics</div>' +
        '<div class="svPrEmpty">' +
          '<div class="svPrEmptyIcon">📊</div>' +
          '<div class="svPrEmptyTitle">No wear data yet</div>' +
          '<div class="svPrEmptyText">Start logging your daily wears to unlock usage analytics, including most worn fragrances, favorite seasons, and wearing patterns.</div>' +
        '</div>';
    }
    var wearCounts = {};
    wears.forEach(function(w){
      var name = w.name || w;
      wearCounts[name] = (wearCounts[name] || 0) + 1;
    });
    var sortedWears = Object.keys(wearCounts).sort(function(a,b){ return wearCounts[b] - wearCounts[a]; });
    var mostWorn = sortedWears[0] ? findPerfume(sortedWears[0]) : null;
    var totalWears = wears.length;
    return '<div class="svPrSectionLabel">Usage Analytics</div>' +
      '<div class="svPrWearGrid">' +
      '<div class="svPrWearCard">' +
        '<div class="svPrWearNum">' + totalWears + '</div>' +
        '<div class="svPrWearLabel">Total wears logged</div>' +
      '</div>' +
      (mostWorn ? '<div class="svPrWearCard">' +
        '<div class="svPrWearName">' + esc(mostWorn.shortName || mostWorn.name) + '</div>' +
        '<div class="svPrWearLabel">Most worn · ' + wearCounts[sortedWears[0]] + ' times</div>' +
      '</div>' : '') +
      '</div>';
  }

  function renderAchievements(stats){
    var list = achievements(stats);
    if (list.length === 0) return "";
    return '<div class="svPrSectionLabel">Collection Achievements</div>' +
      '<div class="svPrAchGrid">' +
      list.map(function(a){
        return '<div class="svPrAchCard">' +
          '<div class="svPrAchIcon">' + a.icon + '</div>' +
          '<div class="svPrAchInfo">' +
            '<div class="svPrAchTitle">' + esc(a.title) + '</div>' +
            '<div class="svPrAchDesc">' + esc(a.desc) + '</div>' +
          '</div>' +
        '</div>';
      }).join("") +
      '</div>';
  }

  function renderGaps(stats){
    var g = stats.gaps;
    if (g.length === 0) return "";
    var recs = stats.nextTypes;
    return '<div class="svPrSectionLabel">Collection Gaps</div>' +
      '<div class="svPrGapText">Your collection would benefit from:</div>' +
      '<div class="svPrGapGrid">' +
      g.map(function(item){
        var icon = "•";
        if (/aquatic|marine/.test(item)) icon = "🌊";
        else if (/citrus|fresh/.test(item)) icon = "🍋";
        else if (/green/.test(item)) icon = "🌿";
        else if (/leather/.test(item)) icon = "👜";
        else if (/tobacco/.test(item)) icon = "🚬";
        else if (/smoky|incense/.test(item)) icon = "🔥";
        else if (/iris|powder/.test(item)) icon = "🌸";
        else if (/gym|clean/.test(item)) icon = "🏋️";
        else if (/formal/.test(item)) icon = "🎩";
        else if (/winter/.test(item)) icon = "❄️";
        else if (/summer/.test(item)) icon = "☀️";
        else if (/sweet|gourmand/.test(item)) icon = "🍬";
        else if (/woody/.test(item)) icon = "🌲";
        else if (/spicy/.test(item)) icon = "🌶️";
        else if (/floral/.test(item)) icon = "🌹";
        return '<div class="svPrGapChip">' + icon + ' ' + esc(item) + '</div>';
      }).join("") +
      '</div>' +
      (recs.length > 0 ? '<div class="svPrSectionLabel">Recommended Next Purchases</div><div class="svPrGapGrid">' +
        recs.map(function(r){
          return '<div class="svPrGapChip svPrGapRec">🛒 ' + esc(r) + '</div>';
        }).join("") + '</div>' : "");
  }

  function renderEmpty(el){
    el.innerHTML =
      '<div class="svPrHero">' +
        '<div class="svPrHeroGradient"></div>' +
        '<div class="svPrHeroContent">' +
          '<div class="svPrHeroBadge">-- · Getting Started</div>' +
          '<div class="svPrHeroCount">0</div>' +
          '<div class="svPrHeroLabel">fragrances in collection</div>' +
          '<div class="svPrHeroName">Scent Beginner</div>' +
          '<div class="svPrHeroDesc">Your fragrance journey starts here.</div>' +
        '</div>' +
      '</div>' +
      '<div class="svPrEmpty">' +
        '<div class="svPrEmptyIcon">🧴</div>' +
        '<div class="svPrEmptyTitle">Build your scent profile</div>' +
        '<div class="svPrEmptyText">Add at least 5 fragrances to unlock your premium scent profile dashboard with AI analysis, statistics, and insights.</div>' +
        '<div class="svPrEmptyActions">' +
          '<button class="btn" onclick="svAddOpen();show(\'home\')">Add Fragrances</button>' +
          '<button class="btn btn2" onclick="svOpenScanBottle(event)">Scan Bottle</button>' +
          '<button class="btn btn2" onclick="show(\'collection\')">Import Collection</button>' +
        '</div>' +
      '</div>';
  }

  function compute(){
    var owned = collectionPerfumes();
    var families = familyScores(owned);
    var seasons = seasonScores(owned);
    var occasions = occasionScores(owned);
    var gapList = gaps(owned, families, occasions, seasons);
    return {
      owned: owned,
      total: owned.length,
      brands: countBy(owned, function(p){ return p.brand || "Other"; }).slice(0, 10),
      genders: genderBreakdown(owned),
      concentrations: concentrationBreakdown(owned),
      market: marketBreakdown(owned),
      notes: topNotes(owned),
      families: families,
      seasons: seasons,
      occasions: occasions,
      summary: aiSummary({ owned:owned, families:families, seasons:seasons, occasions:occasions, market:marketBreakdown(owned), brands:countBy(owned, function(p){ return p.brand || "Other"; }), gaps:gapList }),
      strengths: strengths(owned, families, occasions, seasons),
      gaps: gapList,
      nextTypes: nextPurchaseTypes(gapList),
      layering: layeringPotential(owned, families)
    };
  }

  function renderStats(){
    var el = document.getElementById("svProfileContent");
    if (!el) return;
    var stats = compute();
    if (stats.total < 5) {
      renderEmpty(el);
      return;
    }
    var html = "";
    html += renderHero(stats);
    html += '<div class="svPrCard">' + esc(stats.summary) + '</div>';
    html += renderStatCards(stats);
    html += renderMarketChart(stats);
    html += renderSeasonChart(stats);
    html += renderFamilyBars(stats);
    html += renderOccasionCards(stats);
    html += renderBrands(stats);
    html += renderInsights(stats);
    html += renderBalance(stats);
    html += renderTimeline(stats);
    html += renderWearStats(stats);
    html += renderAchievements(stats);
    html += renderGaps(stats);
    el.innerHTML = html;
  }

  window.svRenderProfile = renderStats;
  window.svDebugProfile = function(){
    var stats = compute();
    console.log("[SV Profile Debug]", stats);
    return stats;
  };
  window.addEventListener("sv:collectionchange", function(){
    var active = document.querySelector(".screen.active");
    if (active && active.id === "stats") renderStats();
  });
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function(){ if (document.querySelector(".screen.active#stats")) renderStats(); });
  } else if (document.querySelector(".screen.active#stats")) {
    renderStats();
  }
})();
