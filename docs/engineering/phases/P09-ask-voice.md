# P09 — "Ask about this" and voice

**Status:** done. **Size:** M (estimate for one focused session: S about 1 week, M about 2–3 weeks, L about 4–6 weeks; past 1.5× the estimate, stop and ask the owner: cut, split or continue, `PREMORTEM.md` F1). **Branch:** `claude/eng-p09-ask-voice-<timestamp>`.
**Pull request title:** `Engineering P09: "Ask about this" and voice`.

## Goal

Let learners ask about what is on screen, by typing or by voice, answered from the engine record first and by Guru second, safely.

## Before you start

- **Depends on:** P08 (The lesson player, progress API and the course on the site). Check their status in `phases/README.md`; do not start until each is done.
- **Can run at the same time as:** P10, P11.
- **Read first:** `README.md`, `phases/README.md`, and:
  - `CONTRACTS.md` C8
  - `FEATURES.md` Part D
  - `RISKS.md` R9, R10
  - `AGENTS.md`: Voice and the Action Graph, Guru

## Contracts

- **Provides:**
  - `POST /api/engineering/ask`
  - Voice actions for every stage control (`useVoiceAction`)
- **Uses:**
  - C7
  - C8
  - Guru
  - the Leak Guard

Where a provider is not built yet, build against a fake that follows `CONTRACTS.md`.

## Files

- `client/src/engineering/ask/`, `client/src/engineering/lesson/voice.ts`
- `client/src/pages/engineering/player/StageAsk.tsx`, `client/src/pages/engineering/player/stageVoice.ts`
- `client/src/voice/ask/active.ts` (a spoken question reaches the stage on screen)
- `src/engineering/ask.js`, `src/routes/engineering.js` (ask)
- `tests/engineering-ask.test.js`, `tests/engineering-voice.test.js`

## Steps

1. Snapshot builder (C8); code fenced as data.
2. Answers from the record first (Why chain, event data), then Guru with free providers and the Leak Guard.
3. Fair daily share per learner.
4. Voice actions and spoken questions.

## Tests and checks

- Answers mention the snapshot; never a check answer; a planted instruction in learner code changes nothing; free providers only; the share is enforced; voice command tests.
- Always: `npm test`, `cd client && npx tsc -b`, `cd client && npx vite build`, `npm run engineering:check` (from P02 on), `node scripts/engineering/check-plan.mjs`, and the site crawl when pages changed.

## Done when

- All tests pass.

## Out of scope

- None.

## Hand-off

- Set this phase to done in the status table in `phases/README.md`, with the pull request link.
- Write any new risk or finding into `RISKS.md`; change the plan files first if the plan must change.
