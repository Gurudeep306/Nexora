"""Viz scenes for dm/03-sets-relations-functions/03-equivalence-relations. The numbers are computed here, so they cannot drift."""
from dmlib import box, heads, spec, step, text
from rellib import bell, stirling2

SPECS = {}


def scene(fn):
    SPECS[fn.__name__.replace("_", "-")] = fn()
    return fn


@scene
def stirling_table():
    n_max = 5
    els = [*heads("S(n, k): n elements in exactly k classes", "S(n, k), row by row", 640)]
    for k in range(1, n_max + 1):
        els.append(box(f"h{k}", 118 + (k - 1) * 84, 44, 76, 30, f"k={k}", {"x": 54 + (k - 1) * 49, "y": 44, "w": 46, "h": 28}, size=14, mono=True))
    els.append(box("hb", 548, 44, 76, 30, "all", {"x": 302, "y": 44, "w": 50, "h": 28}, size=14, mono=True))
    for n in range(1, n_max + 1):
        y, ny = 80 + (n - 1) * 42, 78 + (n - 1) * 40
        els.append(box(f"r{n}", 20, y, 90, 36, f"n={n}", {"x": 4, "y": ny, "w": 46, "h": 34}, size=14, mono=True))
        for k in range(1, n + 1):
            els.append(box(f"c{n}{k}", 118 + (k - 1) * 84, y, 76, 36, str(stirling2(n, k)), {"x": 54 + (k - 1) * 49, "y": ny, "w": 46, "h": 34}, size=17, mono=True, **({} if n == 1 else {"hidden": True})))
        els.append(box(f"b{n}", 548, y, 76, 36, str(bell(n)), {"x": 302, "y": ny, "w": 50, "h": 34}, size=17, mono=True, hidden=True))
    els.append(text("t", 320, 314, "One element: one way", {"x": 180, "y": 300, "size": 13.5}, anchor="middle", size=16))
    calm = lambda upto: [(f"c{n}{k}", {"tone": "ink"}) for n in range(1, upto + 1) for k in range(1, n + 1)]  # noqa: E731
    steps = [step("One element forms one class. That is the first row.", ("c11", {"tone": "accent"}), ("b1", {"hidden": False}))]
    for n in range(2, n_max + 1):
        k = {2: 2, 3: 2, 4: 2, 5: 3}[n]
        a, b = (stirling2(n - 1, k - 1), stirling2(n - 1, k) if k < n else 0)
        joined = f"Or it joins one of {k} classes: {k} times {b}. " if b else ""
        steps.append(step(f"Element {n} arrives. For {k} classes: it sits alone next to {k - 1} old {'class' if k == 2 else 'classes'}, {a} {'way' if a == 1 else 'ways'}. {joined}Together {stirling2(n, k)}.",
                          *calm(n - 1), *[(f"c{n}{j}", {"hidden": False, "tone": "accent" if j == k else "ink"}) for j in range(1, n + 1)],
                          (f"c{n - 1}{k - 1}", {"tone": "warning"}), *([(f"c{n - 1}{k}", {"tone": "warning"})] if b else []), (f"b{n}", {"hidden": False}),
                          ("t", {"text": f"S({n}, {k}) = {a}" + (f" + {k} · {b} = {stirling2(n, k)}" if b else "")})))
    steps.append(step("The sum of a row counts all equivalence relations: 1, 2, 5, 15, 52.", *calm(n_max), *[(f"b{n}", {"tone": "success"}) for n in range(1, n_max + 1)], ("t", {"text": "Row sums: 1, 2, 5, 15, 52"})))
    return spec("Counting partitions row by row", (640, 332), (360, 316), "Each number grows out of two numbers in the row above it. The last column is the sum of its row.", els, steps)
