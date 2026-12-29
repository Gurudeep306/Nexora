"""python system.py [name...] writes the computer of the last Operating Systems chapter into public/coa/system (as .webp), seen straight from above. FAST=1 for a look.

The open drive stands at the origin, everything else round it, so the arm (public/coa/memory/arm.webp) can be laid over it. The places are those of
client/src/motion/system/whole/board.ts. "core" is the face of one core; it needs node --experimental-strip-types scripts/coa/stops.mjs /tmp/coa-stops.json."""
import json
import os
import sys

from PIL import Image

import kit
import memory
import models
import models_memory as mm

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../public/coa/system")


def desk(cpu, dimm, ssd):
    memory.table()
    mm.drive()
    models.cpu(*cpu)
    models.dimm(*dimm)
    models.ssd(*ssd)


def core():
    from models_package import core as face
    face(None, next(s for s in json.load(open(os.environ.get("STOPS", "/tmp/coa-stops.json")))["stops"] if s["id"] == "core"))


# x, y, w, d of what the camera sees, in cm; y points up here, down in the figure.
SCENES = {
    "wide": (lambda: desk((-13.8, 6.8), (-13.9, 11.6), (-8.9, 7.7)), (-14.5, -0.5, 25.2, 15.7), 2400),
    "tall": (lambda: desk((-1.6, 23.4), (-1.6, 19.9), (3.6, 24.3)), (-2.25, 7.8, 14.6, 20.0), 1100),
    "core": (core, (-5, -4, 10, 8), 1400),
}
if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    for name in sys.argv[1:] or SCENES:
        kit.reset()
        build, (x, y, w, d), px = SCENES[name]
        build()
        tmp = f"/tmp/coa-system-{name}.png"
        memory.flat(tmp, w, d, px, look=(x + w / 2, y + d / 2, 0))
        im = Image.open(tmp)
        im.save(os.path.join(OUT, f"{name}.webp"), quality=84, method=6)
        print(name, im.size, flush=True)
