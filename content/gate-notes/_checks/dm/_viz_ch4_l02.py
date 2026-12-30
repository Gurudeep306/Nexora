"""Viz scene for dm/04-posets-lattices/02-lattices. The joins, meets and partners are computed here, so they cannot drift."""
import math

from dmlib import box, heads, spec, step, text
from orderlib import divisors

SPECS = {}


def scene(fn):
    SPECS[fn.__name__.replace("_", "-")] = fn()
    return fn


@scene
def divisor_partners():
    """The complements in the divisors of 30 (each has one) and of 12 (2 and 6 have none)."""
    els = [*heads("Who completes whom?", "Who completes whom?", 640)]
    sets = {30: divisors(30), 12: divisors(12)}
    for r, (n, P) in enumerate(sets.items()):
        y, ny = 86 + r * 124, 78 + r * 118
        els.append(text(f"h{n}", 40, y - 12, f"divisors of {n}", {"x": 12, "y": ny - 10, "size": 13.5}, anchor="start", size=15))
        for i, d in enumerate(P.e):
            els.append(box(f"d{n}x{d}", 40 + i * 71, y, 60, 40, str(d), {"x": 10 + i * 43, "y": ny, "w": 39, "h": 36}, size=17, mono=True))
        els.append(text(f"n{n}", 40, y + 66, " ", {"x": 12, "y": ny + 58, "size": 13.5}, anchor="start", size=16))
    steps, old = [], []
    tone = lambda n, ds, t: [(f"d{n}x{d}", {"tone": t}) for d in ds]  # noqa: E731
    for a in (1, 2, 3, 5):
        b = 30 // a
        assert sets[30].complements(a) == [b] and math.lcm(a, b) == 30 and math.gcd(a, b) == 1
        steps.append(step(f"{a} and {b}: the lcm is 30 and the gcd is 1. They are partners.", *tone(30, old, "ink"), *tone(30, (a, b), "success"), ("n30", {"text": f"lcm({a}, {b}) = 30,  gcd({a}, {b}) = 1"})))
        old = [a, b]
    steps.append(step("Every divisor of 30 has a partner, because each prime of 30 belongs to exactly one of the two.", *tone(30, sets[30].e, "success"), ("n30", {"text": "8 of 8 have a partner"})))
    assert [sets[12].complements(x) for x in (1, 3, 2, 6)] == [[12], [4], [], []]
    steps.append(step("Now 12 = 2 · 2 · 3. Here 1 and 12 are partners, and so are 3 and 4.", *tone(12, (1, 12, 3, 4), "success"), ("n12", {"text": "lcm(3, 4) = 12,  gcd(3, 4) = 1"})))
    steps.append(step("Try 2 with 6, the other number that is left. The gcd is 2 and not 1, and the lcm is only 6.", *tone(12, (1, 12, 3, 4), "ink"), *tone(12, (2, 6), "danger"), ("n12", {"text": f"lcm(2, 6) = {math.lcm(2, 6)},  gcd(2, 6) = {math.gcd(2, 6)}"})))
    steps.append(step("2 and 6 hold one of the two factors 2. A partner would have to hold the other one, but then both contain a 2 and the gcd is not 1.", ("n12", {"text": "2 and 6 have no partner"})))
    return spec("Partners among the divisors of 30 and of 12", (640, 290), (360, 268), "Two divisors are partners when their lcm is the whole number and their gcd is 1. Watch where it fails.", els, steps)
