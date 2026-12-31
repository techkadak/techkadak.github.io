#!/usr/bin/env node
/* Tech Kadak SEO prerender: data.js se static app/category pages + real-URL sitemap.
   Naya app data.js mein jodne ke baad chalao: node tools/generate-seo.js
   Hash routes (#/app/...) Google alag page ki tarah index nahi karta, isliye ye pages. */
const fs=require('fs'),path=require('path'),vm=require('vm');
const ROOT=path.join(__dirname,'..'),BASE='https://techkadak.co.in';
const ctx={window:{}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT,'data.js'),'utf8'),ctx);
const apps=ctx.window.TK_APPS,latest=ctx.window.TK_LATEST||{apps:[]};
const esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const catSlug=c=>c.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const trunc=(s,n)=>s.length<=n?s:s.slice(0,n-1).replace(/\s+\S*$/,'')+'…';
const cats=[...new Set(apps.map(a=>a.cat))].sort();
const byDate=[...apps].sort((a,b)=>(b.date||'').localeCompare(a.date||''));
const ADS=`<meta name="google-adsense-account" content="ca-pub-2004047562046625">\n<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2004047562046625" crossorigin="anonymous"></script>\n<!-- Google tag (gtag.js) -->\n<script async src="https://www.googletagmanager.com/gtag/js?id=G-LV48S62J2P"></script>\n<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-LV48S62J2P');</script>`;
const GTM_HEAD=`<!-- Google Tag Manager -->
<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-WX9TS6T8');</script>
<!-- End Google Tag Manager -->`;
const GTM_BODY=`<!-- Google Tag Manager (noscript) -->
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-WX9TS6T8"
height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
<!-- End Google Tag Manager (noscript) -->`;
function head({title,desc,url,img,type='website',ld}){
 return `<!DOCTYPE html>\n<html lang="hi">\n<head>\n<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">\n<title>${esc(title)}</title>\n<meta name="description" content="${esc(desc)}">\n<meta name="robots" content="index,follow,max-image-preview:large">\n<meta name="author" content="Rohit Saini">\n<link rel="canonical" href="${url}">\n<meta property="og:title" content="${esc(title)}">\n<meta property="og:description" content="${esc(desc)}">\n<meta property="og:type" content="${type}"><meta property="og:url" content="${url}">\n<meta property="og:site_name" content="Tech Kadak by Rohit Saini">\n<meta property="og:image" content="${esc(img||BASE+'/banner.jpg')}">\n<meta name="twitter:card" content="summary_large_image">\n<meta name="twitter:title" content="${esc(title)}">\n<meta name="twitter:description" content="${esc(desc)}">\n<meta name="twitter:image" content="${esc(img||BASE+'/banner.jpg')}">\n<meta name="theme-color" content="#050705">\n<link rel="icon" href="/logo.jpg" type="image/jpeg">\n<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@700;800&family=Nunito:wght@600;700;800;900&display=swap" rel="stylesheet">\n<style>html{background:#050705}html[data-theme="light"]{background:#f3f7ee}html[data-theme="premium"]{background:#120826}</style><script>try{var t=JSON.parse(localStorage.getItem("tk-theme")||'"dark"');if(["dark","light","premium"].indexOf(t)<0)t="dark";document.documentElement.dataset.theme=t}catch(e){}</script>\n<link rel="stylesheet" href="/seo.css?v=4">\n${ADS}\n${GTM_HEAD}\n${ld?`<script type="application/ld+json">${JSON.stringify(ld)}</script>\n`:''}</head>\n<body>\n${GTM_BODY}\n<header class="bar"><a class="brand" href="/"><img src="/logo-small.jpg" alt="Tech Kadak" width="44" height="44"><span class="brand-text"><span>TECH&nbsp;<span>KADAK</span></span><span class="founder-line">👑 Founder: <b>Rohit Saini</b> · Roz free apps</span></span></a><form class="head-search" action="/apps.html" method="get" role="search"><span>🔍</span><input name="q" type="search" placeholder="Apps, categories dhundho…" aria-label="App search"><span class="search-count">${apps.length} FREE</span></form><nav><a href="/">Home</a><a href="/apps.html">Saare Apps</a><a href="/compare/">Compare</a><a href="/ai-tools.html">AI Tools</a><a href="/blog/">Blog</a><a href="/categories.html">Categories</a><a href="/rohit-saini.html">Rohit Saini</a></nav></header>\n<main class="wrap">\n`;
}
const foot=`</main>\n<footer class="wrap foot"><p>© Tech Kadak · <a href="/rohit-saini.html">Rohit Saini, Founder</a> · Roz free aur open-source Android apps, official download links aur Hinglish guides.</p><p><a href="/apps.html">Saare Free Apps</a> · <a href="/compare/">App Comparisons</a> · <a href="/blog/">Blog &amp; Guides</a> · <a href="/categories.html">Categories</a> · <a href="/privacy.html">Privacy</a> · <a href="/contact.html">Contact</a> · <a href="https://www.instagram.com/techkadak/" rel="noopener">Instagram @techkadak</a> · <a href="https://t.me/techkadak" rel="noopener">Telegram</a> · <a href="https://www.youtube.com/@techkadak" rel="noopener">YouTube</a></p></footer>\n<nav class="dock" aria-label="Main"><a href="/"><i>🏠</i>Home</a><a href="/apps.html"><i>▦</i>Apps</a><a href="/categories/gaming.html"><i>🎮</i>Games</a><a href="/#/wishlist"><i>🤍</i>Favorites</a><a href="/#/downloads"><i>⬇️</i>Downloads</a></nav>\n</body></html>\n`;
const card=a=>`<a class="card" data-trending="${a.trending?1:0}" href="/apps/${a.slug}.html">${a.icon?`<img src="${esc(a.icon)}" alt="${esc(a.name)} icon" width="52" height="52" loading="lazy">`:`<span class="emo">${esc(a.emoji||'📱')}</span>`}<span class="card-text"><b>${esc(a.name)}</b><small class="meta-line">${esc(a.cat)} · ${esc(srcLabel(a))}${a.date?' · '+esc(a.date):''}</small><small class="tag-line">${esc(a.tag||a.cat)}</small></span><span class="get-pill">GET</span></a>`;
const crumbs=items=>`<nav class="crumbs" aria-label="Breadcrumb">${items.map((c,i)=>c[1]?`<a href="${c[1]}">${esc(c[0])}</a>`:`<span aria-current="page">${esc(c[0])}</span>`).join(' › ')}</nav>`;
const srcLabel=a=>{try{const h=new URL(a.link).hostname;if(h.includes('github'))return'GitHub';if(h.includes('f-droid'))return'F-Droid';return h.replace('www.','')}catch(e){return'Official'}};
const KS_BANNER=`<section class="ks-install" aria-label="KadakStore app install"><img src="/logo-small.jpg" alt="KadakStore app" width="56" height="56"><div><h2>📱 KadakStore App Install Karo</h2><p>Saare apps ek app mein · v3.23.0 · 211 MB · bilkul FREE</p></div><a class="ks-btn" href="https://github.com/techkadak/kadakstore-oss/releases/latest" target="_blank" rel="noopener">INSTALL</a></section>`;
const bcLd=items=>({"@type":"BreadcrumbList","itemListElement":items.map((c,i)=>({"@type":"ListItem","position":i+1,"name":c[0],...(c[1]?{"item":BASE+c[1]}:{})}))});

/* ---- app pages ---- */
for(const a of apps){
 const url=`${BASE}/apps/${a.slug}.html`;
 const title=trunc(`${a.name} Download Free — ${a.tag||a.cat} | Tech Kadak`,70);
 const desc=trunc(`${a.name}: ${a.desc} Official download link aur Hinglish guide Tech Kadak par, bilkul free.`,155);
 const similar=apps.filter(x=>x.cat===a.cat&&x.slug!==a.slug).slice(0,6);
 const fresh=byDate.filter(x=>x.slug!==a.slug).slice(0,6);
 const ld={"@context":"https://schema.org","@graph":[
  {"@type":"SoftwareApplication","name":a.name,"description":a.desc,"applicationCategory":a.cat,"operatingSystem":"Android","url":url,
   ...(a.icon?{"image":a.icon}:{}),...(a.link?{"downloadUrl":a.link}:{}),
   "offers":{"@type":"Offer","price":"0","priceCurrency":"INR"},
   "author":{"@type":"Person","@id":BASE+"/#rohit-saini","name":"Rohit Saini","url":BASE+"/rohit-saini.html"},
   "publisher":{"@type":"Organization","name":"Tech Kadak","url":BASE+"/"}},
  bcLd([['Home','/'],['Apps','/apps.html'],[a.cat,`/categories/${catSlug(a.cat)}.html`],[a.name]])]};
 const faq=[
  [`Kya ${a.name} free hai?`,`Haan, ${a.name} Tech Kadak par free listed hai. Download hamesha official source se hi karo — upar diya gaya button seedha official page par le jata hai.`],
  [`${a.name} kya karta hai?`,a.desc],
  ...(a.limit?[[`${a.name} ki limit kya hai?`,a.limit]]:[])];
 let h=head({title,desc,url,img:a.icon,ld});
 h+=crumbs([['Home','/'],['Apps','/apps.html'],[a.cat,`/categories/${catSlug(a.cat)}.html`],[a.name]]);
 h+=`<article class="detail"><div class="dhead">${a.icon?`<img class="bigicon" src="${esc(a.icon)}" alt="${esc(a.name)} app icon" width="96" height="96">`:`<span class="bigemo">${esc(a.emoji||'📱')}</span>`}<div><h1>${esc(a.name)} Download Free</h1><p class="meta"><a href="/categories/${catSlug(a.cat)}.html">${esc(a.cat)}</a> · ${esc(srcLabel(a))}${a.date?' · '+esc(a.date):''}</p><div class="pills"><span class="pill">✓ FREE</span><span class="pill">Official Link</span><span class="pill">No Mod</span></div></div></div>`;
 h+=a.link?`<p><a class="btn" href="${esc(a.link)}" target="_blank" rel="noopener nofollow">⬇ DOWNLOAD — Official ${esc(srcLabel(a))} Se</a></p>`:`<p class="note">Is app ka official download link jald add hoga. Tab tak <a href="/categories/${catSlug(a.cat)}.html">${esc(a.cat)} ke dusre free apps</a> dekho.</p>`;
 h+=`<div class="box"><h2>Ye app kya karta hai?</h2><p><b>${esc(a.tag||'')}</b></p><p>${esc(a.desc)}</p></div>`;
 if(a.guide&&a.guide.length)h+=`<div class="box"><h2>📖 Hinglish Guide — Step by Step</h2><ol>${a.guide.map(g=>`<li>${esc(g)}</li>`).join('')}</ol></div>`;
 if(a.limit)h+=`<div class="box limit-box"><h2>⚠️ Sach Sun Lo — Limit</h2><p>${esc(a.limit)}</p></div>`;
 h+=`<h2>Aksar poochhe jaane wale sawaal</h2>${faq.map(f=>`<h3>${esc(f[0])}</h3><p>${esc(f[1])}</p>`).join('')}`;
 h+=`<p class="note">Ye page <a href="/rohit-saini.html">Rohit Saini</a> ke Tech Kadak par hai — roz free aur open-source Android apps simple Hinglish mein. App ka interactive page: <a href="/#/app/${a.slug}">Tech Kadak store mein ${esc(a.name)} kholo</a>.</p></article>`;
 h+=KS_BANNER;
 if(similar.length)h+=`<section><h2>Isi Category Ke Apps</h2><div class="grid">${similar.map(card).join('')}</div></section>`;
 h+=`<section><h2>🆕 Top New Apps</h2><div class="grid">${fresh.map(card).join('')}</div></section>`;
 h+=foot;
 fs.writeFileSync(path.join(ROOT,'apps',a.slug+'.html'),h);
}

/* ---- category pages ---- */
for(const c of cats){
 const list=apps.filter(a=>a.cat===c),url=`${BASE}/categories/${catSlug(c)}.html`;
 const title=trunc(`Free ${c} Android Apps (${list.length}) — Download | Tech Kadak`,70);
 let desc=`${list.length} free ${c} Android apps official download links aur Hinglish guides ke saath: ${list.slice(0,5).map(a=>a.name).join(', ')} aur bhi.`; if(desc.length<125)desc+=' Roz naye free apps Tech Kadak par, bina mod ya cracked app ke.'; desc=trunc(desc,155);
 const ld={"@context":"https://schema.org","@graph":[
  {"@type":"CollectionPage","name":title,"description":desc,"url":url,
   "mainEntity":{"@type":"ItemList","numberOfItems":list.length,"itemListElement":list.map((a,i)=>({"@type":"ListItem","position":i+1,"name":a.name,"url":`${BASE}/apps/${a.slug}.html`}))}},
  bcLd([['Home','/'],['Categories','/categories.html'],[c]])]};
 let h=head({title,desc,url,ld});
 h+=crumbs([['Home','/'],['Categories','/categories.html'],[c]]);
 h+=`<h1>Free ${esc(c)} Android Apps</h1><p>Tech Kadak par ${list.length} ${esc(c)} apps hain — sab free, sabke official download links aur Hinglish guides ke saath. Koi mod ya cracked app nahi.</p>${KS_BANNER}<div class="grid">${list.map(card).join('')}</div>`;
 h+=`<section><h2>Dusri categories</h2><p class="links">${cats.filter(x=>x!==c).slice(0,20).map(x=>`<a href="/categories/${catSlug(x)}.html">${esc(x)}</a>`).join(' · ')}</p></section>`;
 h+=foot;
 fs.writeFileSync(path.join(ROOT,'categories',catSlug(c)+'.html'),h);
}

/* ---- apps.html + categories.html ---- */
{
 const url=BASE+'/apps.html';
 const title=`Saare ${apps.length} Free Android Apps — Official Download Links | Tech Kadak`;
 const desc=trunc(`${apps.length} free aur open-source Android apps ek jagah — official download links, Hinglish guides, ${cats.length} categories. Roz naye apps Tech Kadak par.`,155);
 const ld={"@context":"https://schema.org","@graph":[
  {"@type":"CollectionPage","name":title,"description":desc,"url":url,
   "mainEntity":{"@type":"ItemList","numberOfItems":apps.length,"itemListElement":byDate.map((a,i)=>({"@type":"ListItem","position":i+1,"name":a.name,"url":`${BASE}/apps/${a.slug}.html`}))}},
  bcLd([['Home','/'],['Saare Apps']])]};
 let h=head({title,desc,url,ld});
 h+=crumbs([['Home','/'],['Saare Apps']]);
 h+=`<h1>Saare ${apps.length} Apps</h1><p>Har app ka official download link aur Hinglish guide. Category se chuno: <a href="/categories.html">${cats.length} categories</a>.</p>${KS_BANNER}<div class="tabs"><a class="tab" data-sort="new" href="/apps.html?sort=new">🆕 Naye</a><a class="tab" data-sort="trending" href="/apps.html?sort=trending">🔥 Trending</a><a class="tab" data-sort="az" href="/apps.html?sort=az">A–Z</a></div><input id="q" type="search" placeholder="App search karo…" aria-label="App search" style="width:100%;padding:14px;border-radius:999px;border:1px solid rgba(182,255,46,.35);background:rgba(255,255,255,.08);color:inherit;font-size:16px;margin:12px 0"><div class="grid" id="all">${byDate.map(card).join('')}</div>`;
 h+=`<script>var q=document.getElementById('q'),all=document.getElementById('all'),cards=[].slice.call(all.querySelectorAll('.card'));function f(v){v=v.toLowerCase();cards.forEach(function(c){c.style.display=c.textContent.toLowerCase().indexOf(v)>-1?'':'none'})}q.addEventListener('input',function(){f(q.value)});var sp=new URLSearchParams(location.search),p=sp.get('q'),sort=sp.get('sort')||'new';document.querySelectorAll('.tab').forEach(function(t){t.classList.toggle('on',t.dataset.sort===sort)});if(sort==='az'){cards.sort(function(a,b){return a.querySelector('b').textContent.localeCompare(b.querySelector('b').textContent)});cards.forEach(function(c){all.appendChild(c)})}if(sort==='trending'){cards.sort(function(a,b){return (b.dataset.trending||0)-(a.dataset.trending||0)});cards.forEach(function(c){all.appendChild(c)})}if(p){q.value=p;f(p)}</script>`;
 h+=foot;
 fs.writeFileSync(path.join(ROOT,'apps.html'),h);
}
{
 const url=BASE+'/categories.html';
 const title=`${cats.length} App Categories — Free Android Apps | Tech Kadak`;
 const desc=trunc(`Tools, AI, Music, Video, Gaming aur ${cats.length} categories mein ${apps.length} free Android apps official download links ke saath.`,155);
 let h=head({title,desc,url,ld:{"@context":"https://schema.org","@graph":[{"@type":"CollectionPage","name":title,"description":desc,"url":url},bcLd([['Home','/'],['Categories']])]}});
 h+=crumbs([['Home','/'],['Categories']]);
 h+=`<h1>App Categories</h1><p>${cats.length} categories, ${apps.length} free apps. Apni pasand chuno:</p>${KS_BANNER}<div class="grid">${cats.map(c=>`<a class="card" href="/categories/${catSlug(c)}.html"><span class="emo">🗂️</span><span><b>${esc(c)}</b><small>${apps.filter(a=>a.cat===c).length} free apps</small></span></a>`).join('')}</div>`;
 h+=foot;
 fs.writeFileSync(path.join(ROOT,'categories.html'),h);
}

/* ---- sitemap: sirf real URLs, hash routes nahi ---- */
const today=new Date().toISOString().slice(0,10);
const urls=[
 [`${BASE}/`,today,'1.0'],[`${BASE}/apps.html`,today,'0.9'],[`${BASE}/ai-tools.html`,today,'0.9'],[`${BASE}/categories.html`,today,'0.8'],
 [`${BASE}/rohit-saini.html`,today,'0.9'],[`${BASE}/about.html`,today,'0.6'],[`${BASE}/privacy.html`,today,'0.3'],
 [`${BASE}/terms.html`,today,'0.3'],[`${BASE}/contact.html`,today,'0.4'],
 [`${BASE}/blog/`,today,'0.8'],[`${BASE}/compare/`,today,'0.8'],
 ...(fs.existsSync(path.join(ROOT,'compare'))?fs.readdirSync(path.join(ROOT,'compare')).filter(f=>f.endsWith('.html')&&f!=='index.html').sort().map(f=>[`${BASE}/compare/${f}`,today,'0.8']):[]),
 ...(fs.existsSync(path.join(ROOT,'blog'))?fs.readdirSync(path.join(ROOT,'blog')).filter(f=>f.endsWith('.html')&&f!=='index.html'&&!fs.readFileSync(path.join(ROOT,'blog',f),'utf8').includes('noindex')).sort().map(f=>[`${BASE}/blog/${f}`,today,'0.7']):[]),
 ...cats.map(c=>[`${BASE}/categories/${catSlug(c)}.html`,today,'0.7']),
 ...apps.map(a=>[`${BASE}/apps/${a.slug}.html`,a.date||today,'0.8'])];
fs.writeFileSync(path.join(ROOT,'sitemap.xml'),
 `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`+
 urls.map(u=>`<url><loc>${u[0]}</loc><lastmod>${u[1]}</lastmod><priority>${u[2]}</priority></url>`).join('\n')+
 `\n</urlset>\n`);
console.log(`apps=${apps.length} cats=${cats.length} sitemap=${urls.length} latest=${(latest.apps||[]).length}`);

/* ---- catalog.json bhi saath regenerate karo (KadakStore app ka data) ---- */
require('child_process').execFileSync(process.execPath,[path.join(__dirname,'generate-catalog.js')],{stdio:'inherit'});
