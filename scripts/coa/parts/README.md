# Real hardware for the Computer Organisation course

Modelled in code, rendered with Blender's path tracer. All models are our own: no photo, no licence question. Marks on the chips are invented.

```bash
python3 -m venv /tmp/bl && /tmp/bl/bin/pip install bpy pillow       # Blender as a Python package
/tmp/bl/bin/python scripts/coa/parts/render.py cpu dimm              # FAST=1 for a quick look; pictures land in /tmp/coa-parts
```

| File | Holds |
|---|---|
| `kit.py` | Surfaces (`M`), shapes (`box`, `slab`, `poly`, `cyl`, `text`, `many`), light, camera (`shoot`). 1 unit = 1 cm |
| `models.py` | One function for each part: `cpu`, `dimm`, `ssd`, `dip`, `disk`, small `chip` and `cap` |
| `models_things.py` | Everyday things for the stories, all equally large in the picture (`WEB=public/coa/things render.py counter-1`) |
| `models_memory.py` | Pictures that carry marks and moving layers for chapters 8 and 10: opened disk, platters, washing machines, letterboxes, bookshelves, record player, baggage belt |
| `memory.py` | Renders those into `public/coa/memory/`, seen straight from above, so that a photo panel can draw on them |
| `models_machines.py` | Chapter 18: an opened watch, phone and server, and the aisle of a supercomputer |
| `models_safe.py` | 14-07 and 16-04: a case with four drives (all in, all out), a board with two processors, a memory module with nine chips |
| `models_gpu.py`, `models_mem.py` | Chapters 15 and 16: graphics card, its chip and one group of lanes; memory bank, stacked memory, flash chip and its cells |
| `render.py` | Which part is shown how. Three-quarter from above, light from the upper left, clear background with a soft shadow |
| `table.py` | Operating Systems 3: table, plate, meal and fork of the five philosophers, each seen straight from above (`public/coa/table/`) |
| `live.py` | The nine stops from laptop to transistor as real-time 3D models for the browser (docs/ui/live-3d.md); needs `scipy` too |
| `things.py` | Relay, graphics card, memory tower, phone, server and the others, cut into their parts, as real-time 3D models (`public/coa/parts/`) |
| `chips.py` | The plates of silicon, the case with four drives and the board with two processors for the labs that show work on a chip, as real-time 3D models (`public/coa/parts/`) |
| `works.py` | The number wheels with the works that carry, and the plane of magnetic rings, as real-time 3D models (`public/coa/parts/`) |
| `bench.py` | A drawing of a figure as a circuit board, straight from above (made for all figures by `../boards.mjs`) |

A new group of parts gets its own `models_<group>.py` and uses `kit.py` as it is.

`system.py` makes the pictures of the Operating Systems finale (`public/coa/system/`: the open computer for wide and narrow screens, and the open core). The core needs
`scipy` and the stops of the zoom: `node --experimental-strip-types scripts/coa/stops.mjs` first.
