# KJS_Portfolio — Kavin JS Developer & AI Portfolio

Static personal portfolio of **Kavin J S**, B.Tech Computer Science and Engineering undergraduate at **Amrita Vishwa Vidyapeetham, Chennai** (Class of 2028 · 8.02 CGPA), focused on **Full-Stack Engineering (FastAPI, React, PostgreSQL)**, **Generative AI & Hybrid RAG**, and **Systems / Linux**.

**Live site:** [https://kavinjs.me](https://kavinjs.me)  
**Change history:** See [`neon.md`](./neon.md) for the complete engineering log across all iterations.

---

## Architecture & Key Features

Zero build step, zero npm dependencies, and zero third-party tracking—plain semantic HTML, modular CSS, and Vanilla JS hosted directly on GitHub Pages.

| Section / Module | What It Does |
| :--- | :--- |
| **IMAX Cinema Intro (`assets/js/intro.js`)** | 5-act Christopher Nolan-inspired title sequence (*Interstellar* Gargantua accretion horizon, *Inception* folding tesseract grids, *Tenet* forward/inverted dual timecodes + mid-film entropy reversal, 70mm IMAX bar expansion, and opt-in watch-tick + BRAAAM/organ Web Audio score). Plays once per session; replay via `/?intro` or skip via `/?nointro`. |
| **3D Studio Hero (`assets/js/hero3d.js`)** | 4 switchable 3D forms (`01 Knot`, `02 Lattice`, `03 Gyro`, `04 Galaxy`), 3 finishes (`Chrome`, `Wire HUD`, `Obsidian`), `Burst ✳`, `Lock ⏸` (`L`), and a calm orbital stamp (`.badge`). Uses full **Three.js r169** with live palette-synced PMREM chrome reflections on desktops and an instant zero-dependency **Canvas2D 3D engine** on phones / `<= 4 GB` RAM devices. |
| **Navbar & Dot Palette Picker (`assets/js/ultra.js`)** | **Adaptive Studio Default** (Bright Mode = **Raw Titanium & Steel**, Dark Mode = **Swiss Editorial Press**) paired with a **dot-triggered palette picker** beside the IST clock (`Titanium · Swiss`, `Iron Man`, `Captain America`, `Precision Emerald`, `Carbon & Cadmium`) with an on-demand **Tempered Glass Break** shatter transition (+ Web Audio glass SFX when Sound is on), sliding active nav pill, animated micro-tooltips, `30s Brief` modal (`T`), and circular View Transition Light/Dark toggle (`◐`). |
| **`01` Dual Track (`#track`)** | Interactive **ON TRACK** (AI/RAG, FastAPI, IEEE semantic caching research) vs. **OFF TRACK** (AMCFOSS PR Lead, CachyOS Linux, creative web craft) split showcase with topographic contours and staggered parallax moments. |
| **`02` About (`#about`)** | Scroll-scrubbed statement illumination, self-drawing calligraphic `Kavin JS` signature (click to replay), framed portrait with subtle inner-crop parallax, and verified highlights. |
| **`03` Selected Projects (`#work`)** | Unified **Build Archive 3D Cover-Flow** across 8 engineered systems defaulting to **`Flagship (3)`** (`RagForge`, `AIKA`, `StyleMind AI`) plus `All (8)`, `AI & RAG`, `Systems & IoT`, `Algorithms & FP`, collector edition tags, and on-demand **3D Architecture Orbit Explorer** (`assets/js/arch3d.js`). |
| **`04` Leadership & Edu (`#lead`)** | AMCFOSS Public Relations Lead (200+ active student members) and Amrita Vishwa Vidyapeetham CSE academic milestones. |
| **`05` Skills (`#skills`)** | Interactive 2D rigid-body **Skills Ball Pit** (`assets/js/skills.js`) with `Zero-G` / `Gravity`, `Vortex`, `Scatter ✳`, elastic wall-bounce squash, and proficiency matrix. |
| **`06` Contact (`#contact`)** | Interactive WebGL/Canvas2D **Pond Ripple** simulation on `Let's talk.` (`assets/js/fluid.js`), 1-click Copy Email, `.vcf` vCard download, direct `KavinJS_Resume.pdf` links, quick mail composer, and 2-column Studio Footer. |
| **8 Live Case-Study Labs (`/work/*.html`)** | Dedicated pages with interactive browser simulations for **RagForge** (BM25 + Dense RRF & reranking), **AIKA** (tenant isolation + WebCrypto PBKDF2), **StyleMind AI** (HSL outfit scorer), **Voice Wake-Word** (ROC threshold), **Recommender** (live SGD matrix factorization), **TransportSense** (Haskell `Either` pipeline), **BLE Presence** (RSSI trilateration), and **DSA Practice** (sorting & LCS DP visualizer). |

---

## Run Locally

Serve the folder over HTTP (do not open `index.html` via `file://` because ES modules and fonts require HTTP):

```bash
unzip KJS_Portfolio.zip && cd KJS_Portfolio
python3 -m http.server 8000
```

Then open:
* **Main site:** `http://localhost:8000`
* **Replay Nolan IMAX intro:** `http://localhost:8000/?intro`
* **Skip intro directly:** `http://localhost:8000/?nointro`
* **Preview specific palette:** `http://localhost:8000/?palette=studio|ironman|cap|emerald|cadmium`
* **Personalized recruiter link:** `http://localhost:8000/?for=CompanyName`

On Windows, use `py -m http.server 8000` if `python3` is unavailable.

---

## Repository Structure

```text
KJS_Portfolio/
├── index.html                  # Home page (6 unified sections + 30s Brief dialog)
├── 404.html                    # Custom 404 page with interactive fluid title
├── CNAME                       # Custom domain (kavinjs.me)
├── sw.js                       # Service Worker (kjs-v105 · Network-First HTML, SWR assets)
├── robots.txt / sitemap.xml    # Search indexing metadata & archived-subpath disallow rules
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
    │   ├── v2.css              # Core design system, 5 palettes, responsive & mobile rules
    │   ├── sheet.css           # Drafting-paper grid & section title stamps
    │   ├── case.css            # Case study & interactive lab styles
    │   └── mobile.css          # Dedicated mobile layout layer (media <= 740px; desktop untouched)
    ├── fonts/                  # Self-hosted Inter (variable) & JetBrains Mono WOFF2
    ├── img/                    # Portrait (WebP/JPG), OG preview, icons, tiled film grain
    ├── vendor/
    │   └── three.module.min.js # Three.js r169 (lazy-loaded on capable desktops only)
    └── js/
        ├── intro.js            # 5-act Nolan-inspired IMAX cinema title sequence
        ├── hero3d.js           # Dual engine: Three.js WebGL (desktop) + Canvas2D 3D (mobile/4GB)
        ├── fluid.js            # Pond Ripple wave engine (#contact) + WebGL2 fluid (/work/*)
        ├── showcase.js         # Dual Track switcher + Flagship-first 3D Cover-Flow archive
        ├── arch-data.js        # Shared architecture node/edge definitions
        ├── arch2d.js           # 2D architecture schematic renderer
        ├── arch3d.js           # On-demand 3D Architecture Orbit modal
        ├── skills.js           # 2D rigid-body physics Ball Pit with elastic wall bounce
        ├── v2.js               # Core reveals, marquee, clock, 30s Brief, vCard, portrait parallax
        ├── fx3d.js             # Crisp 3D card tilt, pixel spotlight & stable magnetic buttons
        ├── ultra.js            # Dot palette menu, sliding nav pill, tooltips, liquid buttons, SFX
        ├── master.js           # ?for= personalization, signature draw, shutter transitions, FPS guard
        ├── sheet.js            # Adaptive light/dark navbar contrast & drafting stamps
        ├── tap.js              # Mobile touch ripple feedback
        ├── case.js             # Case-study constellation background & 2D/3D schematic switcher
        └── lab-*.js            # 8 standalone in-browser engineering lab simulators
```

---

## Deploying to GitHub Pages

1. Copy the contents of `KJS_Portfolio/` into the root of `Kavin-JS/kavin-js.github.io` (preserving `CNAME` set to `kavinjs.me`).
2. Bump `?v=105` query strings and `CACHE = "kjs-v105"` in `sw.js` whenever updating cached assets.
3. Commit and push to `main`:

```bash
git add -A
git commit -m "Deploy KJS_Portfolio (Titanium Light / Swiss Dark default, Iron Man & Captain America palettes)"
git push origin main
```

---

## Performance & Accessibility Notes

* **Smooth on 4 GB RAM phones & 8 GB laptops:** Mobile viewports (`< 768px`) and `<= 4 GB` RAM devices bypass the 687 KB Three.js bundle via the Canvas2D 3D engine, cap DPR at `1.0×`, and run an adaptive FPS guardian (`html.perf-lite`).
* **Zero `backdrop-filter` blur stalls:** Every stylesheet uses crisp opaque/tinted surfaces with WCAG 2.1 AA/AAA verified contrast ratios.
* **Reduced Motion:** Respects `prefers-reduced-motion: reduce` across the intro, Hero, badge, parallax, marquee, Ball Pit, Pond Ripple, and liquid buttons.

---

## License

MIT — see [`LICENSE`](./LICENSE).
