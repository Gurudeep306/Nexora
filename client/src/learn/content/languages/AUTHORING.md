# Writing a stop of the languages course

The plan is `docs/languages/PLAN.md`; the split is `docs/languages/PARTS.md`. This page is how to write one
stop in the lesson format. `pl-loops` is the example: copy its folder.

## The folder

```
<topic>/meta.ts              { ready, pages }
<topic>/index.ts             assembleTopic({ id, title, blurb, pages, questions, algorithms })
<topic>/pages.ts             the beats and the shared words; everything in a language is named by id
<topic>/algorithms.ts        the animations: Algorithm with code: {}; run(inputs, lang)
<topic>/questions.ts         the question bank
<topic>/in/<language>.ts     LangPack (pack.ts): everything in one language
<topic>/solutions/<language>.ts   PackSolutions: a solution per `make`, downloaded only when asked for
```

Folders are found by name: no list to edit. The stop's title and place are in `path/<stage>.ts` or
`tracks/<language>.ts`. A topic with no `in/` folder is in the old format and keeps working.

## The blocks

Types: `learn/types.ts` (what a page writes) and `pack.ts` (what a language writes).

| Beat | In `pages.ts` | In `in/<language>.ts` |
|---|---|---|
| Watch | `{ t: 'viz', algo, caption? }` | `animations[algo]`: code tagged `@step`, or `{ code, words }` when the drawing shows code itself (`run(inputs, lang, words)`) |
| Syntax | `{ t: 'syntax', id }` | `syntax[id]`: text, or `[text, job]` with a job of at most 12 words |
| Switch | `{ t: 'bridge', id, rows: [{ id, name }] }` | `bridge[id]`: the code, and a cell per row |
| Predict | `{ t: 'lab', id, title, ask }` | `labs[id]`: `code`, `out`; `ask` where this language's answer differs |
| Break | `{ t: 'breakit', id, title }` | `breaks[id]`: the mistake, the real message, why, the fix |
| Project | `{ t: 'project', id, title, say? }` | `projects[id]`: `files` and `run`, a program of several files |
| Arrange | `{ t: 'arrange', id, title, goal }` | `arrange[id]`: lines in the right order, blanks as `{{right\|wrong}}` |
| Make | `{ t: 'make', id, title, task, tests, hints }` | `makes[id].starter`, and `solutions/<language>.ts` |
| Deeper | `{ t: 'deeper', title, blocks }` | |

- **Steps that differ by language**: `run(inputs, lang)` gets the reader's language, so the frames can differ, not
  only the code (a copy in C++, a shared object in Python, a move in Rust).
- **Nothing to show in one language**: write `{ none: true, instead: '…' }` in the pack for that syntax card, lab,
  mistake, arrange or make. The page says it in the block's place.
- **A mistake that isn't an error everywhere**: each language's `breaks` entry has its own `kind` (`compile`,
  `runtime`, `wrong`, `forever`) and its own recorded error or output.
- **A task with no input**: `tests: [{ input: '', output: '…' }]`. Where spaces matter, `exact: true`.
- **A door to a track chapter**: `{ t: 'door', topic: 'pl-rust-ownership', langs: ['rust'], say }`, hidden until that
  chapter is written.

- **A program of several files** (`project`): `files` are the tabs, `run` the commands with everything they say. The
  checker writes the files into an empty folder and runs each command there, with no network and no shell: `gcc`, `g++`,
  `javac`, `java`, `python3`, `node`, `go`, `rustc`, or the program just built (`./shop`). `fails: true` for one that must end
  with an error. Write `…` for what changes from run to run (`Ran 3 tests in …s`); a line of only `…` stands for any lines.
- **Drawing files** in an animation: `t.files(id, [{ id, name }])`, then `put(part, text, file)`, `move(part, file)`,
  `use(from, to, { label })` and `role(part, role)`. A file is a band, its functions are boxes, and an arrow says
  that one uses the other.

Questions in the bank can speak the reader's language: `questions[id]` in the pack goes over the shared one.

## The bridge's labels are worked out, not written

Each cell gives `look` (a key shared by languages that write it the same way) and `means` (a key shared by
languages where it does the same; leave it out when all agree). Same look and meaning: **Same**. Different look:
**New words**. Same look, different meaning: **Trap**. `only: true`: **Only here**. `{ none: true, instead }`:
**Not here**.

## Limits (the checker enforces them)

At most 150 words of visible prose a page and 45 words between two things to look at or do. The first block is a
`viz`, every page has a `lab`, every stop has a `make` and an `arrange`, and everything exists in every language
the topic covers. Record every output and every error from a real run.

- **The options of a prediction are shown in the order you write them.** Move the right one around, or everyone
  learns to pick the first.
- **A make's task is one line of text**, with `code` and **bold** only. The first test's input and output are shown
  under it, so don't repeat them.
- **Lines of an arrange**: every wrong blank and every swap of two neighbouring lines must really give a different
  result. Where both orders are right, name the lines in `free`.
- **A name's box in an animation**: `t.array(id, [value], { label: 'total', index: false })`. A loop:
  `t.loop(…)`, with the code inside the ring from the pack's `words`.

## Check it

```bash
node scripts/languages/verify.mjs pl-loops            # everything, about a minute a topic
node scripts/languages/verify.mjs pl-loops --shape    # the word limits and what is missing, no compilers
node scripts/languages/verify.mjs pl-loops --lang=go  # one language
node scripts/languages/verify.mjs pl-loops --record   # what each lab and mistake really says, to paste in
node --test tests/nexora-motion-*.test.js             # every animation, in every language, at 760 and 330 px
```

It runs every lab, mistake, fix, arrange and make. What it accepts as each kind of mistake:

- `compile`: the compiler refuses it. In Python and JavaScript, it stops with an error before printing anything.
- `runtime`: it runs, then stops with an error. If it printed first, `shows` starts with that output. A crash in C
  or C++ says what the shell says: `Segmentation fault (core dumped)`.
- `wrong`: it ends well and prints `shows`, not `out`.
- `forever`: it is still running after 2.5 seconds, and its output starts with `shows`.

`match` holds the words of the real message that stay the same between compiler versions.
