"""Chapter 12: every trick works where it says, and fails where it says."""
import os
import random
import sys

sys.path.insert(0, os.path.dirname(__file__))
import _examples12  # noqa: F401  (proves the folded examples)
from _examples12 import smaller
from _lib12 import flow, graphs, names_live, read, tight
from _tricks import finish, proves

r = random.Random(12)


@proves("trick-first-touch", "cse-2015-1-cs-50")
def first_touch():
    """Liveness is decided by the first line with the name on each path; the sets from the equations agree."""
    for g in graphs(r, 400):
        assert g.live() == g.live_by_paths()
    assert names_live([read("x = x + 1")])[0] == {"x"} and "x" not in names_live([read("x = y + 1")], {"x"})[0]
    loop = flow("B1: q = 1 -> B2\nB2: a = k + 2; k = a -> B2 B3\nB3: print a")
    assert "k" in loop.live()["B2"][1] and "k" not in loop.live()["B3"][0]  # the arrow back decides
    g = flow("B1: p = q + r; s = p + q; u = s * v -> B2 B3\nB2: v = r + u -> B4\nB3: q = s * u -> B4\nB4: q = v + r -> B1")
    after2 = g.live()["B2"][1]
    assert not {"q", "p", "s"} & after2 and g.live()["B2"][0] == {"r", "u"} <= g.live()["B3"][0]


@proves("trick-one-name", "cse-2023-cs-27")
def one_name():
    """j and i at the exit of B2 are enough for the four options of 2023."""
    OUT2 = flow("B1: i = m - 1; j = n; a = 10 -> B2\nB2: i = i + 1; j = j - 1 -> B3 B4\nB3: a = 20 -> B4\nB4: i = a + 1 -> B2 EXIT\nEXIT: ").live()["B2"][1]
    options = dict(A={"a"}, B={"a"}, C={"a", "i", "j"}, D={"a", "j"})
    left = {k for k, v in options.items() if ("j" in v) == ("j" in OUT2)}
    assert left == {"C", "D"} and {k for k in left if ("i" in options[k]) == ("i" in OUT2)} == {"D"}


@proves("trick-use-inside", "cse-2026-2-cs-35")
def use_inside():
    """USE[B] is in IN[B] and in OUT of every block before B; a name written first is not promised."""
    lost = 0
    for g in graphs(r, 400):
        a = g.live()
        for b in g.blocks:
            use, _ = g.use_def(b)
            assert use <= a[b][0] and all(use <= a[p][1] for p in g.pred[b])
            lost += any(not x.reads <= a[b][0] for x in g.blocks[b])
    assert lost
    a = flow("B1: a = b + c -> B2 B3\nB2: d = a + e -> B4\nB3: e = a + f -> B1\nB4: g = d + e").live()
    assert a["B3"][1] == {"b", "c", "e", "f"} and a["B1"][0] == {"b", "c", "e", "f"} and {"d", "e"} <= a["B2"][1]


@proves("trick-gap", "trick-break", "cse-2021-2-cs-38")
def two_places():
    """OUT(S1) = IN(S2) always in a row; with two successors it is the union; the two-line programs refute the others."""
    for g in graphs(r, 300):
        a = g.live()
        for b in g.blocks:
            if len(g.succ[b]) == 1:
                assert a[b][1] == a[g.succ[b][0]][0]
            elif g.succ[b]:
                assert a[b][1] == set.union(*(a[s][0] for s in g.succ[b]))
    s = names_live([read("a = b"), read("c = a")], {"c"})
    assert s[1] == {"a"} != read("a = b").reads | s[1]
    s = names_live([read("a = 1"), read("b = a")], {"b"})
    assert s[1] == {"a"} != s[1] | s[2]


@proves("trick-dead-line")
def dead_lines():
    """Taking out a line whose name is dead after it never changes the result, whatever the start values are."""
    def run(code, env):
        env = dict(env)
        for x in code:
            env[x.target] = eval(x.rhs, {}, env)
        return env
    n = 0
    for _ in range(500):
        code = [read(f"{r.choice('abc')} = {r.choice('abc')} + {r.choice(['1', 'a', 'b'])}") for _ in range(5)]
        sets = names_live(code, {"a"})
        for i, x in enumerate(code):
            if x.target not in sets[i + 1]:
                n += 1
                env = {k: r.randint(0, 99) for k in "abc"}
                assert run(code, env)["a"] == run(code[:i] + code[i + 1:], env)["a"]
    assert n > 100


@proves("cse-2025-1-cs-3")
def registers_need_liveness():
    """The fewest registers follow from the live sets alone (chapter 13)."""
    from _lib13 import most_held, registers
    code = ["a = 1", "b = a + 2", "c = b * b", "d = c + b", "return d"]
    assert registers(code) == most_held(code) == 2


@proves("trick-two-questions", "trick-written", "cse-2026-1-cs-32")
def two_questions():
    """The two questions, asked along the paths, give the sets of the equations; a write kills unless it is computed again."""
    for g in graphs(r, 400):
        assert g.available() == g.available_by_paths()
        a = g.available()
        for b in g.blocks:
            written = {x.target for x in g.blocks[b]}
            for e in a[b][0]:
                if not read("t = " + e).reads & written:
                    assert e in a[b][1]
                elif e in a[b][1]:
                    assert any(x.expr == e for x in g.blocks[b])  # computed again
    g = flow("B1: a = b + i -> B2 B3\nB2: a = g * k; f = d - f; a = c * 4 -> B4\nB3: t = g * k; b = c + m -> B4\nB4: x = g * k; y = b + i -> B5\nB5: z = c + m")
    assert tight(g.redundant("B4")) == {"g*k"} and not g.redundant("B5")
    # Equal values in other variables do not count.
    assert flow("B1: b = a; x = a + c; y = b + c").redundant("B1") == []


@proves("trick-smallest")
def smallest():
    """IN of an intersection lies in every OUT before it; with a union it does not."""
    more = 0
    for g in graphs(r, 400):
        a, d = g.available(), g.reaching()
        for b in g.blocks:
            assert all(a[b][0] <= a[p][1] for p in g.pred[b])
            more += any(not d[b][0] <= d[p][1] for p in g.pred[b])
    assert more


@proves("trick-last-write")
def last_write():
    """GEN is the last write of each name, and every other definition of these names stops."""
    for g in graphs(r, 400):
        a = g.reaching()
        for b, xs in g.blocks.items():
            last = {x.target: (b, i) for i, x in enumerate(xs)}
            assert a[b][1] == set(last.values()) | {d for d in a[b][0] if g.blocks[d[0]][d[1]].target not in last}
    g = flow("B1: a = 1; b = a; a = b + 1")
    assert g.reaching()["B1"][1] == {("B1", 1), ("B1", 2)}


@proves("trick-meet-first")
def meet_first():
    """x + y with 2 + 3 and 3 + 2: no constant for the analysis, 5 in every run."""
    a = flow("B1: s = 0 -> B2 B3\nB2: x = 2; y = 3 -> B4\nB3: x = 3; y = 2 -> B4\nB4: s = x + y").constants()["B4"]
    assert a[0]["x"] == a[0]["y"] == a[1]["s"] == "NAC"


@proves("trick-two-words")
def two_words():
    """Each of the four, defined by paths in the past or the future and by some or every, equals its equations."""
    for g in graphs(r, 400):
        assert g.live() == g.live_by_paths() and g.reaching() == g.reaching_by_paths()
        assert g.available() == g.available_by_paths() and g.busy() == g.busy_by_paths()
        # From empty sets an intersection may lose, and never gains.
        assert all(x <= y for b, s in smaller(g, 0).items() for x, y in zip(s, g.available()[b]))


finish("12-data-flow-analysis")
