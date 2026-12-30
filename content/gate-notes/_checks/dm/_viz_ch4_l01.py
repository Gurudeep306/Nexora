"""Viz scene for dm/04-posets-lattices/01-posets-hasse. The lines are computed here, so they cannot drift."""
from dmlib import box, heads, spec, step, text
from orderlib import Poset

SPECS = {}


def scene(fn):
    SPECS[fn.__name__.replace("_", "-")] = fn()
    return fn


@scene
def five_lines():
    """All total orders that contain 1 < 2, 3 < 2, 3 < 4 (the poset of 2024), sorted by who comes first."""
    lines = sorted("".join(p) for p in Poset("1234", ["12", "32", "34"]).lines())
    assert lines == ["1324", "1342", "3124", "3142", "3412"]
    els = [*heads("Lines that keep 1 < 2, 3 < 2 and 3 < 4", "1 < 2, 3 < 2, 3 < 4", 640)]
    for r, line in enumerate(lines):
        for i, x in enumerate(line):
            els.append(box(f"c{r}{i}", 150 + i * 88, 52 + r * 46, 76, 36, x, {"x": 46 + i * 70, "y": 46 + r * 42, "w": 60, "h": 34}, size=18, mono=True, hidden=True))
    els.append(text("n", 320, 304, "0 lines", {"x": 180, "y": 278, "size": 14.5}, anchor="middle", size=17))
    say = {"1324": "Begin with 1. Now only 3 is free, because 2 and 4 both wait for 3. After 3 take 2, then 4.",
           "1342": "The same beginning, but 4 before 2.",
           "3124": "Begin with 3. Now 1 and 4 are free. Take 1, then 2, then 4.",
           "3142": "Take 1, then 4 before 2.",
           "3412": "Take 4 first. Then 1 must come before 2."}
    steps = []
    for r, line in enumerate(lines):
        steps.append(step(say[line], *[(f"c{r - 1}{i}", {"tone": "ink"}) for i in range(4) if r], *[(f"c{r}{i}", {"hidden": False, "tone": "accent"}) for i in range(4)], ("n", {"text": f"{r + 1} {'line' if r == 0 else 'lines'}"})))
    first = [sum(line[0] == x for line in lines) for x in "13"]
    steps.append(step(f"{first[0]} lines begin with 1 and {first[1]} begin with 3. No other element can come first.",
                      *[(f"c{r}{i}", {"tone": ("success" if i == 0 else "ink")}) for r in range(5) for i in range(4)], ("n", {"text": f"{first[0]} + {first[1]} = {len(lines)}"})))
    return spec("All lines of one partial order", (640, 322), (360, 292), "1 must come before 2, and 3 before both 2 and 4. Watch the lines sorted by who comes first.", els, steps)
