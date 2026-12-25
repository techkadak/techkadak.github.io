# TECH KADAK — Kadak Store Website

Founder: **Rohit Saini** · Free/open-source apps, official download links, Hinglish guides aur tech news.
Live: https://techkadak.co.in/ (GitHub Pages)
Blog & guides: https://techkadak.co.in/blog/ · Saare free apps: https://techkadak.co.in/apps.html
Founder: https://techkadak.co.in/rohit-saini.html

## Design
Rohit ke reference UI jaisa: mobile par bottom nav + category grid, PC/landscape par top nav + hero cards + right sidebar.
Logo: Rohit ka diya hua Tech Kadak logo (`assets.js` mein embedded hai, kyunki GitHub push sirf text files leta hai).

## Files
- `index.html` — poori website (hero, categories, daily apps, trending, saare apps, collections, favorites, articles, about)
- `style.css` — theme sirf upar ke `:root` variables mein hai; rang badalna ho to yahi badlo
- `app.js` — search, filter, sort, favorites, guide modal, share, theme, animations
- `data.js` — apps aur articles ka data; naya app jodna ho to yahan ek entry badhao
- `assets.js` — logo + favicon (base64)
- `admin.html` — Rohit ka admin panel (Gmail + password, pehli baar khud set hota hai; asli traffic ke liye Google Analytics jodna hoga)
- `sw.js` / `manifest.json` — tez load aur phone par app jaisa install

## AdSense
4 ad slots taiyaar hain (header, in-feed, sidebar, footer). Approval ke baad `index.html` ke head mein
commented script mein apna `ca-pub-XXXX` lagao aur slots mein ad code daalo.

## Sach wali limits
- GitHub Pages static hai: asli login, asli traffic count aur earning dashboard ke liye
  Google Analytics + Search Console + AdSense jodna hoga (admin panel mein steps diye hain).
- App cards par version/size nahi likha hai kyunki wo badalta rehta hai — fake number nahi dikhaya gaya.
- Guide ke screenshot steps samjhane wale phone frames hain, asli app screenshots nahi.

## Master prompt upgrade (2026-12-20)
Homepage order: hero → quick categories → Today's New Apps → Trending → Popular Categories →
Featured Collections → app library (filters/sort/search suggestions/recent searches) → articles →
favorites → newsletter → about → footer. App guide mein meta info (category/price/source/license)
aur problem-report link. Admin panel mein Naya App / Naya Article form hai jo taiyaar data
export karta hai (copy/download karke Meeku ko bhejo, live ho jayega). Terms page, PWA icon,
accessibility (skip link, focus, touch targets) aur mobile safe-area hardening bhi hai.
Static limits wahi hain: asli backend/database/server login, email sending aur traffic ke liye
Google Analytics/AdSense jodna padega.
