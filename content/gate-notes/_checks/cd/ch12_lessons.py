"""Chapter 12: the rules, the open worked examples, the programs printed above the tasks and the numbers in the text."""
import json
import os
import random
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _examples12 import avail, live, reach
from _lib12 import ROOT, drawn, flow, graphs, names_live, printed, read, tight

# Lesson 1. The first figure, and x at three places of straight code.
assert "x" in live(drawn("cd-12-first"))["B1"][1]
g = drawn("cd-12-walk")
assert [x in live(g)[b][1] for x, b in (("s", "B1"), ("t", "B3"), ("t", "B2"), ("n", "B1"))] == [True, False, True, False]
s = names_live([read(x) for x in ("a = 5", "b = a + 1", "a = b * 2", "print a")])
assert ["a" in x for x in s[1:4]] == [True, False, True]
a = live(flow("B1: p = 1; q = 2 -> B2\nB2: r = p + q; p = r -> B2 B3\nB3: print p"))
assert a["B1"] == (set(), {"p", "q"}) and a["B2"] == ({"p", "q"}, {"p", "q"})
assert names_live([read("x = x + y")], {"x", "z"})[0] == {"x", "y", "z"} != ({"x", "z"} | {"x", "y"}) - {"x"}
s = names_live([read(x) for x in ("x = 5", "y = x + 1", "x = 7", "print x")])
assert "y" not in s[2] and "x" not in names_live([read("x = 5"), read("x = 7"), read("print x")])[1]

# Lesson 2.
g = drawn("cd-12-avail-first")
assert g.redundant("B2") == ["a * b"] and g.redundant("B4") == []
g = flow("B1: a = b * c; d = e + f -> B2 B3\nB2: b = 1; g = e + f -> B4\nB3: h = b * c -> B4\nB4: x = b * c; y = e + f")
avail(g)
assert {b: g.redundant(b) for b in g.blocks} == {"B1": [], "B2": ["e + f"], "B3": ["b * c"], "B4": ["e + f"]}
g = flow("B1: x = a + b -> B2\nB2: y = a + b; a = 1 -> B2 B3\nB3: z = c - d")
assert avail(g)["B2"] == (set(), set()) and avail(g)["B3"][1] == {"c-d"} and not g.redundant("B2")

# Lesson 3.
assert reach(drawn("cd-12-reach-first"))["B4"][0] == {1, 2, 3, 4}
a = reach(flow("B1: x = 1 -> B2 B3\nB2: x = 2 -> B4\nB3: y = x -> B4\nB4: z = x"))
assert (a["B2"][1], a["B3"][1], a["B4"][0], a["B3"][0]) == ({2}, {1, 3}, {1, 2, 3}, {1})
g = flow("B1: a = 3; b = 4 -> B2 B3\nB2: b = a + 1 -> B4\nB3: a = b -> B4\nB4: c = a + b")
before, end = g.constants()["B4"]
assert (before["a"], before["b"], end["c"]) == ("NAC", 4, "NAC")

# The programs above the tasks are the programs of the tasks.
same = lambda x, y: (x.blocks, set(x.arrows)) == (y.blocks, set(y.arrows))
tasks = ["cd-12-live-task", "cd-12-reuse-task", "cd-12-avail-task", "cd-12-reach-task", "cd-12-const-task"]
shown = printed("12-data-flow-analysis")
assert len(shown) == len(tasks) and all(same(x, drawn(n)) for x, n in zip(shown, tasks))

# Any order of the blocks ends with the same live sets, and the least solution is reached in finitely many rounds.
r = random.Random(5)
for g in graphs(r, 200):
    IN, OUT = {b: set() for b in g.blocks}, {b: set() for b in g.blocks}
    for _ in range(12):
        for b in r.sample(list(g.blocks), len(g.blocks)):
            use, made = g.use_def(b)
            OUT[b] = set().union(*(IN[s] for s in g.succ[b]))
            IN[b] = use | (OUT[b] - made)
    assert {b: (IN[b], OUT[b]) for b in g.blocks} == g.live()

# Sound: along a real run every constant that the analysis found is the value in memory.
for g in graphs(r, 400):
    a, env, b = g.constants(), {n: r.randint(0, 9) for n in g.names}, g.start
    for _ in range(12):
        assert all(v == "NAC" or v == env[n] for n, v in a[b][0].items())
        for x in g.blocks[b]:
            env[x.target] = eval(x.rhs, {}, env)
        assert all(v == "NAC" or v == env[n] for n, v in a[b][1].items())
        if not g.succ[b]:
            break
        b = r.choice(g.succ[b])


# The drawings are made by the site's own code. It is compared with these sets in tests/compiler-flow.test.js.
def cases():
    out = []
    for g in graphs(random.Random(2027), 60):
        rows = [f"{b}: {'; '.join(x.text for x in xs)}" + (f" -> {' '.join(g.succ[b])}" if xs is not None and g.succ[b] else "") for b, xs in g.blocks.items()]
        no = {d: f"d{i + 1}" for i, d in enumerate(g.lines)}
        want = {
            "live": g.live(), "busy": {b: (tight(x), tight(y)) for b, (x, y) in g.busy().items()}, "avail": {b: (tight(x), tight(y)) for b, (x, y) in g.available().items()},
            "reach": {b: ({no[d] for d in x}, {no[d] for d in y}) for b, (x, y) in g.reaching().items()},
        }
        out.append({"rows": rows, **{k: {b: [sorted(x), sorted(y)] for b, (x, y) in v.items()} for k, v in want.items()}, "constants": {b: list(v) for b, v in g.constants().items()}})
    return json.dumps(out, separators=(",", ":"), sort_keys=True) + "\n"


path = os.path.join(ROOT, "tests/fixtures/compiler-flow.json")
if "--write" in sys.argv:
    open(path, "w", encoding="utf-8").write(cases())
assert open(path, encoding="utf-8").read() == cases(), "run ch12_lessons.py --write"
print("rules, worked examples and the test cases for the drawings hold")
