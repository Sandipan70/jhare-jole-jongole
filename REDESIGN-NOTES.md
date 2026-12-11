# Jhore Jole Jongole homepage redesign: status and next steps

Last updated: 2026-12-07 (evening). Work stopped by the user mid-verification; resume tomorrow.
This file is for Claude in the next session. Read it fully before touching anything.
Do not upload this file to the live server (it sits in the web root only for local work).

---

## Git (set up 2026-12-07)

- Repo: https://github.com/Sandipan70/jhare-jole-jongole (**public**), branch `main`, remote `origin`.
- Initial import on 2026-12-07: one commit with the code, "Jhore Jole Jongole website, with the homepage redesign", then the images in several commits, "Add site images, part N of M". It was pushed in pieces because one ~140 MB push timed out (HTTP 408). It has the whole site as of tonight, including everything in section 2.
- If a big push fails again, push in smaller commits. The repo-local `http.postBuffer` is set to 150 MB.
- `.gitignore` keeps out three files. **Never commit them**:
  - `contact_action.php`: Gmail app password and reCAPTCHA secret key.
  - `PHPMailer/indexyeast.php`: an old Gmail SMTP password.
  - `test_mail.php`: private email addresses.
  - If the user wants the contact handler in git, propose moving the secrets into a git-ignored config file. That's backend code, so get their OK first.
- **Do NOT push unless the user asks in that turn** (said on 2026-12-08: "github e push akn korbi na, ami jokhn bolbo tokhn korbi").
- Commit messages end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Git's global identity (Sandipan70) is already configured. Don't change it.
- Before each commit, check that no secret is staged:
  - `git ls-files | grep -E "contact_action|indexyeast|test_mail"` must print nothing.

---

## 0. Standing rules (from the user, apply to everything)

- The hero banner (2026-12-09, latest): a calm golden-hour scene with an ILLUSTRATED resort as the focal point (`.jjj-hero.jb`, css/hero.css v6, js/hero.js v3 vanilla, images/hero/resort.svg). See "Banner v3" at the end. js/redesign.js is no longer loaded. Change it only when the user asks.
- Do not change PHP logic or backend (form actions, input names, PHP vars, DB, URLs).
- Keep existing content: no new text, no fake reviews or ratings. Keep the colour palette (forest green, teal, gold `#cd8d03`, honey `#fccd52`, cream `#fffff2`).
- Do not change existing image paths unless needed. Optimised copies go in `images/home/`, originals stay (lightbox links point to the originals).
- Animate with transform/opacity. Respect `prefers-reduced-motion`. Never load GSAP/ScrollTrigger twice.
- Reply to the user in Banglish (Bengali written in Latin script). Always end with a Ctrl+F5 reminder.
- The user's email is private. Use they/them for the user.

---

## 1. The user's latest request (3 items)

> 1. "sob screen animation jeno smooth hoy. er jnno loading and page speed er kono effect na pore, also smooth scroll kor"
> 2. "ebe header ta premium look de, akn old hye pore ache"
> 3. "view gallery te middle er image (scroll korle boro hoche) seta images/banq-18.jpeg de"

| # | Item | Built? | Verified? | Reported to user? |
|---|---|---|---|---|
| 1 | Smooth animations, page speed, smooth scroll | Yes | Mostly. Final sweep was interrupted | **No** |
| 2 | Premium header | Yes | Yes (desktop, 1024, mobile, rooms, contact). Some pages left | **No** |
| 3 | Gallery middle photo is banq-18 | Yes | Yes (zoom start, middle, end screenshots) | **No** |

**Nothing from this request has been reported to the user yet.** Finish section 3, then send the report (section 4).

---

## 2. What is done (so you know where things live)

### 2a. Smooth scroll (Lenis), site-wide

- `js/vendor/lenis.min.js`: Lenis 1.3.30 (MIT banner added, source-map line removed). Exposes `globalThis.Lenis`.
- `js/site.js` (new, every page). Lenis settings:
  - `lerp: 0.11`, `smoothWheel: true`, `syncTouch: false` (phones keep native scrolling), `allowNestedScroll: true`, `stopInertiaOnNavigate: true`.
  - `prevent`: `.fancybox-container`, `#menu`, `[data-lenis-prevent]`.
  - Driven by `gsap.ticker.add(fn, false, true)`. The `true` runs it **first** in the tick, so ScrollTrigger reads scroll before GSAP writes styles (avoids a forced reflow).
  - `lenis.on('scroll', ScrollTrigger.update)`.
  - Exposed as `window.jjjLenis`.
  - Fancybox v3 (jQuery) `onInit.fb` stops Lenis and `afterClose.fb` starts it again. Uses a counter, `hold()`.
  - Not created at all with reduced motion.
- `css/header.css` also carries the Lenis CSS. `html.lenis { scroll-behavior: auto }` because Bootstrap sets `smooth`, which would fight Lenis.
- Scripts are loaded in `layouts/footer.php` right after ScrollTrigger and before `redesign.js` / `home.js`.

### 2b. Premium header, site-wide (`css/header.css` + `js/site.js`)

Markup is unchanged: `layouts/header.php` `.header-sec`, logo, `#menuToggle` checkbox, `#menu.nav_list`, `.booking_btn .book_btn`.

The bar:
- `position: fixed`. Clear over the banner, with a soft shade on `::before`.
- `.is-scrolled` (scroll > 24px): frosted glass on `::before` (backdrop blur), a gold hairline on `::after`, the bar shrinks from 96 to 74px.
- `.header-progress`: gold reading-progress line, a JS-made span. Uses `scaleX`.
- `.is-away` (desktop ≥992px only): hides while scrolling down past 0.8 screens, returns on any scroll up or on keyboard focus.
- Header JS gets the scroll position from Lenis (`e.animatedScroll`), not `pageYOffset`.

Logo:
- Was squashed by `height="96"` in the HTML. Now `height: auto; aspect-ratio: 322/259`.
- Hangs from the top edge with a thin gold ring. Width 128 → 96 when scrolled (104/84 at 992–1199px, 86/72 on mobile).

Desktop navigation and button:
- Links are uppercase and tracked: honey colour for the active page plus a small diamond, a gold rule on hover.
- Book Now is a gold pill with an arrow and a hover gleam.
- The invisible desktop checkbox that sat over "Home" is now hidden on desktop. That was an old bug.

Mobile (<992px):
- Round dark-glass hamburger with a gold ring. The X animation is preserved.
- Full-screen `#menu` panel: numbered serif items, staggered entrance.
- Book Now is cloned into the panel as `li.nav-book`.
- `html.nav-open` locks scroll, Escape closes, the toggle has `aria-label="Menu"`.
- Fixed: `style.css` `.nav_list { gap: 50px }` also hit the panel, now `gap: 0`.

Gotcha: never put transform, filter or backdrop-filter on `.header-sec` or `#menuToggle` on mobile. `#menu` is `position: fixed` inside them and would stop being full-screen. The glass effect lives on `.header-sec::before`. The `.is-away` transform only applies at ≥992px.

### 2c. Gallery middle photo

- `index.php` (~line 807), the 6th gallery figure, was gal31.
  - Now `href="images/banq-18.jpeg"` (original, for the lightbox).
  - `data-src="images/home/banq-18-1600.webp"` (new, 374 KB, quality 0.74).
- `js/home.js` `buildGallery`: the centre is picked by `/banq-18/`. `ZOOM_HIRES` now only has gal37.
- `images/home/gal31-2400.jpg` is no longer used on the homepage. The file is left in place.
- Backup of the old markup: `index.php.bak-gal` in the scratchpad.

### 2d. Smoothness (the root causes found and fixed)

Method: Chrome trace "Paint" events attributed to DOM nodes (`paintnodes.js`), plus switch-off experiments (`exp2.js`).

Large per-frame repaints, now fixed:
- **About falling leaves.** A GSAP 3D tween (`rotationX`) inside a masked `.hp-fall` repainted the page every frame.
  - Fix: removed the mask. The flutter is a CSS animation (`hp-flutter`, vars `--fx` / `--ft`). The leaves fade out at the end of their fall in the GSAP timeline (`fallFor`).
- **Safari resort flag.** Rewriting the path `d` every frame repainted the page.
  - Fix: `flagStrips()` in `home.js` builds 14 HTML strips (`.hp-flagx i`, `hp-flagwave` keyframes, `FLAG_BOX`). The logo is an `<img>` on top that stays still. The drawn cloth is hidden via `.hp-resort.hp-flag-on .hp-flag`.
- Also gave `will-change: transform` to `.hp-fire canvas` and `.hp-resort`.

Ambient GSAP loops converted to CSS animations, so the compositor runs them with no main-thread work. All use the separate `rotate`/`translate` properties so they combine with GSAP entrance transforms:
- seam waves: `hp-seamdrift-b` / `-f`
- About branch `.hp-tree`: `hp-branchsway`
- chandelier `.hp-chand`: `hp-chandsway`
- palm fronds: `hp-frond-l` / `-r`
- jeep shudder `.hp-jeep svg`: `hp-shudder`
- footer twigs: `hp-twig-l` / `-r`
- bird wingbeats `.hp-bird > span`: `hp-flap`, vars `--fl` / `--fld`
- flock crossing `.hp-flock`: `hp-flockfly`. Vars `--fx1`, `--fy0`, `--fy1`, `--ft`, `--fdl` are set by `flock()` and on resize. 80% of each cycle is the crossing, the rest is off-screen.
- Edutourism timer line: `hp-fanline` on `.hp-fan__line i.is-run`. `animationend` calls `go(cur + 1)`. Play state is set inline by `sync()`, so it must **not** go in the `--hp-ps` list.

All of these (except the fan line) were added to the `animation-play-state: var(--hp-ps)` list at the top of `home-fx.css` (paused off-screen) and to the reduced-motion list.

Class collisions I created earlier and fixed today:
- Footer stars `.hp-sky` → `.hp-stars`. `.hp-sky` belongs to the About/Safari bird boxes.
- My star keyframe `hp-twinkle` → `hp-startw`. The original `hp-twinkle` is the banquet sparkles.
- Footer lamp posts `.hp-lamp` → `.hp-post`. `.hp-resort .hp-lamp` is the Safari gate lamps.
- **Lesson: grep for a class or keyframe name before inventing one.**

### 2e. Page speed

- Banquet background `images/banner-bn-img.jpg` (3640px, 1.37 MB, loaded eagerly via inline style) is now overridden on the homepage by `images/home/banquet-bg-1920.webp` (153 KB).
  - Rule in `css/home.css` after `.hp-banquet::after`: `.hp-sec.hp-banquet.banquet-section { background-image: ... !important }`.
  - It sits under a dark overlay of 78–93%, so it looks the same.
- Gallery centre: 701 KB jpg replaced by a 374 KB webp.
- Edutourism: sharp WebP copies in `images/home/edu/edu-01..07.webp` (634 KB total, less than the old blurry 724 KB squares).
- Lenis adds about 7 KB gzipped. `site.js` and `header.css` are small.

### 2f. Earlier today (already reported to the user)

- Footer: 2 lamp posts by the road (glow, pool of light, moths, a light cone over the jeep), twinkling stars, shooting stars (`.hp-shoot`).
- Edutourism: the 2-row marquee was replaced by a fan carousel (`buildFan` in `home.js`, `.hp-fan*` CSS). Autoplay, arrows, swipe, keys, side-click to centre, middle-click opens the lightbox.
- Cuisine banana-leaf feast, compact Rooms, new Ahar tree: done and reported before that.

---

## 3. Verification: DONE on 2026-12-08

- Network audit passed: `banner-bn-img.jpg` and `gal31-2400.jpg` no longer load. Bytes by the load event went from 5247 KB to 4081 KB; a full scroll went from 13147 KB to 11568 KB.
- Error sweep: 8 pages, no errors. Lenis is on, and off with reduced motion.
- Visual QA passed: footer (desktop and mobile), banquet sparkles, header at 1180px, gallery page.
- Report sent to the user.
- Found a PRE-EXISTING bug, not fixed, waiting for the user's OK: the `js/main.js` line 26 selector `.inner-banner1 .banner-slider` matches nothing. Inner pages whose banner is an owl carousel therefore never start it, and the banner is 0px tall, so the fixed header sits over the page title. Affected: edutourism, privacy_policy, misti-madhu, terms_conditions, food-beverage. Fix: use `.inner-banner .banner-slider` (or a CSS fallback).
- Note: XAMPP Apache was stopped on 2026-12-08. It was started with `/c/xampp/apache/bin/httpd.exe`.

## 3 (old). The checklist as it was

These are only test runs. Nothing was changed by the interrupted command.

- [ ] **3.1 Re-run the interrupted checks:**
  - `node net.js 1440 900`: confirm `banner-bn-img.jpg` and `gal31-2400.jpg` are **not** downloaded. Note the "bytes by load" and total. Before today: 5247 KB by load, 13147 KB after a full scroll.
  - `node pages.js`: already written in the scratchpad but never run. Covers index, index with reduced motion, rooms, contact, gallery, safari, cuisine-of-forrest, activity. Expect no errors, `html.lenis` present (absent with reduced motion), header classes OK.
- [ ] **3.2 Visual QA of things changed today without a screenshot yet:**
  - Footer, desktop and mobile, after the `.hp-post` / `.hp-stars` renames: `node foot.js 1440 900 out.png` and `node foot.js 390 844 out.png`.
  - Banquet sparkles twinkle again with their original keyframes (scale + rotate star), and the chandelier sways.
  - Safari gate lamps (`.hp-resort .hp-lamp`) no longer shifted. The flag looked fine (crop method: `flagshot3.js`).
  - Bird flocks in About and Safari actually cross the sky. They wait off-screen left during the delay, `--fy0` is inside the box, and they behave after a resize.
  - Header at 1180px (`r5/n-l-top.png` exists but was not viewed). Inner pages: gallery, safari, activity, edutourism, privacy_policy, terms_conditions, misti-madhu, food-beverage. Check the clear header stays readable over each page's top banner, and the active-link state.
  - Mobile homepage at 390px: scroll a bit and check the frosted bar, menu open/close, Book Now in the panel.
- [ ] **3.3 Optional perf re-check** (numbers in section 7): `node perf.js 1440 900 1 X wheel` and `node perf.js 1440 900 4 X wheel`. Adding `NOLENIS=1` blocks Lenis for comparison.
- [ ] **3.4 Bump versions if any CSS/JS changes.** Now: `home.css?v=17`, `home-fx.css?v=50`, `header.css?v=2`, `site.js?v=2`, `home.js?v=49`. `redesign.*?v=6`: do not touch.
- [ ] **3.5 Send the report** (section 4).

---

## 4. Report to send the user (Banglish, after section 3 passes)

Cover:

1. **Smooth.**
   - Found and fixed the real causes. The About leaves and the Safari flag were repainting the whole page every frame (about 260 and 150 repaints per 1.2 s, now 0–7).
   - Ambient loops now run on the GPU as CSS.
   - Smooth scrolling with Lenis: wheel and trackpad only, phones keep native scrolling, off with reduced motion, the lightbox and phone menu hold the page still.
   - Page got *lighter*: banquet background 1.37 MB → 153 KB, gallery centre 701 → 374 KB.
2. **Header.** Frosted bar on scroll, hides when scrolling down and returns on scroll up, gold progress line. Logo shape fixed (it was squashed). New links style and gold pill button. Phone: round menu button and a full-screen menu with Book Now. Applies to all pages.
3. **Gallery.** banq-18 (the walkway photo) is now the middle image that zooms to full screen. The lightbox opens the original.
4. **Recommendation (needs the user's OK, not done).** `js/all.min.js` (1.65 MB, every page) bundles the Font Awesome JS (1.53 MB) plus a Font Awesome Kit loader that pulls 4 CSS files and fonts from fontawesome.com. Meanwhile `css/all.min.css` already has Font Awesome 6.7.1. Removing the duplicate (a new bundle keeping Owl, Fancybox, imageMapResizer and maphilight) would save about 1.5 MB per page and start the hero sooner.
   - Risk: `custom.css` styles contact-page icons as `.contact-about svg` (would need `i` versions).
   - FA4 names like `fa fa-route` and `fa-map-marker` are covered by FA6 aliases.
   - Ask before doing it.
5. Ctrl+F5 reminder.

---

## 5. Known leftovers and ideas (not bugs)

- Chrome still re-layerizes about every frame (about 1.2–2.5 ms at normal CPU), even with all animations paused. It's a page-level cost: the hero alone has 119 composited layers and is locked. Hiding off-screen decoration with `visibility` only gave about 10%, so it wasn't applied.
- The Ahar bees use a per-frame JS flight (`gsap.ticker`) on purpose, for organic motion. It only runs while Ahar is on screen.
- If the user finds the scroll too floaty, raise Lenis `lerp` (0.11 → 0.14) in `js/site.js`.
- The hero cue button uses native `scrollTo({behavior:'smooth'})` in `redesign.js` (locked). Lenis follows native scrolls, so it's fine.

---

## 6. How to test (tools and gotchas)

- Scratchpad: `C:\Users\sandipan\AppData\Local\Temp\claude\s\191681488874\scratchpad\`. It may be cleared by a reboot. If it's gone, make a new scratch folder, `npm i puppeteer-core`, and rewrite the scripts.
- Chrome: `C:/Program Files/Google/Chrome/Application/chrome.exe`. Site: `http://localhost/jjj/index.php`.
- Scripts there:
  - `one.js <w> <h> <selector> <out> [offsetAbove]`: one section.
  - `multi.js`: Ahar, Cuisine and Rooms at 5 sizes.
  - `foot.js <w> <h> <out>`: page bottom.
  - `head.js <page> <w> <h> <out> [scrollY] [openMenu]`
  - `headup.js <page> <w> <h> <out>`: wheel down then up, the frosted header.
  - `fantest.js`: Edutourism fan.
  - `lbtest.js`: lightbox and Lenis stop/start, mobile menu lock.
  - `zoom.js`: gallery zoom at 3 points.
  - `moving.js`: are the CSS animations running.
  - `perf.js <w> <h> <cpuRate> <label> [wheel]`: frame stats per section. `NOLENIS=1` blocks Lenis.
  - `paintnodes.js <sel...>`: paints per DOM node while still. `paintscroll.js`: the same while scrolling.
  - `EXP='{"name":"css|JS:code"}' node exp2.js <sel>`: paint count per experiment.
  - `idlelay.js`: Layerize cost while still.
  - `net.js <w> <h>`: requests and bytes.
  - `pages.js`: multi-page error sweep.
  - `flagshot3.js`: viewport capture plus canvas crop.
  - `towebp.js <in> <out> <width> [quality]`: WebP via Chrome canvas.
- Gotchas:
  - With Lenis, a wheel loop overshoots, because scroll lags the target. Position tests with `jjjLenis.scrollTo(y, {immediate: true})`.
  - `page.evaluate('gsap.globalTimeline.pause()')` hangs puppeteer, because it returns a huge object. Append `;0`.
  - Screenshot `clip` uses page coordinates and re-renders pinned sections wrongly. Take the full viewport and crop on a canvas (`flagshot3.js`).
  - Bootstrap `.row > *` forces `width: 100%` plus gutters. A full-bleed child needs `.hp-sec.X .row > .el { width: 100vw; max-width: none; padding: 0 }`.
  - `.w-100` is `width: 100% !important` on images.
  - Fancybox v3 (jQuery) lives inside `js/all.min.js`. It's delegated on the document and does nothing if the click's default was already prevented. Side cards in the fan use that to centre instead of opening.
  - jquery.lazy reads `data-src` when it loads an image, so changing `data-src` before then swaps the image.

---

## 7. Reference numbers (headless Chrome, 1440×900)

Idle paints per 1.2 s, before → after:

| Section | Before | After |
|---|---|---|
| About | 259 | 7 |
| Cuisine | 136 | 0 |
| Safari | 147 | 4 |
| Others | ~0 | ~0 |

Steady scroll (rAF-driven):

| Run | CPU | p50 | p95 | Frames > 25 ms |
|---|---|---|---|---|
| Before fixes | 4× | 19 ms | 39.4 ms | 34% |
| After paint fixes | 4× | 11 ms | 33.9 ms | 19% |
| Now | 1× | 6.2 ms | 11.3 ms | 0% |

Wheel scrolling:

| Run | CPU | p50 | p95 | Frames > 25 ms | Worst |
|---|---|---|---|---|---|
| Lenis | 1× | 8.1 ms | 14.1 ms | 1% | — |
| Native | 4× | 10.8 ms | 37.7 ms | 12% | 163 ms |
| Lenis | 4× | ~22–33 ms per section | ~41–48 ms | — | ~80 ms |

At 4× slowdown Lenis removes the big hitches but costs more per frame.

---

## 8. File map (what changed today)

- `layouts/header.php`: CSS includes around lines 92–95. `header.css` added after `home-fx.css`.
- `layouts/footer.php`: scripts around lines 117–131. `lenis.min.js` and `site.js` after `ScrollTrigger.min.js`.
- `index.php`: gallery figure 6 is now banq-18 (~line 807).
- `js/home.js` (~2100 lines):
  - `flock()` ~line 133
  - `buildSeam` / `buildAbout` ~253
  - `buildFeast` / `buildCuisine` ~595–960
  - `flagStrips()` just before `buildSafari`
  - `buildFan` / `buildEdu` ~1450–1700
  - `buildGallery` ~1730
  - `LAMP` / `lampHTML` / `buildSky` / `buildRoad` / `buildFooter` ~1940–2075
- `css/home-fx.css` (~2750 lines):
  - play-state list at the top
  - footer road, lamps and stars ~1300–1650
  - ambient CSS-animation block plus the reduced-motion list ~1700–1760
  - Edutourism fan block
  - flag strips next to `.hp-resort`
- `css/home.css`: banquet background override.
- New files: `css/header.css`, `js/site.js`, `js/vendor/lenis.min.js`, `images/home/banq-18-1600.webp`, `images/home/banquet-bg-1920.webp`, `images/home/edu/edu-01..07.webp`.
- Backups (scratchpad): `home.js.bak-css`, `home-fx.css.bak-css` (before the CSS-animation conversion); `.bak-perf` (before the repaint fixes); `.bak-fan` (before the Edutourism fan); `index.php.bak-gal`; `.bak-feast`; `.bak-tree`.

---

## Book Now helpers (added 2026-12-08, simplified the same day)

- Files: `js/booking.js` and `css/booking.css`, on every page.
- What they add:
  - a floating gold Book Now pill at the bottom right on screens ≥992px, after the first screen;
  - a Call / Book Now dock on screens <992px;
  - a "Book your stay" band with a big Book Now button before the footer.
- All Book Now buttons use the header's Hotel Spider link. Clicks push `book_now_click` / `call_click` to the GTM dataLayer.
- The user asked to remove the date picker (the engine has its own), so there is no form.

---

## Banquet (Jalsaghar): split layout with a photo stack (2026-12-08)

- The user rejected the bento spread ("khub baje") and picked "Split: text left, photos right" from three options.
- Layout: the heading, plus '‹ 01 — 10 ›' and a gold timer line, on the left; on the right the 10 photos as a stack of prints.
- The stack: `bqDeck()` in `js/home.js`, CSS in `css/home.css` block B.
  - Each print has its depth as `--d`: 0 in front; up to 3 visible behind it, stepped up and right, smaller, turned and shaded.
  - The front print flies left (`.is-out`) and the next comes forward.
  - Moves on its own every 5s (CSS timer + `animationend`), or with the arrows, a swipe, the arrow keys, or a click on a print behind.
  - A click on the front print opens the lightbox.
- The WebP copies are in `images/home/banquet/`.
- Not committed or pushed.

## Performance pass (2026-12-08)
- home.js v61: sections are built after the first interaction (or 7s), one per idle callback; `hp-wait` + content-visibility until then.
- redesign.js v9: `prime()` batches transform reads before GSAP tweens (removes forced style recalcs in the hero intro). Look/animation unchanged.
- Trackers (GTM/Pixel) load on first interaction or 7.5s; reviews widget.js lazy-loads near its section.
- main.js v2: banquet parallax scroll handler not bound on the homepage.
- Still possible (need user OK): earlier hero fade-in for Speed Index; drop the duplicate Font Awesome JS in all.min.js.

## Performance pass 2 (2026-12-08)
- Font Awesome JS (1.5 MB SVG script + kit loader) dropped: footer loads js/plugins.min.js (= all.min.js lines 24+: Owl, fancyBox, imageMapResizer, maphilight). Icons come from css/all.min.css webfonts. js/all.min.js is kept on disk but unused.
- font-display: swap in css/all.min.css (FA) and css/custom.css (poppinsregular).
- Google Fonts CSS and css/home-fx.css load non-blocking (preload + onload). home.js waits for #hp-fx-css before building sections (whenFxCss, max 3s).
- main.js v4: carousels run as idle steps on the homepage (sliderSteps); home.js calls window.jjjSliders() first in init().
- redesign.js v12: ship/croc/birds/fish/motes built 40ms apart (nextPart) instead of one long frame.
- Homepage loader: layouts/loader.php (included from header.php on index.php only), once per session; redesign.js calls jjjLoaderClose() and starts the intro after window.jjjLoader resolves. MIN 2300ms / MAX 5000ms. It costs Speed Index; shorten MIN if PSI needs it.
- Pass 3: About photo -> images/home/rest-10-1200.webp (was a 404 KB jpeg loaded at start); banquet background not loaded while html.hp-wait; Noto Serif Bengali loaded as a text= subset (banner line only); .htaccess mod_deflate block. PSI desktop was 83 before this pass.

## Photo banner (2026-12-09)

The user: "amader main priority holo resort ta highlights kora ... banner e resort ta dekha ... banner ta aro attractive kor". The client liked the site but wants the resort itself shown more. The user picked "Full photo banner" over keeping the illustration.

- Markup: `index.php` top, `section#jjj-hero.jjj-hero.jjj-hero--photo`. Six `.jh-slide` figures, then the same copy (Bengali line, h1, tagline), plus `.jh-cta` (Book Now with `data-bk="hero"` for GTM, View Gallery) and `.jh-nav` (counter, caption, 6 thumbnails with a timer line).
- Photos: `images/home/hero/{resort,pool,walkway,lake,heritage,sunset}-{1600,960,320}.webp`, made from `recent/rest-4`, `gallery/main-pool`, `banq-16`, `recent/rest-10`, `recent/rest-12`, `recent/rest-6` (quality ~0.75). Sources are only 1600px wide, so there is no 2400 size.
- Only the first photo is in the HTML (`fetchpriority=high`, preloaded from `layouts/header.php` on index.php only). The others use `data-srcset`, and the thumbnails `data-src`; `js/hero.js` loads them after the intro starts.
- CSS: `css/hero.css` (index.php only, after redesign.css). Copy bottom-left, lined up with the menu `.container` (max 1490px) via `--hx`. Below 992px the Call/Book Now dock is fixed at the bottom: `--dock` lifts the bar above it and the hero's own Book Now is hidden there (the dock and the menu have it). Phones: thumbnails become thin timer bars.
- JS: `js/hero.js` replaces `js/redesign.js` in `layouts/footer.php`. It does the loader handshake (`jjjLoaderClose` / `jjjLoader`), the intro, Ken Burns plus a 1.6s crossfade (6.5s per photo), the timer line, thumbnails, arrow keys, swipe, and pointer drift. It pauses off screen or when the tab is hidden. Desktop pin is `+=85%`, which `riseOverHero()` in `js/home.js` depends on. Reduced motion: still photos, the thumbnails still switch, no pin.
- Testing without Node: VS Code's Electron runs as Node: `ELECTRON_RUN_AS_NODE=1 "/e/Software installation/Microsoft VS Code/Code.exe" shot.js <w> <h> <out> <waitMs> [mobile] [js] [url]` (a small CDP script, no puppeteer). Chrome is in `C:/Program Files (x86)/Google/Chrome/Application/`. Headless runs GSAP at about half speed, so wait longer.
- Not committed or pushed.

## Floating booking bar + Book Now in Aranyer Ahar (2026-12-09)

The user: "akta book now button 'Aranyer Ahar' ei section e hbe", and "banner er por ... sundor design er book now screen er niche float korbe ... jemon premium site e".

- **The floating bar replaces the old pill (desktop) and dock (phones).** It is `.bk-bar`, made in `js/booking.js` v5 with CSS in `css/booking.css` v12.
  - Every screen size. It appears once the first screen has been scrolled past (`> 0.85 × innerHeight`), so it never sits over the homepage banner.
  - It steps aside near the band and the footer, and while the phone menu (`html.nav-open`) or a lightbox is open. `html.bk-bar-on` is set while it is shown.
  - Contents: the logo in a gold ring, "Jhore Jole Jongole" with "Eco Heritage Resort · Jharkhali, Sundarbans" (the place part is `.bk-bar__where`, hidden on phones), a call button (the footer's tel; the number is hidden on phones), and the gold Book Now (`data-bk="floating"`).
  - A gold light runs along its top edge when it arrives, and a gleam crosses the button every 5.5s.
  - Below 430px the logo is hidden so the full name fits. Below 360px the name is hidden too.
  - `html.has-bk-dock` no longer exists. `css/hero.css` v3 no longer hides the banner's Book Now on phones.
- **Aranyer Ahar:** `index.php` has a `.bk-inline[data-bk-reveal]` after the cuisine `.row`, holding a `bk-btn bk-btn--lg` with `data-bk="cuisine"`. It sits centred under the banana leaf, between two gold rules that draw outwards as the button rises in (booking.js adds `.is-wait` / `.is-in`). It can be reused in other sections.
- **Banner on phones and tablets** (not pinned there): `--dock: clamp(30px, 5vw, 46px)` keeps the photo bar above the About wave (`.hp-seam`).
- Not committed or pushed.
- About (2026-12-09): `.bk-inline.bk-inline--about` (`data-bk="about"`) after the About text. On desktop it is grid row 3 under the words: the grid is `auto auto 1fr` and the photo arch spans 3 rows, both rules in `css/booking.css` v13. Below 992px it comes after the text (`order: 4`), centred.
- Back to top (2026-12-09): `.bk-top` is made in `js/booking.js` v6, with CSS in `css/booking.css` v14. It is on every page.
  - A round dark-glass button at the bottom right. It shows past the first screen and hides while the phone menu or a lightbox is open.
  - Its gold SVG ring fills with how far down the page you are.
  - Click scrolls to the top: `jjjLenis.scrollTo(0, {duration: 1.6})`, or native scrolling with reduced motion. Focus then moves to the header's first link.
  - Below 1080px, while the bar is shown (`html.bk-bar-on`), it moves up to sit above the booking bar.

## Banner: scene + resort window (2026-12-09, replaces the full photo banner)

The user: "banner ta ami chaichi ager screen thakuk, animation kichu kom ... bt resort tao focus pak ... premium & professional combination". So the illustrated Sundarban scene is back, and the resort is "seen across the river" through a window.

- **Markup** (`index.php`): the original scene markup from git, minus the croc (`.jh-swim`), `.jh-fish` and `.jh-motes`. The section is `.jjj-hero.jjj-hero--combo`. Added: `.jh-window` (outside `.jh-scene`) and `.jh-cta` (Book Now `data-bk="hero"` and View Gallery) under the tagline.
- **The window:** a gold arch (4:5) bottom right, with a second offset gold arch line (like About) and a warm glow under it. Inside are the 6 resort photos (`images/home/hero/*-960/1600.webp`), a caption ("01 — 06 · name"), a gold time line, and dots under it.
  - Size: `--win-w: clamp(230px, min(24vw, hh × 0.4), 420px)`. Tablet 30vw. Phone `min(50vw, 220px)` at the right.
- **`js/redesign.js` v17** (file now LF):
  - Parts are ship + one flock of birds; phones get the ship only. No croc, fish or motes.
  - The intro fades in `.jh-cta` (2.05s) and the window (1.3s), then dispatches `jjj:hero-in` (2.4s).
  - On scroll the window fades up (`fromTo` at 0.01, `immediateRender: false`).
  - Swim/fish references are removed from the scroll and pointer code.
- **`js/hero.js` v2:** only the window: lazy-load, Ken Burns plus crossfade (6s), time line, dots, keys, swipe, and pause off screen. Starts on `jjj:hero-in` (fallback 9s). Reduced motion: still, the dots still switch.
- The preload in `header.php` is now `resort-960.webp`.
- The full-photo version is backed up in the scratchpad (`*.bak-photo*`) and in git history once committed.

## Banner v3: calm scene, illustrated resort (2026-12-09, replaces "scene + resort window")

The user pasted a brief and said "lets try this". The brief:
- Change the banner only; keep the layered SVG style.
- Remove the croc, the ship and the extra boats. Keep one country boat. The tiger becomes a small, distant silhouette.
- Three layers: far forest, river, near bank.
- An illustrated resort as the focal point, at golden hour.
- Minimal motion: a water shimmer, the boat drifting across once, gentle parallax, and the text fading up once in about 0.6s. Respect reduced motion.
- H1 in Cormorant Garamond.
- Buttons "Book Your Stay" (solid muted gold) and "Explore Rooms" (outline, rooms.php).
- Palette #1F3A2E / #2F6F6A / #C9A45C / #F7F3EA.
- Phones show only the resort, the river and the text, at 85vh.

What was built:
- **Markup** (`index.php`): `section#jjj-hero.jjj-hero.jb`.
  - Layers, each with a `data-px` mouse depth:
    - `.jb-far`: sky and sun, the water, `treeline-mid.svg` as a hazy far forest band, mist, and `tiger.svg` as a dark silhouette.
    - `.jb-resort`: `resort.svg` plus a flipped, blurred reflection and the `ripples.svg` shimmer.
    - `.jb-river`: `boat-dinghy.svg` plus its reflection.
    - `.jb-bank`: `bank-left.svg`.
  - Then `.jb-veil`, and `.jb-copy` holding `.jb-tag`, `h1.jb-title`, `.jb-sub` and `.jb-cta`, each `.jb-anim` with `--i`.
  - The old `.banner-sec`, `.banner-content` and `.follow-us` classes are not used, so the legacy styles don't apply.
- **`images/hero/resort.svg`** (~22 KB, viewBox 1000×400, waterline at y=346 = 86.5%):
  - Content: a heritage main building (terracotta hip roof, teal band, arched glowing windows, portico), a left wing, two cottages, a teal two-storey block, palms, lamps, a stone ghat and a jetty.
  - Generated by `mkresort.js` in the scratchpad (seeded random). Change the script and rerun it rather than hand-editing the file.
- **CSS:** `--hz` is the horizon (62% desktop, 64% tablet, 74% phone) and `--rw` the resort width.
  - The resort's bottom is `calc(100% - hz - rw*0.054)` so its waterline sits on the horizon.
  - The copy box is `inset: 0 0 calc(100% - hz + 9vh) 0` (above the horizon).
  - Phones hide the forest, mist, tiger, boat and bank.
- **JS:**
  - Waits for the visible images and the Cormorant font, then `jjjLoaderClose()` → `jjjLoader` → `.is-in` (the text fades up and the boat drifts 22vw→50vw over 60s, once).
  - Parallax: mouse lean `data-px` px, scroll sink `y*(0.22 - d*0.008)`, copy `y*0.1`.
  - `.is-off` pauses the CSS animations off screen.
  - Reduced motion: no parallax and no animation; the boat rests at 50vw.
- **Fonts:** Cormorant Garamond 500 and italic 500 (Google Fonts, non-blocking, index.php only). The resort.svg preload replaces the webp preload.
- No pin any more: `riseOverHero()` in home.js gets lift 0, which is fine.
- The About section's `.hp-seam` (wave and mist) still rises over the banner's last ~300px, as before.
- Backups in the scratchpad: `*.bak-combo` (the window version) and `*.bak-photo*` (the full-photo version).
- **Real photo on the right (2026-12-09).** The user: "dan dike banq-16.jpeg ei resort r image ta dile kmn lagbe".
  - `.jb-photo` (`walkway-1600/960.webp`, the optimised banq-16) replaces the drawn resort and its reflection/shimmer in `.jb-resort`.
  - Size and place: `--pw: clamp(640px, 62vw, 1200px)`. The cottages' base (42% down the photo) sits on `--hz`.
  - Its edges fade into the painting: left 0→30% and top/bottom, using an intersected mask.
  - Light grade: `sepia(.12)`.
  - The sun is now only a soft glow (a disc showed through the faded edge). The tiger moved to 29%, and the boat drifts 22→36vw.
  - Phones: 150vw, centred under the words.
  - `resort.svg` is kept on disk. The preload in `header.php` is now `walkway`. Backup: `*.bak-v3`.
- **Round 2 (2026-12-09)**, all in `css/hero.css` v9 (appended block) plus a `.jb-birds` div in `.jb-far`:
  1. A light black overlay (`rgba(0,0,0,.22)`) as the bottom layer of `.jb-veil`.
  2. The tiger is now in colour, small (34–52px), at the forest edge at 24%, slightly hazy.
  3. The boat is distant and small (56–86px) at `hz + 2.2%`. It rows right→left (`jbRow`: 52vw → -10vw over 170s), fading in and out, and loops.
  4. Birds:
     - a flock of 5 (`jbFlock`, 52s) and a pair (`jbFlockB`, 64s) crossing left→right;
     - the wings are CSS-mask shapes, and each flaps (`jbFlap`) at its own pace;
     - they pause with `.is-off`. Reduced motion: no birds, and the boat rests at 30vw.
- **Back to the drawn resort, plus a flag (2026-12-09).** The user: "actual resort na diye ... ager resort ta de; resort er upore flag e logo thakbe, flag ta urbe".
  - `.jb-photo` was removed. `resort.svg`, its reflection and the shimmer are back, and the preload is `resort.svg` again.
  - `.jb-flag` sits on the main ridge, at artwork x 51.2% / y 152 (`--rr` is the resort's right overhang: 2vw, or 30vw on phones).
  - The pole is gold with a glowing finial. The cloth is 12 strips (`--i`), each showing its slice of a deep-green flag with a gold edge and `foot-logo.png`.
  - `jbWave` (translateY, amplitude grows toward the free end, delay `-0.16s × i`) plus `jbWaveShade` give the wave. It pauses with `.is-off`; reduced motion stops it.
  - Flag size: `--fw = rw × 0.1`; phones `0.07`, with `--hz: 78%`.
  - Short phones (max-height 780px) get tighter copy so the flag clears the buttons.
  - The sun disc is back at 70%. css/hero.css is v14.
- **Middle seam fixed (2026-12-09).** The user: "majher jayga ta thik meleni ... 2toi complete lagbe half half na".
  - `resort.svg` v2 (from `mkresort.js`): the left end tapers into a low point of land, with reeds at the tip. Crowns shrink and drop toward the ends, and the tree mass slopes down. The left cottage and palm moved right.
  - The horizontal fade mask on `.jb-resort__img` is removed, so the resort reads as a whole island beside the painted river.
  - `css/hero.css` v15. `resort.svg?v=2` in `index.php` and the preload.

## Banner: the old sun, fish and scroll zoom back + compact tablet/phone (2026-12-09)

The user: "mach and sun ta ager effect ta chai ... smooth; scroll korle ager ta jemon zoom hochilo ... about us ... opor diye jache sei rokom smooth chai". Then: "complete it and tab and mobile e jeno height besi na hoy compact hbe".

- **css/hero.css (v20).** Rewritten in one piece; the accumulated override blocks are gone.
  - **The sun** (`.jb-far`, all in banner-box coordinates), ported from the original `redesign.css`:
    - `.jb-sunlight` > `.jb-glow` (radial, breathing `jbGlow` 5.5s) + `.jb-rays` (repeating-conic rays clipped to the upper half, breathing `jbRays` 7s);
    - the disc `.jb-sun` (layered glow box-shadow in `em` of `--sun-w`);
    - on the water `.jb-sunlight--water` > `.jb-sunpath` (warm band) + `.jb-glitter` (trapezoid of flickering sparkle lines: `jbGlitter`, `jbGlint`, `jbGlint2`);
    - both `.jb-sunlight` fade in on `.is-in`.
  - **Where the sun is:**
    - `--sun-x = max(min(50%, island tip), copy edge + 420px + w/2 + 14px)`: the notch between the far forest (ends at ~51%) and the island's low point, but clear of the buttons.
    - `--sun-y = hz - 1.05w`: just above the treeline. It is `hz - 1.6w` at 992–1199px and on tablets. Phones use `--sun-x: 18%` and `--sun-y: hz - rw*0.2`.
    - The disc is centred with MARGINS, not `translate`: GSAP 3.13 converts the CSS `translate` property into fixed px.
    - The black overlay in `.jb-veil` is now a radial that stays clear around the sun.
  - **Fish CSS:** `.jb-fish` layer, `.is-shadow` (`brightness(0) blur(1px)`), `.jb-splash` rings.
  - **`.jb-shade`:** a scroll darkening element.
  - **Compact tablet/phone (≤991px):**
    - `height: auto`. The words `.jb-copy` are in the flow at the top.
    - The section's `padding-bottom` = `--top` (island + flag above the waterline) + gap + `--below` (river under it), and `--hz: calc(100% - var(--below))`.
    - Tablets: rw `clamp(560, 78vw, 760)`, top `rw*.32+6`, below `rw*.17+40`.
    - Phones: rw 128vw, rr 12vw (the main building centred), top `rw*.28+6`, below `rw*.16+44`.
    - Heights now: 390×844 → 653px (was 717), 820×1180 → 749px (was 1180).
    - The old "short phones" block was removed (the flow layout can't collide).
- **js/hero.js (v5)** now uses GSAP + ScrollTrigger (already on the page):
  - It builds the scroll right away, so `home.js` `riseOverHero()` finds the pin at load.
  - **Desktop:** pin `+=85%`, scrub 1; mobile/tablet: no pin, end `bottom top`, scrub .6. `invalidateOnRefresh`.
  - **The zoom** has its vanishing point at the sun on the horizon (`transformOrigin` from `sun.offsetLeft`/`water.offsetTop`, re-aimed on `refreshInit`). Layer scales: far 1.06, resort 1.14, fish 1.22, river 1.2, bank 1.32 (+ x -8%, y +5%). The sun sinks `yPercent 35`, the copy lifts `yPercent -30` and fades, the shade goes to .5 (.35 small screens).
  - **Intro:** the sun rises `y 90 → 0` over 3.6s; the mouse lean uses `quickTo` x/y (`data-px`).
  - **Fish** (not on phones): 3 shadows glide right→left, plus a leaper with 2 splash rings every 6–11s. The lanes are fractions of the river below `water.offsetTop`, so they work at any banner height.
  - **Rest:** loops pause off screen or when the tab is hidden; CSS loops get `.is-off`. Reduced motion: no pin, zoom, fish or pointer; a still sun.
- Verified (headless): pin present, About rise -574px at 1440×900, About top 861→631→401 at scroll 230/460/690. No JS errors on index or the inner pages.
- Backups in the scratchpad: `hero.css.bak-flag`, `hero.js.bak-flag` (before this round).
- **Wide screens (2026-12-09).** The user: "banner heading ta 1500px er oporer screen e ak line e kor and boddo upore ache ota ektu niche hbe".
  - The `@media (min-width: 1500px)` block in `css/hero.css` (v21) holds it:
    - the title is on one line (`nowrap`), at `clamp(4.6rem, min(5vw, 10svh), 7rem)`;
    - `.jb-copy__in` has no max-width;
    - the copy box is `padding-top: 150px`, bottom `hz - 4vh`, so the words sit lower.
  - Checked at 1536, 1920 and 2560: the title stays clear of the sun and the island.

## About: resort tour in the arch, heritage shutters, two prints (2026-12-09)

The user: "banner er porer section about us ta akn valo ache, ami chaichi aro resort related kono pic ba creative kichu dekha".

- **Markup** (`index.php`, About right column), inside `.bus-section` > `.bus-card`:
  - the original first img (`rest-10-1200.webp`, now with `data-cap` "Lakeside Evenings" and an alt);
  - four `.hp-tour__slide` imgs with `data-tour` (loaded by JS when needed): walkway, pool, resort, sunset, from `images/home/hero/*-960.webp`;
  - the caption `.hp-tour__cap` (b = number, span = name) and the timer `.hp-tour__time i`;
  - two `.hp-shutter` panels (`--l`, `--r`).
- **Beside the card**, in `.bus-section`: `figure.hp-snap--hall` (`images/home/about/hall-560.webp`, from rest-23, Jalsaghar's arched door at night) and `figure.hp-snap--room` (`room-560.webp`, from rest-1). Each has an inner `.hp-snap__in` (frame, float and tilt are all on the inner element, so GSAP never touches CSS `translate`/`rotate` there).
- **After `.bus-section`:** `.hp-tour__thumbs` (5 round buttons using the `-320.webp` images).
- **css/home.css v33** (end of file):
  - slides are absolute with per-photo `object-position`, and `.bus-card::after` gets z 3;
  - the caption, timer and thumbnails show only with `.hp-tour-on`, the shutters only with `.hp-shut`; `.hp-snaps-wait` hides the prints until the shutters open;
  - the shutters are louvres from a repeating gradient, with a gold inner frame and brass handles (`::after`);
  - the prints: hall at top -9%/9%, width 31%, tilted -6°; room as a circle, left -13%, bottom 25%, width 37%; both float (`hp-snapfloat`, paused through `--hp-ps`).
  - Small screens: thumbnails 46px, prints tucked in.
- **js/home.js v68:**
  - In `buildAbout`, `aboutTour(sec)` is created before `liveZone` and live-toggled by its `extra` callback.
  - The arch reveal is now: `.hp-shut` + `.hp-snaps-wait` → shutters `rotationY ∓104` (`transformPerspective` 900) → hidden; the photo settles from scale 1.2; the prints come up at 0.95s; the tour starts in `onComplete`. The old clip-path reveal is kept as the fallback when there are no shutters.
  - Desktop parallax: hall y 46→-46, room -24→30 (scrubbed on the section).
  - `aboutTour`: HOLD 5.5s, FADE 1.4s, a zoom that alternates in and out, captions swap (y ±70%), thumbnails and arrow keys pick a photo, and it pauses off screen. Reduced motion: no shutters, no autoplay, the thumbnails switch instantly.

## Smoothness pass: banner + About (2026-12-09)

The user: "2to section jeno smooth hoy eta dekhe ne". The measuring tools are in the scratchpad: `trace.js` (CDP trace summary), `prof.js` / `prof2.js` (JS profile plus the callers of forced layout reads), and frame stats measured with an inline rAF recorder through `shot.js`.

- **Found:**
  - **GPU render passes** from CSS masks, filters and clip-path on animated things: the 150vmax masked conic rays, the masked/clipped glitter and its masked children, the moving masked shimmer, the blur/brightness filter on the fish shadows, a drop-shadow filter on the waving flag, and masked birds.
  - **A forced layout every frame:** my back-to-top button read `pageYOffset` + `scrollHeight` in rAF after GSAP had written styles.
  - **`ST.refresh()` during scrolls:** home.js's `settle()` (a ResizeObserver) ran it while the user was scrolling.
  - **Continuous GSAP loops writing styles every frame:** the About tour zoom and timer, and the fish shadows.
- **Fixed:**
  - **Baked into SVGs** (`mkfx.js` in the scratchpad): `images/hero/rays.svg` (fade inside; the img is 102×51vmax), `glitter-a.svg` / `glitter-b.svg` (trapezoid and fade inside; two imgs flicker by CSS), `fish-shadow.svg` (dark and blurred inside, no CSS filter).
  - **Masks and filters:**
    - The shimmer is two still layers, each with a fixed mask, crossfading opacity (`jbShimmer` / `jbShimmer2`).
    - The flag has no filter; each strip has a `box-shadow`.
    - The birds use a `background` data-SVG instead of a mask.
  - **booking.js v7:** the back-to-top button uses `jjjLenis.animatedScroll` / `limit` from `lenis.on('scroll')`, with no DOM reads (the page height is measured on resize/load only without Lenis).
  - **home.js v70:**
    - `settle()` postpones `ST.refresh()` while `jjjLenis.isScrolling`.
    - The About tour zoom and timer are CSS animations (`is-zin` / `is-zout`, `hp-tourin` / `hp-tourout`; the timer is `is-run` with `animationend` → next), paused through `--hp-ps`.
    - The tour images and the timer get `will-change: transform` (css/home.css v35).
  - **hero.js v7:** the fish shadows are CSS (`jbSwim` on `translate`, `jbWiggle` on `rotate`; vars `--hw`, `--fy`, `--fd`, `--fdl`, `--fwd` set on measure/resize). Only the leaper is GSAP. `css/hero.css` v23.
- **Result** (headless, software GPU, so absolute numbers are pessimistic):
  - p90 frame 16.8ms steady (was ~33ms p95 with 26 frames >25ms; now 15–18).
  - Forced style recalc in ScrollTrigger's own tick ~363ms per 6.5s (was 515).
  - Remaining spikes are the first raster/decode when About comes into view.
- **Left as is:** ScrollTrigger's own `_updateAll` still reads `pageYOffset` after the GSAP tweens of other sections (About birds and leaves) have written in the same tick. Fixing it would need a scrollerProxy for every pin, which is risky.

## First-load smoothness (2026-12-09)

The user: "1st time load hole valo jerk khache banner ta and nicher tao alpo". Measured with `firstload.js` in the scratchpad (markers, long tasks, slow frames from navigation).

- **Cause:** at the first mouse move (during the banner intro) two things started at once:
  - home.js's section build, plus its page re-layout and `ST.refresh()` (long tasks of 100–900ms);
  - GTM + Meta Pixel (~90ms tasks).
  The sun's rise was the last GSAP-driven part of the intro.
- **Fixes:**
  - **js/hero.js v8:** dispatches `jjj:hero-ready` on `document` (and sets `window.jjjHeroReady`) 3.2s after `.is-in`. The sun's rise is CSS: the disc moved to `.jb-sun::before`, with `translate 0 90px → 0` over 3.6s on `.is-in`, while GSAP still sinks the `.jb-sun` box on scroll (css/hero.css v24).
  - **js/home.js v71:** the build wakes only on scroll, wheel, touchstart or keydown (no mousemove/pointerdown), or in idle time after `jjj:hero-ready`, or at 9s.
  - **layouts/header.php:** trackers wake on scroll, wheel, touchstart, pointerdown or keydown (no mousemove), or in idle time after `jjj:hero-ready`, or at 7.5s.
- **Result:** with the mouse moving during the intro, there are no long tasks from the loader lifting (~2.4s) until the intro ends (~5.8s). The build runs after that, in 57–149ms pieces (on the slow test machine).
- **Fix to the above (same day).** The user: on the first visit the jungle safari section did not hold; it scrolled on into the next section, and the jeep only drove when scrolling back up.
  - **Causes:**
    - I had made `settle()` postpone `ST.refresh()` while Lenis was scrolling. On a first visit, lazy images grow the page mid-scroll, so the safari pin's start stayed stale until the visitor was past it.
    - The build also started late (only 3.2s after `.is-in`).
  - **Now:**
    - the mid-scroll postponement is removed (a refresh 400ms after a height change, as before);
    - `jjj:hero-ready` fires 400ms after `.is-in`, so the sections build in idle time right after the loader. The intro is all CSS, so this can't jerk it.
  - **Verified on a fresh profile with a fast scroll:** the safari was built by +0.9s, re-measured at 3.7s (start 4451 → 3875), pinned from 3831 to 5888.
  - js/hero.js v9, js/home.js v72.

## About shutters: smoother opening (2026-12-09)

The user: "about us e janala kholar animation er jnno ... jerk hochei". The test is `shutJ.txt` in the scratchpad (frames over 3.2s while the shutters open).

- **Causes:**
  - the photos (arch, prints, thumbnails) were decoded in the very frames the shutters opened (one frame of 684ms);
  - the 3D panels swung inside the arch card (`overflow: hidden` + a 999px radius), so a rounded mask was redrawn every frame;
  - the arch's scroll drift (`.bus-section` y) had no layer of its own, so it repainted on every scroll frame.
- **Fixes:**
  - **index.php:** the shutters are now in `.hp-shutters` beside the card, inside `.bus-section` (no clipping). They swing OUT like real shutters.
  - **css/home.css v36:**
    - `.hp-shutters` covers the card's area (top 0, right 0, bottom 22px, left 22px);
    - each panel is cut to its half of the arch by its own `border-radius` (left `100% 0 0 18px / 40% 0 0 18px`, right `0 100% 18px 0 / 0 40% 18px 0`);
    - `.bus-section` gets `will-change: transform`.
  - **js/home.js v74:** the shutters are found in the section, and a `predecode()` step at build time loads (`data-src` → `src`, lazy → eager) and decodes the arch, prints and thumbnails one after another in idle time.
- **Result:** frames over 25ms during the opening dropped from 2–20 to 1–3, and the worst frame from 684ms to 33ms in 2 of 3 runs.

## Homepage: the banner loads first, everything else after (2026-12-09)

The user: "banner er jnno ja ja lagche ... akta alada file kor and loading er por only egulo load kora jate banner ta taratari and smooth khole. tarpor baki gulo load hbe".

- **Before:** about 290 KB of render-blocking CSS, and `js/hero.js` could only run after about 700 KB of deferred scripts before it (jQuery, bootstrap, plugins, slick, lazy, main, GSAP, ...).
- **Now, homepage only.** Other pages are unchanged: `layouts/header.php` and `footer.php` switch on `$jjjHome`.
  - **Banner's own files** (built by `tools/build-banner.php`; run `C:\xampp\php\php.exe tools\build-banner.php` after editing a source, then bump the `?v=`):
    - `css/banner.css` = `header.css` + `hero.css`;
    - `js/banner.bundle.js` = `gsap.min` + `ScrollTrigger.min` + `lenis.min` + `site.js` + `hero.js` + `banner-later.js`;
    - the build script answers 404 on the web.
    - **Never edit the built files.** Edit the sources and rebuild.
  - **Loaded first:** only `bootstrap.min.css` (`#bs-css`), `style.css` (`#st-css`), `banner.css` (`#bn-css`), all preload→stylesheet (non-blocking: the inline loader covers the page), plus fonts, the `resort.svg` preload and `banner.bundle.js` (defer, in `<head>`). `redesign.css` is not loaded on the homepage: `hero.css` carries the `--jj-serif` / `--jj-sans` vars and the `scroll-behavior: auto` rule.
  - **hero.js:** `cssIn()` waits (setTimeout polling, ≤10s) for `#bs-css`, `#st-css` and `#bn-css` before setting up the pin and opening; then images and fonts, then the loader as before.
  - **Everything else is a placeholder in its original place:**
    - stylesheets as `<link rel="jjj-later" data-href>` (ids `hp-css`, `hp-fx-css` and `bk-css` kept for home.js);
    - scripts as `<script type="jjj/later" data-src>`.
  - **`js/banner-later.js`** switches them on in place, keeping the cascade and run order (scripts get `async=false`). It runs on `jjj:hero-ready` (400ms after `.is-in`), on the first scroll / wheel / touch / key, or at 6s. When the last script has run it sends `jjj:later`; `site.js` (v6) then hooks the fancybox Lenis hold, if jQuery wasn't there at start.
- **Measured** (local): only 4 requests at start. The loader lifts at ~2.35s (its MIN), `.is-in` at ~2.6s, the rest is loaded by ~3.25s, then the build. jQuery, fancybox, home sections, booking bar and the About tour are all present. The safari and gallery pins are still correct on a fast fresh scroll. Inner pages: no errors.
- **Pre-existing, not mine:** `contact.php` loads reCAPTCHA with `?onload=onloadCallback`, but no `onloadCallback` exists (console warning).
- **Regression fixed (same day).** The user: "jalsaghar, ghore baire eder image asche koi".
  - **Cause:** with main.js now arriving after the window's `load` event on the homepage, two things never started:
    - jQuery Lazy, whose default `bind: 'load'` waits for that event;
    - main.js's idle slider steps (`window.addEventListener('load', …)`).
  - **Fix (main.js v7):** `.lazy({ effect: 'jjjReveal', bind: 'event' })` starts at once; the slider steps run now if `document.readyState === 'complete'`.
  - **Check:** banquet 11/11 images, rooms 12/13 (the last is an off-screen slide copy), owl and slick initialised.
  - **Rule for later:** anything loaded through `banner-later.js` must not wait for `window` `load`.

## REVERTED: the banner-first load split (2026-12-09)

The user: "age jmn chilo temon e kor sob aktai css, js ... split css,js korar age". Everything from "Homepage: the banner loads first, everything else after" and its lazy-image fix is undone:

- `layouts/header.php` and `footer.php` are restored from the pre-split backups (scratchpad `*.bak-split`), so all CSS/JS load as before;
- `css/banner.css`, `js/banner.bundle.js`, `js/banner-later.js` and `tools/` are deleted;
- `js/hero.js` has no `cssIn()` wrapper; `css/hero.css` has no extra `:root` vars;
- `js/site.js` and `js/main.js` are back to the committed versions (no `bind: 'event'` and no `jjj:later` hook needed).

Versions were bumped so no cached split version is served: `hero.css` v25, `hero.js` v10, `site.js` v7, `main.js` v8. Everything from before the split stays: the safari-pin fix, shutters, predecode, first-load tracker/build timing, and `jjj:hero-ready` at +400ms.

Checked: banquet 11/11, rooms 12/13, fancybox, booking bar and the About tour are all OK; the loader lifts at 2.6s, `.is-in` at 2.8s.

## PageSpeed back up (2026-12-09)

The user: PSI desktop 85 (was 90+). TBT 210ms; render-blocking CSS included redesign.css; Facebook scripts in the cache audit; "improve image delivery 326 KiB". The PSI API was over its daily quota, so this is reasoned from that report plus local traces.

- **Cause:** my recent timing changes moved work into the window Lighthouse measures (it never interacts):
  - the section build, and the GTM/Pixel trackers, ran at `jjj:hero-ready` (~3s);
  - `predecode()` force-loaded the About images at build time.
- **Fixes:**
  - **home.js v75:** the build wakes on the first interaction (scroll, wheel, touchstart, pointerdown, keydown, mousemove), or at 7s — as originally. An interaction before `jjj:hero-ready` waits for it, so the intro stays smooth. The safari fix (no refresh postponement) is kept; the fast-scroll pin test still passes at 1440 and 1366.
  - **header.php trackers:** interaction (no mousemove) or 7.5s; the `hero-ready` trigger is removed.
  - **About `predecode()`:** runs only when About is within 150% of a screen (IntersectionObserver).
  - **`redesign.css`:** not loaded on index.php (unused by the new banner); `hero.css` v26 carries the `--jj-serif` / `--jj-sans` vars and `scroll-behavior: auto`.
- **Local check, no interaction:** no long tasks between ~0.1s and 7.3s; no tour images or trackers before ~7s (only the logo, the small About prints and CSS images).

## 2026-12-10: walking tiger, inner pages, banner jerk fixed

- **Far tiger walks:** `images/hero/tiger-walk.svg` is generated from `tiger-rig.svg` by `mktigerwalk.js` (scratchpad). It contains its own SMIL walk cycle (1.6s stride). In `css/hero.css` the `jbTigerWalk` animation (110s) strolls it about 9vw and back. Reduced motion uses `<picture>` to show the still `tiger.svg`.
- **Banner jerk / boat restarting (fixed):** the GSAP pin re-parented `#jjj-hero` on every `ScrollTrigger.refresh()`. home.js refreshes ~4 times while building sections, and each one restarted every CSS animation in the banner (the boat vanished and reappeared at its start).
  - Now `index.php` wraps the hero in `div.pin-spacer.jb-pin`. On ≥992px it is `height: banner + 85vh` and the hero is `position: sticky; top: 0` (css/hero.css). hero.js scrubs over `.jb-pin` (`bottom bottom`) with **no pin**. home.js `riseOverHero` still sees `.pin-spacer`.
  - Sticky needed `body { overflow-x: clip; overflow-y: visible }` (css/header.css): style.css had `body { overflow: hidden }`, which made the body its own scroll box.
  - The fish leap and its rings are now Web Animations (compositor), so they don't freeze while the sections are built.
- **Inner pages:** `css/inner.css` + `js/inner.js`, loaded on every page except index.php.
  - Shorter banner (320–420px desktop, 270 tablet, 220 phone) with a golden-hour grade, a Cormorant title, a "Jhore Jole Jongole" label, a Home • page breadcrumb, a slow photo drift and a soft cream wave at the bottom.
  - Owl banners that never started (edutourism, privacy, terms, misti-madhu, food-beverage) now show their first slide.
  - Scroll reveals via IntersectionObserver. Small pieces come first (gallery tiles, amenities, policy paragraphs), then the blocks around them. Headings get a gold line that grows. Reduced motion shows everything at once.
