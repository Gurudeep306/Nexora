"""Viz scenes for dm/03-sets-relations-functions/05-countability-proofs. What they show is computed here, so it cannot drift."""
from dmlib import box, heads, spec, step, text

SPECS = {}


def scene(fn):
    SPECS[fn.__name__.replace("_", "-")] = fn()
    return fn


@scene
def integers_list():
    n_max = 8
    z = lambda n: (n + 1) // 2 if n % 2 else -(n // 2)  # noqa: E731
    show = lambda v: str(v).replace("-", "−")  # noqa: E731
    vals = [z(n) for n in range(n_max + 1)]
    assert sorted(vals) == list(range(-4, 5))
    els = [*heads("The integers get the places 0, 1, 2, …", "A place for every integer", 640)]
    els.append(text("a", 20, 74, "integers", {"x": 12, "y": 58, "size": 13}, size=14))
    els.append(text("b", 20, 154, "the list", {"x": 12, "y": 158, "size": 13}, size=14))
    for i, v in enumerate(range(-4, 5)):
        els.append(box(f"z{i}", 20 + i * 67, 86, 60, 40, show(v), {"x": 10 + (i % 5) * 69, "y": 66 + (i // 5) * 40, "w": 62, "h": 34}, size=17, mono=True))
    for n in range(n_max + 1):
        els.append(box(f"p{n}", 20 + n * 67, 166, 60, 40, f"{n}: {show(vals[n])}", {"x": 10 + (n % 5) * 69, "y": 166 + (n // 5) * 40, "w": 62, "h": 34}, size=15, mono=True, hidden=True))
    els.append(text("n", 320, 240, "Start in the middle", {"x": 180, "y": 270, "size": 14.5}, anchor="middle", size=17))
    calm = lambda k: [(f"z{vals[i] + 4}", {"tone": "muted"}) for i in range(k)] + [(f"p{i}", {"tone": "ink"}) for i in range(k)]  # noqa: E731
    now = lambda k: [(f"z{vals[k] + 4}", {"tone": "accent"}), (f"p{k}", {"hidden": False, "tone": "accent"})]  # noqa: E731
    steps = [step("The integers go on in both directions. If the list ran to the right first, the negative numbers would never get a place.", ("n", {"text": "Start in the middle"})),
             step("Place 0 goes to 0.", *now(0), ("n", {"text": "place 0: 0"})),
             step("One step to the right: place 1 goes to 1.", *calm(1), *now(1), ("n", {"text": "place 1: 1"})),
             step("Then one to the left: place 2 goes to −1.", *calm(2), *now(2), ("n", {"text": "place 2: −1"})),
             step("To and fro: 2 and then −2.", *calm(3), *now(3), *now(4), ("n", {"text": "places 3 and 4: 2 and −2"})),
             step("So it goes on, and nobody waits for ever.", *calm(5), *[c for k in range(5, 9) for c in now(k)], ("n", {"text": "k at place 2k − 1, −k at place 2k"})),
             step("Every integer has one place, and every place has one integer. That is a bijection, so the integers are countable.",
                  *[(f"z{i}", {"tone": "success"}) for i in range(9)], *[(f"p{i}", {"tone": "success"}) for i in range(9)], ("n", {"text": "a bijection from ℕ to ℤ"}))]
    return spec("The integers on one list", (640, 260), (360, 284), "The upper row is the integers, the lower row their places. Watch both directions fill up.", els, steps)
