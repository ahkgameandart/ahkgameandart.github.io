# ahkgameandart.com

Static site for AHK Game&Art (EN at `/`, TR at `/tr/`). No build step needed: these files are the site.

## Pages
- `/` and `/tr/`: home page with the Flying Balloon section
- `/privacy/` and `/tr/privacy/`: privacy policy (`/privacy.html` redirects to `/privacy/`)
- `/app-ads.txt`: empty for now; add AdMob / AppLovin lines here later
- `404.html`, `robots.txt`, `sitemap.xml`, `CNAME` (ahkgameandart.com), `.nojekyll`

## Publishing (GitHub Pages + Cloudflare)
1. Put all files at the root of the `ahkgameandart/ahkgameandart.github.io` repository (main branch).
2. Repository Settings → Pages: deploy from branch `main` / root. Custom domain: `ahkgameandart.com`.
3. Cloudflare DNS (set to **DNS only**, grey cloud):
   - `A` @ → 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153
   - `AAAA` @ → 2606:50c0:8000::153, 2606:50c0:8001::153, 2606:50c0:8002::153, 2606:50c0:8003::153
   - `CNAME` www → ahkgameandart.github.io
4. After the certificate is issued, enable **Enforce HTTPS** in Pages settings.
5. Cloudflare Email Routing: destek@ahkgameandart.com → ahkgameandart@gmail.com.

## When Flying Balloon goes live (Dec 20)
In `index.html` and `tr/index.html`, change the badge text "Coming Dec 20 on" / "20 Aralık'ta" to "Get it on" / "Hemen indir", and the "New · Dec 20" / "DEC 20" tags as you like.
