"""Viz scenes for dm/03-sets-relations-functions/01-sets. What they show is computed here, so it cannot drift."""
from dmlib import box, heads, spec, step, text

SPECS = {}
show = lambda s: "{" + ", ".join(s) + "}" if s else "∅"  # noqa: E731


def scene(fn):
    SPECS[fn.__name__.replace("_", "-")] = fn()
    return fn


@scene
def power_doubling():
    els = [*heads("P({a, b, c}): every new element doubles the list", "Each element doubles the list", 640)]
    subsets = [[]]
    for x in "abc":
        subsets += [s + [x] for s in subsets]
    assert len(subsets) == 8
    for i, s in enumerate(subsets):
        r, c = divmod(i, 4)
        els.append(box(f"s{i}", 40 + c * 144, 56 + r * 72, 128, 48, show(s), {"x": 12 + (i % 2) * 172, "y": 46 + (i // 2) * 52, "w": 160, "h": 42},
                       size=16, mono=True, **({} if i == 0 else {"hidden": True})))
    els.append(text("n", 320, 226, "1 subset", {"x": 180, "y": 278, "size": 15}, anchor="middle", size=17))
    ids = lambda a, b: range(a, b)  # noqa: E731
    steps = [step("With no element at all there is one subset, the empty set.", ("s0", {"tone": "accent"}))]
    for k, x in enumerate("abc"):
        a, b = 2 ** k, 2 ** (k + 1)
        steps.append(step(f"Now {x} arrives. Keep every old subset, and make a copy of each with {x} in it. {a} become {b}.",
                          *[(f"s{i}", {"tone": "muted"}) for i in ids(0, a)], *[(f"s{i}", {"hidden": False, "tone": "accent"}) for i in ids(a, b)],
                          ("n", {"text": f"{a} × 2 = {b} subsets"})))
    steps.append(step("Three elements, three doublings: 2 × 2 × 2 = 8. With n elements it is 2 to the power n.",
                      *[(f"s{i}", {"tone": "success"}) for i in range(8)], ("n", {"text": "2³ = 8 subsets"})))
    return spec("The power set by doubling", (640, 244), (360, 296), "One subset to begin with. Watch the list grow each time an element is added.", els, steps)


@scene
def product_grid():
    A, B = ["a", "b", "c"], ["1", "2"]
    els = [*heads("A × B for A = {a, b, c} and B = {1, 2}", "A × B as a grid", 640)]
    for j, b in enumerate(B):
        els.append(box(f"h{j}", 250 + j * 120, 46, 108, 34, b, {"x": 100 + j * 126, "y": 44, "w": 116, "h": 32}, size=16, mono=True))
    for i, a in enumerate(A):
        els.append(box(f"r{i}", 150, 88 + i * 48, 88, 40, a, {"x": 16, "y": 84 + i * 48, "w": 74, "h": 40}, size=16, mono=True))
        for j, b in enumerate(B):
            els.append(box(f"p{i}{j}", 250 + j * 120, 88 + i * 48, 108, 40, f"({a}, {b})", {"x": 100 + j * 126, "y": 84 + i * 48, "w": 116, "h": 40}, size=16, mono=True, hidden=True))
    els.append(text("n", 320, 256, "0 pairs", {"x": 180, "y": 254, "size": 15}, anchor="middle", size=17))
    steps = []
    for i, a in enumerate(A):
        steps.append(step(f"First place {a}: it meets every element of B, which gives {len(B)} pairs.",
                          *([(f"r{i - 1}", {"tone": "muted"})] if i else []), (f"r{i}", {"tone": "accent"}),
                          *[(f"p{k}{j}", {"tone": "muted"}) for k in range(i) for j in range(len(B))],
                          *[(f"p{i}{j}", {"hidden": False, "tone": "accent"}) for j in range(len(B))], ("n", {"text": f"{(i + 1) * len(B)} pairs"})))
    steps.append(step("Three rows of two: |A × B| = 3 × 2 = 6. In B × A the pairs are turned round, so it is another set of the same size.",
                      *[(f"p{i}{j}", {"tone": "success"}) for i in range(3) for j in range(2)], ("n", {"text": "3 × 2 = 6 pairs"})))
    return spec("The product as a grid", (640, 274), (360, 270), "The rows are the elements of A, the columns those of B. Every cell is one pair.", els, steps)
