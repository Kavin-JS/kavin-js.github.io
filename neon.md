# NEON — Portfolio Engineering Change Log

Complete record of architectural iterations, visual features, bug fixes, cleanups, and mobile/performance engineering performed on **Kavin JS's Portfolio** (`kavinjs.me`), leading up to the current production build (**`v37` · cache `kjs-v95`**).

---

## Current Release — `v37` (`?v=95` / `kjs-v95`) — Resume Link Update
* **Updated Resume PDF links (`index.html`):** Replaced all 5 occurrences of `https://raw.githubusercontent.com/Kavin-JS/Kavin-JS/main/resume.pdf` (Hero CTA, Dual Track ON TRACK card, Contact Resume card, Footer Direct Enquiries, and `30s Brief` modal) with `https://raw.githubusercontent.com/Kavin-JS/Kavin-JS/main/KavinJS_Resume.pdf`.
* **Cache sync:** Bumped `sw.js` (`kjs-v95`) and all HTML asset query strings to `?v=95`.

---

## Previous Release — `v36` (`?v=95` / `kjs-v95`) — Final Clean Sweep
* **Fixed broken `perf-lite` CSS selector (`assets/css/v2.css`):** Repaired the malformed `html.perf-lite #ctrail,html.perf-lite html.perf-lite *` rule so the Adaptive FPS Guardian cleanly hides `#ctrail` and zeroes animations on constrained devices.
* **Pruned remaining dead accordion CSS (`assets/css/v2.css`):** Removed unused legacy project-list selectors (`.pr`, `.ph`, `.pb`, `.pi`, `.pt`, `.ptk`, `.fc-acts`, `.vz`, `.pm`, `.pl`, `.tg`) and the dead `--sk` skew transform rule.
* **Eliminated per-frame `getComputedStyle()` inside `/work/*.html` constellation canvas (`assets/js/case.js`):** Cached `--lime` / `--lime-rgb` once (syncing on `kjs:accent`), lowered mobile/low-RAM particle count and DPR, and added `window.__perfLite` pause support so all 8 case-study pages stay smooth on 4 GB phones and 8 GB laptops.
* **Metadata & comment hygiene:** Updated `sitemap.xml` (`lastmod` `2026-12-14`), refreshed `site.webmanifest` description, aligned script header comments to `v94`, and synced `sw.js` (`kjs-v94`) across all 11 HTML pages.

---

## Previous Release — `v35` (`?v=95` / `kjs-v95`)

### 1. Christopher Nolan-Inspired IMAX Cinema Intro (`assets/js/intro.js`)
* Replaced the standard tech boot sequence with a 5-act, 11.6-second personal cinema title sequence modeled on *Interstellar*, *Inception*, *Tenet*, *Dunkirk*, and *Oppenheimer*:
  * **Act I · Prologue:** Chennai coordinates (`13.0827° N · 80.2707° E`, or personalized `?for=CompanyName`), wide-tracked IMAX title card (`TIME IS A SYSTEM.`), and igniting gravitational horizon.
  * **Act II · The Architect:** *Interstellar*-inspired **Gargantua black-hole event horizon** (bent upper/lower Einstein ring arcs, white-hot photon sphere, orbiting relativistic accretion particles) behind Kavin's real portrait (`profile-640.webp`), `KAVIN JS` monolith title, Amrita CSE (`8.02 CGPA`), and CachyOS Linux origin.
  * **Act III · The Construct:** *Inception*-style symmetrical folding ceiling/floor tesseract grids with 3 sequential IMAX project credit plates (`RagForge & AIKA`, `StyleMind AI`, `Caching, IoT & FP`).
  * **Act IV · Temporal Inversion:** *Tenet*-inspired dual live timecodes (`+00:07.4` forward / `-00:04.2` inverted) flip to **`ENTROPY · INVERTED ◂`**; starfield and accretion orbit physically reverse direction in mid-air while **`PR LEAD · AMCFOSS`** appears and the calligraphic `Kavin JS` signature draws itself live.
  * **Act V · 70mm IMAX Title Lock:** 2.39:1 letterbox bars physically open out to full-frame 70mm IMAX (`height: 0`), triggering an anamorphic horizon flare, shockwave burst, and clean vertical curtain rise into the live Hero.
* Added an opt-in Web Audio **IMAX Score (`♪ Score` / `M` key)**: syncopated 120 BPM *Dunkirk*/*Interstellar* mechanical pocket-watch ticks, deep *Inception*/*Tenet* BRAAAM brass swells on Act cuts, and a D-minor → Dmaj9 pipe-organ harmonic bloom.
* Fixed invalid DOM mounting: `#ki` now appends inside `document.body` (instead of `document.documentElement`), wraps animation frames in `try/catch` with guaranteed scroll unlock on both `html` and `body`, and supports swipe/arrow-key act stepping and one-tap **`Skip ↵`**.

### 2. Mobile Opening & 4 GB RAM Smoothness Overhaul
* **Eliminated blocking black `#ld` preloader (`index.html`, `v2.css`, `v2.js`):** Removed the full-screen `#ld` overlay that stalled repeat visits on mobile networks; pages without an active intro now paint the Hero instantaneously at `0 ms`.
* **Eliminated 687 KB Three.js download on phones (`assets/js/hero3d.js`):** Added an instant, zero-dependency **Canvas2D 3D engine** (`startLite2D()`) for screens `< 768px` and `<= 4 GB` RAM devices (`navigator.deviceMemory <= 4`). Supports all 4 Hero sculptures (`01 Knot`, `02 Lattice`, `03 Gyro`, `04 Galaxy`), all 3 finishes (`Chrome`, `Wire HUD`, `Obsidian`), `Burst ✳`, `Lock ⏸`, and live Studio Accent color syncing using ~2 MB RAM instead of 90+ MB WebGL VRAM.
* **Fixed contradictory mobile canvas hiding (`v2.css`):** Removed `@media(max-width:380px){#gl{display:none}}` so the lightweight mobile Hero canvas renders properly down to `320px`.
* **Fixed tall-section reveal stalls (`v2.js`):** Lowered `IntersectionObserver` thresholds (`.rv` to `0.01`, `.sts` to `0.15`) so tall stacked mobile sections never remain hidden.
* **Fixed case-study mobile lab grids (`assets/css/case.css`):** Forced multi-column inline grids across `/work/aika.html`, `ble.html`, `dsa.html`, `recommender.html`, and `voice.html` to collapse cleanly to `1fr` on `<= 740px` viewports.
* **Tightened mobile chrome (`v2.css`):** Added `overflow: hidden` on `.cf-wrap`, balanced 6-link mobile navbar spacing down to `320px`, full-width `Split / On Track / Off Track` controls, and `100dvh` safe sizing on the `30s Brief` dialog.

### 3. Full-Site Dead Code & CSS Cleanup
* **Pruned `assets/js/v2.js` (`33.2 KB → 14.7 KB`, -56%):** Removed dead `D`/`LAB`/`SL`/`thumb` project index arrays, unused `Ask my portfolio` BM25/3-gram retriever (`K`, `ask()`, `__askPortfolio`, `__retrievePortfolio`), and `#ld` preloader counter.
* **Pruned `assets/js/master.js` (`26.3 KB → 22.3 KB`):** Removed orphaned Visitor Lens Switcher (`#rec-bar`, `setLens`, `data-lens`), cleared any legacy `data-lens` state, and removed unused `measureCarbon` HUD hook.
* **Pruned `assets/js/showcase.js` (`24.1 KB → 18.1 KB`):** Removed orphaned Role Fit JD Matcher dialog (no UI triggers remaining after Command Palette removal).
* **Pruned `assets/css/v2.css` (~23 KB dead rules stripped):** Removed unused rules for `#cmdk`, `#kterm`, `#perf-hud`, `#bp-hud`, `#bp-box`, `.bp-line`, `data-bp`, `#ask-*`, `.ask-*`, `#wl`, `#fp`, `#kbh`, `.nav-dock`, `.nd-btn`, `.w-mode`, `#rec-bar`, `data-lens`, `#ld`, and `.fd-*`.
* **Cleaned `assets/css/sheet.css`:** Removed the last remaining `backdrop-filter: blur(8px)` rule on `.tbk` so zero backdrop-blur passes remain site-wide.
* **Documentation:** Rewrote `README.md` to accurately reflect the shipped site and added `neon.md` (this file).

---

## Full Iteration History (`v21` → `v34`)

### `v34` (`?v=92`) — Liquid Buttons & Low-RAM Guardrails
* Swapped `.btn:after` diagonal sheen for pure-GPU **Pointer-Origin Liquid Fill** buttons (`.btn`, `.cpb`, `.cf-cta`, `.cfd-lab`, `.f3-cta`) via single delegated `pointerover`/`pointerout` (`--lx`/`--ly`) scoped to fine-pointer desktops only (`0` hover overhead on touch phones).
* Added `navigator.deviceMemory <= 4` checks in `hero3d.js`, `intro.js`, and `fluid.js` to cap DPR at `1.0×` and shrink halo/environment textures by 4×.

### `v33` (`?v=91`) — Zero-Cost Micro-Polish Suite
* Added **Sliding Morphing Navigation Pill** (`.nav-ind` + `.ind-hi` contrast lock) gliding between navbar items on scroll and hover (`ultra.js`, `v2.css`).
* Added **Dynamic Animated Micro-Tooltips** (`#kjs-tip`) replacing plain browser `title` popups on desktop controls.
* Generated lightweight `96×96` hardware-tiled film grain (`assets/img/grain.png`, `1.65 KB`) via `body:after` (0 ms animation overhead).
* Added **Portrait Inner-Crop Parallax** (`--py-img`) on `#about .ph2` gated by `IntersectionObserver`.
* Added **Elastic Wall-Bounce Squash** (`sx`/`sy`) to Skills Ball Pit spheres (`skills.js`) and active button press squash (`.btn:active`).

### `v32` (`?v=90`) — Mobile Right-Edge Overflow & Hero Framing
* Fixed white horizontal gap on mobile (`html, body, main { overflow-x: clip; max-width: 100%; }`) and flattened tilted `.mq` marquee on `<= 740px`.
* Converted clipped `#hero-modes` bar into a clean 2-row pill wrap on mobile, synced `--nav-h: 104px`, hid desktop-only `Drag 3D knot` hint on touch screens, and locked Hero CTAs into a 2×2 grid.
* Repositioned the 3D Hero knot cleanly above copy on portrait phones.

### `v30`–`v31` (`?v=88`–`?v=89`) — Pond Ripple on `Let's talk.`
* Replaced Navier-Stokes fluid on `#contact .cfx` with an interactive **2D Damped Wave-Equation Pond Ripple** simulation + WebGL bilinear normal-refraction shader (with Canvas2D fallback), click/glide wakes, quiet raindrops, and live Studio Accent sync (`fluid.js`).
* Prototyped and later removed the `#pour-contact` SVG Pour Scroll transition (`v31`) in favor of the crisp diagonal `.ct:before` divider.

### `v29` (`?v=87`) — Personal 5-Act Cinema Intro & Touch Smoothness
* Replaced generic boot counter intro with a personal 5-act story intro (`intro.js`) and fixed touch-safe vertical scrolling across Hero, Cover-Flow (`lockedAxis` horizontal intent), and Skills Ball Pit (`touch-action: pan-y`).
* Replaced scroll-jumping `content-visibility: auto` with `contain: layout style`, fixed malformed `-webkit- saturate` CSS fragments, and added `viewport-fit=cover` + `env(safe-area-inset-*)`.

### `v27`–`v28` (`?v=85`–`?v=86`) — Clutter Removal, Accent Sync & Visual Bug Fixes
* Removed Command Palette (`⌘K`), CachyOS Terminal (`term.js`, -22 KB), CAD X-Ray (`B`), FPS HUD (`G`), and Shortcuts (`?`); moved the 4 **Studio Accent color dots** (`.nav-acc`) directly into the top navbar across all pages.
* Fixed Cover-Flow card spine overlap (`.cf-spine` switched to `writing-mode: vertical-rl` inside a dedicated 32px left gutter).
* Redesigned calligraphic brush-pen `Kavin JS` SVG signature.
* Wired Three.js Hero PMREM reflections (`buildEnv(hex)`) to rebuild dynamically whenever the user changes Studio Accent color.
* Fixed hardcoded olive-green labels (`#9ab826`, `#8fb520`) on `.poster` and fixed variable-font `Inter` interior stroke glitches on `Measure it.`, `.mt`, and `OFF TRACK` using `paint-order: stroke fill`.

### `v24`–`v26` (`?v=82`–`?v=84`) — `landonorris.com`-Inspired Structure & Effects
* Swapped Section `01` to **Dual Track (`#track`)**: interactive **ON TRACK** vs. **OFF TRACK** split showcase with topographic contours, compressed motorsport display rhythm, and staggered parallax collage strip.
* Added collector-style **Edition / Livery tags** to all 8 project sleeves, **`Lock ⏸` (`L` key)** on the 3D Hero, typed-word Easter eggs (`ship`, `lime`, `lando`), self-drawing signature strokes, and GPU split-curtain page transitions (`#ln-curtain`).
* Refined `#contact` footer into a clean 2-column Studio Footer (`01 · Code & Profiles`, `02 · Direct Enquiries`).

### `v21`–`v23` (`?v=79`–`?v=81`) — Unification, Crisp Rendering & >=24 FPS Engine
* Unified standalone `#archive` and `#wl` project list into one **Selected Projects 3D Cover-Flow** (`#work-cf`) with domain filters, active spec bar, and on-demand **3D Architecture Orbit** modal.
* Removed all ASCII/Braille portrait experiments (`v23`), restoring the real WebP/JPG portrait cleanly.
* Fixed text blur on 3D surfaces (removed `filter: drop-shadow` on 3D wrappers and permanent `will-change: transform`; locked active cards to exact `Z = 0`), fixed magnetic button `getBoundingClientRect()` feedback jitter in `fx3d.js`, and fixed `#th` rapid-click View Transition race.
* Eliminated all 30 full-screen `backdrop-filter: blur()` passes, fixed 22×/frame `getComputedStyle()` inside cursor trail, removed `:root --sk` scroll style-recalc thrashing, added zero-idle `IntersectionObserver` pauses on fluid/marquee, and added the silent background **Adaptive FPS Guardian** (`html.perf-lite`).

---

## Automated Verification Baseline (`v37`)
* All 11 HTML files validated via `HTMLParser` + `lxml.html` (0 unclosed tags, 0 duplicate IDs, 0 broken local links).
* All CSS files verified for balanced `{}` / `()` and zero `backdrop-filter` / malformed properties.
* All JS files and `sw.js` verified for balanced delimiters (`()`, `[]`, `{}`) and unified `?v=95` / `kjs-v95` cache sync.
* ZIP integrity verified via Python `zipfile.testzip() == None`.
