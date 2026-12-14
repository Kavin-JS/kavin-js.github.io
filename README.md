# Kavin JS — Developer & AI Portfolio

Static personal portfolio of **Kavin J S**, B.Tech Computer Science and Engineering undergraduate at **Amrita Vishwa Vidyapeetham, Chennai** (Class of 2028 · 8.02 CGPA), focused on **Full-Stack Engineering (FastAPI, React, PostgreSQL)**, **Generative AI & Hybrid RAG**, and **Systems / Linux**.

**Live site:** [https://kavinjs.me](https://kavinjs.me)  
**Full change log:** See [`neon.md`](./neon.md) for the complete history of architecture decisions, visual upgrades, cleanups, and mobile/performance optimizations.

---

## Highlights & Architecture

Zero build step, zero npm dependencies, and zero external tracking—plain semantic HTML, modular CSS, and Vanilla JS hosted directly on GitHub Pages.

| Section / Module | What It Does |
| :--- | :--- |
| **IMAX Cinema Intro (`assets/js/intro.js`)** | 5-act Christopher Nolan-inspired personal title sequence (*Interstellar* Gargantua accretion horizon, *Inception* folding tesseract grids, *Tenet* forward/inverted dual timecodes + mid-film entropy reversal, 70mm IMAX bar expansion, and opt-in watch-tick + BRAAAM/organ Web Audio score). Plays once per session; replay anytime via `/?intro` or skip via `/?nointro`. |
| **3D Studio Hero (`assets/js/hero3d.js`)** | 4 switchable 3D forms (`01 Knot`, `02 Lattice`, `03 Gyro`, `04 Galaxy`), 3 material finishes (`Chrome`, `Wire HUD`, `Obsidian`), `Burst ✳`, and `Lock ⏸` (`L` key). Uses full **Three.js r169** with live accent-synced PMREM chrome reflections on desktops, and an instant zero-dependency **Canvas2D 3D engine** on phones / 4 GB RAM devices (skipping the 687 KB Three.js download). |
| **Navbar & Live Theme (`assets/js/ultra.js`)** | Sliding morphing active pill, animated micro-tooltips, 4 live **Studio Accent** color dots (Electric Lime, Cyber Cyan, Signal Amber, Plasma Coral), `30s Brief` modal (`T`), and circular View Transition Light/Dark toggle (`◐`). |
| **`01` Dual Track (`#track`)** | Interactive **ON TRACK** (AI/RAG, FastAPI, IEEE semantic caching research) vs. **OFF TRACK** (AMCFOSS PR Lead, CachyOS Linux, creative web craft) split showcase with topographic contours and staggered parallax moments. |
| **`02` About (`#about`)** | Scroll-scrubbed statement illumination, self-drawing calligraphic `Kavin JS` signature (click to replay), framed portrait with subtle inner-crop parallax, and animated stats. |
| **`03` Selected Projects (`#work`)** | Unified **Build Archive 3D Cover-Flow** across all 8 engineered systems with domain filters (`All`, `AI & RAG`, `Systems & IoT`, `Algorithms & FP`), collector edition tags, active spec bar, and on-demand **3D Architecture Orbit Explorer** (`assets/js/arch3d.js`). |
| **`04` Leadership & Edu (`#lead`)** | AMCFOSS Public Relations Lead (200+ active student members) and Amrita Vishwa Vidyapeetham CSE academic milestones. |
| **`05` Skills (`#skills`)** | Interactive 2D rigid-body **Skills Ball Pit** (`assets/js/skills.js`) with `Zero-G` / `Gravity`, `Vortex`, `Scatter ✳`, elastic wall-bounce squash, and proficiency matrix. |
| **`06` Contact (`#contact`)** | Interactive WebGL/Canvas2D **Pond Ripple** simulation on `Let's talk.` (`assets/js/fluid.js`), 1-click Copy Email, `.vcf` vCard download, quick mail composer, and 2-column Studio Footer. |
| **8 Live Case-Study Labs (`/work/*.html`)** | Dedicated pages with interactive in-browser simulations for **RagForge** (BM25 + Dense RRF & reranking), **AIKA** (tenant isolation + WebCrypto PBKDF2), **StyleMind AI** (HSL outfit scorer), **Voice Wake-Word** (ROC threshold), **Recommender** (live SGD matrix factorization), **TransportSense** (Haskell `Either` pipeline), **BLE Presence** (RSSI trilateration), and **DSA Practice** (sorting & LCS DP visualizer). |

---

## Run Locally

Because pages load ES modules, self-hosted WOFF2 fonts, and relative assets, serve the folder over HTTP instead of opening `index.html` via `file://`:

```bash
python3 -m http.server 8000
```

Then open:
* **Main site:** `http://localhost:8000`
* **Replay Nolan IMAX intro:** `http://localhost:8000/?intro`
* **Skip intro directly:** `http://localhost:8000/?nointro`
* **Personalized recruiter link:** `http://localhost:8000/?for=CompanyName`

On Windows, use `py -m http.server 8000` if `python3` is unavailable.

---

## Repository Structure

```text
kavin-portfolio/
├── index.html                  # Home page (6 unified sections + 30s Brief dialog)
├── 404.html                    # Custom 404 page
├── CNAME                       # Custom domain (kavinjs.me)
├── sw.js                       # Service Worker (Network-First HTML, SWR versioned assets)
├── robots.txt / sitemap.xml    # Search indexing metadata
├── site.webmanifest            # PWA icons & theme config
├── README.md                   # Project documentation (this file)
├── neon.md                     # Complete change tracker & engineering log
├── shonowear/index.html        # Standalone redirect page to shop.kavinjs.me
├── work/                       # 8 interactive case-study & browser-lab pages
│   ├── ragforge.html
│   ├── aika.html
│   ├── stylemind.html
│   ├── voice.html
│   ├── recommender.html
│   ├── transportsense.html
│   ├── ble.html
│   └── dsa.html
└── assets/
    ├── css/
    │   ├── v2.css              # Core design system, themes, responsive & mobile rules
    │   ├── sheet.css           # Drafting-paper grid & section stamps
    │   └── case.css            # Case study & interactive lab styles
    ├── fonts/                  # Self-hosted Inter (variable) & JetBrains Mono WOFF2
    ├── img/                    # Portrait (WebP/JPG), OG preview, icons, tiled film grain
    ├── vendor/
    │   └── three.module.min.js # Three.js r169 (lazy-loaded on capable desktops only)
    └── js/
        ├── intro.js            # 5-act Nolan-inspired IMAX cinema title sequence
        ├── hero3d.js           # Dual engine: Three.js WebGL (desktop) + Canvas2D 3D (mobile/4GB)
        ├── fluid.js            # Pond Ripple wave engine (#contact) + WebGL2 fluid (/work/*)
        ├── showcase.js         # Dual Track switcher + Unified 3D Cover-Flow archive
        ├── arch-data.js        # Shared architecture node/edge definitions
        ├── arch2d.js           # 2D architecture schematic renderer
        ├── arch3d.js           # On-demand 3D Architecture Orbit modal
        ├── skills.js           # 2D rigid-body physics Ball Pit with elastic wall bounce
        ├── v2.js               # Core reveals, marquee, clock, 30s Brief, vCard, portrait parallax
        ├── fx3d.js             # Crisp 3D card tilt, pixel spotlight & stable magnetic buttons
        ├── ultra.js            # Accent swatches, sliding nav pill, tooltips, liquid buttons, SFX
        ├── master.js           # ?for= personalization, signature draw, shutter transitions, FPS guard
        ├── sheet.js            # Adaptive light/dark navbar contrast & drafting stamps
        ├── tap.js              # Mobile touch ripple feedback
        ├── case.js             # Case-study constellation background & 2D/3D schematic switcher
        └── lab-*.js            # 8 standalone in-browser engineering lab simulators
```

---

## Deploying to GitHub Pages

1. Copy the contents of `kavin-portfolio/` into the root of `Kavin-JS/kavin-js.github.io` (preserving `CNAME` set to `kavinjs.me`).
2. Bump the `?v=95` query strings and `CACHE = "kjs-v95"` in `sw.js` whenever updating cached assets.
3. Commit and push to `main`:

```bash
git add -A
git commit -m "Deploy polished portfolio (Nolan IMAX intro, mobile fixes, clean CSS/JS)"
git push origin main
```

---

## Performance & Accessibility Notes

* **Smooth on 4 GB RAM phones & 8 GB laptops:** Mobile viewports (`< 768px`) and `<= 4 GB` RAM devices bypass the 687 KB Three.js bundle via the Canvas2D 3D engine, disable heavy WebGL float-FBO passes, cap DPR at `1.0×`, and enforce an adaptive FPS guardian (`html.perf-lite`).
* **Zero `backdrop-filter` blur stalls:** Replaced full-screen backdrop blurs across `v2.css`, `sheet.css`, and `case.css` with clean high-contrast surfaces.
* **Reduced Motion:** Respects `prefers-reduced-motion: reduce` across the intro, Hero, parallax, marquee, Ball Pit, Pond Ripple, and liquid buttons.

---

## License

MIT — see [`LICENSE`](./LICENSE).
