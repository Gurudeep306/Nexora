"""Viz scenes for dm/03-sets-relations-functions/04-functions. What they show is computed here, so it cannot drift."""
import itertools

from dmlib import box, heads, spec, step, text

SPECS = {}


def scene(fn):
    SPECS[fn.__name__.replace("_", "-")] = fn()
    return fn


@scene
def onto_subtract():
    """The 27 functions from {1, 2, 3} to {a, b, c} as words f(1)f(2)f(3)."""
    words = ["".join(w) for w in itertools.product("abc", repeat=3)]
    els = [*heads("All functions from {1, 2, 3} to {a, b, c}", "3 inputs, 3 values: 27", 640)]
    for i, w in enumerate(words):
        els.append(box(f"w{i}", 26 + (i % 9) * 66, 52 + (i // 9) * 50, 58, 38, w, {"x": 6 + (i % 6) * 59, "y": 46 + (i // 6) * 42, "w": 53, "h": 34}, size=16, mono=True))
    els.append(text("n", 320, 226, "27", {"x": 180, "y": 280, "size": 14.5}, anchor="middle", size=17))
    miss = lambda c: [i for i, w in enumerate(words) if c not in w]  # noqa: E731
    assert all(len(miss(c)) == 8 for c in "abc")
    steps = [step("Write a function as the word of its values. The word aba sends 1 to a, 2 to b and 3 to a. There are 3 × 3 × 3 = 27 words.", ("n", {"text": "all: 27"}))]
    gone = set()
    for k, c in enumerate("abc"):
        twice = [words[i] for i in miss(c) if i in gone]
        gone |= set(miss(c))
        say = f"{len(miss(c))} words do without {c}. They are not onto."
        if twice:
            say += f" {' and '.join(twice)} {'is' if len(twice) == 1 else 'are'} struck out for the second time."
        steps.append(step(say, *[(f"w{i}", {"tone": "muted"}) for i in gone if i not in miss(c)], *[(f"w{i}", {"tone": "danger"}) for i in miss(c)], ("n", {"text": f"27 − {' − '.join(['8'] * (k + 1))}"})))
    const = [i for i, w in enumerate(words) if len(set(w)) == 1]
    steps.append(step("aaa, bbb and ccc miss two values each, so they were taken away twice. Add each of them back once.",
                      *[(f"w{i}", {"tone": "muted"}) for i in gone if i not in const], *[(f"w{i}", {"tone": "warning"}) for i in const], ("n", {"text": "27 − 3 · 8 + 3 = 6"})))
    onto = [i for i in range(27) if i not in gone]
    assert len(onto) == 27 - 24 + 3 == 6
    steps.append(step("Six words use all three letters. These are the onto functions, and here also the 3! bijections.",
                      *[(f"w{i}", {"tone": "muted"}) for i in const], *[(f"w{i}", {"tone": "success"}) for i in onto], ("n", {"text": "onto: 6"})))
    return spec("Counting onto functions by taking away", (640, 244), (360, 294), "Each box is one function, written as the word of its values. Watch which words are struck out twice.", els, steps)
