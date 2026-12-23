# How to write a checkpoint

One per stage (`docs/languages/PLAN.md` §10). A folder named like the stage in `../path/` is all it takes: the
course home, the page and the checker find it by themselves. `values/` is the example.

| File | What it holds |
|---|---|
| `meta.ts` | `{ ready: true, title: 'Split the bill' }`: what is built. The home reads only this |
| `index.ts` | everything the languages share: the run, four steps, ten questions, two programs |
| `in/<language>.ts` | the starters, one line per step on how that language's programmers write it, and the code of each question |
| `solutions/<language>.ts` | the four steps and the two programs, finished |
| `slips/<language>.ts` | the known wrong programs, made from the solutions with `swap`. Only the checker reads them |

## Build it

- A thing someone would really use, made only with what the path has taught up to this stage.
- One program that grows. A step opens with the reader's own program of the step before, so every step needs new work.
- `run` is the first test of the last step, line by line, each piece with the step that prints it. It is the page's picture.
- Three hints: what kind of thing is needed, which one, where it goes. Never code.

## Prove it

- No hint, no label, no name of an idea in the question. `stop` is shown only after a wrong answer.
- Neighbours in the list come from different stops: choosing the idea is part of the work.
- Most answers are typed (five at least), so guessing does not pass. Two or three are "tap the wrong line".
- **Two forms** of every question, with other values: the second try asks for the same idea again, not the same answer. Write
  values as `{=name}`; `with` fills them in the code and in every text.
- `wrong` is a belief, not a typing error: what does someone type who thinks that `b = a` ties the two together?
- The two programs need different ideas, and must fail for someone who prints the example.

## Slips

Two or more per program in every language, each a mistake real beginners make. The reply says what went wrong in at most 25
words and never gives the line to write. A slip that never ends has the output `null`. If a mistake can't happen in a language, name the others in `langs`.

## Check it

    node scripts/languages/verify.mjs checkpoint/values

It compiles and runs everything in all seven languages: solutions on every test, each step's starter (which must build and must not
pass yet), each slip (which must print exactly what the page says), and each question in both forms. Then do it yourself in the
browser, once right and once wrong.
