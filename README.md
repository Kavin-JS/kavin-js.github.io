<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/readme/dark/hero.svg">
    <img src=".github/readme/light/hero.svg" alt="kavinjs.me: A static portfolio with eight working browser labs inside." width="100%">
  </picture>
</p>

<p align="center">
  <img src=".github/readme/screenshots/home.png" alt="Home page of kavinjs.me" width="100%">
</p>

<p align="center"><sub>The home page.</sub></p>

<p align="center"><a href="https://kavinjs.me/">kavinjs.me</a></p>

I am Kavin J S, a Computer Science student at Amrita Vishwa Vidyapeetham, Chennai, and this is my portfolio. Live at [kavinjs.me](https://kavinjs.me).

I wrote it as a static site in plain HTML, CSS and JavaScript, with no framework and no build step.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/readme/dark/stats.svg">
    <img src=".github/readme/light/stats.svg" alt="8 live browser labs; 4 colour themes; 0 dependencies; B opens the brief version" width="100%">
  </picture>
</p>

<a id="whats-here"></a>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/readme/dark/h-01.svg">
    <img src=".github/readme/light/h-01.svg" alt="What&#x27;s here" width="100%">
  </picture>
</p>

| Path | Contents |
|---|---|
| `index.html` | Home page: intro, projects, skills, experience, contact |
| `work/*.html` | One case study per project, each with a small browser demo |
| `assets/js/poster-engine.js` | Scroll-driven transitions |
| `assets/js/fusion.js` | Themes, brief version, quick answers, page controls |
| `assets/js/lab-*.js` | The browser demos |
| `assets/js/arch*.js` | 2D and 3D architecture diagrams |
| `sw.js` | Offline cache, network first for pages and code |

The demos are simulations that run in the browser. They illustrate the idea behind each project and do not call its real backend. "Quick answers" returns preset replies and does not use a language model.

<a id="run-locally"></a>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/readme/dark/h-02.svg">
    <img src=".github/readme/light/h-02.svg" alt="Run locally" width="100%">
  </picture>
</p>

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

<a id="releasing-a-change"></a>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/readme/dark/h-03.svg">
    <img src=".github/readme/light/h-03.svg" alt="Releasing a change" width="100%">
  </picture>
</p>

CSS and JavaScript URLs carry a version (`?v=419`). When you change them, raise the number in every HTML file, `sw.js` and `assets/js/fusion.js`.

---

<p align="center">
  You scrolled all the way down. <a href="https://github.com/Kavin-JS">Kavin J S</a> is impressed.<br>
  <a href="https://kavinjs.me">Portfolio</a> · <a href="https://www.linkedin.com/in/kavinjs/">LinkedIn</a> · <a href="https://leetcode.com/u/kavinjs/">LeetCode</a> · <a href="mailto:kavinjs.dev@gmail.com">Email</a>
</p>
