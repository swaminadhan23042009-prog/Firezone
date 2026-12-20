# FireZone — Installable PWA

Ready-to-deploy Progressive Web App bundle for **FireZone** (20-player Battle Royale).

## Files
- `index.html` — Complete game with PWA tags and service worker registration
- `manifest.json` — App name, theme colors, fullscreen standalone config, and icons
- `sw.js` — Offline cache service worker
- `icons/icon-192.png` & `icons/icon-512.png` — Home-screen app icons

## Quick Deploy (Free HTTPS Hosting)
1. **Vercel** (recommended): Push this folder to a GitHub repo and import it in Vercel, or drag & drop via Vercel CLI (`vercel --prod`).
2. **Netlify Drop**: Unzip and drag this folder onto https://app.netlify.com/drop
3. **GitHub Pages**: Push to a repo and enable **Settings → Pages → Deploy from branch**.

## Install on Your Device
- **Android (Chrome)**: Open your deployed HTTPS link → tap **Install app** (or menu `⋮` → **Add to Home screen**).
- **iPhone / iPad (Safari)**: Open the link → tap **Share** → **Add to Home Screen**.
- **Desktop (Chrome / Edge)**: Click the **Install** icon in the address bar.
