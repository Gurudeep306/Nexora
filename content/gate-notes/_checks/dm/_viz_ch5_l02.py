"""Viz scene for dm/05-algebraic-structures/02-groups. All values are computed here, so they cannot drift."""
from dmlib import box, heads, spec, step, text
import grouplib as G

SPECS = {}


def scene(fn):
    SPECS[fn.__name__.replace("_", "-")] = fn()
    return fn


@scene
def inverse_pairs():
    """The 8 numbers of the group modulo 15: pairs of inverses, and those that stay alone."""
    U = G.units(15)
    alone = [a for a in U.e if U.inverse(a) == a]
    pairs = [(a, U.inverse(a)) for a in U.e if a < U.inverse(a)]
    assert alone == [1, 4, 11, 14] and pairs == [(2, 8), (7, 13)]
    els = [*heads("Everyone looks for a partner: × modulo 15", "Partners: × modulo 15", 640),
           text("hp", 170, 66, "pairs", {"x": 90, "y": 60, "size": 14}, anchor="middle", size=16), text("ha", 470, 66, "their own inverse", {"x": 262, "y": 60, "size": 14}, anchor="middle", size=16)]
    for r, (a, b) in enumerate(pairs):
        for i, v in enumerate((a, b)):
            els.append(box(f"n{v}", 90 + i * 90, 90 + r * 74, 66, 54, str(v), {"x": 24 + i * 70, "y": 80 + r * 64, "w": 56, "h": 48}, size=21, mono=True))
    for i, v in enumerate(alone):
        els.append(box(f"n{v}", 390 + (i % 2) * 90, 90 + (i // 2) * 74, 66, 54, str(v), {"x": 196 + (i % 2) * 70, "y": 80 + (i // 2) * 64, "w": 56, "h": 48}, size=21, mono=True))
    s = [step("Eight numbers have an inverse modulo 15. Each one looks for the number that brings the product back to 1.")]
    for a, b in pairs:
        s.append(step(f"{a} · {b} = {a * b}, and {a * b} leaves 1. So {a} and {b} are partners. Two numbers are taken.", (f"n{a}", {"tone": "accent"}), (f"n{b}", {"tone": "accent"})))
    s.append(step(f"Pairs always take an even number: 4 are gone. The group has 8 elements, so an even number must be left, too.", *[(f"n{v}", {"tone": "muted"}) for p in pairs for v in p]))
    s.append(step("1 is left: 1 · 1 = 1. But one alone would be odd. So there must be at least one more.", ("n1", {"tone": "success"})))
    s.append(step("Here there are three more: 4 · 4 = 16, 11 · 11 = 121 and 14 · 14 = 196 all leave 1.", *[(f"n{v}", {"tone": "success"}) for v in alone[1:]]))
    return spec("Every element looks for its inverse", (640, 256), (360, 220), "Pairs take away an even number. What is left in a group with an even number of elements?", els, s)
