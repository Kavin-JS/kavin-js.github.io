## Current Release — `KJS_Fusion` (`v62` · `?v=410` / `kjs-fusion-v410`) — Kinetic Fluid & Constellation Case Studies + Lab Overflow Fix
* **Rebuilt all 8 `/work/*.html` case studies & `404.html` with interactive GPU Fluid + Constellation stages (`assets/js/fluid.js`, `assets/js/case-fx.js`, `assets/js/fx3d.js`, `assets/css/case-fusion.css`):**
  * Replaced the crushed circular SVG text ring on subpages with the interactive **WebGL2 / Water-Pond Fluid Title Banner (`.cfx`)** + **Blueprint Constellation Canvas (`.ch-fx`)** framed inside `.pst-bezel`.
  * Restored **3D Pointer Tilt + Pixel-Exact Spotlight Cards** (`[data-spot]`, `[data-tilt]`) across all 3 Overview tabs (`Design Decisions`, `What Went Wrong` / `Failure Modes`, `Next Steps` / `Benchmarks`) and magnetic pull (`[data-mag]`) on buttons.
  * Gave dark lab stages vibrant studio accent telemetry across all 4 colorways (including warm amber-gold `#f5b82e` when `Monochrome Poster` is active on Home) so labs never look dull or washed-out.
* **Fixed RagForge ranked-list overflow (`assets/css/case-fusion.css`):** Added `overflow: hidden` on `.rl` so row 7 (`Inverted index`) and hidden rows stay cleanly clipped inside `#rl`.
* **Cache sync:** Precached `fluid.js`, `case-fx.js`, and `fx3d.js` in `sw.js` (`kjs-fusion-v410`) and synced all pages to `?v=410`.

---

## Previous Release — `KJS_Fusion` (`v61` · `?v=409` / `kjs-fusion-v409`) — Full Subpage Stability, 3D Orbit Modal & SVG Repair
* **Fixed subpage curtain clipping & sticky section desync (`assets/js/poster-engine.js`, all 8 `work/*.html`):** Added a height-gated `ResizeObserver` on `.pst-body` / `.pst-sec` (only re-measuring on `>= 2px` height deltas so interactive sliders stay 60 FPS), moved `poster-engine.js` to execute AFTER `arch2d.js` and `lab-*.js` on every `/work/*.html` page, upgraded sticky-safe anchor scrolling (handling `/#id` seamlessly), and prevented desktop wheel damping from fighting interactive canvases.
* **Fixed `3D Orbit` modal & theme colors (`assets/js/arch3d.js`, `assets/css/fusion.css`):** Implemented `window.openArch3D(projectIndex)` / `window.closeArch3D()` so every `3D Orbit` button on `index.html` opens an interactive, theme-synced 3D architecture modal; fixed the infinite-recursion fallback in `getAcc()`; replaced hardcoded neon-lime node gradients with live palette colors + `kjs:accent` redraw; moved unified `.a3-*` styles into `fusion.css`.
* **Restored camelCase SVG animations & missing `.viz` styles (`work/ragforge.html`, `work/aika.html`, `work/stylemind.html`, `assets/css/case-fusion.css`):** Restored exact `viewBox`, `attributeName`, `keyTimes`, and `repeatCount` attributes from the original SVGs and restored `.viz .glyph`, `.viz .scan`, `.viz .typing`, `.viz .dot-b`, `.viz .fit`, and scan/typing keyframes.
* **Polished Hero back pills, mobile lab stacking, `404.html`, `shonowear/index.html`, and AI Assistant cross-page links:** Stripped text-stroke smear on `.pst-case-back` and mirrored it cleanly across `.pst-pink.is-a` / `.is-b`, enforced single-column mobile stacking over inline `grid-template-columns`, removed stray `data-tail` on `404.html`, fixed `--fg`/`--bg` button contrast on `shonowear/index.html`, and changed AI Assistant's Skills link to `/#pst-s-skills`.

---

## Previous Release — `KJS_Fusion` (`v60` · `?v=408` / `kjs-fusion-v408`) — Deduplicated Contact Ending & Complete Case-Study Tabs
* **Eliminated Contact repetition & duplicate Closing Hero (`index.html`, `assets/css/fusion.css`, `assets/js/fusion.js`):**
  * Removed the redundant `mailto:` message form, removed the duplicate `EMAIL` row from the Contact profile strip (now a crisp 3-column `GitHub` / `LinkedIn` / `LeetCode` bar), and removed the duplicate full-screen Closing `KAVIN JS` Hero Poster + creeping bottom wave.
  * Converted `#contact` into the final full-width editorial spread with `Send Email ↗`, `Copy Email`, `Save vCard ↓`, `Resume PDF ↗`, the 3-column profile strip, and a clean single-line `© 2026 Kavin JS · Chennai, India` + `Back to top ↑` footer.
* **Restored `What Went Wrong` & `Next Steps` Overview tab panes across all 7 migrated `/work/*.html` labs:** Every one of the 8 case-study pages now has all 3 Overview tabs working with real content.
* **Cache sync:** Bumped `sw.js` (`kjs-fusion-v408`) and all HTML pages to `?v=408`.

---

## Previous Release — `KJS_Fusion` (`v59` · `?v=407` / `kjs-fusion-v407`) — Interactive Physics Lanyard ID Card in About
* **Replaced static portrait in `#about` with React Bits-style Interactive Physics Lanyard (`assets/js/lanyard.js`, `assets/css/fusion.css`, `index.html`):** Built a zero-dependency 9-node Verlet fabric strap + coupled 3D rigid-body ID badge hanging from the top of `#about`—featuring grab/drag/toss physics (with corner-torque rotation & dynamic laminated glare), click/tap 180° 3D spring flip revealing verified credentials & barcode on the back, scroll-into-view drop impulse, full 4-theme + polarity adaptation, touch-scroll safety (`touch-action: pan-y` on stage, `none` on card), and `0%` idle CPU auto-sleep.
* **Cache & cursor sync:** Added `/assets/js/lanyard.js?v=407` to `sw.js` (`kjs-fusion-v407`), hid the custom ring cursor over `.kjs-lan-card` for clean grab feedback, and bumped all pages to `?v=407`.

---

## Previous Release — `KJS_Fusion` (`v58` · `?v=406` / `kjs-fusion-v406`) — Full Subpage Unification (All 8 Labs + 404 + Shonowear)
* **Unified EVERY redirected page onto the Poster × KJS_Fusion design & animation engine (`assets/css/case-fusion.css`, `assets/js/fusion.js`, all 8 `work/*.html`, `404.html`, `shonowear/index.html`):**
  * Rebuilt all 7 existing case studies (`ragforge`, `aika`, `stylemind`, `voice`, `recommender`, `transportsense`, `ble`) and created a brand-new **`/work/vericache.html`** + `assets/js/lab-vericache.js` interactive **L1 Redis → L2 FAISS → L2.5 Zero-LLM Semantic Cache Gate Simulator** (plus VeriCache node graph at `ARCH_DATA[7]`).
  * Every case study now shares the exact `.pst-bezel` frame, dual-layer circular optical-inversion Hero with rotating SVG stack ring, word-by-word Overview statement reveal, `shear` / `valley` / `wave` geometric section handoffs, inertial wheel scroll, custom ring cursor, Brief Version modal, Theme-Adaptive AI Assistant, and the 4-theme glowing-dot switcher with Clear Water-Glass Break & `◐` Polarity Flip synced via `localStorage`.
  * Rebuilt `404.html` and `shonowear/index.html` in the exact same Poster aesthetic & theme tokens.
* **Pruned 11 obsolete legacy files (-236,087 bytes):** Deleted `v2.css`, `case.css`, `sheet.css`, `grain.png`, `case.js`, `fluid.js`, `fx3d.js`, `master.js`, `sheet.js`, `tap.js`, and `ultra.js` so the entire site runs on one lean, unified engine.
* **Cache & sitemap sync:** Added `/work/vericache.html` to `sitemap.xml`, precached `case-fusion.css?v=406` in `sw.js` (`kjs-fusion-v406`), and synced all pages to `?v=406`.

---

## Previous Release — `KJS_Fusion` (`v57` · `?v=405` / `kjs-fusion-v405`) — Removed DSA Project, Fixed Circle Labels & Site-Wide Wording Audit
* **Removed `DSA Practice` completely (`index.html`, `work/dsa.html`, `assets/js/lab-dsa.js`, `arch-data.js`, `sitemap.xml`, `work/ble.html`):** Dropped project `[09]` and its lab files, re-indexed Projects cleanly to `01 / 08`–`08 / 08` (creating a symmetric 2×4 desktop index grid and restoring light→dark contrast from Card `08 BLE Presence` into the dark `Skills` shear handoff), and looped `work/ble.html`'s next-case link back to `/work/ragforge.html`.
* **Fixed every Project orb label & card consistency (`index.html`):** Replaced inaccurate `'Written in ESP32'`, `'Written in FastAPI'`, and `'Written in React'` circle labels with accurate phrasing (`Built on ESP32 · C++`, `Built with FastAPI · pgvector`, `Built with React · Vision + LLM`, `Built in Python · Cloud Gateway`), gave `StyleMind AI` a matching hollow outlined `04` bottom-right numeral, and removed redundant years from right-side `.pst-ctags` so they stop wrapping onto awkward orphan lines.
* **Full-page wording polish (`index.html`, `assets/js/fusion.js`):** Tightened About bio, unified en-dash dates (`Jun 2026 – Present`, `Aug 2024 – May 2028`), replaced meta-instructional kickers in Experience & Certifications with clean editorial captions, renamed `DBMS Certificate` → `Database Management Systems (DBMS)`, removed internal phrasing (`paid`, `CachyOS`, `$0 spend`) from Brief Version & VeriCache modals, polished Closing Poster (`Thanks for visiting`), and aligned AI Assistant intro/chips in third-person.
* **Cache sync:** Bumped `sw.js` (`kjs-fusion-v405`) and all HTML pages to `?v=405`.

---

## Previous Release — `KJS_Fusion` (`v56` · `?v=404` / `kjs-fusion-v404`) — Removed Redundant Section & Accurate VeriCache Project Framing
* **Removed `#pst-s-activity` completely (Option 4):** Eliminated the redundant Metrics/Activity section and its unused CSS/GitHub fetch so **Experience & Education** flows directly into **Certifications**, **Contact**, and the **Closing Poster**.
* **Rebalanced alternating Light/Dark rhythm & handoffs (`index.html`, `assets/css/fusion.css`):** Flipped **Certifications** (`z-index: 5`, `stair` handoff) to dark with high-contrast light tickets, **Contact** (`z-index: 6`, `tilt` handoff) to light with a dark message card, and **Closing Poster** (`z-index: 7`, `wave` handoff) to dark so every section handoff maintains crisp contrast across all 4 color themes and `◐` polarity flip.
* **Reframed `VeriCache` (`01 / 09`) strictly as an active project:** Dropped premature IEEE submission/paper badges and updated the card, Architecture modal (`#kjs-paper`), Brief Version, and AI Assistant to match `vericache_research_plan.md` (FastAPI, Redis L1 exact cache, FAISS + MiniLM L2 search, CPU-only L2.5 `spaCy` + regex entity/number/negation guard).
* **Cache sync:** Bumped `sw.js` (`kjs-fusion-v404`) and all HTML pages to `?v=404`.

---

## Previous Release — `KJS_Fusion` (`v55` · `?v=403` / `kjs-fusion-v403`) — Engineering Metrics Matrix & VeriCache Capstone in Projects
* **Moved `VeriCache` Capstone Research Paper into `Projects` (`01 / 09`):** Promoted VeriCache (`B.Tech CSE Capstone · IEEE Conference Submission`) out of Experience into the flagship `[01]` Project deck slot with a dedicated `Paper Abstract ↗` modal detailing the 3-stage verification pipeline (Exact Hash → Dense Vector Similarity → Entity/Negation Guard), shifted the 8 live browser labs cleanly to `02 / 09`–`09 / 09` with alternating light/dark slides and all 6 Poster transitions, and aligned the Experience rolling Year Reel cleanly to 2 milestones (`2026` AMCFOSS PR Lead, `2024` Amrita B.Tech CSE).
* **Replaced sparse 53-week GitHub heatmap (`#pst-s-activity`) with a high-signal `Metrics` & 4-Pillar Engineering Domain Breakdown:** Removed `GITHUB STARS: 0`, `RECENT ACTIVE DAYS: 9 days`, and the empty 53-week grid. Retained the Poster stepped heading (`Metrics`), giant rolling odometer (`09 ENGINEERED SYSTEMS & CAPSTONE`), and `[data-grid]`/`[data-wk]` scroll-wipe choreography across 4 architectural domain cards (`AI, RAG & Cloud LLM`, `Full-Stack & Data APIs`, `Edge, IoT & Pure FP`, `CS Core & Benchmarking`) plus a single lightweight GitHub API call keeping `Public Repos` live.
* **Cache sync:** Bumped `sw.js` (`kjs-fusion-v403`) and all HTML pages to `?v=403`.

---

## Previous Release — `KJS_Fusion` (`v54` · `?v=402` / `kjs-fusion-v402`) — Polish, Theme-Synced AI Chat, Brief Version, Favicon & Cleanup
* **Fixed serif fallback & redesigned AI Assistant (`assets/css/fusion.css`, `index.html`, `assets/js/fusion.js`):** Moved `--pst-font` and `--pst-mono` onto `:root` so sibling overlays outside `<main class="pst">` render cleanly in Mona Sans/Inter + Geist Mono/JetBrains Mono. Upgraded AI Assistant styling with online status dot, pill prompt chips, animated bubbles, and live theme color adaptation, and hid the custom ring cursor inside overlays.
* **4 visually distinct, working themes (`Monochrome Poster`, `Raw Titanium & Steel`, `Swiss Editorial Press`, `Carbon & Cadmium`):** Wired `--hero-bg`, `--hero-fg`, `--hero-disc`, `--hero-inv`, `--hero-ring`, and `--ai-*` tokens so clicking any theme in the glowing-dot picker visibly transforms the Hero, rings, accents, AI Assistant, and Brief Version dialog (all contrast ratios verified ≥ 4.8:1).
* **Removed occluded 3D disc canvas behind `KAVIN JS` (`index.html`, `fusion.js`, `fusion.css`):** Deleted `#kjs-hero-3d` and `.kjs-3d-hint` so the circular poster wordmark is razor-sharp with zero overlapping text.
* **Renamed & redesigned `30-Second Brief` → `Brief Version`:** Clean executive overview modal with smooth entrance animation, theme sync, and automatic mutual exclusion with the AI Assistant & palette menu.
* **Regenerated Favicon & PWA icons (zero neon lime):** Generated fresh dark `#111111` rounded monogram `K` + Swiss crimson dot icons (`assets/favicon.svg`, `favicon.ico`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`).
* **Cleaned minimal footer & pruned 6 unused legacy files (-802 KB):** Removed verbose font credit, Sound toggle, and Replay Intro from the footer; deleted unreferenced `three.module.min.js`, `hero3d.js`, `intro.js`, `showcase.js`, `skills.js`, and `v2.js`.
* **Smoothness pass (`assets/js/poster-engine.js`):** Added desktop inertial wheel-scroll damping (bypassing touch, pinch-zoom, and inner scrollable modals/chat).

---

## Previous Release — `KJS_Fusion` (`v53` · `?v=401` / `kjs-fusion-v401`) — Fix Poster Scroll Engine & Entry Intro
* **Fixed `ReferenceError: e is not defined` inside `assets/js/poster-engine.js`:** Declared module-level `let e;` (the cached 2D canvas text-measurement context from `3nyse-c-8mtyc.js`) at the top of the strict-mode IIFE. Previously, `measure()` threw on its first call before setting `N = true`, preventing `onScrollFrame` from running the Hero disc expansion, Bio word reveal, all 6 Project deck transitions, section handoffs, Skills gliding inversion band, rolling Year Reel, Activity odometer, and punched Certification tickets.
* **Restored initial iris-draw intro on every page load (`index.html`):** Removed `sessionStorage` auto-skip so `.ffl--poster` plays cleanly on every fresh visit or reload (skip via `/?nointro` or `prefers-reduced-motion`).
* **Self-hosted condensed font fallbacks & Network-First code caching (`assets/css/fusion.css`, `sw.js`):** Added `@font-face` metric-adjusted fallbacks (`Mona Sans Fallback` / `Geist Mono Fallback`) backed by local WOFF2 fonts for instant condensed proportions before web fonts load or offline, fixed `[data-invert="1"]` cascade order, and switched `sw.js` (`kjs-fusion-v401`) to Network-First for `.html`, `.css`, and `.js`.

---

## Previous Release — `KJS_Fusion` (`v52` · `?v=400` / `kjs-fusion-v400`) — Poster × KJS_Portfolio Unique Hybrid
* **Ported exact Poster visual & scroll choreography engine to zero-dependency Vanilla JS (`assets/css/fusion.css`, `assets/js/poster-engine.js`):** Preserved the `.pst-bezel` frame, `.ffl--poster` iris intro, dual-layer `clip-path: circle(...)` optical inversion, all 6 project deck transitions (`iris`, `sweep`, halftone canvas `screen`, `rise`, `behind`, `register`), 6 geometric section handoffs (`shear`, `valley`, `lift`, `stair`, `tilt`, `wave`), gliding Skills band, rolling Experience Year Reel, Activity odometer + 53-week grid, and pinned punched Certification tickets—with native `<= 760px` mobile rules.
* **Fused signature KJS_Portfolio features (`assets/js/fusion.js`, `index.html`):** Embedded a live 60 FPS Canvas2D 3D torus-knot/gyroscope inside the Hero disc (drag to spin, click to morph), added the 7-palette glowing dot switcher (`Monochrome Poster`, `Raw Titanium & Steel`, `Swiss Editorial Press`, `Iron Man`, `Captain America`, `Precision Emerald`, `Carbon & Cadmium`) with Clear Water-Glass Break shatter + `◐` polarity flip, wired calligraphic signature replay, `30s` Recruiter Brief (`T`), collapsible Skills Physics Ball Pit drawer, on-demand 3D Architecture Orbit (`arch3d.js`), all 8 `/work/*.html` browser labs, live GitHub API hydration, and `Chat with Kavin JS` AI assistant.

---

# NEON — Portfolio Engineering Change Log

Complete record of architectural iterations, visual features, bug fixes, cleanups, and mobile/performance engineering performed on **Kavin JS's Portfolio** (`kavinjs.me`), leading up to the current production build (**`KJS_Portfolio` (`v49` Clear Water-Glass Break · cache `kjs-v108`)**).

---

## Current Release — `KJS_Portfolio` (`v49` · `?v=108` / `kjs-v108`) — Smooth Clear Water-Glass Break Effect
* **Optical clear water-glass shatter engine (`assets/js/ultra.js`):**
  * Removed the cloudy full-screen frost wash and impact screen-shake in favor of crystal-clear transparency (`0.045–0.09` base fill) so the page stays sharp right through the breaking glass.
  * Replaced stepped ring snapping with a continuously propagating fracture wave (`easeOutCubic` segment clipping) led by dual translucent liquid-surface caustic ripple rings.
  * Switched to progressive radial shard detachment (`detachT` scaled by distance from click), buoyant air/water drag (`Math.exp(-1.55 * dt)`), softer gravity (`880 px/s²`), slow 3D facet tilt, travelling specular sheen triangles, subtle prismatic offset rim edges, and clear diamond water-crystal droplets.
  * Refined procedural `playSfx("shatter")` into a softer bandpass crystal shimmer + pure-sine harmonic water-glass chime.
* **60 FPS PMREM debounce (`assets/js/hero3d.js`):** Instant Three.js lights, wires, halo, and particles update immediately on `kjs:accent`, while the heavier `PMREMGenerator` cubemap bake defers `360ms` so GPU shader work never hitches the glass break on 8 GB laptops.
* **Cache sync:** Bumped `sw.js` (`kjs-v108`) and all 11 HTML pages to `?v=108`.

---

## Previous Release — `KJS_Portfolio` (`v48` · `?v=108` / `kjs-v108`) — Glass Break Visibility & Timing Fix
* **Fixed 4 root causes preventing Glass Break from rendering reliably (`assets/js/ultra.js`):**
  * Removed the `window.__perfLite` early return so an automatic FPS Guardian trigger during initial WebGL shader compilation never silently disables the on-click shatter (constrained devices use the lightweight 30-shard `1.0×` DPR path instead).
  * Painted fracture frame 0 synchronously on click, initialized `t0 = now` inside the first `requestAnimationFrame` callback, and deferred the synchronous Three.js `PMREMGenerator` (`kjs:accent`) rebuild until right after the glass cracks open (`220ms`) so GPU work never stalls or skips the spiderweb crack phase.
  * Replaced dark `rgba(14,17,24,0.54)` shards (which vanished against dark obsidian heroes) with high-contrast frosted-crystal shards (`rgba(210,228,248,.22–.38)` on dark, `rgba(24,30,44,.24–.40)` on light), dual glowing/white fracture bevels, internal specular creases, tumbling white flashes, and flying glass-dust sparks (`~1.1s` total).
  * Added atomic commit flushing on rapid clicks or tab hide so the selected palette is never lost, and set `shatter: true` on dot-menu clicks.
* **Cache sync:** Bumped `sw.js` (`kjs-v107`) and all 11 HTML pages to `?v=107`.

---

## Previous Release — `KJS_Portfolio` (`v45` Glass Break · `?v=108` / `kjs-v108`)
* **On-demand Tempered Glass Break transition (`assets/js/ultra.js`, `assets/js/master.js`):**
  * Switching color palettes via the glowing dot picker (or typed palette words) now triggers a 2-stage Canvas2D tempered glass shatter (`triggerGlassBreak`) radiating directly from the click coordinates:
    * **Stage 1 (`0 → 115ms`):** Impact flash, shockwave ring, and white-hot radial spiderweb fracture cracks snapping across a tinted glass pane of the outgoing palette.
    * **Stage 2 (`115 → 780ms`):** Jagged glass shards detach radially, burst outward, tumble with 3D-like specular glints and accent-lit broken bevel edges, and fall away under gravity to reveal the new palette underneath.
  * **4 GB RAM & 60 FPS safe:** Zero idle DOM elements or CPU; canvas mounts on demand, adapts shard count and DPR (`27` shards @ `1.0×` on phones/`<=4 GB` RAM vs `48` shards @ `1.25×` on desktop), cancels cleanly on rapid clicks or tab hide, zeroes canvas buffer on teardown, and respects `prefers-reduced-motion` and `window.__perfLite`.
* **Procedural Web Audio glass shatter SFX (`playSfx("shatter")` in `assets/js/ultra.js`):** When Sound (`S`) is enabled, synthesizes a crisp high-pass noise impact crack followed by staggered crystalline shard pings (zero external audio files).
* **Cache sync:** Bumped `sw.js` (`kjs-v103`) and all 11 HTML pages to `?v=103`.

---

## Previous Release — `KJS_Portfolio` (`v44` · `?v=108` / `kjs-v108`) — Adaptive Titanium/Swiss Default + Iron Man & Captain America Themes
* **Paired Bright & Dark Default Identity (`studio` — `Titanium · Swiss`):**
  * **Bright Mode (`:root:not([data-th=dark]`):** Strictly **Raw Titanium & Steel** (`#eef0f4` Cold Silver surfaces, `#0a0b0e` Deep Space Hero, `#c4cbd6` Brushed Titanium, `#4d7dff` Laser Steel, `#2047b8` deep steel ink on paper, `#d6dce6` Contact Pond).
  * **Dark Mode (`[data-th=dark]`):** Automatically shifts into **Swiss Editorial Press** (`#0a0d14` Deep Ink surfaces, `#131720` Charcoal cards, `#ff563a` Print Vermilion accent, `#ff8a6e` warm vermilion companion, `#f6f4ed` Archival Paper Contact Pond).
  * Toggling `◐` (`ultra.js` View Transition + `v2.js` fallback) now live-syncs all 8 CSS palette variables, 3D Hero reflections/lighting (`hero3d.js`), Contact Pond (`fluid.js`), and Nolan IMAX intro (`intro.js`) with zero FOUC (`<head>` inline boot across all 10 pages).
* **Removed Liquid Chrome & Obsidian (`chrome`) completely:** Stripped all `chrome` palette tokens, swatches, JS branches, and fallback RGB values site-wide.
* **Added Iron Man, Captain America & Clean Studio Combos to the Glowing Dot Picker (`index.html`, `404.html`, `work/*.html`, `v2.css`, `ultra.js`, `hero3d.js`, `intro.js`, `master.js`):**
  * **Iron Man (`ironman`):** Stark Hot-Rod Crimson (`#ff463a` / `#a81919`) + Arc Gold (`#f5b82e`) + subtle Arc Reactor Cyan status/reflection glint (`#38e8ff`) on Deep Armor `#0e0809` / Warm Stark Ivory `#f7f3ec`.
  * **Captain America (`cap`):** Vibranium Tactical Navy (`#070b14` / `#101829`) + Shield Steel-Blue (`#68a4ff` / `#183c8c`) + Shield Crimson (`#f04452`) + Starlight Silver (`#dce6f5`).
  * **Precision Emerald (`emerald`):** Watch-Dial Charcoal (`#080d0b`) + Luminous Emerald (`#34d88f` / `#086640`).
  * **Carbon & Cadmium (`cadmium`):** Matte Carbon (`#0b0b0d`) + Polestar/Braun Signal Cadmium Yellow (`#f5c400` / `#7c5800`).
  * Every palette clears WCAG 2.1 AA (**≥ 5.30:1**) across all primary, light-ink, muted, secondary, and Contact Pond ratios.
* **Cache & Storage Sync:** Switched palette persistence to `localStorage("kjs-pal2")` so prior previews reset cleanly to the new Titanium/Swiss default, updated `favicon.svg` and `site.webmanifest`, and bumped `sw.js` (`kjs-v102`) and all HTML query strings to `?v=102`.

---

## Previous Release — `KJS_Portfolio` (`v43` · `?v=108` / `kjs-v108`) — Hero Badge Fix & Final Cleanup
* **Slowed Hero orbital `.badge` spin & fixed `"CHEKAVIN"` textPath overlap (`index.html`, `assets/css/v2.css`):**
  * Reduced `.badge .bry` rotation speed from `18s` to **`48s linear infinite`** (nearly 3× slower) for a calm, readable drift.
  * Fixed the circular SVG `<textPath>` overflow where 46 characters at `10.5px` + `0.23em` (`~401px`) collided on a `276.5px` ring (`r=44`), causing `"CHE"` to collide into `"KAVIN"`. Adjusted the ring to `r=45` (`282.74px` circumference), text to `KAVIN JS · FULL-STACK & AI · CHENNAI · ` (39 chars), and typography to `8.8px` + `0.22em` (`281.42px` exact advance width in JetBrains Mono) for an even 360° ring with zero clipping.
* **Final dead-CSS & copy cleanup (`assets/css/v2.css`, `index.html`, `404.html`, JS headers):**
  * Pruned remaining unused legacy selectors from `v2.css` (`.src`, `.seg-sw`, `.fit-ring`, `.fit-chip`, `.fit-proj`, `.bp-dot`, `#bp-tag`, `#bp-exit`) while keeping `.chs` used by `/work/*.html` labs.
  * Updated `#skills` subtitle from `"Three lime segments"` to palette-agnostic `"Three accented segments"`, updated `404.html` fluid fallback RGB to `255,91,46` (Liquid Chrome default), and aligned JS header comments to `v101`.
* **Packaging & docs (`README.md`, `neon.md`, `sw.js`):** Packaged cleanly under `KJS_Portfolio/` inside `KJS_Portfolio.zip`, refreshed `README.md`, and bumped `sw.js` (`kjs-v101`) and all HTML query strings to `?v=101`.

---

## Previous Release — `v42` (`?v=108` / `kjs-v108`) — Interactive Dot-Triggered Palette Menu
* **Turned the glowing navbar dot into a palette picker (`index.html`, `404.html`, `work/*.html`, `ultra.js`, `v2.css`):** Replaced the static indicator dot beside the IST clock with an accessible `<button class="nav-dot">` wrapped in `.nav-pal`. Clicking the dot opens a compact floating menu with **Liquid Chrome & Obsidian**, **Raw Titanium & Steel**, **Swiss Editorial Press**, and **Electric Lime** (each with its swatch dot and active checkmark), while keeping the navbar completely minimal at rest.
* **Mobile & viewport safety (`v2.css`, `ultra.js`):** Kept the glowing dot visible on `<= 980px` screens (hiding only `#ck` clock text), added automatic horizontal viewport-edge clamping when the menu opens so it never clips on 320–360px phones, and wired outside-click, `Escape`, resize, and scroll dismissal with zero `backdrop-filter` overhead.
* **CSS polish (`v2.css`):** Removed a stray `saturate(160%);` fragment in `nav` and scoped `opacity: .76` exclusively to `#ck` so the dot and palette menu stay 100% crisp.
* **Cache sync:** Bumped `sw.js` (`kjs-v100`) and all HTML asset query strings to `?v=100`.

---

## Previous Release — `v41` (`?v=108` / `kjs-v108`) — Liquid Chrome & Obsidian Default + Hidden Alternate Palettes
* **Set Liquid Chrome & Obsidian (`chrome`) as default (`v2.css`, `ultra.js`, `intro.js`, `hero3d.js`, `sheet.js`, `fluid.js`, `case.js`, `favicon.svg`, all 10 `<head>` boot scripts):** Moved native `:root` tokens and fallback colors to Pitch Obsidian (`#050506`), mirror Liquid Chrome (`#eceff4`), and restrained Signal Red-Orange (`#ff5b2e` / `#b82d00`), and switched persistence to `localStorage("kjs-pal")` so visitors load the new default cleanly.
* **Removed Anodized Aluminum (`aluminum`) completely:** Stripped all Aluminum CSS rules, JS branches, intro entries, and navbar buttons across the entire site.
* **Hid the palette switcher & removed numeric labels (`index.html`, `404.html`, `work/*.html`, `ultra.js`, `master.js`, `v2.css`):** Added `hidden` to `.nav-acc` across all 10 pages so the navbar stays uncluttered while keeping **Raw Titanium & Steel**, **Swiss Editorial Press**, and **Electric Lime** intact and switchable anytime via URL query (`?palette=titanium`, `?palette=swiss`, `?palette=lime`, `?palette=chrome`), typing the palette name on the page, or `window.__setPalette(...)`. Removed all `01 ·`, `02 ·`, `04 ·` numeric prefixes from palette names and labels.
* **Cache sync:** Bumped `sw.js` (`kjs-v99`) and all HTML query strings to `?v=99`.

---

## Previous Release — `v40` (`?v=108` / `kjs-v108`) — 5 Curated Studio Palettes
* **Replaced generic AI neon trio (Cyan / Amber / Coral) with 4 custom industrial/editorial studio palettes alongside existing Electric Lime (`ultra.js`, `v2.css`, `case.css`, `intro.js`, all 10 HTML pages):**
  * **Electric Lime (kept):** Original dark obsidian + Electric Lime baseline preserved intact.
  * **01 · Raw Titanium & Steel (`titanium`):** Deep Space `#0A0B0E` + Brushed Titanium `#C4CBD6` + Laser Steel `#4D7DFF` glint + Cold Titanium `#D6DCE6` Contact Pond.
  * **02 · Swiss Editorial Press (`swiss`):** Authentic **Light Archival Paper (`#F6F4ED`) Hero** + Deep Ink `#0A0D14` typography + Print Vermilion `#C82216` / `#FF563A` + charcoal print Hero Dock + Archival Paper Contact Pond (switches smoothly to dark ink when `◐` Dark Mode is toggled).
  * **04 · Liquid Chrome & Obsidian (`chrome`):** Pitch Obsidian `#050506` + pure mirror Liquid Chrome `#ECEFF4` 3D reflections & Contact Pond + restrained Signal Red-Orange `#FF5B2E`.
  * **12 · Anodized Aluminum & Jet (`aluminum`):** Authentic **Light Anodized Silver (`#E6E8EC`) Hero** + Pure White `#FFFFFF` machined cards + Pitch Jet `#060608` typography & buttons + Liquid Chrome 3D sculpture + Ice Steel `#1F47D6` glint.
* **Adaptive Light-Hero Navbar & 3D Studio Lighting (`sheet.js`, `hero3d.js`, `fluid.js`):** Updated `sheet.js` to engage `nav.light-nav` automatically on `02 Swiss` and `12 Aluminum` light heroes, updated `hero3d.js` (both WebGL and mobile Canvas2D) with high-contrast photographic studio bounce maps for light heroes and pure mirror chrome for `04`/`12`, and wired `#contact` Pond Ripple to `--ct-bg` / `--ct-ink`.
* **Cache sync:** Bumped `sw.js` (`kjs-v98`) and all HTML query strings to `?v=98`.

---

## Previous Release — `v39` (`?v=108` / `kjs-v108`) — Perceptual Color Theory & WCAG AA/AAA Harmony
* **Fixed light-surface accent contrast (`--acc-ink`):** Added perceptually darkened, same-hue ink tokens (`#4a6500` Lime, `#006674` Cyan, `#8c4d00` Amber, `#ad1539` Coral — all **5.9:1–6.4:1 WCAG AA/AAA** on light paper, fixing prior `1.03:1` neon-on-paper invisibility) across light-mode bullets, portrait coordinates, skill proficiency dots, stat progress bars, calligraphic signature underline, and case-study borders.
* **Lifted Plasma Coral & `#contact` muted ink:** Refined Plasma Coral from `#ff4d6d` to `#ff5c7c` and deepened `#contact --mut` to `rgba(8,8,11,.80)` so every accent theme clears WCAG 2.1 AA (`>= 5.29:1` muted, `>= 6.73:1` primary ink).
* **Analogous secondary companions (`--acc2` / `--acc2-rgb`):** Paired each primary accent with an analogous neighbor (Lime ↔ Mint Aqua `#34f5c5`, Cyan ↔ Electric Cobalt `#5b8cff`, Amber ↔ Vermilion `#ff6b35`, Coral ↔ Orchid `#b36bff`) across dual-tone ambient glows (`sheet.css`), progress bars, `#contact` / `.nx` tonal gradients, and 3D Hero studio softbox lighting (`hero3d.js`).
* **Hue-tinted neutrals per `[data-acc]` (`v2.css`, `case.css`, inline `<head>` boot):** Added subtle 2–4% hue-tinted light & dark neutral surfaces (warm stone/moss for Lime, ice/midnight for Cyan, parchment/espresso for Amber, rose-ivory/plum for Coral) so switching accent dots cohesively shifts atmospheric temperature with zero FOUC and zero FPS overhead.
* **Removed leftover hardcoded olive (`case.css`):** Replaced `#1c230a` on active architecture diagram nodes with `color-mix(in srgb, var(--lime) 15%, var(--obs))`.
* **Cache sync:** Bumped `sw.js` (`kjs-v97`) and all HTML query strings to `?v=97`.

---

## Previous Release — `v38` (`?v=108` / `kjs-v108`) — Positioning, Flagship-First Deck & Search Hygiene
* **Dropped "in training" qualifier (`index.html`):** Updated `#about` headline from `"An engineer in training who ships."` to `"An engineer who builds & ships."`.
* **Replaced vanity repo count (`index.html`):** Swapped `"22 Public GitHub repositories"` in `#about` for verified community scale (`200+ AMCFOSS builders & PR outreach`).
* **Flagship-first project deck (`index.html`, `assets/js/showcase.js`):** Added a **`Flagship (3)`** filter (`RagForge`, `AIKA`, `StyleMind AI`) as the default active view in `03 Selected Projects`, keeping the remaining 5 projects one click away under **`All (8)`** and domain filters.
* **Search indexing hygiene (`robots.txt`):** Added `Disallow: /Shonowear-Ver4.0/` and `/shonowear-ver4.0/` alongside `/shonowear/` to keep archived project subpaths out of root domain search results.
* **Cache sync:** Bumped `sw.js` (`kjs-v96`) and all HTML query strings to `?v=96`.

---

## Previous Release — `v37` (`?v=108` / `kjs-v108`) — Resume Link Update
* **Updated Resume PDF links (`index.html`):** Replaced all 5 occurrences of `https://raw.githubusercontent.com/Kavin-JS/Kavin-JS/main/resume.pdf` (Hero CTA, Dual Track ON TRACK card, Contact Resume card, Footer Direct Enquiries, and `30s Brief` modal) with `https://raw.githubusercontent.com/Kavin-JS/Kavin-JS/main/KavinJS_Resume.pdf`.
* **Cache sync:** Bumped `sw.js` (`kjs-v95`) and all HTML asset query strings to `?v=95`.

---

## Previous Release — `v36` (`?v=108` / `kjs-v108`) — Final Clean Sweep
* **Fixed broken `perf-lite` CSS selector (`assets/css/v2.css`):** Repaired the malformed `html.perf-lite #ctrail,html.perf-lite html.perf-lite *` rule so the Adaptive FPS Guardian cleanly hides `#ctrail` and zeroes animations on constrained devices.
* **Pruned remaining dead accordion CSS (`assets/css/v2.css`):** Removed unused legacy project-list selectors (`.pr`, `.ph`, `.pb`, `.pi`, `.pt`, `.ptk`, `.fc-acts`, `.vz`, `.pm`, `.pl`, `.tg`) and the dead `--sk` skew transform rule.
* **Eliminated per-frame `getComputedStyle()` inside `/work/*.html` constellation canvas (`assets/js/case.js`):** Cached `--lime` / `--lime-rgb` once (syncing on `kjs:accent`), lowered mobile/low-RAM particle count and DPR, and added `window.__perfLite` pause support so all 8 case-study pages stay smooth on 4 GB phones and 8 GB laptops.
* **Metadata & comment hygiene:** Updated `sitemap.xml` (`lastmod` `2026-12-14`), refreshed `site.webmanifest` description, aligned script header comments to `v94`, and synced `sw.js` (`kjs-v94`) across all 11 HTML pages.

---

## Previous Release — `v35` (`?v=108` / `kjs-v108`)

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

## Automated Verification Baseline (`KJS_Portfolio` · `v49`)
* All 11 HTML files validated via `HTMLParser` + `lxml.html` (0 unclosed tags, 0 duplicate IDs, 0 broken local links).
* All CSS files verified for balanced `{}` / `()` and zero `backdrop-filter` / malformed properties.
* All JS files and `sw.js` verified for balanced delimiters (`()`, `[]`, `{}`) and unified `?v=108` / `kjs-v108` cache sync.
* ZIP integrity verified via Python `zipfile.testzip() == None`.
