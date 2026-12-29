# Live 3D figures

Drawn by the graphics card while the reader looks, never a film. The base is `client/src/motion/three/`; the first
figure on it is the computer you can go into (`client/src/motion/computer/live/`).

## The base

| File | What it does |
|---|---|
| `Stage3D.tsx` | The stage: studio light, soft shadows, glow, and a picture drawn only when something changes. `<Stage3D label fallback active pool>` with React Three Fiber inside. `Turntable` turns and zooms a scene that stands in one place |
| `pool.ts` | The pool of light: `at`, `half`, `soft`, `dark`. What the figure is about is lit, the rest falls into the dark. The scene may move it in every frame |
| `surface.ts` | `grainy` (fine bumps) and `cells` (rows of logic on a chip), worked out in the shader, no pictures |
| `table.ts` | The dark table a thing stands on; it ends without an edge |
| `models.ts` | Models from `.glb` files, loaded once |

- **State comes in as props.** The figure's own player decides the step; the scene only shows it, and calls
  `invalidate()` while something moves. A tap is an ordinary `onClick` on the mesh, which calls the figure's handler.
- **Stillness.** Under reduced motion or "Pause all figures" a scene jumps to its end state.
- **Without WebGL**, or when the graphics card gives up, the `fallback` stands there. Everything that has to be learned
  must be in the text or the fallback too.
- **Phones** get fewer pixels and no contact shadows; a slow card gets a coarser picture by itself (`Pace`).

## The computer you can go into

`program.ts` compiles the reader's small language for N16 and runs it; `signals.ts` says what is lit at each of the nine
stops at that moment; `World.ts` draws it; `Explorer.tsx` is the page round it. It is the lab
`inside-the-computer` (`:::lab`), used in lesson `open-a-laptop`. Its CSS repeats `.exl` so that the lesson's own text rules do
not win. Stops, names and sizes are in
`computer/beyond/zoom/stops.ts`.

The models are made by `scripts/coa/parts/live.py` (Blender as a Python package: `pip install bpy pillow scipy`) and
packed into `public/coa/live/` by `scripts/coa/live-pack.sh`. Look at the figure alone with
`MODELS=<folder that holds coa/live> npx vite --config scripts/live-page/vite.config.ts` from `client/`.

## Things on the bench

A real object the reader turns, comes nearer to, pulls apart, and watches at work: relay, valve beside transistor and
chip, graphics card, memory tower, flash cells, memory module, sand to chip, the light machine, chiplets, watch, phone,
laptop, server, supercomputer. Everything about one is data in `computer/live/things.ts`: its parts, where the names
stand (`pins`), how it comes apart, and its steps (what is lit, what moves, what runs from where to where, where the
camera goes). `Bench.ts` draws it, `Thing.tsx` is the figure round it. The names and words of the parts come from the
pictures with points (`beyond/photo/`, `fab/`, `today/`), which also stand in where there is no 3D.

A new one: build the model in `scripts/coa/parts/models_*.py`, give it a rule in `things.py` that says which piece belongs
to which part (`LIST=1` prints all pieces), then

```bash
python scripts/coa/parts/things.py /tmp/coa-things relay && sh scripts/coa/live-pack.sh /tmp/coa-things parts
```

and write its entry in `things.ts`. `tests/computer-things.test.js` checks every name against the file. Look at it alone
with the page above and `?thing=relay`.

## Chips with work on them

Seventeen labs of the COA extra part show work on a chip or a board: instructions in a core, warps in a graphics chip,
rows of a memory bank, drives in a case. They all use `<OnChip scene lit warm dark names marks tokens out onTap>`
(`computer/beyond/kit/OnChip.tsx`); a lab only says what is lit and which token is where. `computer/live/chip/` draws it:

| File | What it does |
|---|---|
| `LiveChip.tsx` | The stage, the camera, and the words. Names, numbers and tokens are page text that follows the camera, so they stay sharp |
| `Die.ts` | The parts. A lit part rises and gets a bright rim, a dark one dims, a drive slides out, a token flies in an arch and leaves light behind it |
| `places.ts` | From the places of `beyond/kit/scenes.ts` to the live scene. The first look is the one of the picture |

The picture of the scene stands there until its model has come, and stays where there is no 3D. A plate of silicon is one
skin (`scripts/coa/parts/chips.py`), cut into blocks by the parts of its scene, so a new plate needs only its entry in
`scenes.ts`, its picture and `chips.py <name>`. A board or a case comes as a model with named parts.
`tests/computer-chips.test.js` checks the names. Look at a lab alone with the page above and `?lab=core-wide`.

## Machines that work in the hand

The number wheels that carry (13-01), the plane of magnetic rings (13-04), the printing of a chip and its wafer (17-01 to
17-03), the laptop (18-03, 18-04), the hard disk (10-01, 10-02) and the cells of a DRAM (08-01) do what the reader does to them.
`computer/live/works/` draws them:

| File | What it does |
|---|---|
| `Works.ts` | The base of a machine: light, table, and `make(kind)`, which sets one more of a kind of part. The model holds each kind once |
| `Wheels.ts`, `Cores.ts` | The two machines. Their movement comes from `beyond/rules/wheels.ts` and `memory.ts`, so a tooth is where it has to be at every moment |
| `Print.ts` | Two layers of wiring, grown, lit, dug and filled. The boxes and their heights at every moment are `beyond/rules/print.ts` |
| `Wafer.ts` | All chips of a wafer as one instanced shape. Its colours are those of a grating, so they wander when it is turned |
| `Gate.ts` | One transistor; `beyond/fab/gateModel.ts` builds it for any gate length and any place of the cut, so both can move |
| `Notebook.ts` | The laptop of the Explorer. `live/pages.ts` paints its screen, and single keys go down |
| `Disk.ts` | A hard disk built in code. The motor never stops; `rules/reads.ts` works out seek, wait and read from where the platter stands |
| `Dram.ts` | Cells as glasses of charge. `rules/dram.ts` leaks, opens and refreshes them, also without 3D |
| `LiveWorks.tsx` | The stage, the camera (`live/Look.tsx`, shared with the chips), and the words. A word with `tap` is a button, so the keyboard works too |

The lab keeps the state and the text, gets the machine by `onReady`, and gives its old pictures as `flat`. The models of
the first two come from `scripts/coa/parts/works.py`; a machine without `file` is built in code. `tests/computer-works.test.js` checks them. Look at one alone with `?lab=carry-wheels`.

A lab that shows a thing beside something else (two machines side by side, a graphics card beside a chip) uses `ThingStage`
of `live/Thing.tsx`: only the thing, to turn and pull apart, without steps and names.
