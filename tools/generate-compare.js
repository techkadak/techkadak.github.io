#!/usr/bin/env node
/* Tech Kadak comparison pages: catalog ke asli apps par "X vs Y" pages.
   Chalao: node tools/generate-compare.js  (phir node tools/generate-seo.js sitemap ke liye)
   Data hamesha data.js se aata hai — fake rating/price kabhi nahi. */
const fs=require('fs'),path=require('path'),vm=require('vm');
const ROOT=path.join(__dirname,'..'),BASE='https://techkadak.co.in';
const ctx={window:{}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT,'data.js'),'utf8'),ctx);
const apps=ctx.window.TK_APPS,bySlug=Object.fromEntries(apps.map(a=>[a.slug,a]));
const esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const trunc=(s,n)=>s.length<=n?s:s.slice(0,n-1).replace(/\s+\S*$/,'')+'…';

/* slugA, slugB, topic, verdictA (kiske liye A best), verdictB, final salah */
const PAIRS=[
['joplin','obsidian','Notes App','Free sync chahiye aur notes har device par chahiye','Notes ko aapas mein jodkar dusra dimaag (knowledge graph) banana hai','Roz ke notes + free sync ke liye Joplin, gehri padhai/research ke liye Obsidian.'],
['bitwarden','keepassdx','Password Manager','Saare device par auto sync chahiye, bina jhanjhat','Password cloud par bilkul nahi rakhna, pura offline chahiye','Aam user ke liye Bitwarden aasan hai; privacy mein zero-compromise chahiye to KeePassDX.'],
['newpipe','libretube','YouTube Bina Ads','Halka, tez aur seedha simple experience chahiye','Privacy sabse upar hai, bina Google account subscription chahiye','Speed aur simplicity ke liye NewPipe, privacy-first soch ke liye LibreTube. Dono mein login sync nahi hota — ye limit pehle jaan lo.'],
['lawnchair','niagara-launcher','Launcher','Pixel jaisa look aur khoob customization chahiye','Ek haath se chalne wali saaf-suthri minimal home screen chahiye','Customization walo ke liye Lawnchair, minimal walo ke liye Niagara.'],
['heliboard','openboard','Keyboard','Private keyboard ke saath custom layout aur naye updates chahiye','100% FOSS, zero tracking, bilkul simple keyboard chahiye','Zyadatar logo ke liye HeliBoard behtar hai kyunki active development hai; OpenBoard unke liye jo sabse simple chahte hain.'],
['ironfox','fennec','Private Browser','Tracking protection ke saath tez, ready-to-use browser chahiye','Firefox ke add-ons aur sync ke saath telemetry-free build chahiye','Privacy ready-made chahiye to IronFox, Firefox sync/add-ons chahiye to Fennec.'],
['fossify-gallery','aves-libre','Gallery App','Bina ads gallery, editor, recycle bin aur app lock chahiye','Har format (TIFF, SVG, motion photo, 360°) kholna hai','Roz ki photo gallery ke liye Fossify, power-user/metadata ke liye Aves Libre.'],
['fossify-file-manager','material-files','File Manager','Halka, private, bina ads file manager chahiye','NAS/server aur root browsing jaisi power chahiye','Aam use ke liye Fossify File Manager, power-user ke liye Material Files.'],
['auxio','fossify-music-player','Offline Music Player','Phone ke gaano ke liye saaf, sundar design chahiye','Equalizer, playlist aur sleep timer chahiye','Design pasand hai to Auxio, features chahiye to Fossify Music Player. Dono sirf local files chalate hain, online streaming nahi.'],
['seal','ytdlnis','Video Downloader','Link daalo, download karo — simple chahiye','Playlist, format, SponsorBlock jaisi full power chahiye','Simple kaam ke liye Seal, full control ke liye YTDLnis. Sirf apna ya free content download karo — copyright ka dhyaan rakho.']];

const ADS=`<meta name="google-adsense-account" content="ca-pub-2004047562046625">\n<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2004047562046625" crossorigin="anonymous"></script>\n<!-- Google tag (gtag.js) -->\n<script async src="https://www.googletagmanager.com/gtag/js?id=G-LV48S62J2P"></script>\n<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-LV48S62J2P');</script>`;
const GTM_HEAD=`<!-- Google Tag Manager -->\n<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','GTM-WX9TS6T8');</script>\n<!-- End Google Tag Manager -->`;
const GTM_BODY=`<!-- Google Tag Manager (noscript) -->\n<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-WX9TS6T8" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>\n<!-- End Google Tag Manager (noscript) -->`;
const foot=`</main>\n<footer class="wrap foot"><p>© Tech Kadak · <a href="/rohit-saini.html">Rohit Saini, Founder</a> · Roz free aur open-source Android apps, official download links aur Hinglish guides.</p><p><a href="/apps.html">Saare Free Apps</a> · <a href="/compare/">App Comparisons</a> · <a href="/blog/">Blog &amp; Guides</a> · <a href="/categories.html">Categories</a> · <a href="/privacy.html">Privacy</a> · <a href="/contact.html">Contact</a> · <a href="https://www.instagram.com/techkadak/" rel="noopener">Instagram @techkadak</a> · <a href="https://t.me/techkadak" rel="noopener">Telegram</a> · <a href="https://www.youtube.com/@techkadak" rel="noopener">YouTube</a></p></footer>\n<nav class="dock" aria-label="Main"><a href="/"><i>🏠</i>Home</a><a href="/apps.html"><i>▦</i>Apps</a><a href="/categories/gaming.html"><i>🎮</i>Games</a><a href="/#/wishlist"><i>🤍</i>Favorites</a><a href="/#/downloads"><i>⬇️</i>Downloads</a></nav>\n</body></html>\n`;
function head(title,desc,url,ld){
 return `<!DOCTYPE html>\n<html lang="hi">\n<head>\n<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">\n<title>${esc(title)}</title>\n<meta name="description" content="${esc(desc)}">\n<meta name="robots" content="index,follow,max-image-preview:large">\n<meta name="author" content="Rohit Saini">\n<link rel="canonical" href="${url}">\n<meta property="og:title" content="${esc(title)}">\n<meta property="og:description" content="${esc(desc)}">\n<meta property="og:type" content="article"><meta property="og:url" content="${url}">\n<meta property="og:site_name" content="Tech Kadak by Rohit Saini">\n<meta property="og:image" content="${BASE}/banner.jpg">\n<meta name="twitter:card" content="summary_large_image">\n<meta name="twitter:title" content="${esc(title)}">\n<meta name="twitter:description" content="${esc(desc)}">\n<meta name="twitter:image" content="${BASE}/banner.jpg">\n<meta name="theme-color" content="#050705">\n<link rel="icon" href="/logo.jpg" type="image/jpeg">\n<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@700;800&family=Nunito:wght@600;700;800;900&display=swap" rel="stylesheet">\n<style>html{background:#050705}html[data-theme="light"]{background:#f3f7ee}html[data-theme="premium"]{background:#120826}.vs{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:16px 0}@media(max-width:560px){.vs{grid-template-columns:1fr}}.vs .card{flex-direction:column;align-items:flex-start}table{width:100%;border-collapse:collapse;margin:16px 0}th,td{border:1px solid var(--line,#2a3a2a);padding:10px 12px;text-align:left;vertical-align:top}</style><script>try{var t=JSON.parse(localStorage.getItem("tk-theme")||'"dark"');if(["dark","light","premium"].indexOf(t)<0)t="dark";document.documentElement.dataset.theme=t}catch(e){}</script>\n<link rel="stylesheet" href="/seo.css?v=4">\n${ADS}\n${GTM_HEAD}\n<script type="application/ld+json">${JSON.stringify(ld)}</script>\n</head>\n<body>\n${GTM_BODY}\n<header class="bar"><a class="brand" href="/"><img src="/logo-small.jpg" alt="Tech Kadak" width="44" height="44"><span class="brand-text"><span>TECH&nbsp;<span>KADAK</span></span><span class="founder-line">👑 Founder: <b>Rohit Saini</b> · Roz free apps</span></span></a><nav><a href="/">Home</a><a href="/apps.html">Saare Apps</a><a href="/compare/">Compare</a><a href="/ai-tools.html">AI Tools</a><a href="/blog/">Blog</a><a href="/categories.html">Categories</a><a href="/rohit-saini.html">Rohit Saini</a></nav></header>\n<main class="wrap">\n`;
}
const appCard=(a,verdict)=>`<div class="card">${a.icon?`<img src="${esc(a.icon)}" alt="${esc(a.name)} icon" width="64" height="64" loading="lazy">`:`<span class="emo">${esc(a.emoji||'📱')}</span>`}<span><b>${esc(a.name)}</b><small>${esc(a.tag||a.cat)} · ✓ FREE</small></span><p>${esc(a.desc)}</p><p><b>Kiske liye best:</b> ${esc(verdict)}</p>${a.limit?`<p class="note">⚠️ Limit: ${esc(a.limit)}</p>`:''}<p><a href="/apps/${a.slug}.html">${esc(a.name)} ka poora guide</a>${a.link?` · <a href="${esc(a.link)}" target="_blank" rel="noopener nofollow">Official download</a>`:''}</p></div>`;

fs.mkdirSync(path.join(ROOT,'compare'),{recursive:true});
const made=[];
for(const [sa,sb,topic,va,vb,salah] of PAIRS){
 const a=bySlug[sa],b=bySlug[sb];
 if(!a||!b){console.error('MISSING',sa,sb);continue}
 const slug=`${sa}-vs-${sb}`,url=`${BASE}/compare/${slug}.html`;
 const title=trunc(`${a.name} vs ${b.name} — Kaun Sa ${topic} Best Hai? | Tech Kadak`,70);
 const desc=trunc(`${a.name} vs ${b.name}: dono free ${topic} apps ka sachha comparison Hinglish mein — features, limits, kiske liye kaun best, official download links ke saath.`,155);
 const faq=[
  [`${a.name} ya ${b.name} — kaun sa lun?`,salah],
  [`Kya ${a.name} aur ${b.name} dono free hain?`,`Haan, dono Tech Kadak par free listed hain. Download hamesha official source se karo — is page par dono ke official links diye hain.`],
  [`${a.name} ki sabse badi limit kya hai?`,a.limit||`${a.name} ki koi khaas limit catalog mein note nahi hai.`],
  [`${b.name} ki sabse badi limit kya hai?`,b.limit||`${b.name} ki koi khaas limit catalog mein note nahi hai.`]];
 const ld={"@context":"https://schema.org","@graph":[
  {"@type":"Article","headline":title,"description":desc,"url":url,"inLanguage":"hi",
   "author":{"@type":"Person","@id":BASE+"/#rohit-saini","name":"Rohit Saini","url":BASE+"/rohit-saini.html"},
   "publisher":{"@type":"Organization","name":"Tech Kadak","url":BASE+"/","logo":BASE+"/logo.jpg"}},
  {"@type":"FAQPage","mainEntity":faq.map(f=>({"@type":"Question","name":f[0],"acceptedAnswer":{"@type":"Answer","text":f[1]}}))},
  {"@type":"BreadcrumbList","itemListElement":[
   {"@type":"ListItem","position":1,"name":"Home","item":BASE+"/"},
   {"@type":"ListItem","position":2,"name":"Compare","item":BASE+"/compare/"},
   {"@type":"ListItem","position":3,"name":`${a.name} vs ${b.name}`}]}]};
 let h=head(title,desc,url,ld);
 h+=`<nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> › <a href="/compare/">Compare</a> › <span aria-current="page">${esc(a.name)} vs ${esc(b.name)}</span></nav>`;
 h+=`<h1>${esc(a.name)} vs ${esc(b.name)} — Kaun Sa ${esc(topic)} Best Hai?</h1>`;
 h+=`<p>Dono free hain, dono kaam ke hain — par dono ki soch alag hai. Neeche sachha comparison hai: features, limits aur kiske liye kaun best. Koi fake rating nahi, sirf asli baat.</p>`;
 h+=`<div class="vs">${appCard(a,va)}${appCard(b,vb)}</div>`;
 h+=`<h2>Ek nazar mein farak</h2><table><tr><th></th><th>${esc(a.name)}</th><th>${esc(b.name)}</th></tr>`;
 h+=`<tr><td><b>Kaam</b></td><td>${esc(a.tag||a.cat)}</td><td>${esc(b.tag||b.cat)}</td></tr>`;
 h+=`<tr><td><b>Kiske liye best</b></td><td>${esc(va)}</td><td>${esc(vb)}</td></tr>`;
 h+=`<tr><td><b>Limit</b></td><td>${esc(a.limit||'Koi khaas limit note nahi')}</td><td>${esc(b.limit||'Koi khaas limit note nahi')}</td></tr>`;
 h+=`<tr><td><b>Price</b></td><td>Free</td><td>Free</td></tr></table>`;
 h+=`<h2>Final salah — Rohit Saini, Tech Kadak</h2><p class="note">👑 ${esc(salah)}</p>`;
 h+=`<h2>Aksar poochhe jaane wale sawaal</h2>${faq.map(f=>`<h3>${esc(f[0])}</h3><p>${esc(f[1])}</p>`).join('')}`;
 h+=`<p class="note">Aur comparisons dekho: <a href="/compare/">saare App Comparisons</a> · <a href="/apps.html">330 free apps</a> · <a href="/categories.html">categories</a>.</p>`;
 h+=foot;
 fs.writeFileSync(path.join(ROOT,'compare',slug+'.html'),h);
 made.push({slug,a,b,topic});
}
/* index page */
{
 const url=BASE+'/compare/';
 const title='App Comparisons — X vs Y, Kaun Sa Best Hai? | Tech Kadak';
 const desc=trunc(`${made.length} sachhe app comparisons Hinglish mein: ${made.slice(0,4).map(m=>m.a.name+' vs '+m.b.name).join(', ')} aur bhi — features, limits, official download links.`,155);
 const ld={"@context":"https://schema.org","@graph":[
  {"@type":"CollectionPage","name":title,"description":desc,"url":url,
   "mainEntity":{"@type":"ItemList","numberOfItems":made.length,"itemListElement":made.map((m,i)=>({"@type":"ListItem","position":i+1,"name":`${m.a.name} vs ${m.b.name}`,"url":`${BASE}/compare/${m.slug}.html`}))}},
  {"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"Home","item":BASE+"/"},{"@type":"ListItem","position":2,"name":"Compare"}]}]};
 let h=head(title,desc,url,ld);
 h+=`<nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> › <span aria-current="page">Compare</span></nav>`;
 h+=`<h1>App Comparisons — Kaun Sa Best Hai?</h1><p>Do free apps mein confuse ho? Har comparison mein features, limits aur kiske liye kaun best — simple Hinglish mein, bina fake rating ke.</p><div class="grid">`;
 h+=made.map(m=>`<a class="card" href="/compare/${m.slug}.html"><span class="emo">⚖️</span><span><b>${esc(m.a.name)} vs ${esc(m.b.name)}</b><small>${esc(m.topic)} · dono FREE</small></span></a>`).join('');
 h+=`</div>`+foot;
 fs.writeFileSync(path.join(ROOT,'compare','index.html'),h);
}
console.log(`compare pages=${made.length}+index`);
