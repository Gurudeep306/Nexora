# P00 — Evidence: measure before building

**Status:** in progress (see "Results so far" below). **Size:** M (estimate for one focused session: S about 1 week, M about 2–3 weeks, L about 4–6 weeks; past 1.5× the estimate, stop and ask the owner: cut, split or continue, `PREMORTEM.md` F1). **Branch:** `claude/eng-p00-evidence-<timestamp>`.
**Pull request title:** `Engineering P00: Evidence: measure before building`.

## Goal

Answer every open risk with real numbers before any course code exists: run spikes S1–S10 (`RISKS.md`) and confirm every licence. Spikes are throwaway code on a spike branch; nothing from them is merged except the results written into the plan.

## Before you start

- **Depends on:** nothing; it can start at once.
- **Can run at the same time as:** P01.
- **Read first:** `README.md`, `phases/README.md`, and:
  - `RISKS.md` (every risk marked open, and the spike table)
  - `TECH.md` §4, §4b, §6

## Contracts

- **Provides:**
  - None.
- **Uses:**
  - None.

Where a provider is not built yet, build against a fake that follows `CONTRACTS.md`.

## Files

- `RISKS.md`: each spike's result, date, numbers, screenshots linked; risks R4, R17 moved to settled or their fallback chosen
- `TECH.md`: §6 answered; §4 and §4b licences confirmed at the pinned versions; any rejected choice replaced

## Steps

1. S1: QuickJS (plain build) with a batched step-recording prototype; time 10,000 steps on Chrome's mid-range phone profile (CPU 4× slower).
2. S2: CodeMirror 6 on a real Android phone, in Safari on iPhone, and in both desktop app web views (WebKit, WebView2): typing, selection, the on-screen keyboard, screen reader.
3. S3: PGlite in Node and in the browser: download size, start time on the phone profile.
4. S4: one HTTP/3 request from Chromium (Playwright) with `SSLKEYLOGFILE`, captured with `tshark` in GitHub Actions; check every packet decrypts.
5. S5: a Motion (SVG) scene and a canvas flow layer with 50, 200, 500 and 2,000 moving items on the phone profile; record frame times.
6. S6: refresh after POST in current Chrome, Firefox and Safari, top level and in a frame; screenshots and exact wording.
7. S7: lay out the six Module 11 designs and a 40-file Project map with dagre and with ELK; screenshots side by side.
8. S8: web-tree-sitter with the JavaScript, TypeScript and Python grammars on a 200-file project: download size, parse time.
9. S9: a stub lesson page with the S1 and S3 engines on the phone profile with throttled 4G: download size, time to interactive, memory; propose the budgets for `UX.md` §7.
10. S10: read the licence files of web-platform-tests, sqllogictest, test262 and the HTTP cache tests, and of every library in `TECH.md` §4, at the versions to pin.

## Tests and checks

- Each spike states its method so it can be repeated, and its pass or fail against the target in the spike table.
- Always: `npm test`, `cd client && npx tsc -b`, `cd client && npx vite build`, `npm run engineering:check` (from P02 on), `node scripts/engineering/check-plan.mjs`, and the site crawl when pages changed.

## Done when

- Every spike row in `RISKS.md` has a result and a date.
- No open item in `TECH.md` §6 remains.
- Every choice that failed is replaced in `TECH.md` (and `ENGINES.md` if it changes an engine) before P02 starts.
- `node scripts/engineering/check-plan.mjs` passes.

## Out of scope

- Any production code.

## Hand-off

- Update the status table in `phases/README.md`.
- Set this phase to done in the status table in `phases/README.md`, with the pull request link.
- Write any new risk or finding into `RISKS.md`; change the plan files first if the plan must change.

## Results so far (2026-12-09)

Measured in a cloud container with Chromium 153 (Playwright), Node 22, CPU
slowed with DevTools' throttling (4× for "phone", 2× for "laptop") and the
DevTools network presets. These are throttled desktop numbers, not a real
phone: P06 re-measures with the real player on a real mid-range Android
phone. The results and decisions are in `RISKS.md` (spike table, R5, R6,
R17, R41, R42), `TECH.md` §4, §4b and §6, and `UX.md` §7.

### How each spike was run (so it can be repeated)

- **S1:** a 37-line program (insertion sort of 60 numbers, then binary
  searches) rewritten by an acorn → astring pass that adds a recording call
  before every statement and after every assignment; events kept in an array
  inside QuickJS (plain build 0.32.0) and taken out in one batch. Median of 5
  runs, plus one fresh page for the cold time.
- **S3:** `new PGlite()`, then a 10,000-row table and an `EXPLAIN ANALYZE`;
  Node 3 runs, Chromium 2 runs at 1× and 4× CPU.
- **S5:** N items (a rounded box with "GET") moved every frame for 3 s, as
  SVG `transform`s and as canvas drawing; plus plain canvas dots.
- **S7:** the six Module 11 designs as component graphs (12–16 boxes each)
  and the 40 most connected files of this repository's `src/` folder, laid
  out with dagre (left to right) and ELK (layered, orthogonal); edge
  crossings counted on the drawn lines; screenshots compared side by side.
- **S8:** 200 files of this repository (100 JavaScript, 50 TypeScript, 30
  TSX, 20 Python; 2.4 MB) parsed with web-tree-sitter 0.27.2 and every node
  walked, counting imports.
- **S9:** a stub page that runs jsrun once to become ready, then loads PGlite
  on a tap; served compressed; slow and fast 4G presets with 4× CPU.
- **S10:** licence files read at the source; test262 (commit `d138987`),
  sqllogictest (`c93ac41`), the HTTP cache tests (`9cb2113`) and
  web-platform-tests (`9886f6a`) fetched; test262's subset run with and
  without recording, sqllogictest's `select1.test` run on PGlite with
  sqllogictest's own result format and hashing.

### Still to do in this phase

- **S4 (no owner step):** a GitHub Actions job that installs `tshark`,
  makes one HTTP/3 request with Chromium and `SSLKEYLOGFILE`, and checks
  every packet decrypts. The cloud container used so far cannot send UDP to
  the internet, so it needs the CI runner.
- **S2, S6 and S11 need the owner's devices or the server** (below). The
  owner has no device available right now, so they wait; nothing else in
  P02 depends on them except where `TECH.md` §6 says.

## Steps for the owner (when you have your devices)

### S2: the code editor on your phone and in the desktop apps (10 minutes)

1. A later session will put a test page at
   `https://nexoraguru.in/dev/editor-check` (it will tell you when).
2. Open it on your **Android phone** in Chrome, then on an **iPhone** in
   Safari if you can borrow one.
3. On each: tap in the editor, type `let x = 5`, select a word by
   long-pressing, delete it, and paste it back. Rotate the phone once.
4. Open the same address inside the **NexoraGuru app on your Mac**, and on a
   **Windows** computer if you have one, and do the same with the keyboard.
5. Take one screenshot on each, and say in the session: what worked, and
   anything odd (keyboard covering the editor, selection handles missing).

### S6: the "resubmit form?" warning in each browser (10 minutes, a computer)

1. A later session will put a test form at `https://nexoraguru.in/dev/resubmit`.
2. In **Chrome**, **Firefox** and **Safari** (Mac): press **Send**, then
   press the browser's **Reload** button.
3. Take a screenshot of the warning each browser shows (or note that none
   appeared). Then do the same in the framed version of the page (the link
   on the same page).
4. Send the screenshots in the session. The pilot lesson's wording is checked
   against them.

### S11: the live network checks on the server (about 30 minutes, a computer)

A session prepares every command and checks each one with you; you only
copy, paste and send back what the server prints.

1. **Outgoing DNS:** open the Azure portal → Virtual machines → `nexora-api`
   → **Connect** → **SSH using Azure CLI** (Cloud Shell). Paste the one
   command the session gives you (it asks a root DNS server for
   `nexoraguru.in`) and send back the output.
2. **Cloudflare token (once):** Cloudflare dashboard → **My Profile** → **API
   Tokens** → **Create Token** → template **Edit zone DNS** → Zone resources:
   **Include → Specific zone → nexoraguru.in** → **Continue** → **Create
   Token**. Don't paste the token in the chat: the session gives you one
   command that stores it sealed on the server.
3. **Caddy with the layer-4 add-on:** the session gives you the exact
   commands to build it and a rollback command; run them in the same Cloud
   Shell when you have 15 quiet minutes (the site restarts once, for a few
   seconds).
4. **From your phone on mobile data, and once on your college Wi-Fi:** open
   the test address the session gives you and send a screenshot.
