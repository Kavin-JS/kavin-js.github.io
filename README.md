# Kavin JS — Portfolio

Personal portfolio of Kavin JS, a full-stack and AI developer (B.Tech CSE, Amrita Vishwa Vidyapeetham, class of 2028).

Live site: https://kavinjs.me

The site is plain HTML, CSS and JavaScript. There is no build step and no package manager. Upload the folder and it runs.

## Run it locally

The pages load fonts, modules and data files, so they need a web server. Do not open the files with `file://`.

First, unzip the file. Then run one command from this folder:

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000 in a browser.

To stop it, press `Ctrl+C` in the terminal.

On Windows, if `python3` does not work, try `py -m http.server 8000`.

On a Mac, if `python3` does not work, try `python -m http.server 8000`.

## Pages

| File | What it is |
| --- | --- |
| `index.html` | Home page: hero, Ask, About, work index, leadership, skills, contact. |
| `work/*.html` | Eight case studies. Each one has a working lab. |
| `404.html` | Not-found page with a short search joke. |
| `shonowear/index.html` | A standalone shop demo. It is not linked from the main site. |
| `sitemap.xml`, `robots.txt` | Search engine files. Update `lastmod` when a page changes. |

## What is inside

```
index.html               Home page markup
404.html                 Error page
CNAME                    Custom domain for GitHub Pages
assets/css/v2.css        Layout, sections, themes, phone fixes
assets/css/sheet.css     Drawing-sheet look: grid paper, frames, title blocks
assets/css/case.css      Case study and lab styles
assets/js/v2.js          Project list, Ask retriever, theme, loader, 30-second dialog
assets/js/hero3d.js      Three.js hero (chrome knot, rings, dust)
assets/js/fluid.js       WebGL fluid text on the contact block
assets/js/skills.js      Skills bubble field
assets/js/blueprint.js   Blueprint mode (B key or nav button)
assets/js/sheet.js       Sheet labels and the auto theme contrast
assets/js/arch-data.js   Architecture diagrams for the case studies
assets/js/arch2d.js      Draws those diagrams
assets/js/case.js        Case study page behaviour
assets/js/tap.js         Tap ring on phones (the desktop cursor is #cu)
assets/js/lab-*.js       One lab per case study
assets/vendor/           Vendored three.js module
assets/fonts/            Inter and JetBrains Mono, self-hosted
assets/img/              Portrait, icons, social preview
```

## Edit the content

- **Hero, About, Leadership, Skills, Contact:** edit `index.html`.
- **Project rows:** edit the list `D` at the top of `assets/js/v2.js`. Each row has the name, stack, status, summary, bullets, tags, GitHub link and link text.
- **Answers in the Ask section:** edit the list `K` in `assets/js/v2.js`. Each entry has an anchor, a title, the answer text and keywords.
- **Architecture diagrams:** edit `assets/js/arch-data.js`.
- **Case studies:** edit `work/*.html`.

Keep the tallies in step when you add or remove a project. The About counters, the 30-second dialog and the Ask answers all quote 8 projects.

## Change styles or scripts, then bump the cache key

Every asset link ends with `?v=NN`. Browsers keep the old file until the number changes. After an edit, raise the number in all HTML files:

```sh
sed -i 's/?v=42/?v=43/g' index.html 404.html work/*.html shonowear/*.html
```

## How the main parts work

- **Ask:** a small hybrid retriever runs in the browser. It scores chunks with BM25 (sparse) and character n-grams (dense) and fuses the ranks with RRF. The five best chunks appear as a ranked list with a match score, and the lime bar marks the chunks used in the answer. No server and no API key.
- **Nav:** the link of the section in view gets a lime underline.
- **Hero badge:** a slowly rotating circular text badge sits in the top-right of the hero (desktop and tablet only).
- **Contact:** the Copy email button copies the address and shows "Copied ✓" for a moment; the big outlined name fills with black on hover.
- **Back to top:** a round ↑ button appears after scrolling and takes you to the top.
- **Theme:** the nav button switches light and dark. The choice is saved in `localStorage` under `th`.
- **Blueprint mode:** press `B` or use the nav button. The page shows measured outlines and sheet notes.
- **30-second version:** press `T`, or use any "30-second version" button. The content is a dialog in `index.html`.
- **Touch:** on a phone each tap shows a short lime ring. Links and buttons get a larger ring, and they darken while pressed. A mouse keeps the small cursor dot.
- **Motion:** the site honours `prefers-reduced-motion`. The hero and fluid effects stay off when the reader asks for less motion.

## Accessibility and performance

- Skip link, labels on every control, and a polite live region for Ask answers.
- Fonts are self-hosted and preloaded. No third-party scripts.
- Images are fixed size, and the portrait is a compressed 640 px JPEG.
- Scripts use `defer`, so the text renders first.

## Host it on GitHub (GitHub Pages)

GitHub Pages shows static sites for free. This site is plain HTML, CSS and JavaScript, so no build step is needed.

### Easiest way: upload files in the browser

1. Go to https://github.com and sign in.
2. Open your site repository. For this name, use `Kavin-JS/kavin-js.github.io`.
   - If you do not have it, click **New** and name the repository `kavin-js.github.io`. A repo with this name gives you a free site at `kavin-js.github.io`.
3. Click **Add file → Upload files**.
4. Drag all files from this folder into the page. Do not upload the outer zip file. Do not upload a folder inside a folder.
   - `index.html` must be at the top level of the repo.
5. Click **Commit changes**.
6. Click **Settings → Pages**.
   - Under **Build and deployment**, choose **Deploy from a branch**.
   - Under **Branch**, choose `main` and `/ (root)`.
   - Click **Save**.
7. Wait 1 to 2 minutes. Open https://kavin-js.github.io or https://kavinjs.me.

Keep the `CNAME` file if you use `kavinjs.me`. It must contain only `kavinjs.me`.

### Git way: push with commands

Run these commands from this folder, after you unzip it:

```sh
git init
git add .
git commit -m "Add portfolio site"
git branch -M main
git remote add origin https://github.com/Kavin-JS/kavin-js.github.io.git
git push -u origin main
```

Change the last GitHub name if your repository name is not `kavin-js.github.io`.

Then do steps 6 and 7 above.

### After each update

1. Edit the files here.
2. Run `python3 -m http.server 8000` and test at http://localhost:8000.
3. Upload the changed files again, or run `git add .`, `git commit -m "Update site"` and `git push`.
4. Wait 1 to 2 minutes, then refresh the live site.

Update `sitemap.xml` dates after a content change.

## Licence

MIT. See `LICENSE`.
