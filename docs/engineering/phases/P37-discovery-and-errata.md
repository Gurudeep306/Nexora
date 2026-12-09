# P37 — Discovery and mistakes: share pages, embeds, public concept pages, "Report a mistake"

**Status:** not started. **Branch:** `claude/eng-p37-discovery-and-errata-<timestamp>`.
**Pull request title:** `Engineering P37: Discovery and mistakes: share pages, embeds, public concept pages, "Report a mistake"`.

## Goal

Help people find and share the course, and make every mistake reportable and fixed in public (`PRESENTATION.md` §7, §8).

## Before you start

- **Depends on:** P08 (The lesson player, progress API and the course on the site), P30 (The hub, module pages, interview practice and the course on the site). Check their status in `phases/README.md`; do not start until each is done.
- **Can run at the same time as:** P12, P13, P33.
- **Read first:** `README.md`, `phases/README.md`, and:
  - `PRESENTATION.md` §7, §8
  - `RISKS.md` R32, R33
  - `BLUEPRINT.md` §6 (decisions 7 and 9)
  - `AGENTS.md`: Messages, alerts and invites (ShareSheet)

## Contracts

- **Provides:**
  - Share links that open live (connection report, daily incident, replays)
  - `/embed/<view>` live embeds
  - Public concept and interview-question pages (if allowed)
  - "Report a mistake" on every block, the staff queue, per-lesson changelogs, reviewer credits
- **Uses:**
  - C5
  - C6
  - C7

Where a provider is not built yet, build against a fake that follows `CONTRACTS.md`.

## Files

- `client/src/pages/engineering/share/`, `embed/`, `concepts/`
- `src/routes/engineering.js` (reports, changelog)
- `content/engineering/changelog/`

## Steps

1. Share links built from saved data, opened live, revocable; ShareSheet integration.
2. Embeds: read-only scenarios, no learner data or tracking, rate-limited, cached, labelled, linked back.
2b. The gallery of everything (`/engineering/gallery`, `VISUALS.md` §7.6): every lesson's showcase on one page, grouped by module and by kind of picture, runnable in place, searchable, linkable and embeddable; a test fails if a published lesson's showcase is missing from it.
3. Public concept pages with a live mini-view, if the owner allowed them, pre-built as plain HTML at build time for search engines; added to the site crawl and sitemap.
4. Shared projects: the author banner, the no-outside-requests policy, and reporting (`RISKS.md` R33).
5. Report a mistake: block id, version, note; staff queue; credit on fix; changelog per lesson.

## Tests and checks

- Share pages show only chosen data and stop working when revoked; embeds carry no cookies or learner data; private-mode exemptions cover only the listed paths; reports reach the queue.
- Always: `npm test`, `cd client && npx tsc -b`, `cd client && npx vite build`, `npm run engineering:check` (from P02 on), `node scripts/engineering/check-plan.mjs`, and the site crawl when pages changed.

## Done when

- All tests pass; the owner approves the public pages.

## Out of scope

- None.

## Hand-off

- Set this phase to done in the status table in `phases/README.md`, with the pull request link.
- Write any new risk or finding into `RISKS.md`; change the plan files first if the plan must change.
