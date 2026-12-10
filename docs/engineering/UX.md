# Nexora Engineering — the screens

What the learner sees and touches, on a computer and on a phone. Built with
the site's kit (`AGENTS.md`: the calm look, solid boxes, tokens,
`components/sc`, one primary button per screen) inside the site's one reader
(`styles/reader.css`).

## 1. The lesson page on a computer

```
┌───────────────┬──────────────────────────────────────────────┬──────────────┐
│ Lessons       │  Question                                    │ On this page │
│ (folds to a   │  ───────────────────────────────────────     │ (folds)      │
│  strip, "[")  │  text column (--nr-col)                      │              │
│               │                                              │ Progress:    │
│               │  ┌──── the stage (breaks out to --nr-wide) ──┐│ predictions  │
│               │  │ [View tabs: Browser · Wire · Server ·    ││ ●●○          │
│               │  │  Code · Map]          [Live] label       ││ AI check ○   │
│               │  │                                          ││ check ○      │
│               │  │                                          ││ drill ○      │
│               │  │   the view                               ││              │
│               │  │                                          ││              │
│               │  │ ◀ step 4 of 11 ▶   ⟲ time   ⚙ knobs  ? Why ││              │
│               │  └──────────────────────────────────────────┘│              │
│               │  text continues: Explain section…            │              │
└───────────────┴──────────────────────────────────────────────┴──────────────┘
```

- **The stage** is one box that holds the lesson's views. It stays the same
  box all lesson long; text sections above and below change what it shows
  (selecting "Fix 1" sets the stage to that scene). The learner never hunts
  for "the animation".
- **View tabs** show the views this lesson uses; two can be shown side by
  side when the stage is wide enough (Browser and Server; Code and Map).
- **The step bar:** back, step n of N, forward (the only way the story moves,
  `PEDAGOGY.md` §5); the time scrubber; the knobs; "Why?" for the selected
  event; "Ask about this".
- **Labels** (Live, Recorded, Model) sit on the stage's top edge, always
  visible.
- **A prediction** appears as a solid box in the text column with the stage
  paused at the moment in question; choosing an option runs the stage and
  opens the reason under the chosen option.

## 2. The lesson page on a phone (360 px and up)

```
┌──────────────────────────┐
│ ← Lessons     02-01  ⋯   │
│ Question text…           │
│ ┌──────────────────────┐ │
│ │ [Browser|Server|Code]│ │  one view at a time, swipe between them
│ │   the view           │ │
│ │ ◀ 4/11 ▶   ? Why  ⚙  │ │
│ └──────────────────────┘ │
│ Explain text…            │
└──────────────────────────┘
```

- One view at a time, tabs and swipe; the Code pane opens as a sheet from
  the bottom over the view, so a line and its effect can be seen together.
- The stage does not stick: with two views it is taller than most windows
  (measured in P08, about 1,100 px at 1440 px wide), so a sticky stage would
  hide the text. Instead every step that uses it has a "See it on the stage"
  button that scrolls back to it, on every screen size (`RISKS.md` R49).
- Every control is at least 44×44 px; no hover-only actions.

## 3. The Why chain

Selecting an event and pressing "Why?" opens a narrow panel beside the
stage (a bottom sheet on phones) listing the chain, newest first:

```
Why did the browser ask before resending?
  ← the request was a POST                      (event 7)   [show]
  ← the form's method is POST                   (server.js:8) [show]
  ← POST is not a safe method                   RFC 9110 §9.2.1
```

Each link has "show", which moves the stage to that event or line.

A chain ends at a line of code, a rule with its source, or, when the engines
recorded nothing earlier, the learner's own action ("You did this", with
"show"); it never invents a link (`RISKS.md` R48). "Show" moves the stage but
keeps the question open. With no event selected, "Why?" asks about the last
event of the step on screen.

## 4. The Project map

Files as solid boxes grouped into layer bands, imports as quiet lines, the
live path as the accent colour moving file to file. Selecting a file opens
its card (job, offers, used by). "What breaks if I change this?" lights the
dependents. On phones the map becomes a list of layers, each opening to its
files, with the live path shown as a numbered list of hops.

## 5. Accessibility (WCAG 2.2 AA, plus the motion criterion from AAA)

- **Pause, Stop, Hide (2.2.2):** nothing in the course moves for more than
  five seconds on its own without a visible pause; lesson stories never
  autoplay (they are learner-paced).
- **Animation from interactions (2.3.3):** with reduced motion on, views
  change state without movement (cross-fade or instant), and nothing
  meaningful is lost; the site's `prefers-reduced-motion` rule.
- **Keyboard:** every event in every view can be reached and selected with
  the keyboard (arrow keys move between events, Enter selects, "W" opens
  Why); focus is always visible. Single-key shortcuts work only while the
  stage has focus, so they never fire while typing or for screen-reader users
  elsewhere on the page (WCAG 2.1.4, Character Key Shortcuts).
- **Screen readers:** each view's step list (`ENGINES.md`, views) is the
  accessible version, kept in step with the picture and announced politely
  when the step changes.
- **Time limits are adjustable (WCAG 2.2.1):** practice interviews and
  timed modes let the learner extend the time or turn the timer off; in class
  tests, the teacher can grant individual students extra time. Only a test
  the teacher marks as timed keeps its limit, and the page says so before it
  starts.
- **Colour is never the only signal:** state uses an icon and a word as
  well as colour (blocked, cached, sent).
- Checked by axe in the Playwright lesson run (0 violations) and by a
  keyboard-only pass in each lesson's review.

## 6. Languages and scripts

- Fonts: the site's faces plus Noto families for other scripts (Devanagari,
  Tamil, Telugu, Bengali and so on), subset and loaded only for the chosen
  language.
- Views measure label widths with the real font after it loads, so labels in
  any script fit their boxes; long labels wrap, using `Intl.Segmenter` to
  find word boundaries (some scripts have no spaces).
- Layout uses logical properties throughout, ready for right-to-left
  scripts.

## 7. Speed on the devices our learners have

Most of our learners are on mid-range and low-end Android phones on mobile
data, where JavaScript costs more to start than on a laptop. Budgets (checked
in CI with a mid-range phone profile and throttled 4G; the exact numbers are
set from spike S9's measurements):

- The lesson page (player, text, first view) stays within the budget set from
  S9, and is interactive within 2 seconds.
- Engines load only when the lesson needs them, and each lesson shows its
  one-time download size before a large engine loads ("This lesson downloads
  3.5 MB once"), then keeps it for next time.
- With the browser's data-saver setting on, large engines wait for a tap.

**The budgets (set from S9, 2026-12-08; `RISKS.md` R17).** CI measures with
Lighthouse's mobile preset and devtools throttling: CPU 4× slower, 150 ms
round trip, 1.6 Mbit/s, which comes to 562.5 ms per request.

| What | Budget | Measured basis |
|---|---|---|
| Requests in a row before the first view works | at most 2 (the page, then one file) | 2 in a row: interactive 1.24–1.33 s; 3 in a row: 2.39–2.47 s, same bytes |
| Bytes the first view needs (HTML, script, styles, brotli) | 100 KB | 68.4 KB measured at 1.3 s; the other 30 KB costs about 0.17 s at this profile's 1.47 Mbit/s |
| Interactive | 2 s | as above |
| Total blocking time | 200 ms (Lighthouse's "good" limit) | 0 ms for the stub |
| JavaScript memory, lesson page alone | 20 MB | stub 4 MB; today's DSA lesson page 14 MB |
| Step engine (jsrun), after Run | shown as "loading" within 0.1 s, ready about 4 s later on this profile | 248,045 bytes, ready and a 10,897-step run done in 3.7–4.5 s |
| Real Postgres (PGlite), data lessons only | size shown first ("This lesson downloads 3.9 MB once"), then loads only after a tap | 3,939,476 bytes; ready in 26.1–26.5 s on this profile; 73–215 MB of JavaScript memory once started (73 MB on every slowed run, 215 MB on the two full-speed runs) |
| Project map parser, with the map only | one grammar per language the project uses | runtime plus four grammars 376,166 bytes; 200 files read in 4.2–4.8 s on this profile |

Today's site frame does not fit these budgets (`RISKS.md` R41). Until the
owner decides how lesson pages load, CI measures the lesson's own critical
path, and reports the frame's cost beside it.
