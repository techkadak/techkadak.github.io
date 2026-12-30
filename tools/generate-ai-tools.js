/* ai-tools-data.js se static SEO page /ai-tools.html banao */
const fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..');
global.window={};require(path.join(ROOT,'ai-tools-data.js'));
const tools=window.TK_AI_TOOLS||[];
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const cats=[...new Set(tools.map(t=>t.cat))];
const ld={"@context":"https://schema.org","@type":"ItemList",name:"Free AI Tools — Tech Kadak",numberOfItems:tools.length,itemListElement:tools.map((t,i)=>({"@type":"ListItem",position:i+1,name:t.name,url:t.url}))};
const card=t=>`<article class="card" style="display:block;padding:16px"><a href="${esc(t.url)}" target="_blank" rel="noopener" style="display:flex;gap:12px;align-items:center"><span class="emo">${esc(t.emoji)}</span><span><b>${esc(t.name)}</b> <small style="color:#a8ff00;font-weight:900">FREE</small><br><small>${esc(t.tag)}</small><br><small>🤖 ${esc(t.cat)} ↗ official website</small></span></a><details style="margin-top:10px"><summary style="cursor:pointer;font-weight:900;min-height:44px">Kaise use karein? 👇</summary><ol>${t.steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol><p>⚠️ Free limit: ${esc(t.limit)}</p><p>🛡️ Dhyan rakho: ${esc(t.dhyan)}</p><p><a href="${esc(t.url)}" target="_blank" rel="noopener"><b>🌐 Official Website Kholo ↗</b></a></p></details></article>`;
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
const html=`<!DOCTYPE html>
<html lang="hi"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Free AI Tools — ChatGPT Alternatives, Image/Video/Voice AI | Tech Kadak by Rohit Saini</title>
<meta name="description" content="Verified free AI tools aur websites — ChatGPT alternatives, image, video, voice aur coding AI. Hinglish guide aur free limit ke saath, by Rohit Saini.">
<meta name="robots" content="index,follow,max-image-preview:large"><meta name="author" content="Rohit Saini">
<link rel="canonical" href="https://techkadak.co.in/ai-tools.html">
<meta property="og:title" content="Free AI Tools | Tech Kadak by Rohit Saini"><meta property="og:description" content="${tools.length} verified free AI websites — Hinglish guide ke saath, seedha official website par jao.">
<meta property="og:type" content="website"><meta property="og:url" content="https://techkadak.co.in/ai-tools.html"><meta property="og:site_name" content="Tech Kadak by Rohit Saini"><meta property="og:image" content="https://techkadak.co.in/banner.jpg">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="Free AI Tools | Tech Kadak by Rohit Saini"><meta name="twitter:description" content="Verified free AI websites — Hinglish guide ke saath, seedha official website par jao."><meta name="twitter:image" content="https://techkadak.co.in/banner.jpg"><meta name="theme-color" content="#050705">
<link rel="icon" href="/logo.jpg" type="image/jpeg">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@700;800&family=Nunito:wght@600;700;800;900&display=swap" rel="stylesheet">
<style>html{background:#050705}html[data-theme="light"]{background:#f3f7ee}html[data-theme="premium"]{background:#120826}</style><script>try{var t=JSON.parse(localStorage.getItem("tk-theme")||'"dark"');if(["dark","light","premium"].indexOf(t)<0)t="dark";document.documentElement.dataset.theme=t}catch(e){}</script>
<link rel="stylesheet" href="/seo.css?v=4">
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2004047562046625" crossorigin="anonymous"></script>
<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-LV48S62J2P"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-LV48S62J2P');</script>
<script type="application/ld+json">${JSON.stringify(ld)}</script>
${GTM_HEAD}
</head><body>
${GTM_BODY}
<header class="bar"><a class="brand" href="/"><img src="/logo-small.jpg" alt="Tech Kadak" width="44" height="44"><span class="brand-text"><span>TECH&nbsp;<span>KADAK</span></span><span class="founder-line">👑 Founder: <b>Rohit Saini</b> · Roz free apps</span></span></a><nav><a href="/">Home</a><a href="/apps.html">Saare Apps</a><a href="/compare/">Compare</a><a href="/ai-tools.html">AI Tools</a><a href="/blog/">Blog</a><a href="/categories.html">Categories</a><a href="/rohit-saini.html">Rohit Saini</a></nav></header>
<main class="wrap">
<p><a href="/">Home</a> › AI Tools</p>
<h1>🤖 Free AI Tools</h1>
<p>${tools.length} verified free AI websites by <a href="/rohit-saini.html">Rohit Saini, Founder Tech Kadak</a> — card dabao, seedha official website khulegi. Har tool ke neeche Hinglish me likha hai kaise use karna hai, free limit kya hai aur kya dhyan rakhna hai. Naye free AI tools roz judte hain.</p>
${cats.map(c=>`<h2>${esc(c)}</h2><div class="grid">${tools.filter(t=>t.cat===c).map(card).join('')}</div>`).join('')}
</main>
<footer class="wrap foot"><p>© Tech Kadak · <a href="/rohit-saini.html">Rohit Saini, Founder</a> · Roz free AI tools aur open-source Android apps, official links aur Hinglish guides.</p><p><a href="/apps.html">Saare Free Apps</a> · <a href="/ai-tools.html">AI Tools</a> · <a href="/blog/">Blog &amp; Guides</a> · <a href="/categories.html">Categories</a> · <a href="/privacy.html">Privacy</a> · <a href="/contact.html">Contact</a></p></footer>
<nav class="dock" aria-label="Main"><a href="/"><i>🏠</i>Home</a><a href="/apps.html"><i>▦</i>Apps</a><a href="/categories/gaming.html"><i>🎮</i>Games</a><a href="/#/wishlist"><i>🤍</i>Favorites</a><a href="/#/downloads"><i>⬇️</i>Downloads</a></nav>
</body></html>
`;
fs.writeFileSync(path.join(ROOT,'ai-tools.html'),html);
console.log('ai-tools.html tools='+tools.length);
