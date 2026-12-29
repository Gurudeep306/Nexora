# Digital Logic figures: circuits you can go into

One live circuit. The reader taps switches, follows each change along the wires, and zooms in: the circuit, a gate, the smaller gates in it, its transistors, the
silicon of one transistor. Nothing is recorded. Code: `client/src/motion/chip/`. The plan of the course: [`docs/gate/dl/LIVE.md`](../gate/dl/LIVE.md).

**Look first:** `npm run client:dev`, then `/viz-lab?machine=dl/dl-02-gates`, `/viz-lab?machine=dl/dl-02-glitch` and, for blocks, `/viz-lab?machine=dl/dl-04-race`. A **new** figure file shows up only after the dev
server is started again.

## A figure file

```json
{ "kind": "chip", "title": "A circuit that you can work.", "hint": "Tap a gate to go inside.", "own": true,
  "circuits": [{ "name": "AB + C'", "made": "F = AB + C'", "start": "101" }] }
```

It lies in `content/gate-notes/dl/machines/dl-NN-name.json` and is shown with `:::machine{#fig-name spec="dl-NN-name" depth="quick"}`. The file holds **no** positions,
no truth tables and no counts: they are worked out from the formula. The notes build refuses a file with a formula that cannot be read.

| Field | Does |
|---|---|
| `circuits` | The choices: `name`, `made` (the formula) or `board` (a circuit of blocks, by name), `start` (the switches at first, in the order of the letters or of the board's `ins`) |
| `tries` | Examples as buttons: `{ "name": "7 + 1", "bits": "011100010" }`, one bit for every switch. The figure plays them in turn |
| `race: true` | The first two circuits get every change at the same moment, and a strip compares when their lamps move |
| `own: true` | The reader may write a formula |
| `forms` | `plain`, `nand`, `nor`: the same function from one kind of gate, translated gate by gate |
| `rows` | Instead of circuits: `{ "vars": "ABC", "ones": [2, 3] }`. The reader taps the column F, and the circuit follows as products of the 1s or sums of the 0s |
| `same: true` | Two lamps are compared in every row. Rows that differ are red |
| `apart: true` | The two circuits share no gate, even where they could |
| `wave` | `{ "span": 12 }`: every signal over time, under the circuit |
| `faults: true` | Every line can be held at 0 or 1. Red is where the circuit goes wrong; the reader keeps inputs as tests, and each fault they find gets a tick. Only with formulas |
| `delays` | Gate times other than 1, such as `{ "xor": 2 }` |
| `regs`, `holds`, `word` | In a circuit, instead of `made`: a synchronous circuit from its equations, `"Q1 = X ^ Q1 ; Q0 = Q1' ; Z = Q1Q0"`; what the flip-flops hold at first; the name of the state when it is read as a number |
| `next` | Instead of `regs`: the next state of every state, `"001 010 01X …"`. The reader changes the bits, and the smallest equations follow |
| `cells`, `loops` | In a circuit, instead of `made`: a Karnaugh map as the value of every row (`"0110X…"`, 2 to 5 variables) and the groups at first (`"1-0-"`); without `loops` the smallest answer |
| `forms` with `cells` | `sop`, `nand`, `pos`, `nor`: AND-OR, NAND-NAND, OR-AND, NOR-NOR. The last two group the 0s |
| `primes: true` | On a map: all prime implicants are listed, forced ones marked, and the reader chooses among them |
| `map` | `drawn`: the state diagram grows with every pulse. `whole`: it is there from the start |
| `feed` | What the inputs bring at each pulse while the figure plays by itself: `{ "X": "1101" }` |
| `plays` | The switches that move while the figure plays by itself. Without it: all rows in turn |

**Formulas:** letters side by side for AND, `+` OR, `'` NOT, `^` XOR, `~` XNOR, and `and( ) or( ) nand( ) nor( ) xor( ) xnor( ) not( ) buf( )` for one gate exactly as
written. Several, separated by `;`, may use each other; the names that nothing uses are the lamps. At most 5 switches, 8 inputs to a gate and 28 gates.

## Blocks and boards

`parts.ts` holds what is larger than a gate. A **part** (half adder, full adder, 4-bit adder, look-ahead unit, …) is a circuit with a closed tile: its size, where its pins
are, and how many times larger the board inside is drawn. A **board** is a whole figure made of parts and gates. Both say only where each piece stands; `route.ts` finds the
wires. Measures are whole grid units: a gate is 6 wide and 2 × (inputs + 1) high, with a pin every 2 units; a switch or a lamp is 4 × 4.

- A gate names its result; a part names all of them: `g('fa0', 'fa', 'A0 B0 C0', 'S0 C1')`. An input `0` or `1` is tied to that bit.
- `'flip'` turns a piece round, so that it looks to the left, the way a carry runs. What is inside turns with it.
- `words` are the numbers of a board. When all bits of a word are switches, the reader gets − and + for it.
- `face` draws a display of seven segments beside the lamps a to g.
- `tell` says what has just been worked out. It reads the lamps, never the plan.
- A board has at most as many gates as can be followed: 76 in the array multiplier. Give a new board a row in `board()` of the second engine.

## A broken line

`fault.ts` holds the stuck-at model of the course: a line is an input, the result of a gate, or one branch of a wire that goes to several gates. A name given in a formula
(`T = CD`) names its line; other gates get a free letter, and branches a number (`B1`, `B2`). A second clock runs the same circuit without the fault, and every wire that
differs from it gets a red seam. Red means "not as it should be" and nothing else, as in the table.

## ROM, PLA and PAL

`"kind": "planes"` is a figure of its own (`array.ts`, `ArrayFigure.tsx`): the reader joins or blows every crossing that this kind of chip leaves free, and sees rows, outputs and
table at once. The file gives the functions (`want`, the rows that give 1) and the programs (`pla`, `pal`); the notes build refuses a program that does not give them. An ×
is a joined crossing that can be set, a dot is a fixed one, as in the lesson. From near, a crossing is a diode with its fuse, the way of the early fuse-programmed chips.
`number` is for a ROM whose word is read as a number.

## Circuits that remember

A circuit with `loop` has wires that lead back, so its switches alone do not say what it shows. `loop` names what these nets hold at first; a flip-flop is told by its Q alone.

- **Gate by gate, nothing assumed.** A flip-flop is two D latches of NAND gates and works on the **rising** edge. Races, false counts and a latch that never settles come out of
  the gate times. The text must say so where a lesson uses falling edges.
- `net.ts`: `begin` puts a circuit into a state, `rest` lets it settle, all gates at the same moment as in `clock.ts`.
- `memory.ts` holds the parts (`dlatch`, `dff`, and both with a clear) and the boards of chapter 6. `seq.ts` builds any synchronous circuit from its equations and places it.
- A board with `clock` gets the buttons One pulse, run and CLK; `state` names its flip-flops for the diagram; `show` lists the lines drawn over time.
- `places.ts` places the states: rings with the ways that lead into them, or one ring when there are inputs. Tapping a state starts the circuit from there.

Three figures of their own stand beside them, with rules in `machine.ts` and `edge.ts`:

| Kind | The reader | File |
|---|---|---|
| `detector` | sends bits to a machine that finds a pattern, also one of their own; Mealy or Moore, overlapping or not | `patterns`, `tape` |
| `twins` | splits the states of a machine into blocks, round by round, changes any cell, and asks for the shortest input that tells two states apart | `machines`, each with `rows` such as `"A D0 B1"` (Mealy) or `"A1 B E"` (Moore) |
| `edge` | moves the two changes of D around the edge | only a title and a hint |

## Groups that are gates

A circuit with `cells` is built from the groups on a Karnaugh map (`kmap.ts`, `KmapView.tsx`): one gate for each group, in the colour of the group, and one that brings them together.

- **Tapping.** The first tap begins a group. Every further tap makes it the smallest group that holds all tapped cells, as long as no wrong cell gets into it; else the text names
  the cells in the way and a new group begins.
- **The text** (`advice`) says one thing at a time: cells without a group, a group that can double, a spare group, a cheaper choice, or that it cannot get smaller. "Smallest" means
  the fewest literals, then the fewest terms, as in the lessons.
- **Flicker.** With `wave` the map marks every two neighbours that share no group (`gaps`). A dip on the line of F comes from the gate times alone.
- The rules for prime implicants and smallest answers are those of the K-map lab (`gate/notes/labs/kmapLogic.ts`), checked against `minlib.py`.

`"kind": "tabular"` (`tabular.ts`, `TabularFigure.tsx`) is the tabular method by hand: rows merged two by two, and the chart in which rows are paid for. `lists` holds functions as
`cells`, up to four variables; `chart: true` begins with the chart.

## Numbers in bits

`"kind": "number"` (`numbers.ts` holds the rules; `NumberFigure.tsx`, `FloatViews.tsx` and `CodeViews.tsx` the views; `bits.tsx` the keys and the ruler). `show` names the view,
`start` what it begins with:

| `show` | The reader | `start` |
|---|---|---|
| `wheels` | turns counting wheels in base 2, 3, 8, 10 or 16 | `base`, `value` |
| `groups` | cuts bits into threes or fours, from the point outwards | `bits`, `after` (bits behind the point), `by` |
| `point` | moves the point through six bits and sees every number on a ruler | `after`, `want` |
| `signed` | reads four bits in five ways, and steps round the wheel over its seam | `bits`, `reading` |
| `float` | shares six bits between exponent and fraction | `exponent`, `bits` |
| `ieee` | taps the 32 bits of a float, or types a number | `word` (index in `WORDS`) |
| `add` | adds or subtracts two floats: line up, add, normalise, round | `pair` (index in `PAIRS`) |
| `disc` | turns a disc whose eyes are not in line, in binary or Gray code | `code`, `turn` |
| `hamming` | spoils bits of a Hamming (7,4) word | `data` |
| `digits` | adds decimal digits in BCD or excess-3 | `code`, `x`, `y` |
| `booth` | follows Booth's method round by round | `m`, `q` (the same number of bits) |

The same questions are answered by a second engine, `content/gate-notes/_checks/dl/_numbers.py`, which uses exact fractions and the machine's own floats.

## Memory chips, converters and voltages

`"kind": "bench"` (`bench.ts` holds the rules, `BenchFigure.tsx` the views, `CellInside.tsx` one opened memory cell):

| `show` | The reader | `start` |
|---|---|---|
| `cells` | chooses one of 64 cells by its address, changes the shape of the array, and opens the cell | `rowBits`, `address`, `open` (`sram` or `dram`: begin inside the cell) |
| `leak` | sets how often a DRAM is refreshed | `period` in ms, 0 for never |
| `banks` | slides an address through chips joined to a larger memory | `plan` (index in `PLANS`), `address` |
| `map` | says which high address bits the chip select looks at | `want`, such as `1---` |
| `race` | gives three ADCs the same voltage, clock by clock | `volts` |
| `wave` | changes the bits and the samples of a recording | `bits`, `samples` |
| `pass` | sends a 0 or a 1 through an NMOS, a PMOS or both | `switch`, `bit` |
| `noise` | puts noise on a wire between two families | `from`, `to` (`ttl`, `cmos`), `noise` |
| `loads` | hangs inputs on one output | `from`, `to` (`std`, `ls`), `inputs` |

The second engine is `content/gate-notes/_checks/dl/_bench.py`.

## The door lock

`board: "lock"` and `"lock-held"` (`lock.ts`) are the closing scene: five blocks, two of them with flip-flops. In the first, OPEN comes from a gate and has a real false
pulse when the count goes from 01 to 10; in the second it has its own flip-flop. A board with a `pad` gets keys and a door (`Keypad.tsx`) instead of its row of switches:
`keys` (which inputs a key sets), `clear` (the input that dips to 0), `code` (words the reader changes by tapping) and `demo` (what is typed until somebody touches it).
A key sets its bits, waits until the circuit is still, and only then gives one clock pulse. Second engine: `_checks/dl/_lock.py`, the lock described without a gate.

## How it works

| File | Holds |
|---|---|
| `net.ts` | Formula to gates, other forms, truth table, what is inside a gate |
| `parts.ts` (chapter 4), `choose.ts` (chapter 5), `kit.ts`, `route.ts` | Blocks and boards, what they are written with; the wires between pieces that stand at fixed places |
| `clock.ts` | The circuit in time. A block takes the time of the gates inside it, each its full unit. A gate takes one unit, wire included; the gates inside it share that unit. Glitches come out by themselves |
| `place.ts` | Columns of gates and square wires on tracks. Two signals never share a piece of the way |
| `cmos.ts` | The transistors of NOT, NAND and NOR up to 4 inputs. All other gates are made of these |
| `scene.ts` | Which place lies where, at any depth. A path such as `g2/g1#n0` is transistor `n0` in gate `g1` of gate `g2` |
| `say.ts` | The sentence for what is in view |
| `paint.ts` | The drawing on a canvas. A gate opens as soon as it is large enough on the screen |
| `ChipFigure.tsx` | Switches, table, path, gestures, keyboard |

- **A new block** (multiplexer, flip-flop) is an entry in `PARTS`: zooming, timing, counting and the sentence follow.
- Colour means one thing: yellow is 1, grey is 0. Copper pads are where wires are soldered on. Do not add others.
- The drawing is always dark, in light mode too, as in the COA and OS courses.
- On a phone: one finger scrolls the page while the whole circuit is in view and moves the drawing when it is zoomed in; two fingers zoom. Every place can also be
  reached with the keyboard, through the buttons that a screen reader finds.
- XOR is drawn as four NAND gates, 16 transistors. Real chips also use smaller ones, so the text says "here".

**Checks** (`tests/chip-figures.test.js`): every state of every circuit with flip-flops, by its equations and gate by gate in time; latches under random switching; patterns against the whole tape, equal states against marked pairs; every fault of every figure and of 60 random circuits against a second engine; every program of the planes; 600 random formulas in three forms, and circuits in time, against a second engine (`content/gate-notes/_checks/dl/_chip_vectors.py`);
every gate against its inside down to the transistors; 500 layouts for overlaps; every board against whole-number arithmetic for all its settings, and its wires piece by piece; every place in every figure; and what the lessons say about the figures. When a lesson
makes a new claim about a figure, add it to the last test.

Drawn after the common symbols of IEEE 91 (the distinctive shapes) and the standard static CMOS gates. No code or picture was taken from elsewhere.
