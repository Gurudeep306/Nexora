"""Viz scene for dm/05-algebraic-structures/03-subgroups-lagrange. All values are computed here, so they cannot drift."""
from dmlib import box, heads, line, spec, step, text
import grouplib as G

SPECS = {}


def scene(fn):
    SPECS[fn.__name__.replace("_", "-")] = fn()
    return fn


@scene
def subgroups_of_twelve():
    """The six subgroups of Z12, one for each divisor, found by walking with each element."""
    Z = G.add(12)
    subs = {len(h): h for h in Z.subgroups()}
    assert sorted(subs) == [1, 2, 3, 4, 6, 12] and len(Z.subgroups()) == 6
    pos = {12: (320, 66), 6: (170, 146), 4: (470, 146), 2: (170, 226), 3: (470, 226), 1: (320, 306)}
    npos = {12: (180, 62), 6: (92, 142), 4: (270, 142), 2: (92, 222), 3: (270, 222), 1: (180, 302)}
    ws, ns = {12: 390, 6: 210, 4: 170, 3: 150, 2: 120, 1: 90}, {12: 316, 6: 162, 4: 130, 3: 120, 2: 100, 1: 80}
    H = 40
    els = [*heads("Every subgroup of the clock with 12 hours", "Every subgroup of Z₁₂", 640)]
    lines = []
    for big in subs:
        for small in subs:
            if subs[small] < subs[big] and not any(subs[small] < subs[m] < subs[big] for m in subs):
                a, b = pos[small], pos[big]
                c, d = npos[small], npos[big]
                lines.append((small, big))
                els.append(line(f"l{small}x{big}", [[a[0], a[1]], [b[0], b[1] + H]], {"points": [[c[0], c[1]], [d[0], d[1] + H]]}, tone="muted"))
    assert sorted(lines) == [(1, 2), (1, 3), (2, 4), (2, 6), (3, 6), (4, 12), (6, 12)]
    for n, h in subs.items():
        (x, y), (u, v) = pos[n], npos[n]
        s = " ".join(map(str, sorted(h)))
        els.append(box(f"s{n}", x - ws[n] / 2, y, ws[n], H, s, {"x": u - ns[n] / 2, "y": v, "w": ns[n], "h": 38, "size": 13.5 if n == 12 else 14.5}, size=17, mono=True, hidden=True))
    steps, seen = [], []
    for n, a, why in [(12, 1, "visits all 12 hours. So do 5, 7 and 11."), (6, 2, "sees 6 hours. So does 10."), (4, 3, "sees 4 hours. So does 9."), (3, 4, "sees 3 hours. So does 8."), (2, 6, "goes there and back: 2 hours."), (1, 0, "stays at home.")]:
        assert Z.generated([a]) == subs[n] and Z.order(a) == n
        steps.append(step(f"The walk with {a} {why}", *([(f"s{seen[-1]}", {"tone": "ink"})] if seen else []), (f"s{n}", {"hidden": False, "tone": "accent"})))
        seen.append(n)
    steps.append(step("That was every element. There are 6 subgroups, with 1, 2, 3, 4, 6 and 12 elements: one for each divisor of 12, and none with 5.", *[(f"s{n}", {"tone": "success"}) for n in subs]))
    steps.append(step("A line joins a subgroup to the next larger one that holds it. It is the same picture as the divisors of 12.", *[(f"l{a}x{b}", {"tone": "accent"}) for a, b in lines]))
    return spec("All subgroups of a clock", (640, 360), (360, 354), "Walk with each element in turn. Each walk is a subgroup, and here there are no others.", els, steps)
