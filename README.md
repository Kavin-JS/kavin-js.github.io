# new — Kavin JS Continuous Editorial Portfolio (`v201`)

Continuous, scroll-choreographed Swiss editorial monograph portfolio for **Kavin J S** (B.Tech CSE, Amrita Vishwa Vidyapeetham, Chennai · Class of 2028 · 8.02 CGPA), preserving all 8 live `/work/*.html` browser labs and the Clear Water-Glass Break palette switcher.

## What's Upgraded for Smoothness & Continuity
* **Single Unified Smooth Scroll Engine (`assets/js/editorial.js`):** Pre-caches all section, plate, and timeline offsets (`0` `getBoundingClientRect()` calls per scroll frame) and drives every visual transition from an exponentially damped visual scroll position (`sY`) + velocity (`smoothVel`) inside one auto-sleeping 60 FPS `requestAnimationFrame` loop—smooth even on stepped desktop mouse wheels, while keeping native trackpad/touch scrolling 100% untouched.
* **Unbroken Architectural Continuity (`assets/css/editorial.css`):**
  * Topbar anchored at `y=0` with a sliding active navigation pill and live chapter indicator (`00 Intro` → `07 Contact`), framed by subtle continuous monograph margin hairlines.
  * Velocity-reactive top & bottom role tickers that glide faster as you scroll.
  * Continuous Hero exit choreography (wordmark tracks apart & recedes seamlessly into About).
  * **Word-by-word scroll illumination** across the About statement.
  * **Stacked sticky Project Plates** (`01 / 08` → `08 / 08`) on desktop with receding scale/depth as the next plate glides over, paired with a live active `[01]..[08]` index bar.
  * **Rolling vertical Year Odometer** + live scroll-scrubbed vertical timeline spine in Experience.
  * **Viewport-center mechanical stamp punch** on Certifications.
  * **Seamless GPU curtain transition** when opening any of the 8 `/work/*.html` live labs.

## Run Locally
```bash
unzip new.zip && cd new
python3 -m http.server 8000
```
Open `http://localhost:8000` in a fresh incognito tab.
