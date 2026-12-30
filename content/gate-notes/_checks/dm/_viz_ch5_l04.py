"""Viz scene for dm/05-algebraic-structures/04-modular-rings-fields. All values are computed here, so they cannot drift."""
from dmlib import box, heads, spec, step, text

SPECS = {}


def scene(fn):
    SPECS[fn.__name__.replace("_", "-")] = fn()
    return fn


@scene
def square_and_multiply():
    """7^45 modulo 11 with the bits of the exponent."""
    a, k, n = 7, 45, 11
    bits = [int(c) for c in reversed(bin(k)[2:])]
    assert bits == [1, 0, 1, 1, 0, 1]
    els = [*heads(f"{a}⁴⁵ modulo {n} with eight multiplications", f"{a}⁴⁵ modulo {n}", 640)]
    for i, (t, y, ny) in enumerate([("exponent", 74, 72), ("bit of 45", 134, 128), ("power", 194, 184), ("result", 254, 240)]):
        els.append(text(f"h{i}", 24, y + 26, t, {"x": 8, "y": ny + 24, "size": 11.5}, anchor="start", size=15))
    col = lambda i: 540 - i * 82  # noqa: E731
    ncol = lambda i: 308 - i * 45  # noqa: E731
    for i, b in enumerate(bits):
        for r, (t, y, ny) in enumerate([(2**i, 74, 72), (b, 134, 128), (None, 194, 184), (None, 254, 240)]):
            els.append(box(f"c{r}x{i}", col(i), y, 70, 40, "?" if t is None else str(t), {"x": ncol(i), "y": ny, "w": 41, "h": 38}, size=18, mono=True, hidden=r > 1))
    steps = [step(f"45 = 32 + 8 + 4 + 1. In binary this is {bin(k)[2:]}. So 7⁴⁵ = 7³² · 7⁸ · 7⁴ · 7¹.", *[(f"c1x{i}", {"tone": "accent"}) for i, b in enumerate(bits) if b])]
    p, r = a % n, 1
    for i, b in enumerate(bits):
        old = p if i == 0 else None
        if i:
            old, p = p, p * p % n
        new = r * p % n if b else r
        first = f"Start with 7." if i == 0 else f"Square: {old} · {old} = {old * old}, which leaves {p}."
        second = f" The bit is 1, so multiply it in: {r} · {p} = {r * p}, which leaves {new}." if b and i else " The bit is 1, so the result starts with 7." if b else f" The bit is 0, so the result stays {new}."
        r = new
        prev = [(f"c{q}x{i - 1}", {"tone": "ink"}) for q in (0, 1, 2, 3)] if i else []
        steps.append(step(first + second, *prev, (f"c0x{i}", {"tone": "accent"}), (f"c1x{i}", {"tone": "accent" if b else "muted"}), (f"c2x{i}", {"hidden": False, "tone": "accent", "label": str(p)}), (f"c3x{i}", {"hidden": False, "tone": "accent", "label": str(r)})))
    assert r == pow(a, k, n) == 10
    muls = len(bits) - 1 + sum(bits) - 1
    assert muls == 8
    steps.append(step(f"7⁴⁵ leaves {r}. It took 5 squarings and 3 multiplications instead of 44. For an exponent with 600 digits this is the only way.", *[(f"c{q}x5", {"tone": "ink"}) for q in (0, 1, 2)], ("c3x5", {"tone": "success"})))
    return spec("Square and multiply", (640, 316), (360, 296), "How a computer finds a huge power: it squares again and again, and the bits of the exponent say which squares to use. Read from right to left.", els, steps)
