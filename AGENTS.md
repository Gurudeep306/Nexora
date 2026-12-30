# Nexora — guide for every AI agent

Read this before working in this repository. It is the shared context for every
model that works here: Claude Code, Codex, Mistral Vibe and any other
agent. Keep it current: when you
learn something every future agent needs, add it here in the same pull request.

## What Nexora is

**NexoraGuru** (live at https://nexoraguru.in) is an end-to-end computer-science
learning platform for Indian students. Every idea is animated step by step.

- **Learn**: deep, animated courses. The DSA course is the flagship. It has
  derivations and proofs, many advanced animations, lots of problems with
  detailed editorials, and solutions in C++, Java, Python, JavaScript and C.
- **GATE CSE**: past papers (PYQs) with verified solutions and figures, notes,
  practice, timed tests in an exam console, a spaced-repetition review queue,
  daily questions and leaderboards.
- **Nexus**: a map of 60+ CS subjects as radial "Rift Trees" of nodes. Mastery
  is computed on the server from lessons finished and questions solved.
- **Practice/Judge**: problems from Codeforces, CodeChef, AtCoder, LeetCode,
  SPOJ and Project Euler, judged in 30+ languages, with XP, streaks and the
  11-tier Rift levels from Bit to ∞ Overflow.

## How the owner wants work done

The owner is the founder. These preferences come from many sessions. Follow them.

- **Quality first, always.** Never ship half-done work. Finish one topic or
  feature fully before starting the next. Saving tokens must never lower quality.
- **UI matters most.** Everything should look and feel like the Nexora site:
  clean, structured, easy to find, with good animation. No clutter. Nothing
  should need hunting through menus to find. Simple, but every advanced
  feature stays.
- **Free where possible.** Prefer free and open models, free tiers and free
  hosting. Don't propose paid services unless there is no free option of
  equal quality, and say so plainly when there isn't one.
- **Be honest.** If something can't be done, is against a provider's terms, or
  costs money, say so directly and give the legitimate alternative. Do not
  promise "unlimited" or "free forever" when it isn't.
- **Explain simply.** The owner often works from a phone or between classes.
  Give step-by-step instructions with exact clicks and commands, short
  sentences, and no jargon. Ask for a screenshot when something on their side
  is unclear.
- **Automate.** The owner wants agents to keep working (overnight, across
  model limits) and the Copilot to handle things end to end.

## Rules that are never broken

- **Never commit to `main`.** Work on a branch, open a pull request, wait for
  green CI, then squash-merge. **Merging to `main` deploys the live site**:
  once CI passes, the "Deploy site" workflow ships it to the server in India
  (an Azure VM; the database is Turso in Mumbai). See `docs/deploy/SERVER.md`.
  Render is suspended.
- No force-pushes. No rewriting someone else's history.
- Never commit secrets (`.env`, keys, tokens). Never send the owner's or users'
  personal data (emails, names) to outside services.
- Don't put model names or ids in commit messages, PR titles or code comments.
- Never skip, disable or delete a test to get CI green. Fix the cause.
- Several free accounts per person at one provider, or sharing one person's
  plan across many people, breaks providers' terms. Don't build or suggest it.
  Each staff member can add their own keys, and paid plans can be connected
  one per account.

## Stack and layout

- **Server**: Node.js + Express (`src/server.js` plus routers in `src/routes/`),
  SQLite/libSQL (Turso in production), socket.io.
- **Client**: React 19 + Vite + TypeScript + Tailwind CSS 4, framer-motion,
  lucide icons (`client/`).

| Path | What's there |
|---|---|
| `src/routes/` | API routers (auth, learn, gate, gate-me, gate-notes, admin, social, …) |
| `src/gate/` | GATE grading, spaced-repetition review, figures |
| `src/db.js`, `src/db-stores.js` | Database layer. Tables are split into stores (core, hive, files, cache, logs), each optionally its own database; no statement may touch two stores (`docs/ops/DATA_SPLIT.md`) |
| `src/nexus/` | Nexus subjects, mastery and per-user cache (`invalidateNexusUser` on every progress write) |
| `src/learn/` | Learn problems (`src/learn/problems/<topic>.json`) |
| `src/vault.js` | Encryption for stored secrets (provider keys, tokens); see [Hive (moved out)](#hive-moved-out) |
| `client/src/pages/` | Site pages |
| `client/src/learn/` | Learn engine and course content (`AUTHORING.md` explains it) |
| `client/src/viz/` | Animation player and scene schema |
| `content/nexus/` | One JSON file per subject, plus streams, routes and hubs |
| `content/gate-notes/`, `public/gate-fig/` | GATE notes and figures. The past-paper PDFs and third-party reference notes are in the private repo `Gurudeep306/Materials` (clone it next to this one; the GATE scripts find it there or via `GATE_PYQ_DIR`) |
| `scripts/learn/` | Problem and solution build/verify pipeline |
| `deploy/` | Deploy configs; `deploy/model-farm/` serves open models on a GPU; `deploy/coder-model/` runs NexoraGuru's own small coding model on a free Oracle server (the Solve page's AI tests); `deploy/voice-server/` runs its own free Indian voices there (HeadTTS + Kokoro, exact lip shapes for the virtual teacher) |
| `desktop/` | NexoraGuru for Mac and Windows (Tauri 2, one codebase): a built-in bridge serves the site's current pages (built-in copy offline) and passes data to the server with the sign-in kept in the app; self-updates from the `desktop` GitHub release. Built and install-tested on real Macs and Windows by `.github/workflows/desktop-apps.yml`. The sign-in page's side panel offers the installers in one small "Get the app" capsule (`AuthShell.tsx`, links in `lib/desktopApp.ts`; the visitor's computer first, hidden on phones and inside the app). Sign-in: Google and GitHub run in the browser (Google refuses app windows; GitHub's own "Continue with Google" and passkeys fail in them) and hand back a one-time pass (`src/app-handoff.js`, `POST /auth/app-pass`, `tests/app-handoff.test.js`). See `desktop/README.md` |
| `docs/` | `docs/gate/*`, `docs/ui/*`, `docs/ops/*`; `docs/engineering/` is the Nexora Engineering plan (not built yet) |
| `tests/` | Server tests (`node --test`) |

## Commands

```bash
npm install && npm install --prefix client   # install
npm run dev                                   # API on :3000 (watch mode)
npm run client:dev                            # client (Vite)
npm test                                      # all server tests — must pass
cd client && npx tsc -b                       # typecheck — must pass
cd client && npx oxlint src                   # lint
cd client && npx vite build                   # production build
npm run notes:check                           # GATE notes integrity
npm run nexus:check                           # Nexus subject files
node scripts/gate/audit-render.mjs --solutions # GATE questions display cleanly
```

Learn problems:

```bash
python3 scripts/learn/build.py --strict <topic>    # writes src/learn/problems/<topic>.json
python3 scripts/learn/verify.py <topic> -j 4       # runs every solution on every test
node client/scripts/check-learn.mjs <topic>        # content integrity
```

Before pushing, run the tests, the typecheck and the build for the parts you
changed.
After changing pages or the page kit, run the site crawl
(`node scripts/site/crawl.cjs`, against a local server signed in as the owner):
it opens every linked page and reports page errors, failed API calls, axe
violations and sideways scroll, then one page of each kind in dark and at 360 px.

Server tests that start their own server get a free port from
`tests/helpers/free-port.js` (`await freePort()`); never pick a random port
from a range, since test files run in parallel and a clash fails the run.

## Design and UI conventions

- **Nexora Ink is the site's only look (flipped 2026-12-18; the old look is
  being deleted, phase 13b, the owner's call).** `useInk()` and `inkOn()`
  always answer true and the first paint always sets `data-ui="ink"`; Admin
  has no Off switch. When you touch a file with `useInk() ? New : Old`, keep
  only New and delete the old component and its CSS (find what became
  unreachable by following imports from `main.tsx`; a test or script may
  still read a file, so check before deleting). Its plan is
  `docs/redesign/`: start with `README.md`; `00-decisions.md` is the ruling
  document and `07-build-order.md` the phases and the checklist every pull
  request passes; the owner's answers are in `OWNER-REVIEW.md`. Write every
  new style under `:root[data-ui='ink']`. The rules below about the Dock,
  box materials, `FeatureFx`, the Field Journal kit and the old landing
  files describe the old look still in the code; don't build on them.
- **The builders' pages are off the website (owner, 2026-12-21).** The AI lab
  (`/ai-lab`), the kit gallery (`/kit`), the Motion lab (`/motion-lab`) and the
  Engineering studio, design, preview, gallery and prototype
  (`/engineering-<name>`) have no menu item, search result or address on the live site, for staff too.
  Their code stays: `LABS_OPEN` in `client/src/config/labs.ts` opens them in
  `npm run client:dev` and in a build made with `VITE_LABS=1` (the browser
  checks in CI). Never link to them from a page (`tests/labs-off-site.test.js`).
- **The premium polish (owner's brief, 2026-12-18: rich and premium, not
  plain).** Plan, audit and the three lanes' prompts:
  `docs/redesign/polish/PROMPTS.md`; research notes per page in
  `docs/redesign/polish/research/` (deep research first, a note per page,
  linked in the pull request). Build with the premium layer
  (`styles/ink-premium.css`, shown at `/kit?section=premium`): every page has
  an area colour (`components/ink/areas.ts`: Learn blue, GATE amber, Practice
  jade, Community violet, Live ruby, Progress orange, Saved pink, Engineering
  cyan; the shell writes `data-area` on the frame) read as `--area-tint`,
  `--area-solid` and `--area-text`; cards are `.pm-card` in `.pm-grid`
  (`data-cols`), and `components/ink/premium.tsx` gives `AreaTile`,
  `StatCard` (number, change, plain-SVG sparkline) and `Section`. Every
  area colour is contrast-tested in both modes (`tests/ink-premium.test.js`).
  Never write a `[data-slot] + *` (or similar sibling) selector: it made
  every Engineering lesson step lay out twice as slowly.
  The performance budget (`07-build-order.md` §4) is checked by
  `scripts/redesign/budget.mjs`: `npm run ink:budget` (first-load chunks
  against `scripts/redesign/budget-baseline.json`, in CI) and `npm run
  ink:vitals` (LCP, CLS and INP on the phone profile, switch off and on);
  results in `docs/redesign/perf-budget.md`. No font preload: measured, it
  delayed LCP.
  The shell's foundations (phase 3.1–3.3, `docs/redesign/02-shell.md`): the
  app runs on React Router's data router (`App.tsx`: `createBrowserRouter`
  under one `Root`; `<ScrollRestoration>` keyed by `lib/scrollKeys.ts`, so a
  `?query` change keeps the scroll). Change server data with `lib/mutate.ts`
  (optimistic cache update, `Idempotency-Key`, rollback with an inline
  `ErrorRow`, Undo); the server dedupes keyed writes (`src/idempotency.js`,
  table `idem_keys` in the cache store). Empty, loading and error states come
  from `components/page/` (`Empty`, `Delayed`, `Skeletons`, `ErrorRow`,
  `Spinner`); toasts only through `components/shell/feedback/toast.ts`
  (undo and background events; errors inline). Every place in the new shell
  comes from `components/shell/nav.ts` (areas, `g` keys, Staff items,
  `crumbs()`); shell state lives in `shellStore.ts` (`nexora:shell` per
  device, settings key `ui_shell` per account, checked by `src/ui-shell.js`).

- **The calm look (owner's choice, 2026-12) is the bar for every page.**
  Read `docs/ui/benchmark.md` (the quality bar and the gates) and
  `docs/ui/libraries.md` (which library for which job) before UI work.
  Premium, calm, solid, made to last: mostly neutral surfaces, colour only
  for the main action, the current item and state. **Boxes are solid, never
  drawn with lines** (owner's choice, 2026-12): a card, panel, tile or field
  is a filled surface with the solid material, `box-shadow: var(--ui-solid)`
  (class `ui-solid`; hover `--ui-solid-hover`; anything that floats
  `--ui-elev-2`). Values are Radix Themes' published card and floating
  shadows plus coss ui's 1px light top edge in dark (`styles/nexora-ui.css`).
  Never `border: 1px solid var(--color-border)` around a box; lines are only
  for separating rows. `client/scripts/ui/solid-boxes.mjs` rewrites outlined
  boxes. Colours are Radix Colors (slate, indigo, jade, amber, ruby, blue),
  generated by `client/scripts/theme/radix-palette.mjs`; dark cards sit one
  step above the page; slate is blended toward Radix indigo for the owner's
  "dark, a little bluish" look. **Effects by role** (owner's picks from two
  researched rounds, 2026-12): every solid box carries the chosen **box material** (`--ui-grain` + `--ui-grain-blend`): eight paired dark/light materials from the owner's surface research (`docs/ui/surface-materials.md`: frost, glass, sand, marble, brushed metal, linen, blueprint dots, ceramic), made in code with SVG turbulence and lighting filters (`client/src/theme/materialLayers.ts`; `client/scripts/ui/box-textures.mjs` writes the first-paint CSS), chosen per mode with a texture strength bar in Appearance → Box material and the top bar's theme menu (`theme/material.ts`); the admin sets the site default material and strength in Admin → Site → Appearance Control (enforceable); never set the `background:` shorthand on a box, it wipes the material. Boxes never move with the pointer (no cursor light, glare or tilt);
  each page's one featured box has `FeatureFx` (sprinkles, meteors, border
  trail, gentle tilt); message boxes show a shine border while typing; the
  Dock has layered tactile edges; special status boxes use `ui-neon`. No
  electric borders. Everything stays still under reduced motion. Small items are quietly filled; labels
  are sentence case in the interface face (no tracked capitals, no mono
  except code); one primary button per screen. Never cartoonish or
  "painted": no rainbow colour per item, glows, bouncy motion or emoji
  icons. References (claude.ai, Antigravity) are inspiration only.
- **Keep it lag free (owner's rule, 2026-12; measured).** Box textures are
  SVG filters only as the first paint: `theme/material.ts` draws each into a
  bitmap (SVG filters re-render per painted tile and made long pages stutter).
  Moving effects (`effects/Specks.tsx` canvas at 30 fps, meteors, the edge
  trail) pause while off screen and sit on their own layer; a CSS-animated
  speck version measured slower. Don't animate long lists with Motion
  `whileInView`/`y` (a script per card per frame); use a CSS animation
  (`.nx-rise`). Parts of the frame not needed to draw a page (⌘K palette, AI
  panel, voice teacher, mic, quick chat, call bar) load as their own chunks
  (`lib/idle.ts`, `layout/palette.ts`); import `openCommandPalette` from
  `layout/palette`, never the palette itself.
- **No unnecessary waiting (owner, 2026-12-20; `docs/ops/SPEED.md`).** Load a
  page with `pageLazy()` (`lib/pageLazy.ts`), never `React.lazy`; list it in
  `PAGE_MODULES` (`client/route-preload.ts`) so its files download together;
  add its address-only first call to `DATA` (`src/route-preload.js`), written
  exactly as the page asks for it. The Jobs list sorts once per index: any new
  search option must be part of its cache key.
- **Research first, use real published code (owner's strict rule).** Never
  design a part from your own taste or memory. For every part, look up the
  best current sources on the web (shadcn/ui blocks, prompt-kit, coss ui,
  Radix, Magic UI, Animate UI, React Flow and similar), install or import
  their actual code (registry or package, pinned, licence checked), adapt it
  to the tokens above, and say in the pull request which piece came from
  where. Screenshots of other sites are not a source.
- **New UI parts** come from `client/src/components/sc` (shadcn/ui on Base
  UI, imported by `client/scripts/ui/import-shadcn.mjs`). Their colours use
  `ui-*` names (`bg-ui-primary`, `text-ui-muted-foreground`; values in
  `client/src/styles/nexora-ui.css`) because the older code already uses
  `accent` and `secondary` with other meanings. What to fix next per page:
  `docs/ui/audit-2026-12.md`.
- **A wait never looks stuck (owner, 2026-12-22; `docs/ui/loading.md`).** One loading
  picture for the whole site: `<PageLoading label="…" />` where a page's content will
  be, `<PageWait label="…" />` inside a page-size skeleton; opening a page and the top
  line are handled for you (`components/page/LoadingHost.tsx`). Never a blank area, a
  bare "Loading…" line or `Suspense fallback={null}` around a page's own part, and
  never a minimum time on screen (`tests/page-wait.test.js`).
- **Every dropdown uses the dropdown pack** (`components/sc/dropdown.tsx`,
  rules in `dropdown-rules.ts`, styles `styles/ink-dropdown.css`, gallery
  `/kit?section=dropdowns`; owner's ask, 2026-12-20): `Dropdown` to choose a
  value (takes `<option>` children or `options` with icon, description, hint
  and group; `onChange` gives `e.target.value`; a search field above 12
  options), `ActionMenu`/`MoreMenu` for actions from data, `PickMenu` for a
  toolbar picker. The old `components/ui` `Select` and `Menu*` names are thin
  wrappers over it. Never write a plain `<select>` or a hand-built menu;
  `tests/dropdown-pack.test.js` lists the few places a native list stays
  (full-screen players and the live call's stage).
- **No button may seem dead (2026-12-21).** `useToast().success/info` are silent, so an
  action whose result shows nowhere on the page (a link copied, a report sent, added to a
  set) answers with `toast.done(…)`; if the page shows the result, say nothing. Lay a page
  out by its own width (`@container`, `ResizeObserver`), not the window's: a docked Inbox or
  Ask panel leaves ~520 px in a 1280 px window. Check both with the panel open
  (`tests/quiet-buttons.test.js`).
- **A day is India's (2026-12-21).** Every YYYY-MM-DD the site stores or compares
  (activity, streaks, review due, the daily question, leaderboard weeks) runs from midnight
  to midnight IST. Use `src/day.js` on the server (`dayOf`, `addDays`, `dayStart`, and
  `IST_SQL` inside SQL's `date()`) and `indiaToday()` (`gate/examSchedule.ts`) in the
  browser, never `new Date().toISOString().slice(0, 10)`: that is the UTC day, which turns
  at 5:30 am in India (`tests/india-day.test.js`).
- Grids that hold one column on phones need `grid-template-columns:
  minmax(0, 1fr)`; an auto column grows to its widest child and makes the
  page scroll sideways.
- **No page sits to one side (owner, 2026-12-20).** A page column with a max
  width is centred: the shell gives every block put straight in the frame
  `margin-inline: auto`, and a body under a full-width bar (GATE, Community)
  fills that bar's width. Never give a page column a max width that leaves it
  at the left with an empty band on the right; after layout changes run
  `node scripts/site/left-shift.cjs` (local server, signed in as the owner;
  research `docs/redesign/polish/research/left-shift.md`).
- Use the site's design tokens, not raw colours: `bg-bg-app`, `bg-bg-surface`,
  `text-text-primary`, `text-text-secondary`, `text-text-muted`,
  `accent-brand`, `state-success`, `state-warning`, `state-error` and
  `state-info`.
- Light and dark themes must both work. Respect `prefers-reduced-motion`.
  Layouts must work at phone width with no horizontal scroll.

  No hexagons, honeycomb patterns, glow blobs or gradient text.
  `docs/ui-changes.md` has the full rules, the old-URL redirects and how the
  redesign was checked (axe with 0 violations, keyboard, responsiveness).
- Animations explain an idea. They are never decoration only.
- **An animation runs by itself when it comes on screen (owner, 2026-12-23).** At 1×, or the
  speed the reader picked. One rule for every player, `client/src/motion/inView.ts`: start when
  enough of the drawing shows, wait while off screen, play again on coming back, stay put once
  the reader uses the controls, never under reduced motion or "Pause all figures". `Figure`
  does it already, so a new figure kind needs nothing extra; a new player must use `useInView`.
  A playing figure never moves the page under it: a drawing that grows keeps its room with
  `motion/Room.tsx`. Check with `node scripts/site/autoplay.cjs`.
- **The dry run** (Solve → Dry run; `docs/ui/dry-run.md`) draws the student's
  own program step by step. Variables are boxes on the stage (Nexora Motion's
  `scope` kind), each step's line is worked out by the expression lens
  (`dryrun/lens.ts`: `x = 8 + 12 → x = 20`, no eval), and every structure gets
  its own picture in every language. A new structure needs a fixture in
  `tests/fixtures/dryrun-structures/` and its expectation in
  `tests/dryrun-structures.test.js`. No step may have an empty stage.
- **Every animation is drawn by Nexora Motion** (`client/src/motion/`, guide `docs/ui/motion-library.md`, gallery `/motion-lab`: open in dev, off the live site). New animations are written with the recorder (`m.list`, `m.array`, `m.tree`, `m.graph`, `m.table`, `m.grid`, `m.timeline`, `m.circuit`, …, then `m.step(…)`); the library does layout, arrows and movement in the solid look. DSA traces, GATE solution scenes and notes figures reach it through `motion/adapt/trace.ts`, `motion/adapt/gate.ts` and `viz/VizScene.tsx`. Never position or time things by hand, and never add a renderer in a page: extend the library. `tests/nexora-motion*.test.js` check every animation's geometry, every frame between the pictures (t = 0.25, 0.5, 0.75), stability over each run (foresighted layout: structures keep one place) and labels, in English and in a pseudo-language 40% longer, and that every content kind has a drawing. Teaching labels use `textMode: 'wrap'` (whole lines, never cut); `client/src/engineering/views/grammar.ts` is the engineering course's one visual grammar. Under Nexora Ink the library draws the figure grammar (`motion/grammar.ts`, 03 §G): states `current`/`compared`/`visited`/`named`/…, at most one current, two compared, one named and one fault per frame (a ratchet in `tests/fixtures/motion-state-limits.json`; a new animation must keep the limits), and `MotionPlayer` becomes the frameless `Figure` shell. A box's change of state fades in the stage (`INK_FACE` and `faceFadeStyle` in `motion/grammar.ts`), never with a CSS transition on the boxes: those transitions made each step's style pass long enough to fail the phone smoothness check (`tests/nexora-motion-tone-fade.test.js`).
- **Premium look, site-wide (2026).** See `docs/ui/premium.md`:
  - The NexoraGuru mark is "One line": the N and G written by hand in one
    line of ink with a shared stem, and a vermilion full stop where the pen stops
    (`MARK_N`, `MARK_G`, `MARK_DOT` and `markSvg` in
    `client/src/components/brand/traversal.ts`). The ink takes the text colour;
    the full stop is vermilion (`MARK_STOP`: `#CE2C1D` on light grounds,
    `#F75F4C` on dark; `var(--mark-stop)` in the page; owner's choice
    2026-12-17, tested by `tests/brand-mark.test.js`). It is drawn to be animated: `LogoMark interactive`
    writes it once (top bar, landing, sign-in), `LogoMark write` writes it on
    mount, and `MarkLoader` keeps writing it (the page loader); the boot screen
    in `client/index.html` writes it in plain CSS. Don't add gradients, glows
    or extra colours. Regenerate the files with
    `node scripts/brand/build-brand.mjs && node scripts/brand/render-brand.mjs`.
  - No gradient text, no coloured glow blobs or "light pools", no neon
    `shadow-[0_0_…]` glows, no rainbow gradients on bars or buttons.
  - Colour means something: the accent is for the primary action and the
    current item; success, warning and error are for state. Icons default to
    the "quiet" container (a neutral tile and a grey glyph).
  - Marketing pages (landing, sign-in) use a solid ink primary button (white
    on dark, black on light). Inside the app, primary buttons use the accent.
  - Back buttons use `BackButton` with no props. It goes to the page you came
    from in this tab, else one level up, and its label names the place.
- **One look, two modes (Appearance page, `/theme`).** The site has one
  theme, Nexora "calm" (`client/src/theme/palettes.ts`, style `nexora` in
  `theme/styles.ts`), in light and dark (owner's choice, 2026-12: exactly two
  themes; only Light and Dark are offered, no System, and dark is the default). Each mode has two tones, chosen separately in Appearance → Theme (owner's choice, 2026-12): dark Indigo night (default) or Graphite, light Frost (default) or Paper (`TONES` in `palettes.ts`, Radix gray and sand, generated by `scripts/theme/radix-palette.mjs`; `theme/tone.ts` writes `data-tone-dark`/`data-tone-light`; checked with every accent by `tests/theme-contrast.test.js`). The legacy `midnight` palette id and hidden `studio` style resolve
  to the same colours so saved looks still work; retired
  looks migrate in `look.ts`. People can still choose an accent (`ACCENTS`)
  and a text ink (`INKS`), each checked for contrast by
  `tests/theme-contrast.test.js`, plus faces, text size and the Dock
  (position, size, names, pins; `components/layout/dockStore.ts`, settings
  v5 moves an untouched old default to the short pin list). Build pages with
  the kit (`ed-*` classes, `data-ui` hooks, tokens, `components/sc`).
- **Landing and sign-in** (`pages/landing/LandingInk.tsx`, `cards.tsx`,
  `Backdrop.tsx`, `components/landing/ink/*.css`; `components/auth/ink/AuthFrame.tsx`
  and `auth-ink.css`; the old look is `pages/LandingPage.tsx` and
  `components/auth/AuthShell.tsx` until the flip). **Owner's pick, 2026-12-18:
  Brilliant's style with rich motion** (research
  `docs/redesign/polish/research/landing-signin.md`): warm paper, a floating pill
  nav, a serif headline, a green pill button with a lip, a gliding row of live
  lesson cards (straight, never tilted: owner, 2026-12-18), tinted feature panels, and a living background (drifting light, sliding
  dots, rising CS symbols). This lifts the one-colour and "nothing moves" rules
  for these pages only; all motion is CSS and paused off screen. Under reduced
  motion the big movement stops (the row, floating, the background) but each
  card's small lesson keeps playing inside its box (the owner wants it alive). Sign-in (owner, 2026-12-19): one centred white card and
  no other boxes. Behind it, the drifting light and dots plus a very dim field
  of equations, code and small sketches (array, tree, graph, growth plot,
  matrix) that keep writing themselves around the form and fading
  (`components/auth/ink/EquationField.tsx`, one canvas at 30 fps, clear of the
  form, one Pause in the corner; the landing's rising symbols are hidden here).
  The page is one screen and never scrolls (`100svh`, spacing shrinks with
  height; on sign-up the mark, lead and footer step aside on short screens).
  Google and GitHub stay full width, one under the other. Guarded by
  `tests/signin-live.test.js`. Every number and line must stay true
  (3,987 GATE questions from 54 papers, 1991–2026; 66 subjects; 30+ judge
  languages, all from `lib/siteCounts`): check before changing.
- **Welcome** (`/welcome`, `pages/welcome/InkWelcome.tsx`, `welcome.css`, rules
  in `welcomeData.ts`; owner, 2026-12-20: the way in must read as one flow). It
  opens after sign-up in the sign-in page's own frame (`AuthFrame wide`), with
  four named steps on a progress bar: Goal (`focus`, `gate_year`, and the GATE
  paper store), Pace (`daily_goal`, the setting Home counts and Settings →
  Learning offers), Profile (name, a Studio picture or a photo) and Plan (the
  answers read back with Change, and the first lesson). Owner, 2026-12-21: the
  coloured cards did not read premium, so choices are calm and neutral (coss
  ui's radio cards, MIT): reasons in one stacked list with a radio at the end,
  the daily goal as number tiles, the chosen one raised with an ink ring; no
  colour per answer. They are Base UI radios; the number keys pick one.
  Sign-in and sign-up put the way to the other form in a band across the
  card's foot (Stripe's sign-in). Sign-up adds a "Did you mean …?" email
  check and a strength meter (`pages/auth/signupChecks.ts`, tested by
  `tests/signup-checks.test.js`); the meter never says a password is safe,
  because only the server checks leaked ones.
- **Forgot password** (`src/password-reset.js`, `src/email.js`, routes in
  `src/routes/auth.js` and `src/routes/admin.js`): a reset link carries a
  random token (only its hash is stored), works once, expires (30 minutes by
  email, 24 hours when staff make one in the user panel → Reset link), retires
  older links and signs the member's other devices out. Email goes through
  Brevo or Resend on their free tiers, set in Admin → Site → Email (key sealed;
  only its last four characters come back). With email off, the page says so
  plainly and staff make the link. The answer to a request never says whether
  an account exists. Links use `PUBLIC_URL`/`APP_URL`, never the Host header.
  `/reset/<token>` and the reset APIs pass private mode. Tests:
  `tests/password-reset.test.js`.
- **Profile** (`pages/ink/ProfileInk.tsx`, `profile-ink.css`; research
  `docs/redesign/polish/research/profile.md`). Owner's ask, 2026-12-20, which
  replaces the colourful 2026-12-18 version: "most premium, with no fancy
  things", and useful. Laid out like GitHub's profile: the member in a side
  column (a still picture, name, bio, followers, facts, the level as one thin
  bar), the sections under underline tabs. Neutral cards, colour only for state
  and links; no cover, no animated frame, no coloured tiles. An empty section is
  left out on someone else's profile; your own shows a short "Set up your
  profile" list until each step is done. Edit profile no longer offers covers,
  frames or accents (the saved columns stay; `components/profile/covers.tsx`,
  `frames.tsx` and the cover files are now unused by the page). The picture
  set is in `client/public/avatars/` (`lib/avatar.ts` and `src/avatar-set.js`
  must list the same ids; credits `docs/brand/avatars/CREDITS.md`). The picker
  offers one group, **Studio** (32 black line portraits, Notionists, CC0), which
  is also everyone's default; older groups are `retired` (hidden, still valid).
- **The sidebar** (`components/shell/Sidebar*.tsx`, owner's ask 2026-12-20 "way more premium,
  better features"; plan `docs/redesign/02-shell.md` §3, research
  `docs/redesign/polish/research/sidebar.md`): areas fold their own pages open under them
  (`AREA_PAGES` in `nav.ts`; never repeat the area's own address; GATE's list must equal the
  GATE bar's after Home, `tests/shell-nav.test.js`), the rail shows them in a flyout, the
  marker glides (`SidebarGlide.tsx`), and Customize sidebar keeps `hiddenAreas`, `badges` and
  `showToday` in `ui_shell` (client `shellStore.ts` and server `src/ui-shell.js` must agree).
  The subjects under Courses are every subject with written lessons, in `courses.gen.ts`, written by `npm run courses:tree`: never typed by hand.
- **The lesson sidebar shows the whole course** (`components/reader/ink/LessonRail.tsx`; 2026-12-26): chapters, their lessons
  numbered as on the course page, and in DSA, languages and AI the open topic unfolded into its pages (`learn/ui/courseRail.ts`).
  The chapter you are in is always open. A topic's read pages are counted with `pagesRead` against `learn/content/pages.gen.ts`;
  after adding, renaming or removing a page run `node scripts/learn/build-pages.mjs` (`tests/course-rail.test.js`).
- **Box size (owner, 2026-12-20: boxes read "bigger than normal").** A card's
  inside space is `--card-pad` (20px, 16px on phones; `styles/ink-premium.css`),
  corners are `--r-md` 12px, and big numbers use `--t-num` (at most 30px). New
  cards use `var(--card-pad)`, never `--s5`/`--s6` padding or a larger corner.
- **The Field Journal kit** carries the landing look into the app (the
  Field Journal *theme* itself was retired in 2026-11; Himalaya is now the
  default): the shared `ed-*` classes in `styles/journal.css`, kit
  and shell rules under `[data-kit='journal']` in `theme/styles.css` (every
  theme sets `data-kit="journal"`; to branch in code use `isJournalKit()`).
  Clay is never text; one clay action per screen; no shadows, glows or
  gradients. See `docs/ui/field-journal.md`. Every animation there is a real lesson (binary search, round-robin,
  BFS) or shows real numbers. Copy stays true to the site: no invented stats.
- **Notes and lessons** share one reader (`styles/reader.css`): a lesson list on
  the left and "On this page" on the right, each folding to a slim strip (the
  shared `components/reader/panels.ts`, keys `[` and `]`), and one column in
  between. **Every lesson of every course has the same width (owner,
  2026-12-25)**: the column fills the room between the panels, up to
  `--lesson-max` (`styles/ink.css`); simple drawings stop at `--lesson-fig`,
  centred. The blocks inside follow it (no `68ch` caps; a question's text reads `--q-max`). Running text is set like a book, justified and hyphenated, by one rule for the whole site ("Book text" in `styles/ink.css`): add a new kind of page text to its list, never a rule of its own. Never cap a lesson's text narrower, and add a new course's lesson
  address to `isReaderRoute` and `focusMode` or its lessons keep the site's
  sidebar. Reading pages use the whole window (`isReaderRoute`), with
  no GATE frame and no Dock. GATE notes and DSA lessons both use it, and a
  skill with written notes opens them here (the skill card is `?card=1`).
  Members can highlight and annotate **any text on the site** (owner, 2026-12-26; table
  `gate_notes_highlights`): each course's reader mounts `components/reader/LessonHighlights.tsx`
  with a ref to the element that holds the lesson's text, and `PageHighlights.tsx` covers every other
  page (not admin, live rooms, messages or a running test). A new course's reader mounts it too; a
  part shown on several pages names its address in `data-hl-href`. Check with
  `node scripts/site/highlights.cjs` (also `--phone`, `--dark`). They are painted with the CSS Custom Highlight API, so
  the lesson's markup is never touched, and found again by quote plus context
  (`components/reader/anchor.ts`). They are listed in GATE → Notebook → Highlights.
  A lesson is **done only when earned** (owner's choice, 2026-12): read to
  the end and answer `CHECKS_TO_FINISH` (5) of its check questions, right or
  wrong (all of them when it has fewer). The server keeps `read_at` and
  `checked` in `gate_notes_progress`, refuses an early `completed: true`
  (409) and marks it done once, on the step that earns it; unmarking stays.
  The reader's button shows the steps left (`.nr-finish`). There are no manual ticks.
- **Handwritten working** (`src/routes/hand.js`, `components/hand/`, `pages/hand/`):
  under a GATE practice question, members add handwritten solutions from a
  tablet (one-time link/QR to the writing pad `/pad/<token>`), a phone camera
  (`/snap/<token>`) or an upload. The device is not signed in: the token stands
  for one member and one question for 12 hours and can only add solutions,
  so `/pad`, `/snap` and `/api/hand/device/*` pass private mode. Private until
  shared; shared ones show to others only after they answer, most helpful first.
  **iPad Notes**: members can write in Apple's own Notes app instead; a Shortcut
  in the share sheet posts each page to `/api/hand/notes/page` with the member's
  personal key, and pages join the question their computer is waiting on
  ("Write by hand → iPad Notes"). The owner builds the Shortcut once and pastes
  its iCloud link in Admin → Site (`docs/hand/NOTES_SHORTCUT.md`).
- **Live** (`/live`; server `src/routes/live-rooms.js` and `src/live/*`, client
  `client/src/live/`): study rooms and calls. Video or voice, several screens
  at once, a whiteboard, a tablet joined by QR (`/live/d/<token>`, no sign-in,
  passes private mode), chat, hands, reactions, a waiting room and host
  controls, study tools (the room's question, quick polls, a shared timer, a
  shared code pad kept in step with Yjs); calls ring friends from Messages.
  A poll takes its own column (or a row under the people on narrow screens),
  never covering a tile. **Admin → Live** (`src/live/config.js`,
  `components/admin/console/ink/LiveInk.tsx`) chooses how media travels: Cloudflare
  Realtime SFU (`client/src/live/cf.ts`; our server passes the browser's
  offers on over the socket with the sealed app token, so it never reaches a
  browser; 1,000 GB a month free), LiveKit (keys there or `LIVEKIT_*`,
  `deploy/livekit/README.md`), or direct (5 devices). Usage is estimated from
  what devices report; over the monthly limit new rooms go direct. In the direct mode the
  newcomer always starts each connection; keep that, or two offers clash and
  Chrome's ICE stalls. `routes/live.js` is the older LiveClass API, unrelated.
- **Explore** (`/explore`, `pages/explore/`): every feature on one page —
  grouped, one plain line each, where it lives and a link straight there,
  with a search box. The list is `pages/explore/features.ts`: when you add a
  feature people should find, add it there too (true names and addresses
  only). It is in the Dock's "…" menu header (Dock v9 has no repeated icons: Search, Messages and GATE PYQs left the Dock because the top bar and GATE already have them), at the
  top of the Dock's "…" menu, and in the nav ("Discover").
- **Live lectures** (Live → Start a room or lecture → Live lecture; rooms
  with `kind = 'lecture'`): the host and co-hosts teach; everyone else joins
  as a `viewer` ("Watch the lecture": no camera or mic setup) and can chat,
  react and raise a hand. The server enforces it: a viewer's mic, camera and
  screens are dropped in `signal.js` until the teacher chooses "Let speak"
  (`speaker` event); "Stop" sends them back. Viewers are not on the stage,
  and the top bar counts who is watching. A new lecture opens on the tablet
  QR (`?teach=1`); a lecture's tablet opens its board by itself, so the
  teacher only scans. iPad and Android browsers cannot share their whole
  screen (Apple and Google allow it only in installed apps; Chrome on
  Android has getDisplayMedia but always refuses, so `canShareScreen()`
  checks `tabletKind()`), and recent macOS shows a mirrored iPad as black
  while anything shares the screen. So a tablet that scans Room → Tablet
  opens straight on the **teaching board** (`live/ui/Board.tsx`): pages, PDF
  notes or photos opened as pages (`boardFiles.ts`, pdf.js loaded only then,
  files stay on the device), pen, highlighter, eraser and a fading laser.
  "Other ways" in the panel keeps one-tap whole-screen sharing for laptops
  (`?share=screen`) and the Mac mirroring steps with that warning. Your own
  share is shown to you like everyone else's ("You're presenting", Stop),
  and `live/blank.ts` warns at once when a share sends a black picture. The
  stage fits a shared screen to its real shape; on upright screens the
  people fill the space under it. In direct (mesh) mode, if two offers clash
  ("RTP extension ID reassignment") the link rebuilds itself from the side
  that started it (`mesh.ts`, unstick/rebuild); keep that. Large audiences need the video server (Cloudflare or LiveKit,
  Admin → Live); direct mode holds 5 devices.
  Rooms have a name the host changes (`PATCH /api/live/rooms/:code`); a
  lecture opens in `prelive` until the teacher's `POST …/golive`. In
  `signal.js` hands queue by `raisedAt` (raising again goes last) and lower
  themselves after the owner's own `spoke` ping (3 s, mic on); `caption` and
  `laser` pass straight on to the room, never stored, each with its own
  per-socket budget, and lecture viewers send neither. Tests start their
  server with `tests/helpers/live-server.js`.
- **Messages, alerts and invites**: chats live in Community → Messages
  (`/social?tab=messages`; `/messages` only redirects there). That view fits
  the window exactly (`useFitHeight` in `MessagesTab.tsx`) so only the chat
  scrolls, never the page; on a phone an open chat takes the screen. Each
  Community section and each open chat is a history step, so Back walks back
  through them. The top-bar button opens the **quick chat**
  (`components/social/chat/QuickChat.tsx`, `quick.ts`): a panel beside any
  page on wide screens that stays open while you move around, with "Send
  this page" (the page under it, one tap). Message alerts open it too. Never
  scroll with `scrollIntoView` inside the chat (it moves the page); scroll the
  list itself. New messages pop up on any page like a phone's chat app
  (`components/social/MessageAlerts.tsx`: picture, name, text, quick reply,
  a soft chime; muted chats and the open one stay quiet). Notifications reach
  a device even with the site closed through free Web Push (`src/push.js`,
  `public/sw.js`, `lib/push.ts`; VAPID keys made once and sealed in
  `site_settings`; only people with no tab open get one; code never appears
  in an alert). Calls ring by push too. In a Live room, **Invite**
  (`live/ui/Invite.tsx`, `POST /api/live/rooms/:code/invite`) rings friends
  who are online and messages the join link to the rest; `ShareSheet`
  (`components/share/`) shares any link by WhatsApp, Telegram, email, QR or
  the phone's share sheet. Leaving a room mid-call keeps the call
  (`live/activeCall.ts`, `components/live/OngoingCall.tsx`).
- **Community** (`pages/SocialPage.tsx`, `social-page.css`) is laid out like a
  social app: a side menu on wide screens (profile, sections with badges,
  Live rooms, New post), section chips on a phone; no theme scene behind it
  or Messages. Posts, the composer and the feed's rail are premium cards
  (`feed-ink.css`). **Doubts**: a post asked as a doubt (`social_posts.doubt`);
  its asker marks the reply that solved it (`solved_comment_id`,
  `POST /api/social/posts/:id/solved`), shown as Solved; Feed → Doubts lists
  them, Open or All (`GET /api/social/doubts`; `tests/social-doubts.test.js`).
  Underscores inside words are never italics in chats or posts
  (`tests/rich-text-underscores.test.js`).
- **Video explanations** (`src/routes/explain.js`, `client/src/explain/`): under
  GATE questions, notes lessons and DSA lessons, and beside every subtopic
  (h2) of a lesson (`SectionExplain`: an "Explain" mark placed into the
  heading, label drawn by CSS so the heading text stays clean; a side sheet;
  target `<lesson>#<heading id>`), members record an explanation in the
  browser (camera, screen, screen with a face bubble, or the whiteboard with
  an optional face bubble), upload a video file, or explain on an iPad by QR
  (`/explain/pad/<token>`, not signed in, passes private mode: whiteboard +
  mic + face, or the iPad's own Screen Recording picked as a file; the
  computer's studio sees the upload by itself). They
  trim it, mark chapters and upload it in resumable pieces; others watch it,
  mark it helpful or report it (three reports hide it). Files live on the
  server's disk (`EXPLAIN_DIR`, default `data/explain`, git-ignored), never in
  the database; quotas `EXPLAIN_MAX_MB` (300), `EXPLAIN_USER_MB` (2048),
  `EXPLAIN_TOTAL_GB` (8). Trim and chapters are numbers the player honours:
  nothing is re-encoded. On a question, videos wait until it has been tried.
- **GATE past questions and report** (owner's ask, 2026-12): `/gate/pyqs`
  (`pages/gate/GatePyqsPage.tsx`) is the one way in to past questions: a
  search, four shortcuts (not tried, got wrong, saved, due), and three ways to
  browse (by subject → topic, by paper with Practise or Mock, by kind). It has
  its own Dock item, "GATE PYQs" (Dock settings v8 adds it beside GATE once).
  `/gate/report` (`pages/gate/GateReportPage.tsx`) says what is strong, what
  needs work and where the next marks are; its rules are in
  `gate/insights/report.ts` (tested in `tests/gate-report.test.js`): a
  subject needs 5 answers and a topic 3 before it is judged; the API's
  accuracy is a percentage, so use `rightShare`. The GATE bar shows every
  section in one row, never a "More" menu (owner's choice, 2026-12): Home,
  Past questions, Tests, Review, Report, Syllabus, Planner, Notebook,
  Lessons (`/gate/lessons`), Leaderboard. Pages inside a section light its tab instead of
  having one (`also` in `gate/shell/nav.ts`): practice → Past questions, the
  full mock → Tests, analytics → Report, the daily question → Home.
- **Mocks by subject and topic** (owner, 2026-12-22; GATE → Tests → Build a mock,
  the page `/gate/tests/build`, `pages/gate/ink/GateBuildInk.tsx`, never a side sheet: owner, rules in `builderRules.ts`, picking in `src/routes/gate-me.js`):
  every question has a subject and a topic of it, ids from `subjects.CSE` in
  `src/gate/questions.json`. Our own mock questions are one file per mock in `src/gate/mocks/`
  (its README has the shape), never in `questions.json`: `bank.questions` and `bank.papers` are past
  papers only, mocks are `bank.mockQuestions` / `bank.mockPapers` (`mock: true`), and `byId` finds both.
  A label for a question uses `paperLabel`, which never calls a mock question a past one.
- **Predicted GATE 2027 mocks** (owner, 2026-12-22; GATE → Tests → Predicted mocks, `pages/gate/ink/PredictedMocks.tsx`,
  guide `docs/gate/PREDICTED.md`): three best predictions (`pred-2027-1..3`, `kind: "best"`, copied in by `best.mjs`)
  and 100 full mocks (`pred-2027-m001…`, `kind: "mock"`). Never edit a mock file by hand: correct its question pattern in
  `scripts/gate/predicted/families/` and run `node --no-warnings scripts/gate/predicted/build.mjs 100 --c`. A whole paper
  is found with `findPaper` (`src/routes/gate.js`), past or mock. Always called predicted: never promise questions or a score.
- **One report for every mock** (owner, 2026-12-22; `client/src/gate/report/`, research
  `docs/redesign/polish/research/gate-mock-screens.md`): built tests (`t_…`) and whole papers (`pa_…`) both open
  `/gate/tests/<id>`; add to `MockReport.tsx`, never a second report. The exam console (`gate/cbt/CbtConsole.tsx`,
  `cbt-*` classes) is shared with hosted contests. Screenshot it at 360 px after any change to its top bar or footer.
- **Question bank and related questions** (`src/gate/notes-bank.js`,
  `gate/notes/QuestionBank.tsx`, `RelatedQuestions.tsx`): a notes subject's
  page has a Questions tab (`?view=questions`, `&q=` searches, ids too) with
  every worked example, practice question and linked PYQ of its lessons. Under
  each of them, and under a past question's solution on GATE practice, a
  "Related questions" fold links the other kinds (concept tags plus TF-IDF;
  `GET /api/gate/notes/:subject/bank/related`, `/api/gate/questions/:id/related`).
  Answer keys of practice questions get a second opinion from two free models:
  `scripts/gate-notes/second-solve.mjs` (a report is a reason to re-check by
  hand, never to change a key automatically).
- **Search** uses one field style, the "ledger line" (`styles/search.css`,
  `SearchInput`, `SearchCombobox`; `variant="bar"` is the top bar's pill): a
  hairline, an italic serif hint, an ink line drawn on focus. Keep text around
  search bars to a minimum. Lessons, subjects and skills are found through one
  index, `lib/lessonSearch.ts` (top bar, ⌘K palette).
- **Subject pages** (`/courses/<subject>`) open on **Lessons** (`SubjectBook.tsx`:
  the written chapters or DSA chapters, each one click from the reader, never locked);
  Questions (written subjects), Skills, Plan and Leaderboard are tabs. The
  subject's own chapter web (`components/courses/SubjectWeb.tsx`) sits above
  them and replaces the old skill tree (`?view=tree` lands on Lessons); the
  hero links Search questions and Past GATE questions. Nothing shows a lock.
- **Addresses** (Courses folds in Learn and the GATE notes, 2026-12): a
  subject `/courses/<id>`, a written lesson `/courses/<id>/<lesson>`, a skill
  `/courses/<id>/skill/<node>`, DSA lessons `/courses/dsa/<topic>/<page>`.
  Build them with `subjectHref` (`components/nexus/course.ts`), `NOTES_ROUTES`
  and `topicBase`; never write `/learn/…` or `/gate/notes/…` again. Those old
  addresses only redirect (`Moved` in `App.tsx`, keeping `?query` and `#hash`);
  the AI and language courses stay under `/learn/ai-courses` and
  `/learn/languages`. The Nexus folded into Courses (2026-12): its tree is the
  Courses map, its ranks the Courses "Ranks" tab (`pages/courses/RanksView.tsx`);
  `/nexus` redirects there (`NexusMoved` in `App.tsx`). GATE (past papers,
  mocks, review) is a Dock icon and a nav item again (Dock settings v7 gives
  existing users the GATE pin in place of the old Nexus one).
- **Courses** (`/courses`, plan in `docs/courses/PLAN.md`): one map of every
  subject → chapter → lesson. `scripts/courses/build-tree.mjs` (`npm run
  courses:tree`) builds `content/courses/_tree.json` from the subject maps, the
  written notes and the DSA syllabus; links come from real `requires` and
  lesson prerequisites, cut by transitive reduction, laid out with dagre (MIT)
  at build time; `tests/courses-tree.test.js` fails while it is stale. Subject
  links are only the reviewed prerequisites in `content/courses/prereqs.json`
  (each with its reason; no cycles, checked by the test), never derived from
  loose concept references. Subjects are grouped into clusters (their streams,
  with a line each in `content/nexus/_streams.json`), each laid out on its own
  and packed foundations-first; a cluster's outline shows only while all its
  subjects are in place, and Reset restores every box and the view. Course
  tracks (`content/courses/tracks.json`: GATE CSE, GATE DA) belong to GATE:
  GATE → Lessons (`/gate/lessons`, `pages/gate/GateLessonsPage.tsx`) lists the
  chosen paper's subjects with progress, chapters, the next lesson and each
  subject's past questions, and its Map view (`?view=map`) is the Courses map
  cut down to that paper (`components/courses/subsetTree.ts`: the paper's
  subjects and the reviewed links between them, laid out again with dagre;
  a map without clusters opens fitted to the frame); Courses has no GATE filter (owner, 2026-12), and an
  old `/courses?track=gate-…` link opens GATE → Lessons on that paper. A subject with written lessons counts progress in lessons. Served by
  `GET /api/courses/tree`. The page (`pages/CoursesPage.tsx`,
  `components/courses/`) draws it with React Flow on a bounded plane (boxes
  drag but never leave it), each subject carrying its own small chapter web
  (`MiniWeb`), lit as chapters are finished; never locked. The list view is the
  same tree as an outline and the phone default; Tutorials and Guided paths
  (from the old Learn page) are its other tabs.
- **Voice and the Action Graph** (`client/src/voice/`, plan in
  `docs/voice/BLUEPRINT.md`): every site action lives in one registry. A page
  offers its own with `useVoiceAction({ id, title, say: { en, hi }, args, risk,
  run })`; the ⌘K palette, the shortcut sheet and voice commands all read it.
  The mic (top bar) uses the browser's free speech recognition plus the
  rule matcher (`voice/actions/match.ts`, test set
  `docs/voice/tests/commands.json`, ≥ 95%, and `tests/voice-commands-corpus.test.js`: questions never fire orders, no real GATE sentence fires a command; after adding commands or much new material, run `node scripts/voice/build-real-words.mjs`); irreversible actions need a
  spoken or tapped confirm. **Scene Voice** (`voice/scene/`): with an animation
  on screen, the mic drives it — "swap pe ruko", "go to when low equals high",
  "what if sorted", "why did i become 4", "mid kya hai", predict mode. Every
  answer comes from the recorded frames (step ids, notes, vars, pointers),
  never a model (test set `docs/voice/tests/scene.json`). Name steps with the
  event words (`swap`, `cmp`, `found`, `push`, `pop`…) so students can jump to
  them. Keep every control's accessible name containing
  its visible text (`npm run voice:names`). After changing voice or the teacher, run the browser sweep
  (`scripts/voice/sweep/sweep.cjs`, steps at its top; and `teacher-talk.cjs` and `teacher-studio.cjs` beside it for how she listens and speaks, and the Teacher studio at `/teacher`). **Guru** (`src/voice/guru.js`,
  `POST /api/voice/guru`): a spoken sentence that is not a command goes to
  the tutor, which follows `docs/voice/GURU_SPEC.md` — hints climb a ladder
  (1–6) while a question is unsolved, the Leak Guard blocks option letters,
  final numbers and code (one stricter retry, then a safe canned hint),
  off-topic and live-exam turns get a rule reply. It walks only free
  providers (Admin → AI models, `features.tutor` first) and fails over; if
  all fail it answers from the verified solution or says it can't, never
  guesses. Hint mode (`mode: 'hint'`, `target: { kind, id }`, no text = next
  rung) feeds the "Stuck?" strip: rungs given today are kept per member and
  item (`src/voice/hints.js`, India's day; `GET /api/voice/guru/ladder`),
  each named (Nudge … Verified solution), with cites only to our own lesson
  sections from the notes' coverage map (`src/voice/cites.js`; never worked
  examples or the "GATE questions" section). **Code by voice** (`voice/code/`, lane C, no AI): with a code
  editor in use the mic edits it — "line 12 pe jao", "rename i to j" (skips
  strings, comments and fields), "for loop 0 se n tak" (written in the
  editor's language), "read line 5", "read my code", "undo"; each edit is one
  undo step and is outlined. Test set `docs/voice/tests/code.json`. On the
  Solve page "run" runs and "submit" asks to confirm. **Build mode**
  (`voice/code/build.ts`, `BuildSheet.tsx`, `src/voice/build.js`): "translate
  to python" rewrites the student's own code line for line (bugs kept) any
  time; any other change ("make it iterative") only after the server sees
  Accepted. The result is run on the examples (a translation must print what
  the original prints), retried with the failing case up to 3 times, and
  shown as a diff; nothing enters the editor until "Use this code" (one undo
  step). **Explain-back** (`voice/explain/`, `src/voice/explain.js`, tables
  `voice_explain`, `voice_hint_log`): after Accepted, explain the solution
  aloud or typed and trace one random small test by hand. The trace is
  checked exactly; a free model scores a five-part rubric and every point must
  quote the student's words. Guru stays quiet during it; a pass counts towards
  the DSA Nexus (like one more solve in the problem's skills, once per
  problem) only when no Guru help on that problem in the day before. **Mirror Run**
  (`voice/mirror/`, under every lesson animation, or say "mirror run"): the
  student says an approach, `POST /api/voice/pseudo` writes it as pseudocode
  exactly as said (never fixed), and `pseudo.ts` (a small interpreter, no
  eval) runs it on the lesson's input; `compare.ts` lines it up with the
  lesson's frames by variable values and asks one question at the first
  difference. Typing the steps needs no AI. **Listen** (`components/reader/ReadAloud.tsx`)
  follows the voice word by word (`wordTrack.ts`, CSS highlight `nr-word`)
  and answers "padh ke sunao" / "stop reading". **The exam console** has its
  own mic (`VoiceButton layer="top"`) and voice actions ("B chuno", "answer 42.5" or "minus do point paanch"
  on numerical questions (`voice/actions/number.ts`), "save and next", "question 12", "mark for review"; Guru gives no hints in a test).
  Alt+M opens the top mic anywhere. **Training data** rules are in
  `docs/voice/TRAINING.md`: our solutions and lessons were drafted with AI
  agents, so they are lookup material only, never training data; the
  data script accepts only open-licence teacher models. **Guru on the device** (`voice/brain/`, Settings → Voice): opt-in
  download of base Qwen3.5 (S/M/L by the device's GPU, `tiers.ts`) run in a
  Web Worker on WebGPU only (WebAssembly measured far too slow); the server
  decides per turn (`/api/voice/guru/plan`, `localAllowed`): unsolved
  questions, Explain-back and tests never run on a device, so answer keys
  stay on the server. The voice feature never calls a paid service
  (`tests/voice-zero-spend.test.js`).
- **Voice recognition** (Admin → Voice recognition, `src/voice/stt.js`,
  `components/admin/console/ink/VoiceInk.tsx`, client `voice/capture.ts` used by
  `listenOnce` in `voice/speech.ts`): a chain of speech-to-text services for
  Indian speech (default order Sarvam, Google, ElevenLabs Scribe, Groq Whisper,
  Deepgram, Azure, plus any Whisper-compatible server), each with its free
  limits; the chain moves on at 85% of any limit, after an error (rests) or a
  refused key, and falls back to the browser's own recognition, so nothing is
  charged. "Arrange the order automatically" (on by default) starts from the
  published accuracy order and moves services by real results (answers vs
  failures, reported confidence, speed; `voice_stt_stats`). One entry per
  service; more keys go inside it ("Add another person's key", `extraKeys`),
  each from a different person's own account with their agreement (owner name
  required, unique per service; consent ticked), used in turn by each
  account's own limits. One person's several accounts break the terms. Keys sealed, audio never stored, a fair daily
  share per student.
  The only voice file allowed to reach paid-capable hosts, behind free caps
  (`tests/voice-zero-spend.test.js`). Design: `docs/voice/STEP1_EARS_DESIGN.md`.
- **Admin console** (`/admin`, `pages/AdminPage.tsx`, `components/admin/console/ink/`;
  research `docs/redesign/polish/research/admin-premium.md`): a grouped sidebar
  that folds to icons (`[`), ⌘K (sections, members, settings, an `NG-…`
  reference), a bell of what needs someone (`GET /api/admin/attention`,
  `attentionRules.ts`), `?` for the keys. Sections are listed once in `SECTIONS`
  and **each loads on its own** (the `load` map): never import a section
  directly into the page. One width for every section; a part of a page is a
  card (`cards-ink.css`: `aci-card`, `aci-tablecard`, `aci-strip`, one search
  field), so a section's own CSS says only what is its own, under its own
  class prefix. **Dashboard** (`src/admin-insights.js`): 7, 30 or 90 days
  against the same time before, weekly retention, new members, subjects;
  answers are cached (1 and 10 minutes) and hold no names. **Device errors**
  (`/admin/errors`, `src/device-errors.js`): crashes on members' devices grouped
  into issues; Mark as fixed, Ignore; a fixed one that is reported again comes
  back by itself; also at the top of Server health. **Users**: views as tabs
  (`VIEWS` in `users.ts`, own ones saved on the device), row selection and bulk
  actions (each calls the same per-user endpoint, so guards and the audit log
  still apply), CSV export (audited, formulas defused); a member opens in
  `MemberSheet.tsx`. The owner can sign everyone out in Server health with a
  typed confirmation.
- **AI models** are chosen in Admin → AI models (`src/ai/settings.js`): any
  OpenAI-compatible provider, keys sealed at rest, a model per slot and per
  feature. The GROQ_* environment applies when nothing is chosen.

## Content authoring

- **Every lesson follows the teaching flow** (owner, 2026-12-24; `docs/teaching/FLOW.md`): a real problem, why the
  idea came, the words needed, the picture, one example by hand, and only then the algorithm, formula or question.
  Points, not paragraphs, but never terse. Improve what exists, don't rewrite it. Blocks `why`, `terms`, `world`
  (DSA and notes); a finished chapter sets `flow: true` and is then checked (`check-learn.mjs`,
  `scripts/gate-notes/flow-check.mjs`). It outranks the subject guides on openings and word limits.

- **Learn**: algorithms are written with `trace()`/`Tracer`, using
  `t.step(stepId, note, vars)`, and code lines are tagged `// @step`. Views are
  array, list, tree, graph, hash, grid, stack, queue and meter. Every
  editorial needs the headings `## Intuition`, `## Approach` and
  `## Complexity`; `## Why it works` and `## Pitfalls` are encouraged. Every
  problem has solutions in all five languages. See `client/src/learn/AUTHORING.md`.
- **GATE**: see `docs/gate/AUTHORING_QUICK.md` and `docs/gate/SOLUTION_AUTHORING.md`.
  Check every solution against the official paper.
  Questions and solutions must display cleanly: `node scripts/gate/audit-render.mjs --solutions`
  (also a test) finds raw LaTeX, stray `$` and maths KaTeX can't render. Write a
  literal dollar (the parser end marker) as `\$`, blanks as `\_\_\_`. A key of
  `MTA` means marks to all (dropped, or no option is correct): everyone gets the
  marks. Correct a question through `src/gate/fixes/<paper>.json`, one entry per field.
  Official keys from 2011 on (not 2015) are in `src/gate/official-keys/`; after changing an
  answer run `node scripts/gate/official-keys.mjs check`, then `sync`.
- **Knowledge base** (`docs/kb/README.md`): every subject is one store with two
  views, the complete course and the GATE course. GATE means the official
  syllabus (`content/syllabus/<exam>.json`); a Nexus concept that teaches an
  item lists it in `syllabus` ("gate-cs:os.ipc"), and a classified subject sets
  `gate.syllabus`. `npm run nexus:check` fails while a classified section has
  an item no concept teaches. New subjects are written from open sources and
  the question bank, not from third-party handwritten notes.
- **GATE notes subjects** (lessons, animations, Live Labs, PYQ mapping, Nexus
  links) are built with the binding pipeline in `docs/gate/notes-pipeline/`
  (`README.md`, `animations.md`, one file per subject). Digital Logic is the
  bar. The reference notes PDFs are third-party: they live in a private repo,
  never in this one.
- **GATE Theory of Computation** (`content/gate-notes/toc/`; 42 lessons, 2026-12) opens every lesson
  with a real situation and why the idea exists, then teaches each topic by its categories of problems, each
  with one animated figure. The opening stories are written in `_checks/toc/chNN_stories.py` (drawn by
  `_scenes.py`, run with `--write`), never by hand. Every chapter meets `docs/gate/toc/BENCHMARK.md`, partly measured by
  `node scripts/gate-notes/toc-benchmark.mjs` (also a test). Automata are drawn with `:::machine`
  (`docs/ui/automata.md`), regular expressions and linear grammars with `:::regex`
  (`docs/ui/regex-figures.md`), strings and languages with `:::strings` (`docs/ui/strings-figures.md`);
  answers and state counts are worked out by `_checks/toc/`, never typed. Other machines and tables are
  `:::machine` files with a `kind`, one guide each in `docs/ui/` (`constructions`, `grammars`, `pushdown`,
  `turing`, `decide`, `revision-figures`). `:::mock` is a timed test any notes subject can use. After adding or
  renaming a `:::trick`, run `python3 content/gate-notes/_checks/toc/ch11_trick_page.py --write`.
  Job book, the split into parallel parts and the shared-file rules: `docs/gate/notes-pipeline/toc.md`;
  every category and its past questions: `docs/gate/toc/OUTLINE.md`.
- **GATE Compiler Design** (`content/gate-notes/cd/`; 43 lessons, 14 chapters, 2026-12) follows the TOC course's bar. Job book
  `docs/gate/notes-pipeline/cd.md`, outline `docs/gate/cd/OUTLINE.md`, figures `docs/ui/compiler-figures.md` (one shell,
  one views file per chapter in `client/src/motion/compiler/views/`; the parser engine is `compiler/grammar.ts`). Figures
  named by a `_checks/cd/_figsNN.py` are written by it, never by hand; after adding or renaming a `:::trick`, run
  `python3 content/gate-notes/_checks/cd/ch14_trick_page.py --write`.
- **GATE Computer Networks** (`content/gate-notes/cn/`; 72 lessons, 15 chapters, 2026-12) follows the same bar plus the teaching
  flow (`docs/gate/cn/TEACHING.md`). Job book `docs/gate/notes-pipeline/cn.md`, outline `docs/gate/cn/OUTLINE.md`. Every figure is
  drawn from a **view** in `client/src/motion/network/` (one views file per topic; panels do the layout; guide
  `docs/ui/network-figures.md`), whose numbers come from `network/rules/`, compared with `_checks/cn/`. Every formula stands in the
  ledger `docs/gate/cn/formulas/NN.json` with its derivation and a worked example (`_checks/cn/formulas.py`). `:::formulas{#id}` and
  `:::tricks{#id}` draw the sheets of a whole subject from the lessons, so nothing is typed twice. The last chapter's
  scene runs the whole syllabus as 23 acts on one network; the course home's map is view `course/map` (step = chapter number).
- **GATE Databases** (`content/gate-notes/dbms/`; 2026-12; 87 GATE lessons in 15 chapters, 16 of them shared from SQL; extra chapters 16 up, `scope: beyond`) follows the CN course's bar. The owner's brief, parts and shared-file
  rules `docs/gate/notes-pipeline/dbms.md`, outline `docs/gate/dbms/OUTLINE.md`, model lesson `files-to-databases`. Figures are views in `client/src/motion/database/` on the network stage
  (`docs/ui/database-figures.md`): rows that move, ER, B+ trees, operator trees, schedules, dependencies. One train booking database for every example
  (`client/src/sql/data/railway.sql`, run by `scripts/gate-notes/railway.mjs`). SQL is not written there: chapter 6 is the subject `sql`. Panel names are shared by all courses on the network stage: pick a free one.
- **SQL course and editor** (`content/gate-notes/sql/`; 61 lessons, 15 chapters, 2026-12). Job book and parts
  `docs/gate/notes-pipeline/sql.md`, outline `docs/gate/sql/OUTLINE.md`, figures, live queries and problems `docs/ui/sql-figures.md`.
  **Never type a result**: PostgreSQL (PGlite, in `client/src/sql/`) answers every figure (`kind: "sql"`), every `:::sql` query and every problem
  (`problems.json`, shown with `:::solve`) while the notes are built (`scripts/gate-notes/sql.mjs`), and proves that each solution passes and each
  listed wrong answer fails. The same database runs in the reader's browser (`/learn/sql-editor`); “How it runs” (`motion/sql/lens.ts`) draws any SELECT.
  A `::::mock` test may hold `:::solve` problems (company style, chapter 15). The course page's figure is `motion/sql/course.ts`; after a change run `scripts/gate-notes/sql-course-map.mjs`.
  A notes chapter can show lessons of another subject (`"shared"` in its `_meta.json`, `notes-pipeline/README.md` §2): DBMS chapter 6 is SQL lessons.
- **GATE Computer Organisation** (`content/gate-notes/coa/`; GATE part is chapters 1–12, 2026-12; the extra part, how computers evolved, is chapters 13 up, `scope: beyond`, outline `docs/gate/coa/BEYOND.md`). Job book and parts
  `docs/gate/notes-pipeline/coa.md`, outline `docs/gate/coa/OUTLINE.md`, figures `docs/ui/computer-figures.md`. Circuits and block diagrams are **live**: the reader
  taps switches and runs own programs on N16, the course's one machine (`client/src/motion/computer/rules/n16.ts`, second engine `_checks/coa/_n16.py`). The model
  lesson is `instruction-cycle`. The board pictures are rendered by `scripts/coa/boards.mjs` (`--check` says which are missing); a figure that is a scaled scene
  of pictures carries `data-zoom-skip`, or the reader's enlarge button lands outside the page.
- **Live 3D (owner, 2026-12-29: no ready-made pictures or films where a thing can be drawn live).** Real-time 3D figures stand on
  `client/src/motion/three/` (guide `docs/ui/live-3d.md`); the model is lesson `open-a-laptop`: the reader's own program runs while they
  zoom from a laptop to one transistor (`client/src/motion/computer/live/`).
- **GATE Operating Systems** (`content/gate-notes/os/`) is getting one live figure per lesson that the reader changes and runs (all seven chapters are done, and chapter 8 runs the whole system: one computer, opened, with the reader's own program;
  2026-12). Plan, order of work and how a figure is made: `docs/gate/os/LIVE.md`. Figures are kind `"system"` (`client/src/motion/system/`): a rule in `rules/` with a second
  engine in `content/gate-notes/_checks/os/`, and one views file per topic. The recorded animations, questions and text stay. Lesson `round-robin` also has Hindi and Hinglish copies
  in `_i18n/`, which must keep the same blocks in the same order.
- **GATE Digital Logic** (`content/gate-notes/dl/`) is getting live circuits that the reader works and zooms into: circuit, gate, smaller gates, transistors, silicon (all seven chapters
  and the closing scene, lesson `door-lock`, are done; 2026-12). Plan for all 41 lessons and the order of work: `docs/gate/dl/LIVE.md`. Figures are kind `"chip"` (`client/src/motion/chip/`, guide `docs/ui/chip-figures.md`): a file
  gives only a formula, a truth table or the name of a board of blocks (`parts.ts`), and the logic, the wires, the delays and the inside of every gate are worked out. ROM, PLA and PAL are kind `"planes"` in the same folder; pattern finders, equal states and the clock edge are `"detector"`, `"twins"` and `"edge"`, the tabular method is `"tabular"`, numbers in bits (wheels, readings, floats, codes, Booth) are `"number"`; memory chips, converters and voltages are `"bench"`. A Karnaugh map (`cells`) builds its circuit from the groups the reader draws. The recorded animations, questions and text stay.
- **GATE Discrete Mathematics** (`content/gate-notes/dm/`) is getting figures in which the reader looks for the world that breaks a claim, and its missing lessons, chapter by chapter
  (chapters 1 to 5 and 8, 24 lessons, are done, 2026-12). Plan for all 33 and the order of work: `docs/gate/dm/LIVE.md`. Figures are kind `"logic"` and, for "for all" and
  "there exists", a 3D board of pieces, kind `"world"` (`client/src/motion/logic/`, guide `docs/ui/logic-figures.md`); sets, relations, functions, induction, orders and lattices are kind
  `"discrete"` (`client/src/motion/sets/`, guide `docs/ui/sets-figures.md`); operations, groups and rings are kind `"group"` (`client/src/motion/groups/`, guide `docs/ui/group-figures.md`); graphs are kind `"graph"` (`client/src/motion/graphs/`, guide `docs/ui/graph-figures.md`). `"answer": "never"` is only for what is proved impossible.
- In TypeScript template strings, escape math backslashes (`\\infty`).

## Hive (moved out)

Hive, the multi-agent AI workspace, is no longer part of Nexora. It runs as
its own app from the `Gurudeep306/hivedev` repository; its guide and history
moved there (`docs/hive/`). Nexora keeps only:

- `src/vault.js`, the encryption for stored secrets (provider keys, tokens,
  service credentials). Its key comes from `HIVE_SECRET`: the name is
  historical, and changing it makes every stored secret unreadable.
- The `hive` database store (`hive_*` tables), left in place so its data is
  not lost. Nothing in Nexora reads or writes it.

## Where things stand

- Done: the landing and login redesign; the DSA course chapters published so
  far; the GATE platform (practice, review, tests, notes, figures); Nexus;
the model farm.
  (Hive, built here earlier, now runs as its own app.)
- **Voice tutor (built through Phase 3; Phases 4–6 planned):** "NexoraGuru Voice" — talk to the
  whole site in English, Hindi and Hinglish, Scene Voice (talk to the
  animations), Mirror Run (your spoken algorithm animated, bugs included), the
  Guru tutor with a code-level Leak Guard, and the founder's AI voice on
  lessons. The blueprint, defaults and phases are in `docs/voice/BLUEPRINT.md`,
  with the research in `docs/voice/research/`. Training data must not come
  from closed models' outputs (their terms forbid it).
- **Programming languages course (being rebuilt):** the plan and the quality
  bar are `docs/languages/PLAN.md`, the split into parts `docs/languages/PARTS.md`;
  take a part from there. `/learn/languages`, one
  course for C, C++, Java, Python, JavaScript, Go and Rust: a shared path, then
  a track per language (OOP and the library live there). **How to write a stop:
  `client/src/learn/content/languages/AUTHORING.md`, with `pl-loops` as the
  example**: shared pages name things by id, `in/<language>.ts` holds
  everything in one language, and the blocks are watch, syntax,
  predict, break it, arrange, make, bridge. Every page also earns its idea first: a real problem
  told as a small animation (`stories.ts`), `reason` (the questions that lead to the idea) and `tries` (more examples,
  worked); the first page of a stage or track has an `opening`. `verify.mjs --shape --strict` checks them and the length. The second format (`format: 2` in `meta.ts`; animations ask once, tap the wrong line, known mistakes get a reply) is what every topic is brought to. Folders are
  found by name; the order is in `path/` and `tracks/`. Topics without an
  `in/` folder are in the old format and keep working (old spec
  `docs/languages/README.md`). Every lab is compiled, run and compared byte
  for byte by `node scripts/languages/verify.mjs <topic>` (CI job "Languages
  course labs"; a lab that compiles with warnings fails). `scripts/languages/first-screen.cjs <topic>`
  opens every page: picture, sentence and buttons on the first screen, text in pictures never under 11 px. Every folder with
  an `in/` is in the new format (a lab's `stdin` is fed to every language); labs share `prog` from `languages/prog.ts` (write a backtick inside one as `${BT}`); `t.array(…, { dense: true })` gives narrow cells for bits and digits. One topic per pull request.
  Its home (`pages/learn-ink/InkLanguages.tsx`, a page per language beside it)
  reads the path from the registry. "Your next language" compares 44 small jobs
  (`pages/learn-ink/languages/compare-data.ts`): never type a result there
  unless it ran; `node --experimental-strip-types scripts/languages/compare/verify.mjs`
  runs them all and writes the fixture its test reads.
  A language's cheat sheet (`?view=sheet`) is made from the lessons' syntax cards; never write one by hand.
  Checkpoints show on the home when their files exist (`languages/parts.ts`). **Keep it** (`src/learn/keep.js`, card
  `languages/keep/`) brings back up to five missed things a day; **Lesson health** (Admin, `src/learn/health.js`) shows
  staff where students go wrong, as counts, never names, and only from ten students on. Both read `learn_answers`: a
  block that asks something reports it with `useAnswered()` (`learn/ui/pl/packs.tsx`).
  **A practice set** (`languages/practice/<topic>/`, its `README.md` says how to write one) is four judged programs under a
  stop's last page: two like the lesson, one mixed with an earlier stop, one hard. The reader, Lesson health and
  `verify.mjs practice/<topic>` find it by its folder.
  **A stage's checkpoint** (`languages/checkpoints/<stage>/`, its `README.md` says how to write one) is one program
  built in four judged steps and *Prove it*, ten questions in two forms and two programs. No answer is typed in on trust:
  `verify.mjs checkpoint/<stage>` runs every question, step and known mistake in every language.
- **Jobs (phase 1 being built, pull request 660):** `/jobs` (one centred
  column, filter pills with counts, rows with highlights), each opening on
  its own page (the description in reading order, Apply in a side panel),
  companies with a hiring timeline, a tracker, PSU and government notices
  (staff publish each) and Admin → Jobs. Server `src/jobs/*`,
  `src/routes/jobs.js`; client `client/src/pages/jobs/`; content
  `content/jobs/`. Job data lives in a local file on the server (store
  `jobs`, never Turso; `docs/jobs/research/fetching.md`), technical roles
  only (owner's decision 2026-12-21: job families in `src/jobs/families.js`),
  read by a queue with per-system limits and kept clean by `src/jobs/upkeep.js`
  (expired closed, old deleted, suspicious flagged for Admin → Jobs → Check).
  New openings can post themselves to the owner's Telegram channel
  (`src/jobs/telegram.js`, Admin → Jobs → Telegram; token sealed, filters,
  per-tick and per-day limits, never twice, never an old backlog), each as a
  picture card (`src/jobs/tgcard.js`) with its details; staff also pick any
  job and send it now or on a schedule (also from a job's own page), and
  closed jobs' posts say Closed. A chat assistant on its own free key
  (`src/jobs/tgagent.js`, Telegram tools only, Confirm cards) is the core of
  Admin → Jobs → Telegram and a round button on every Jobs page for staff;
  it can also fetch, find a company's board and import links. Admin → Jobs →
  Import links reads links from CSV, Excel, PDF, Word or text
  (`src/jobs/importer.js`; companies' own job pages only). Experience, level
  and pay readers were checked on 10,611 live openings
  (`tests/jobs-accuracy.test.js`); never guess a unit or a number.
  When a reader in `normalize.js` improves, raise `READER_VERSION`
  (`pipeline.js`): stored openings are read again quietly. Companies are added
  in `content/jobs/companies-overrides.json` (then
  `node scripts/jobs/build-companies.mjs`), with `verify: true` until the live
  server has read them; one feed per job system per company.
  Freshers come first (owner, 2026-12-21): the feed's Early career switch
  (`early=1`, `isEarly` in `src/jobs/feed.js`) and "Early career first" order.
  Freshers (`early=fresher`, `isFresher`; owner, 2026-12-22) holds only what
  someone with no experience can apply to, and "0–1 years" ends by 1: never
  let 1+, 0–2 or 1–3 years into either band again (`inBand`).
  The feed index is rebuilt in slices, at most every 90 s; never rebuild it
  in one synchronous pass or after every fetch (it blocked the live server
  for seconds). Jobs pages are open to visitors without an
  account, even in private mode (`client/src/pages/jobs/guest.ts`, the same
  list in `src/authz/access.js`, `tests/jobs-guest.test.js`).
  What a member keeps (saved searches and followed companies with alerts, the
  skills they know, next steps and reminders) is `src/jobs/member.js`; seen and
  hidden openings stay on the device (`pages/jobs/device.ts`).
  Suggestions while typing, on `/jobs` and in ⌘K, come from `src/jobs/suggest.js`.
  A statement may not join a jobs table with a core one (trackers, reports,
  hand-added rows live in core): match rows with `src/jobs/keys.js`.
  Progress and what is left: `docs/jobs/README.md` §19. Its
  data quality rules (§5.8) are binding: nothing guessed, every fact sourced,
  only sources whose terms allow it. Locally, `DB_PATH=… node
  scripts/jobs/dev-seed.cjs` fills sample openings from made-up `.example`
  companies; never seed real company names with invented jobs. In a build
  container use `NODE_USE_ENV_PROXY=1 JOBS_VIA_PROXY=1` for live fetches.
- **AI courses (planned, not built):** the plan, agent rules, notation, the
  200-topic curriculum and the verified sources are in `docs/ai-courses/`
  (start with its README). Any agent working on AI content follows
  `docs/ai-courses/AGENT_RULES.md`.
- **Nexora Engineering (being built; first lesson published):** shown to
  learners as **"How Software Works"** (line: "From one request to designing
  whole systems"; its Module 11 is "Designing real systems"); every id, file
  name, API route and `/engineering` address keeps the old name. A course on how
  software works end to end (a request through browser, network, server and
  database; systems, debugging, using AI well), taught with live,
  deterministic engines instead of videos. The whole plan is in
  `docs/engineering/`. Built so far: the engines, the views and the lesson
  player (`client/src/engineering/`, `pages/engineering/`; staff see the
  fixture lesson at `/engineering-preview`), the hub `/engineering` (P30,
  `pages/engineering/hub/`: the live panel on the visitor's own request, the
  path of all 17 modules from `content/engineering/curriculum.json`, built by
  `scripts/engineering/build-curriculum.mjs` from `CURRICULUM.md`), module
  pages, interview practice and labs (**hidden since 2026-12-21**, owner's
  call while few lessons are published: `HUB_OPEN = false` in
  `pages/engineering/release.ts` takes it out of the menu, Home, ⌘K, Explore,
  search and the Courses map and shows "coming soon" to everyone but staff;
  set it to true to bring it all back; its browser checks run in
  `.github/workflows/engineering-browser.yml`, beside CI, so a deploy never
  waits for them); visitors without an account may try the hub, the
  labs and lessons 00-00 and 00-01 (`guest.ts`, the same list in
  `src/authz/access.js`), and their device progress joins their account on
  sign-in, graded again (`POST /api/engineering/me/join`), the progress API (`src/routes/engineering.js`, done
  only when earned: every prediction, AI check, the check and one drill), and
  its place in Courses ("How Software Works"), Explore and search, and
  "Ask about this" under the stage (answers from the engine record first, then
  Guru on free models with a Leak Guard and a daily share,
  `POST /api/engineering/ask`; stage controls are voice actions, and a spoken
  question goes to the stage on screen, `voice/ask/active.ts`), and the
  quality rig (P10): the staff lesson studio `/engineering-studio` (every
  lesson: play, edit `en.md` with preview, checker findings, key events, the
  weekly health report and learners' device errors), the lesson runner
  `scripts/engineering/e2e/lesson-run.mjs` (every lesson in light, dark,
  360 px and reduced motion: axe, errors, marked done, approved pictures in
  `tests/engineering-shots/`, smoothness on the phone profile; CI job
  "Engineering lessons in a browser"; a new or changed picture is approved
  by committing it from the run's `engineering-pictures-<shard>` artifact; the job runs in four shards side by side, `lesson-run.mjs --shard i/4`), key
  events per lesson (`key-events.json`; `key-events.mjs --update` after an
  engine change, once the lesson is re-verified), a lesson broken on
  purpose that every check must fail (`tests/fixtures/engineering/broken`,
  never fix it), and the weekly `engineering-health.yml` (its report reaches
  the studio when the `ENG_HEALTH_TOKEN` secret and server variable are set),
  and the Project map (P11, `engines/map/`, README there): tree-sitter reads
  a project's files (JS, TS, TSX, Python) into layers, imports and
  cross-file calls, `impact` says what depends on a file, and `flow` places a
  run's calls on the map (jsrun records parameters since 1.1.0); drawn by
  Nexora Motion's `filemap` (`views/map/`, gallery `?section=map`), with a
  public GitHub project read through `GET /api/engineering/repo` (RISKS R24),
  and Be the system (P40, `engineering/roles/`, README there): the learner
  plays the server (a played host in the Browser model waits for each
  `respond`), the balancer or DNS server (sim's played parts) or the
  database's scheduler; every answer is an action in the record, so a
  role-play replays (a lesson step sets `play: 'server'`; gallery
  `?section=roles`), and the Design Studio (P43, `engineering/studio/`,
  README there; staff page `/engineering-design`): one method in eight
  steps, ten blocks whose every number cites a source (`content/engineering/
  studio/blocks.json`), a run through sim (curve traffic, kill, slow, cut
  off, empty a cache; Little's law checked, results labelled Model), a
  15-rule review, and export to a design document or the Module 14 spec;
  the canvas is Nexora Motion's system kind laid out by ELK in a worker,
  with traffic as moving dots (`traffic`). After a change that alters a
  run, rebuild `node scripts/engineering/studio-records.mjs`. And the code
  design view (P44, `views/CodeDesignView.tsx`, `views/SequenceView.tsx`,
  gallery `?section=design`): a project's classes read from its code in six
  languages (`ProjectMap.design()`), drawn by Nexora Motion's `classes` kind
  (class and object cards, UML ends, ELK layout); jsrun 1.2.0 records
  learner objects, fields and simulated threads (`nexora:threads`, races
  found by field versions), so the classes come alive and a sequence writes
  itself; five design checks (`design/smells.ts`) and the change footprint;
  a Studio server block carries its code and opens it as its classes. After
  a jsrun change, rebuild `node scripts/engineering/design-fixture.mjs`.
  The pilot (P12): lesson 02-01 "Why does refreshing a payment page warn
  you?" is built on the shop (`content/engineering/apps/shop/`, three
  server versions; its copy at `/lab/checkout/` for the real-browser step),
  with Module 2's lab and placement check, and is published
  (`/engineering/02-01-refresh-warning`; the owner approved its bar on
  2026-12-11, and every later lesson is held to it). A new lesson carries
  `"draft": true` until the owner approves it: staff open it at its address;
  everyone else gets "coming soon" and the API answers 404, and lists,
  search and the Courses map leave it out (`LESSON-SPEC.md` §7). Lesson 02-02
  "What is actually inside a request and a response?" is built as a draft.
  Browser 1.3.0 adds the `raw` action (a request typed by hand, sent as
  written; the site's HTTP/1.1 reader `core/h1.ts` refuses a broken one with
  400/408/501/505, `http.reject`, rules `h1-*`), writes Accept and
  Content-Length as the Fetch standard does, and a scene with `compose: true`
  shows the "send your own" editor under the stage. Browser 1.2.0 adds
  the lost answer (`fetch` with `lose: true`: `http.lost`, `fetch.fail`).
  The message view (`views/message/`, view id `message`) writes one HTTP
  exchange as HTTP/1.1 puts it on the wire, in labelled parts, for Module 2.
  The live probes (P29; `engines/wire/README.md`): `/lab/net/dns` streams our
  own iterative DNS lookup from the root servers, `/lab/net/ping` and
  `/lab/net/panel` give the learner's own timings and what was negotiated, and
  the TLS hello reader (`src/engineering/tls-hello.js`) sits behind Caddy's
  layer-4 pass-through at `hello.lab.nexoraguru.in` (`deploy/lab-net/`, set up
  by the owner's one command). The "Engineering live probes" workflow runs
  them weekly against the real internet, three real browsers and the real
  Caddy config; refresh `tests/fixtures/engineering/net/` from its log.
  Seeded variants (P33, `client/src/engineering/variants/`): a check
  question answered `"variant"` is worked out per learner by the lesson's
  `variants.ts`, which runs the engines (02-01's c7 is the example); the same
  seed gives the same variant in the browser and on the server, each check
  try gets a new one, and the checker's rule 16 draws 100 seeds (the tests
  1,000). The daily incident (`/engineering/daily`, cases in
  `content/engineering/daily/`) is one case a day for everyone, the day
  being India's date; answering needs an account, once a day, and a right
  answer adds 10 XP through a trigger on `eng_daily`.
  Any agent working on it:
  1. Reads `docs/engineering/README.md`, `START.md` and
     `phases/README.md` first, then only its own phase file in
     `docs/engineering/phases/` (P00–P46). Before starting a phase, check the open pull requests so two sessions never build the same phase. Work is done one phase per pull
     request, exactly as the phase file says; mark it in the status table in
     `phases/README.md`.
  2. Builds only against the shared shapes in `docs/engineering/CONTRACTS.md`
     (C1–C8). Changing a contract is its own pull request, first.
  3. Holds every module to `UNIVERSITY.md` (a benchmark university course
     per module, a "Go deeper" layer in every lesson, a lab per module).
     Follows `LESSON-SPEC.md` for lessons, `VISUALS.md` and `UX.md` for
     screens, `RISKS.md` for the known risks, and `BUILD-PLAN.md` for pull
     request rules.
  4. Keeps the plan true: a change in behaviour updates the plan file that
     describes it, new ideas go to `IDEAS.md` first, and
     `node scripts/engineering/check-plan.mjs` must pass.
- Ideas not built yet:
  - Fine-tuned Nexora models trained on our own data (GATE solutions,
    animation scenes).
  - A Modal or Kaggle version of the model farm.
  - More DSA chapters to the same depth as the finished ones.
