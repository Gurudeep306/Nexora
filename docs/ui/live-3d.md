# Live 3D figures

Drawn by the graphics card while the reader looks, never a film. The base is `client/src/motion/three/`; the first
figure on it is the computer you can go into (`client/src/motion/computer/live/`).

## The base

| File | What it does |
|---|---|
| `Stage3D.tsx` | The stage: studio light, soft shadows, glow, and a picture drawn only when something changes. `<Stage3D label fallback active pool>` with React Three Fiber inside. `Turntable` turns and zooms a scene that stands in one place |
| `pool.ts` | The pool of light: `at`, `half`, `soft`, `dark`. What the figure is about is lit, the rest falls into the dark. The scene may move it in every frame |
| `surface.ts` | `grainy` (fine bumps) and `cells` (rows of logic on a chip), worked out in the shader, no pictures |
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
`inside-the-computer` (`:::lab`), used in lesson `open-a-laptop`. Its CSS repeats `.lx` so that the lesson's own text rules do
not win. Stops, names and sizes are in
`computer/beyond/zoom/stops.ts`.

The models are made by `scripts/coa/parts/live.py` (Blender as a Python package: `pip install bpy pillow scipy`) and
packed into `public/coa/live/` by `scripts/coa/live-pack.sh`. Look at the figure alone with
`MODELS=<folder that holds coa/live> npx vite --config scripts/live-page/vite.config.ts` from `client/`.
