'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const apps=window.TK_APPS||[],LATEST=window.TK_LATEST||{};
const latestDate=apps.reduce((m,a)=>a.date>m?a.date:m,'');
let favs=new Set(JSON.parse(localStorage.getItem('tk-favs')||'[]'));
let cat='All Apps',query='',sort='new',shown=24;
const CAT_ICON={'All Apps':'📱',Tools:'🔧',AI:'🤖','AI Tools':'🤖',Gaming:'🎮',Games:'🎮',Video:'🎬',Media:'🎵',Music:'🎧',Audio:'🔊',Customization:'🎨',Launcher:'🚀',Wallpaper:'🖼️',Photo:'📷','Photo Editor':'🪄',Camera:'📸',Browser:'🌐',Security:'🛡️',Privacy:'🔒',Files:'🗂️','File Manager':'🗂️',Download:'⬇️',Downloader:'⬇️',Productivity:'⚡',Notes:'📝',Developer:'💻',Store:'👑','Tech Kadak':'👑',Social:'💬',Messaging:'💬',Email:'✉️',Maps:'🗺️',Health:'❤️',Fitness:'🏃',Education:'📚',Study:'📚',Books:'📖',Reading:'📖',Finance:'💰',Weather:'🌦️',Keyboard:'⌨️',Gallery:'🖼️',Photos:'🖼️',Art:'🎨',Creator:'🎥','Creator Tools':'🎥'};
const catIcon=c=>CAT_ICON[c]||'📦';
function iconHTML(a){return a.icon?`<img class="app-ic" src="${esc(a.icon)}" alt="${esc(a.name)} icon" loading="lazy" decoding="async" onerror="this.outerHTML='<span class=\\'app-ic emoji\\'>${esc(a.emoji||'📱')}</span>'">`:`<span class="app-ic emoji">${esc(a.emoji||'📱')}</span>`}
function host(a){try{return new URL(a.link).hostname.replace('www.','')}catch(e){return ''}}
function card(a){
 const isNew=a.date===latestDate;
 return `<article class="card">${isNew?'<span class="newbadge">👑 NEW</span>':''}
 <div class="top">${iconHTML(a)}<div style="min-width:0"><h3>${esc(a.name)}</h3><div class="cat">${catIcon(a.cat)} ${esc(a.cat)}</div></div></div>
 <p class="tag">${esc(a.tag||a.desc||'')}</p>
 <div class="meta"><span class="free">✓ FREE</span><span>${esc((host(a)||'Official').replace(/\.com$/,''))}</span>${a.date?`<span>${esc(a.date.slice(8,10)+'/'+a.date.slice(5,7))}</span>`:''}</div>
 <div class="foot">${a.link?`<a class="install" href="${esc(a.link)}" target="_blank" rel="noopener">⬇ Install</a>`:'<span class="install off">Link jald</span>'}
 <button class="fav ${favs.has(a.slug)?'on':''}" data-fav="${esc(a.slug)}" aria-label="Favorite">${favs.has(a.slug)?'♥':'♡'}</button>
 <button class="fav" data-open="${esc(a.slug)}" aria-label="Details">›</button></div></article>`;
}
function bind(root){root.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>openApp(b.dataset.open));
 root.querySelectorAll('[data-fav]').forEach(b=>b.onclick=()=>{const s=b.dataset.fav;favs.has(s)?favs.delete(s):favs.add(s);localStorage.setItem('tk-favs',JSON.stringify([...favs]));toast(favs.has(s)?'❤️ Favorites mein add ho gaya':'Favorites se hat gaya');renderAll(false)});}
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('on'),2200)}
/* categories */
const cats=['All Apps',...[...new Set(apps.map(a=>a.cat))].sort((x,y)=>apps.filter(a=>a.cat===y).length-apps.filter(a=>a.cat===x).length)];
function renderCats(){
 $('#catTiles').innerHTML=cats.slice(0,14).map(c=>`<button class="tile ${c===cat?'on':''}" data-cat="${esc(c)}"><span>${catIcon(c)}</span>${esc(c)}<br><small>${c==='All Apps'?apps.length:apps.filter(a=>a.cat===c).length} apps</small></button>`).join('');
 $('#chips').innerHTML=cats.map(c=>`<button class="chip ${c===cat?'on':''}" data-cat="${esc(c)}">${catIcon(c)} ${esc(c)}</button>`).join('');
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
 $('#latestGrid').innerHTML=latest.map(card).join('');bind($('#latestGrid'));
 if(LATEST.title)$('#latestMeta').textContent=`"${LATEST.title}" · ${LATEST.date||''} · Reel ke saare apps seedha yahin se download karo ↓`;
 if(LATEST.url)$('#latestPostLink').href=LATEST.url;
 const today=[...apps].filter(a=>a.cat!=='Tech Kadak').sort((a,b)=>(b.date||'').localeCompare(a.date||'')).slice(0,10);
 $('#todayGrid').innerHTML=today.map(card).join('');bind($('#todayGrid'));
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
 <div style="display:flex;gap:10px;margin-top:20px;flex-wrap:wrap">${a.link?`<a class="btn" style="flex:1" href="${esc(a.link)}" target="_blank" rel="noopener">⬇ Official Download</a>`:''}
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
 sg.innerHTML=hits.map(a=>`<button data-open="${esc(a.slug)}">${a.icon?`<img src="${esc(a.icon)}" alt="" onerror="this.remove()">`:''}<span>${esc(a.name)}<br><small style="color:var(--muted)">${esc(a.cat)}</small></span></button>`).join('');
 sg.classList.toggle('on',hits.length>0);bind(sg);
});
q.addEventListener('keydown',e=>{if(e.key==='Enter'){$('#suggest').classList.remove('on');$('#apps').scrollIntoView({behavior:'smooth'})}});
document.addEventListener('click',e=>{if(!e.target.closest('.searchbox'))$('#suggest').classList.remove('on')});
$('#searchBtn').onclick=()=>{window.scrollTo({top:0,behavior:'smooth'});setTimeout(()=>q.focus(),350)};
$('#sortSel').onchange=e=>{sort=e.target.value;renderApps()};
$('#moreBtn').onclick=()=>{shown+=24;renderApps()};
/* theme */
function syncTheme(){const l=document.documentElement.dataset.theme==='light';$('#themeBtn').textContent=l?'☀️':'🌙';document.querySelector('meta[name=theme-color]').content=l?'#f3f7ee':'#050705'}
$('#themeBtn').onclick=()=>{const next=document.documentElement.dataset.theme==='light'?'dark':'light';document.documentElement.dataset.theme=next;localStorage.setItem('tk-theme',JSON.stringify(next));syncTheme();toast(next==='light'?'☀️ Light mode on':'🌙 Dark mode on')};
syncTheme();
/* misc */
$('#statApps').textContent=apps.length;$('#statCats').textContent=cats.length-1;$('#year').textContent=new Date().getFullYear();
const toTop=$('#toTop');addEventListener('scroll',()=>toTop.classList.toggle('on',scrollY>700),{passive:true});
toTop.onclick=()=>scrollTo({top:0,behavior:'smooth'});
$$('.dock a').forEach(a=>a.onclick=()=>{$$('.dock a').forEach(x=>x.classList.remove('on'));a.classList.add('on')});
renderAll();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
