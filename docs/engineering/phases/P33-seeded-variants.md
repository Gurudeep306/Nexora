# P33 — Seeded variants and the daily incident

**Status:** done. **Branch:** `claude/eng-p33-seeded-variants-<timestamp>`.
**Pull request title:** `Engineering P33: Seeded variants and the daily incident`.

## Goal

Make every check, incident, drill and challenge produce a fresh, automatically verified variant per learner, and add the daily incident (`VALUE.md` V2).

## Before you start

- **Depends on:** P08 (The lesson player, progress API and the course on the site), P12 (The pilot lesson (owner approval required)). Check their status in `phases/README.md`; do not start until each is done.
- **Can run at the same time as:** P13, P27, P34, P35.
- **Read first:** `README.md`, `phases/README.md`, and:
  - `VALUE.md` V2
  - `LESSON-SPEC.md` §2, §3
  - `CONTRACTS.md` C2, C6

## Contracts

- **Provides:**
  - Parameterised content format (`params` in `lesson.json`), the variant generator, the solvability checker, the daily incident page and streak
- **Uses:**
  - C2
  - C6
  - C7

Where a provider is not built yet, build against a fake that follows `CONTRACTS.md`.

## Files

- `client/src/engineering/variants/`, `scripts/engineering/variants-check.mjs`
- `client/src/pages/engineering/Daily.tsx`

## Steps

1. Extend the lesson schema with parameters and their ranges; message ids take values.
2. Generate a variant from (lesson, learner, seed); run the engine to compute its correct answer; reject variants that are unsolvable or ambiguous.
3. Convert the pilot's check to parameters as the reference example.
4. The daily incident: one seeded short case per day, streak, joins the site's XP.

## Tests and checks

- For every parameterised item, 1,000 seeds produce correct, solvable variants; the same seed always gives the same variant.
- Always: `npm test`, `cd client && npx tsc -b`, `cd client && npx vite build`, `npm run engineering:check` (from P02 on), `node scripts/engineering/check-plan.mjs`, and the site crawl when pages changed.

## Done when

- All tests pass; the pilot's check runs in variant form.

## Where it stands (2026-12-17)

Contract first (Gurudeep306/Nexora#478: C6 seeded variants and the daily
incident's files, C7 the variant and daily routes and `eng_daily`).

Seeded variants (steps 1–3), built:

- The generator, `client/src/engineering/variants/variants.ts`: values drawn
  from a seed with the engines' own generator, in name order; `{name}` in
  the text filled in the learner's number format; a question answered
  `"variant"` worked out by the lesson's `variants.ts` with the engines; a
  variant refused when a question has no right option or several, or two
  options read the same, and the next seed tried (`#1` … `#19`).
- Lesson 02-01's check keeps its six questions and gains c7, seeded (the
  item and the number of refreshes), whose answer the Sandbox counts by
  running the lesson's first server.
- The server draws the variant per learner and try (`GET …/variant`; the seed
  holds a hash of the account, never the account), grades each try by its
  own variant, and grades a device's own seed the same way on join. The page
  shows the variant's values and a new variant after each try; on a device
  it draws the variant itself.
- The checker's rule 16 (100 seeds per lesson) and
  `tests/engineering-variants.test.js` (1,000 seeds, the same seed twice,
  refusals, the server and the device store).

The daily incident (step 4), built:

- `/engineering/daily` (`client/src/pages/engineering/Daily.tsx`): today's
  case, the same for everyone; the day is the date in India
  (`variants/daily.ts`: `indiaDay`, `dailyCaseOf`, `dailySeed`). Anyone may
  read it (the address and `GET /api/engineering/daily` pass private mode);
  answering needs an account, once a day, today's case only. After answering:
  why each answer is right or wrong, what to remember, the streak, and a link
  to the lesson. It is on the hub ("Today's incident") and in Explore.
- Four cases in `content/engineering/daily/`, each run on lesson 02-01's shop
  (`daily/shop.ts`): a retry with the same idempotency key, retries without
  one, refreshing after Post/Redirect/Get, and a payment with no key. Every
  answer is what the server does in the Sandbox.
- `eng_daily`, with triggers that add 10 XP to the site's `user_stats` for a
  right answer and take it back when the learner deletes their data; the
  streak counts days answered, like the daily GATE question.
- The checker's rule 16 covers the cases (files, blocks, 100 days each), and
  `scripts/engineering/variants-check.mjs --seeds <n>` runs the same checks
  as deep as asked (1,000 seeds by default);
  `tests/engineering-daily.test.js` (the India day, the case per day, 1,000
  days per case, the routes, XP and the streak).

## Out of scope

- None.

## Hand-off

- Add the variants rule to `LESSON-SPEC.md` §6 checker list.
- Set this phase to done in the status table in `phases/README.md`, with the pull request link.
- Write any new risk or finding into `RISKS.md`; change the plan files first if the plan must change.
