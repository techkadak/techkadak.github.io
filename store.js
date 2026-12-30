'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeUrl=(u,img)=>{try{const p=new URL(u,location.href).protocol;return p==='https:'||p==='http:'||(img&&p==='data:')?u:''}catch(e){return''}};
const catSlug=c=>c.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const apps=window.TK_APPS||[],LATEST=window.TK_LATEST||{};
const latestDate=apps.reduce((m,a)=>a.date>m?a.date:m,'');
let favs;try{const f=JSON.parse(localStorage.getItem('tk-favs')||'[]');favs=new Set(Array.isArray(f)?f:[])}catch(e){favs=new Set()}
let cat='All Apps',query='',sort='new',shown=24;
const CAT_ICON={'All Apps':'📱',Tools:'🔧',AI:'🤖','AI Tools':'🤖',Gaming:'🎮',Games:'🎮',Video:'🎬',Media:'🎵',Music:'🎧',Audio:'🔊',Customization:'🎨',Launcher:'🚀',Wallpaper:'🖼️',Photo:'📷','Photo Editor':'🪄',Camera:'📸',Browser:'🌐',Security:'🛡️',Privacy:'🔒',Files:'🗂️','File Manager':'🗂️',Download:'⬇️',Downloader:'⬇️',Productivity:'⚡',Notes:'📝',Developer:'💻',Store:'👑','Tech Kadak':'👑',Social:'💬',Messaging:'💬',Email:'✉️',Maps:'🗺️',Health:'❤️',Fitness:'🏃',Education:'📚',Study:'📚',Books:'📖',Reading:'📖',Finance:'💰',Weather:'🌦️',Keyboard:'⌨️',Gallery:'🖼️',Photos:'🖼️',Art:'🎨',Creator:'🎥','Creator Tools':'🎥'};
const catIcon=c=>CAT_ICON[c]||'📦';
function iconHTML(a){const ic=safeUrl(a.icon,1);return ic?`<img class="app-ic" src="${esc(ic)}" alt="${esc(a.name)} icon" loading="lazy" decoding="async" data-e="${esc(a.emoji||'📱')}" onerror="var s=document.createElement('span');s.className='app-ic emoji';s.textContent=this.dataset.e;this.replaceWith(s)">`:`<span class="app-ic emoji">${esc(a.emoji||'📱')}</span>`}
function host(a){try{return new URL(a.link).hostname.replace('www.','')}catch(e){return ''}}
function srcLabel(a){try{const h=new URL(a.link).hostname;if(h.includes('github'))return'GitHub';if(h.includes('f-droid'))return'F-Droid';return h.replace('www.','')}catch(e){return'Official'}}
const KS_BANNER=`<section class="ks-install" aria-label="KadakStore app install"><img src="logo-small.jpg" alt="KadakStore app"><div><h2>📱 KadakStore App Install Karo</h2><p>Saare apps ek app mein · v3.23.0 · 211 MB · bilkul FREE</p></div><a class="ks-btn" href="https://github.com/techkadak/kadakstore-oss/releases/latest" target="_blank" rel="noopener">INSTALL</a></section>`;
function srcName(a){try{const u=new URL(a.link);const p=u.pathname.split('/').filter(Boolean);return u.hostname.includes('github')&&p[0]?p[0]:u.hostname.replace('www.','')}catch(e){return 'Official'}}
function card(a,rank){
 const isNew=a.date===latestDate;
 return `<article class="card list-card">${rank?`<span class="rank">${rank}</span>`:''}
 <a class="card-main" href="#/app/${esc(a.slug)}">${iconHTML(a)}<span class="card-text">
 <span class="name-row"><b>${esc(a.name)}</b>${isNew?'<em class="pill-new">NEW</em>':''}</span>
 <span class="meta-line">${esc(a.cat)} · ${esc(srcLabel(a))}${a.date?' · '+esc(a.date):''}</span>
 <span class="tag">${esc(a.tag||a.desc||'')}</span>
 </span></a>
 <span class="card-side"><button class="fav ${favs.has(a.slug)?'on':''}" data-fav="${esc(a.slug)}" aria-label="Wishlist">${favs.has(a.slug)?'♥':'♡'}</button>
 ${safeUrl(a.link)?`<a class="dl-circle" href="#/download/${esc(a.slug)}" aria-label="${esc(a.name)} download">GET</a>`:'<span class="dl-circle off">…</span>'}</span></article>`;
}
function pickCard(a,rank){return card(a,rank)}
function bigCard(a){
 return `<article class="big-card"><a class="big-main" href="#/app/${esc(a.slug)}">${iconHTML(a)}<b>${esc(a.name)}</b><small class="big-tag">${esc(a.tag||a.cat)}</small><small class="meta-line">${esc(a.cat)} · ${esc(srcLabel(a))}${a.date?' · '+esc(a.date):''}</small></a>
 <div class="big-foot">${safeUrl(a.link)?`<a class="install" href="#/download/${esc(a.slug)}">⬇ Download</a>`:'<span class="install off">Link jald</span>'}
 <button class="fav ${favs.has(a.slug)?'on':''}" data-fav="${esc(a.slug)}" aria-label="Wishlist">${favs.has(a.slug)?'♥':'♡'}</button></div></article>`;
}
function arrivalCard(a){
 return `<a class="arrival-card" href="#/app/${esc(a.slug)}">${iconHTML(a)}<b>${esc(a.name)}</b></a>`;
}
function bind(root){root.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>openApp(b.dataset.open));
 root.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{location.hash='#/app/'+encodeURIComponent(b.dataset.go)});
 root.querySelectorAll('[data-fav]').forEach(b=>b.onclick=()=>{const s=b.dataset.fav;favs.has(s)?favs.delete(s):favs.add(s);try{localStorage.setItem('tk-favs',JSON.stringify([...favs]))}catch(e){}toast(favs.has(s)?'❤️ Favorites mein add ho gaya':'Favorites se hat gaya');renderAll(false);const rv=$('#routeView');if(rv&&rv.style.display!=='none'){const y=scrollY;route();scrollTo(0,y)}});}
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('on'),2200)}
/* categories */
const cats=['All Apps',...[...new Set(apps.map(a=>a.cat))].sort((x,y)=>apps.filter(a=>a.cat===y).length-apps.filter(a=>a.cat===x).length)];
function renderCats(){
 $('#catTiles').innerHTML=cats.slice(1,7).map(c=>`<a class="tile" href="#/category/${catSlug(c)}"><span>${catIcon(c)}</span>${esc(c)}<small>${apps.filter(a=>a.cat===c).length} free apps</small></a>`).join('');
 const cp=$('#catPatti');if(cp)cp.innerHTML=cats.slice(0,14).map(c=>`<a class="${c==='All Apps'?'on':''}" href="${c==='All Apps'?'#/apps':'#/category/'+catSlug(c)}">${c==='All Apps'?'All':esc(c)} <b>${c==='All Apps'?apps.length:apps.filter(a=>a.cat===c).length}</b></a>`).join('');
 $('#chips').innerHTML=cats.map(c=>`<button class="chip ${c===cat?'on':''}" data-cat="${esc(c)}">${c==='All Apps'?'All':esc(c)} <b>${c==='All Apps'?apps.length:apps.filter(a=>a.cat===c).length}</b></button>`).join('');
 $$('[data-cat]').forEach(b=>b.onclick=()=>{cat=b.dataset.cat;shown=24;renderCats();renderApps();$('#apps').scrollIntoView({behavior:'smooth'})});
}
function filtered(){
 let list=apps.filter(a=>(cat==='All Apps'||a.cat===cat)&&(!query||(a.name+' '+a.tag+' '+a.cat+' '+(a.desc||'')).toLowerCase().includes(query)));
 if(sort==='new')list=[...list].sort((a,b)=>(b.date||'').localeCompare(a.date||''));
 if(sort==='az')list=[...list].sort((a,b)=>a.name.localeCompare(b.name));
 return list;
}
function renderApps(){
 const list=filtered();
 $('#countLine').textContent=`${list.length} apps ${cat!=='All Apps'?'· '+cat:''}${query?' · "'+query+'"':''}`;
 $('#appGrid').innerHTML=list.slice(0,shown).map(card).join('')||'<div class="empty">😕 Koi app nahi mila. Dusra naam try karo.</div>';
 $('#moreBtn').style.display=list.length>shown?'block':'none';
 bind($('#appGrid'));
}
function renderRows(){
 const latest=(LATEST.apps||[]).map(s=>apps.find(a=>a.slug===s)).filter(Boolean);
 $('#latestGrid').innerHTML=latest.map(a=>card(a)).join('');bind($('#latestGrid'));
 if(LATEST.title){const rt=$('#reelTitle');if(rt)rt.textContent=LATEST.title;const lm=$('#latestMeta');if(lm)lm.textContent=`${LATEST.date||''} · Reel ke apps seedha yahin se download karo ↓`}
 if(safeUrl(LATEST.url))$('#latestPostLink').href=LATEST.url;
 const today=[...apps].filter(a=>a.cat!=='Tech Kadak').sort((a,b)=>(b.date||'').localeCompare(a.date||'')).slice(0,10);
 $('#todayGrid').innerHTML=today.map(arrivalCard).join('');
 const own=apps.filter(a=>a.cat==='Tech Kadak');
 $('#ownGrid').innerHTML=own.map(card).join('');bind($('#ownGrid'));
 const favList=apps.filter(a=>favs.has(a.slug));
 $('#favSec').style.display=favList.length?'':'none';
 $('#favGrid').innerHTML=favList.map(card).join('');bind($('#favGrid'));
}
function renderAll(catsToo=true){if(catsToo)renderCats();renderRows();renderApps()}
/* detail modal */
function openApp(slug){
 const a=apps.find(x=>x.slug===slug);if(!a)return;
 const rel=apps.filter(x=>x.cat===a.cat&&x.slug!==slug).slice(0,4);
 $('#sheet').innerHTML=`<button class="icon-btn close" id="sheetClose" aria-label="Band karo">✕</button>
 <div class="head">${iconHTML(a)}<div style="min-width:0"><h2>${esc(a.name)}</h2><div class="cat" style="color:var(--muted);font-weight:800">${catIcon(a.cat)} ${esc(a.cat)} · ✓ FREE ${a.date?'· '+esc(a.date):''}</div></div></div>
 <p><b>${esc(a.tag||'')}</b></p><p>${esc(a.desc||'')}</p>
 ${a.limit?`<div class="limit">⚠️ ${esc(a.limit)}</div>`:''}
 ${a.guide?.length?`<h3 style="margin-top:18px">📖 Kaise use karein</h3><ol>${a.guide.map(g=>`<li>${esc(g)}</li>`).join('')}</ol>`:''}
 <div style="display:flex;gap:10px;margin-top:20px;flex-wrap:wrap">${safeUrl(a.link)?`<a class="btn" style="flex:1" href="${esc(safeUrl(a.link))}" target="_blank" rel="noopener">⬇ Official Download</a>`:''}
 <button class="btn ghost" id="shareBtn">↗ Share</button></div>
 ${rel.length?`<h3 style="margin:22px 0 10px">Aise hi aur apps</h3><div class="grid">${rel.map(card).join('')}</div>`:''}`;
 $('#modal').classList.add('on');document.body.style.overflow='hidden';
 history.pushState({tkModal:1},'');
 $('#sheetClose').onclick=()=>history.back();
 $('#shareBtn').onclick=async()=>{const d={title:a.name+' — Tech Kadak',text:a.name+': '+(a.tag||''),url:'https://techkadak.co.in/'};try{navigator.share?await navigator.share(d):(await navigator.clipboard.writeText(d.url),toast('🔗 Link copy ho gaya'))}catch(e){}};
 bind($('#sheet'));
}
function closeModal(){$('#modal').classList.remove('on');document.body.style.overflow=''}
window.addEventListener('popstate',closeModal);
$('#modalScrim').onclick=()=>history.back();
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#modal').classList.contains('on'))history.back();if(e.key==='/'&&document.activeElement.tagName!=='INPUT'){e.preventDefault();$('#q').focus()}});
/* search */
const q=$('#q');
q.addEventListener('input',()=>{
 query=q.value.trim().toLowerCase();shown=24;renderApps();
 const hits=query?apps.filter(a=>(a.name+' '+a.tag).toLowerCase().includes(query)).slice(0,6):[];
 const sg=$('#suggest');
 sg.innerHTML=hits.map(a=>`<button data-go="${esc(a.slug)}">${safeUrl(a.icon,1)?`<img src="${esc(safeUrl(a.icon,1))}" alt="" onerror="this.remove()">`:''}<span>${esc(a.name)}<br><small style="color:var(--muted)">${esc(a.cat)}</small></span></button>`).join('');
 sg.classList.toggle('on',hits.length>0);bind(sg);
});
q.addEventListener('keydown',e=>{if(e.key==='Enter'){$('#suggest').classList.remove('on');location.hash='#/search?q='+encodeURIComponent(q.value.trim())}});
document.addEventListener('click',e=>{if(!e.target.closest('.searchbox'))$('#suggest').classList.remove('on')});
$('#searchBtn').onclick=()=>{location.hash='#/search'};
$('#sortSel').onchange=e=>{sort=e.target.value;renderApps()};
$('#moreBtn').onclick=()=>{shown+=24;renderApps()};
/* theme */
const THEMES=['winter','dark','light','premium'];
function syncTheme(){let t=document.documentElement.dataset.theme;if(!THEMES.includes(t)){t='winter';document.documentElement.dataset.theme=t}$('#themeBtn').textContent=t==='winter'?'❄️':t==='light'?'☀️':t==='premium'?'💎':'🌙';document.querySelector('meta[name=theme-color]').content=t==='winter'?'#07182b':t==='light'?'#f3f7ee':t==='premium'?'#120826':'#050705'}
$('#themeBtn').onclick=()=>{const cur=document.documentElement.dataset.theme||'winter';const next=THEMES[(THEMES.indexOf(cur)+1)%THEMES.length];document.documentElement.dataset.theme=next;localStorage.setItem('tk-theme',JSON.stringify(next));syncTheme();toast(next==='winter'?'❄️ Winter Frozen mode':next==='light'?'☀️ Light mode':next==='premium'?'💎 Premium Glass mode':'🌙 Dark Liquid Glass');startSnow()};
syncTheme();
/* misc */
$('#statApps').textContent=apps.length;$('#statCats').textContent=cats.length-1;const hc=$('#heroCount');if(hc)hc.textContent=apps.length;const sc=$('#searchCount');if(sc)sc.textContent=apps.length+' FREE';$('#year').textContent=new Date().getFullYear();
/* App count catalog.json se dynamic — auto-add ke baad homepage count purana na ho */
fetch('catalog.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(c=>{const n=c&&(c.totalApps||(c.apps&&c.apps.length));if(n){$('#statApps').textContent=n;const hc=$('#heroCount');if(hc)hc.textContent=n;const sc=$('#searchCount');if(sc)sc.textContent=n+' FREE';const l=$('#allAppsLink');if(l)l.textContent=`Saare ${n} Apps →`}}).catch(()=>{});
const toTop=$('#toTop');addEventListener('scroll',()=>toTop.classList.toggle('on',scrollY>700),{passive:true});
toTop.onclick=()=>scrollTo({top:0,behavior:'smooth'});
$$('.dock a').forEach(a=>a.onclick=()=>{$$('.dock a').forEach(x=>x.classList.remove('on'));a.classList.add('on')});
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));

/* ===== MARKETPLACE ROUTER (static hash routes) ===== */
/* catSlug upar defined hai (renderCats pehle call hota hai — TDZ se bachne ke liye) */
const bySlug=s=>apps.find(a=>a.slug===s);
const lsGet=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return Array.isArray(d)?(Array.isArray(v)?v:d):(v&&typeof v==='object'&&!Array.isArray(v)?v:d)}catch(e){return d}};
const lsSet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
let clicks=lsGet('tk-clicks',{}),recent=lsGet('tk-recent',[]),dlHist=lsGet('tk-dl-history',[]),searchHist=lsGet('tk-search-hist',[]);
const BLOG=[...(window.TK_NEWS||[]).map((n,i)=>({slug:'news-'+i,title:'📰 '+n.title,date:n.date,body:n.body})),
 {slug:'techkadak-co-in-live',title:'🎉 techkadak.co.in Live Ho Gaya!',date:'2026-12-24',body:'Tech Kadak ki apni website ab techkadak.co.in par HTTPS ke saath live hai. Saare 298 free apps, official download links aur Hinglish guides ek hi jagah — bookmark kar lo!'},
 {slug:'10-open-source-apps-25-dec',title:'📸 10 Open-Source Android Apps Reel — 25 December',date:'2026-12-25',body:'Aaj ki reel ke apps mein se DroidDeck (phone par Steam Gaming Mode), ALH Pro Mobile, AARE, TelemetryCleaner, v2rayNG aur altvOS website ke Latest Instagram section mein official links ke saath milenge.'},
 {slug:'10-open-source-apps',title:'📸 10 Open-Source Android Apps Reel',date:'2026-12-24',body:'Latest reel ke 10 apps — Homedroid, Maglev, OpenPhoneUse, DD-Remote, Jiumi, Emufii, MineApp, Tiviate, LiteCast aur OmniShizuku — sab website ke Latest Instagram section mein official links ke saath milenge.'},
 {slug:'kadakstore-app',title:'👑 Kadak Store App — Rohit Saini Ka Apna App Store',date:'2026-12-24',body:'KadakStore OSS Rohit Saini ka banaya open-source Android app store hai. Updates app ke andar hi aate hain, same authorised signing ke saath. Website par Kadak Store section mein download milega.'},
 {slug:'safe-download-guide',title:'🛡️ Safe App Download Guide',date:'2026-12-24',body:'Tech Kadak par sirf official sources (GitHub, F-Droid, official site) ke links hain — koi mod/cracked app nahi. Install time par unknown-apps permission sirf official link ke liye allow karo, aur app ki limit/warning hamesha padho.'}];
function trendingList(n=15){return [...apps].sort((a,b)=>((clicks[b.slug]||0)-(clicks[a.slug]||0))||(b.date||'').localeCompare(a.date||'')).slice(0,n)}
function crumbs(items){return `<nav class="crumbs">${items.map((x,i)=>i<items.length-1?`<a href="${esc(x[1])}">${esc(x[0])}</a> › `:`<span>${esc(x[0])}</span>`).join('')}</nav>`}
function listPage(title,sub,list,crumb){
 return `${crumbs(crumb)}${KS_BANNER}<div class="sec-head" style="margin-top:18px"><div><h2>${title}</h2><p>${esc(sub)} · ${list.length} apps</p></div></div>
 <div class="grid">${list.map(card).join('')||'<div class="empty">😕 Yahan abhi kuch nahi hai.</div>'}</div>`;
}
function detailPage(a){
 recent=[a.slug,...recent.filter(s=>s!==a.slug)].slice(0,10);lsSet('tk-recent',recent);
 const rel=apps.filter(x=>x.cat===a.cat&&x.slug!==a.slug).slice(0,6);
 const src=host(a)||'Official source';
 document.title=`${a.name} — Free Download | Tech Kadak`;
 return `<div class="d-topbar"><button class="icon-btn" onclick="history.back()" aria-label="Back">←</button>
 <span class="d-top-actions"><button class="icon-btn" id="dShare" aria-label="Share">↗</button>
 <button class="icon-btn fav ${favs.has(a.slug)?'on':''}" data-fav="${esc(a.slug)}" aria-label="Wishlist">${favs.has(a.slug)?'♥':'♡'}</button></span></div>
 ${crumbs([['Home','#/'],['Apps','#/apps'],[a.cat,'#/category/'+catSlug(a.cat)],[a.name]])}
 <section class="detail"><div class="d-head">${iconHTML(a)}<div style="min-width:0"><h1>${esc(a.name)}</h1>
 <div class="cat">${esc(a.cat)} · ${esc(srcLabel(a))}${a.date?' · '+esc(a.date):''}</div>
 <div class="d-chips"><span class="chip">✓ FREE</span><span class="chip">Official Link</span><span class="chip">No Mod</span>${a.date===latestDate?'<span class="chip">🆕 Naya</span>':''}</div>
 </div></div>
 <div class="d-actions">${safeUrl(a.link)?`<a class="btn dl-big" href="#/download/${esc(a.slug)}">⬇ DOWNLOAD — Official ${esc(srcLabel(a))} Se</a>`:'<span class="btn ghost">Download link jald aa raha hai</span>'}</div>
 <div class="d-actions"><button class="btn ghost" style="flex:1" data-fav="${esc(a.slug)}">${favs.has(a.slug)?'♥ Wishlist Mein Hai':'♡ Wishlist Mein Daalo'}</button></div>
 <div class="box"><h3>Ye app kya karta hai?</h3><p><b>${esc(a.tag||'')}</b></p><p>${esc(a.desc||'')}</p></div>
 ${a.guide?.length?`<div class="box"><h3>📖 Hinglish Guide — Step by Step</h3><ol>${a.guide.map(g=>`<li>${esc(g)}</li>`).join('')}</ol></div>`:''}
 ${a.limit?`<div class="box limit-box"><h3>⚠️ Sach Sun Lo — Limit</h3><p>${esc(a.limit)}</p></div>`:''}
 <h3>ℹ️ App Information</h3><table class="info">
 <tr><td>App Name</td><td>${esc(a.name)}</td></tr>
 <tr><td>Category</td><td>${esc(a.cat)}</td></tr>
 <tr><td>Price</td><td>₹0 — Free</td></tr>
 ${a.date?`<tr><td>Tech Kadak par added</td><td>${esc(a.date)}</td></tr>`:''}
 <tr><td>Download Source</td><td>${esc(src)} (official)</td></tr>
 </table>
 <p class="note">Version, size aur rating ki jaankari official source par hai — yahan fake stats nahi dikhate.</p>
 <div class="d-actions"><button class="btn ghost" id="dShare2">↗ Share</button>
 <a class="btn ghost" href="apps/${esc(a.slug)}.html">🔗 App Page</a>
 ${safeUrl(a.link)?`<a class="btn ghost" href="${esc(safeUrl(a.link))}" target="_blank" rel="noopener">🌐 Official Website</a>`:''}</div>
 </section>
 ${KS_BANNER}
 ${rel.length?`<section><div class="sec-head"><div><h2>Isi Category Ke Apps</h2><p>${esc(a.cat)} category se</p></div><a class="viewall" href="#/category/${catSlug(a.cat)}">Saare →</a></div><div class="grid">${rel.map(x=>card(x)).join('')}</div></section>`:''}`;
}
function downloadPage(a){
 const src=host(a)||'official source';
 return `${crumbs([['Home','#/'],[a.name,'#/app/'+a.slug],['Download']])}
 <section class="detail dl"><div class="d-head">${iconHTML(a)}<div><h1>${esc(a.name)} Download</h1><div class="cat">${catIcon(a.cat)} ${esc(a.cat)} · ✓ FREE</div></div></div>
 <table class="info"><tr><td>App</td><td>${esc(a.name)}</td></tr><tr><td>Version</td><td>Latest (official source par)</td></tr>
 <tr><td>Source</td><td>${esc(src)} — official, authorized link</td></tr><tr><td>Price</td><td>₹0</td></tr></table>
 ${a.limit?`<div class="limit">⚠️ ${esc(a.limit)}</div>`:''}
 <p class="note">Neeche button dabane par tum official source (${esc(src)}) par jaoge — wahi se asli file download hogi. Koi fake button, koi ad-redirect nahi. Install Android khud puchega, silent install nahi hota.</p>
 <div class="d-actions">${safeUrl(a.link)?`<a class="btn" id="dlGo" href="${esc(safeUrl(a.link))}" target="_blank" rel="noopener">⬇ Official Source Se Download Karo</a>`:'<span class="btn ghost">Link jald aa raha hai</span>'}
 <a class="btn ghost" href="#/app/${esc(a.slug)}">← App Details</a></div>
 <p class="note" id="dlStatus"></p></section>`;
}
function searchPage(params){
 const q0=params.get('q')||'',c0=params.get('cat')||'All Apps',s0=params.get('sort')||'rel';
 let list=apps.filter(a=>(c0==='All Apps'||a.cat===c0)&&(!q0||(a.name+' '+a.tag+' '+a.cat+' '+(a.desc||'')).toLowerCase().includes(q0.toLowerCase())));
 if(s0==='new')list.sort((a,b)=>(b.date||'').localeCompare(a.date||''));
 else if(s0==='az')list.sort((a,b)=>a.name.localeCompare(b.name));
 else if(s0==='pop')list.sort((a,b)=>(clicks[b.slug]||0)-(clicks[a.slug]||0));
 else if(q0)list.sort((a,b)=>(b.name.toLowerCase().startsWith(q0.toLowerCase())?1:0)-(a.name.toLowerCase().startsWith(q0.toLowerCase())?1:0));
 return `${crumbs([['Home','#/'],['Search']])}<div class="sec-head"><div><h2>🔍 Search</h2><p>${list.length} results${q0?' · "'+esc(q0)+'"':''}</p></div></div>
 <form class="filters" id="searchForm"><input id="sq" type="search" value="${esc(q0)}" placeholder="App, category, keyword…" aria-label="Search">
 <select id="scat" aria-label="Category">${cats.map(c=>`<option ${c===c0?'selected':''}>${esc(c)}</option>`).join('')}</select>
 <select id="ssort" aria-label="Sort"><option value="rel" ${s0==='rel'?'selected':''}>Most Relevant</option><option value="new" ${s0==='new'?'selected':''}>Recently Added</option><option value="pop" ${s0==='pop'?'selected':''}>Most Downloaded (is device)</option><option value="az" ${s0==='az'?'selected':''}>A–Z</option></select>
 <button class="btn" type="submit">Search</button></form>
 ${searchHist.length?`<div class="chips">${searchHist.slice(0,8).map(h=>`<a class="chip" href="#/search?q=${encodeURIComponent(h)}">🕘 ${esc(h)}</a>`).join('')}</div>`:''}
 <div class="grid">${list.slice(0,60).map(card).join('')||'<div class="empty">😕 Koi result nahi. Dusra naam ya category try karo — <a href="#/apps">saare apps dekho</a>.</div>'}</div>`;
}
function blogCard(b){return `<article class="card blogcard"><h3><a href="#/blog/${esc(b.slug)}">${esc(b.title)}</a></h3><div class="cat">📅 ${esc(b.date)} · Rohit Saini</div><p class="tag" style="-webkit-line-clamp:3">${esc(b.body)}</p><div class="foot"><a class="install" href="#/blog/${esc(b.slug)}">Padho →</a></div></article>`}

function aiToolCard(t){return `<article class="card ai-card"><a class="ai-main" href="${esc(safeUrl(t.url))}" target="_blank" rel="noopener"><span class="app-ic emoji">${esc(t.emoji)}</span><span class="card-text"><span class="name-row"><b>${esc(t.name)}</b><em class="pill-new">FREE</em></span><span class="tag">${esc(t.tag)}</span><span class="meta-line">🤖 ${esc(t.cat)} · ${esc(host({link:t.url}))} ↗</span></span></a><details class="ai-how"><summary>Kaise use karein? 👇</summary><ol>${(t.steps||[]).map(x=>`<li>${esc(x)}</li>`).join('')}</ol><p class="ai-limit">⚠️ Free limit: ${esc(t.limit)}</p><p class="ai-dhyan">🛡️ Dhyan rakho: ${esc(t.dhyan)}</p><a class="btn ai-open" href="${esc(safeUrl(t.url))}" target="_blank" rel="noopener">🌐 Official Website Kholo ↗</a></details></article>`}
function aiToolsPage(){if(!window.TK_AI_TOOLS){const sc=document.createElement('script');sc.src='ai-tools-data.js?v=20261227a';sc.onload=()=>route();document.head.appendChild(sc);return '<p class="note" style="text-align:center;margin:24px 0">🤖 AI Tools load ho rahe hain…</p>'}const tools=window.TK_AI_TOOLS||[];const cats2=[...new Set(tools.map(t=>t.cat))];
 return `${crumbs([['Home','#/'],['AI Tools']])}<div class="sec-head"><div><h2>🤖 Free AI Tools</h2><p>${tools.length} verified free AI websites — card dabao, seedha official website khulegi. Naye tools roz judte hain.</p></div></div>`+
 cats2.map(c=>`<section><div class="sec-head"><div><h2>${esc(c)}</h2></div></div><div class="grid">${tools.filter(t=>t.cat===c).map(aiToolCard).join('')}</div></section>`).join('')+
 `<p class="note" style="text-align:center;margin:18px 0">Sab tools ki official website par jaoge — koi fake link nahi. Free limit har tool ki apni hai, upar sach likha hai.</p>`}
function route(){
 const h=location.hash||'#/';
 const seg=h.startsWith('#/')?h.slice(2).split(/[/?]/)[0]:h.slice(1);
 const navH='#/'+({app:'apps',download:'apps',category:'categories',search:'apps',games:'games','ai-tools':'ai-tools',profile:'profile',wishlist:'wishlist',downloads:'downloads',games:'games',top:'trending',latest:'',kadakstore:'apps',topdl:'trending',trending:'trending'}[seg]??seg);
 $$('.topnav a,.dock a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')===navH||(navH==='#/'&&a.getAttribute('href')==='#/')));
 const rv=$('#routeView'),home=document.querySelector('main');
 const showHome=(anchor)=>{rv.style.display='none';home.style.display='';document.title='TECH KADAK — Kadak Store | Free Apps, Guides aur Tech News | Rohit Saini';
   renderRows();
   if(anchor){const el=document.getElementById(anchor);if(el)setTimeout(()=>el.scrollIntoView({behavior:'smooth'}),30)}else scrollTo({top:0})};
 if(!h.startsWith('#/')){showHome(h.slice(1)==='top'?'':h.slice(1));return}
 const [path,qs]=h.slice(2).split('?');const parts=path.split('/').filter(Boolean);const params=new URLSearchParams(qs||'');
 const page=(html,title)=>{home.style.display='none';rv.style.display='';rv.innerHTML=html;document.title=title||'TECH KADAK — Kadak Store | Free Apps, Guides aur Tech News | Rohit Saini';bind(rv);scrollTo({top:0})};
 if(!parts.length)return showHome('');
 const r=parts[0];let arg=parts[1];try{arg=decodeURIComponent(arg||'')}catch(e){}
 if(r==='apps'){const c0=params.get('cat')||'All Apps';const sort0=params.get('sort')||'new';
   let list=apps.filter(a=>c0==='All Apps'||a.cat===c0);
   if(sort0==='az')list.sort((a,b)=>a.name.localeCompare(b.name));
   else if(sort0==='trending')list=trendingList(apps.length).filter(a=>c0==='All Apps'||a.cat===c0);
   else list.sort((a,b)=>(b.date||'').localeCompare(a.date||''));
   const tab=(v,label)=>`<a class="tab ${sort0===v?'on':''}" href="#/apps?sort=${v}${c0==='All Apps'?'':'&cat='+encodeURIComponent(c0)}">${label}</a>`;
   page(`<div class="d-topbar"><button class="icon-btn" onclick="history.back()" aria-label="Back">←</button><h1 class="page-title">Apps</h1><a class="icon-btn" href="#/search" aria-label="Search">🔍</a></div>
   ${KS_BANNER}
   <div class="tabs">${tab('new','🆕 Naye')}${tab('trending','🔥 Trending')}${tab('az','A–Z')}</div>
   <div class="chips" style="margin-top:10px">${cats.slice(0,16).map(c=>`<a class="chip ${c===c0?'on':''}" href="#/apps?sort=${sort0}${c==='All Apps'?'':'&cat='+encodeURIComponent(c)}">${c==='All Apps'?'All':esc(c)} <b>${c==='All Apps'?apps.length:apps.filter(a=>a.cat===c).length}</b></a>`).join('')}</div>
   <div class="sec-head"><div><h2>Saare ${list.length} Apps</h2><p>${esc(c0)} · ${sort0==='az'?'A–Z':sort0==='trending'?'Trending pehle':'Naye pehle'}</p></div><a class="viewall" href="#/wishlist">Wishlist ♡</a></div>
   <div class="grid" id="appsRouteGrid">${list.slice(0,60).map(a=>card(a)).join('')}</div>
   ${list.length>60?`<button class="btn ghost more" id="appsMoreBtn">Aur Apps Dikhao ↓ (${list.length-60} bache)</button>`:''}`,'All Apps | Tech Kadak');
   let shownApps=60;const mb=$('#appsMoreBtn');
   if(mb)mb.onclick=()=>{const g=$('#appsRouteGrid');g.insertAdjacentHTML('beforeend',list.slice(shownApps,shownApps+60).map(a=>card(a)).join(''));shownApps+=60;bind(g);
     if(shownApps>=list.length)mb.style.display='none';else mb.textContent=`Aur Apps Dikhao ↓ (${list.length-shownApps} bache)`};
   return}
 if(r==='categories')return showHome('categories');
 if(r==='today')return showHome('today');
 if(r==='about')return showHome('about');
 if(r==='contact')return showHome('contact');
 if(r==='app'){const a=bySlug(arg);return page(a?detailPage(a):listPage('😕 App nahi mila','Ye app catalog mein nahi hai',[],[['Home','#/'],['404']]),a?a.name+' — Free Download | Tech Kadak':undefined);}
 if(r==='download'){const a=bySlug(arg);if(!a)return page(listPage('😕 App nahi mila','',[],[['Home','#/'],['404']]));
   page(downloadPage(a),a.name+' Download | Tech Kadak');const go=$('#dlGo');if(go)go.onclick=()=>{clicks[a.slug]=(clicks[a.slug]||0)+1;lsSet('tk-clicks',clicks);
     dlHist=[{slug:a.slug,at:new Date().toISOString()},...dlHist].slice(0,50);lsSet('tk-dl-history',dlHist);
     const st=$('#dlStatus');if(st)st.textContent='✅ Official source khul gaya — wahan se download complete karo. Ye click is device par count ho gaya.'};return}
 if(r==='category'){const c=cats.find(x=>catSlug(x)===arg);if(!c)return page(listPage('😕 Category nahi mili','',[],[['Home','#/'],['404']]));
   return page(listPage(`${catIcon(c)} ${esc(c)} Apps`,'Is category ke saare free apps',apps.filter(a=>a.cat===c).sort((a,b)=>(b.date||'').localeCompare(a.date||'')),[['Home','#/'],['Categories','#/categories'],[c]]),c+' Apps — Free Download | Tech Kadak')}
 if(r==='new')return page(listPage('🆕 New Apps','Sabse naye added apps pehle',[...apps].sort((a,b)=>(b.date||'').localeCompare(a.date||'')).slice(0,60),[['Home','#/'],['New Apps']]));
 if(r==='trending')return page(listPage('🔥 Trending Apps','Download clicks (is device) + naye apps',trendingList(40),[['Home','#/'],['Trending']]));
 if(r==='top'){const t=trendingList(40).filter(a=>clicks[a.slug]);return page(listPage('⬇️ Top Downloads',t.length?'Is device par sabse zyada download-click hue':'Abhi is device par koi download click nahi — trending picks dikha rahe hain',t.length?t:trendingList(20),[['Home','#/'],['Top Downloads']]))}
 if(r==='ai-tools')return page(aiToolsPage(),'Free AI Tools — ChatGPT Alternatives | Tech Kadak');
 if(r==='games')return page(listPage('🎮 Games','Gaming category ke apps',apps.filter(a=>['Gaming','Games'].includes(a.cat)),[['Home','#/'],['Games']]));
 if(r==='search'){page(searchPage(params));const f=$('#searchForm');f.onsubmit=e=>{e.preventDefault();const v=$('#sq').value.trim();
   if(v){searchHist=[v,...searchHist.filter(x=>x!==v)].slice(0,10);lsSet('tk-search-hist',searchHist)}
   location.hash='#/search?q='+encodeURIComponent(v)+'&cat='+encodeURIComponent($('#scat').value)+'&sort='+$('#ssort').value};return}
 if(r==='profile'){const favList=apps.filter(a=>favs.has(a.slug));
   return page(`${crumbs([['Home','#/'],['Profile']])}<section class="detail"><div class="d-head"><img class="app-ic" src="logo-small.jpg" alt="Rauba Bhai"><div><h1>Rohit Saini</h1><div class="cat">👑 Founder, Tech Kadak · @techkadak</div></div></div>
   <div class="d-stats"><div><b>${favList.length}</b><small>Wishlist</small></div><div><b>${dlHist.length}</b><small>Downloads (device)</small></div><div><b>${recent.length}</b><small>Recently Viewed</small></div><div><b>${apps.length}</b><small>Free Apps</small></div></div>
   <div class="d-actions"><a class="btn" href="#/wishlist">❤️ Meri Wishlist</a><a class="btn ghost" href="rohit-saini.html">👑 Founder Profile</a><a class="btn ghost" href="#/about">ℹ️ About</a><a class="btn ghost" href="#/contact">💬 Contact</a></div></section>
   ${favList.length?`<section><div class="sec-head"><div><h2>❤️ Wishlist</h2></div></div><div class="grid">${favList.map(card).join('')}</div></section>`:''}`,'Profile | Tech Kadak')}
 if(r==='wishlist'){const favList=apps.filter(a=>favs.has(a.slug));
   return page(`${crumbs([['Home','#/'],['Wishlist']])}<div class="sec-head"><div><h2>❤️ Meri Wishlist</h2><p>${favList.length} saved apps · is device par save hote hain</p></div></div>
   <div class="grid">${favList.map(card).join('')||'<div class="empty">Wishlist khaali hai. Kisi app par ♡ dabao.</div>'}</div>
   ${dlHist.length?`<section><div class="sec-head"><div><h2>⬇️ Download History (is device)</h2></div></div><div class="grid">${[...new Set(dlHist.map(d=>d.slug))].map(bySlug).filter(Boolean).map(card).join('')}</div></section>`:''}`)}
 if(r==='downloads'){const dl=[...new Set(dlHist.map(d=>d.slug))].map(bySlug).filter(Boolean);
   return page(`${crumbs([['Home','#/'],['Downloads']])}${KS_BANNER}<div class="sec-head" style="margin-top:18px"><div><h2>⬇️ Mere Downloads</h2><p>${dl.length?dl.length+' apps is device se download kiye':'Abhi is device par koi download nahi — trending apps dekho'}</p></div></div>
   <div class="grid">${(dl.length?dl:trendingList(10)).map(a=>card(a)).join('')}</div>`,'Downloads | Tech Kadak')}
 if(r==='blog'&&!arg)return page(`${crumbs([['Home','#/'],['Blog']])}<div class="sec-head"><div><h2>📰 Blog & App News</h2></div></div><div class="grid">${BLOG.map(blogCard).join('')}</div>`);
 if(r==='blog'){const b=BLOG.find(x=>x.slug===arg);return page(b?`${crumbs([['Home','#/'],['Blog','#/blog'],[b.title]])}<section class="detail"><h1>${esc(b.title)}</h1><p class="cat">📅 ${esc(b.date)} · Rohit Saini, Founder Tech Kadak</p><p>${esc(b.body)}</p><div class="d-actions"><a class="btn" href="#/apps">Apps Dekho →</a><a class="btn ghost" href="#/blog">← Saare Posts</a></div></section>`:listPage('😕 Post nahi mila','',[],[['Home','#/'],['404']]),b?b.title+' | Tech Kadak':undefined)}
 return page(listPage('😕 404 — Page nahi mila','Home se shuru karo',[],[['Home','#/'],['404']]));
}
/* home extra rows + blog */
const _renderRows=renderRows;
renderRows=function(){_renderRows();
 const tg=$('#trendGrid');if(tg){tg.innerHTML=trendingList(6).map(bigCard).join('');bind(tg)}
 const tp=$('#topGrid');if(tp){const t=trendingList(12).filter(a=>clicks[a.slug]);tp.innerHTML=(t.length?t:trendingList(6)).slice(0,6).map((a,i)=>card(a,i+1)).join('');bind(tp);
   if(!t.length)$('#topMeta').textContent='Abhi clicks nahi — trending picks dikha rahe hain'}
 const rg=$('#recentGrid');if(rg){const rl=recent.map(bySlug).filter(Boolean);$('#recentSec').style.display=rl.length?'':'none';rg.innerHTML=rl.map(card).join('');bind(rg)}
 const bg=$('#blogGrid');if(bg)bg.innerHTML=BLOG.slice(0,4).map(blogCard).join('');
};
renderAll();route();
addEventListener('hashchange',route);
document.addEventListener('click',e=>{const sh=e.target.closest('#dShare,#dShare2');if(!sh)return;
 const url=location.href;try{navigator.share?navigator.share({title:document.title,url}):(navigator.clipboard.writeText(url),toast('🔗 Link copy ho gaya'))}catch(err){}});

/* winter ticker + snowfall */
(function(){
 const heads=['👑 <b>Rohit Saini</b> — Founder, Tech Kadak','🆕 New Arrivals roz judte hain','📱 Roz naye free open-source apps','⬇️ Har app ka official download link yahi','🤖 AI Tools tab live hai','🎮 Free games bhi milenge','📰 Blog mein Hinglish guides roz','⭐ Editor Picks check karo','🔥 Trending apps dekho','💚 Koi mod/cracked app nahi, sab safe','📸 Instagram @techkadak par roz reel','✈️ Telegram par daily apps','👑 Kadak Store app bhi download karo','🆕 Aaj ke naye apps neeche dekho'];
 const tr=document.getElementById('tickerTrack');
 if(tr){const html=heads.map(h=>`<span>${h}</span>`).join('<span>❄️</span>');tr.innerHTML=html+'<span>❄️</span>'+html+'<span>❄️</span>'}
})();
let snowRAF=null;
function startSnow(){
 const old=document.getElementById('snowCanvas');if(old)old.remove();
 if(snowRAF)cancelAnimationFrame(snowRAF);
 if(document.documentElement.dataset.theme!=='winter')return;
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const c=document.createElement('canvas');c.id='snowCanvas';document.body.appendChild(c);
 const x=c.getContext('2d');let W,H,flakes=[];
 function size(){W=c.width=innerWidth;H=c.height=innerHeight}
 size();addEventListener('resize',size);
 const N=Math.min(36,Math.floor(innerWidth/12));
 for(let i=0;i<N;i++)flakes.push({x:Math.random()*innerWidth,y:Math.random()*innerHeight,r:1+Math.random()*2.6,s:.35+Math.random()*1.1,d:Math.random()*6.28});
 function draw(){if(document.hidden){snowRAF=requestAnimationFrame(draw);return}
  x.clearRect(0,0,W,H);x.fillStyle='rgba(255,255,255,.9)';
  for(const f of flakes){f.y+=f.s;f.d+=.008;f.x+=Math.sin(f.d)*.45;if(f.y>H+6){f.y=-6;f.x=Math.random()*W}if(f.x>W+6)f.x=-6;if(f.x<-6)f.x=W+6;x.beginPath();x.arc(f.x,f.y,f.r,0,6.29);x.fill()}
  snowRAF=requestAnimationFrame(draw)}
 draw();
}
startSnow();
