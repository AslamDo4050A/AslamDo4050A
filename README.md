# AslamDo4050A // Cyber Game Card

A fast, zero-build Cyberpunk / Neon Esports HUD player card featuring 18 games, 3D holographic foil ID cards, 47 gameplay screenshots, custom `AD // 4050A` esports logo, transparent Lenovo LOQ & Purple Galaxy S26 setup showcase, live IST squad status, downloadable Instagram Story card PNG, highlight reel, YouTube channel hub, skippable boot intro, and optional ambient synth beats mini-player.

## Easy Editing
All profile text, game IDs, Top 3 Podium games, highlight reel shots, YouTube videos, setup specs, socials, and UPI details live in one file: **`data.js`**.

- **Add Valorant Riot ID:** Open `data.js`, find `"Valorant"`, set `id: "YourName#TAG"`, and remove `status: "missing"`.
- **Change Top 3 Podium games:** Edit `topThree: ["Free Fire", "Clash of Clans", "Hill Climb Racing 2"]`.
- **Add YouTube clips:** Paste video IDs (the code after `v=`) into `youtube.videos`:
  ```js
  videos: [
    { id: "VIDEO_ID_HERE", title: "My Best Free Fire Clutch" }
  ]
  ```
- **Custom screenshot captions:** Replace any string inside `screenshots: [...]` with `{ src: "img/ff_11.jpg", caption: "My custom caption" }`.

## Free Hosting (Public Link for Instagram / Discord Bio)

### Option 1: Netlify Drop (Fastest — 30 seconds)
1. Go to https://app.netlify.com/drop
2. Drag and drop the extracted `aslamdo4050a-game-card` folder onto the page.
3. Done — copy your free `https://...netlify.app` link!

### Option 2: GitHub Pages
1. Create a public repo on GitHub (e.g. `aslamdo4050a-card`).
2. Upload all files from this folder (`index.html`, `styles.css`, `app.js`, `data.js`, `bg.mp4`, `README.md`, and `img/`).
3. Go to **Settings → Pages → Branch: `main` / `(root)` → Save**.
4. Your site goes live at `https://<your-username>.github.io/aslamdo4050a-card/`.

### Option 3: Vercel
1. Go to https://vercel.com/new and import the GitHub repo (or use the Vercel CLI).
2. No build command needed — leave defaults and click **Deploy**.

## Files Included
- `index.html` — Semantic page structure, modals & meta tags
- `styles.css` — Cyberpunk Neon HUD styles (dark neon & light cyber themes)
- `app.js` — 3D tilt, lightbox, canvas Story Card PNG generator, live IST clock, synth beats player & boot splash
- `data.js` — Editable configuration for everything on the page
- `bg.mp4` — Pure unfiltered looping background video
- `img/` — Custom `logo.png` / `logo.jpg`, `setup_loq.png`, `setup_s26.png`, 18 game covers, 47 screenshots, social icons & UPI QR codes
