# Writing question families for the predicted GATE CS mocks

We build 100+ predicted full-length GATE 2027 CS mocks (65 questions each). A *family* is one question pattern in `families/*.mjs`
that makes many different, checked questions with full step-by-step solutions. The assembler draws
from the families. The bar: questions a strong student preparing for 90+ out of 100 would respect,
worded like real GATE papers, with correct keys and solutions that teach.

## Read first
1. `SYLLABUS-2027.md` (hard limit).
2. `lib.mjs` (the kit: `F`, `pool`, helpers, figures, `build`).
3. `families/os.mjs` and `families/algo.mjs` as models of style, depth and checking.
4. `/mnt/project-files/gate-connections/predictions-2027.json`: `templates[]` for your subjects
   (`template`, `asks`, `p2027`, `likely_type`, `what_changes`, `likely_2027_form`, `pyqs`). Cover every template
   with p2027 > 0 that is in the syllabus; several families for the likely ones, in the `likely_2027_form`.
5. Look at some real PYQs of those templates in `/home/claude/Nexora/src/gate/questions.json`
   (`questions[]` with `id`, `text`, `options`, `answer`, `subject`, `topic`, `tags`) for wording and level.

## A family
`F({ id, s, tp, m, w, tpl, tags, basis, lv, gen(r) })`
- `id`: `<subject>-<name>`, unique. `s`: subject id. `tp`: a topic id of that subject in `subjects.CSE` of questions.json.
- `m`: 1 or 2 marks. `w`: weight, about 10 × p2027 of the template split over its families (0.6 to 5).
- `tpl`: template id. `basis`: 2–4 real PYQ ids of that template. `tags`: 2–4 kebab-case tags in use in questions.json.
- `lv`: 3 for hard multi-step families (two ideas joined, a trap, longer working), otherwise leave out.
- `gen(r)` uses only `r` for randomness (never Math.random or Date) and returns
  `{ t, nat | mcq | msq, fig?, ap, con, st, sc?, pit?, ver?, an?, run?, chk? }`.
  - `nat`: integer, or `{ v, dp }`. "(answer in integer)" / "(rounded off to …)" is appended by the kit; end `t` with a `______` blank.
  - `mcq: { c: [text, why right], w: [[text, why wrong], …≥3 distinct] }`; wrong options are real mistakes, each explained.
  - `msq: [[text, true/false, why] × 4]`, at least one true.
  - `st`: 2 to 6 steps `[title, body, scene?]`; body in Markdown + KaTeX, show the numbers. `ap`: 20–500 characters. `con`: concepts ≤ 48 characters.
  - `chk()`: an INDEPENDENT recomputation (brute force, simulation, other method): number for NAT, `true` otherwise. Give one for
    every calculated family unless the generator itself already is an exhaustive simulation.
  - `run: { src, out }` for C programs (compiled and compared by try.mjs).
- Vary structure and story between variants, not only the numbers: several sub-forms per family (`r.pick([...])`), so that
  100 papers do not feel repetitive. At least 12 of 12 distinct variants in try.mjs; aim for hundreds possible.
- Pools (`pool({...})`): at least 12 statements, precise and unarguable, with a one-sentence reason; about half true.
- Every question must have exactly one defensible answer: state every assumption, tie rule, unit, indexing and definition
  (e.g. height in edges). Avoid facts that differ between textbooks.
- Give figures (graphs, automata, circuits, flow graphs, trees, Venn, charts) where GATE does, with `graphFig`, `cfgFig`,
  `treeFig`, `rawFig`. SVG uses only currentColor. Do not say anything in `alt` that gives the answer.

## Writing
Simple international English, short sentences, no em-dashes, no hype. In `R` templates avoid backtick escapes; use `k('…')` for
inline code and `code(src, lang)` for blocks. A literal dollar is `\$`. Escape backslashes (`\\frac`) in normal strings.
No model names anywhere.

## Check
`node try.mjs <file> 40` must show no problems (it validates every solution with the site's rules and runs C programs).
`node try.mjs <file> 2 <family-id>` prints samples: read at least two of every family in full and re-solve them yourself.
Then render a few figures to PNG with Playwright/Chromium and look at them.
Only create the files you are told to; do not edit lib.mjs, other families or anything else, do not commit, do not post messages.
Final reply: the list of families (id, marks, template), anything left uncovered and why, and any doubt about a key. Keep it short.

## How many
Each family is used about 15 times across the 100 papers, so breadth matters: a big subject (db, cn, toc, cd, dm, os, algo, pds, coa, dl)
needs at least 28 families in all, with both 1-mark and 2-mark ones, all three types (MCQ, MSQ, NAT), and at least 7 at `lv: 3`.

## Working economically
Write the file in several saves (append families in groups of 4 to 6) so that nothing is lost if you are cut off, and run
`node try.mjs <file> 15` after each group. Read only what you need: this brief, `lib.mjs`, about 120 lines of one model file and the
templates of your subject. One screenshot sheet of figures at the end is enough. A loop that draws random parts must always be able to end.
`r.item`, when it is a number, is the index of the written item to use (families with an `items` count).
