# Computer Organisation figures

Circuits and block diagrams that work, on one stage. You write a function from numbers to **panels**; the shared code places them, moves them, and gives the
reader Play, the scrubber, speed, full screen, controls, phone layout and reduced motion. Code: `client/src/motion/computer/`.

**Read first:** [`network-figures.md`](network-figures.md). The shell, the stage, the clock, the tones, ids, big scenes (`acts`), sizes and all panels described
there are **the same here**. This page holds what is added. The quality bar: [`docs/gate/cn/BENCHMARK.md`](../gate/cn/BENCHMARK.md) §1 and §2.

**Look first:** `npm run client:dev`, then `/viz-lab?machine=coa/coa-02-cycle` (a view in code) and `/viz-lab?machine=coa/coa-00-half-adder` (a circuit from a
file). A **new** figure file shows up only after the dev server is started again.

## A figure file

```json
{ "kind": "computer", "view": "cpu/cycle", "title": "One instruction, move by move", "wide": true, "hint": "Choose another instruction.",
  "data": { "programs": [{ "name": "Add", "lines": ["LOAD R1, 5", "ADD R1, R1, R1", "HALT", "0", "0", "21"] }] } }
```

`content/gate-notes/coa/machines/coa-NN-name.json`, shown with `:::machine{#fig-name spec="coa-NN-name" depth="quick"}`. `"rest": "last"` for a figure that should
show its result first. `"wide": true` allows 328 px on a phone instead of 238, for a figure that is not inside a folded example.

## Views that are ready to use

| View | What it does | `data` |
|---|---|---|
| `logic/circuit` | A **live** circuit of gates, multiplexers, lamps or transistors. The reader taps the switches; every value is worked out | `wide`, `narrow`, `nets` (wire → net), `in` (part → nets), `joins` (transistor → gate net and two nets), `start`; `does`, `groups`, `answer` |
| `cpu/cycle` | One instruction of any N16 program on the whole computer, move by move | `programs`, `watch` (which instruction first), `part`: `fetch` or `rest` |
| `cpu/program` | A whole program, one instruction a step | `programs` |
| `cpu/parts` | The parts of the computer; a tap on a part goes to it | `lines` |
| `cpu/counter` | PC over instructions of 2, 3 or 4 bytes | `start`, `size` |
| `cpu/trips` | Every trip to memory of `ADD` or `MOV` with operands `#5`, `R1`, `B`, `@B`, `A[R0]` | `tries`, `names`, `mem`, `regs`, `at` |
| `fpu/number`, `fpu/adder`, `fpu/add`, `fpu/multiply` | An 8-bit float: its bits, its way through the adder, the digits with G R S, a product | `bits`; `tries` such as `"10 + 1.75"`, `"3.5 * 2.5"` |
| `fpu/save`, `fpu/tree`, `fpu/levels`, `fpu/race` | Carry-save adders, a Wallace tree, its levels and its time | `a` `b` `c`; `m` `q` `n`; `n` `sizes` |
| `arbiter/chain`, `/poll`, `/own`, `/contest`, `/fair` | Who gets the bus: chain, counter, own wires, self-selection, and the waiting over time | `masters`, `ask`, `last`, `order`; `tries` |
| `story/tell` | Not in this course: its person and house icons look drawn. Tell a story with `story/board` and photos, see [The look](#the-look) | |
| `story/board` | A block diagram told from the file: `wide`, `narrow`, and `steps` with `values`, `tones`, `bits`, `tokens`. Values stay until a step changes them | |
| `story/panels` | Any panels, written out in full on every step | `steps` with `panels` |

The first two and the stories need **no code**. Start there; write a view when a figure must compute, or answer to the reader.

## The look

The owner wants everything "as real as possible", never "cartoonish" (2026-12-28). So nothing here is an icon or a pastel box:

- **A board is a real circuit board.** Write the drawing as before. `scripts/coa/boards.mjs` renders every distinct drawing with Blender, straight from above, into
  `public/coa/boards/`, and the layout finds the picture by the drawing itself (`panels/bench.ts`). Names, values and what is lit are written over it, so they stay sharp,
  live and tappable. A drawing without a picture, or a changed one, is shown as a drawn dark board until the script runs again:
  `node --experimental-strip-types scripts/coa/boards.mjs --python <blender's python>` (`--check` says what is missing). The joining thread runs it; a chapter thread need not.
- **Every figure lies on one dark desk**, in light mode too (class `cu-desk`, end of `computer.css`; `Desk` in `network/NetStage.tsx`). Small pictures are drawn up to 1.4
  times larger to fill it. So text in a figure is always light on dark: take colours from the tokens, never from the page.
- **Hidden parts** (`hide`) get a picture for each stage, so a part really appears on the board. Few stages, few pictures.
- **Not hardware? `plain: true`** in the wide and the narrow drawing (lines of code, a kitchen, clerks): quiet boxes on the page.
- **Everyday stories show real things.** A part with `"shape": "photo", "photo": "counter-1"` in a plain drawing is a picture from `public/coa/things/` (4 wide, 3 high;
  name and value stand under it, so leave 3.5 units below). There are `counter-1` to `counter-3`, `tray`, `notepad`, `pot`, `door`, `blackboard`, `desk-asha`, `desk-bilal`,
  `desk-chitra`, `office`, `truck`, `handtruck`, `shelves`, `books`, `phone`. People are shown by their things. A new one is a function in `scripts/coa/parts/models_things.py`.
  The model is `coa-11-story`.
- **Short names stand on the key or lamp**, up to about three letters; longer ones beside it.
- Colours come from the panels. Never write one into a figure.

## New panels

| Kind | Shows | Notes |
|---|---|---|
| `board` | A drawing at fixed places: parts, wires, things that travel along the wires | See below |
| `memory` | Numbered places with contents, pointers such as PC and SP | Two columns when there is room. `note` stands behind a cell |
| `wave` | Clock, bits and buses over time | The same `span` on every step; `now` hides what has not happened |
| `pipe` | The space-time diagram: instructions down, cycles across, arrows for forwarding | All rows from the first step; stages by `hue`: IF io, ID control, EX alu, ME memory, WB register |

### Board

```ts
{ id: 'cpu', kind: 'board', wide: WIDE, narrow: NARROW, values: { pc: '4' }, tones: { pc: 'now', 'pc-mar': 'now' }, bits: { s: 1 },
  tokens: [{ id: 'v', name: '4', via: ['pc-mar'] }], taps: { pc: { step: 1, label: 'PC knows where to read next' } } }
```

- One unit is 10 px or a little more. **`wide`** has at most 64 units. **`narrow`** has at most 32.8 units for a `wide: true` figure, 23.8 inside a folded example.
  Both hold the **same ids**. Give `narrow` whenever `wide` is wider than that.
- Shapes: `box` (name, value under it), `reg` (name left, value right), `group`, `alu`, `mux`, `clock`, the gates, `switch`, `lamp`, `nfet`, `pfet`, `power`, `ground`,
  `dot`, `text`. Heights that fit: `reg` 2.75 or 3, `box` with a value 4, gates about 6 × 5, a transistor 7 × 6.
- `hue` says what a part **is**, the same in the whole course: `control` amber, `register` blue, `alu` violet, `memory` jade, `io` pink. Never a hue for looks.
- Wires run straight, with corners at right angles, and end at the edge of a part. A wire that branches gets a `dot`. Leave 1 unit between wires.
- A `token` carries a value along wires; what it causes appears when it lands. `"-id"` runs a wire backwards.
- `values` never move the drawing. A value that is too long is refused by the build.
- **`taps`** make a part a button: `step` goes to a step, `set: { key, value }` sets a control. For a control that has no button under the figure use
  `{ kind: 'tap', key, label, options: ['0', '1'], value }` in `controls`. Each tap needs a `label` that says what happens; keyboard and screen reader work by themselves.
- A drawing used by several views goes into `boards/<name>.ts`. `boards/computer.ts` is **the** computer: a bus, a cache or a pipeline drawn later keeps its parts,
  names and hues.

## N16, the machine of the course

`computer/rules/n16.ts`: 16-bit words, an address names a **word**, eight registers, R0 is always 0, every instruction is one word.

| Form | Instructions |
|---|---|
| `op rd, ra, rb` | `ADD` `SUB` `AND` `OR` `SLT` (1 if ra < rb) |
| `ADDI rd, ra, n` | n from −32 to 31 |
| `LI rd, n` | n from −256 to 255 |
| `LOAD rd, n(ra)` and `STORE rd, n(ra)` | `(ra)` may be left out; a name may stand for n |
| `BEQ ra, rb, name` and `BNE` | the distance counts from the next instruction |
| `JUMP name`, `CALL rd, name`, `JR ra` | `CALL` keeps the address of the next instruction in rd |
| `OUT ra`, `HALT` | |

A line that is only a number is data. `assemble`, `run`, `fetchStep`, `decode`, `text` do the work; `_checks/coa/_n16.py` is a second engine in Python, and
`tests/computer-n16.test.js` runs both on random programs. The course has **one** machine: the bus, the control unit, the pipeline and interrupts later run the same
programs. Do not invent a second instruction set; a past question that brings its own is shown as it is.

## Where code goes

- `rules/<topic>.ts`: what the hardware does, without any drawing. It has a proof in Python (`_checks/coa/_<topic>.py`) and a test that compares both.
- `views/<file>.ts`: from the rule's events to steps. More than 400 lines: put the work into a folder `computer/<file>/`, keep the table of views in the file.
- No number of a result is typed in a view or a figure file. A step's reason says **why**, not what moves.

## Tests

`tests/computer-figures.test.js` runs every figure on every input it offers: sizes, ids, nothing off the stage, no jumps between steps. Yours:
`tests/computer-<topic>.test.js`.
