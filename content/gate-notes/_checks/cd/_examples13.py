"""Chapter 13: every folded example worked out."""
from _lib12 import Flow, figure
from _lib13 import accesses, cheapest, colours, edges, fewest, held, label, leaves, moves, orders, registers, spills, strikes_out, tree, trees
from _tricks import proves

lines = lambda name: figure(name)["programs"][0]["lines"]


@proves("ex-label-chain", "ex-label-regroup", "ex-label-numbers")
def small_trees():
    """The labels in the text, by the rule and by trying every order."""
    for t, n in (("((a + b) * c) - d", 2), ("((a + b) + c) + d", 2), ("(a + b) + (c + d)", 3), ("(a - 1) * (b + 2)", 2), ("(a - p) * (b + q)", 3)):
        assert label(t) == n == fewest(t), t
    for k in range(2, 9):
        t = "a + b"
        for i in range(k):
            t = f"({t}) * v{i}"
        assert label(t) == 2


@proves("ex-label-full")
def eight_for_four():
    """No tree with 7 variables or fewer needs 4, and the full tree with 8 does."""
    assert max(label(t) for n in range(2, 8) for t in trees(n)) == 3
    assert label("((a+b)*(c+d)) - ((e+f)*(g+h))") == 4
    for k, v in ((2, 2), (3, 4), (4, 8)):
        assert min(n for n in range(2, 9) if any(label(t) == k for t in trees(n))) == v


@proves("ex-memory-one", "ex-memory-side")
def which_side_is_memory():
    """Registers and lines on both machines."""
    t = "((a + b) * c) - d"
    assert label(t, "right") == 1 == fewest(t, "right") and cheapest(t, "right", 1) == 4 and label(t) == 2
    t = "a - b * c"
    assert [fewest(t, m) for m in ("right", "left")] == [2, 1] == [label(t, m) for m in ("right", "left")]


@proves("ex-memory-short")
def one_register_too_few():
    """5 lines and 4 accesses with two registers, 6 and 6 with one, the best of all programs."""
    t = "(a + b) * (c + d)"
    for swap in (False, True):
        assert cheapest(t, "right", 2, swap) == 5 and cheapest(t, "right", 1, swap) == 6
        got = [round(cheapest(t, "right", k, swap, cost=lambda x: accesses(x) + 1e-6)) for k in (2, 1)]
        assert got == [4, 6]


@proves("ex-side-plus")
def plus_in_either_order():
    """E1 first, its value stored, and then added from memory: 6 lines, which is also the least."""
    assert cheapest("(a + b) + (c + d)", "right", 1, swap=True) == 6
    first = cheapest("a + b", "right", 1) + 1 + cheapest("c + d", "right", 1) + 1
    assert first == 6


def in_order(l, r, first_waits):
    """One register: the lines when one side is done completely before the other. The side done first waits in memory."""
    a, b = (cheapest(x, first_waits[1], 1) if len(x) > 1 else 1 for x in (l, r))
    return a + 1 + b + 1 if first_waits[0] else a + 1 + b + 1 + 1 + 1


@proves("ex-side-machine")
def turned_round():
    """On OP m, R the first operand may wait in memory."""
    assert cheapest("(a + b) - (c - d)", "left", 1) == 6 == in_order("a + b", "c - d", (True, "left"))
    assert in_order("c - d", "a + b", (False, "left")) == 8


@proves("ex-side-two")
def the_wrong_order_costs_a_register():
    """2 in the best order, 3 when the first operand always goes first; the lines are the same."""
    t = "a - b * c"
    assert label(t) == 2 and label(t, first=0) == 3 and cheapest(t, "load", 2) == cheapest(t, "load", 3) == 5


@proves("ex-side-long")
def ten_lines():
    """The least over all programs with one register."""
    assert cheapest("((a - b) - (c - d)) - (e - f)", "right", 1) == 10
    assert cheapest("((a - b) - (c - d)) - (e - f)", "right", 3) == 8


@proves("ex-held-chain", "ex-held-twice", "ex-held-dead")
def bars():
    """The numbers held after each line and the fewest registers, by trying every register."""
    for name, count, n in (("cd-13-ex-held-chain", [1, 1, 1, 1, 0], 1), ("cd-13-ex-held-twice", [1, 1, 1, 2, 0], 2), ("cd-13-ex-held-dead", [1, 2, 3, 0], 3)):
        code = lines(name)
        assert [len(x) for x in held(code)[1:]] == count and registers(code) == n, name
    code = lines("cd-13-ex-held-dead")
    assert registers(code[:2] + code[3:]) == 2


@proves("ex-held-branch")
def two_branches():
    """At the test a, b and p; each side alone never needs more."""
    p = Flow({"top": ["p = a + b", "if p > a"], "then": ["q = a * p", "q = q * q"], "else": ["r = b * p", "s = b + p", "r = r * s"]}, "top-then top-else")
    live = p.live()
    assert live == p.live_by_paths() and held(["p = a + b", "if p > a"], live["top"][1])[1] == {"a", "b", "p"}
    assert held(["q = a * p", "q = q * q"])[:2] == [{"a", "p"}, {"q"}]
    other = held(["r = b * p", "s = b + p", "r = r * s"])
    assert other[:3] == [{"b", "p"}, {"b", "p", "r"}, {"r", "s"}] and max(map(len, other)) == 3


def moved(code, a, b):
    code = list(code)
    code.insert(b - 1, code.pop(a - 1))
    return code


@proves("ex-move-blocked", "ex-move-worse")
def moves_of_one_line():
    """Which moves are allowed, and what they change."""
    code = ["a = 4", "b = 5", "c = a * a", "d = b + c", "return d"]
    assert code == lines("cd-13-ex-blocked") and moved(code, 1, 4) not in orders(code) and moved(code, 2, 3) in orders(code)
    assert len(held(code)[2]) == 2 and len(held(moved(code, 2, 3))[2]) == 1
    code = ["a = 1", "b = 2", "c = a + b", "d = 3", "return c + d"]
    assert code == lines("cd-13-ex-worse") and moved(code, 3, 4) in orders(code)
    assert registers(code) == 2 and registers(moved(code, 3, 4)) == 3 and held(moved(code, 3, 4))[3] == {"a", "b", "d"}


@proves("ex-move-branch")
def into_the_branch():
    """Three values at the test as written, two after the move."""
    old = Flow({"top": ["c = a + b", "d = a * a", "if c > a"], "then": ["y = a * c"], "else": ["z = d * d"]}, "top-then top-else").live()
    new = Flow({"top": ["c = a + b", "if c > a"], "then": ["y = a * c"], "else": ["d = a * a", "z = d * d"]}, "top-then top-else").live()
    assert held(["c = a + b", "d = a * a", "if c > a"], old["top"][1])[2] == {"a", "c", "d"}
    assert max(map(len, held(["c = a + b", "if c > a"], new["top"][1]))) == 2
    assert held(["y = a * c"]) == [{"a", "c"}, {"y"}] and held(["d = a * a", "z = d * d"]) == [{"a"}, {"d"}, {"z"}]


@proves("ex-colour-square", "ex-colour-five")
def rings():
    """An even ring takes 2 colours and is stuck at once, an odd one takes 3; a loop gives a ring of five."""
    assert colours("a-b b-c c-d d-a") == 2 and not strikes_out("a-b b-c c-d d-a", 2)
    assert colours("a-b b-c c-d d-e e-a") == 3
    p = Flow({"B0": ["a = 1", "b = 2"], "B1": ["c = a + 1", "d = b + 1", "e = c + 1", "a = d + 1", "b = e + 1"]}, "B0-B1 B1-B1")
    now = held(["c = a + 1", "d = b + 1", "e = c + 1", "a = d + 1", "b = e + 1"], p.live()["B1"][1])
    es = {frozenset((x, y)) for m in now for x in m for y in m if x != y}
    assert es == {frozenset(e) for e in ("ab", "bc", "cd", "de", "ae")} and max(map(len, now)) == 2


@proves("ex-colour-spill")
def one_node_in_both_triangles():
    """One spill is enough and only c does it."""
    es = "a-b a-c b-c c-d c-e d-e"
    assert spills(es, 2) == 1
    works = [n for n in "abcde" if colours([e for e in map(tuple, (x.split("-") for x in es.split())) if n not in e]) <= 2]
    assert works == ["c"]
