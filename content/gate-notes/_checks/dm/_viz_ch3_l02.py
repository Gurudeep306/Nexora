"""Viz scenes for dm/03-sets-relations-functions/02-relations. What they show is computed here, so it cannot drift."""
from dmlib import box, heads, spec, step, text

SPECS = {}


def scene(fn):
    SPECS[fn.__name__.replace("_", "-")] = fn()
    return fn


@scene
def power_cycles():
    """Where one arrow of R^k leads from the first point of a ring of 3 and of a ring of 5."""
    rings = [["a", "b", "c"], ["p", "q", "r", "s", "t"]]
    els = [*heads("R has a ring of 3 arrows and a ring of 5 arrows", "A ring of 3 and a ring of 5", 640)]
    for r, ring in enumerate(rings):
        for i, x in enumerate(ring):
            els.append(box(f"r{r}{i}", 40 + i * 114, 60 + r * 84, 92, 48, x, {"x": 10 + i * 69, "y": 50 + r * 72, "w": 62, "h": 44}, size=18, mono=True))
    els.append(text("n", 320, 246, "Power 1", {"x": 180, "y": 214, "size": 15}, anchor="middle", size=17))
    here = lambda k: [k % 3, k % 5]  # noqa: E731
    paint = lambda k, tone="accent": [(f"r{r}{i}", {"tone": tone if i == here(k)[r] else "ink"}) for r in range(2) for i in range(len(rings[r]))]  # noqa: E731
    say = lambda k: f"a goes to {rings[0][here(k)[0]]}, p goes to {rings[1][here(k)[1]]}"  # noqa: E731
    steps = [step("R itself is one step round each ring. From a you come to b, from p to q.", *paint(1), ("n", {"text": f"R¹: {say(1)}"})),
             step("R² is two steps: a to c, and p to r.", *paint(2), ("n", {"text": f"R²: {say(2)}"})),
             step("After 3 steps the short ring is back at a, but the long ring is not back at p.", *paint(3), ("n", {"text": f"R³: {say(3)}"})),
             step("R⁴ moves a to b, just as R does. But p goes to t, so R⁴ is not R.", *paint(4), ("n", {"text": f"R⁴: {say(4)}"})),
             step("After 5 steps the long ring is back, and now the short one is not.", *paint(5), ("n", {"text": f"R⁵: {say(5)}"}))]
    assert next(k for k in range(1, 99) if here(k) == [0, 0]) == 15 and next(k for k in range(2, 99) if here(k) == here(1)) == 16
    steps += [step("Both are back at the start for the first time after 15 steps, the smallest common multiple of 3 and 5.", *paint(15, "success"), ("n", {"text": "R¹⁵: everybody is back home"})),
              step("One more step is the same as the first step. So R to the power 16 equals R, and no smaller power above 1 does.", *paint(16, "success"), ("n", {"text": f"R¹⁶ = R: {say(16)}"}))]
    return spec("Powers of two rings", (640, 264), (360, 228), "One arrow of the k-th power is k steps round a ring. Watch when both rings agree with the start again.", els, steps)
