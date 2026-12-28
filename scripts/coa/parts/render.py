"""python render.py <part>... writes <part>.png into $OUT (default /tmp/coa-parts)."""
import os
import sys

import kit
import models
import models_things

OUT = os.environ.get("OUT", "/tmp/coa-parts")
FAST = os.environ.get("FAST")
SHOTS = {
    **{n: (build, dict(size=(640, 480), **{"up": 32, "turn": -28, **shot})) for n, (build, shot) in models_things.SHOTS.items()},
    "cpu": (lambda: models.cpu(), dict(look=(2, 2, 0.1), size=(900, 700), span=6.3, up=46, turn=-32)),
    "dimm": (lambda: models.dimm(), dict(look=(6.65, 1.5, 0.05), size=(1400, 620), span=14.6, up=50, turn=-20)),
    "ssd": (lambda: models.ssd(), dict(look=(4, 1.1, 0.05), size=(1200, 620), span=9, up=48, turn=-24)),
    "dip": (lambda: models.dip(), dict(look=(0.96, 0.4, 0.2), size=(900, 600), span=2.9, up=36, turn=-32)),
    "disk": (lambda: models.disk(), dict(look=(5.05, 7.2, 0.8), size=(1000, 1000), span=18.5, up=52, turn=-34)),
}
if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    for name in sys.argv[1:] or SHOTS:
        kit.reset()
        build, shot = SHOTS[name]
        build()
        if FAST:
            shot = {**shot, "size": tuple(v // 2 for v in shot["size"]), "samples": 32}
        kit.shoot(f"{OUT}/{name}.png", **shot)
