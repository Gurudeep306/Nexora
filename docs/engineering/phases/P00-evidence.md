# P00 — Evidence: measure before building

**Status:** done (merged; S2, S6's dialogs and S11 still wait for the owner's phone and server, and gate P06, P12 and P29). **Size:** M (estimate for one focused session: S about 1 week, M about 2–3 weeks, L about 4–6 weeks; past 1.5× the estimate, stop and ask the owner: cut, split or continue, `PREMORTEM.md` F1). **Branch:** `claude/eng-p00-evidence-<timestamp>`.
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
