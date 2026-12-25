# Writing a stop of the languages course

The plan is `docs/languages/PLAN.md`; the split is `docs/languages/PARTS.md`. This page is how to write one
stop in the lesson format. `pl-loops` is the example: copy its folder.

## The folder

```
<topic>/meta.ts              { ready, pages, format: 2 }
<topic>/index.ts             assembleTopic({ id, title, blurb, pages, questions, algorithms })
<topic>/pages.ts             the beats and the shared words; everything in a language is named by id
<topic>/algorithms.ts        the animations: Algorithm with code: {}; run(inputs, lang)
<topic>/questions.ts         the question bank
<topic>/in/<language>.ts     LangPack (pack.ts): everything in one language
<topic>/solutions/<language>.ts   PackSolutions: a solution per `make`, downloaded only when asked for
<topic>/slips/<language>.ts       PackSlips: the known wrong programs; only the checker reads them
```

Folders are found by name: no list to edit. The stop's title and place are in `path/<stage>.ts` or
`tracks/<language>.ts`. A topic with no `in/` folder is in the old format and keeps working.

## The blocks

Types: `learn/types.ts` (what a page writes) and `pack.ts` (what a language writes).

**The ten steps** (PLAN §5). They are written in `pages.ts`, once for every language:

```ts
{ t: 'start', title, scene, before, trouble, idea, like: [[icon, everyday thing, its place in the program], …], but?, terms?: [[term, meaning], …] }
{ t: 'viz', algo: '…-story-…', caption? }                          // a story: the problem itself, animated (below)
{ t: 'reason', steps: [[a question you ask yourself, what it shows], …] }   // the path to the idea
{ t: 'recipe', title, steps: [[do this, because], …] }
{ t: 'worked', title, goal, lab: 'digits', rows: [{ do, now?: { n: '472' }, out? }, …] }   // under that lab
{ t: 'worked', title, goal, algo: 'pl-loop-for', input: { n: '2' } }                       // its rows are worked out
{ t: 'tries', items: [{ title, ask, work: ['…', …], answer }, { title, ask, algo, input, answer }, …] }   // more examples
{ t: 'use', title?, good: [[where, what it does there], …], avoid: […] }
{ t: 'recap', mistakes: [[what you did, what you see, what to do instead], …], points: […] }
```

- **Order**: start, story, reason, viz, syntax, recipe, lab, worked, tries, use, breakit, recap, arrange, make, bridge, check, deeper. With `algo`, worked may stand before the lab.
- **`reason`** on every page (owner: "how we get into it … the way we should think, not just the ratification"): 3 to 6 questions,
  each one the reader could ask alone, from the problem of `start` to the code. Every answer leads to the next question. The
  **last answer names the idea**; no earlier one does. An answer has at most 40 words. It never repeats `start` or `recipe`: it says how one *gets* there.
- **A story** at least once in a stop, and on each page that brings a new picture: the scene of `start` played out, with no word of
  programming in it. Write it with `story()` (`content/dsa/story.ts`) in the stop's `stories.ts`, and put `...stories` first in
  `algorithms`. It is one picture for every language: nothing for it in `in/`. Give the reader an input to change, and an end that says what was learned.
  To fit a phone: at most five boxes in a row (or `dense: true`), values of three letters or fewer, no variables in `t.step`, each
  plain line on one line. The one thing to watch has the role `pick`. `first-screen.cjs` checks the fit of the story and of the main animation.
- **`tries`** on every page: 2 to 4 examples from **other settings** than the scene (a bill, a bus row, a phone battery), the last
  one an edge case when there is one (zero, one item, nothing found). The reader tries first; the working opens on a tap. With
  `algo`, the page's animation works it out on another input than `viz` and `worked` use.
- **`opening`**, first on the first page of a stage or a track, and nowhere else: `{ t: 'opening', title, points: [[icon, label, text], …],
  stops: [[name of the stop, what you can do after it], …] }`. For a track: why this language was made, what it is good at, what is
  different in it. `pl-conditions/booleans` is the example.
- **`plainWords: ['key']`** on a page where a course word means something else (the lock's key), so that it is not underlined.
- **The scene is a problem, with no word of programming in it**, and a program of the page solves it. Each pair in `like`
  really matches a part of the code; `but` says where the comparison stops being true. Icons: `ui/pl/icons.ts`; each shows its thing.
- **`before` and `trouble`** on every page: what you would do without this page's idea, and what that costs. History needs a
  source; otherwise say "without it". Never invent it.
- **Different in one language?** Any sentence can be `{ any: '…', c: '…' }`. Read each point once as a C, a Go and a Rust reader.
  A name in `now` must be a variable of the program in all languages.
- **`recap`**: `mistakes` are other ones than the page's `breakit`; `points` add nothing new.
- **A term** is explained in `terms` before anything uses it, unless `words.ts` or an earlier page has it.
- A page of a project keeps its judged steps; the ten steps stand around them, and need no second animation.

In the order they stand on a page:

| Beat | In `pages.ts` | In `in/<language>.ts` |
|---|---|---|
| Watch | `{ t: 'viz', algo, caption? }`; the animation asks once (below) | `animations[algo]`: code tagged `@step`, or `{ code, words }` when the drawing shows code itself (`run(inputs, lang, words)`). When the code changes with the picture, a line `@@ <step>` starts the version shown from that step on (`pl-modules/layout`) |
| Syntax | `{ t: 'syntax', id }` | `syntax[id]`: text, or `[text, job]` with a job of at most 12 words |
| Predict | `{ t: 'lab', id, title, ask }` | `labs[id]`: `code`, `out`; `ask` where this language's answer differs |
| Break | `{ t: 'breakit', id, title, say }` | `breaks[id]`: the mistake, its wrong `line`, the real message, why, the fix |
| Project | `{ t: 'project', id, title, say? }` | `projects[id]`: `files` and `run`, a program of several files |
| Arrange | `{ t: 'arrange', id, title, goal }` | `arrange[id]`: lines in the right order, blanks as `{{right\|wrong}}` |
| Make | `{ t: 'make', id, title, task, tests, hints, slips }` | `makes[id]`: `starter`, `idiom`; also `solutions/` and `slips/` |
| Switch | `{ t: 'bridge', id, rows: [{ id, name }] }` | `bridge[id]`: the code, and a cell per row |
| Check | `{ t: 'check', ids }` | `questions[id]` where this language asks it differently |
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
  `link(from, to, { label })` and `role(part, role)`. A file is a band, its functions are boxes, and an arrow says
  that one uses the other.

Questions in the bank can speak the reader's language: `questions[id]` in the pack goes over the shared one.

## The second format

`format: 2` in `meta.ts` says a stop is written this way and turns its checks on. A stop without it gets one warning.
`node scripts/languages/second-format.mjs <topic>` moves the bridges and takes out typed minutes; the rest is yours.

**The animation asks once.** In `algorithms.ts`, just before the step that shows the answer:

```ts
t.ask({ q: `n is ${n}. Does the body run again?`, answer: 'No', wrong: ['Yes, once', 'Yes, forever'] })
t.step('stop', …)
```

`answer` and `wrong` are text worked out from the input, so a changed input asks again and is still right. A wrong
option that becomes right is dropped, and the order on screen is chosen for you. `why?` is one short line for when the
step's own sentence does not explain it. At most 16 words in `q` and 32 characters in an option. The first animation of
every page asks, never before the first step; the checker tries 25 random inputs. Three short options share one row on a
phone; longer ones push the buttons off the first screen.

**The code follows the reader's input.** Where a program holds an input's default, write `{=n}` in its place, in `code`
and in `words`: `int n = {=n};`. It is filled with the value the reader typed (a list becomes `4, 0, 7`). The checker
refuses code that types the default itself. In `words`, a plain `{n}` is for your own `run` to fill in at each step.

**A line that is skipped is struck through, not lit.** `// @!step` marks a line the program passes over at that step:
`if (a != 0 && b / a > 1)  // @test,!short`, for example, or a branch that is not taken.

**Every wrong option says why it is wrong.** `miss` in an `ask` and in a multiple-choice question: one short line per
option, in the same order, `''` for the right one. Say what the mistaken idea is ("10 is the end, and the end is left
out"), not what the right answer is. When a pack gives its own `options` it gives its own `miss` too.

**A task that only one answer can't pass.** The tests of a make need different outputs, or a program that prints the
answer passes. Before reading input is taught, give the reading lines in the starter. `noInput: true` is only for the
first stop, where printing is the lesson.

**"Have your own approach?"** shows under an animation only when its algorithm says `approach: true`. Use it where there
is a method to choose (find the largest, reverse a list), not where a picture explains a word.

**The reader taps the wrong line before running.** `line` in `breaks[id]` counts from 1 in `code`. Give a list when
several lines are fair answers (a missing update: the test, or the body), the one to point at first. The fix must
change one of them or sit right next to it. The title says what the program is for and `say` what it should print;
neither says what is wrong. When nothing is wrong and a line is missing, add `missing: true` and let `line` be the one it
should come after.

**One thing to watch.** The role `pick` gives a box the picture's single accent (the best so far, the one just found). At
most one box a step has it; when the next one gets it, turn the old one to `done`.

**Known mistakes get their own reply.** At least two `slips` for every make:

```ts
slips: [{ id: 'one-more', out: ['5\n', '4\n', '1\n', '11\n'], say: 'Each answer is one day too many. When do you stop?' }]
```

`out` has one output per test, in order; `null` for a test it never finishes; `{ stops: 'UnboundLocalError' }` for a test
it ends with an error, with a word its message holds (`{ stops: { python: 'RecursionError', js: 'call stack' } }` when it
differs by language). C and C++ often say nothing when they crash, so limit such a slip with `langs`. When a student's program prints exactly
this, they read `say` (at most 25 words: what the output shows and where to look, never the answer). The wrong program
is `slips/<language>.ts`, `{ [makeId]: { [slipId]: code } }`, and the checker runs it. `langs` limits a slip to the
languages where it can be made. No two slips of a make may print the same.
`swap.ts` writes a slip as the solution with one piece changed, and throws when that piece is not there.

**How this language's programmers write it.** `makes[id].idiom`: one line of at most 20 words, shown after the tests
pass, `code` allowed.

**Minutes are worked out** (`learn/minutes.ts`). Leave `minutes` out of a page.

**Everything on the first screen.** Picture, sentence and buttons show on arrival at 1280×800 and 390×844, and no line
of an animation's code is cut off. Keep a line of animation code to about 28 characters (two-space steps, short names)
and the drawing under 300 px high at 330 px wide; `first-screen.cjs` below measures it.

**Text you can read.** A drawing that is too wide or too tall is scaled down, and its text with it. The floor is 11 px for a
name or label and 12 px for a value or code in a box, at both sizes; `first-screen.cjs` fails below it and prints the drawing's
size. On a phone that means at most about 316 wide and 330 tall. Make the drawing smaller, never the text: fewer cells,
shorter code in a box (`println(…)`; the exact line is in the code beside it), `dense: true` for digits and for a grid of short words, `inline: true` for a
short row that stands over another picture (its name beside it, no indexes and no pointers), or one structure less.

A picture with several parts, or a call stack with objects, is drawn with tight spacing: `trace((t) => { … }, { snug: true })`. A story asks for it with `snug: true`.
Boxes and gaps get smaller, and no room is kept for pointer tags and indexes the run never has; the text keeps its size. Try
it first: it was enough for two thirds of the C++ track's small pictures. Look at the arrows afterwards.

## A project: steps that go on from each other, and a review

A long program is built in several makes (`pl-projects` is the example: six steps, two pages). From the second step on,
the make says which one it follows: `from: 'total'`. Its editor then opens with the student's own program that passed
that step, kept on the device for each language, or with `starter` for those who skipped it. Make the starter the
finished step before (`done.total`, with `import done from '../solutions/go'`), so nothing is written twice.

`review` ends a project: `{ t: 'review', id, title, make: 'limits', points: [{ id: 'names', ask: 'Does every name say what it holds?' }] }`.
It first shows what can be counted in the student's own program of that last step (longest part, lines said twice, names
of one letter: `learn/ownCode.ts`; facts, never a mark), then each point with a piece of code before and after:

```ts
reviews: { tracker: { names: { before: '…', after: '…' } } }
```

`after` stands once, word for word, in the solution of `make`. The checker puts `before` in its place and runs every
test: the worse way must work just as well, or the point would be about a mistake and not about style.

## Moving on: a program that changes language

The last stop of the path teaches how to learn the next language. Its parts share one choice of language (`ui/pl/target.tsx`), kept on the device.

`move` turns a whole program into another language, piece by piece: `{ t: 'move', id, title, say, pieces: [{ id: 'copy', name: 'a second name', ask: true }] }`. With `ask`, the reader first says whether the piece does the same there. The checker wants `ask` on every piece that is a trap between any two languages. In a pack:

```ts
moves: { marks: { pieces: { copy: { code: '…', look: 'let b=a', means: 'shares', note: '…' }, first: { code: '…', look: 'print', says: 'first 9' } }, out: 'first 9\n' } }
```

- Write it word for word, the way a beginner would. Don't make it agree: a line that does something else is the point.
- `look` and `means` work as in a bridge. `says` is the line this piece prints, from the real run. Two languages that say something else there make a trap, whatever the words.
- The pieces joined are one program. The checker runs it and compares it with `out`.

`translate: true` on a `make`: the reader's own solution stands beside it, and the editor is in the next language, with that language's starter, tests and known mistakes. The task names what to print, never how it is written in one language.

`next: true` on a `bridge`: it opens in the picked language.

## Words

The first time a page uses a word from `words.ts` (loop, position, capacity), it is underlined, and a tap shows its meaning in
one simple line, in English and Hindi. You do nothing for it on the page. If your stop uses a term a beginner may not know and
it is missing from the list, put the word and its line in your status file; part 1 adds it.

## The bridge's labels are worked out, not written

Each cell gives `look` (a key shared by languages that write it the same way) and `means` (a key shared by
languages where it does the same; leave it out when all agree). Same look and meaning: **Same**. Different look:
**New words**. Same look, different meaning: **Trap**. `only: true`: **Only here**. `{ none: true, instead }`:
**Not here**.

## Limits (the checker enforces them)

The ten steps: 80 to 420 words a page (120 on the first), 24 a point, 30 for the scene. Outside them, at most 150 words of
visible prose a page and 45 words between two things to look at or do. The first block after `start` is a
`viz`, every page has a `lab` and a `make`, every stop has two `arrange`, the bridge comes after the make and the check
after the bridge, and everything exists in every language the topic covers. Record every output and every error from a real run.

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
node scripts/languages/verify.mjs pl-loops --strict   # before the launch: everything still owed is an error
node scripts/languages/verify.mjs pl-loops --lang=go  # one language
node scripts/languages/verify.mjs pl-loops --record   # what each lab and mistake really says, to paste in
LOOK_USER=… LOOK_PASS=… node scripts/languages/first-screen.cjs pl-loops   # with the site running: what fits on arrival
node --test tests/nexora-motion-*.test.js             # every animation, in every language, at 760 and 330 px
```

It runs every lab, mistake, fix, arrange and make. In the second format, Go programs must also be laid out as `gofmt`
leaves them. What it accepts as each kind of mistake:

- `compile`: the compiler refuses it. In Python and JavaScript, it stops with an error before printing anything.
- `runtime`: it runs, then stops with an error. If it printed first, `shows` starts with that output. A crash in C
  or C++ says what the shell says: `Segmentation fault (core dumped)`.
- `wrong`: it ends well and prints `shows`, not `out`.
- `forever`: it is still running after 2.5 seconds, and its output starts with `shows`.

`match` holds the words of the real message that stay the same between compiler versions.
