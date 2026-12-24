/* TECH KADAK — Kadak Store app logic. Sab features asal mein kaam karte hain, koi fake count nahi. */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const apps=window.TK_APPS||[], news=window.TK_NEWS||[];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const store={
  get(k,d){try{const v=localStorage.getItem('tk-'+k);return v?JSON.parse(v):d}catch(e){return d}},
  set(k,v){try{localStorage.setItem('tk-'+k,JSON.stringify(v))}catch(e){}}
};
let favs=new Set(store.get('favs',[]));
let recent=store.get('recent',[]);
let activeCat='All Apps', query='', sortMode='trending', shown=12;
let filters={trending:false,new:false,favs:false};
const latestDate=apps.reduce((m,a)=>a.date>m?a.date:m,'');

/* asli app icon (Rohit rule 2026-12-21): data.js ke "icon" field wala REAL icon hi lagega —
   official GitHub repo / F-Droid / Google Play / official site se verify kiya hua.
   GitHub owner ki profile photo ya guess icon kabhi nahi (wahi purani gadbad thi:
   app ki jagah developer ki anime DP dikh rahi thi). Icon na ho to F-Droid icon,
   woh bhi na mile to emoji fallback — tile khaali nahi dikhta. */
const FDROID_PKG={gkd:'li.songe.gkd','lavender-photos':'com.kaii.photos','next-player':'dev.anilbeesetti.nextplayer',
  mihon:'app.mihon','droid-ify':'com.looker.droidify',obtainium:'dev.imranr.obtainium',
  'breezy-weather':'org.breezyweather',auxio:'org.oxycblt.auxio',heliboard:'helium314.keyboard',
  photok:'dev.leonlatsch.photok',kvaesitso:'de.mm20.launcher2.release',fairemail:'eu.faircode.email',
  keepassdx:'com.kunzisoft.keepass.libre',seal:'com.junkfood.seal',localsend:'org.localsend.localsend_app',
  shizuku:'moe.shizuku.privileged.api',melonds:'me.magnum.melonds',ironfox:'org.ironfoxoss.ironfox',
  newpipe:'org.schabi.newpipe','organic-maps':'app.organicmaps',joplin:'net.cozic.joplin',ppsspp:'org.ppsspp.ppsspp'};
function iconURLs(a){
  if(a.slug==='kadakstore'&&window.TK_LOGO)return[window.TK_LOGO];
  const urls=[];
  if(a.icon)urls.push(a.icon);
  let pkg=FDROID_PKG[a.slug];
  const fm=(a.link||'').match(/f-droid\.org\/packages\/([^/]+)/); if(fm)pkg=fm[1];
  if(pkg)urls.push('https://f-droid.org/repo/'+pkg+'/en-US/icon.png');
  return urls;
}
window.tkIconErr=function(img){
  const fb=img.dataset.fb;
  if(fb){img.removeAttribute('data-fb');img.src=fb;return;}
  const tile=img.parentElement; tile.classList.add('noimg'); tile.textContent=img.dataset.emoji||'📱';
};
function iconHTML(a,cls){
  const u=iconURLs(a);
  if(!u.length)return `<span class="${cls} app-ic noimg">${a.emoji}</span>`;
  return `<span class="${cls} app-ic"><img src="${u[0]}" ${u[1]?`data-fb="${u[1]}"`:''} data-emoji="${a.emoji}" alt="${esc(a.name)} icon" loading="lazy" decoding="async" fetchpriority="low" onerror="tkIconErr(this)"></span>`;
}

/* logo + favicon (Rohit ka diya hua logo) */
if(window.TK_LOGO) $$('[data-logo]').forEach(img=>img.src=window.TK_LOGO);
if(window.TK_FAVICON){const l=document.createElement('link');l.rel='icon';l.href=window.TK_FAVICON;document.head.appendChild(l);}

/* theme */
document.body.classList.toggle('light',store.get('theme','dark')==='light');document.documentElement.dataset.theme=document.body.classList.contains('light')?'light':'dark';
const syncThemeBtn=()=>{$('#themeBtn').textContent=document.body.classList.contains('light')?'☀️':'🌙'};
syncThemeBtn();
$('#themeBtn').onclick=()=>{document.body.classList.toggle('light');
  store.set('theme',document.body.classList.contains('light')?'light':'dark');document.documentElement.dataset.theme=document.body.classList.contains('light')?'light':'dark';syncThemeBtn();
  toast(document.body.classList.contains('light')?'☀️ Light mode on':'🌙 Dark mode on');};

/* toast */
let toastTimer;
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('on');
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('on'),2600);}

/* ticker — asli app naam */
const tickNames=apps.map(a=>a.name).join(' ⚡ ')+' ⚡ ';
$('#ticker').textContent='🔥 ROZ NAYE FREE APPS ⚡ '+tickNames+'🔥 ROZ NAYE FREE APPS ⚡ '+tickNames;

/* categories: reference wale naam, asal filter ke saath */
const CATS=[
  {name:'All Apps',icon:'▦',match:()=>true},
  {name:'Android',icon:'🤖',match:()=>true},
  {name:'Open Source',icon:'&lt;/&gt;',match:()=>true},
  {name:'Games',icon:'🎮',match:a=>a.cat==='Games'},
  {name:'Tools',icon:'🔧',match:a=>['Tools','Store','Sync','Sharing','Keyboard'].includes(a.cat)},
  {name:'Customization',icon:'🎨',match:a=>['Launcher','Keyboard','Gallery','Tech Kadak'].includes(a.cat)},
  {name:'Collections',icon:'🗂️',match:null,go:'#collections'},
  {name:'Articles',icon:'📰',match:null,go:'#articles'},
  {name:'Media',icon:'▶️',match:a=>['Video','Audio','Gallery','Reading'].includes(a.cat)},
  {name:'More',icon:'•••',match:null,go:'#apps'},
];
const catMatch=name=>{const c=CATS.find(x=>x.name===name);return c&&c.match?c.match:()=>true};
const catCount=name=>apps.filter(catMatch(name)).length;

function renderCats(){
  $('#catGrid').innerHTML=CATS.map(c=>
    `<button class="cat${activeCat===c.name?' on':''}" data-cat="${esc(c.name)}">
       <span class="c-ic">${c.icon}</span>${esc(c.name)}
       <small>${c.match?catCount(c.name)+' apps':'dekho →'}</small></button>`).join('');
  $$('#catGrid .cat').forEach(b=>b.onclick=()=>selectCat(b.dataset.cat,true));
}
function selectCat(name,scroll){
  const c=CATS.find(x=>x.name===name);
  if(c&&c.go){document.querySelector(c.go).scrollIntoView({behavior:'smooth'});return;}
  activeCat=name; shown=12; renderCats(); renderChips(); renderApps();
  if(scroll) $('#apps').scrollIntoView({behavior:'smooth'});
}
$$('[data-catlink]').forEach(a=>a.addEventListener('click',e=>{
  e.preventDefault(); selectCat(a.dataset.catlink,true);
}));

/* chips: data ki asli categories */
const dataCats=['All Apps',...new Set(apps.map(a=>a.cat))];
function renderChips(){
  $('#chips').innerHTML=dataCats.map(c=>
    `<button class="chip${activeCat===c?' on':''}" data-chip="${esc(c)}">${esc(c)}</button>`).join('');
  $$('#chips .chip').forEach(b=>b.onclick=()=>{activeCat=b.dataset.chip;shown=12;renderCats();renderChips();renderApps();});
}

/* card — reference jaisa: bada gol icon left, badge+naam+2 line desc,
   dil right, bada lime Download pill + GitHub gol button. Fake rating/size nahi. */
const GH_SVG='<svg viewBox="0 0 16 16" width="21" height="21" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z"/></svg>';
const HEART_SVG='<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 20.7C6.4 17 3 13.6 3 9.9 3 7.2 5 5 7.6 5c1.7 0 3.4.9 4.4 2.4C13 5.9 14.7 5 16.4 5 19 5 21 7.2 21 9.9c0 3.7-3.4 7.1-9 10.8Z"/></svg>';
function card(a){
  const fav=favs.has(a.slug);
  const isNew=a.date===latestDate;
  const host=(()=>{try{return new URL(a.link).hostname}catch(e){return ''}})();
  const isGH=host==='github.com';
  const badges=(isNew?'<span class="cb cb-new">👑 NEW</span>':'')
    +(a.trending?'<span class="cb cb-pop">🔥 POPULAR</span>':'');
  return `<article class="card app-card" data-open="${a.slug}" tabindex="0" role="button" aria-label="${esc(a.name)} guide kholo">
    ${iconHTML(a,'ic')}
    <div class="card-main">
      ${badges?`<div class="card-badges">${badges}</div>`:''}
      <h3>${esc(a.name)}</h3>
      <p>${esc(a.desc)}</p>
      <div class="card-bottom">
        <span class="card-meta"><b>✓ FREE</b>${host?`<span>⬇ ${esc(host)}</span>`:''}</span>
        <span class="card-actions">${a.link?`
          <a class="dl-btn" href="${a.link}" target="_blank" rel="noopener" data-dl="${esc(a.name)}" aria-label="${esc(a.name)} download">Install <span aria-hidden="true">↓</span></a>
          <a class="gh-btn" href="${a.link}" target="_blank" rel="noopener" data-dl="${esc(a.name)}" aria-label="${esc(a.name)} ${isGH?'GitHub source':'official source'}">${isGH?GH_SVG:'↗'}</a>`
          :'<span class="dl-btn dl-off">⏳ Jald Aayega</span>'}
        </span>
      </div>
    </div>
    <button class="fav-btn${fav?' on':''}" data-fav="${a.slug}" aria-label="Favorite">${HEART_SVG}</button>
  </article>`;
}
function bindCards(root){
  root.querySelectorAll('[data-open]').forEach(el=>{
    el.addEventListener('click',e=>{
      if(e.target.closest('[data-fav]')||e.target.closest('[data-dl]'))return;
      openGuide(el.dataset.open);
    });
    el.addEventListener('keydown',e=>{if(e.key==='Enter')openGuide(el.dataset.open);});
  });
  root.querySelectorAll('[data-fav]').forEach(b=>b.onclick=e=>{e.stopPropagation();toggleFav(b.dataset.fav);});
  root.querySelectorAll('[data-dl]').forEach(a=>a.onclick=()=>toast('⬇ '+a.dataset.dl+' ka official page khul raha hai'));
}
function toggleFav(slug){
  const a=apps.find(x=>x.slug===slug);
  if(favs.has(slug)){favs.delete(slug);toast('🤍 '+a.name+' favorites se hataya');}
  else{favs.add(slug);toast('❤️ '+a.name+' favorites mein save ho gaya');}
  store.set('favs',[...favs]); renderAll();
}

/* daily apps: date se roz badalte hain */
function dailyApps(){
  const d=new Date(),seed=d.getFullYear()*372+(d.getMonth()+1)*31+d.getDate();
  const pool=apps.filter(a=>a.cat!=='Tech Kadak');const out=[];let s=seed;
  while(out.length<5&&out.length<pool.length){s=(s*1103515245+12345)%2147483648;
    const a=pool[s%pool.length];if(!out.includes(a))out.push(a);}
  return out;
}
$('#todayLine').textContent=new Date().toLocaleDateString('hi-IN',{weekday:'long',day:'numeric',month:'long'})
  +' — handpicked latest & useful apps for you';
const daily=dailyApps();
$('#dailyGrid').innerHTML=daily.map(card).join(''); bindCards($('#dailyGrid'));
$('#sideDaily').innerHTML='<div class="side-daily">'+daily.map(a=>
  `<button data-open="${a.slug}">${iconHTML(a,'s-ic')}<span><b>${esc(a.name)}</b><small>${esc(a.tag)}</small></span></button>`).join('')+'</div>';
bindCards($('#sideDaily'));
/* latest Instagram post: data.js ka TK_LATEST badlo, ye section apne aap badal jayega */
(function(){
  const L=window.TK_LATEST; if(!L||!$('#latestGrid'))return;
  const list=(L.apps||[]).map(s=>apps.find(a=>a.slug===s)).filter(Boolean);
  $('#latestGrid').innerHTML=list.map(card).join(''); bindCards($('#latestGrid'));
  const link=$('#latestPostLink'); if(link&&L.url)link.href=L.url;
  const meta=$('#latestMeta');
  if(meta)meta.textContent='“'+(L.title||'Latest post')+'” · '+(L.date||'')+' · Instagram '+(L.type==='reel'?'reel':'post')+' ke saare apps, seedha yahin se download karo ⬇';
})();

/* trending / popular: trending flag wale, bina fake count ke */
const trending=apps.filter(a=>a.trending);
const trendRow=(a,i)=>`<button class="trend" data-open="${a.slug}">
  <span class="rank">${i+1}.</span>${iconHTML(a,'t-ic')}
  <span class="trend-main"><b>${esc(a.name)}</b><small>${esc(a.tag)}</small></span>
  <span class="t-tag">🔥 ${esc(a.cat)}</span><span class="trend-install">Install</span></button>`;
/* podium: top 3 trending, beech mein No.1 crown ke saath (reference style) */
(function(){
  const el=$('#podium'); if(!el)return;
  const order=[1,0,2].filter(i=>trending[i]);
  el.innerHTML=order.map(i=>{const a=trending[i];
    return `<button class="pod pod-${i+1}" data-open="${a.slug}" aria-label="${esc(a.name)} guide kholo">
      ${i===0?'<span class="pod-crown" aria-hidden="true">👑</span>':''}
      ${iconHTML(a,'pod-ic')}<b>${esc(a.name)}</b><small>${esc(a.cat)} · FREE</small>
      <span class="pod-base"><span>${i+1}</span></span></button>`;}).join('');
  bindCards(el);
})();
$('#trendList').innerHTML=trending.slice(3,9).map((a,i)=>trendRow(a,i+3)).join(''); bindCards($('#trendList'));
$('#popularList').innerHTML=trending.slice(0,3).map(trendRow).join(''); bindCards($('#popularList'));

/* saare apps: search + filter + sort + load more */
function filtered(){
  let list=apps.filter(a=>{
    const catOk=dataCats.includes(activeCat)
      ? (activeCat==='All Apps'||a.cat===activeCat)
      : catMatch(activeCat)(a);
    const qOk=!query||(a.name+' '+a.tag+' '+a.desc+' '+a.cat).toLowerCase().includes(query);
    const fOk=(!filters.trending||a.trending)&&(!filters.new||a.date===latestDate)&&(!filters.favs||favs.has(a.slug));
    return catOk&&qOk&&fOk;
  });
  if(sortMode==='az') list.sort((x,y)=>x.name.localeCompare(y.name));
  else if(sortMode==='za') list.sort((x,y)=>y.name.localeCompare(x.name));
  else if(sortMode==='new') list.sort((x,y)=>y.date.localeCompare(x.date));
  else list.sort((x,y)=>(y.trending?1:0)-(x.trending?1:0)||y.date.localeCompare(x.date));
  return list;
}
function renderApps(){
  const list=filtered();
  $('#appGrid').innerHTML=list.slice(0,shown).map(card).join(''); bindCards($('#appGrid'));
  $('#empty').style.display=list.length?'none':'block';
  $('#countLine').textContent=list.length+' apps — har ek ka official download link aur poora guide yahi hai.';
  const more=$('#moreBtn');
  more.style.display=list.length>shown?'flex':'none';
  more.textContent='Aur Apps Dikhao ↓ ('+(list.length-shown)+' bache hain)';
}
$('#moreBtn').onclick=()=>{shown+=12;renderApps();};
$('#sortSel').onchange=e=>{sortMode=e.target.value;renderApps();};

/* search + suggestions */
const qInput=$('#q'), suggest=$('#suggest');
qInput.addEventListener('input',()=>{
  query=qInput.value.toLowerCase().trim(); shown=12; renderApps();
  if(!query){suggest.classList.remove('on');return;}
  $('#searchClear').hidden=!query;
  const hits=apps.filter(a=>(a.name+' '+a.tag+' '+a.cat).toLowerCase().includes(query)).slice(0,6);
  const artHits=news.map((n,i)=>({n,i})).filter(x=>(x.n.title+' '+x.n.cat).toLowerCase().includes(query)).slice(0,3);
  suggest.innerHTML=(hits.length||artHits.length)
    ? (hits.length?'<div class="suggest-head">📱 Apps</div>'+hits.map(a=>
      `<button data-open="${a.slug}">${iconHTML(a,'s-ic')}<span><b>${esc(a.name)}</b><small>${esc(a.tag)} · ${esc(a.cat)}</small></span></button>`).join(''):'')
      +(artHits.length?'<div class="suggest-head">📰 Articles</div>'+artHits.map(x=>
      `<button data-article="${x.i}"><span class="s-ic">📰</span><span><b>${esc(x.n.title)}</b><small>${esc(x.n.cat)} · ${esc(x.n.date)}</small></span></button>`).join(''):'')
    :'<button disabled>😅 Kuch nahi mila — doosra naam try karo</button>';
  $$('#suggest [data-article]').forEach(b=>b.onclick=()=>{suggest.classList.remove('on');openArticle(+b.dataset.article);});
  suggest.classList.add('on'); bindCards(suggest);
});
qInput.addEventListener('keydown',e=>{
  if(e.key==='Enter'){saveRecentQ(query);suggest.classList.remove('on');$('#apps').scrollIntoView({behavior:'smooth'});}
});
document.addEventListener('click',e=>{if(!e.target.closest('.searchbox'))suggest.classList.remove('on');});
$('#searchClear').onclick=()=>{qInput.value='';query='';shown=12;$('#searchClear').hidden=true;renderApps();qInput.focus();showRecentQ();};
$('#searchBtn').onclick=()=>{window.scrollTo({top:0,behavior:'smooth'});setTimeout(()=>qInput.focus(),450);};
document.addEventListener('keydown',e=>{
  if(e.key==='/'&&document.activeElement!==qInput&&!/INPUT|TEXTAREA/.test(document.activeElement.tagName)){
    e.preventDefault();window.scrollTo({top:0,behavior:'smooth'});setTimeout(()=>qInput.focus(),350);}
  if(e.key==='Escape'){closeGuide();closeDrawer();}
});

/* collections: asli packs, click = filter */
const COLLECTIONS=[
  {icon:'🤖',name:'Best Android Apps',sub:'Roz kaam aane wale',cls:'col-1',cats:['Tools','Productivity','Sharing','Store']},
  {icon:'🎨',name:'Customization Pack',sub:'Phone ko apna banao',cls:'col-2',cats:['Launcher','Keyboard','Gallery','Tech Kadak']},
  {icon:'&lt;/&gt;',name:'Open Source Pack',sub:'Free, bina ads, bina tracking',cls:'col-3',cats:null},
  {icon:'✅',name:'Productivity Pack',sub:'Kaam tez, tension kam',cls:'col-4',cats:['Productivity','Notes','Email','Reading']},
];
$('#collectionGrid').innerHTML=COLLECTIONS.map((c,i)=>{
  const n=c.cats?apps.filter(a=>c.cats.includes(a.cat)).length:apps.length;
  return `<button class="collection ${c.cls}" data-col="${i}"><span class="col-ic">${c.icon}</span>
    <b>${c.name}</b><small>${c.sub} · ${n} apps</small></button>`;
}).join('');
$$('#collectionGrid .collection').forEach(b=>b.onclick=()=>{
  const c=COLLECTIONS[+b.dataset.col];
  activeCat='All Apps'; query=''; qInput.value='';
  const list=c.cats?apps.filter(a=>c.cats.includes(a.cat)):apps;
  $('#appGrid').innerHTML=list.map(card).join(''); bindCards($('#appGrid'));
  $('#countLine').textContent=c.name+' — '+list.length+' apps';
  $('#moreBtn').style.display='none'; $('#empty').style.display='none';
  renderCats(); renderChips();
  $('#apps').scrollIntoView({behavior:'smooth'});
  toast('📚 '+c.name+' khul gaya');
});

/* favorites + recent */
function renderFavs(){
  const list=apps.filter(a=>favs.has(a.slug));
  $('#favGrid').innerHTML=list.map(card).join(''); bindCards($('#favGrid'));
  $('#favEmpty').style.display=list.length?'none':'block';
  const rec=recent.map(s=>apps.find(a=>a.slug===s)).filter(Boolean);
  $('#recentWrap').style.display=rec.length?'block':'none';
  $('#recentRow').innerHTML=rec.map(a=>
    `<button data-open="${a.slug}">${iconHTML(a,'r-ic')}${esc(a.name)}</button>`).join('');
  bindCards($('#recentRow'));
}

/* articles */
$('#newsGrid').innerHTML=news.map((n,i)=>`<article class="card article" data-news="${i}" tabindex="0" role="button">
  <div class="a-cat">${esc(n.cat)} · ${esc(n.date)}</div><h3>${esc(n.title)}</h3><p>${esc(n.body)}</p>
  <span class="read-more">Poora Padho →</span></article>`).join('');
$$('#newsGrid .article').forEach(el=>{
  const open=()=>openArticle(+el.dataset.news);
  el.onclick=open; el.onkeydown=e=>{if(e.key==='Enter')open();};
});

/* apne apps */
const own=apps.filter(a=>a.cat==='Tech Kadak');
$('#ownGrid').innerHTML=own.map(card).join(''); bindCards($('#ownGrid'));

/* guide modal */
const STEP_TITLES=['Download','Install','Pehli Baar Kholo','Set Karo'];
const STEP_ICONS=['⬇️','📲','🚀','⚙️'];
let modalOpen=false, modalPushed=false, suppressPop=false;
function showModal(hash){
  if(!modalOpen){history.pushState({tkModal:true},'',hash||location.href);modalPushed=true;}
  else if(hash)history.replaceState({tkModal:true},'',hash);
  modalOpen=true;
  $('#modal').classList.add('open'); document.body.style.overflow='hidden';
  document.body.classList.add('modal-open');
  $('#sheet').scrollTop=0;
}
function hideModal(){
  modalOpen=false;
  $('#modal').classList.remove('open'); document.body.style.overflow='';
  document.body.classList.remove('modal-open');
}
function openGuide(slug){
  const a=apps.find(x=>x.slug===slug); if(!a)return;
  recent=[slug,...recent.filter(s=>s!==slug)].slice(0,8); store.set('recent',recent); renderFavs();
  const related=apps.filter(x=>x.cat===a.cat&&x.slug!==slug).slice(0,3);
  const fav=favs.has(slug);
  const host=(()=>{try{return new URL(a.link).hostname}catch(e){return 'official page'}})();
  const isGithub=/github\.com/.test(a.link||'');
  const isNew=a.date===latestDate;
  const logo=window.TK_LOGO||'';
  const featurePills=[
    [a.emoji||'⚡',a.tag],
    ['</>','Open Source'],
    ['🏷️',a.cat],
    ...(a.trending?[['🔥','Trending']]:[]),
    ['₹0','Bilkul Free'],
  ];
  $('#sheet').className='sheet app-detail';
  $('#sheet').innerHTML=`
    <div class="ad-topbar">
      <button class="ad-round" onclick="closeGuide()" aria-label="Wapas jao">←</button>
      ${logo?`<img class="ad-logo" src="${logo}" alt="Tech Kadak logo">`:''}
      <div class="ad-brand">TECH <em>KADAK</em> <span class="ad-verified" aria-label="Verified">✓</span></div>
      <button class="ad-round" id="mSearch" aria-label="Search karo">🔍</button>
      <button class="ad-round" id="mShare" aria-label="Share karo">⋮</button>
    </div>
    <div class="ad-hero">
      <div class="ad-head">
        ${iconHTML(a,'m-ic')}
        <div class="m-title">
          <h2>${esc(a.name)}</h2>
          <p class="ad-meta-line">📅 ${esc(a.date)} · ${esc(host)}</p>
          <span class="ad-cat-pill">▶ ${esc(a.cat)}</span>
        </div>
        <div class="ad-badges">
          <span class="ad-free">FREE ✓</span>
          ${isNew?'<span class="ad-new">NEW ⚡</span>':''}
          <button class="ad-fav${fav?' on':''}" id="mFav" aria-label="Favorite">${fav?'❤️':'🤍'}</button>
        </div>
      </div>
      <p class="m-desc">${esc(a.desc)}</p>
      <div class="ad-pills">${featurePills.map(f=>
        `<span class="ad-pill"><i>${esc(f[0])}</i>${esc(f[1])}</span>`).join('')}</div>
      <div class="ad-stats">
        <div><span>⬇️</span><b>FREE</b><small>Price ₹0</small></div>
        <div><span>📅</span><b>${esc(a.date)}</b><small>Website Par Aaya</small></div>
        <div><span>🌐</span><b>${esc(host)}</b><small>Download Source</small></div>
        <div><span>${isGithub?'🐙':'🔓'}</span><b>Open Source</b><small>${isGithub?'GitHub':'License'}</small></div>
      </div>
      <div class="ad-dl-row">
        ${a.link?`<a class="ad-download" href="${a.link}" target="_blank" rel="noopener">Install Now</a>`:`<span class="ad-download dl-off">⏳ Link Jald Aayega</span>`}
        ${a.link?`<a class="ad-source" href="${a.link}" target="_blank" rel="noopener">${isGithub?'🐙 GitHub Source':'🌐 Official Source'}</a>`:''}
      </div>
      <div class="ad-accordions">
        <button class="ad-row" data-acc="shots" aria-expanded="false"><span>🖼️</span>Screenshots<em>›</em></button>
        <div class="ad-panel" id="acc-shots" hidden>
          <p class="ad-note">Ye guide wale preview frames hain — asli app screen version ke hisaab se thodi alag ho sakti hai.</p>
          <div class="steps">${a.guide.map((g,i)=>`<div class="step">
            <div class="phone-frame"><div class="n">${i+1}</div><div class="e">${STEP_ICONS[i]}</div><b>${STEP_TITLES[i]}</b></div>
            <p>${esc(g)}</p></div>`).join('')}</div>
        </div>
        <button class="ad-row" data-acc="info" aria-expanded="false"><span>ℹ️</span>More Info<em>›</em></button>
        <div class="ad-panel" id="acc-info" hidden>
          <div class="meta-grid">
            <div><small>Category</small><b>${esc(a.cat)}</b></div>
            <div><small>Price</small><b>FREE ✓</b></div>
            <div><small>Download Source</small><b>${esc(host)}</b></div>
            <div><small>License</small><b>Open Source</b></div>
            <div><small>Platform</small><b>Android</b></div>
            <div><small>Website Par Aaya</small><b>${esc(a.date)}</b></div>
          </div>
          <div class="limit"><b>Sach wali limit:</b> ${esc(a.limit)}</div>
          <div class="m-actions">
            <a class="btn ghost" href="https://t.me/techkadak" target="_blank" rel="noopener">⚠️ Problem Batao</a>
          </div>
          <p class="ad-note">Guide by Tech Kadak (Rohit Saini).</p>
        </div>
        <button class="ad-row" data-acc="how" aria-expanded="true"><span>📖</span>How to Use<em>›</em></button>
        <div class="ad-panel" id="acc-how">
          <ol class="ad-how">${a.guide.map((g,i)=>
            `<li><b>${STEP_ICONS[i]} ${STEP_TITLES[i]}</b><p>${esc(g)}</p></li>`).join('')}</ol>
        </div>
      </div>
      ${related.length?`<div class="related"><h3>🔥 Isi Type Ke Aur Apps</h3>
        <div class="cards-grid">${related.map(card).join('')}</div></div>`:''}
    </div>`;
  bindCards($('#sheet'));
  $('#mFav').onclick=()=>{toggleFav(slug);openGuide(slug);};
  $('#mShare').onclick=async()=>{
    const url=location.origin+location.pathname+'#app-'+slug;
    const data={title:a.name+' — Tech Kadak',text:a.name+': '+a.tag+' — free download aur guide',url};
    if(navigator.share){try{await navigator.share(data);}catch(e){}}
    else{try{await navigator.clipboard.writeText(url);toast('🔗 Link copy ho gaya');}
      catch(e){toast('Link: '+url);}}
  };
  $$('#sheet .ad-row').forEach(b=>b.onclick=()=>{
    const panel=$('#acc-'+b.dataset.acc), open=panel.hidden;
    panel.hidden=!open; b.setAttribute('aria-expanded',open); b.classList.toggle('open',open);
  });
  const howBtn=$('#sheet .ad-row[data-acc="how"]'); if(howBtn)howBtn.classList.add('open');
  const ms=$('#mSearch'); if(ms)ms.onclick=()=>{closeGuide();
    setTimeout(()=>{window.scrollTo({top:0,behavior:'smooth'});setTimeout(()=>qInput.focus(),350);},60);};
  showModal('#app-'+slug);
}
function openArticle(i){
  const n=news[i]; if(!n)return;
  $('#sheet').className='sheet';
  $('#sheet').innerHTML=`
    <div class="grab" aria-hidden="true"></div>
    <button class="close" onclick="closeGuide()" style="margin-bottom:12px">✕ Band Karo</button>
    <div class="a-cat" style="color:var(--lime);font-weight:900">${esc(n.cat)} · ${esc(n.date)}</div>
    <h2 style="margin-top:8px">${esc(n.title)}</h2>
    <p class="article-body">${esc(n.body)}</p>
    <p style="color:var(--faint);margin-top:18px">— Tech Kadak · Rohit Saini</p>
    <div class="m-actions" style="margin-top:18px">
      <button class="btn" onclick="closeGuide();setTimeout(()=>document.querySelector('#apps').scrollIntoView({behavior:'smooth'}),80)">📱 Apps Dekho</button>
      <a class="btn ghost" href="https://t.me/techkadak" target="_blank" rel="noopener">Telegram Join Karo</a>
    </div>`;
  showModal();
}
/* Band karo: agar humne history entry push ki thi to back jao,
   taaki phone ka back button bhi pop-up hi band kare, website nahi. */
window.closeGuide=function(){
  if(!modalOpen)return;
  hideModal();
  if(modalPushed){modalPushed=false;suppressPop=true;history.back();}
};
$('#modal').addEventListener('click',e=>{if(e.target.id==='modal')closeGuide();});

/* bell: daily updates panel */
$('#bellBtn').onclick=()=>{
  $('#sheet').className='sheet';
  $('#sheet').innerHTML=`
    <div class="grab" aria-hidden="true"></div>
    <button class="close" onclick="closeGuide()" style="margin-bottom:12px">✕ Band Karo</button>
    <h2>🔔 Daily Updates</h2>
    <p class="m-sub">Aaj ke 5 apps aur latest news — roz yahi milega</p>
    <div class="side-daily">${daily.map(a=>
      `<button data-open="${a.slug}">${iconHTML(a,'s-ic')}<span><b>${esc(a.name)}</b><small>${esc(a.tag)}</small></span></button>`).join('')}</div>
    <h3 style="margin:22px 0 10px">📰 Latest News</h3>
    ${news.slice(0,3).map((n,i)=>`<p style="margin-bottom:10px"><b>${esc(n.title)}</b><br>
      <small style="color:var(--faint)">${esc(n.cat)} · ${esc(n.date)}</small></p>`).join('')}
    <div class="m-actions"><a class="btn" href="https://t.me/techkadak" target="_blank" rel="noopener">🔔 Telegram Par Roz Paao</a></div>`;
  bindCards($('#sheet'));
  showModal();
};

/* drawer */
const drawer=$('#drawer'), scrim=$('#scrim');
let drawerOpen=false, drawerPushed=false;
function openDrawer(){drawer.classList.add('open');scrim.classList.add('on');drawer.setAttribute('aria-hidden','false');
  if(!drawerOpen){history.pushState({tkDrawer:true},'',location.href);drawerPushed=true;} drawerOpen=true;}
function hideDrawer(){drawerOpen=false;drawer.classList.remove('open');scrim.classList.remove('on');drawer.setAttribute('aria-hidden','true');}
function closeDrawer(){if(!drawerOpen)return;hideDrawer();
  if(drawerPushed){drawerPushed=false;suppressPop=true;history.back();}}
$('#menuBtn').onclick=openDrawer;
$('#drawerClose').onclick=closeDrawer;
scrim.onclick=closeDrawer;
$$('#drawer a[href^="#"]').forEach(a=>a.addEventListener('click',()=>{hideDrawer();drawerPushed=false;}));
/* Phone ka back button: pehle pop-up, phir drawer band ho — website peeche na jaye */
window.addEventListener('popstate',()=>{
  if(suppressPop){suppressPop=false;return;}
  if(modalOpen){modalPushed=false;hideModal();}
  else if(drawerOpen){drawerPushed=false;hideDrawer();}
});

/* counters (asli numbers) */
function animateCount(el,target){
  if(!el)return;
  let n=0;const step=Math.max(1,Math.round(target/28));
  const t=setInterval(()=>{n+=step;if(n>=target){n=target;clearInterval(t);}el.textContent=n;},34);
}
animateCount(document.querySelector('[data-count="apps"]'),apps.length);
animateCount(document.querySelector('[data-count="cats"]'),new Set(apps.map(a=>a.cat)).size);

/* reveal on scroll — threshold 0 rakho: bade sections (apps/collections)
   viewport se kai guna lambe hain, 8% threshold kabhi pura nahi hota tha
   aur poora section blank (opacity:0) reh jata tha. rootMargin se section
   screen mein aane se pehle hi reveal ho jata hai. */
const revealEls=$$('.reveal');
function showReveal(el){el.classList.add('in');}
if('IntersectionObserver' in window){
  const io=new IntersectionObserver(es=>es.forEach(e=>{
    if(e.isIntersecting){showReveal(e.target);io.unobserve(e.target);}
  }),{threshold:0,rootMargin:'0px 0px 20% 0px'});
  revealEls.forEach(el=>io.observe(el));
}else{
  revealEls.forEach(showReveal);
}
/* safety net: tez scroll / anchor jump mein koi section chhoot jaye to
   scroll rukne par jo bhi screen ke paas hai use dikha do — blank kabhi nahi. */
let revealTick=false;
function revealCheck(){
  revealTick=false;
  revealEls.forEach(el=>{
    if(!el.classList.contains('in')&&el.getBoundingClientRect().top<innerHeight*1.2)showReveal(el);
  });
}
window.addEventListener('scroll',()=>{
  if(!revealTick){revealTick=true;requestAnimationFrame(revealCheck);}
},{passive:true});
window.addEventListener('resize',revealCheck);
setTimeout(revealCheck,600);

/* bottom nav active + toTop */
const sections=['top','trending','apps','collections','about'];
const secEls=sections.map(id=>document.getElementById(id));
const navLinks=$$('.bottombar a');let navTick=false,lastCur='';
window.addEventListener('scroll',()=>{
  if(navTick)return;navTick=true;
  requestAnimationFrame(()=>{navTick=false;
    $('#toTop').classList.toggle('on',scrollY>700);
    let cur='top';
    secEls.forEach((el,i)=>{if(el&&el.getBoundingClientRect().top<innerHeight*.45)cur=sections[i];});
    if(cur!==lastCur){lastCur=cur;
      navLinks.forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+cur));}
  });
},{passive:true});
$('#toTop').onclick=()=>window.scrollTo({top:0,behavior:'smooth'});

$('#year').textContent=new Date().getFullYear();


/* popular categories: asli count ke saath */
const POPCATS=[
  {name:'Tools',icon:'🔧',sub:'Roz kaam aane wale tools'},
  {name:'Games',icon:'🎮',sub:'Emulator aur games'},
  {name:'Media',icon:'▶️',sub:'Video, music, gallery'},
  {name:'Security',icon:'🔒',sub:'Privacy aur safety'},
  {name:'Productivity',icon:'✅',sub:'Kaam tez karo'},
  {name:'Customization',icon:'🎨',sub:'Phone ko apna banao'},
];
$('#popCatGrid').innerHTML=POPCATS.map(c=>
  `<button class="popcat" data-popcat="${esc(c.name)}"><span class="pc-ic">${c.icon}</span>
   <b>${esc(c.name)}</b><small>${esc(c.sub)}</small><span class="pc-count">${catCount(c.name)} apps</span></button>`).join('');
$$('#popCatGrid .popcat').forEach(b=>b.onclick=()=>selectCat(b.dataset.popcat,true));

/* filters */
function syncFilters(){
  $$('.fchip[data-filter]').forEach(b=>{
    const on=filters[b.dataset.filter];
    b.classList.toggle('on',on); b.setAttribute('aria-pressed',on);
  });
  const n=Object.values(filters).filter(Boolean).length;
  $('#filterCount').textContent=n?n+' filter lage hain':'';
}
$$('.fchip[data-filter]').forEach(b=>b.onclick=()=>{
  filters[b.dataset.filter]=!filters[b.dataset.filter]; shown=12; syncFilters(); renderApps();
});
$('#filterReset').onclick=()=>{
  filters={trending:false,new:false,favs:false}; activeCat='All Apps'; query=''; qInput.value='';
  shown=12; syncFilters(); renderCats(); renderChips(); renderApps(); toast('↺ Saare filter hat gaye');
};

/* recent searches */
let recentQ=store.get('recentQ',[]);
function saveRecentQ(q){
  if(!q||q.length<2)return;
  recentQ=[q,...recentQ.filter(x=>x!==q)].slice(0,6); store.set('recentQ',recentQ);
}
function showRecentQ(){
  if(qInput.value.trim()||!recentQ.length){suggest.classList.remove('on');return;}
  suggest.innerHTML='<div class="suggest-head">🕘 Recent Searches <button id="clearRecentQ">Saaf karo</button></div>'
    +recentQ.map(q=>`<button data-recentq="${esc(q)}"><span class="s-ic">🔍</span><span><b>${esc(q)}</b></span></button>`).join('');
  suggest.classList.add('on');
  $$('#suggest [data-recentq]').forEach(b=>b.onclick=()=>{
    qInput.value=b.dataset.recentq; qInput.dispatchEvent(new Event('input'));
  });
  const c=$('#clearRecentQ'); if(c)c.onclick=()=>{recentQ=[];store.set('recentQ',[]);suggest.classList.remove('on');};
}
qInput.addEventListener('focus',showRecentQ);

/* newsletter: validation + local save, fake send nahi */
const newsForm=$('#newsForm');
if(newsForm){
  const savedEmail=store.get('newsletter','');
  if(savedEmail){$('#newsEmail').value=savedEmail;
    $('#newsMsg').textContent='✅ Tumhara email save hai: '+savedEmail+' — list chalu hote hi khabar milegi.';}
  newsForm.addEventListener('submit',e=>{
    e.preventDefault();
    const v=$('#newsEmail').value.trim();
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)){
      $('#newsMsg').textContent='😅 Sahi email likho, jaise naam@gmail.com'; $('#newsEmail').focus(); return;
    }
    store.set('newsletter',v);
    $('#newsMsg').textContent='✅ Save ho gaya! Email list chalu hote hi roz ke apps yahi milenge. Tab tak Telegram join kar lo.';
    toast('📬 Email save ho gaya');
  });
}

function renderAll(){renderCats();renderChips();renderApps();renderFavs();
  $('#dailyGrid').innerHTML=daily.map(card).join('');bindCards($('#dailyGrid'));}
renderAll();

/* deep link: #app-slug */
if(location.hash.startsWith('#app-')){const deepSlug=location.hash.slice(5);
  history.replaceState(null,'',location.pathname); openGuide(deepSlug);}
if(location.hash.startsWith('#cat-')) selectCat(decodeURIComponent(location.hash.slice(5)),true);

/* PWA service worker (https par hi chalega) */
if('serviceWorker' in navigator&&location.protocol==='https:'){
  navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(reg=>{
    reg.addEventListener('updatefound',()=>toast('🔄 Naya version aa gaya — page refresh karo'));
  }).catch(()=>{});
}

/* internet jaye to offline game page */
window.addEventListener('offline',()=>{location.href='offline.html';});

/* bottom nav: sliding liquid-glass indicator */
(function(){
  const bar=document.querySelector('.bottombar'); if(!bar) return;
  const glass=document.createElement('div'); glass.className='nav-glass'; glass.setAttribute('aria-hidden','true');
  bar.prepend(glass);
  let raf=0;
  function move(){
    cancelAnimationFrame(raf);
    raf=requestAnimationFrame(()=>{
      const on=bar.querySelector('a.on')||bar.querySelector('a');
      if(!on) return;
      glass.style.width=on.offsetWidth+'px';
      glass.style.transform='translateX('+on.offsetLeft+'px)';
    });
  }
  new MutationObserver(move).observe(bar,{attributes:true,subtree:true,attributeFilter:['class']});
  window.addEventListener('resize',move);
  window.addEventListener('orientationchange',()=>setTimeout(move,120));
  bar.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>setTimeout(move,30)));
  move(); setTimeout(move,350);
})();
