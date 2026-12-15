# KJS_Fusion — Kavin JS Poster × Interactive Studio Portfolio (`v400`)

A unique hybrid static portfolio combining the framed **Poster** optical-inversion motion engine (iris intro, rotating ring, 6 scroll-driven project card transitions, gliding skills band, rolling year reel, pinned punched certification tickets, and floating AI assistant) with **KJS_Portfolio's** signature interactive engineering features—zero React/Next.js overhead, zero CSS blur stalls, and 60 FPS on 4 GB phones & 8 GB laptops.

## What's Fused Together
* **Exact Poster Scroll & Optical-Inversion Engine (`assets/js/poster-engine.js`, `assets/css/fusion.css`):**
  * `.ffl--poster` iris-draw intro + `.pst-bezel` rounded window frame + dual-layer `clip-path: circle(...)` optical inversion on the Hero & Closing Mirror posters.
  * Stacked Project Deck across all **8 of Kavin's real systems** cycling all 6 signature Poster transitions (`iris`, `sweep`, halftone canvas `screen`, `rise`, `behind`, `register`) + 6 geometric section handoffs (`shear`, `valley`, `lift`, `stair`, `tilt`, `wave`).
  * Gliding optical-inversion Skills band (`[01]`–`[25]`), rolling Experience Year Reel (`2026` → `2024`), live GitHub Activity heatmap + odometer, and pinned notched Certification tickets punched as each passes viewport center.
* **Signature KJS_Portfolio Interactivity Mixed In (`assets/js/fusion.js`):**
  * **Living 3D Torus-Knot & Gyroscope inside the Hero Disc:** Zero-dependency Canvas2D 3D sculpture rotating inside `.pst-pdisc` (drag to spin, click to morph & pulse).
  * **7-Palette Glowing Dot Switcher + Clear Water-Glass Break Shatter + Polarity Flip (`◐`):** Switch live between `Monochrome Poster`, `Raw Titanium & Steel`, `Swiss Editorial Press`, `Iron Man`, `Captain America`, `Precision Emerald`, and `Carbon & Cadmium` with the clear water-glass shatter + opt-in crystal Web Audio chime (`S`).
  * **All 8 Interactive `/work/*.html` Browser Labs + On-Demand 3D Architecture Orbit (`arch3d.js`)** wired directly into every Project card.
  * **Calligraphic Self-Drawing `Kavin JS` Signature**, **30-Second Recruiter Brief (`T`)**, **Interactive Skills Physics Ball Pit Drawer**, and **`Chat with Kavin JS` AI Assistant**.

## Run Locally
```bash
unzip KJS_Fusion.zip && cd KJS_Fusion
python3 -m http.server 8000
```
Open `http://localhost:8000` (or `/?intro` to replay the iris intro, `/?nointro` to skip it).
