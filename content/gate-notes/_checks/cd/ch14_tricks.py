"""Chapter 14: every trick of the revision works where it says, and fails where it says."""
import os
import random
import sys

sys.path.insert(0, os.path.dirname(__file__))
import _examples14  # noqa: F401  (proves the folded examples)
from _examples14 import counts, names
from _lib06 import Grammar, random_grammars
from _lib09 import RULES, out
from _lib11 import dag
from _lib13 import inner, label, trees
from _tricks import finish, proves

SOME = [g for g in random_grammars(1500, seed=14)]


@proves("trick-last-line")
def one_cell_needs_two_sets():
    """Each cell follows from FIRST of the right side and FOLLOW of the variable; a clean cell does not make the grammar LL(1)."""
    for g in SOME[:400]:
        table = g.ll1_table()
        for v in g.vars:
            for t in [*g.terminals, "$"]:
                mine = [n for n, (a, right) in enumerate(g.rules, 1) if a == v and (t in g.first(right) or "ε" in g.first(right) and t in g.follow(v))]
                assert mine == table.get((v, t), [])
    assert any(not g.is_a("ll1") and any(len(c) == 1 for c in g.ll1_table().values()) for g in SOME)
    g = Grammar("S → A b", "A → a A | ε")
    assert g.follow("A") == {"b"} and [g.rules[n - 1][1] for n in g.ll1_table()[("A", "b")]] == [()]


@proves("trick-yes-climbs")
def yes_climbs():
    """In the LR row a yes stays a yes. LL(1) promises CLR(1) and nothing below, and its no promises nothing."""
    row = ("lr0", "slr", "lalr", "lr1")
    ll = 0
    for g in SOME:
        got = [g.is_a(m) for m in row]
        assert got == sorted(got), g.rules
        if g.is_a("ll1"):
            ll += 1
            assert got[-1]
    assert ll > 50
    assert Grammar("S → A x A y | B y B x", "A → ε", "B → ε").is_a("ll1") and not Grammar("S → A x A y | B y B x", "A → ε", "B → ε").is_a("slr")
    assert Grammar("S → A | B", "A → a A | b", "B → a B | c").is_a("lr0") and any(not g.is_a("ll1") and not g.is_a("lr1") for g in SOME)


@proves("trick-names-nodes")
def names_minus_nodes():
    """With names only: names in SSA - nodes of the DAG = lines that add no node. A number breaks it."""
    rng = random.Random(3)
    for _ in range(3000):
        block = [f"{rng.choice('pqrs')} = " + (rng.choice("abpqrs") if rng.random() < 0.15 else f"{rng.choice('abpqrs')} {rng.choice('+*-')} {rng.choice('abpqrs')}") for _ in range(6)]
        # Lines that add an operator node: the DAG of the first k lines, step by step, without its leaves.
        ops = [dag(block[:k])[1] // 2 for k in range(len(block) + 1)]
        idle = sum(a == b for a, b in zip(ops, ops[1:]))
        assert names(block) - dag(block)[0] == idle, block
    assert names(["x = a + 1"]) - dag(["x = a + 1"])[0] == -1
    assert counts(["p = a * b", "q = p + a", "p = a * b", "r = p - q", "return r"])[:2] == (5, 6)


@proves("trick-only-reads")
def only_reads():
    """No assignment in the called procedures: one output under all five rules. An argument that prints breaks it."""
    rng = random.Random(9)
    for _ in range(300):
        e = lambda: f"{rng.choice(['x', 'y', 'g', '3'])} {rng.choice('+*-')} {rng.choice(['x', 'y', 'g', '2'])}"
        p = f"int g = {rng.randint(1, 5)};\nvoid h(y) {{\n  int x = 7;\n  print({e()});\n}}\nvoid f(x, y) {{\n  print({e()});\n  h({e()});\n  print({e()});\n}}\nvoid main() {{\n  int a = {rng.randint(1, 5)};\n  f(a + g, g);\n}}"
        assert len({out(p, by=b) for b in RULES}) == 1, p
    p = "int g() {\n  print(1);\n  return 2;\n}\nvoid f(x) {\n  print(x + x);\n}\nvoid main() {\n  f(g());\n}"
    assert (out(p, by="value"), out(p, by="name")) == ("1, 4", "1, 1, 4")


@proves("trick-same-number")
def four_names():
    """Reductions, LL rules and inner nodes are one number for one grammar and string; a repaired grammar has another."""
    inside = lambda t: 0 if isinstance(t, str) else 1 + sum(map(inside, t[1:]))
    both = 0
    for g in SOME:
        if g.is_a("ll1") and g.is_a("slr"):
            for w in g.words(4):
                n = inside(g.trees(w)[0])
                assert n == sum(isinstance(a, int) for *_, a in g.ll_parse(w)) == sum(isinstance(a, int) for *_, a in g.lr_parse(w, "slr"))
                both += 1
    assert both > 100
    assert sum(isinstance(a, int) for *_, a in Grammar("S → a S b | c").lr_parse("aacbb", "slr")) == 3


@proves("smallest-case")
def small_sizes():
    """Two registers are enough for every tree of one or two operators, and not for three."""
    assert max(label(t) for n in (2, 3) for t in trees(n)) == 2
    assert max(label(t) for t in trees(4)) == 3 == label("(a + b) * (c - d)") and len(inner(trees(4) and ("+", ("+", "a", "b"), ("-", "c", "d")))) == 3


finish("14-revision")
