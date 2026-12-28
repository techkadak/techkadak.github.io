#!/usr/bin/env node
/* Tech Kadak FEATURED SLOT (KadakStore top crown + headline ticker).
   Rohit ke kehne par hi chalao — ye paid/sponsored jagah hai.

   Link do, naam/icon khud aayega, preview dikhega, confirm par hi live hoga:
     node tools/set-featured.js <app-link> [--days 7] [--tagline "..."]
         sirf PREVIEW (kuch live nahi hota)
     node tools/set-featured.js <app-link> --days 7 --confirm
         featured.json likho + catalog.json dobara banao
     node tools/set-featured.js --headline "🔥 text" --days 7 --confirm
     node tools/set-featured.js --clear-featured --confirm
     node tools/set-featured.js --clear-headline --confirm
     node tools/set-featured.js --clear --confirm     (dono hatao)
     node tools/set-featured.js --status
   App ke Owner Promo screen ka export bhi seedha chalega:
     node tools/set-featured.js --from-export export.json --confirm
   Live karne ke baad featured.json + catalog.json push karna padega
   (Meeku karti hai) — app website catalog padh kar khud dikha dega.
   untilDate guzarne par featured/headline apne aap hat jaata hai. */
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const FEATURED_PATH = path.join(ROOT, 'featured.json');
const HEADERS = { 'User-Agent': 'techkadak-featured', 'Accept': 'application/vnd.github+json',
  ...(process.env.GITHUB_TOKEN ? { Authorization: 'Bearer ' + process.env.GITHUB_TOKEN } : {}) };
const RISKY = /\b(mod apk|cracked|premium unlocked|vanced|revanced|cheat|aimbot|spyware|stalker|keylogger|nsfw|porn)\b/i;
const slugify = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const todayIST = () => new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
function untilForDays(days) {
  const d = new Date(todayIST() + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + Math.max(1, days) - 1);
  return d.toISOString().slice(0, 10);
}
const args = process.argv.slice(2);
const has = f => args.includes(f);
const val = f => { const i = args.indexOf(f); return i >= 0 ? args[i + 1] : null; };
const days = parseInt(val('--days') || '7', 10);
if (isNaN(days) || days < 1 || days > 365) { console.error('--days 1-365 ke beech do'); process.exit(2); }

function readCurrent() {
  if (!fs.existsSync(FEATURED_PATH)) return {};
  try { return JSON.parse(fs.readFileSync(FEATURED_PATH, 'utf8')) || {}; } catch { return {}; }
}
function normalize(raw) {
  // flat ya app-export nested, dono ko ek shape mein lao
  const f = (raw.featured && typeof raw.featured === 'object') ? raw.featured : raw;
  const out = {};
  if (f && f.name && f.link) out.featured = {
    name: String(f.name), slug: String(f.slug || slugify(String(f.name))),
    iconUrl: String(f.iconUrl || ''), link: String(f.link),
    tagline: String(f.tagline || ''), untilDate: String(f.untilDate || ''),
  };
  const h = typeof raw.headline === 'string' ? { text: raw.headline } : raw.headline;
  if (h && String(h.text || '').trim()) out.headline = { text: String(h.text).trim(), untilDate: String(h.untilDate || '') };
  return out;
}
function save(state) {
  const flat = {};
  if (state.featured) Object.assign(flat, state.featured);
  if (state.headline) flat.headline = state.headline;
  if (!state.featured && !state.headline) {
    if (fs.existsSync(FEATURED_PATH)) fs.unlinkSync(FEATURED_PATH);
    console.log('featured.json hata diya — slot khaali.');
  } else {
    fs.writeFileSync(FEATURED_PATH, JSON.stringify(flat, null, 2) + '\n');
    console.log('featured.json likha:', JSON.stringify(flat, null, 2));
  }
  execFileSync(process.execPath, [path.join(__dirname, 'generate-catalog.js')], { stdio: 'inherit' });
  const cat = JSON.parse(fs.readFileSync(path.join(ROOT, 'catalog.json'), 'utf8'));
  console.log('catalog.json featured:', JSON.stringify(cat.featured));
  console.log('catalog.json headline:', JSON.stringify(cat.headline));
  console.log('AB featured.json + catalog.json push karo tab sab users ko dikhega.');
}
async function iconLive(url) {
  try {
    const r = await fetch(url, { method: 'HEAD', headers: HEADERS });
    const ct = r.headers.get('content-type') || '';
    return r.ok && (ct.startsWith('image/') || /\.(png|webp|svg|jpg|jpeg)(\?|$)/i.test(url));
  } catch { return false; }
}
async function findGithubIcon(full, branch) {
  const common = ['fastlane/metadata/android/en-US/images/icon.png', 'app/src/main/res/mipmap-xxxhdpi/ic_launcher.png',
    'app/src/main/res/mipmap-xxhdpi/ic_launcher.png', 'app/src/main/res/mipmap-xxxhdpi/ic_launcher.webp',
    'assets/icon.png', 'icon.png', 'docs/icon.png', 'docs/icon.svg', '.github/icon.png', 'images/icon.png'];
  for (const p of common) {
    for (const b of [branch, 'HEAD']) {
      const url = `https://raw.githubusercontent.com/${full}/${b}/${p}`;
      if (await iconLive(url)) return url;
    }
  }
  const r = await fetch(`https://api.github.com/repos/${full}/git/trees/${branch}?recursive=1`, { headers: HEADERS });
  if (!r.ok) return null;
  const tree = await r.json();
  const score = p => {
    const l = p.toLowerCase();
    if (!/\.(png|webp|svg)$/.test(l) || /(screenshot|banner|promo|feature-graphic|badge|social)/.test(l)) return -1;
    let s = 0;
    if (/ic_launcher|app_icon|appicon|launcher_icon/.test(l)) s += 50;
    if (/(^|\/)icon\.(png|webp|svg)$/.test(l)) s += 40;
    if (/fastlane\/metadata.*icon/.test(l)) s += 45;
    if (/mipmap-xxxhdpi/.test(l)) s += 20; else if (/mipmap/.test(l)) s += 8;
    if (/(test|sample|demo|example)/.test(l)) s -= 30;
    return s;
  };
  const best = (tree.tree || []).filter(t => t.type === 'blob').map(t => [score(t.path), t.path])
    .filter(x => x[0] > 0).sort((a, b) => b[0] - a[0])[0];
  if (!best) return null;
  const url = `https://raw.githubusercontent.com/${full}/${branch}/${best[1].split('/').map(encodeURIComponent).join('/')}`;
  return (await iconLive(url)) ? url : null;
}
async function fetchApp(link) {
  let m;
  if ((m = link.match(/github\.com\/([^/]+)\/([^/#?]+)/i))) {
    const full = `${m[1]}/${m[2].replace(/\.git$/, '')}`;
    const r = await fetch(`https://api.github.com/repos/${full}`, { headers: HEADERS });
    if (!r.ok) {
      // API limit khatm ho toh bina API: aam branch par icon probe karo.
      for (const branch of ['main', 'master']) {
        const icon = await findGithubIcon(full, branch).catch(() => null);
        if (icon) {
          const name = m[2].replace(/[-_]+/g, ' ').replace(/\b\w/g, c => c.toUpperCase()).trim();
          return { name, iconUrl: icon, link: `https://github.com/${full}/releases/latest`, desc: '' };
        }
      }
      return { error: 'GitHub repo/icon nahi mila (galat link, ya API limit + icon aam jagah par nahi) — --name/--icon do' };
    }
    const repo = await r.json();
    if (RISKY.test(repo.name + ' ' + (repo.description || ''))) return { error: 'risky type (mod/cracked) — featured nahi hoga' };
    const icon = await findGithubIcon(full, repo.default_branch);
    if (!icon) return { error: 'real icon nahi mila — guess nahi kiya, --icon se official icon URL do' };
    const name = repo.name.replace(/[-_]+/g, ' ').replace(/\b\w/g, c => c.toUpperCase()).trim();
    return { name, iconUrl: icon, link: `https://github.com/${full}/releases/latest`, desc: repo.description || '' };
  }
  if ((m = link.match(/f-droid\.org\/(?:[a-z-]+\/)?packages\/([\w.]+)/i))) {
    const id = m[1].replace(/\/$/, '');
    const icon = `https://f-droid.org/repo/${id}/en-US/icon.png`;
    if (!(await iconLive(icon))) return { error: 'F-Droid icon nahi mila — guess nahi kiya' };
    const name = id.split('.').pop().replace(/[-_]+/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
    return { name, iconUrl: icon, link: `https://f-droid.org/packages/${id}`, desc: '' };
  }
  // Play Store / koi bhi website: og:title + og:image (page jo khud bolta hai)
  try {
    const r = await fetch(link, { headers: { 'User-Agent': 'Mozilla/5.0', 'Accept-Language': 'en' } });
    if (!r.ok) return { error: 'page nahi khula (HTTP ' + r.status + ')' };
    const html = await r.text();
    const og = p => (html.match(new RegExp(`<meta[^>]+property=["']${p}["'][^>]+content=["']([^"']+)["']`, 'i')) || [])[1];
    let title = og('og:title'), image = og('og:image');
    if (!title || !image) return { error: 'naam/icon page se nahi mila — --name/--icon haath se do, guess nahi hoga' };
    title = title.replace(/\s*[-–—|:]\s*(Apps on Google Play.*)?$/i, '').trim();
    image = new URL(image, link).toString();
    if (RISKY.test(title)) return { error: 'risky type (mod/cracked) — featured nahi hoga' };
    return { name: title, iconUrl: image, link, desc: og('og:description') || '' };
  } catch (e) { return { error: 'fetch fail: ' + e.message }; }
}

(async () => {
  const state = normalize(readCurrent());
  if (has('--status')) {
    console.log('Abhi featured:', JSON.stringify(state.featured || null, null, 2));
    console.log('Abhi headline:', JSON.stringify(state.headline || null, null, 2));
    return;
  }
  let changed = false;
  if (has('--clear') || has('--clear-featured')) { delete state.featured; changed = true; }
  if (has('--clear') || has('--clear-headline')) { delete state.headline; changed = true; }
  if (val('--headline') !== null) {
    const text = String(val('--headline') || '').trim();
    if (!text) { console.error('--headline ke baad text do'); process.exit(2); }
    state.headline = { text, untilDate: untilForDays(days) }; changed = true;
  }
  if (val('--from-export')) {
    const raw = JSON.parse(fs.readFileSync(val('--from-export'), 'utf8'));
    const n = normalize(raw);
    if (n.featured) state.featured = n.featured;
    if (n.headline) state.headline = n.headline;
    changed = true;
  }
  const link = args.find(a => /^https?:\/\//i.test(a));
  if (link) {
    const app = await fetchApp(link);
    if (app.error) { console.error('RUKA:', app.error); process.exit(1); }
    const name = val('--name') || app.name;
    const iconUrl = val('--icon') || app.iconUrl;
    if (!(await iconLive(iconUrl))) { console.error('RUKA: icon URL live image nahi hai:', iconUrl); process.exit(1); }
    state.featured = {
      name, slug: slugify(name), iconUrl, link: app.link,
      tagline: val('--tagline') || (app.desc ? app.desc.replace(/\s+/g, ' ').trim().slice(0, 90) : ''),
      untilDate: untilForDays(days),
    };
    changed = true;
  }
  if (!changed) { console.error('Link / --headline / --clear / --status mein se kuch do. Upar usage padho.'); process.exit(2); }
  console.log('--- PREVIEW (KadakStore home top par aisa dikhega) ---');
  console.log(state.featured ? `👑 FEATURED: ${state.featured.name}\n   icon: ${state.featured.iconUrl}\n   link: ${state.featured.link}\n   tagline: ${state.featured.tagline}\n   until: ${state.featured.untilDate} (${days} din)` : '👑 FEATURED: khaali');
  console.log(state.headline ? `📢 HEADLINE: ${state.headline.text} (until ${state.headline.untilDate})` : '📢 HEADLINE: khaali');
  if (!has('--confirm')) { console.log('--- Ye sirf preview hai, kuch live nahi hua. Live karne ke liye --confirm jodo. ---'); return; }
  save(state);
})();
