# Nexora Ink: the performance budget, measured (phase 1h)

The budget (`07-build-order.md` §4): **INP ≤ 200 ms, LCP ≤ 2.0 s on the phone profile, CLS ≤ 0.05, no
new chunk over 150 kB gzip on first load.** The check is `scripts/redesign/budget.mjs`:

| Command | What it does |
|---|---|
| `npm run ink:budget` | First-load chunks (the entry script, its modulepreloads and stylesheets in `client/dist/index.html`), gzip level 6, against `scripts/redesign/budget-baseline.json`. Fails on a new first-load chunk over 150 kB or a known one growing more than 15 kB. Runs in CI (client job) after the build. A pull request that means to grow the first load says why and runs `node scripts/redesign/budget.mjs chunks --update`. |
| `npm run ink:vitals` | Starts its own server (fresh database, its own owner account), sets the `ui_ink` switch off, then on, and opens each key page 3 times with a cold cache on the phone profile. LCP, CLS and INP come from Google's `web-vitals` 6.2.3 (attribution build, Apache-2.0, already in `client/node_modules`). `--detail` says what each number points at and lists the fonts; `--json` keeps every number; `--strict` exits 1 when a page is over. Not in CI: today's site is over the LCP budget on every page (below), so it would always fail. |

**Phone profile**: 360×780 at 2×, touch, Android user agent, CPU 4× slower, Lighthouse's mobile network
(150 ms round trip, 1.6 Mbit/s down, 750 kbit/s up) applied through DevTools, cold cache, dark mode.
INP is the slowest of three real inputs: a tap on the heading, Tab, and opening and closing the ⌘K
palette (signed in). Headless Chromium on Linux, a local server: absolute numbers are a lab estimate,
the comparison between columns is what counts. Medians of 3 runs, 2026-12-17.

## First load (gzip)

| | before phase 1 | phase 1 (this branch) |
|---|---|---|
| `main.js` | 303.3 kB | 306.6 kB |
| `main.css` | 96.4 kB | 100.7 kB |
| first load | 400.4 kB | 408.0 kB |

No new first-load chunk. Phase 1 adds about 8 kB (the Ink tokens, base CSS, bridge and icons).

**Baseline moved, 2026-12-18.** By then the Ink phases merged since phase 1 (the shell, Community,
Settings, Solve, Contests, Workshop and the audit fixes) had grown `main.js` from 328.5 to 343.5 kB
gzip: exactly the 15 kB allowance (+15,360 bytes on main). Builds then passed or failed by a few
bytes of chunk names. The baseline was set to main's own measure (`main.js` 351,745 bytes,
`main.css` 123,612 bytes) by the DSA lessons pull request, which itself makes `main.js` 10 bytes
smaller; the next 15 kB is measured from here.

## Phase 1's regressions, found and fixed

| What | Measured | Fix |
|---|---|---|
| **Devanagari fonts on English pages.** fontsource's single-subset files (`devanagari-400.css`) carry no `unicode-range`, so under Ink the browser took IBM Plex Sans Devanagari and Tiro Devanagari Hindi as a fallback for any character Inter lacks (an arrow, a tick) and downloaded them. | `/hub` 422 kB of fonts (6 files), the OS lesson 674 kB (9 files) | The five faces are declared in `client/src/styles/ink-devanagari.css` with the Devanagari range (the one fontsource's own `400.css` uses). Now `/hub` 275 kB, the lesson 434 kB, no Devanagari file. `tests/ink-fonts.test.js` guards it. |
| **The Inter preload.** Every page's largest paint waits for the app's first script; the preload took bandwidth from it. | LCP with / without: `/` 3724 / 3304 ms, `/auth` 3560 / 3192 ms, `/hub` 6080 / 5652 ms | Preload removed (`index.html`, `vite.config.ts`; `01` §5.4 updated). |
| **Fallback faces only on Windows and Mac.** They named `local('Arial')`, `Georgia`, `Courier New`; phones and Linux have none, so the swap moved text. Without the preload `/hub` showed CLS 0.144. | `/hub` CLS 0.144 → 0.004 | Each fallback face also names same-width fonts (Helvetica, Liberation Sans, Arimo, Roboto; Gelasio; Liberation Mono, Cousine, Roboto Mono, Noto Sans Mono; checked within 1% by `client/scripts/theme/ink-fallbacks.mjs`), plus serif faces of their own for Times New Roman / Liberation Serif / Tinos and Android's Noto Serif. |

Also fixed (older than phase 1, both looks): a notes lesson's title jumped down twice while it loaded,
once when the chapter trail arrived and once when the Skill link made the top bar wrap. Both now hold
their room (`ChapterTrail.tsx`, `NotesLessonPage.tsx`). The jump is gone; the lesson's CLS left is the
reading face's swap rewrapping lines (below).

## The numbers

LCP in ms · CLS · INP in ms. **Bold** is over the budget.

| Page | before phase 1 | phase 1, switch off | phase 1, switch on |
|---|---|---|---|
| `/` (signed out) | **3276** · 0.001 · 24 | **3344** · 0.001 · 24 | **3320** · 0.000 · 24 |
| `/auth` | **3192** · 0.000 · 32 | **3216** · 0.000 · 32 | **3224** · 0.000 · 32 |
| `/hub` | **5632** · 0.032 · 136 | **5652** · 0.032 · 136 | **5620** · 0.004 · 120 |
| `/courses` | **5648** · 0.004 · 128 | **5704** · 0.004 · 136 | **4424** · 0.004 · 128 |
| `/courses/dsa` | **6300** · **0.334** · **272** | **6344** · **0.334** · **272** | **5792** · **0.289** · **280** |
| `/courses/os` | **6348** · **0.295** · **296** | **6488** · **0.295** · **320** | **5764** · **0.305** · **288** |
| `/courses/os/process-states` | **7156** · **0.084** · 120 | **7352** · **0.070** · 136 | **7580** · 0.042 · 120 |
| `/gate` | **4548** · **0.098** · 128 | **4572** · **0.098** · 120 | **4524** · **0.070** · 120 |
| `/gate/pyqs` | **4224** · 0.005 · 128 | **4292** · 0.005 · 120 | **4232** · 0.007 · 128 |

With the switch off, phase 1 matches the site before it within the noise of a run (about 1 to 3%; the
first load is 8 kB larger). With it on, nothing is worse than off except the lesson's LCP (+230 ms:
Newsreader's roman and italic, 279 kB, share the line with the lesson's scripts), and CLS is lower on
every page.

## Still over the budget (not caused by phase 1)

- **LCP on every page** (3.2 to 7.6 s against 2.0 s). Every page's largest paint is text drawn by
  React, so it waits for `main.js` (307 kB gzip) and then the page's own chunks (`/hub` loads 1.28 MB
  of script). This is a code-splitting job for the shell (phase 3: a smaller first chunk, the frame's
  extras loaded on idle) and the pages as they are rebuilt; a font change cannot fix it.
- **CLS on subject pages** (`/courses/dsa` 0.29, `/courses/os` 0.31, both looks): the contents column
  (`sx-toc`) and the leaderboard rows (`lb-rows`) arrive after the page and push everything down, at
  about 6.4 s. Phase 7 (subjects) should give them their room while they load.
- **CLS on `/gate`** (0.07 under Ink, 0.10 old): the plan card's buttons (`gh-plan-actions`) arrive
  late. Phase 9.
- **INP on subject pages** (about 280 to 320 ms, both looks): the tap lands while the page is still
  shifting and rendering its late parts; it should fall with the CLS fix above.
- **The lesson's CLS 0.042 under Ink** is within the budget but above the 0.02 that `01` §5.3 asks of
  a lesson: Newsreader's swap rewraps lines of long paragraphs. Bold and italic fallback faces were
  tried and did not lower it here (0.042 and 0.054), so they were left out.
