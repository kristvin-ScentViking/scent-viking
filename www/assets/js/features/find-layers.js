
/* source: /* Build 3.0.22 No-Lag Match Source * / */
/* Build 3.0.22 No-Lag Match Source */
(function(){
  var BUILD='Scent Viking Build 3.1.309 Collection Profile Scanner';
  var savedShow=typeof show==='function'?show:null;
  var OCCASIONS=[{k:'',label:'Any'},{k:'gym',label:'Gym'},{k:'wedding',label:'Wedding'},{k:'office',label:'Office'},{k:'date',label:'Date Night'},{k:'casual',label:'Casual'},{k:'daily',label:'Daily Wear'},{k:'nightout',label:'Night Out'},{k:'formal',label:'Formal'},{k:'business',label:'Business'},{k:'travel',label:'Travel'},{k:'rainy',label:'Rainy Day'},{k:'summer',label:'Summer'},{k:'winter',label:'Winter'},{k:'special',label:'Special'}];
  var state={query:'',brand:'',brandQuery:'',brandLimit:12,mode:'all',gender:'',style:'all',intentNote:'',occasion:'',selected:null,selectedIndex:-1};
  var timer=null,brandTimer=null,renderTimer=null,cacheRaw=null,textCache=[],recCache=[],brandCache=null,scoreCacheKey='',scoreCache=[],htmlCacheKey='',htmlCache={};
  var ownedCacheTime=0,ownedCacheNames=null,ownedCacheSet=null;
  function raw(){if(cacheRaw)return cacheRaw;try{if(typeof perfumes!=='undefined'&&Array.isArray(perfumes))cacheRaw=perfumes;else if(Array.isArray(window.perfumes))cacheRaw=window.perfumes;else cacheRaw=[];}catch(e){cacheRaw=[];}return cacheRaw;}
  function arr(v){return Array.isArray(v)?v:[]}
  function str(v){return typeof v==='string'?v:(v==null?'':String(v))}
  function esc(v){return str(v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function attr(v){try{return esc(encodeURIComponent(str(v||'')));}catch(e){return esc(str(v||''));}}
  function decodeAttr(v){try{return decodeURIComponent(str(v||''));}catch(e){return str(v||'');}}
  function norm(v){return str(v).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();}
  function recAt(i){if(recCache[i])return recCache[i];var p=raw()[i]||{};var notes=arr(p.notes).map(str).filter(Boolean);var accords=arr(p.accords||p.family).map(str).filter(Boolean);var r={i:i,name:str(p.name||p.title),brand:str(p.brand||p.house),gender:str(p.gender||p.category||'Unisex')||'Unisex',notes:notes,accords:accords,strength:Number(p.strength||p.intensity||6)||6};recCache[i]=r;return r;}
  function textFor(r){if(textCache[r.i])return textCache[r.i];return textCache[r.i]=norm([r.name,r.brand,r.gender].concat(r.notes).concat(r.accords).join(' '));}
  function initials(r){var a=(str(r.brand||r.name).match(/[A-Za-z0-9]/g)||['S','V']).slice(0,2).join('').toUpperCase();return a||'SV';}
  function bottle(r){return '<div class="sv320Bottle">'+esc(initials(r))+'</div>';}
  function chips(r,n){return arr(r&&r.notes).slice(0,n||4).map(function(x){return '<span class="sv320Chip">'+esc(x)+'</span>';}).join('');}
  function choice(kind,val,label,active){return '<button class="sv320Choice'+(active?' active':'')+'" type="button" data-sv320-'+kind+'="'+esc(val)+'">'+esc(label)+'</button>';}
  function ownedNames(){var now=Date.now();if(ownedCacheNames&&now-ownedCacheTime<2500)return ownedCacheNames;var out=[];function pull(v){if(!v)return;if(typeof v==='string'){out.push(v);return;}if(Array.isArray(v)){for(var i=0;i<v.length;i++)pull(v[i]);return;}if(typeof v==='object'){var d=v.name||v.fragranceName||v.fragrance||v.perfume||v.title||v.value||v.label;if(d)out.push(d);Object.keys(v).forEach(function(k){if(v[k]===true)out.push(k);else if(Array.isArray(v[k]))pull(v[k]);});}}
    try{if(typeof sv302ReadOwned==='function')pull(sv302ReadOwned());}catch(e){}
    try{if(typeof svMC240ReadOwned==='function')pull(svMC240ReadOwned());}catch(e){}
    try{if(typeof getCollection==='function')pull(getCollection());}catch(e){}
    ['sv_collection_v3','sv_collection','myCollection','svMyCollection','collection','ownedFragrances','svOwnedFragrances','sv_collection_backup'].forEach(function(k){try{var v=localStorage.getItem(k);if(v)pull(JSON.parse(v));}catch(e){}});
    var seen={},clean=[];out.forEach(function(x){var k=norm(x);if(k&&!seen[k]){seen[k]=1;clean.push(str(x));}});ownedCacheNames=clean;ownedCacheSet=null;ownedCacheTime=now;return clean;}
  function ownedSet(){var now=Date.now();if(ownedCacheSet&&now-ownedCacheTime<2500)return ownedCacheSet;var set={};ownedNames().forEach(function(n){set[norm(n)]=1;});ownedCacheSet=set;return set;}
  function isOwned(r,set){return !!(set&&set[norm(r.name)]);}
  function passGender(r){if(state.gender&&norm(r.gender)!==norm(state.gender))return false;return true;}
  function styleInfoFor(a,b){try{if(typeof window.svStyleDirection==='function')return window.svStyleDirection(a,b);}catch(e){}return {style:'unisex',label:'Unisex'};}
  function styleMatches(info,target){try{if(typeof window.svStyleMatches==='function')return window.svStyleMatches(info,target);}catch(e){}target=norm(target||'all');return !target||target==='all'||!info||!info.style||info.style===target||info.style==='unisex';}
  function selectedHtml(r){return '<div class="sv320Selected">'+bottle(r)+'<div><div class="sv320Name">'+esc(r.name)+'</div><div class="sv320Meta">'+esc(r.brand+' · '+r.gender+' · Strength '+r.strength+'/10')+'</div><div class="sv320Chips">'+chips(r,5)+'</div></div></div>';}
  function brandList(){if(brandCache)return brandCache;var seen={},out=[];var list=raw();for(var i=0;i<list.length;i++){var r=recAt(i),b=str(r.brand).trim(),k=norm(b);if(k&&!seen[k]){seen[k]=1;out.push(b);}}out.sort(function(a,b){return a.localeCompare(b,undefined,{sensitivity:'base'});});brandCache=out;return out;}

  function shell(){return '<div class="topbar"><div class="screenTitle">Find Layers</div><button class="btn btn2 back" onclick="sv320Back()">Back</button></div><div class="sv320Shell" data-sv320-root="1"><div class="sv320Card"><div class="sv320Head"><div><div class="sv320Kicker">Scent Viking</div><div class="sv320Title">Instant layers</div></div><div class="sv320Kicker">Smooth</div></div><div class="sv320Text">Search directly or browse by brand. Tap a fragrance, and matches appear right away.</div><div class="sv321PickPath"><div class="sv321PathLabel">Quick search</div><input class="sv320Search" data-sv320-search placeholder="Search fragrance or brand" autocomplete="off" autocorrect="off" spellcheck="false"><div data-sv320-picks><div class="sv320Empty">Type 2 letters to search.</div></div></div><div class="sv321Divider"><span>or browse by brand</span></div><div class="sv321BrandPath"><div class="sv320BrandBtnWrap"><div class="sv320BrandBtnLabel">Brand</div><button class="sv320BrandBtn" id="sv320BrandBtn">'+(state.brand||'Choose a brand')+'</button></div><input class="sv320Search sv321BrandSearch" data-sv321-brand-search placeholder="Choose a brand first" autocomplete="off" autocorrect="off" spellcheck="false" disabled><div class="sv321BrandResults" data-sv321-brand-results><div class="sv320Empty">Choose a brand to browse fragrances.</div></div></div><div class="sv320Small">'+BUILD+'</div></div><div class="sv320Card"><div class="sv320Kicker">Match source</div><div class="sv320Toolbar">'+choice('mode','all','Full database',state.mode==='all')+choice('mode','owned','My collection',state.mode==='owned')+choice('gender','','All',!state.gender)+choice('gender','Men','Men',state.gender==='Men')+choice('gender','Women','Women',state.gender==='Women')+choice('gender','Unisex','Unisex',state.gender==='Unisex')+'</div><div class="sv320Kicker" style="margin-top:12px">Style direction</div><div class="sv320Toolbar">'+choice('style','all','All',state.style==='all')+choice('style','feminine','Feminine',state.style==='feminine')+choice('style','masculine','Masculine',state.style==='masculine')+choice('style','unisex','Unisex',state.style==='unisex')+'</div><button type="button" class="sv320MoreFiltersBtn" data-sv320-more-toggle="1">More filters</button><div class="sv320MoreFilters" data-sv320-more-filters style="display:none"><div class="sv320Kicker" style="margin-top:12px">Occasion</div><div class="sv320Toolbar">'+OCCASIONS.map(function(o){return choice('occasion',o.k,o.label,state.occasion===o.k);}).join('')+'</div></div><div data-sv320-selected>'+(state.selected?selectedHtml(state.selected):'<div class="sv320Empty">Choose a scent.</div>')+'</div></div><div class="sv320Card sv319IntentCard"><div class="sv320Kicker">Layering intent</div><div class="sv320Text">Filter matches by a note you want the second fragrance to bring.</div><div class="sv319IntentChips"><button type="button" class="sv319NoteChip" data-sv319-note-chip="vanilla">Vanilla</button><button type="button" class="sv319NoteChip" data-sv319-note-chip="tobacco">Tobacco</button><button type="button" class="sv319NoteChip" data-sv319-note-chip="cherry">Cherry</button><button type="button" class="sv319NoteChip" data-sv319-note-chip="amber">Amber</button><button type="button" class="sv319NoteChip" data-sv319-note-chip="oud">Oud</button><button type="button" class="sv319NoteChip" data-sv319-note-chip="citrus">Citrus</button></div><input class="sv320Search sv319IntentInput" data-sv319-find-note-input placeholder="Type vanilla, leather, coffee..." autocomplete="off" autocorrect="off" spellcheck="false"><button type="button" class="sv319ClearNote" data-sv319-find-note-clear="1">Clear note filter</button></div><div class="sv320Card"><div class="sv320Kicker">Matches</div><div class="sv320Results" data-sv320-results><div class="sv320Empty">Matches show as soon as you choose a scent.</div></div></div></div>';}
  
  function activate(){document.querySelectorAll('.screen').forEach(function(s){s.classList.remove('active')});var f=document.getElementById('find');if(f)f.classList.add('active');try{window.scrollTo(0,0);}catch(e){}}
  function openBrandPicker(){var brands=brandList(),bBtn=document.getElementById('sv320BrandBtn'),existing=document.getElementById('sv320BrandDrop');if(existing)existing.remove();var wrap=bBtn?bBtn.parentNode:null;if(!wrap)return;var drop=document.createElement('div');drop.id='sv320BrandDrop';drop.style.cssText='position:absolute;left:0;right:0;top:100%;z-index:99999;background:#0a0a0a;border:1px solid rgba(201,166,70,.24);border-radius:16px;margin-top:4px;max-height:300px;display:flex;flex-direction:column';var input=document.createElement('input');input.placeholder='Search brands...';input.style.cssText='width:100%;border:none;border-bottom:1px solid rgba(201,166,70,.2);background:#050505;color:#C9A646;border-radius:16px 16px 0 0;padding:12px;font-size:15px;outline:none;box-sizing:border-box';drop.appendChild(input);var list=document.createElement('div');list.style.cssText='overflow-y:auto;flex:1;min-height:0;padding:4px 0';function renderList(q){var ql=(q||'').toLowerCase().trim();var matched=ql?brands.filter(function(b){return b.toLowerCase().indexOf(ql)>=0;}):brands;list.innerHTML='';matched.forEach(function(b){var el=document.createElement('div');el.style.cssText='padding:10px 12px;cursor:pointer;color:#C9A646;font-size:15px;font-weight:600;border-bottom:1px solid rgba(201,166,70,.08)';el.textContent=b;el.onclick=function(){state.brand=b;state.brandQuery='';state.brandLimit=12;if(bBtn)bBtn.textContent=b;drop.remove();renderBrandRows();};list.appendChild(el);});}renderList('');input.addEventListener('input',function(){renderList(input.value);});var closer=document.createElement('div');closer.style.cssText='position:fixed;inset:0;z-index:-1';closer.onclick=function(){drop.remove();};drop.appendChild(list);wrap.style.position='relative';wrap.appendChild(drop);wrap.appendChild(closer);setTimeout(function(){input.focus();},100);}
   function open(onlyCollection){if(!window.__svFindCSS){window.__svFindCSS=true;var s=document.createElement('style');s.textContent='.sv320Choice{cursor:pointer!important}.sv320Choice.active{background:rgba(201,166,70,.30)!important;border-color:#C9A646!important;color:#fff7df!important;box-shadow:inset 0 0 0 2px #C9A646!important}';document.head.appendChild(s);}if(onlyCollection!==undefined)state.mode=onlyCollection?'owned':'all';activate();var el=document.getElementById('find');if(el){el.innerHTML=shell();el.querySelectorAll('[data-sv320-mode]').forEach(function(b){b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();var v=b.getAttribute('data-sv320-mode');if(state.mode===v)return;state.mode=v;el.querySelectorAll('[data-sv320-mode]').forEach(function(x){x.classList.toggle('active',x===b);});if(state.selected)scheduleMatches();});});el.querySelectorAll('[data-sv320-gender]').forEach(function(b){b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();var v=b.getAttribute('data-sv320-gender');if(state.gender===v)return;state.gender=v;htmlCacheKey='';htmlCache={};el.querySelectorAll('[data-sv320-gender]').forEach(function(x){x.classList.toggle('active',x===b);});if(norm(state.query).length>=2){clearTimeout(timer);timer=setTimeout(renderPicks,250);}if(state.brand){clearTimeout(brandTimer);brandTimer=setTimeout(renderBrandRows,250);}if(state.selected)scheduleMatches();});});el.querySelectorAll('[data-sv320-style]').forEach(function(b){b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();var v=b.getAttribute('data-sv320-style');if(state.style===v)return;state.style=v;htmlCacheKey='';htmlCache={};el.querySelectorAll('[data-sv320-style]').forEach(function(x){x.classList.toggle('active',x===b);});if(state.selected)scheduleMatches();});});el.querySelectorAll('[data-sv320-occasion]').forEach(function(b){b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();var v=b.getAttribute('data-sv320-occasion');if(state.occasion===v)return;state.occasion=v;htmlCacheKey='';htmlCache={};el.querySelectorAll('[data-sv320-occasion]').forEach(function(x){x.classList.toggle('active',x===b);});if(state.selected)scheduleMatches();});});el.querySelectorAll('[data-sv320-more-toggle]').forEach(function(b){b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();var x=el.querySelector('[data-sv320-more-filters]');if(x)x.style.display=x.style.display==='none'?'':'none';});});}if(!window.__svFindClick){window.__svFindClick=true;document.addEventListener('click',function(ev){var btn=ev.target.closest('#sv320BrandBtn');if(!btn)return;ev.preventDefault();ev.stopPropagation();openBrandPicker();},true);}}
  function renderPicks(){var box=document.querySelector('[data-sv320-picks]');if(!box)return;var q=norm(state.query);if(q.length<2){box.innerHTML='<div class="sv320Empty">Type 2 letters to search.</div>';return;}var words=q.split(/\s+/).filter(Boolean),list=raw(),out=[];for(var i=0;i<list.length&&out.length<8;i++){var r=recAt(i);if(!passGender(r))continue;var t=textFor(r),ok=true;for(var w=0;w<words.length;w++){if(t.indexOf(words[w])<0){ok=false;break;}}if(ok)out.push(r);}if(!out.length){box.innerHTML='<div class="sv320Empty">No results.</div>';return;}var os=ownedSet();box.innerHTML=out.map(function(r){return '<button class="sv320Pick" type="button" data-sv320-pick="'+r.i+'">'+bottle(r)+'<div><div class="sv320Name">'+esc(r.name)+'</div><div class="sv320Meta">'+esc(r.brand+' · '+r.gender)+(isOwned(r,os)?' · Owned':'')+'</div></div><div></div></button>';}).join('');}
  function renderBrandRows(){var box=document.querySelector('[data-sv321-brand-results]'),input=document.querySelector('[data-sv321-brand-search]');if(!box)return;var brand=str(state.brand).trim();if(!brand){box.innerHTML='<div class="sv320Empty">Choose a brand to browse fragrances.</div>';if(input){input.disabled=true;input.placeholder='Choose a brand first';input.value='';}return;}if(input){input.disabled=false;input.placeholder='Search within '+brand;}var q=norm(state.brandQuery),words=q.split(/\s+/).filter(Boolean),rows=[],list=raw();for(var i=0;i<list.length;i++){var r=recAt(i);if(norm(r.brand)!==norm(brand))continue;if(!passGender(r))continue;if(words.length){var t=textFor(r),ok=true;for(var w=0;w<words.length;w++){if(t.indexOf(words[w])<0){ok=false;break;}}if(!ok)continue;}rows.push(r);}if(!rows.length){box.innerHTML='<div class="sv320Empty">No fragrances match inside '+esc(brand)+'.</div>';return;}rows.sort(function(a,b){return a.name.localeCompare(b.name,undefined,{sensitivity:'base'});});var limit=Math.max(12,Number(state.brandLimit||12)||12),visible=rows.slice(0,limit),os=ownedSet();var html=visible.map(function(r){return '<button class="sv320Pick sv321BrandPick" type="button" data-sv321-brand-pick="'+r.i+'">'+bottle(r)+'<div><div class="sv320Name">'+esc(r.name)+'</div><div class="sv320Meta">'+esc(r.brand+' · '+r.gender)+(isOwned(r,os)?' · Owned':'')+'</div></div><div></div></button>';}).join('');if(visible.length<rows.length){html+='<div class="sv321BrandFooter"><div>Showing '+visible.length+' of '+rows.length+' fragrances.</div><button type="button" class="sv321MoreBtn" data-sv321-more="1">Show 12 more</button></div>';}box.innerHTML=html;}
  function clearPickerAfterSelect(){state.query='';state.brandQuery='';var input=document.querySelector('[data-sv320-search]');if(input)input.value='';var picks=document.querySelector('[data-sv320-picks]');if(picks)picks.innerHTML='<div class="sv320Empty">Selected. Results below.</div>';var brandInput=document.querySelector('[data-sv321-brand-search]');if(brandInput)brandInput.value='';var brandBox=document.querySelector('[data-sv321-brand-results]');if(brandBox&&state.brand)brandBox.innerHTML='<div class="sv320Empty">Selected. Results below.</div>';}
  function brainWord(note, word){var n=norm(note),w=norm(word);return !!(n&&w&&(n===w||n.indexOf(w)>=0||w.indexOf(n)>=0));}
  function brainProfile(r){
    if(r.__sv310Brain)return r.__sv310Brain;
    var groups={fresh:0,sweet:0,fruity:0,floral:0,woody:0,amber:0,dark:0,spicy:0};
    var map={
      fresh:['fresh','citrus','bergamot','lemon','lime','orange','grapefruit','marine','aquatic','mint','green','clean','tea','ginger'],
      sweet:['vanilla','sweet','caramel','toffee','honey','chocolate','cacao','praline','marshmallow','dates','sugar','coconut'],
      fruity:['apple','pear','peach','plum','berry','strawberry','raspberry','cherry','lychee','mango','pineapple','fruity'],
      floral:['rose','jasmine','tuberose','white floral','floral','violet','iris','peony','lavender','ylang'],
      woody:['woody','oud','sandalwood','cedar','vetiver','patchouli','moss','earthy','pine','teakwood'],
      amber:['amber','ambroxan','resin','benzoin','labdanum','tonka','musk','powdery','suede'],
      dark:['oud','tobacco','leather','incense','smoky','dark','rum','cognac','whiskey','boozy','absinthe'],
      spicy:['spice','pepper','pink pepper','cardamom','cinnamon','saffron','clove','anise']
    };
    arr(r.notes).forEach(function(note){Object.keys(map).forEach(function(k){if(map[k].some(function(word){return brainWord(note,word)}))groups[k]+=2;});});
    var strength=Math.max(1,Math.min(10,Number(r.strength||7)||7));
    Object.keys(groups).forEach(function(k){groups[k]=Math.round((groups[k]+strength*.12)*10)/10;});
    var top=Object.keys(groups).sort(function(a,b){return groups[b]-groups[a];}).slice(0,3),primary=top[0]||'woody';
    var warm=groups.fresh+groups.fruity+groups.floral*.65,cool=groups.amber+groups.dark+groups.spicy*.8+groups.sweet*.55,all=groups.woody+groups.floral*.4+(strength>=6&&strength<=8?1.5:0),seasons=[];
    if(warm>=cool+1)seasons.push('Spring/Summer'); if(cool>=warm+1)seasons.push('Autumn/Winter'); if(!seasons.length||all>=Math.max(warm,cool)*.7)seasons.push('All-season');
    var fresh=groups.fresh+groups.fruity*.6,evening=groups.amber+groups.dark+groups.sweet*.7+groups.spicy*.55,polished=groups.woody+groups.amber*.5+groups.floral*.35,occasions=[];
    if(fresh>=evening&&strength<=8)occasions.push('Daytime'); if(evening>=fresh||strength>=8)occasions.push('Evening'); if(polished>=2.5)occasions.push('Smart casual'); if(!occasions.length)occasions.push('Versatile');
    return r.__sv310Brain={groups:groups,top:top,primary:primary,strength:strength,seasons:seasons.slice(0,2),occasions:occasions.slice(0,2),sweetLevel:Math.round(groups.sweet+groups.amber*.35)};
  }
  function pairSeason(a,b){var s=(a.seasons||[]).filter(function(x){return (b.seasons||[]).indexOf(x)>=0;})[0];return s||(a.seasons&&a.seasons[0])||(b.seasons&&b.seasons[0])||'All-season';}
  function pairOccasion(a,b){var s=(a.occasions||[]).filter(function(x){return (b.occasions||[]).indexOf(x)>=0;})[0];return s||(a.occasions&&a.occasions[0])||(b.occasions&&b.occasions[0])||'Versatile';}
  function ratioText(a,b,score){try{if(typeof window.svSprayRatio==='function')return window.svSprayRatio(a,b,score);}catch(e){}var diff=(a.strength||7)-(b.strength||7);if(score<62)return 'Paper test: 1 + 1';if((a.strength||7)>=9&&(b.strength||7)>=9)return 'Go light: 1 + 1';if(Math.abs(diff)<=1)return 'Balanced: 1 + 1';if(diff>=2)return 'Base lighter: 1 + 2';return 'Layer lighter: 2 + 1';}
  function score(a,b,occasion){
    try {
      var info;
      if(typeof window.svScorePairDetailed === 'function') info = window.svScorePairDetailed(a,b);
      else if(typeof svScorePairDetailed === 'function') info = svScorePairDetailed(a,b);
      if (info && occasion) {
        var occScore = (typeof window.svOccasionScore === 'function') ? window.svOccasionScore(a, b, occasion) : {score:0};
        if (occScore) {
          info.score = Math.max(25, Math.min(98, Math.round(info.score + occScore.score)));
          info.label = info.score >= 92 ? 'Excellent' : info.score >= 78 ? 'Good' : info.score >= 62 ? 'Experimental' : 'Risky';
          info.why = info.why + ' ' + (occScore.reason || 'Selected for ' + occasion + '.');
        }
      }
      if (info) return info;
    } catch(e) {}
    var pa=brainProfile(a),pb=brainProfile(b),an={},shared=[];
    arr(a.notes).forEach(function(n){an[norm(n)]=n;});
    arr(b.notes).forEach(function(n){var k=norm(n);if(an[k]&&shared.indexOf(n)<0)shared.push(n);});
    var compatible={fresh:['fresh','woody','amber','fruity','floral'],sweet:['sweet','amber','fruity','dark','spicy','floral'],fruity:['fruity','fresh','sweet','floral','amber'],floral:['floral','fresh','sweet','amber','woody','fruity'],woody:['woody','fresh','amber','dark','spicy','floral'],amber:['amber','sweet','woody','spicy','floral','dark'],dark:['dark','amber','woody','sweet','spicy'],spicy:['spicy','amber','woody','sweet','dark','fresh']};
    var overlap=pa.top.filter(function(g){return pb.top.indexOf(g)>=0;}),family=!!(compatible[pa.primary]&&compatible[pa.primary].indexOf(pb.primary)>=0),diff=Math.abs(pa.strength-pb.strength),sc=44;
    if(shared.length>=4)sc+=24;else if(shared.length===3)sc+=19;else if(shared.length===2)sc+=13;else if(shared.length===1)sc+=7;
    if(pa.primary===pb.primary)sc+=16;else if(family)sc+=13;else sc-=8;
    if(overlap.length>=2)sc+=10;else if(overlap.length===1)sc+=5;else if(family&&!shared.length)sc+=4;
    if(diff<=1)sc+=10;else if(diff===2)sc+=5;else if(diff===3)sc-=3;else sc-=9;
    var sameSeason=(pa.seasons||[]).some(function(x){return (pb.seasons||[]).indexOf(x)>=0;});
    if(sameSeason)sc+=7;else if((pa.seasons||[]).indexOf('All-season')>=0||(pb.seasons||[]).indexOf('All-season')>=0)sc+=4;else sc-=4;
    var sameOcc=(pa.occasions||[]).some(function(x){return (pb.occasions||[]).indexOf(x)>=0;});
    if(sameOcc)sc+=6;else if((pa.occasions||[]).indexOf('Smart casual')>=0||(pb.occasions||[]).indexOf('Smart casual')>=0)sc+=3;else sc-=2;
    var allNotes=arr(a.notes).concat(arr(b.notes)).map(norm),risky=[['marine','cream'],['marine','cacao'],['marine','chocolate'],['clean','oud'],['aldehydic','oud'],['leather','marine'],['incense','cotton candy'],['metallic','sweet']],risk=0;
    risky.forEach(function(pair){if(pair.every(function(n){return allNotes.indexOf(norm(n))>=0;}))risk+=1;});
    if(risk)sc-=Math.min(22,12+risk*4);
    if(pa.strength>=9&&pb.strength>=9)sc-=7;
    var darkFresh=(pa.top.indexOf('dark')>=0&&pb.top.indexOf('fresh')>=0)||(pa.top.indexOf('fresh')>=0&&pb.top.indexOf('dark')>=0);
    if(darkFresh&&!shared.length&&!overlap.length)sc-=8;
    if(pa.sweetLevel>=3&&pb.sweetLevel>=3&&pa.strength>=8&&pb.strength>=8)sc-=5;
    sc=Math.max(45,Math.min(95,Math.round(sc)));
    var label=sc>=92?'Excellent':sc>=78?'Good':sc>=62?'Experimental':'Risky';
    var type=(sc>=92&&pa.primary===pb.primary&&shared.length>=4)?'Boost':(sc>=78&&pa.primary!==pb.primary)?'Balance':sc>=70?'Blend':sc>=62?'Twist':'Risk Test';
    var season=pairSeason(pa,pb),occasion=pairOccasion(pa,pb);
    var why=shared.length?('Shared notes: '+shared.slice(0,3).join(', ')+'. '):family?('Profile fit: '+pa.primary+' + '+pb.primary+'. '):('Contrast pairing: '+pa.primary+' + '+pb.primary+'. ');
    why+=(sc>=76?'Clear layering direction. ':'Test with a light hand. ');
    why+='Best fit: '+season+' · '+occasion+'.';
    return {score:sc,shared:shared,label:label,type:type,ratio:ratioText(pa,pb,sc),why:why,season:season,occasion:occasion};
  }
  function buildScoreCache(){if(!state.selected)return [];var key=state.selectedIndex+'|'+raw().length+'|'+state.occasion;if(scoreCacheKey===key&&scoreCache.length)return scoreCache;var list=raw(),rows=[],scanned=0,maxRows=150,maxScan=520;for(var i=0;i<list.length&&rows.length<maxRows&&scanned<maxScan;i++){if(i===state.selectedIndex)continue;scanned++;var r=recAt(i);var d=score(state.selected,r,state.occasion);d.style=styleInfoFor(state.selected,r);if(d.shared.length||rows.length<60)rows.push({r:r,d:d});}rows.sort(function(a,b){return b.d.score-a.d.score;});scoreCacheKey=key;scoreCache=rows;return rows;}
  function renderRowsHtml(rows){
    if(!rows.length)return '<div class="sv320Empty">No matches. Try Full database or All gender.</div>';
    var baseName=state.selected?state.selected.name:'';
    return rows.map(function(o,n){
      var a=attr(baseName),b=attr(o.r.name),score=esc(o.d.score);
      var placement=o.d.placement||'';try{if(!placement&&typeof window.svSprayPlacement==='function')placement=window.svSprayPlacement(state.selected,o.r,o.d.score,o.d.occasion);}catch(e){}
      return '<div class="sv320Result sv310BrainResult">'+bottle(o.r)+
        '<div><div class="sv320Name">'+esc(o.r.name)+'</div>'+
        '<div class="sv320Meta">#'+(n+1)+' '+String.fromCharCode(183)+' '+esc(o.r.brand)+' '+String.fromCharCode(183)+' '+esc(o.d.season)+' '+String.fromCharCode(183)+' '+esc(o.d.occasion)+'</div>'+
        '<div class="sv310BrainPills"><span>'+esc(o.d.label)+'</span><span>'+esc(o.d.type)+'</span><span>'+esc(o.d.ratio)+'</span><span>'+esc((o.d.style&&o.d.style.label)||'Unisex')+'</span></div>'+
        '<div class="sv320Chips">'+chips(o.r,3)+'</div></div>'+
        '<div class="sv320Score">'+score+'</div>'+
        '<div class="sv320Why sv310BrainWhy">'+esc(o.d.why)+'</div>'+
        (placement?'<div class="sv320Why sv3174Placement"><strong>Where to spray:</strong> '+esc(placement)+'</div>':'')+
        '<div class="sv320Actions"><button class="sv320Action primary" type="button" data-sv320-recipe="1" data-a="'+a+'" data-b="'+b+'" data-score="'+score+'">Recipe</button><button class="sv320Action" type="button" data-sv320-save="1" data-a="'+a+'" data-b="'+b+'" data-score="'+score+'">Save</button><button class="sv320Action" type="button" data-sv320-share="1" data-a="'+a+'" data-b="'+b+'" data-score="'+score+'">Share</button></div>'+
        '<div class="sv320Toast" aria-live="polite"></div>'+
      '</div>';
    }).join('');
  }
  function htmlForCurrentFilter(){
    if(!state.selected)return '<div class="sv320Empty">Matches show as soon as you choose a scent.</div>';
    var key=state.selectedIndex+'|'+state.mode+'|'+state.gender+'|'+state.style+'|'+state.occasion+'|'+norm(state.intentNote);
    if(htmlCacheKey===state.selectedIndex+'|'+raw().length && htmlCache[key])return htmlCache[key];
    var base=buildScoreCache(),os=state.mode==='owned'?ownedSet():null,rows=[],exact=[],neutral=[],fallback=[];
    var noteNeedle=norm(state.intentNote),targetStyle=norm(state.style||'all');
    function basePass(o){if(state.gender&&norm(o.r.gender)!==norm(state.gender))return false;if(os&&!isOwned(o.r,os))return false;if(noteNeedle&&!arr(o.r.notes).some(function(note){var n=norm(note);return n&&(n.indexOf(noteNeedle)>=0||noteNeedle.indexOf(n)>=0);})){return false;}return true;}
    for(var i=0;i<base.length;i++){var o=base[i];if(!basePass(o))continue;if(!targetStyle||targetStyle==='all'){rows.push(o);if(rows.length>=6)break;continue;}var s=(o.d.style&&o.d.style.style)||'unisex';if(s===targetStyle)exact.push(o);else if(s==='unisex')neutral.push(o);else fallback.push(o);}
    if(targetStyle&&targetStyle!=='all'){rows=exact.slice(0,6);for(var j=0;j<neutral.length&&rows.length<6;j++)rows.push(neutral[j]);for(var k=0;k<fallback.length&&rows.length<6;k++)rows.push(fallback[k]);}
    if(htmlCacheKey!==state.selectedIndex+'|'+raw().length){htmlCacheKey=state.selectedIndex+'|'+raw().length;htmlCache={};}
    htmlCache[key]=rows.length?renderRowsHtml(rows):(noteNeedle?'<div class="sv320Empty">No matches add '+esc(state.intentNote)+'. Try another note or clear the filter.</div>':renderRowsHtml(rows));
    return htmlCache[key];
  }
  function renderMatches(){
    var box=document.querySelector('[data-sv320-results]'),sel=document.querySelector('[data-sv320-selected]');
    if(sel&&state.selected&&!sel.__sv320SelectedPainted){sel.innerHTML=selectedHtml(state.selected);sel.__sv320SelectedPainted=true;}
    if(sel&&!state.selected){sel.innerHTML='<div class="sv320Empty">Choose a scent.</div>';sel.__sv320SelectedPainted=false;}
    if(!box)return;
    var nextHtml=htmlForCurrentFilter();
    if(box.__sv320Html!==nextHtml){box.innerHTML=nextHtml;box.__sv320Html=nextHtml;}
  }
  function scheduleMatches(){
    if(renderTimer)cancelAnimationFrame(renderTimer);
    renderTimer=requestAnimationFrame(renderMatches);
  }
  document.addEventListener('input',function(e){var input=e.target&&e.target.closest?e.target.closest('[data-sv320-search]'):null;if(!input)return;e.stopImmediatePropagation();state.query=input.value||'';clearTimeout(timer);timer=setTimeout(renderPicks,300);},true);
  document.addEventListener('input',function(e){var input=e.target&&e.target.closest?e.target.closest('[data-sv321-brand-search]'):null;if(!input)return;e.stopImmediatePropagation();state.brandQuery=input.value||'';state.brandLimit=12;clearTimeout(brandTimer);brandTimer=setTimeout(renderBrandRows,300);},true);
  document.addEventListener('click',function(e){var more=e.target&&e.target.closest?e.target.closest('[data-sv321-more]'):null;if(more){e.preventDefault();e.stopImmediatePropagation();state.brandLimit=Math.max(12,Number(state.brandLimit||12)+12);renderBrandRows();return;}var bp=e.target&&e.target.closest?e.target.closest('[data-sv321-brand-pick]'):null;if(bp){e.preventDefault();e.stopImmediatePropagation();state.selectedIndex=Number(bp.getAttribute('data-sv321-brand-pick'));state.selected=recAt(state.selectedIndex);scoreCacheKey='';scoreCache=[];htmlCacheKey='';htmlCache={};clearPickerAfterSelect();scheduleMatches();return;}var p=e.target&&e.target.closest?e.target.closest('[data-sv320-pick]'):null;if(p){e.preventDefault();e.stopImmediatePropagation();state.selectedIndex=Number(p.getAttribute('data-sv320-pick'));state.selected=recAt(state.selectedIndex);scoreCacheKey='';scoreCache=[];htmlCacheKey='';htmlCache={};clearPickerAfterSelect();scheduleMatches();return;}var m=e.target&&e.target.closest?e.target.closest('[data-sv320-mode]'):null;if(m){e.preventDefault();e.stopImmediatePropagation();var nextMode=m.getAttribute('data-sv320-mode')||'all';if(state.mode===nextMode)return;state.mode=nextMode;document.querySelectorAll('[data-sv320-mode]').forEach(function(b){b.classList.toggle('active',b===m);});if(state.selected)scheduleMatches();return;}var st=e.target&&e.target.closest?e.target.closest('[data-sv320-style]'):null;if(st){e.preventDefault();e.stopImmediatePropagation();var nextStyle=st.getAttribute('data-sv320-style')||'all';if(state.style===nextStyle)return;state.style=nextStyle;htmlCacheKey='';htmlCache={};document.querySelectorAll('[data-sv320-style]').forEach(function(b){b.classList.toggle('active',b===st);});if(state.selected)scheduleMatches();return;}var g=e.target&&e.target.closest?e.target.closest('[data-sv320-gender]'):null;if(g){e.preventDefault();e.stopImmediatePropagation();var nextGender=g.getAttribute('data-sv320-gender')||'';if(state.gender===nextGender)return;state.gender=nextGender;document.querySelectorAll('[data-sv320-gender]').forEach(function(b){b.classList.toggle('active',b===g);});if(norm(state.query).length>=2){clearTimeout(timer);timer=setTimeout(renderPicks,250);}if(state.brand){clearTimeout(brandTimer);brandTimer=setTimeout(renderBrandRows,250);}if(state.selected)scheduleMatches();return;}var oc=e.target&&e.target.closest?e.target.closest('[data-sv320-occasion]'):null;if(oc){e.preventDefault();e.stopImmediatePropagation();var nextOccasion=oc.getAttribute('data-sv320-occasion')||'';if(state.occasion===nextOccasion)return;state.occasion=nextOccasion;htmlCacheKey='';htmlCache={};document.querySelectorAll('[data-sv320-occasion]').forEach(function(b){b.classList.toggle('active',b===oc);});if(state.selected)scheduleMatches();return;}},true);
  function sv319SyncIntentUi(){
    try {
      var active=norm(state.intentNote);
      document.querySelectorAll('[data-sv319-note-chip]').forEach(function(btn){btn.classList.toggle('active',norm(btn.getAttribute('data-sv319-note-chip'))===active&&!!active);});
      var input=document.querySelector('[data-sv319-find-note-input]');
      if(input&&input.value!==state.intentNote) input.value=state.intentNote||'';
    } catch(e) {}
  }
  function sv319SetIntentNote(value){
    state.intentNote=str(value||'').trim();
    htmlCacheKey='';htmlCache={};
    sv319SyncIntentUi();
    if(state.selected)scheduleMatches();
  }
  document.addEventListener('click',function(e){
    var chip=e.target&&e.target.closest?e.target.closest('[data-sv319-note-chip]'):null;
    if(chip){e.preventDefault();e.stopImmediatePropagation();var note=chip.getAttribute('data-sv319-note-chip')||'';sv319SetIntentNote(norm(state.intentNote)===norm(note)?'':note);return;}
    var clear=e.target&&e.target.closest?e.target.closest('[data-sv319-find-note-clear]'):null;
    if(clear){e.preventDefault();e.stopImmediatePropagation();sv319SetIntentNote('');return;}
  },true);
  document.addEventListener('input',function(e){
    var input=e.target&&e.target.closest?e.target.closest('[data-sv319-find-note-input]'):null;
    if(!input)return;
    e.stopImmediatePropagation();
    clearTimeout(input.__sv319Timer);
    input.__sv319Timer=setTimeout(function(){sv319SetIntentNote(input.value||'');},85);
  },true);
  function sv320Toast(btn,msg){
    try{var card=btn&&btn.closest?btn.closest('.sv320Result'):null,toast=card?card.querySelector('.sv320Toast'):null;if(!toast)return;toast.textContent=msg;toast.style.display='block';clearTimeout(toast.__sv320Timer);toast.__sv320Timer=setTimeout(function(){toast.style.display='none';},1800);}catch(e){}
  }
  function sv320OpenRecipe(a,b,score){
    try{
      var proxy=document.createElement('button');
      proxy.type='button';proxy.style.display='none';proxy.setAttribute('data-sv312-recipe','1');proxy.setAttribute('data-a',encodeURIComponent(a));proxy.setAttribute('data-b',encodeURIComponent(b));proxy.setAttribute('data-score',String(score||0));
      document.body.appendChild(proxy);proxy.click();setTimeout(function(){try{proxy.remove();}catch(e){}},0);
    }catch(e){}
  }
  function sv320Share(a,b,score,btn){
    try{if(typeof shareCombo==='function'){shareCombo(a,b,score);sv320Toast(btn,'Share card opened.');return;}}catch(e){}
    var text='Scent Viking layer: '+a+' + '+b+' '+String.fromCharCode(183)+' '+score+'/100';
    try{if(navigator.share){navigator.share({text:text}).catch(function(){});sv320Toast(btn,'Share opened.');return;}}catch(e){}
    try{if(navigator.clipboard){navigator.clipboard.writeText(text).then(function(){sv320Toast(btn,'Blend copied.');}).catch(function(){sv320Toast(btn,'Share unavailable.');});return;}}catch(e){}
    sv320Toast(btn,'Share unavailable.');
  }
  document.addEventListener('click',function(e){
    var recipe=e.target&&e.target.closest?e.target.closest('[data-sv320-recipe]'):null;
    var save=e.target&&e.target.closest?e.target.closest('[data-sv320-save]'):null;
    var share=e.target&&e.target.closest?e.target.closest('[data-sv320-share]'):null;
    var btn=recipe||save||share;if(!btn)return;
    e.preventDefault();e.stopImmediatePropagation();
    var a=decodeAttr(btn.getAttribute('data-a')||''),b=decodeAttr(btn.getAttribute('data-b')||''),score=Number(btn.getAttribute('data-score')||0)||0;
    if(recipe){sv320OpenRecipe(a,b,score);return;}
    if(save){try{if(typeof saveCombo==='function'){saveCombo(a,b,score);sv320Toast(btn,'Saved to Layering Vault.');return;}}catch(err){}sv320Toast(btn,'Could not save.');return;}
    if(share){sv320Share(a,b,score,btn);return;}
  },true);
  window.sv320Back=function(){try{if(typeof window.sv3169GoBackInsideApp==='function')return window.sv3169GoBackInsideApp();if(savedShow)savedShow('home');else{document.querySelectorAll('.screen').forEach(function(s){s.classList.remove('active');});var h=document.getElementById('home');if(h)h.classList.add('active');}}catch(e){}};
  window.sv320OpenFind=open;window.sv309OpenFindLite=function(){open(false);};window.sv300OpenFind=function(){open(false);};window.sv317OpenFindInstant=function(){open(false);};window.sv318OpenFindNoLag=function(){open(false);};
  window.bestLayers=function(onlyCollection){open(!!onlyCollection);};
  window.show=function(id){if(id==='find'){open(false);return;}return savedShow?savedShow.apply(this,arguments):undefined;};
  window.addEventListener('sv:collectionchange',function(){
    ownedCacheTime=0;ownedCacheNames=null;ownedCacheSet=null;htmlCacheKey='';htmlCache={};
    if(norm(state.query).length>=2)renderPicks();
    if(state.brand)renderBrandRows();
    if(state.selected&&state.mode==='owned')scheduleMatches();
  });
  function updateLabels(){try{document.querySelectorAll('.homeBuild').forEach(function(n){n.textContent=BUILD;});}catch(e){}try{var small=document.querySelector('#about .small');if(small&&small.innerHTML.indexOf('Build:')>=0)small.innerHTML='<strong>Build:</strong> '+BUILD;}catch(e){}}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',updateLabels);else updateLabels();
})();


/* source: /* Build 3.0.22 Find Layers lock. Keep new view and leave My Collectio */
/* Build 3.0.22 Find Layers lock. Keep new view and leave My Collection code intact. */
(function(){
  function bindHomeFind(){
    try {
      document.querySelectorAll('button[onclick="show(\'find\')"],button[onclick="show(&quot;find&quot;)"]').forEach(function(btn){
        btn.onclick = function(ev){ if(ev) ev.preventDefault(); if (typeof sv320OpenFind === 'function') sv320OpenFind(false); else if (typeof show === 'function') show('find'); };
      });
    } catch(e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bindHomeFind); else bindHomeFind();
  setTimeout(bindHomeFind, 600);
})();

