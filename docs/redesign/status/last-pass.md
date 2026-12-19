# The last Ink pass (parts A–D): status

The four parts left after phases 8, 11, 12d, 12e and 12f (2026-12-18). Ink only: every change is
under `:root[data-ui='ink']` or chosen with `useInk()`, so members see no change until phase 13
(the flip, which needs the owner's yes).

| Part | What | Pull request | State |
|---|---|---|---|
| A | Notes lessons: practice questions in the question kit's Ink look (03 §A8), past questions' header buttons, figures, worked solutions, "Learn this", the reader's phone Back | #568 | merged |
| B | DSA lessons: the animation player in the figure grammar (03 §G2; the Solve dry run shares it), code tabs (§A10), lesson blocks, checks, the question bank, "being written" | #571 | merged |
| C | Engineering pages and the staff 3D lab: lesson boxes, Go deeper, Design Studio, Lesson studio, the hub's live panel, `/ai-lab` and its scene controls | #572 | merged |
| D | Messages: search inside a chat (⌘F, 05 §8.5) and `?m=` links to a message | #575 | merged |

## What the old-look scan finds now

Elements inside `<main>` still carrying an old-kit class (`ed-*`, `ui-solid`, `bg-bg-surface`,
`text-text-*`, `rounded-2xl`), Ink on:

- Notes lessons (all 82 OS, DL, DM lessons, also after answering): 0.
- DSA (all 80 lesson and practice pages, and the topics still being written): 0.
- Engineering (36 pages) and `/ai-lab`: 0, except two files the paused Engineering pull requests
  (#494, #492, #485, #483, #455, #453) also change, so they were not edited:
  - `pages/engineering/hub/HubPage.tsx`: the hub's "Ways in" rows and module cards keep old text
    colour classes. They map to Ink tokens through the bridge; axe is 0.
  - `pages/engineering/player/parts.tsx`: the code slice and question boxes keep the `ui-solid`
    class; `player.css` gives them the Ink look.
- GATE practice (phase 9's, not part of this pass): the notes and "From everyone" panel
  (`gate/practice/QuestionStatsPanel.tsx`).

## Also fixed on the way
- Small text in the new Ink sheets uses `--text-2`: `--text-3` measured 3.77:1 on light paper.
- The first-load budget baseline moved to main's own measure (`perf-budget.md`, #571): main was
  exactly at the 15 kB allowance, so builds passed or failed by a few bytes of chunk names.
- A solution is a `role="group"`, not a region (axe `landmark-unique`); "Learn this" leaves out
  sections without a title (axe `link-name`); a Messages row's name is its visible words (axe
  `label-content-name-mismatch`).

## Final crawls (2026-12-18, main with A–D)

`scripts/site/crawl.cjs`, signed in as the owner, 900 pages, then one page of each kind (185
kinds) in dark at 1280 px and light at 360 px.

| Look | Page checks | Problems |
|---|---|---|
| Ink on | 1455 | 27, all known and not site bugs: 23 × 429 on `/api/gate/papers/*/attempts` (the crawler opens 23 exam papers within seconds), 4 × the Engineering lesson that is broken on purpose |
| Ink off | 1524 | 29: 25 × 429 on `/api/ai/testgen` (the crawler opens many Solve pages within seconds; the rate limit working), 4 × `/lab/checkout` (below, fixed) |

The Ink-off pass found one real bug, older than this pass: the Labs page linked to
`/lab/checkout/`, which the shop doesn't serve (it has `/cart` and `/orders`), so the link gave a
404 on the live site too. It now opens `/lab/checkout/cart`, the address the pilot lesson uses;
`tests/engineering-lab.test.js` checks every lab link on that page against its app.

## Not done
- Messages extras still open: resizable panes, several chats selected at once, virtualised
  history, the offline send queue, swipe to reply.
- A member's college on the profile (the GATE board's college scope): needs a real list of
  colleges so names match (for example the government's AISHE list). The repository has none.
