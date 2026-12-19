# 07 — Build order: how to ship the redesign safely, one pull request at a time

The redesign touches every page, so the order matters. This file says what to build first and how
each pull request is checked. The redesign must never leave the live site half-old, half-new.

---

## 1. The switch: build behind a flag, flip once

1. **Add a site switch named "Nexora Ink".**
   - It lives in `site_settings`, key `ui_ink`, with three values:
     - `off`: everyone sees today's look (the default).
     - `staff`: staff and the owner see the new look; members see today's.
     - `on`: everyone sees the new look.
   - Admin → Site gets a three-way control.
   - The client reads the switch from `/api/site` (or the existing site config call) and sets
     `<html data-ui="ink">`.
   - A signed-in staff member can also force it for one tab with `?ink=1` / `?ink=0`, stored in
     sessionStorage.
2. **Write every new token and style under `[data-ui="ink"]`.** Today's look stays untouched until the
   flip.
3. **Each new page component replaces the old one behind the same switch:**
   `const Page = useInk() ? HubInk : HubOld`.
   - Keep the old one until the flip pull request.
   - Never duplicate data logic; share hooks and API calls.
4. **The flip pull request (phase 13)** sets the default to `on`, deletes the old components, the
   old CSS, the effects, the materials, the Dock and the unused packages, and updates AGENTS.md.
   This needs the owner's yes.

Why: the owner and staff can use and judge the new site on the real server, with real data, for
weeks, while members never see a broken mix.

---

## 2. Phases (one pull request each, at least; bigger phases split into several)

| Phase | What | Plan file | Depends on |
|---|---|---|---|
| 0 | Owner approvals recorded; AGENTS.md "Design and UI conventions" gains a "Nexora Ink (in progress)" section pointing to `docs/redesign/` | README §4 | — |
| 1 | The switch (§1), tokens for both modes, fonts, `<Icon>` wrapper, banned-list lint, contrast test rewrite, screenshot rig | 01 | 0 |
| 2 | Kit: every `components/sc` part regenerated in one style on Base UI, with the code theme and a `/kit` gallery page for staff (every component, every state, both modes) | 01 | 1 |
| 3 | Shell: sidebar, top bar, phone tab bar, ⌘K, shortcut sheet, page header and the seven templates, empty/loading/error, toasts, Inbox panel, call pill; Dock and floating AI button hidden under ink | 02 | 2 |
| 4 | Brand and sign-in: the mark with the vermilion stop, loader, sign-in and every auth state, reset, private mode, app hand-off; passkeys and the password rule are server work, with tests | 06 | 3 |
| 5 | Landing: new stills retaken in the new look | 06 | 4 |
| 6 | Home, Welcome, Explore | 03 | 3 |
| 7 | Nexora Motion figure grammar (all structure kinds), then the lesson reader, subject pages, Courses index and map, skills, languages, AI courses, engineering pages | 03 | 3 |
| 8 | Problems, sets, Solve (all panes, editor theme, CodeMirror on phones), submissions, contests, workshop | 04 | 3 |
| 9 | GATE: shared frame, every page, exam console (Calm and Classic), result page, review, report, planner, notebook, leaderboard | 04 | 3, 7 |
| 10 | Profile, Milestones, Analytics, share card, gamification changes | 04 | 8 |
| 11 | Community, Messages, Notifications page, Saved, quick chat | 05 | 3 |
| 12a | Live: lobby, pre-join, stage, control bar, panel, lecture, calls | 05 | 3 |
| 12b | Tablet board, handwriting pad, video recorder and player | 05 | 12a |
| 12c | Guru panel, in-problem hint strip, voice pill, AI lab | 05 | 3, 8 |
| 12d | Settings pages, Appearance reduced, saved-look migration | 06 | 3 |
| 12e | Admin console: own frame and every section | 06 | 3 |
| 12f | System pages (404/500/503), emails (React Email), OG images, favicons, PWA manifest, desktop window, print styles | 06 | 4 |
| 13 | **The flip** (owner's yes 2026-12-18; 13a, the default `on` and a one-time switch to `on`, shipped first, with Off kept as the way back): default `on`, delete the old look (components, CSS, effects, materials, Dock, tones, fonts, icon packs, `lenis`), final crawl, AGENTS.md rewritten for Nexora Ink | all | owner's yes |

Phases 6–12 can run in any order after 3. Work through them top to bottom unless the owner asks otherwise.

---

## 3. Every pull request, the same checklist

Before opening:

1. `npm test` passes.
2. `cd client && npx tsc -b && npx oxlint src && npx vite build` passes.
3. The banned-list check passes (`node scripts/redesign/banned.mjs`, built in phase 1).
4. The contrast test passes (`tests/theme-contrast.test.js`).
5. **Screenshots** of every changed page in dark, light and at 360px, with the switch on.
   - Use `scripts/redesign/all.cjs` and its siblings (start a local server as in `scripts/voice/sweep/sweep.cjs`; the owner account `vowner`/`secret123` exists only in that scratch database).
   - Put the pictures in the pull request description: upload them as artifacts, or link a published Artifact page.
6. The site crawl (`node scripts/site/crawl.cjs`) on the changed pages:
   - 0 axe violations;
   - no page errors;
   - no failed API calls;
   - no sideways scroll at 360px.
7. Keyboard pass: every new control can be reached and used with the keyboard, and focus is visible.
8. Reduced-motion pass: nothing moves except fades of 120ms or less.
9. The page's "Done when" checklist in its plan file is ticked in the pull request description.

Then:

- Pull request title: `Nexora Ink <phase>: <what>`.
- Body: what changed, the screenshots, which plan sections are done, and which published code each part came from (AGENTS.md "research first" rule), with licences.
- Merge after CI is green (`docs/engineering/HANDOFF.md` §1 rules apply to Lane C). Then check the live site with the switch on `staff`.
- Record anything that needs the owner in `docs/redesign/OWNER-REVIEW.md` (create it in phase 0 with the same columns as the engineering one).

---

## 4. Rules while building

- **Research first, real code (AGENTS.md).** Each part starts from the published source the plan
  names (shadcn/ui, Base UI, LiveKit Components, Video.js skin, prompt-kit, Tremor patterns, and so
  on). Pin the version and check the licence.
- **Never invent numbers or copy on the site.** Use the true numbers in AGENTS.md, and check them
  before writing.
- **Keep every feature.** The redesign changes how things look and how they are reached. It never
  silently removes a feature. If the plan merges or moves something (for example Analytics into
  Report), add a redirect, keep the old address working, and say so in the pull request.
- **Performance budget per page:**
  - INP ≤ 200ms;
  - LCP ≤ 2.0s on the phone profile;
  - CLS ≤ 0.05;
  - no new chunk over 150 kB gzip on first load.
  Measure with `scripts/redesign/budget.mjs` (1h): `npm run ink:budget` checks the first-load chunks
  against `scripts/redesign/budget-baseline.json` (CI, client job); `npm run ink:vitals` measures LCP,
  CLS and INP on the phone profile with the switch off and on (`--detail` names what each points at).
  The numbers and what they mean: `perf-budget.md`.
- **Both modes and phone width on every change.**
- **Don't fight the rest of the team.** The engineering lanes A and B (`docs/engineering/HANDOFF.md`)
  keep building lessons and features. Shared components change under the switch, so their pages pick
  up the new look automatically. Tell them in the Asks table when a shared component's API changes.
