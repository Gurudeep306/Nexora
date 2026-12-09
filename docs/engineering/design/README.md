# Nexora Engineering — the design spec (P28)

**Status:** **approved by the owner on 2026-12-09.** The student interviews
and the five-person usability check are planned and still **waiting for the
owner**; their findings may change these designs (`design/STUDENT-INTERVIEWS.md`, `design/USABILITY.md`).

This is the look that P06 (the views kit), P08 (the lesson player) and P30
(the hub and module pages) build to. The prototypes live at the staff-only
page `/engineering-prototype` (`client/src/pages/engineering/prototype/`,
removed after P30). Everything on them is sample data: real titles and
questions from `CURRICULUM.md` and the pilot lesson 02-01, with every
measured number labelled "Sample".

## 1. The screens

Open `/engineering-prototype?screen=<name>` while signed in as staff.

| Screen | What it is for | Its one primary action |
|---|---|---|
| `hub` | `/engineering`: your own request hop by hop, the path of modules (starting at Module 15, "Start from zero", with a check to skip it, `CURRICULUM.md`), Continue, and the ways in to Interview practice, Build and Labs (`PRESENTATION.md` §3) | Follow your request |
| `module` | A module page: purpose, lessons with their state and interview topics, the module check and the detective case (`PRESENTATION.md` §5) | Continue (Start on a new module) |
| `lesson` | Lesson 02-01 with its stage, step bar, prediction box, Why chain and Code pane (`UX.md` §1–3) | Next step |
| `interview` | Interview practice: repeats due today, then drills by topic, each tied to its lesson; the timer is a choice (`UX.md` §5) | Practise |
| `build` | Module 14: one real project, steps 14-01 to 14-09 | Continue building |
| `states` | Every state once: empty, loading, error, blocked and waiting, long labels, the one-time download (`UX.md` §7) | — |

## 2. Screenshots

Phone shots are 360 px wide (taken at 2×), laptop shots 1440 px. Full-page
shots hide the site's floating Dock and AI button only while the picture is
taken, so they don't land in the middle of the page.

| Screen | Phone, light | Phone, dark | Laptop, light | Laptop, dark |
|---|---|---|---|---|
| Hub | [phone light](screens/hub-phone-light.webp) | [phone dark](screens/hub-phone-dark.webp) | [laptop light](screens/hub-laptop-light.webp) | [laptop dark](screens/hub-laptop-dark.webp) |
| Module | [phone light](screens/module-phone-light.webp) | [phone dark](screens/module-phone-dark.webp) | [laptop light](screens/module-laptop-light.webp) | [laptop dark](screens/module-laptop-dark.webp) |
| Lesson | [phone light](screens/lesson-phone-light.webp) | [phone dark](screens/lesson-phone-dark.webp) | [laptop light](screens/lesson-laptop-light.webp) | [laptop dark](screens/lesson-laptop-dark.webp) |
| Interview | [phone light](screens/interview-phone-light.webp) | [phone dark](screens/interview-phone-dark.webp) | [laptop light](screens/interview-laptop-light.webp) | [laptop dark](screens/interview-laptop-dark.webp) |
| Build | [phone light](screens/build-phone-light.webp) | [phone dark](screens/build-phone-dark.webp) | [laptop light](screens/build-laptop-light.webp) | [laptop dark](screens/build-laptop-dark.webp) |
| States | [phone light](screens/states-phone-light.webp) | [phone dark](screens/states-phone-dark.webp) | [laptop light](screens/states-laptop-light.webp) | [laptop dark](screens/states-laptop-dark.webp) |

The lesson's panels: [Why chain as a bottom sheet on a phone](screens/lesson-why-sheet-phone-light.webp),
[Code pane as a bottom sheet on a phone](screens/lesson-code-sheet-phone-light.webp),
[Why chain as a side panel on a laptop](screens/lesson-why-panel-laptop-dark.webp).

## 3. Layout

Phone first; the laptop layout is added at two widths.

| Width | Hub | Module, Interview, Build | Lesson |
|---|---|---|---|
| under 640 px | one column; hops as a vertical list; the path as a vertical line of stations | one column | slim bar "← Lessons · 02-01 · ⋯"; question, stage (one view at a time), text; Code and Why open as bottom sheets |
| 640 px and up | title 32 px; states in two columns | — | — |
| 1024 px and up | hops in five columns; path in five columns (15 stations, three rows); path 2/3, Continue and the ways in 1/3 | content 2/3, side 1/3 | lessons 220 px · reading column · "On this page" and progress 220 px, both sides sticky; Wire and Browser side by side in the stage; Why opens as a side panel |

- Every grid that is one column on a phone uses `minmax(0, 1fr)`, so no
  child can widen the page (checked: no sideways scroll at 360 px).
- The page sits inside the site's frame (top bar, Dock); it adds no frame of
  its own.

## 4. Spacing and type

- **Spacing:** multiples of 4 px. Box padding and gaps are 16 px on a phone
  and 20 px from 1024 px (`--ep-gap`); sections are 24 px apart.
- **Radii:** boxes 14 px, the stage 16 px, rows and options 10–12 px, pills
  fully round.
- **Type** (the site's interface face; mono only for code, ids and
  timings):

| Role | Size |
|---|---|
| Page question (`ep-title`) | 26 px phone, 32 px from 640 px, tight leading |
| Lead paragraph | 16 px |
| Box heading (`ep-h2`) | 17 px |
| Row question | 15 px; its sub-line 13 px muted |
| Kicker, labels, step title | 13 px |
| Ids, timings, sample notes, the Live label | 12 px |

- Labels are sentence case; no tracked capitals.

## 5. Components and where each comes from

| Part | Source | Licence |
|---|---|---|
| Buttons, Tabs styling, Sheet (side and bottom), Progress, Switch, Empty, Skeleton | shadcn/ui on Base UI ("nova"), already in the site's `components/sc`, imported by `client/scripts/ui/import-shadcn.mjs` | MIT |
| Why chain (numbered steps, each with Show) | the pattern of prompt-kit's Steps and Chain of Thought, already in `components/sc` | MIT |
| The stage drawing (Wire sequence, the orders table) | Nexora Motion (`client/src/motion/`, `m.table`, the `sequence` structure), played by `MotionStage` | ours |
| Actor icons (browser, server, cache, database, queue, file, service) | lucide, through the visual grammar of `VISUALS.md` §2 (`prototype/actors.ts`; P01's `views/grammar.ts` replaces it once merged) | ISC |
| Page header | the site's `PageHeader` (`components/ui`) | ours |
| Boxes | the site's solid box with the box material (`--ui-solid`, `--ui-grain`); never outlined | ours |

## 6. Rules the prototypes keep

- **One primary button per screen** (accent colour); every other action is
  ghost or secondary.
- **Colour means state:** success for done, the accent for the current item,
  warning for "the browser asks first" and the repeated POST, error for
  blocked. Every state also has an icon and a word (`VISUALS.md` §1, `UX.md`
  §5).
- **Touch:** every control on a phone is at least 44 px (`ep-touch`); the
  view tabs and step buttons too.
- **Live, Recorded or Model:** the stage always says what it shows on its
  top edge (here "Live").
- **The prediction pauses the stage:** choosing an option jumps the stage to
  the moment in question (step 4, the refresh) and shows that option's own
  reason under it, right or wrong.
- **Why chain:** each link names its evidence (event 7, `server.js:12`, RFC
  9110 §9.2.1); "Show" jumps the stage to it.
- **Reduced motion:** the waiting pulse stops; the stage moves without
  animation (Nexora Motion already honours it).
- **No invented facts:** sample numbers say "Sample".

## 7. Every state

Drawn once on the `states` screen and reused by every page:

| State | How it looks |
|---|---|
| Empty | the shadcn Empty block: icon, a plain title, one line on what fills it |
| Loading | skeleton rows of the same shape as the real rows, never a spinner; announced as loading |
| Error | error icon, a plain sentence that says the progress is safe, "Try again" |
| Blocked | "Blocked: CORS" pill with a ban icon in the error colour |
| Waiting | "Waiting for the server" pill with an hourglass, a soft pulse (still under reduced motion) |
| Long labels | rows wrap; ids and interview topics break inside the column, never widen it |
| One-time download | "This lesson downloads 3.5 MB once" (sample size); with the browser's data saver on, "Load the lab" waits for a tap |

## 8. Checks done

- axe: **0 violations** on all six screens, phone and laptop, light and dark
  (24 runs).
- No sideways scroll at 360 px on any screen.
- `npm test`, `npx tsc -b`, `npx oxlint src`, `npx vite build`,
  `node scripts/engineering/check-plan.mjs` and the site crawl (results in
  the pull request).
- While checking at 360 px, the site's top bar was found to push past the
  screen edge on inner pages for staff (the breadcrumb could not shrink); it
  now truncates instead (`components/layout/Topbar.tsx`).

## 9. Still to do

1. **Student interviews** (15 or more): `design/STUDENT-INTERVIEWS.md`. Waiting
   for the owner.
2. **Usability check** (5 people, thinking aloud): `design/USABILITY.md`. Waiting
   for the owner.
3. ~~The owner's review~~: approved on 2026-12-09; the screenshots are
   linked from `PRESENTATION.md` §6.
