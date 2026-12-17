# The toy machine

A deliberately tiny computer for Module 15 (`docs/engineering/ENGINES.md`
§11), built in phase P42 for learners who have never programmed. It is a
model and says so (the stage labels it Model): it teaches what a processor
and memory do, not any real processor's instruction set.

## The machine

- **Memory:** 16 cells, each one byte: a whole number from 0 to 255.
- **The working number:** the one number the processor is holding.
- **The place it is on:** the cell whose instruction runs next.

An instruction is a number like any other: 16 × what to do + which cell.

| Number | Instruction | What it does |
|---|---|---|
| 0–15 | `stop` | stops |
| 16–31 | `load c` | the working number becomes cell c's number |
| 32–47 | `store c` | cell c's number becomes the working number |
| 48–63 | `add c` | adds cell c's number |
| 64–79 | `subtract c` | takes cell c's number away |
| 80–95 | `jump c` | goes on at cell c |
| 96–111 | `ifzero c` | goes on at cell c if the working number is 0 |
| 112–127 | `print` | shows the working number |
| 128–255 | — | not an instruction: the machine stops there |

Numbers wrap like a byte: 250 + 10 is 4, 3 − 5 is 254, and 300 put in a
cell is kept as 44. After cell 15 comes cell 0.

## Files

| File | What it does |
|---|---|
| `core/machine.ts` | the machine itself: `decode`, `encode`, `assemble` ("add 14" → 62), `tick` (one instruction), and `readProgram`, which reads a program as a learner writes it (one cell per line, notes after `#`; a `ProgramError` names the line) |
| `core/engine.ts` | `machineEngine()`, the Engine (C2), `machineRecord()`, `runProgram()` (a whole run with some cells set first: what it showed, why and where it halted, its steps; the Module 15 lab and Go deeper checks use it), and `utf8()` (RFC 3629) for text written into the cells |

## As an engine

- **inputs:** `{ cells: number[] }`; **knobs:** `{ limit }` (instructions a
  run may take, default 1000).
- **actions:** `step`, `run`, `set` (cell, value), `encode` (text, cell),
  `reset`.
- **events:** `machine.start`, `machine.step` (the cell run, what it read and
  changed, the working number, the next cell, `wrapped`), `machine.print`,
  `machine.halt` (`stop`, `limit` or `not-an-instruction`), `machine.set`,
  `machine.encode`, `machine.reset`. No time passes (`t` is 0).

A lesson scene plays it with `machine: [...]` in `scenes.ts`
(`lesson/scene.ts`): the cells as numbers or as words (`'add 14'`), and the
machine's actions, and `type: true` adds a box for the learner's own text
(lesson 15-02). The Machine view (`views/machine/`), the Bytes view
(`views/bytes/`) and the Picture view (`views/picture/`: the cells as a grey
picture and, in threes, as colours) draw it; the gallery shows them
(`?section=machine`). The Bytes view lists a run that writes text by its
characters (the bytes of each and their bits, a byte to a line, so the
table fits a phone), and any other run by the 16 cells.

## Tests

`tests/engineering-machine.test.js` (every instruction, wrapping, the step
limit, UTF-8, the same record giving the same events),
`tests/engineering-machine-view.test.js` (both views' geometry at 880 and
330 px in English and the pseudo-language) and the cross-browser
determinism test (`scripts/engineering/determinism.mjs`,
`tests/fixtures/engineering/machine-records.ts`).
