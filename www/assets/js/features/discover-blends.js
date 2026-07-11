
/* source: sv321-discover-blends-script */
(function(){
  const BUILD='Scent Viking Build 3.1.309 Collection Profile Scanner';
  const pairCache=Object.create(null);
  const MOODS={
    fresh:{label:'Fresh',keys:['citrus','bergamot','lemon','lime','grapefruit','aquatic','marine','mint','neroli','green','ozonic']},
    sweet:{label:'Sweet',keys:['vanilla','caramel','tonka','praline','honey','sugar','dates','cacao','amber']},
    dark:{label:'Dark',keys:['oud','leather','tobacco','incense','smoke','patchouli','resin','labdanum','birch']},
    date:{label:'Date night',keys:['vanilla','amber','rose','tobacco','tonka','cinnamon','cardamom','saffron','rum']},
    summer:{label:'Summer',keys:['citrus','aquatic','marine','mint','neroli','bergamot','lemon','orange','green','coconut']},
    cold:{label:'Cold weather',keys:['amber','vanilla','tobacco','cinnamon','spice','incense','oud','resin','leather','coffee']}
  };
  let styleIntent='all', currentMode='today', currentMood='';
  function $(s,r){return (r||document).querySelector(s)}
  function $$(s,r){return Array.from((r||document).querySelectorAll(s))}
  function txt(v){return String(v==null?'':v)}
  function esc(v){return txt(v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;')}
  function attr(v){return encodeURIComponent(txt(v))}
  function norm(v){return txt(v).toLowerCase().trim()}
  function arr(v){return Array.isArray(v)?v:[]}
  function basePerfumes(){try{return Array.isArray(perfumes)?perfumes:[]}catch(e){return []}}
  function ownPerfumes(){try{return typeof collectionPerfumes==='function'?collectionPerfumes():[]}catch(e){return []}}
  function notesText(p){return arr(p&&p.notes).map(norm).join(' ')}
  function hay(p){return norm([p&&p.name,p&&p.brand,notesText(p)].join(' '))}
  function moodMatches(p,mood){const m=MOODS[mood];if(!m)return true;const h=hay(p);return m.keys.some(function(k){return h.indexOf(k)>=0;});}
  function styleInfoFor(a,b){try{if(typeof window.svStyleDirection==='function')return window.svStyleDirection(a,b);}catch(e){}return {style:'unisex',label:'Unisex'};}
  function styleMatches(info,target){try{if(typeof window.svStyleMatches==='function')return window.svStyleMatches(info,target);}catch(e){}target=norm(target||'all');return !target||target==='all'||!info||!info.style||info.style===target||info.style==='unisex';}
  function styleBonus(info,target){target=norm(target||'all');if(!target||target==='all')return 0;if(info&&info.style===target)return 7;if(info&&info.style==='unisex')return 3;return 0;}
  function details(a,b){
    try{if(typeof window.svScorePairDetailed==='function')return window.svScorePairDetailed(a,b);}catch(e){}
    try{if(typeof svScorePairDetailed==='function')return svScorePairDetailed(a,b);}catch(e){}
    return {score:62,label:'Good',type:'Blend',ratio:'Start 1:1.',why:'Test this pairing lightly on skin.',season:'All-season',occasion:'Versatile',shared:[]};
  }
  function dateSeed(){const d=new Date();return (d.getFullYear()*10000)+((d.getMonth()+1)*100)+d.getDate();}
  function uniqueSample(rows,max,seed){
    const list=rows.slice();
    if(list.length<=max)return list;
    const out=[];const used=new Set();let x=Math.max(1,Number(seed)||1);
    while(out.length<max&&used.size<list.length){x=(x*1664525+1013904223)>>>0;const i=x%list.length;if(used.has(i))continue;used.add(i);out.push(list[i]);}
    return out;
  }
  function pickPair(source,mood,kind,style){
    const pool=source==='collection'?ownPerfumes():basePerfumes();
    if(!pool||pool.length<2)return null;
    const target=style||styleIntent||'all';
    let firstPool=mood?pool.filter(function(p){return moodMatches(p,mood);}):pool.slice();
    if(firstPool.length<1)firstPool=pool.slice();
    const seed=kind==='today'?dateSeed():(Date.now()%2147483647);
    const cacheKey=source+'|'+(mood||'')+'|'+kind+'|'+(target||'all')+'|'+pool.length+'|'+(kind==='today'?dateSeed():Math.floor(Date.now()/15000));
    if(pairCache[cacheKey])return pairCache[cacheKey];
    const a=firstPool[seed%firstPool.length];
    const others=pool.filter(function(p){return p&&a&&norm(p.name)!==norm(a.name);});
    const sample=uniqueSample(others,source==='collection'?Math.min(36,others.length):24,seed+17);
    let best=null;
    sample.forEach(function(b){
      const info=details(a,b);const styleInfo=styleInfoFor(a,b);info.style=styleInfo;
      const baseScore=Number(info&&info.score)||0;const bonus=(mood&&moodMatches(b,mood)?4:0)+styleBonus(styleInfo,target);const rank=Math.max(55,Math.min(100,baseScore+bonus));
      if(!best||rank>best.rank)best={a:a,b:b,info:info,style:styleInfo,styleMatch:styleMatches(styleInfo,target),rank:rank};
    });
    if(!best&&others[0]){const info=details(a,others[0]);const styleInfo=styleInfoFor(a,others[0]);info.style=styleInfo;best={a:a,b:others[0],info:info,style:styleInfo,styleMatch:styleMatches(styleInfo,target),rank:0};}
    pairCache[cacheKey]=best;
    return best;
  }
  function modeLabel(mode,mood){
    if(mood&&MOODS[mood])return MOODS[mood].label+' blend';
    if(mode==='collection')return 'From My Collection';
    if(mode==='surprise')return 'Surprise Blend';
    return "Today's Blend";
  }
  function toast(message){const el=$('[data-sv321-toast]');if(!el)return;el.textContent=message;el.style.display='block';clearTimeout(el.__sv321Timer);el.__sv321Timer=setTimeout(function(){el.style.display='none';},1800);}
  function showBusy(label){const result=$('[data-sv321-result]');if(result)result.innerHTML='<div class="sv321Empty"><strong>'+esc(label||'Finding a blend...')+'</strong><br>Ranking good matches now.</div>'; }
  function scrollResult(){const card=$('[data-sv321-result-card]');if(card){try{card.scrollIntoView({behavior:'smooth',block:'start'});}catch(e){}}}
  function setButtonBusy(mode,mood,style){setActive('[data-sv321-mode]',mode||'');setActive('[data-sv321-mood]',mood||'');setActive('[data-sv321-style]',style||'all');}
  function resultHtml(pair,label,empty){
    if(empty)return '<div class="sv321Empty">'+esc(empty)+'</div>';
    if(!pair||!pair.a||!pair.b)return '<div class="sv321Empty">Choose a discovery path to generate a blend.</div>';
    const d=pair.info||details(pair.a,pair.b);
    const style=pair.style||d.style||styleInfoFor(pair.a,pair.b);
    const shared=arr(d.shared).slice(0,4).join(', ')||'Complementary notes';
    let placement=d.placement||'';try{if(!placement&&typeof window.svSprayPlacement==='function')placement=window.svSprayPlacement(pair.a,pair.b,d.score,d.occasion);}catch(e){}
    return '<div class="sv321ResultTop"><div><div class="sv321Verdict">'+esc(label)+'</div><div class="sv321Pair">'+esc(pair.a.name)+' + '+esc(pair.b.name)+'</div></div><div class="sv321Score">'+esc(d.score||0)+'</div></div>'+
      '<div class="sv321Pills"><span class="sv321Pill">'+esc(d.label||'Good')+'</span><span class="sv321Pill">'+esc(d.type||'Blend')+'</span><span class="sv321Pill">'+esc(style.label||'Unisex')+'</span><span class="sv321Pill">'+esc(d.season||'All-season')+'</span><span class="sv321Pill">'+esc(d.occasion||'Versatile')+'</span></div>'+
      '<div class="sv321Grid"><div class="sv321Box"><div class="sv321BoxLabel">Spray ratio</div><div class="sv321BoxValue">'+esc(d.ratio||'Start 1:1.')+'</div></div><div class="sv321Box"><div class="sv321BoxLabel">Bridge notes</div><div class="sv321BoxValue">'+esc(shared)+'</div></div></div>'+
      (placement?'<div class="sv321Why"><strong>Where to spray:</strong> '+esc(placement)+'</div>':'')+
      '<div class="sv321Why"><strong>Why it works:</strong> '+esc(d.why||'Test this pairing lightly on skin.')+'</div>'+
      '<div class="sv321Actions"><button class="sv321Action primary" type="button" data-sv312-recipe="1" data-a="'+attr(pair.a.name)+'" data-b="'+attr(pair.b.name)+'" data-score="'+esc(d.score||0)+'">Recipe</button><button class="sv321Action" type="button" data-sv321-save="1" data-a="'+attr(pair.a.name)+'" data-b="'+attr(pair.b.name)+'" data-score="'+esc(d.score||0)+'">Save</button><button class="sv321Action" type="button" data-sv321-share="1" data-a="'+attr(pair.a.name)+'" data-b="'+attr(pair.b.name)+'" data-score="'+esc(d.score||0)+'">Share</button></div><div class="sv321Toast" data-sv321-toast></div>';
  }
  function dedupeShareButtons(root){
    try{
      const host=root||document;
      $$('.sv321Actions',host).forEach(function(actions){
        const shares=$$('[data-sv321-share]',actions);
        shares.slice(1).forEach(function(btn){try{btn.remove();}catch(e){}});
      });
    }catch(e){}
  }
  function shell(){
    const d=$('#discover');if(!d)return;
    d.innerHTML='<div class="topbar"><div class="screenTitle">Discover Blends</div><button class="btn btn2 back" onclick="show(\'home\')">Back</button></div><div class="sv321Shell"><section class="sv321Card sv321Hero"><div class="sv321Top"><div><div class="sv321Kicker">Scent Viking</div><div class="sv321Title">Discover blends.</div></div><div class="sv321Badge">Ideas</div></div><div class="sv321Text">Today\'s pick, surprise pairings and smart ideas from your own collection in one place.</div><div class="sv321Build">'+esc(BUILD)+'</div></section><section class="sv321Card"><div class="sv321Kicker">Choose a path</div><div class="sv321ModeGrid"><button class="sv321Mode primary" type="button" data-sv321-mode="today" onclick="sv321RenderDiscover(\'today\',\'\')">Today\'s Blend</button><button class="sv321Mode" type="button" data-sv321-mode="surprise" onclick="sv321RenderDiscover(\'surprise\',\'\')">Surprise Me</button><button class="sv321Mode" type="button" data-sv321-mode="collection" onclick="sv321RenderDiscover(\'collection\',\'\')">My Collection</button></div><div class="sv321Kicker" style="margin-top:15px;">Mood</div><div class="sv321MoodWrap">'+Object.keys(MOODS).map(function(k){return '<button class="sv321Mood" type="button" data-sv321-mood="'+esc(k)+'" onclick="sv321RenderDiscover(\'surprise\',\''+esc(k)+'\')">'+esc(MOODS[k].label)+'</button>';}).join('')+'</div><div class="sv321Kicker" style="margin-top:15px;">Style direction</div><div class="sv321MoodWrap"><button class="sv321Mood active" type="button" data-sv321-style="all">All</button><button class="sv321Mood" type="button" data-sv321-style="feminine">Feminine</button><button class="sv321Mood" type="button" data-sv321-style="masculine">Masculine</button><button class="sv321Mood" type="button" data-sv321-style="unisex">Unisex</button></div></section><section class="sv321Card" data-sv321-result-card><div class="sv321Kicker">Blend idea</div><div data-sv321-result>'+resultHtml(null,'','Choose one option above to generate a blend.')+'</div></section></div>';
  }
  function setActive(selector,value){$$(selector).forEach(function(btn){const key=selector.indexOf('mood')>=0?'data-sv321-mood':(selector.indexOf('style')>=0?'data-sv321-style':'data-sv321-mode');btn.classList.toggle('active',btn.getAttribute(key)===value);});}
  function render(mode,mood,style){
    const result=$('[data-sv321-result]');if(!result)return;
    mode=mode||currentMode||'today';mood=(mood==null?currentMood:mood)||'';style=style||styleIntent||'all';
    currentMode=mode;currentMood=mood;styleIntent=style;
    const source=mode==='collection'?'collection':'all';
    if(mode==='collection'&&ownPerfumes().length<2){result.innerHTML=resultHtml(null,'','Add at least 2 fragrances to My Collection to discover blends from your own shelf.');setButtonBusy(mode,mood,style);return;}
    const pair=pickPair(source,mood,mode==='today'?'today':'random',style);
    result.innerHTML=pair?resultHtml(pair,modeLabel(mode,mood),''):resultHtml(null,'','No blend matched this search yet. Try a different mood, note filter, or add more scents to My Collection.');
    dedupeShareButtons(result);
    setButtonBusy(mode,mood,style);
  }
  function replaceHomeTools(){
    const existingHost=document.querySelector('.homePrimaryGrid');
    if(!existingHost)return;
    if(existingHost.querySelector('[data-sv321-home-discover]'))return;
    const card=document.createElement('button');
    card.className='homeActionCard homeCompactCard';
    card.type='button';
    card.setAttribute('data-sv321-home-discover','1');
    card.setAttribute('onclick','sv321OpenDiscover(\'today\')');
    card.innerHTML='<div class="homeIcon"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5 5-2z"/></svg></div><div><div class="homeActionTitle">Daily Combo</div><div class="homeActionText">Today\'s pick, surprises and collection ideas.</div></div>';
    existingHost.insertBefore(card,existingHost.firstChild);
  }
  function syncBuild(){try{$$('.homeBuild').forEach(function(el){el.textContent=BUILD;});}catch(e){} }
  window.sv321RenderDiscover=function(mode,mood,style){
    mode=mode||currentMode||'today';mood=(mood==null?currentMood:mood)||'';style=style||styleIntent||'all';
    try{
      setButtonBusy(mode,mood,style);
      showBusy(mode==='collection'?'Checking your collection...':(mood?'Finding a '+(MOODS[mood]&&MOODS[mood].label?MOODS[mood].label.toLowerCase():'')+' blend...':'Finding a blend...'));
      scrollResult();
      clearTimeout(window.__sv321RenderTimer);
      window.__sv321RenderTimer=setTimeout(function(){
        try{render(mode,mood,style);scrollResult();}
        catch(err){
          try{console.error('Discover Blends render failed',err);}catch(e){}
          const result=$('[data-sv321-result]');
          if(result)result.innerHTML='<div class="sv321Empty">Discover Blends could not load. Tap again or go back and retry.</div>';
        }
      },24);
    }
    catch(err){
      try{console.error('Discover Blends render failed',err);}catch(e){}
      const result=$('[data-sv321-result]');
      if(result)result.innerHTML='<div class="sv321Empty">Discover Blends could not load. Tap again or go back and retry.</div>';
    }
  };
  window.sv321OpenDiscover=function(mode){try{if(typeof show==='function')show('discover');}catch(e){}shell();window.sv321RenderDiscover(mode||'today','',styleIntent||'all');};
  window.dailyCombo=function(){window.sv321OpenDiscover('today');};
  window.randomCombo=function(){window.sv321OpenDiscover('surprise');};
  document.addEventListener('click',function(e){
    const mode=e.target&&e.target.closest?e.target.closest('[data-sv321-mode]'):null;
    const mood=e.target&&e.target.closest?e.target.closest('[data-sv321-mood]'):null;
    const style=e.target&&e.target.closest?e.target.closest('[data-sv321-style]'):null;
    const save=e.target&&e.target.closest?e.target.closest('[data-sv321-save]'):null;
    const share=e.target&&e.target.closest?e.target.closest('[data-sv321-share]'):null;
    if(mode){e.preventDefault();e.stopImmediatePropagation();window.sv321RenderDiscover(mode.getAttribute('data-sv321-mode')||'today','');return;}
    if(mood){e.preventDefault();e.stopImmediatePropagation();window.sv321RenderDiscover('surprise',mood.getAttribute('data-sv321-mood')||'',styleIntent||'all');return;}
    if(style){e.preventDefault();e.stopImmediatePropagation();window.sv321RenderDiscover(currentMode||'today',currentMood||'',style.getAttribute('data-sv321-style')||'all');return;}
    if(save){e.preventDefault();const a=decodeURIComponent(save.getAttribute('data-a')||''),b=decodeURIComponent(save.getAttribute('data-b')||''),score=Number(save.getAttribute('data-score')||0);try{if(typeof saveCombo==='function')saveCombo(a,b,score);toast('Saved to Layering Vault.');}catch(err){toast('Could not save this blend.');}return;}
    if(share){e.preventDefault();const a=decodeURIComponent(share.getAttribute('data-a')||''),b=decodeURIComponent(share.getAttribute('data-b')||''),score=Number(share.getAttribute('data-score')||0);try{if(typeof shareCombo==='function')shareCombo(a,b,score);else toast('Share is not available here.');}catch(err){toast('Could not open share card.');}return;}
  },true);
  function init(){replaceHomeTools();syncBuild();}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();


/* source: (function(){ */
(function(){
  if(window.__svDiscoverButtonFocusFixLoaded) return;
  window.__svDiscoverButtonFocusFixLoaded = true;

  document.addEventListener('click', function(e){
    const btn = e.target.closest('button');
    if(!btn) return;

    window.setTimeout(function(){
      if(document.activeElement === btn){
        btn.blur();
      }
      btn.classList.remove('active', 'selected', 'is-active', 'sv-btn-busy');
      btn.removeAttribute('aria-busy');
    }, 80);
  }, true);

  const style = document.createElement('style');
  style.id = 'svDiscoverButtonFocusFixStyle';
  style.textContent = `
    button:focus,
    button:focus-visible {
      outline: none !important;
      box-shadow: none !important;
    }
    button.sv-btn-busy::after {
      content: none !important;
      display: none !important;
    }
  `;
  document.head.appendChild(style);

  window.addEventListener('load', function(){
    const home = document.querySelector('.home-screen, #homeScreen, .home-content');
    if(home && !document.getElementById('svOnboardingHint')){
      const box = document.createElement('div');
      box.id = 'svOnboardingHint';
      box.style.cssText = 'margin:12px 0;padding:14px;border-radius:16px;background:rgba(20,20,20,0.95);border:1px solid rgba(212,175,55,0.35);color:#d4af37;font-size:13px;line-height:1.5;';
      box.innerHTML = '<strong>Scent Viking Tips</strong><br>- Pick two scents in Blend Preview<br>- Use Find Layers from My Collection<br>- Save and share recipe cards';
      home.prepend(box);
    }
  });
})();


