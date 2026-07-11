
/* source: sv314-blend-preview-brain */
/* Build 3.1.309 Blend Preview Brain Upgrade */
(function(){
  'use strict';
  const BUILD='Scent Viking Build 3.1.309 Collection Profile Scanner';
  const previousShow=typeof window.show==='function'?window.show:null;
  const state={a:null,b:null,aIndex:-1,bIndex:-1,qa:'',qb:''};
  const cache={raw:null,recs:[],text:[],profiles:[]};
  let qaTimer=null,qbTimer=null;
  function $(sel,root){return (root||document).querySelector(sel)}
  function $$(sel,root){return Array.from((root||document).querySelectorAll(sel))}
  function str(v){return typeof v==='string'?v:(v==null?'':String(v))}
  function arr(v){return Array.isArray(v)?v:[]}
  function esc(v){return str(v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function attr(v){return esc(encodeURIComponent(str(v)));}
  function norm(v){return str(v).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();}
  function raw(){if(cache.raw)return cache.raw;try{if(typeof perfumes!=='undefined'&&Array.isArray(perfumes))cache.raw=perfumes;else if(Array.isArray(window.perfumes))cache.raw=window.perfumes;else cache.raw=[];}catch(e){cache.raw=[];}return cache.raw;}
  function recAt(i){
    if(cache.recs[i])return cache.recs[i];
    const p=raw()[i]||{};
    const r={i:i,name:str(p.name||p.title),brand:str(p.brand||p.house||'Other'),gender:str(p.gender||p.category||'Unisex')||'Unisex',strength:Number(p.strength||p.intensity||6)||6,notes:arr(p.notes).map(str).filter(Boolean),accords:arr(p.accords||p.family).map(str).filter(Boolean),season:arr(p.seasons||p.season).map(str).filter(Boolean),occasion:arr(p.occasions||p.occasion).map(str).filter(Boolean)};
    cache.recs[i]=r;
    return r;
  }
  function initials(r){const a=(str((r&&r.brand)||(r&&r.name)).match(/[A-Za-z0-9]/g)||['S','V']).slice(0,2).join('').toUpperCase();return a||'SV';}
  function bottle(r){return '<div class="sv314Bottle">'+esc(initials(r))+'</div>';}
  function textFor(r){if(cache.text[r.i])return cache.text[r.i];return cache.text[r.i]=norm([r.name,r.brand,r.gender].concat(r.notes).concat(r.accords).join(' '));}
  function findByName(name){const key=norm(name);const list=raw();for(let i=0;i<list.length;i++){const r=recAt(i);if(norm(r.name)===key)return r;}return null;}
  function search(q, excludeName){
    const needle=norm(q), words=needle.split(/\s+/).filter(Boolean), list=raw(), out=[], exclude=norm(excludeName);
    if(needle.length<2)return out;
    for(let i=0;i<list.length && out.length<8;i++){
      const r=recAt(i);
      if(exclude && norm(r.name)===exclude)continue;
      const t=textFor(r);
      let ok=true;
      for(let j=0;j<words.length;j++){if(t.indexOf(words[j])<0){ok=false;break;}}
      if(ok)out.push(r);
    }
    return out;
  }
  const GROUPS={
    sweet:['vanilla','tonka','caramel','honey','sugar','praline','marshmallow','cotton candy','toffee','dates','fruit'],
    fresh:['citrus','bergamot','lemon','lime','mandarin','grapefruit','orange','mint','aquatic','marine','ozonic','green','lavender'],
    spicy:['cinnamon','cardamom','pepper','saffron','clove','nutmeg','ginger','spicy'],
    woody:['cedar','sandalwood','vetiver','patchouli','guaiac','cashmere','oak','woody'],
    dark:['oud','leather','smoke','incense','tobacco','resin','labdanum','birch','coffee','cacao'],
    creamy:['musk','amber','amberwood','benzoin','milk','lactonic','powder','iris','orris','almond'],
    floral:['rose','jasmine','orange blossom','tuberose','ylang','violet','lily','floral'],
    gourmand:['coffee','cacao','chocolate','vanilla','caramel','praline','dates','coconut','almond','honey']
  };
  const COMPLEMENTS=[
    ['vanilla','tobacco'],['vanilla','amber'],['vanilla','oud'],['rose','oud'],['rose','amber'],['citrus','woods'],['citrus','musk'],
    ['coffee','vanilla'],['cacao','vanilla'],['leather','amber'],['leather','vanilla'],['lavender','vanilla'],['green','musk'],
    ['aquatic','woods'],['mint','citrus'],['spice','amber'],['cherry','vanilla'],['cherry','leather']
  ];
  function noteText(r){return norm(arr(r.notes).concat(arr(r.accords)).join(' '));}
  function hasToken(text, token){const n=norm(token);if(n==='woods')return text.indexOf('wood')>=0||text.indexOf('cedar')>=0||text.indexOf('sandalwood')>=0||text.indexOf('vetiver')>=0;if(n==='spice')return text.indexOf('spic')>=0||text.indexOf('cinnamon')>=0||text.indexOf('cardamom')>=0||text.indexOf('pepper')>=0;return text.indexOf(n)>=0;}
  function profile(r){
    if(cache.profiles[r.i])return cache.profiles[r.i];
    const text=noteText(r), groups={};
    Object.keys(GROUPS).forEach(function(k){let n=0;GROUPS[k].forEach(function(token){if(hasToken(text,token))n++;});groups[k]=n;});
    const ordered=Object.keys(groups).sort(function(a,b){return groups[b]-groups[a];}).filter(function(k){return groups[k]>0;});
    const p={groups:groups,top:ordered.slice(0,3),primary:ordered[0]||'balanced',strength:Math.max(1,Math.min(10,Number(r.strength)||6)),notes:r.notes.map(norm).filter(Boolean)};
    cache.profiles[r.i]=p;
    return p;
  }
  function intersect(a,b){const set={},out=[];a.forEach(function(x){const k=norm(x);if(k)set[k]=str(x);});b.forEach(function(x){const k=norm(x);if(k&&set[k]&&out.indexOf(set[k])<0)out.push(set[k]);});return out;}
  function sharedNotes(a,b){return intersect(a.notes,b.notes).slice(0,4);}
  function groupOverlap(pa,pb){return pa.top.filter(function(k){return pb.top.indexOf(k)>=0;});}
  function complementHits(a,b){
    const ta=noteText(a),tb=noteText(b),hits=[];
    COMPLEMENTS.forEach(function(pair){
      const first=(hasToken(ta,pair[0])&&hasToken(tb,pair[1]));
      const second=(hasToken(tb,pair[0])&&hasToken(ta,pair[1]));
      if(first||second)hits.push(pair[0]+' + '+pair[1]);
    });
    return hits.slice(0,4);
  }
  function deduceSeason(pa,pb){
    const dark=(pa.groups.dark||0)+(pb.groups.dark||0)+(pa.groups.spicy||0)+(pb.groups.spicy||0);
    const fresh=(pa.groups.fresh||0)+(pb.groups.fresh||0);
    const sweet=(pa.groups.sweet||0)+(pb.groups.sweet||0)+(pa.groups.gourmand||0)+(pb.groups.gourmand||0);
    if(dark+sweet>=5)return 'Autumn / Winter';
    if(fresh>=3&&dark<=1)return 'Spring / Summer';
    return 'All-season';
  }
  function deduceOccasion(pa,pb){
    const dark=(pa.groups.dark||0)+(pb.groups.dark||0);
    const sweet=(pa.groups.sweet||0)+(pb.groups.sweet||0)+(pa.groups.gourmand||0)+(pb.groups.gourmand||0);
    const fresh=(pa.groups.fresh||0)+(pb.groups.fresh||0);
    if(dark>=3||sweet>=4)return 'Evenings / Dates';
    if(fresh>=3&&dark<=1)return 'Daytime / Office';
    return 'Versatile';
  }
  function ratio(pa,pb){
    if(typeof window.svSprayRatio==='function')return window.svSprayRatio(pa,pb,70);
    if(pa.strength>=pb.strength+3)return '1 spray first + 3 sprays second';
    if(pb.strength>=pa.strength+3)return '3 sprays first + 1 spray second';
    if(pa.strength>=pb.strength+2)return '1 spray first + 2 sprays second';
    if(pb.strength>=pa.strength+2)return '2 sprays first + 1 spray second';
    return '1 spray each';
  }
  function order(a,b,pa,pb){
    const aBase=(pa.groups.dark||0)+(pa.groups.woody||0)+(pa.groups.creamy||0)+(pa.groups.gourmand||0);
    const bBase=(pb.groups.dark||0)+(pb.groups.woody||0)+(pb.groups.creamy||0)+(pb.groups.gourmand||0);
    if(aBase>bBase+1)return {base:a,lift:b,text:'Apply '+a.name+' first. Let it anchor the blend, then add '+b.name+' as the second layer.'};
    if(bBase>aBase+1)return {base:b,lift:a,text:'Apply '+b.name+' first. Let it anchor the blend, then add '+a.name+' as the second layer.'};
    if(pa.strength>=pb.strength)return {base:a,lift:b,text:'Start with '+a.name+' first, then soften or lift it with '+b.name+'.'};
    return {base:b,lift:a,text:'Start with '+b.name+' first, then soften or lift it with '+a.name+'.'};
  }
  function contributions(r,p){
    const tops=(p.top||[]).slice(0,2).join(' + ')||'balanced structure';
    const notes=arr(r.notes).slice(0,3).join(', ');
    return str(r.name)+' brings '+tops+(notes?' through '+notes:'')+'.';
  }
  function scorePair(a,b){
    const pa=profile(a),pb=profile(b),shared=sharedNotes(a,b),overlap=groupOverlap(pa,pb),complements=complementHits(a,b);
    let score=55;
    score+=Math.min(18,shared.length*6);
    score+=Math.min(6,overlap.length*2);
    score+=Math.min(20,complements.length*7);
    const diff=Math.abs(pa.strength-pb.strength);
    score+=diff<=1?7:diff<=2?4:diff>=5?-6:0;
    const bothHeavy=(pa.groups.dark||0)+(pa.groups.gourmand||0)>=4 && (pb.groups.dark||0)+(pb.groups.gourmand||0)>=4;
    const marineGourmand=((hasToken(noteText(a),'marine')||hasToken(noteText(a),'aquatic'))&&(pb.groups.gourmand||0)>=2)||((hasToken(noteText(b),'marine')||hasToken(noteText(b),'aquatic'))&&(pa.groups.gourmand||0)>=2);
    const loudPair=pa.strength>=9&&pb.strength>=9;
    if(bothHeavy)score-=6;
    if(marineGourmand)score-=12;
    if(loudPair)score-=6;
    score=Math.max(35,Math.min(95,Math.round(score)));
    const label=score>=88?'Excellent':score>=76?'Good':score>=62?'Experimental':'Risky';
    const type=shared.length>=2?'Boost':complements.length>=2?'Balance':score>=70?'Blend':'Twist';
    const season=deduceSeason(pa,pb),occasion=deduceOccasion(pa,pb),spray=ratio(pa,pb),wear=order(a,b,pa,pb);
    let why='';
    if(shared.length)why+='Shared notes: '+shared.join(', ')+'. ';
    if(complements.length)why+='They connect through '+complements.join(', ')+'. ';
    if(!shared.length&&!complements.length&&overlap.length)why+='The profiles overlap around '+overlap.join(', ')+'. ';
    if(!why)why='This is a contrast blend, so start light and test it on paper first. ';
    why+=(score>=76?'The pairing has a clear layering direction. ':'Treat it as a test blend and use a lighter hand. ');
    why+='Best fit: '+season+' · '+occasion+'.';
    score=Math.max(55,Math.min(92,score)); score=Math.max(35,Math.min(92,score));return {score:score,label:label,type:type,shared:shared,overlap:overlap,complements:complements,season:season,occasion:occasion,spray:spray,order:wear,why:why,pa:pa,pb:pb};
  }
  function selectedHtml(r,label){
    if(!r)return '<div class="sv314EmptySel">Choose '+esc(label.toLowerCase())+'.</div>';
    return '<div class="sv314Selected">'+bottle(r)+'<div><div class="sv314SelectedName">'+esc(r.name)+'</div><div class="sv314SelectedMeta">'+esc(r.brand+' · '+r.gender+' · Strength '+r.strength+'/10')+'</div></div></div>';
  }
  function resultsHtml(slot){
    const q=slot==='a'?state.qa:state.qb;
    const exclude=slot==='a'?(state.b&&state.b.name):(state.a&&state.a.name);
    const rows=search(q,exclude);
    if(norm(q).length<2)return '<div class="sv314EmptySel">Type 2 letters to search.</div>';
    if(!rows.length)return '<div class="sv314EmptySel">No match. Try a shorter search.</div>';
    return rows.map(function(r){
      return '<button class="sv314Option" type="button" data-sv314-pick="'+slot+'" data-index="'+r.i+'">'+bottle(r)+'<div><div class="sv314OptionName">'+esc(r.name)+'</div><div class="sv314OptionMeta">'+esc(r.brand+' · '+r.gender)+'</div></div></button>';
    }).join('');
  }
  function pickerSlot(slot,label,placeholder){
    const r=slot==='a'?state.a:state.b;
    const q=slot==='a'?state.qa:state.qb;
    return '<section class="sv314Slot"><div class="sv314SlotHead"><div class="sv314SlotLabel">'+esc(label)+'</div><div class="sv314SlotState">'+(r?'Selected':'Choose')+'</div></div>'+selectedHtml(r,label)+'<input class="sv314Search" data-sv314-search="'+slot+'" value="'+esc(q)+'" placeholder="'+esc(placeholder)+'" autocomplete="off" autocorrect="off" spellcheck="false"><div class="sv314Results" data-sv314-results="'+slot+'">'+resultsHtml(slot)+'</div></section>';
  }
  function pairBar(){
    if(!state.a&&!state.b)return '';
    return '<div class="sv314PairBar"><div class="sv314PairMini"><div class="sv314PairMiniName">'+esc(state.a?state.a.name:'First scent')+'</div><div class="sv314PairMiniMeta">'+esc(state.a?state.a.brand:'Choose a fragrance')+'</div></div><div class="sv314Plus">+</div><div class="sv314PairMini"><div class="sv314PairMiniName">'+esc(state.b?state.b.name:'Second scent')+'</div><div class="sv314PairMiniMeta">'+esc(state.b?state.b.brand:'Choose a fragrance')+'</div></div></div>';
  }
  function resultHtml(){
    if(!state.a||!state.b)return '<div class="sv314ResultEmpty">Choose two fragrances. The score, layering direction, spray ratio and recipe appear here instantly.</div>';
    if(norm(state.a.name)===norm(state.b.name))return '<div class="sv314ResultEmpty">Choose two different fragrances.</div>';
    const d=scorePair(state.a,state.b);
    const shared=d.shared.length?d.shared.join(', '):'No clear shared notes';
    return '<div class="sv314VerdictTop"><div><div class="sv314Verdict">'+esc(d.label)+'</div><div class="sv314PairName">'+esc(state.a.name)+' + '+esc(state.b.name)+'</div></div><div class="sv314Score">'+esc(d.score)+'</div></div>'+
      '<div class="sv314Pills"><span class="sv314Pill">'+esc(d.type)+'</span><span class="sv314Pill">'+esc(d.spray)+'</span><span class="sv314Pill">'+esc(d.season)+'</span><span class="sv314Pill">'+esc(d.occasion)+'</span></div>'+
      '<div class="sv314Grid"><div class="sv314Box"><div class="sv314BoxLabel">Which one first</div><div class="sv314BoxValue">'+esc(d.order.text)+'</div></div><div class="sv314Box"><div class="sv314BoxLabel">Bridge notes</div><div class="sv314BoxValue">'+esc(shared)+'</div></div></div>'+
      '<div class="sv314Why"><strong>Why it works:</strong> '+esc(d.why)+'</div>'+
      '<div class="sv314Contrib"><div class="sv314ContribRow"><div class="sv314ContribKey">First scent</div><div class="sv314ContribText">'+esc(contributions(state.a,d.pa))+'</div></div><div class="sv314ContribRow"><div class="sv314ContribKey">Second scent</div><div class="sv314ContribText">'+esc(contributions(state.b,d.pb))+'</div></div></div>'+
      '<div class="sv314Actions"><button class="sv314Action primary" type="button" data-sv312-recipe="1" data-a="'+attr(state.a.name)+'" data-b="'+attr(state.b.name)+'" data-score="'+esc(d.score)+'">Recipe</button><button class="sv314Action" type="button" data-sv314-save="1" data-score="'+esc(d.score)+'">Save</button><button class="sv314Action" type="button" data-sv314-share="1" data-score="'+esc(d.score)+'">Share</button><button class="sv314Action" type="button" data-sv314-swap="1">Swap scents</button></div><div class="sv314Toast" data-sv314-toast></div>';
  }
  function render(){
    const blend=$('#blend');
    if(!blend)return;
    blend.innerHTML='<div class="topbar"><div class="screenTitle">Blend Preview</div><button class="btn btn2 back" onclick="sv314Back()">Back</button></div>'+
      '<div class="sv314Shell"><section class="sv314Card sv314Hero"><div class="sv314Top"><div><div class="sv314Kicker">Scent Viking</div><div class="sv314Title">Preview a blend.</div></div><div class="sv314Badge">Brain</div></div><div class="sv314Text">Pick two fragrances. Get a score, ratio, layering order and clear verdict before you spray.</div>'+pairBar()+'<div class="sv314Build">'+BUILD+'</div></section>'+
      '<section class="sv314Card"><div class="sv314Kicker">Choose fragrances</div><div class="sv314PickerGrid">'+pickerSlot('a','First scent','Search first fragrance or brand')+pickerSlot('b','Second scent','Search second fragrance or brand')+'</div><div class="sv314Actions"><button class="sv314Action" type="button" data-sv314-clear="1">Clear blend</button><button class="sv314Action primary'+(state.a&&state.b?'':' disabled')+'" type="button" data-sv314-jump="1">View verdict</button></div></section>'+
      '<section class="sv314Card" data-sv314-result-card><div class="sv314Kicker">Blend verdict</div>'+resultHtml()+'</section></div>';
  }
  function activate(){ $$('.screen').forEach(function(el){el.classList.remove('active');}); const blend=$('#blend'); if(blend)blend.classList.add('active'); try{window.scrollTo(0,0);}catch(e){} }
  function open(){activate();render();}
  function updateResults(slot){
    const box=$('[data-sv314-results="'+slot+'"]');
    if(box)box.innerHTML=resultsHtml(slot);
  }
  function updateAfterPick(){
    render();
    const result=$('[data-sv314-result-card]');
    if(result){try{result.scrollIntoView({behavior:'smooth',block:'start'});}catch(e){}}
  }
  function toast(msg){
    const box=$('[data-sv314-toast]');
    if(!box)return;
    box.textContent=msg;
    box.style.display='block';
    clearTimeout(box.__sv314Timer);
    box.__sv314Timer=setTimeout(function(){box.style.display='none';},1800);
  }
  function clear(){state.a=null;state.b=null;state.aIndex=-1;state.bIndex=-1;state.qa='';state.qb='';render();}
  function saveCurrent(score){if(!state.a||!state.b)return;try{if(typeof saveCombo==='function')saveCombo(state.a.name,state.b.name,Number(score)||0);toast('Blend saved.');}catch(e){toast('Could not save blend.');}}
  function shareCurrent(score){
    if(!state.a||!state.b)return;
    try{
      if(typeof shareCombo==='function'){shareCombo(state.a.name,state.b.name,Number(score)||0);toast('Share opened.');return;}
    }catch(e){}
    const text='Scent Viking blend: '+state.a.name+' + '+state.b.name+' · Score '+(Number(score)||'');
    try{navigator.clipboard&&navigator.clipboard.writeText(text).then(function(){toast('Blend text copied.');}).catch(function(){toast('Share unavailable.');});}catch(e){toast('Share unavailable.');}
  }
  function syncBuild(){
    try{$$('.homeBuild').forEach(function(el){el.textContent=BUILD;});}catch(e){}
    try{$$('#about .small').forEach(function(el){if((el.textContent||'').trim().indexOf('Build:')===0)el.innerHTML='<strong>Build:</strong> '+BUILD;});}catch(e){}
  }
  document.addEventListener('input',function(e){
    const input=e.target&&e.target.closest?e.target.closest('[data-sv314-search]'):null;
    if(!input)return;
    e.stopImmediatePropagation();
    const slot=input.getAttribute('data-sv314-search');
    if(slot==='a'){state.qa=input.value||'';clearTimeout(qaTimer);qaTimer=setTimeout(function(){updateResults('a');},300);}
    else{state.qb=input.value||'';clearTimeout(qbTimer);qbTimer=setTimeout(function(){updateResults('b');},300);}
  },true);
  document.addEventListener('click',function(e){
    const pick=e.target&&e.target.closest?e.target.closest('[data-sv314-pick]'):null;
    if(pick){e.preventDefault();e.stopImmediatePropagation();const slot=pick.getAttribute('data-sv314-pick'),idx=Number(pick.getAttribute('data-index'));const rec=recAt(idx);if(slot==='a'){state.a=rec;state.aIndex=idx;state.qa='';}else{state.b=rec;state.bIndex=idx;state.qb='';}updateAfterPick();return;}
    const clearBtn=e.target&&e.target.closest?e.target.closest('[data-sv314-clear]'):null;
    if(clearBtn){e.preventDefault();e.stopImmediatePropagation();clear();return;}
    const swap=e.target&&e.target.closest?e.target.closest('[data-sv314-swap]'):null;
    if(swap){e.preventDefault();e.stopImmediatePropagation();const a=state.a,ai=state.aIndex;state.a=state.b;state.aIndex=state.bIndex;state.b=a;state.bIndex=ai;render();return;}
    const jump=e.target&&e.target.closest?e.target.closest('[data-sv314-jump]'):null;
    if(jump){e.preventDefault();e.stopImmediatePropagation();const result=$('[data-sv314-result-card]');if(result){try{result.scrollIntoView({behavior:'smooth',block:'start'});}catch(err){}}return;}
    const save=e.target&&e.target.closest?e.target.closest('[data-sv314-save]'):null;
    if(save){e.preventDefault();e.stopImmediatePropagation();saveCurrent(save.getAttribute('data-score'));return;}
    const share=e.target&&e.target.closest?e.target.closest('[data-sv314-share]'):null;
    if(share){e.preventDefault();e.stopImmediatePropagation();shareCurrent(share.getAttribute('data-score'));return;}
  },true);
  window.sv314Back=function(){try{if(previousShow)previousShow('home');}catch(e){}};
  window.sv314OpenBlend=open;
  window.show=function(id){if(id==='blend'){open();return;}return previousShow?previousShow.apply(this,arguments):undefined;};
  window.previewBlend=function(){open();};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',syncBuild);else syncBuild();
})();


/* source: sv318-blend-picker-button-fix-script */
(function(){
  const BUILD='Scent Viking Build 3.1.309 Collection Profile Scanner';
  function syncBuild(){
    try{document.querySelectorAll('.homeBuild').forEach(function(el){el.textContent=BUILD;});}catch(e){}
    try{document.querySelectorAll('#about .small').forEach(function(el){if((el.textContent||'').trim().indexOf('Build:')===0)el.innerHTML='<strong>Build:</strong> '+BUILD;});}catch(e){}
    try{document.querySelectorAll('#blend .sv316Build').forEach(function(el){el.textContent=BUILD;});}catch(e){}
  }
  function removeLegacy(){
    ['svLiveBlendOverlay','svBlendPickerOverlay','svIsoBlendOverlay'].forEach(function(id){
      const el=document.getElementById(id);
      if(el) el.remove();
    });
  }
  const oldShow=window.show;
  window.show=function(id){
    const out=oldShow?oldShow.apply(this,arguments):undefined;
    if(id==='blend'){
      removeLegacy();
      setTimeout(removeLegacy,0);
      setTimeout(syncBuild,40);
    }
    return out;
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){removeLegacy();syncBuild();});else{removeLegacy();syncBuild();}
})();


/* source: sv316-unified-picker-script */
(function(){
  'use strict';
  const BUILD='Scent Viking Build 3.1.309 Collection Profile Scanner';
  const previousShow=typeof window.show==='function'?window.show:null;
  const state={a:null,b:null,aIndex:-1,bIndex:-1,brandA:'',brandB:'',queryA:'',queryB:'',limitA:12,limitB:12};
  const cache={raw:null,recs:[],brands:null};
  let timerA=0,timerB=0;
  function $(sel,root){return (root||document).querySelector(sel)}
  function $$(sel,root){return Array.from((root||document).querySelectorAll(sel))}
  function str(v){return typeof v==='string'?v:(v==null?'':String(v))}
  function arr(v){return Array.isArray(v)?v:[]}
  function esc(v){return str(v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function attr(v){return esc(encodeURIComponent(str(v)));}
  function norm(v){return str(v).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').replace(/\s+/g,' ').trim();}
  function raw(){if(cache.raw)return cache.raw;try{if(typeof perfumes!=='undefined'&&Array.isArray(perfumes))cache.raw=perfumes;else if(Array.isArray(window.perfumes))cache.raw=window.perfumes;else cache.raw=[];}catch(e){cache.raw=[];}return cache.raw;}
  function recAt(i){
    if(cache.recs[i])return cache.recs[i];
    const p=raw()[i]||{};
    const r={i:i,name:str(p.name||p.title||p.shortName||'Unknown fragrance'),shortName:str(p.shortName||''),brand:str(p.brand||p.house||'Other')||'Other',gender:str(p.gender||p.category||'Unisex')||'Unisex',strength:Number(p.strength||p.intensity||7)||7,notes:arr(p.notes).map(str).filter(Boolean),accords:arr(p.accords||p.family).map(str).filter(Boolean),season:arr(p.seasons||p.season).map(str).filter(Boolean),occasion:arr(p.occasions||p.occasion).map(str).filter(Boolean)};
    cache.recs[i]=r;return r;
  }
  function initials(r){const chars=(str((r&&r.brand)||(r&&r.name)).match(/[A-Za-z0-9]/g)||['S','V']).slice(0,2).join('').toUpperCase();return chars||'SV';}
  function bottle(r){return '<div class="sv316Bottle">'+esc(initials(r))+'</div>';}
  function cleanName(r){const shortName=str(r&&r.shortName).trim();if(shortName)return shortName;const name=str(r&&r.name),brand=str(r&&r.brand);return norm(name).indexOf(norm(brand)+' ')===0?name.slice(brand.length).trim()||name:name;}
  function brands(){if(cache.brands)return cache.brands;const seen=Object.create(null),out=[];for(let i=0;i<raw().length;i++){const b=recAt(i).brand;if(!seen[norm(b)]){seen[norm(b)]=true;out.push(b);}}out.sort(function(a,b){return a.localeCompare(b,undefined,{sensitivity:'base'});});cache.brands=out;return out;}
  function brandOptions(selected){return '<option value="">Choose brand</option>'+brands().map(function(b){return '<option value="'+esc(b)+'"'+(norm(b)===norm(selected)?' selected':'')+'>'+esc(b)+'</option>';}).join('');}
  function decodeAttr(v){try{return decodeURIComponent(str(v||''));}catch(e){return str(v||'');}}
  function brandMenuButtons(filter,selected){
    const q=norm(filter||'');
    const rows=brands().filter(function(b){return !q || norm(b).indexOf(q)>=0;});
    if(!rows.length)return '<div class="sv319BrandMenuEmpty">No brands found.</div>';
    return rows.map(function(b){
      const active=norm(b)===norm(selected||'');
      return '<button class="sv319BrandMenuBtn'+(active?' active':'')+'" type="button" data-sv319-brand-pick="'+esc(encodeURIComponent(b))+'">'+esc(b)+'</button>';
    }).join('');
  }
  function slotState(slot,key){return slot==='a'?state[key+'A']:state[key+'B'];}
  function setSlotState(slot,key,value){if(slot==='a')state[key+'A']=value;else state[key+'B']=value;}
  function selectedFor(slot){return slot==='a'?state.a:state.b;}
  function selectedHtml(r,label){if(!r)return '<div class="sv316EmptySel">Choose '+esc(label.toLowerCase())+'.</div>';return '<div class="sv316Selected">'+bottle(r)+'<div><div class="sv316SelectedName">'+esc(cleanName(r))+'</div><div class="sv316SelectedMeta">'+esc(r.brand+' · '+r.gender+' · Strength '+r.strength+'/10')+'</div></div></div>';}
  function rowsFor(slot){
    const brand=slotState(slot,'brand');
    if(!brand)return [];
    const q=norm(slotState(slot,'query'));
    const words=q.split(/\s+/).filter(Boolean);
    const exclude=slot==='a'?(state.b&&state.b.name):(state.a&&state.a.name);
    const out=[];
    for(let i=0;i<raw().length;i++){
      const r=recAt(i);
      if(norm(r.brand)!==norm(brand))continue;
      if(exclude&&norm(r.name)===norm(exclude))continue;
      const text=norm([r.name,r.shortName].join(' '));
      let ok=true;
      for(let w=0;w<words.length;w++){if(text.indexOf(words[w])<0){ok=false;break;}}
      if(ok)out.push(r);
    }
    out.sort(function(a,b){return cleanName(a).localeCompare(cleanName(b),undefined,{sensitivity:'base'});});
    return out;
  }
  function resultsHtml(slot){
    const brand=slotState(slot,'brand');
    if(!brand)return '<div class="sv316EmptySel">Choose a brand to browse fragrances.</div>';
    const rows=rowsFor(slot);
    if(!rows.length)return '<div class="sv316EmptySel">No fragrances found inside '+esc(brand)+'.</div>';
    const limit=Math.max(12,Number(slotState(slot,'limit')||12)||12);
    const visible=rows.slice(0,limit);
    let html=visible.map(function(r){return '<button class="sv316Option" type="button" data-sv316-pick="'+slot+'" data-index="'+r.i+'">'+bottle(r)+'<div><div class="sv316OptionName">'+esc(cleanName(r))+'</div><div class="sv316OptionMeta">'+esc(r.brand+' · '+r.gender)+'</div></div></button>';}).join('');
    if(visible.length<rows.length)html+='<div class="sv316Footer"><div>Showing '+visible.length+' of '+rows.length+' fragrances.</div><button class="sv316MoreBtn" type="button" data-sv316-more="'+slot+'">Show 12 more</button></div>';
    return html;
  }
  function pickerSlot(slot,label){
    const r=selectedFor(slot),brand=slotState(slot,'brand'),query=slotState(slot,'query');
    return '<section class="sv316Slot"><div class="sv316SlotHead"><div class="sv316SlotLabel">'+esc(label)+'</div><div class="sv316SlotState">'+(r?'Selected':'Choose')+'</div></div>'+selectedHtml(r,label)+'<div class="sv316PathLabel">Browse by brand</div><div class="sv319BrandDropdown"><button class="sv319BrandToggle" type="button" data-sv319-brand-toggle="'+slot+'" aria-expanded="false"><span>'+esc(brand||'Choose brand')+'</span><span class="sv319BrandChevron">⌄</span></button><div class="sv319BrandMenu" data-sv319-brand-menu="'+slot+'" hidden><div class="sv319BrandMenuTitle">Choose brand</div><input class="sv319BrandMenuSearch" type="search" data-sv319-brand-filter="'+slot+'" placeholder="Search brands..." autocomplete="off" autocorrect="off" spellcheck="false"><div class="sv319BrandMenuList" data-sv319-brand-list="'+slot+'">'+brandMenuButtons('',brand)+'</div></div></div><input class="sv316BrandSearch" data-sv316-search="'+slot+'" value="'+esc(query)+'" placeholder="'+(brand?'Search within '+esc(brand):'Choose a brand first')+'" autocomplete="off" autocorrect="off" spellcheck="false" '+(brand?'':'disabled')+'><div class="sv316Results" data-sv316-results="'+slot+'">'+resultsHtml(slot)+'</div></section>';
  }
  function pairBar(){if(!state.a&&!state.b)return '';return '<div class="sv316PairBar"><div class="sv316PairMini"><div class="sv316PairMiniName">'+esc(state.a?cleanName(state.a):'First scent')+'</div><div class="sv316PairMiniMeta">'+esc(state.a?state.a.brand:'Choose a fragrance')+'</div></div><div class="sv316Plus">+</div><div class="sv316PairMini"><div class="sv316PairMiniName">'+esc(state.b?cleanName(state.b):'Second scent')+'</div><div class="sv316PairMiniMeta">'+esc(state.b?state.b.brand:'Choose a fragrance')+'</div></div></div>';}
  function detailed(){try{if(typeof window.svScorePairDetailed==='function')return window.svScorePairDetailed(state.a,state.b);if(typeof svScorePairDetailed==='function')return svScorePairDetailed(state.a,state.b);}catch(e){}return {score:62,label:'Good',type:'Blend',ratio:'Start 1:1.',why:'Test this pairing lightly on skin.',shared:[],season:'All-season',occasion:'Versatile'};}
  function orderText(){
    const sa=Number(state.a&&state.a.strength||7)||7,sb=Number(state.b&&state.b.strength||7)||7;
    if(sa>=sb+2)return 'Start with '+cleanName(state.b)+', then use '+cleanName(state.a)+' lightly.';
    if(sb>=sa+2)return 'Start with '+cleanName(state.a)+', then use '+cleanName(state.b)+' lightly.';
    return 'Start with either scent, then adjust after a skin test.';
  }
  function resultHtml(){
    if(!state.a||!state.b)return '<div class="sv316ResultEmpty">Choose two fragrances. The verdict, score, ratio and recipe appear here.</div>';
    if(norm(state.a.name)===norm(state.b.name))return '<div class="sv316ResultEmpty">Choose two different fragrances.</div>';
    const d=detailed(),shared=arr(d.shared).length?arr(d.shared).slice(0,5).join(', '):'No clear shared notes';
    let placement=d.placement||'';try{if(!placement&&typeof window.svSprayPlacement==='function')placement=window.svSprayPlacement(state.a,state.b,d.score,d.occasion);}catch(e){}
    return '<div class="sv316VerdictTop"><div><div class="sv316Verdict">'+esc(d.label||'Blend')+'</div><div class="sv316PairName">'+esc(cleanName(state.a))+' + '+esc(cleanName(state.b))+'</div></div><div class="sv316Score">'+esc(d.score||0)+'</div></div><div class="sv316Pills"><span class="sv316Pill">'+esc(d.type||'Layer')+'</span><span class="sv316Pill">'+esc(d.ratio||'Test lightly')+'</span><span class="sv316Pill">'+esc(d.season||'All-season')+'</span><span class="sv316Pill">'+esc(d.occasion||'Versatile')+'</span></div><div class="sv316Grid"><div class="sv316Box"><div class="sv316BoxLabel">Which one first</div><div class="sv316BoxValue">'+esc(orderText())+'</div></div><div class="sv316Box"><div class="sv316BoxLabel">Bridge notes</div><div class="sv316BoxValue">'+esc(shared)+'</div></div></div>'+(placement?'<div class="sv316Why"><strong>Where to spray:</strong> '+esc(placement)+'</div>':'')+'<div class="sv316Why"><strong>Why it works:</strong> '+esc(d.why||'Test this pairing lightly on skin.')+'</div><div class="sv316Actions"><button class="sv316Action primary" type="button" data-sv312-recipe="1" data-a="'+attr(state.a.name)+'" data-b="'+attr(state.b.name)+'" data-score="'+esc(d.score||0)+'">Recipe</button><button class="sv316Action" type="button" data-sv316-save="1" data-score="'+esc(d.score||0)+'">Save</button><button class="sv316Action" type="button" data-sv316-share="1" data-score="'+esc(d.score||0)+'">Share</button><button class="sv316Action" type="button" data-sv316-swap="1">Swap scents</button></div><div class="sv316Toast" data-sv316-toast></div>';
  }
  function render(){
    const blend=$('#blend');if(!blend)return;
    blend.innerHTML='<div class="topbar"><div class="screenTitle">Blend Preview</div><button class="btn btn2 back" onclick="sv316Back()">Back</button></div><div class="sv316Shell"><section class="sv316Card sv316Hero"><div class="sv316Top"><div><div class="sv316Kicker">Scent Viking</div><div class="sv316Title">Preview a blend.</div></div><div class="sv316Badge">Unified</div></div><div class="sv316Text">Choose a brand, tap a fragrance, and compare two scents with the same picker used across the app.</div>'+pairBar()+'<div class="sv316Build">'+BUILD+'</div></section><section class="sv316Card"><div class="sv316Kicker">Choose fragrances</div><div class="sv316PickerGrid">'+pickerSlot('a','First scent')+pickerSlot('b','Second scent')+'</div><div class="sv316Actions"><button class="sv316Action" type="button" data-sv316-clear="1">Clear blend</button><button class="sv316Action primary'+(state.a&&state.b?'':' disabled')+'" type="button" data-sv316-jump="1">View verdict</button></div></section><section class="sv316Card" data-sv316-result-card><div class="sv316Kicker">Blend verdict</div>'+resultHtml()+'</section></div>';
  }
  function activate(){$$('.screen').forEach(function(el){el.classList.remove('active');});const blend=$('#blend');if(blend)blend.classList.add('active');try{window.scrollTo(0,0);}catch(e){}}
  function open(){activate();render();syncBuild();}
  function updateRows(slot){const box=$('[data-sv316-results="'+slot+'"]');if(box)box.innerHTML=resultsHtml(slot);}
  function toast(msg){const box=$('[data-sv316-toast]');if(!box)return;box.textContent=msg;box.style.display='block';clearTimeout(box.__sv316Timer);box.__sv316Timer=setTimeout(function(){box.style.display='none';},1800);}
  function clearAll(){state.a=null;state.b=null;state.aIndex=-1;state.bIndex=-1;state.brandA='';state.brandB='';state.queryA='';state.queryB='';state.limitA=12;state.limitB=12;render();}
  function saveCurrent(score){if(!state.a||!state.b)return;try{if(typeof saveCombo==='function')saveCombo(state.a.name,state.b.name,Number(score)||0);toast('Blend saved.');}catch(e){toast('Could not save blend.');}}
  function shareCurrent(score){
    if(!state.a||!state.b)return;
    try{if(typeof shareCombo==='function'){shareCombo(state.a.name,state.b.name,Number(score)||0);toast('Share opened.');return;}}catch(e){}
    const text='Scent Viking blend: '+state.a.name+' + '+state.b.name+' · Score '+(Number(score)||0);
    try{navigator.clipboard&&navigator.clipboard.writeText(text).then(function(){toast('Blend text copied.');}).catch(function(){toast('Share unavailable.');});}catch(e){toast('Share unavailable.');}
  }
  function syncBuild(){
    try{$$('.homeBuild').forEach(function(el){el.textContent=BUILD;});}catch(e){}
    try{$$('#about .small').forEach(function(el){if((el.textContent||'').trim().indexOf('Build:')===0)el.innerHTML='<strong>Build:</strong> '+BUILD;});}catch(e){}
  }
  document.addEventListener('input',function(e){
    const filter=e.target&&e.target.closest?e.target.closest('[data-sv319-brand-filter]'):null;
    if(filter){
      e.stopImmediatePropagation();
      const slot=filter.getAttribute('data-sv319-brand-filter');
      const list=$('[data-sv319-brand-list="'+slot+'"]');
      if(list)list.innerHTML=brandMenuButtons(filter.value||'',slotState(slot,'brand'));
      return;
    }
    const input=e.target&&e.target.closest?e.target.closest('[data-sv316-search]'):null;
    if(!input)return;
    e.stopImmediatePropagation();
    const slot=input.getAttribute('data-sv316-search');
    setSlotState(slot,'query',input.value||'');setSlotState(slot,'limit',12);
    if(slot==='a'){clearTimeout(timerA);timerA=setTimeout(function(){updateRows('a');},55);}else{clearTimeout(timerB);timerB=setTimeout(function(){updateRows('b');},55);}
  },true);
  document.addEventListener('change',function(e){
    const select=e.target&&e.target.closest?e.target.closest('[data-sv316-brand]'):null;
    if(!select)return;
    e.stopImmediatePropagation();
    const slot=select.getAttribute('data-sv316-brand');
    setSlotState(slot,'brand',select.value||'');setSlotState(slot,'query','');setSlotState(slot,'limit',12);
    render();
  },true);
  document.addEventListener('click',function(e){
    const toggle=e.target&&e.target.closest?e.target.closest('[data-sv319-brand-toggle]'):null;
    if(toggle){
      e.preventDefault();e.stopImmediatePropagation();
      const slot=toggle.getAttribute('data-sv319-brand-toggle');
      const menu=$('[data-sv319-brand-menu="'+slot+'"]');
      $$('[data-sv319-brand-menu]').forEach(function(m){if(m!==menu)m.hidden=true;});
      $$('[data-sv319-brand-toggle]').forEach(function(btn){if(btn!==toggle){btn.classList.remove('active');btn.setAttribute('aria-expanded','false');}});
      if(menu){menu.hidden=!menu.hidden;toggle.classList.toggle('active',!menu.hidden);toggle.setAttribute('aria-expanded',menu.hidden?'false':'true');if(!menu.hidden){const filter=$('[data-sv319-brand-filter="'+slot+'"]');if(filter){filter.value='';const list=$('[data-sv319-brand-list="'+slot+'"]');if(list)list.innerHTML=brandMenuButtons('',slotState(slot,'brand'));}}}
      return;
    }
    const brandPick=e.target&&e.target.closest?e.target.closest('[data-sv319-brand-pick]'):null;
    if(brandPick){
      e.preventDefault();e.stopImmediatePropagation();
      const menu=brandPick.closest('[data-sv319-brand-menu]');
      const slot=menu?menu.getAttribute('data-sv319-brand-menu'):'';
      const brand=decodeAttr(brandPick.getAttribute('data-sv319-brand-pick')||'');
      setSlotState(slot,'brand',brand);setSlotState(slot,'query','');setSlotState(slot,'limit',12);
      render();
      return;
    }
    const more=e.target&&e.target.closest?e.target.closest('[data-sv316-more]'):null;
    if(more){const slot=more.getAttribute('data-sv316-more');if(slot!=='a'&&slot!=='b')return;e.preventDefault();e.stopImmediatePropagation();setSlotState(slot,'limit',Math.max(12,Number(slotState(slot,'limit')||12)+12));updateRows(slot);return;}
    const pick=e.target&&e.target.closest?e.target.closest('[data-sv316-pick]'):null;
    if(pick){e.preventDefault();e.stopImmediatePropagation();const slot=pick.getAttribute('data-sv316-pick'),idx=Number(pick.getAttribute('data-index'));const rec=recAt(idx);if(slot==='a'){state.a=rec;state.aIndex=idx;state.queryA='';}else{state.b=rec;state.bIndex=idx;state.queryB='';}render();if(state.a&&state.b){const result=$('[data-sv316-result-card]');if(result){try{result.scrollIntoView({behavior:'smooth',block:'start'});}catch(err){}}}return;}
    const clear=e.target&&e.target.closest?e.target.closest('[data-sv316-clear]'):null;
    if(clear){e.preventDefault();e.stopImmediatePropagation();clearAll();return;}
    const swap=e.target&&e.target.closest?e.target.closest('[data-sv316-swap]'):null;
    if(swap){e.preventDefault();e.stopImmediatePropagation();const a=state.a,ai=state.aIndex;state.a=state.b;state.aIndex=state.bIndex;state.b=a;state.bIndex=ai;render();return;}
    const jump=e.target&&e.target.closest?e.target.closest('[data-sv316-jump]'):null;
    if(jump){e.preventDefault();e.stopImmediatePropagation();const result=$('[data-sv316-result-card]');if(result){try{result.scrollIntoView({behavior:'smooth',block:'start'});}catch(err){}}return;}
    const save=e.target&&e.target.closest?e.target.closest('[data-sv316-save]'):null;
    if(save){e.preventDefault();e.stopImmediatePropagation();saveCurrent(save.getAttribute('data-score'));return;}
    const share=e.target&&e.target.closest?e.target.closest('[data-sv316-share]'):null;
    if(share){e.preventDefault();e.stopImmediatePropagation();shareCurrent(share.getAttribute('data-score'));return;}
  },true);
  window.sv316Back=function(){try{if(previousShow)previousShow('home');}catch(e){}};
  window.sv316OpenBlend=open;
  window.sv314OpenBlend=open;
  window.previewBlend=open;
  window.show=function(id){if(id==='blend'){open();return;}return previousShow?previousShow.apply(this,arguments):undefined;};
  function start(){syncBuild();setTimeout(syncBuild,350);setTimeout(syncBuild,1200);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();

