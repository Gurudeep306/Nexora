# Computer Networks figures

One look and one shell for the whole course. You write a function from numbers to **panels**; the shared code places them, moves
them, and gives the reader Play, the scrubber, speed, full screen, controls, tasks, phone layout and reduced motion.
Code: `client/src/motion/network/`. The quality bar: `docs/gate/cn/BENCHMARK.md` §2.

**Look first**: `npm run client:dev`, then `/viz-lab?machine=cn/cn-00-example`. One short figure for every kind of panel, played as a scene. The code
to copy is `network/views/example.ts`; the files are `cn/machines/cn-00-….json` (they go away at the release).

## The technology, chosen once for all topics

- **Panels are data, the renderer is shared.** No topic draws, times or styles. So when the base improves how a router, a packet or a camera
  move looks, every figure of the course gets it.
- **SVG and HTML on one clock of our own** (`between.ts`). For any two steps it gives the place of everything at every moment, as a plain function. So
  a packet on the map, its band in the space-time picture and the byte in the header move together; what a packet causes appears when it
  lands; and the tests look at every sixtieth of a second for jumps. The page is written directly, without React, while things move.
  An animation library was considered (GSAP is in the repo): it moves things as well, but could not be checked frame by frame by the notes build.
- **A camera**: on a big scene the map moves in on the machines a step is about, and out again (`focus` on the map panel).
- **KaTeX** for formulas, term by term. **ELK is not needed**: networks have given places.
- **No 3D and no video for teaching scenes.** They hide values, cannot be read by a screen reader, and are heavy on a phone.
- **No topic adds a library.** If yours needs something, ask the base: it is chosen once.

## A figure file

`content/gate-notes/cn/machines/cn-NN-name.json`, shown with `:::machine{#fig-name spec="cn-NN-name" depth="quick"}`:

```json
{ "kind": "network", "view": "window/run", "title": "Go-Back-N with one lost frame",
  "hint": "The window moves only when its oldest frame is acknowledged.",
  "data": { "window": 4, "frames": 7, "lost": [3] } }
```

- `view` is `file/name`: a file in `network/views/`, a view in it. `data` is up to the view.
- `"rest": "last"` rests on the finished picture (reduced motion, print). `"wide": true` for a figure that is never folded away:
  it may need 328 px instead of 238 px.

## A story without code

`"view": "story/tell"` plays a scene on the map from the figure file alone: the real problem a lesson opens with, or a first idea that fails.
How to write one, and the drawings from outside a network: `docs/gate/cn/TEACHING.md` §3.

## A big scene

```json
{ "kind": "network", "title": "A page crosses the network", "acts": ["cn-01-jobs", "cn-01-wrap", "cn-01-delay"] }
```

Each act is an ordinary figure file, also of another chapter. The shell shows a bar with the acts' titles (at most 28 characters each) to jump to, plays
the next act when one ends, and **loads one act at a time**. An act has 3 to 9 steps, never more than 14. Acts do not pass data to each other: when the
same numbers run through all, put them in a constant of your views file. The finale is such a file, with acts of every topic.

## Writing a view

Your chapter's file in `network/views/` is there already, empty. A view is the `View` of the Compiler Design shell
(`motion/compiler/view.ts`): `controls`, `make` or `task`, `problems`.

```ts
import { view, type Views } from '../../compiler/view.ts'
import { net } from '../picture.ts'
import { world } from '../world.ts'
import { hops } from '../rules/delay.ts'

export const views: Views = {
  hop: view<{ bits: number }>({
    controls: (d) => [{ kind: 'number', key: 'bits', label: 'Frame, bits', min: 1000, max: 12000, step: 1000, value: d.bits }],
    make: (_, input) => {
      const run = hops(Number(input.bits))
      const n = net('One frame, one link')
      n.step('The first bit leaves', 'A link takes the bits one after another.', [
        world({ only: ['laptop', 'switch'], packets: [{ id: 'f', at: ['laptop', 'switch', 0.1], tone: 'now' }] }),
        { id: 'sum', kind: 'formula', lines: [{ id: 't', tex: String.raw`T_t = \now{L} / R` }] },
      ])
      return n.done()
    },
  }),
}
```

- **Same id = same thing.** It glides to its new place. A new id fades in; an id that is left out fades out. A panel keeps its id, kind and
  position in the list through a run.
- `make` may also return a plain recorder lesson (`motion()`, `m.table`, `m.tree`…). Use it for small figures without machines.
  A router, a link or a packet is always drawn with the `map` panel.
- `step` titles: 1 to 60 characters. Reason: at most 260. `result` is what the step has found.
- Tones: `now` one thing per step; `seen` used on the way; `done` settled; `bad` wrong or lost; `gone` no longer there.
- Give `number` controls a `step` when ones are too fine. A point of a `plot` with `drag: "key"` sets that control.
- When your file passes 400 lines, put the work in `network/<name>/` and keep the table of views in the file.

## Panels

| Kind | Shows | Notes |
|---|---|---|
| `map` | Machines, links with speeds or costs, numbered switch ports, packets | A packet is at a node or `[a, b, t]` on a link; `via` names the nodes it passes. **Copied or cut**: new packets with `from: "old id"` start where the old one was. **Dropped**: tone `bad`, then leave it out. `segs` shows its headers |
| `time` | Space across, time down, to scale: frames as slanted bands, braces, moments, a label beside each host | `clock: false` leaves out the number at the “now” line. Give all sends from the first step and move `now`: what is below it is not drawn yet. `tt: 0` is an arrow (an ACK); `lost` ends a band on the way; `shared` hatches collisions by itself. `Lane.note` is the state label: earlier ones stay, in grey |
| `header` | A header by bit position, `width` bits a row | Mark single fields with `tone`; `was` shows the value before |
| `bits` | Rows of equal cells: bits, frame numbers, slots; `ranges` are named brackets | The long division shifts rows with `shift`. `wrap: 16` breaks an address after 16 bits on a phone |
| `line` | Bars to scale on one line of numbers, in named rows: address blocks, fragments, a lease; a `pointer` across | Same rows from the first step. A label that does not fit gives way to its `tag`, or stands under the bar; `tag: ''` leaves the bar bare |
| `unit` | Bars cut into headers and data, one row per layer or fragment | Layer colours |
| `table` | A table with toned rows and cells | |
| `formula` | KaTeX lines; `\now{…}` lights a term | Same line id = the line is rewritten in place |
| `plot` | Curves, points, thresholds | Draw a curve step by step by giving more `points` each step. `square: true` gives both axes one scale: circles, angles, constellations |
| `ruler` | Bytes or numbered frames along their own numbers, with windows and named edges that slide over them | Write it with `sender()` and `receiver()` of `panels/ruler.ts`. `mod: 8` writes 0 again after 7. About ten cells fit in a row on a phone |
| `states` | A state diagram, and a marker for each machine that glides from state to state | A box has its place on a grid and a `short` name for the phone. `tone` marks the arrow taken |

Order: the leading panel first. `beside: true` puts a panel to the right of the one before it from 640 px on. At most three panels, and at most one of
them changes shape in a step.

### Things that come out of other things

`from: "<full id>"` on a new packet, a `unit` piece or a `formula` line makes it start where that thing stood on the step before. Full ids are
"panel.thing": `map.n.r1` a machine, `map.p.<packet>.<layer or body>`, `st.brace.tt`, `unit.<row>.<piece>`. That is how a formula is built from its picture: mark
the length, then let its term fly out of it.

### Adding a panel kind

1. The type goes in `picture.ts` and in the union `Panel`.
2. `panels/<kind>.ts` exports a **pure layout function**, no React: `layout: Layout<YourPanel>` (`panels/item.ts`). It sees the panel on all steps of the run
   at once, so the scale and the height stay the same from first to last. `need` is the width it wants; the build refuses more than the stage has.
   An `Item` is a rectangle, a path, a text, a machine, a point or a formula, with an id, a tone and a layer.
3. One line in `panels/index.ts`, its styles in `network.css`, an example in `views/example.ts`.

## Rules

`network/rules/<name>.ts`: what the protocol does, without any drawing (see `docs/gate/notes-pipeline/cn.md`). A view calls the rule and turns
its events into steps. A number that stands in a view as a literal, and is not part of `data`, is a mistake.

## What the build refuses

`npm run notes:build` runs a figure on everything it offers and refuses: a picture wider than the stage (238 px, or 328 px when `wide`, and 640 px), text cut short,
a step without a reason, too long titles or reasons, more than 14 steps, two `now` machines in one panel, a packet at a machine or link that is not there,
an act that does not exist, a task that refuses its own answer or accepts a second one.

Look at a figure while you write it: `npm run client:dev`, then `/viz-lab?machine=cn/cn-04-run`.

## Tests

`tests/network-figures.test.js` (base) runs every figure on every offered input: geometry, continuity between steps, sizes. Yours:
`tests/network-<topic>.test.js` compares your rules with your Python proofs on random input.
