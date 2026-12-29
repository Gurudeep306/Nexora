"""python render.py <part>... writes <part>.png into $OUT (default /tmp/coa-parts).

With WEB=<folder> it also writes <part>.webp there, for the site: public/coa/things holds those of models_things.py.
"""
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


def web(png, folder):
    """The shadow fades out towards the edges, so that no box shows on a light page."""
    from PIL import Image, ImageChops
    a = Image.open(png).convert("RGBA")
    w, h = a.size
    n = w // 11
    ramp = [min(255, round(255 * min(1, i / n) ** 1.4)) for i in range(max(w, h))]
    across, down = Image.new("L", (w, 1)), Image.new("L", (1, h))
    across.putdata([min(ramp[i], ramp[w - 1 - i]) for i in range(w)])
    down.putdata([min(ramp[i], ramp[h - 1 - i]) for i in range(h)])
    fade = ImageChops.multiply(across.resize((w, h)), down.resize((w, h)))
    alpha = a.getchannel("A")
    # Only the shadow fades; what is solid stays.
    a.putalpha(Image.composite(alpha, ImageChops.multiply(alpha, fade), alpha.point(lambda v: 255 if v > 235 else 0)))
    a.save(os.path.join(folder, os.path.basename(png)[:-4] + ".webp"), quality=84, method=6)


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    for name in sys.argv[1:] or SHOTS:
        kit.reset()
        build, shot = SHOTS[name]
        build()
        if FAST:
            shot = {**shot, "size": tuple(v // 2 for v in shot["size"]), "samples": 32}
        kit.shoot(f"{OUT}/{name}.png", **shot)
        if os.environ.get("WEB"):
            web(f"{OUT}/{name}.png", os.environ["WEB"])
