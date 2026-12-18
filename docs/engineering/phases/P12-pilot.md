# P12 — The pilot lesson (owner approval required)

**Status:** done (00-01 waits for lane B's ask 4, `HANDOFF.md` §4 and `RISKS.md` R52): lessons 02-01, 02-02, 02-03 and 00-00 are published. See "Where it stands" below. **Size:** L (estimate for one focused session: S about 1 week, M about 2–3 weeks, L about 4–6 weeks; past 1.5× the estimate, stop and ask the owner: cut, split or continue, `PREMORTEM.md` F1). **Branch:** `claude/eng-p12-pilot-<timestamp>`.
**Pull request title:** `Engineering P12: The pilot lesson (owner approval required)`.

## Goal

Build lesson 02-01 to the full standard and have the owner approve the bar for every later lesson; then, to complete Release 1 (`RELEASES.md`), build lessons 00-00, 00-01, 02-02 and 02-03 to that bar.

## Before you start

- **Depends on:** P46 (the university bar: the pilot is the first lesson with its "Go deeper" layer), spike S6 done (the pilot's wording matches each browser), P03 (jsrun: JavaScript with every step recorded), P04 (Sandbox: the server framework, in the browser and in Node), P05 (Nexora Browser and the lab server base), P06 (The views kit: stage, step bar, Code pane, Wire, Server, Browser window), P07 (The Why chain, time travel, two worlds and knobs), P08 (The lesson player, progress API and the course on the site), P09 ("Ask about this" and voice), P10 (The quality rig and the lesson studio), P29 (Live probes: your own connection). Check their status in `phases/README.md`; do not start until each is done.
- **Can run at the same time as:** P11, P16, P19, P22, P30.
- **Read first:** `README.md`, `phases/README.md`, and:
  - `lessons/02-http/01-refresh-warning.md` (all)
  - `LESSON-SPEC.md` (all)
  - `PEDAGOGY.md`, `VISUALS.md`

## Contracts

- **Provides:**
  - The shop app (used by later lessons)
  - Lesson 02-01, published
- **Uses:**
  - every engine and view it needs

Where a provider is not built yet, build against a fake that follows `CONTRACTS.md`.

## Files

- `content/engineering/apps/shop/` (server files, `pages.js`, `catalog.js`, tests)
- `content/engineering/02-http/01-refresh-warning/`
- the lab copy of the shop for the real-browser step

## Steps

1. Build the shop: cart, orders, pay, the PRG and idempotency-key versions, the network-drop knob.
2. Build the lesson from the pilot document; resolve its review notes (S6 wording, RFC sections, draft status, the real AI check generated with a free model).
3. Pass every gate in `LESSON-SPEC.md` §8.
4. The owner tries it on the website, on a phone and in the desktop app.
5. After approval: write the outlines of 00-00, 00-01, 02-02 and 02-03 into `docs/engineering/modules/00.md` and `02.md` (the module procedure, for these lessons only), then build them through every gate.

## Tests and checks

- All of `LESSON-SPEC.md` §8, for each of the four lessons.
- Always: `npm test`, `cd client && npx tsc -b`, `cd client && npx vite build`, `npm run engineering:check` (from P02 on), `node scripts/engineering/check-plan.mjs`, and the site crawl when pages changed.

## Done when

- The owner approves the bar, or their changes are written into `LESSON-SPEC.md` and applied before anything else.
- Lessons 00-00, 00-01, 02-01, 02-02 and 02-03 are published (Release 1).

## Out of scope

- Other lessons.

## Where it stands (2026-12-16)

- **Built:** the shop (`content/engineering/apps/shop/`, three server
  versions), lesson 02-01 to the pilot document (`draft: true`), Module 2's
  lab (part one: freshness, RFC 9111 §4.2) and placement check, the lab's
  copy of the shop at `/lab/checkout/` for the real-browser step, and what
  the lesson needed from the engines and the player (Browser 1.2.0's lost
  answer, a scene's `entry`, glossary terms, the draft mark).
- **Review notes resolved:** the opening describes the dialog instead of
  quoting Chrome; `browsers-differ` says what S6 and the differential suite
  measured (Firefox's real wording is quoted in the real-browser step); the
  RFC sections were checked; the crawler claim is a general warning, with no
  incident claimed.
- **The AI check** shows a real answer from a free model (GPT-6 Luna through
  Pollinations, 11 December 2026), unchanged. Asked for "production-ready"
  code, the model added an idempotency key by itself, so the lesson uses the
  quick prompt a beginner types and says so (`FEATURES.md`, Part C, 1). The
  shop's `payments.js` and the scene's JSON order were shaped to run that
  code as it is.
- **The owner approved the bar** on 2026-12-11 after trying the lesson on
  the site, and `draft` was removed: the lesson is public.
- **Second reviews** (`LESSON-SPEC.md` §8, `HANDOFF.md` §1.5): run on
  2026-12-16 for 00-00, 02-02 and 02-03 with a free model of another family
  (Qwen on Groq's free tier), each finding checked against the RFCs before
  it was applied (`OWNER-REVIEW.md`, Notes). 02-01, approved by the owner
  on the site, had the author's review only.
- **Step 5:** the outlines of 00-00, 00-01, 02-02 and 02-03 are in
  `docs/engineering/modules/00.md` and `02.md`; the owner approved them on
  2026-12-11. Lesson 00-00 is built, with Module 0's lab (`hops`) and
  placement check, and stays a draft until the owner approves it. The
  message view is built, and 02-02 is published (2026-12-16, under
  `HANDOFF.md` §1.2, after its own correctness and completeness review;
  Browser 1.3.0 adds the `raw` action and the HTTP/1.1 reader `core/h1.ts`,
  and the player's "send your own" editor; "As built" in `modules/02.md`).
  02-03 is published too (2026-12-16; the shop's address book,
  `server-addresses.js`; "As built" in `modules/02.md`), and so is 00-00
  (2026-12-16, after its review). 00-01 waits for lane B's ask 4: P29
  records a visit, but no view or lesson scene draws it yet (`RISKS.md`
  R52). The phase is marked done with that wait, as `HANDOFF.md` §1.3 does
  for owner steps; lane A comes back to 00-01 when the ask is done. Before: 00-01's live DNS and TLS steps
  need P29 (and spike S11), and until then it uses the Model replay.
- **P29:** lesson 02-01 does not need the live probes (its real-browser step
  uses the lab server from P05). Lesson 00-01, in step 5, does.

## Hand-off

- Record any change to the bar in `LESSON-SPEC.md`.
- Set this phase to done in the status table in `phases/README.md`, with the pull request link.
- Write any new risk or finding into `RISKS.md`; change the plan files first if the plan must change.
