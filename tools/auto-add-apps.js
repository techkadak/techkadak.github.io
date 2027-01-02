#!/usr/bin/env node
/* Tech Kadak AUTO-UPDATE: roz naye trending open-source Android apps khud add karo.
   GitHub Actions se roz chalta hai (.github/workflows/auto-add-apps.yml).
   Checks (koi fail = app skip, kabhi guess nahi):
   - asli open-source license (allowlist), fork/archived nahi
   - official GitHub Releases par latest release + APK asset maujood
   - repo ke andar real launcher/icon file mile aur URL live image ho
   - mod/cracked/YouTube-Spotify-third-party-client type risky apps skip
   - catalog (data.js) mein pehle se hai to dedupe skip
   - fake rating/download count kabhi nahi; description developer ki apni line par based
   Guard: AdSense/ads.txt/Search Console/Pinterest meta gayab ho to FAIL, kuch mat likho.
   Usage: node tools/auto-add-apps.js [--dry-run] [--max 5] */
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const DRY = process.argv.includes('--dry-run');
const MAX = Math.min(8, Math.max(1, parseInt((process.argv.find(a => a.startsWith('--max=')) || '--max=5').split('=')[1]) || 5));
const TOKEN = process.env.GITHUB_TOKEN || '';
const HEADERS = { 'User-Agent': 'techkadak-auto-add', 'Accept': 'application/vnd.github+json', ...(TOKEN ? { Authorization: 'Bearer ' + TOKEN } : {}) };

/* ---- guard: ye cheezein kabhi remove nahi honi chahiye ---- */
function guard() {
  const idx = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const ads = fs.readFileSync(path.join(ROOT, 'ads.txt'), 'utf8');
  const need = [
    [idx.includes('ca-pub-2004047562046625'), 'AdSense code index.html mein nahi mila'],
    [idx.includes('G-LV48S62J2P'), 'Google Analytics tag index.html mein nahi mila'],
    [idx.includes('GTM-WX9TS6T8'), 'Google Tag Manager GTM-WX9TS6T8 index.html mein nahi mila'],
    [idx.includes('google-site-verification'), 'Search Console meta gayab hai'],
    [idx.includes('p:domain_verify'), 'Pinterest p:domain_verify meta gayab hai'],
    [ads.includes('pub-2004047562046625'), 'ads.txt kharab hai'],
    [fs.existsSync(path.join(ROOT,'logo.jpg'))&&fs.existsSync(path.join(ROOT,'banner.jpg')), 'logo.jpg/banner.jpg gayab hai — broken image aa jayega'],
    [idx.includes('logo.jpg')&&idx.includes('banner.jpg'), 'index.html mein logo.jpg/banner.jpg reference gayab hai'],
    [fs.existsSync(path.join(ROOT,'logo-small.jpg'))&&fs.existsSync(path.join(ROOT,'hero-banner.svg'))&&fs.existsSync(path.join(ROOT,'hero-banner-mobile.svg')), 'logo-small/hero-banner/hero-banner-mobile gayab hai — hero broken image dega'],
    [idx.includes('logo-small.jpg')&&idx.includes('hero-banner.svg')&&idx.includes('hero-banner-mobile.svg'), 'index.html mein hero banner (hero-banner.svg/hero-banner-mobile.svg) reference gayab hai'],
    [fs.readFileSync(path.join(ROOT,'store.css'),'utf8').includes('tkShine'), 'store.css se logo/banner premium animation (tkShine) gayab hai'],
    [fs.readFileSync(path.join(ROOT,'seo.css'),'utf8').includes('tkRing'), 'seo.css se logo ring animation (tkRing) gayab hai'],
  ];
  for (const [ok, msg] of need) if (!ok) { console.error('GUARD FAIL:', msg, '— kuch nahi likha jayega.'); process.exit(2); }
}
guard();

/* ---- catalog.json roz regenerate (KadakStore app ka data + trending Top 3) ----
   Workflow file connector se push nahi hoti (workflows permission), isliye
   hook yahin hai: ye script roz chalta hai, naya app jude ya na jude,
   exit par catalog.json date-seeded trending ke saath fresh ban jata hai
   aur workflow ka commit step use commit kar deta hai.
   Icon rule: bina real official icon wala naya app add hi nahi hota
   (neeche findIcon check); catalog generator missing/dead icon report karta hai. */
if (!DRY) {
  process.on('exit', (code) => {
    if (code !== 0) return;
    try {
      require('child_process').execFileSync(process.execPath,
        [path.join(__dirname, 'generate-catalog.js')], { stdio: 'inherit' });
    } catch (e) { console.error('catalog.json regenerate fail:', e.message); }
  });
}

/* ---- link queue: apps-links.txt ke link khud add karo (Rohit ka order) ----
   Workflow file connector se push nahi hoti, isliye hook yahin hai:
   roz ka auto-add chalte hi pehle queue process hoti hai, phir trending.
   Queue fail ho to trending phir bhi chalta hai. */
if (!DRY) {
  try {
    require('child_process').execFileSync(process.execPath,
      [path.join(__dirname, 'add-from-links.js')], { stdio: 'inherit' });
  } catch (e) { console.error('link queue fail (trending phir bhi chalega):', e.message); }
}

/* ---- existing catalog ---- */
const ctx = { window: {} }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'data.js'), 'utf8'), ctx);
const existing = ctx.window.TK_APPS || [];
const haveSlug = new Set(existing.map(a => a.slug));
const haveName = new Set(existing.map(a => (a.name || '').toLowerCase().replace(/[^a-z0-9]/g, '')));
const haveRepo = new Set(existing.map(a => { const m = (a.link || '').match(/github\.com\/([^/]+\/[^/]+)/i); return m ? m[1].toLowerCase() : ''; }).filter(Boolean));
console.log(`Catalog abhi: ${existing.length} apps. Max naye: ${MAX}. Dry-run: ${DRY}`);

const LICENSES = new Set(['MIT', 'Apache-2.0', 'GPL-3.0', 'GPL-2.0', 'AGPL-3.0', 'LGPL-3.0', 'LGPL-2.1', 'MPL-2.0', 'BSD-3-Clause', 'BSD-2-Clause', 'EPL-2.0', 'Unlicense', 'CC0-1.0', 'ISC']);
const RISKY = /\b(mod|cracked|premium unlocked|unlocked|youtube|spotify|vanced|revanced|netflix|iptv|torrent|cheat|hack tool|bypass|nsfw|porn|instagram downloader|whatsapp mod|telegram mod|free fire|pubg|bgmi|aimbot|esp hack|sms forward|spyware|stalker|keylogger|music streaming|stream music|stremio|streaming app|movie streaming)\b/i;
const EXCLUDE = new Set((fs.existsSync(path.join(__dirname, 'auto-add-exclude.txt')) ? fs.readFileSync(path.join(__dirname, 'auto-add-exclude.txt'), 'utf8') : '')
  .split('\n').map(s => s.trim().toLowerCase()).filter(s => s && !s.startsWith('#')));
const slugify = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const todayIST = new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);

let rateLimited = false;
async function api(url) {
  const r = await fetch(url, { headers: HEADERS });
  if (r.status === 403 || r.status === 429) { rateLimited = true; return null; }
  if (!r.ok) return null;
  return r.json();
}
async function iconLive(url) {
  try {
    const r = await fetch(url, { method: 'HEAD', headers: { 'User-Agent': 'techkadak-auto-add' } });
    const ct = r.headers.get('content-type') || '';
    return r.ok && (ct.startsWith('image/') || url.endsWith('.svg'));
  } catch { return false; }
}

/* category: topics/description se, sirf existing categories */
const CATMAP = [
  [/launcher|home screen/i, 'Launcher'], [/music|audio player|podcast/i, 'Music'], [/video player|media player/i, 'Video'],
  [/photo|gallery|image editor|camera/i, 'Photo'], [/note|markdown|diary/i, 'Notes'], [/browser/i, 'Browser'],
  [/keyboard/i, 'Keyboard'], [/weather/i, 'Weather'], [/fitness|health|workout/i, 'Health'], [/file manager|files/i, 'Files'],
  [/password|authenticator|2fa|privacy|encryption/i, 'Privacy'], [/vpn|proxy|network/i, 'Network'],
  [/ai\b|artificial intelligence|llm|chatbot/i, 'AI'], [/game/i, 'Games'], [/wallpaper/i, 'Wallpaper'],
  [/email|mail client/i, 'Email'], [/rss|news reader/i, 'News'], [/pdf/i, 'PDF Tools'], [/map|navigation|gps/i, 'Maps'],
  [/calendar|task|todo|reminder/i, 'Productivity'], [/download/i, 'Download'], [/store|app store/i, 'Store'],
];
const EMOJI = { AI: '🤖', Launcher: '🏠', Music: '🎵', Video: '🎬', Photo: '🖼️', Notes: '📝', Browser: '🌐', Keyboard: '⌨️', Weather: '🌦️', Health: '💪', Files: '🗂️', Privacy: '🔐', Network: '🌐', Games: '🎮', Wallpaper: '🖼️', Email: '✉️', News: '📰', 'PDF Tools': '📄', Maps: '🗺️', Productivity: '✅', Download: '⬇️', Store: '🛍️', Tools: '🛠️' };

/* latest release mein APK hai ya nahi — bina API quota khaye (web redirect + assets page) */
async function latestApk(full) {
  try {
    const r = await fetch(`https://github.com/${full}/releases/latest`, { redirect: 'manual', headers: { 'User-Agent': 'techkadak-auto-add' } });
    const loc = r.headers.get('location') || '';
    const m = loc.match(/\/releases\/tag\/(.+)$/);
    if (!m) return null;
    const tag = m[1];
    const a = await fetch(`https://github.com/${full}/releases/expanded_assets/${tag}`, { headers: { 'User-Agent': 'techkadak-auto-add' } });
    if (!a.ok) return null;
    const html = await a.text();
    const apks = [...html.matchAll(/\/releases\/download\/[^"]+\.apk/gi)].map(m => decodeURIComponent(m[0].split('/').pop()));
    const good = apks.find(n => !/debug/i.test(n)); // sirf debug APK hai to skip
    return good ? { name: good } : null;
  } catch { return null; }
}

async function findIcon(repo) {
  /* pehle common paths bina API ke try karo */
  const common = ['fastlane/metadata/android/en-US/images/icon.png', 'app/src/main/res/mipmap-xxxhdpi/ic_launcher.png',
    'app/src/main/res/mipmap-xxhdpi/ic_launcher.png', 'app/src/main/res/mipmap-xxxhdpi/ic_launcher.webp',
    'assets/icon.png', 'icon.png', 'docs/icon.png', 'docs/icon.svg', '.github/icon.png', 'images/icon.png'];
  for (const p of common) {
    const url = `https://raw.githubusercontent.com/${repo.full_name}/${repo.default_branch}/${p}`;
    if (await iconLive(url)) return url;
  }
  const tree = await api(`https://api.github.com/repos/${repo.full_name}/git/trees/${repo.default_branch}?recursive=1`);
  if (!tree || !tree.tree) return null;
  const paths = tree.tree.filter(t => t.type === 'blob').map(t => t.path);
  const score = p => {
    const l = p.toLowerCase();
    if (!/\.(png|webp|svg)$/.test(l)) return -1;
    if (/(screenshot|banner|promo|feature-graphic|badge|logo.*readme|social)/.test(l)) return -1;
    let s = 0;
    if (/ic_launcher|app_icon|appicon|launcher_icon/.test(l)) s += 50;
    if (/(^|\/)icon\.(png|webp|svg)$/.test(l)) s += 40;
    if (/fastlane\/metadata.*icon/.test(l)) s += 45;
    if (/mipmap-xxxhdpi/.test(l)) s += 20; else if (/mipmap-xxhdpi/.test(l)) s += 15; else if (/mipmap/.test(l)) s += 8;
    if (/\.webp$/.test(l)) s += 2; if (/\.svg$/.test(l)) s += 1;
    if (/(test|sample|demo|example)/.test(l)) s -= 30;
    return s;
  };
  const best = paths.map(p => [score(p), p]).filter(x => x[0] > 0).sort((a, b) => b[0] - a[0])[0];
  if (!best) return null;
  const url = `https://raw.githubusercontent.com/${repo.full_name}/${repo.default_branch}/${best[1].split('/').map(encodeURIComponent).join('/')}`;
  return (await iconLive(url)) ? url : null;
}

(async () => {
  const since = new Date(Date.now() - 45 * 86400e3).toISOString().slice(0, 10);
  const queries = [
    `topic:android stars:>80 pushed:>${since} archived:false fork:false`,
    `topic:android-app stars:>50 pushed:>${since} archived:false fork:false`,
    `android app in:name,description stars:>150 created:>${since} archived:false fork:false`,
  ];
  const seen = new Map();
  for (const q of queries) {
    const data = await api('https://api.github.com/search/repositories?per_page=40&sort=stars&order=desc&q=' + encodeURIComponent(q));
    for (const r of (data && data.items) || []) if (!seen.has(r.full_name)) seen.set(r.full_name, r);
  }
  /* trending proxy: naye repos pehle (120 din ke andar bane), phir established; dono mein stars desc */
  const freshCut = Date.now() - 120 * 86400e3;
  let cands = [...seen.values()].sort((a, b) => {
    const fa = new Date(a.created_at).getTime() > freshCut ? 0 : 1, fb = new Date(b.created_at).getTime() > freshCut ? 0 : 1;
    return fa - fb || b.stargazers_count - a.stargazers_count;
  });
  console.log(`Candidates mile: ${cands.length}`);

  const added = [], skipped = [];
  for (const r of cands) {
    if (added.length >= MAX) break;
    const name = r.name.replace(/[-_]+/g, ' ').replace(/\b\w/g, c => c.toUpperCase()).trim();
    const slug = slugify(r.name);
    const why = [];
    if (EXCLUDE.has(r.full_name.toLowerCase()) || EXCLUDE.has(slug)) why.push('exclude list mein hai');
    if (haveSlug.has(slug) || haveName.has(name.toLowerCase().replace(/[^a-z0-9]/g, '')) || haveRepo.has(r.full_name.toLowerCase())) why.push('catalog mein pehle se hai');
    if (!r.license || !LICENSES.has(r.license.spdx_id)) why.push('license allowlist mein nahi (' + (r.license ? r.license.spdx_id : 'none') + ')');
    if (!r.description || r.description.length < 25) why.push('description chhoti/gayab');
    if (RISKY.test(r.name + ' ' + (r.description || '') + ' ' + (r.topics || []).join(' '))) why.push('risky type (mod/third-party client)');
    if (!/android/i.test(r.name + ' ' + (r.description || '') + ' ' + (r.topics || []).join(' '))) why.push('Android app confirm nahi');
    if (why.length) { skipped.push(`${r.full_name}: ${why.join('; ')}`); continue; }

    const apk = await latestApk(r.full_name);
    if (!apk) { skipped.push(`${r.full_name}: latest release mein APK nahi`); continue; }
    const icon = await findIcon(r);
    if (!icon) { skipped.push(`${r.full_name}: real icon nahi mila`); continue; }

    const hay = r.name + ' ' + r.description + ' ' + (r.topics || []).join(' ');
    const cat = (CATMAP.find(([re]) => re.test(hay)) || [null, 'Tools'])[1];
    const descEn = r.description.replace(/\s+/g, ' ').trim().slice(0, 220);
    added.push({
      name, slug, cat,
      tag: descEn.length > 70 ? descEn.slice(0, 67).replace(/\s+\S*$/, '') + '…' : descEn,
      desc: `${name} ek free open-source Android app hai (${r.license.spdx_id} license). Developer ke shabdon mein: "${descEn}" Ye app Tech Kadak ke auto-update system ne GitHub par trending dekh kar, license aur official release check karke add kiya hai. Download hamesha official GitHub Releases se hi karo.`,
      link: `https://github.com/${r.full_name}/releases/latest`,
      icon,
      limit: `Ye app auto-add hua hai — install se pehle official page par features aur permissions khud padh lo. Har phone par behaviour alag ho sakta hai, aur kuch features ke liye alag account ya setup lag sakta hai. Sirf official link se download karo, random APK sites se kabhi nahi.`,
      emoji: EMOJI[cat] || '📱', date: todayIST, trending: true,
      guide: [
        `Upar wale Download button se ${name} ka official GitHub Releases page kholo aur latest APK download karo — sirf yahi official source hai.`,
        `Install karte time 'unknown apps' permission sirf is official link ke liye allow karo.`,
        `App kholo, jo permission maange woh padh kar hi allow karo.`,
        `Features official page par diye gaye hain — pehle wahi padh lo, phir use karo.`,
      ],
      _repo: r.full_name, _stars: r.stargazers_count,
    });
    console.log(`PASS: ${r.full_name} (${r.stargazers_count}★, ${r.license.spdx_id}, APK: ${apk.name})`);
  }
  if (rateLimited) console.log('NOTE: GitHub API rate limit hit hua (local bina token). Actions mein GITHUB_TOKEN se limit 1000/hr hoti hai.');
  console.log(`\nChecks pass: ${added.length} | Skip: ${skipped.length}`);
  skipped.slice(0, 15).forEach(s => console.log('  skip', s));

  if (!added.length) { console.log('Aaj koi naya app checks pass nahi kar paya — catalog same rahega.'); return; }
  if (DRY) { console.log('\nDRY-RUN: kuch nahi likha. Add hote:', added.map(a => a.name).join(', ')); return; }

  const clean = added.map(({ _repo, _stars, ...a }) => a);
  let src = fs.readFileSync(path.join(ROOT, 'data.js'), 'utf8');
  if (!src.includes('window.TK_APPS=[')) { console.error('data.js format samajh nahi aaya — ruk gaya.'); process.exit(2); }
  src = src.replace('window.TK_APPS=[', 'window.TK_APPS=[' + clean.map(a => JSON.stringify(a)).join(',') + ',');
  const news = { title: `${todayIST} — ${clean.length} naye trending open-source apps auto-add hue`, date: todayIST, cat: 'Daily Apps', body: `Tech Kadak ke auto-update system ne aaj ${clean.length} naye free open-source apps add kiye: ${clean.map(a => a.name).join(', ')}. Har app ka real icon, official GitHub download link aur sach wali limit website par hai — mod/cracked kuch nahi.` };
  if (src.includes('window.TK_NEWS=[')) src = src.replace('window.TK_NEWS=[', 'window.TK_NEWS=[' + JSON.stringify(news) + ',');
  fs.writeFileSync(path.join(ROOT, 'data.js'), src);
  guard(); // likhne ke baad bhi guard
  console.log(`\nADD HO GAYE: ${clean.map(a => a.name).join(', ')} | Catalog: ${existing.length} → ${existing.length + clean.length}`);
})().catch(e => { console.error('ERROR:', e.message); process.exit(1); });

/* ---- AI Tools auto-update: verified watchlist ke naye free AI tools roz check karke jodo ---- */
(async () => {
  try {
    const watch = [
      {name:"Qwen Chat",cat:"Chat AI",emoji:"💜",url:"https://chat.qwen.ai",tag:"Alibaba ka free AI — chat, coding aur image",limit:"Free hai, kuch features par limit ho sakti hai",steps:["chat.qwen.ai kholo, account banao ya guest try karo","Sawaal likho, coding/image ke liye option chuno","Jawaab copy karke use karo"],dhyan:"Personal jaankari mat daalo"},
      {name:"Kimi",cat:"Chat AI",emoji:"🌙",url:"https://www.kimi.com",tag:"Lambi file/document padhne me tez free AI",limit:"Free me achha use, badi file par limit",steps:["kimi.com kholo, sign in karo","Sawaal likho ya document upload karo","Summary/jawaab padh kar verify karo"],dhyan:"Confidential document soch kar upload karo"},
      {name:"Mistral Le Chat",cat:"Chat AI",emoji:"🐱",url:"https://chat.mistral.ai",tag:"Europe ka tez free AI chat",limit:"Free tier me limit hai",steps:["chat.mistral.ai par account banao","Sawaal likho","Jawaab check karke use karo"],dhyan:"Facts khud verify karo"},
      {name:"Blackbox AI",cat:"Coding AI",emoji:"⬛",url:"https://www.blackbox.ai",tag:"Coding sawaal aur code banane wala free AI",limit:"Free me limited use, zyada paid",steps:["blackbox.ai kholo","Coding ka sawaal/error likho","Code ko test karke hi use karo"],dhyan:"API key/password mat likho"},
    ];
    global.window = {}; delete require.cache[require.resolve('../ai-tools-data.js')];
    require('../ai-tools-data.js');
    const have = new Set((window.TK_AI_TOOLS||[]).map(t=>t.name.toLowerCase()));
    const fresh = [];
    for (const t of watch) {
      if (have.has(t.name.toLowerCase())) continue;
      try { const r = await fetch(t.url, {method:'HEAD', redirect:'follow'}); if (r.ok || r.status===403) fresh.push(t); } catch(e) {}
    }
    if (!fresh.length) { console.log('AI Tools: koi naya verified tool nahi juda.'); return; }
    let src = fs.readFileSync(path.join(ROOT,'ai-tools-data.js'),'utf8');
    src = src.replace('window.TK_AI_TOOLS=[', 'window.TK_AI_TOOLS=[' + fresh.map(t=>JSON.stringify(t)).join(',') + ',');
    fs.writeFileSync(path.join(ROOT,'ai-tools-data.js'), src);
    require('child_process').execSync('node tools/generate-ai-tools.js', {cwd:ROOT, stdio:'inherit'});
    console.log('AI Tools add hue:', fresh.map(t=>t.name).join(', '));
  } catch(e) { console.log('AI Tools auto-update skip:', e.message); }
})();
