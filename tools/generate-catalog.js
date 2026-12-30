#!/usr/bin/env node
/* Tech Kadak catalog.json generator — KadakStore app ke liye.
   data.js (window.TK_APPS / window.TK_LATEST) padhkar website root mein
   catalog.json likhta hai. Format app ke parser
   (app/lib/core/logic/app_catalog_logic.dart parseAppCatalog) ke hisaab se hai.

   Trending Top 3 roz badalta hai: aaj ki date (Asia/Kolkata) seed se
   trending:true apps ka deterministic shuffle — same din same top3,
   har din alag. Trending apps 3 se kam hon to latest date wale apps se bharo.

   Usage:
     node tools/generate-catalog.js                 # aaj (Asia/Kolkata)
     node tools/generate-catalog.js --date 2026-12-29   # kisi date ka top3 verify karo
     node tools/generate-catalog.js --out /tmp/catalog.json
   Daily auto-update: .github/workflows/auto-add-apps.yml roz auto-add ke
   baad ise chalata hai aur catalog.json commit karta hai.

   FEATURED / SPONSORED APP (Rohit ke kehne par hi):
   Website root mein featured.json rakho, generator use padhkar catalog.json
   ke "featured" field mein daal deta hai — app ke top par sponsored app
   dikhega. featured.json na ho / khaali ho / untilDate guzar gaya ho to
   featured: null rehta hai. Sample featured.json:
     {
       "name": "Example App",
       "slug": "example-app",
       "iconUrl": "https://example.com/icon.png",
       "link": "https://github.com/example/app/releases/latest",
       "tagline": "Ek line mein app kya karta hai",
       "untilDate": "2027-01-31"
     }
   Featured hatana ho to featured.json delete kar do ya untilDate guzarne do,
   phir ye generator dobara chalao (daily auto-update khud bhi kar dega).

   HEADLINE (Rohit ke kehne par hi): usi featured.json mein "headline" key
   rakho — catalog ke "headline" field mein jayegi, app ke top par banner
   text dikhega. Key na ho / untilDate guzar gaya ho to headline: null.
   Featured app ke bina sirf headline bhi chal sakti hai (aur ulta bhi):
     {
       "headline": { "text": "Aaj ka khaas offer — sirf aaj!", "untilDate": "2027-01-31" }
     } */
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');

/* ---- arguments ---- */
function argValue(name) {
  const eq = process.argv.find(a => a.startsWith(name + '='));
  if (eq) return eq.slice(name.length + 1);
  const i = process.argv.indexOf(name);
  return i >= 0 ? process.argv[i + 1] : null;
}
function todayIST() {
  // Asia/Kolkata = UTC+05:30, DST nahi hota.
  return new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
}
const trendingDate = argValue('--date') || todayIST();
if (!/^\d{4}-\d{2}-\d{2}$/.test(trendingDate) || isNaN(Date.parse(trendingDate + 'T00:00:00Z'))) {
  console.error('Galat --date, YYYY-MM-DD chahiye:', trendingDate);
  process.exit(2);
}
const outPath = argValue('--out') || path.join(ROOT, 'catalog.json');

/* ---- data.js padho ---- */
const ctx = { window: {} };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'data.js'), 'utf8'), ctx);
const apps = ctx.window.TK_APPS || [];
const latestPost = ctx.window.TK_LATEST || null;
if (!apps.length) { console.error('data.js mein TK_APPS khaali hai — catalog nahi banega.'); process.exit(2); }

/* ---- source link se derive karo ---- */
function deriveSource(link) {
  const url = String(link || '');
  const gh = url.match(/github\.com\/([^/?#]+)(?:\/([^/?#]+))?/i);
  if (gh) {
    const repo = gh[2] ? `${gh[1]}/${gh[2].replace(/\.git$/i, '')}` : gh[1];
    return { source: 'github', repo };
  }
  if (/f-droid\.org/i.test(url)) return { source: 'fdroid' };
  if (/play\.google\.com/i.test(url)) return { source: 'play' };
  return { source: 'web' };
}

const catalogApps = apps.map(a => {
  const { source, repo } = deriveSource(a.link);
  return {
    slug: a.slug || '',
    name: a.name || '',
    category: a.cat || '',
    tag: a.tag || '',
    description: a.desc || '',
    link: a.link || '',
    iconUrl: a.icon || '',
    limit: a.limit || '',
    emoji: a.emoji || '',
    dateAdded: a.date || '',
    trending: !!a.trending,
    guide: Array.isArray(a.guide) ? a.guide : [],
    source,
    ...(repo ? { repo } : {}),
  };
});

/* ---- date-seeded deterministic shuffle (mulberry32) ---- */
function seedFromDate(dateStr) {
  // FNV-1a hash — same date, same seed, har machine par same.
  let h = 0x811c9dc5;
  const s = 'techkadak-trending-' + dateStr;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function seededShuffle(list, dateStr) {
  const rand = mulberry32(seedFromDate(dateStr));
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/* Trending pool slug order mein sort karke shuffle karo taaki data.js ka
   order badalne se bhi same din ka top3 na badle. */
const trendingPool = catalogApps.filter(a => a.trending)
  .sort((a, b) => a.slug.localeCompare(b.slug));
const picked = seededShuffle(trendingPool, trendingDate).slice(0, 3);
if (picked.length < 3) {
  const have = new Set(picked.map(a => a.slug));
  const latestFirst = [...catalogApps]
    .sort((a, b) => (b.dateAdded || '').localeCompare(a.dateAdded || '') || a.slug.localeCompare(b.slug));
  for (const a of latestFirst) {
    if (picked.length >= 3) break;
    if (!have.has(a.slug)) { picked.push(a); have.add(a.slug); }
  }
}
const trendingTop3 = picked.map((a, i) => ({
  rank: i + 1,
  slug: a.slug,
  name: a.name,
  date: a.dateAdded,
}));

/* ---- featured / sponsored app + headline: featured.json ho to padho, warna null ---- */
function readFeaturedFile() {
  const featuredPath = path.join(ROOT, 'featured.json');
  if (!fs.existsSync(featuredPath)) return { featured: null, headline: null };
  let raw;
  try { raw = JSON.parse(fs.readFileSync(featuredPath, 'utf8')); }
  catch (e) { console.warn('WARNING featured.json parse nahi hua, featured/headline null rahenge:', e.message); return { featured: null, headline: null }; }
  if (!raw || typeof raw !== 'object') return { featured: null, headline: null };
  // KadakStore app ke Owner Promo screen ka export nested hota hai:
  // { "featured": {...}, "headline": {...} } — woh bhi chalega, flat bhi.
  const src = (raw.featured && typeof raw.featured === 'object') ? raw.featured : raw;

  let featured = null;
  if (src.name || src.slug || src.link) {
    featured = {
      name: String(src.name || ''),
      slug: String(src.slug || ''),
      iconUrl: String(src.iconUrl || ''),
      link: String(src.link || ''),
      tagline: String(src.tagline || ''),
      untilDate: String(src.untilDate || ''),
    };
    if (!featured.name || !featured.slug || !featured.link) {
      console.warn('WARNING featured.json mein name/slug/link lazmi hai, featured null rahega.');
      featured = null;
    } else if (featured.untilDate && featured.untilDate < trendingDate) {
      console.log(`featured "${featured.name}" ka untilDate ${featured.untilDate} guzar gaya — featured null.`);
      featured = null;
    }
  }

  let headline = null;
  const rawHeadline = typeof raw.headline === 'string' ? { text: raw.headline } : raw.headline;
  if (rawHeadline && typeof rawHeadline === 'object' && String(rawHeadline.text || '').trim()) {
    headline = {
      text: String(rawHeadline.text).trim(),
      untilDate: String(rawHeadline.untilDate || ''),
    };
    if (headline.untilDate && headline.untilDate < trendingDate) {
      console.log(`headline ka untilDate ${headline.untilDate} guzar gaya — headline null.`);
      headline = null;
    }
  }
  return { featured, headline };
}
const { featured, headline } = readFeaturedFile();

/* ---- reels.json: KadakStore "Aaj ki Reel" section ka data ----
   Roz nayi reel post ho to reels.json mein sabse upar entry jodo
   (title, date, url, cover, apps slugs) — app bina update ke
   nayi reel dikha dega. File na ho/galat ho to reels: [] */
function readReelsFile() {
  try {
    const raw = JSON.parse(fs.readFileSync(path.join(ROOT, 'reels.json'), 'utf8'));
    const list = Array.isArray(raw) ? raw : raw.reels;
    if (!Array.isArray(list)) return [];
    return list
      .filter(r => r && r.url && Array.isArray(r.apps) && r.apps.length)
      .map(r => ({
        title: String(r.title || ''),
        date: String(r.date || ''),
        url: String(r.url),
        cover: String(r.cover || ''),
        apps: r.apps.map(String),
      }));
  } catch (_) { return []; }
}
const reels = readReelsFile();

const catalog = {
  generatedAt: new Date().toISOString(),
  source: 'https://techkadak.co.in/data.js',
  totalApps: catalogApps.length,
  latestPost,
  reels,
  featured,
  headline,
  trendingTop3,
  trendingDate,
  apps: catalogApps,
};

fs.writeFileSync(outPath, JSON.stringify(catalog, null, 2) + '\n');
console.log(`catalog.json: ${catalogApps.length} apps, trending pool ${trendingPool.length}, date ${trendingDate}`);
console.log('trendingTop3:', trendingTop3.map(t => `${t.rank}. ${t.name} (${t.slug})`).join(' | '));
console.log('likha:', outPath);

/* ---- icon report: har app ka real official icon lazmi hai ----
   Bina icon wala app app mein sirf letter dikhata hai. Naye apps auto-add
   mein bina real icon ke add hi nahi hote (tools/auto-add-apps.js findIcon
   check); yahan missing/dead ki list har generate par report hoti hai taaki
   purane apps bhi pakde jayein. Dead check ke liye: --check-icons */
const noIcon = catalogApps.filter(a => !a.iconUrl);
if (noIcon.length) {
  console.warn(`WARNING icon missing (${noIcon.length}): ${noIcon.map(a => `${a.slug} (${a.name})`).join(', ')}`);
  console.warn('Inka real official icon data.js mein jodo — guess/fake icon kabhi nahi.');
} else {
  console.log('icon report: saare apps ke paas icon URL hai.');
}
if (process.argv.includes('--check-icons')) {
  (async () => {
    const withIcon = catalogApps.filter(a => a.iconUrl);
    const dead = [];
    let i = 0;
    async function checkOne(a) {
      try {
        let r = await fetch(a.iconUrl, { method: 'HEAD', redirect: 'follow', signal: AbortSignal.timeout(15000), headers: { 'User-Agent': 'Mozilla/5.0 TechKadakIconCheck' } });
        let ct = r.headers.get('content-type') || '';
        if (!r.ok || !ct.startsWith('image/')) {
          r = await fetch(a.iconUrl, { method: 'GET', redirect: 'follow', signal: AbortSignal.timeout(20000), headers: { 'User-Agent': 'Mozilla/5.0 TechKadakIconCheck', Range: 'bytes=0-1023' } });
          ct = r.headers.get('content-type') || '';
          try { await r.body?.cancel(); } catch {}
        }
        if (!((r.ok || r.status === 206) && ct.startsWith('image/'))) dead.push(`${a.slug} (${a.name}) http=${r.status} ${ct} ${a.iconUrl}`);
      } catch (e) { dead.push(`${a.slug} (${a.name}) error=${e.cause?.code || e.name} ${a.iconUrl}`); }
    }
    async function worker() { while (i < withIcon.length) await checkOne(withIcon[i++]); }
    await Promise.all(Array.from({ length: 24 }, worker));
    console.log(`icon live-check: verified=${withIcon.length - dead.length} dead=${dead.length} missing=${noIcon.length} total=${catalogApps.length}`);
    dead.forEach(d => console.warn('DEAD icon:', d));
  })();
}
