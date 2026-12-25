# How to write a practice set

One per stop or chapter (`docs/languages/PLAN.md` §10). A folder here named like the topic is all it takes: the last page of that
topic, Lesson health and the checker find it by themselves. `pl-loops/` is a good one to copy.

| File | What it holds |
|---|---|
| `index.ts` | everything the languages share: four problems with their tests, hints and the replies to known mistakes |
| `in/<language>.ts` | what the editor opens with, and one line on how that language's programmers write it |
| `solutions/<language>.ts` | the finished programs, loaded only when the reader asks |
| `slips/<language>.ts` | the known wrong programs, made from the solutions with `swap`. Only the checker reads them |

## The four problems

1. and 2. **`like`** the lesson: this stop's idea in another story. Each needs a different page of the stop.
3. **`mix`**: this idea together with one from an earlier `stop`. The row names that stop, and a link leads back to it.
4. **`hard`**: it takes a thought the lesson did not hand over. The third hint gives that thought, never the code.

- Our own problems, never copied, and never the lesson's own task with new numbers. Look at its `make`, `arrange` and `lab` blocks first,
  and at the checkpoint of the stage.
- A story from daily life in India, in simple English. What to read, what to print, in at most 45 words.
- Use only what the path has taught up to this stop, in **every** language. If one needs more, put it into the starter.
- Reading the input is done in the starter, except where reading is the lesson.

## Tests

- The first one is the example on the page. A learner should be able to work it out by hand.
- Then the edges: zero, one, equal, just before and just after a border, the first and the last.
- Every known mistake must fail at least one test, and a program that prints the example must fail too.
- For every edge the task or a hint names, one test that needs it. Then try to pass with that edge wrong: `<` for `<=`, one half of an
  `and` left out, one of four months only, a start at 0 when everything is 0, the first found instead of the best.

## Hints and slips

- Three hints: what kind of thing is needed, which one, where it goes.
- Two slips or more per language. Each is a **belief** ("nobody ever has 0", "the first letter is number 1"), not a typing error. The
  reply says what went wrong in at most 25 words. It does not give the line to write.
- A mistake that ends in an error has `{ stops: 'ZeroDivisionError' }` in `out` for that test (see AUTHORING.md).
- If a mistake can't happen in a language, name the others in `langs` and give this one a different second slip.

## After it is solved

`after` holds two lines, shown under the program once it passes: `idea`, the thought to keep, and `use`, one real place that works this
way. At most 27 words each, no praise. Each `use` has its source in the part's status file; without a source it is left out.

## Check it

    node scripts/languages/verify.mjs practice/pl-loops

It runs every solution on every test, builds every starter (which must not pass yet), and runs every slip, which must print exactly
what `out` says. Then try one in the browser: once wrong, once right.
