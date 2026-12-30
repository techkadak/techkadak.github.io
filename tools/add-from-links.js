#!/usr/bin/env node
/* Tech Kadak LINK QUEUE: apps-links.txt mein sirf official link daalo,
   ye script khud naam/icon/category/Hinglish detail/limit bana kar
   website catalog (data.js) mein app add kar deta hai.
   Roz auto-add workflow ke saath chalta hai (auto-add-apps.js ise bulata hai).
   Duplicate/galat/dead link skip + report (tools/apps-links-report.md).
   Jhootha data kabhi nahi: real icon na mile to app add nahi hota. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const TOKEN = process.env.GITHUB_TOKEN || '';
const HEADERS = { 'User-Agent': 'techkadak-link-queue', 'Accept': 'application/vnd.github+json', ...(TOKEN ? { Authorization: 'Bearer ' + TOKEN } : {}) };
const slugify = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const todayIST = new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
const RISKY = /\b(mod apk|cracked|premium unlocked|vanced|revanced|cheat|aimbot|spyware|stalker|keylogger|nsfw|porn)\b/i;
const CATMAP = [
  [/app store|fdroid|f-droid|store client/i, 'Store'],
  [/launcher|home screen/i, 'Launcher'], [/music|audio player|podcast|radio|lyrics/i, 'Music'],
  [/video player|media player|youtube|streaming/i, 'Video'],
  [/photo|gallery|image editor|camera|wallpaper/i, 'Photo'], [/note|markdown|diary|journal/i, 'Notes'],
  [/browser/i, 'Browser'], [/keyboard/i, 'Keyboard'], [/weather/i, 'Weather'],
  [/fitness|health|workout|step counter/i, 'Health'], [/file manager|file explorer/i, 'Files'],
  [/password|authenticator|2fa|totp|privacy|encryption|vault/i, 'Privacy'],
  [/vpn|proxy|network|dns|firewall/i, 'Network'],
  [/\bai\b|artificial intelligence|llm|chatbot|agent/i, 'AI'], [/game|puzzle|chess|sudoku/i, 'Games'],
  [/email|mail client/i, 'Email'], [/rss|news reader|feed reader/i, 'News'], [/pdf|document scanner/i, 'PDF Tools'],
  [/map|navigation|gps|offline maps/i, 'Maps'], [/calendar|task|todo|reminder|habit/i, 'Productivity'],
  [/download|downloader/i, 'Download'],
  [/chat|messenger|messaging|matrix|xmpp/i, 'Chat'], [/dialer|phone app|contacts|sms/i, 'Phone'],
  [/calculator|converter|unit/i, 'Tools'], [/terminal|code editor|developer/i, 'Developer'],
  [/expense|budget|finance|money tracker/i, 'Finance'], [/book|ebook|reader|comic/i, 'Reading'],
];
const EMOJI = { AI: '🤖', Launcher: '🏠', Music: '🎵', Video: '🎬', Photo: '🖼️', Notes: '📝', Browser: '🌐', Keyboard: '⌨️', Weather: '🌦️', Health: '💪', Files: '🗂️', Privacy: '🔐', Network: '🌐', Games: '🎮', Wallpaper: '🖼️', Email: '✉️', News: '📰', 'PDF Tools': '📄', Maps: '🗺️', Productivity: '✅', Download: '⬇️', Store: '🛍️', Tools: '🛠️', Chat: '💬', Phone: '📞', Developer: '💻', Finance: '💰', Reading: '📚' };

async function iconLive(url) {
  try {
    const r = await fetch(url, { method: 'HEAD', headers: { 'User-Agent': 'techkadak-link-queue' } });
    const ct = r.headers.get('content-type') || '';
    return r.ok && (ct.startsWith('image/') || url.endsWith('.svg'));
  } catch { return false; }
}
async function api(url) {
  const r = await fetch(url, { headers: HEADERS });
  if (!r.ok) return null;
  return r.json();
}
async function findGithubIcon(full, branch) {
  const common = ['fastlane/metadata/android/en-US/images/icon.png', 'app/src/main/res/mipmap-xxxhdpi/ic_launcher.png',
    'app/src/main/res/mipmap-xxhdpi/ic_launcher.png', 'app/src/main/res/mipmap-xxxhdpi/ic_launcher.webp',
    'assets/icon.png', 'icon.png', 'docs/icon.png', 'docs/icon.svg', '.github/icon.png', 'images/icon.png'];
  for (const p of common) {
    const url = `https://raw.githubusercontent.com/${full}/${branch}/${p}`;
    if (await iconLive(url)) return url;
  }
  const tree = await api(`https://api.github.com/repos/${full}/git/trees/${branch}?recursive=1`);
  if (!tree || !tree.tree) return null;
  const score = p => {
    const l = p.toLowerCase();
    if (!/\.(png|webp|svg)$/.test(l)) return -1;
    if (/(screenshot|banner|promo|feature-graphic|badge|social)/.test(l)) return -1;
    let s = 0;
    if (/ic_launcher|app_icon|appicon|launcher_icon/.test(l)) s += 50;
    if (/(^|\/)icon\.(png|webp|svg)$/.test(l)) s += 40;
    if (/fastlane\/metadata.*icon/.test(l)) s += 45;
    if (/mipmap-xxxhdpi/.test(l)) s += 20; else if (/mipmap/.test(l)) s += 8;
    if (/(test|sample|demo|example)/.test(l)) s -= 30;
    return s;
  };
  const best = tree.tree.filter(t => t.type === 'blob').map(t => [score(t.path), t.path])
    .filter(x => x[0] > 0).sort((a, b) => b[0] - a[0])[0];
  if (!best) return null;
  const url = `https://raw.githubusercontent.com/${full}/${branch}/${best[1].split('/').map(encodeURIComponent).join('/')}`;
  return (await iconLive(url)) ? url : null;
}

function makeEntry({ name, descEn, link, icon, source, topics = [] }) {
  const hay = name + ' ' + descEn + ' ' + topics.join(' ');
  const cat = (CATMAP.find(([re]) => re.test(hay)) || [null, 'Tools'])[1];
  const clean = descEn.replace(/\s+/g, ' ').trim().slice(0, 220);
  return {
    name, slug: slugify(name), cat,
    tag: clean.length > 70 ? clean.slice(0, 67).replace(/\s+\S*$/, '') + '…' : clean,
    desc: `${name} ek free Android app hai. Developer ke shabdon mein: "${clean}" Ye app Tech Kadak ke link-queue system se official ${source} link check karke add hua hai. Download hamesha official link se hi karo.`,
    link, icon,
    limit: `Install se pehle official page par features aur permissions khud padh lo. Har phone par behaviour alag ho sakta hai, kuch features ke liye alag account ya setup lag sakta hai. Sirf official link se download karo, random APK sites se kabhi nahi.`,
    emoji: EMOJI[cat] || '📱', date: todayIST,
    guide: [
      `Upar wale Download button se ${name} ka official ${source} page kholo — sirf yahi official source hai.`,
      `Wahan se latest version download/install karo. APK hai to 'unknown apps' permission sirf is official link ke liye allow karo.`,
      `App kholo, jo permission maange woh padh kar hi allow karo.`,
      `Features official page par diye gaye hain — pehle wahi padh lo, phir use karo. Update ke liye isi page par wapas aao.`,
    ],
  };
}

async function fromGithub(url) {
  const m = url.match(/github\.com\/([^/]+)\/([^/#?]+)/i);
  if (!m) return { error: 'GitHub link samajh nahi aaya' };
  const full = `${m[1]}/${m[2].replace(/\.git$/, '')}`;
  const repo = await api(`https://api.github.com/repos/${full}`);
  if (!repo) return { error: 'repo nahi mila (galat/dead link ya API limit)' };
  if (repo.archived) return { error: 'repo archived hai' };
  if (!repo.description || repo.description.length < 15) return { error: 'description gayab/chhoti' };
  if (RISKY.test(repo.name + ' ' + repo.description)) return { error: 'risky type (mod/cracked)' };
  const icon = await findGithubIcon(full, repo.default_branch);
  if (!icon) return { error: 'real icon nahi mila — guess nahi kiya' };
  const name = repo.name.replace(/[-_]+/g, ' ').replace(/\b\w/g, c => c.toUpperCase()).trim();
  return { entry: makeEntry({ name, descEn: repo.description, link: `https://github.com/${full}/releases/latest`, icon, source: 'GitHub', topics: repo.topics || [] }), repo: full };
}
async function fromFdroid(url) {
  const m = url.match(/f-droid\.org\/(?:[a-z-]+\/)?packages\/([\w.]+)/i);
  if (!m) return { error: 'F-Droid link samajh nahi aaya' };
  const id = m[1].replace(/\/$/, '');
  const data = await api(`https://f-droid.org/api/v1/packages/${id}`);
  if (!data || !data.packageName) return { error: 'F-Droid par package nahi mila' };
  // Asli naam/description/icon F-Droid page ke og tags se (package-id se guess nahi)
  let name = '', desc = '', icon = `https://f-droid.org/repo/${id}/en-US/icon.png`;
  try {
    const r = await fetch(`https://f-droid.org/en/packages/${id}/`, { headers: { 'User-Agent': 'Mozilla/5.0' } });
    if (r.ok) {
      const html = await r.text();
      const og = p => (html.match(new RegExp(`<meta property="og:${p}" content="([^"]+)"`)) || [])[1] || '';
      name = og('title').replace(/\s*\|\s*F-Droid.*$/i, '').trim();
      desc = og('description').trim();
      if (og('image')) icon = og('image');
    }
  } catch {}
  if (!name) name = id.split('.').pop().replace(/[-_]+/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  if (!desc) desc = `Free open-source Android app on F-Droid (${id}).`;
  if (RISKY.test(name + ' ' + desc)) return { error: 'risky type (mod/cracked)' };
  if (!(await iconLive(icon))) return { error: 'real icon nahi mila — guess nahi kiya' };
  return { entry: makeEntry({ name, descEn: desc, link: `https://f-droid.org/packages/${id}`, icon, source: 'F-Droid' }) };
}
async function fromPlay(url) {
  const m = url.match(/play\.google\.com\/store\/apps\/details\?id=([\w.]+)/i);
  if (!m) return { error: 'Play Store link samajh nahi aaya' };
  try {
    const r = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0', 'Accept-Language': 'en' } });
    if (!r.ok) return { error: 'Play Store page nahi khula' };
    const html = await r.text();
    const title = (html.match(/<meta property="og:title" content="([^"]+)"/) || [])[1];
    const image = (html.match(/<meta property="og:image" content="([^"]+)"/) || [])[1];
    const desc = (html.match(/<meta property="og:description" content="([^"]+)"/) || [])[1] || '';
    if (!title || !image) return { error: 'naam/icon page se nahi mila — guess nahi kiya' };
    const name = title.replace(/\s*-\s*Apps on Google Play.*$/i, '').trim();
    if (RISKY.test(name + ' ' + desc)) return { error: 'risky type (mod/cracked)' };
    return { entry: makeEntry({ name, descEn: desc || `${name} on Google Play.`, link: `https://play.google.com/store/apps/details?id=${m[1]}`, icon: image, source: 'Play Store' }) };
  } catch (e) { return { error: 'Play Store fetch fail: ' + e.message }; }
}

(async () => {
  const queueFile = path.join(ROOT, 'apps-links.txt');
  if (!fs.existsSync(queueFile)) { console.log('apps-links.txt nahi hai — queue skip.'); return; }
  const links = fs.readFileSync(queueFile, 'utf8').split('\n')
    .map(s => s.trim()).filter(s => s && !s.startsWith('#'));
  const ctx = { window: {} }; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'data.js'), 'utf8'), ctx);
  const existing = ctx.window.TK_APPS || [];
  const haveSlug = new Set(existing.map(a => a.slug));
  const haveName = new Set(existing.map(a => (a.name || '').toLowerCase().replace(/[^a-z0-9]/g, '')));
  const haveRepo = new Set(existing.map(a => { const m = (a.link || '').match(/github\.com\/([^/]+)\/([^/]+)/i); return m ? `${m[1]}/${m[2]}`.toLowerCase() : ''; }).filter(Boolean));
  const haveLink = new Set(existing.map(a => (a.link || '').toLowerCase().replace(/\/$/, '')));

  const added = [], done = new Set(), report = [`# Link Queue Report — ${todayIST}`, ''];
  for (const link of links) {
    const norm = link.toLowerCase().replace(/\/$/, '');
    const repoM = link.match(/github\.com\/([^/]+)\/([^/#?]+)/i);
    if (haveLink.has(norm) || (repoM && haveRepo.has(`${repoM[1]}/${repoM[2].replace(/\.git$/, '')}`.toLowerCase()))) {
      report.push(`- SKIP (pehle se catalog mein hai): ${link}`); done.add(link); continue;
    }
    let res;
    if (/github\.com/i.test(link)) res = await fromGithub(link);
    else if (/f-droid\.org/i.test(link)) res = await fromFdroid(link);
    else if (/play\.google\.com/i.test(link)) res = await fromPlay(link);
    else res = { error: 'ye link type support nahi (GitHub/F-Droid/Play Store chalega)' };
    if (res.error) { report.push(`- SKIP (${res.error}): ${link}`); continue; }
    const e = res.entry;
    if (haveSlug.has(e.slug) || haveName.has(e.name.toLowerCase().replace(/[^a-z0-9]/g, ''))) {
      report.push(`- SKIP (duplicate naam/slug ${e.name}): ${link}`); done.add(link); continue;
    }
    added.push(e); haveSlug.add(e.slug); done.add(link);
    report.push(`- ADD: ${e.name} (${e.cat}) — ${link}`);
    console.log(`QUEUE ADD: ${e.name}`);
  }
  fs.writeFileSync(path.join(__dirname, 'apps-links-report.md'), report.join('\n') + '\n');
  // Queue khud saaf: add/duplicate link hat jaye, fail wala agli baar ke liye bache
  if (done.size) {
    const kept = fs.readFileSync(queueFile, 'utf8').split('\n')
      .filter(l => !done.has(l.trim()));
    fs.writeFileSync(queueFile, kept.join('\n').replace(/\n{3,}/g, '\n\n'));
    console.log(`Queue saaf: ${done.size} link hataye, ${links.length - done.size} bache.`);
  }
  if (!added.length) { console.log(`Link queue: koi naya app nahi juda (${links.length} link check hue). Report: tools/apps-links-report.md`); return; }
  let src = fs.readFileSync(path.join(ROOT, 'data.js'), 'utf8');
  if (!src.includes('window.TK_APPS=[')) { console.error('data.js format samajh nahi aaya — ruk gaya.'); process.exit(2); }
  src = src.replace('window.TK_APPS=[', 'window.TK_APPS=[' + added.map(a => JSON.stringify(a)).join(',') + ',');
  const news = { title: `${todayIST} — ${added.length} naye apps link queue se add hue`, date: todayIST, cat: 'Daily Apps', body: `Tech Kadak ke link-queue system ne aaj ${added.length} naye free apps add kiye: ${added.map(a => a.name).join(', ')}. Har app ka real icon, official download link aur sach wali limit website par hai.` };
  if (src.includes('window.TK_NEWS=[')) src = src.replace('window.TK_NEWS=[', 'window.TK_NEWS=[' + JSON.stringify(news) + ',');
  fs.writeFileSync(path.join(ROOT, 'data.js'), src);
  console.log(`Link queue ADD HO GAYE: ${added.map(a => a.name).join(', ')} | Catalog: ${existing.length} → ${existing.length + added.length}`);
})().catch(e => { console.error('QUEUE ERROR:', e.message); process.exit(1); });
