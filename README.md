# Shadow Portfolio Hub

A futuristic crimson neon developer portfolio and community tools showcase built with pure HTML, CSS, and JavaScript, hosted free on GitHub Pages with an interactive Admin Panel (`admin.html`) to edit site text, links, tech cards, and projects.

## Project Structure

* `index.html` — Main public portfolio layout, live search, category filters, and preview modal
* `admin.html` — PIN-protected Admin Panel (`1234` by default) to edit text, links, stack cards, and projects
* `assets/js/projects.js` — Default portfolio configuration, stack items, and project entries
* `assets/js/store.js` — State storage, cross-tab sync, and optional remote backend sync helpers
* `assets/js/app.js` — Dynamic frontend renderer, search/filter logic, preview modal, and canvas grid animation
* `assets/js/admin.js` — Admin login, form editors, reordering, JSON import/export, and `projects.js` download
* `assets/css/style.css` — Crimson neon glassmorphic theme and responsive layout styles
* `assets/css/admin.css` — Admin Panel styling
* `worker/index.js` & `worker/wrangler.toml` — Optional Cloudflare Worker + KV backend for global multi-visitor saving
* `.github/workflows/deploy.yml` — Automated GitHub Pages deployment workflow on pushes to `main`

## Free Deployment on GitHub Pages

1. Open your repository (`shadowninja024/Shadow-Portfolio`) on the `main` branch.
2. Upload or update `index.html`, `admin.html`, and the `assets/js/` files (`projects.js`, `store.js`, `app.js`, `admin.js`).
3. Ensure **Settings → Pages → Build and deployment → Source** is set to **GitHub Actions** (or your active Pages branch).
4. Push or commit to `main` to deploy updates automatically.

## Using the Admin Panel

1. Open `admin.html` and log in with your Admin PIN (default: `1234`).
2. Update header/hero text, links, stats, About/footer text, tech cards, or project links and click save.
3. Changes reflect immediately on `index.html`, or sync globally across visitors when connected to a deployed Cloudflare Worker endpoint.
