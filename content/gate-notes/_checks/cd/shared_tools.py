"""The shared grammar tools agree with facts known from past papers and with each other."""
from cdlib import Grammar

# GATE 2019 Q43, 2021 (set 2) Q51, 2022 Q19, 2024 (set 2) Q55: items in a goto.
g = Grammar("S -> < L > | id", "L -> L , S | S")
assert len(g.goto(g.states()[0], "<")) == 5
g = Grammar("S -> S # c S | S S | S @ | < S > | a | b | c")
assert len(g.goto(g.goto(g.states()[0], "<"), "<")) == 8
g = Grammar("S -> S + R | R", "R -> R * P | P", "P -> ( S ) | id")
assert len(g.goto(g.closure([g.item("S' -> S ."), g.item("S -> S . + R")]), "+")) == 5
g = Grammar("S -> S S | A a | b A c | B c | b B a", "A -> d #", "B -> @")
assert len(g.goto(g.states()[0], "S")) == 9

# GATE 2025 (set 2) Q30: LALR(1), not SLR(1).
g = Grammar("S -> A a | b A c | d c | b d a", "A -> d")
assert g.is_a("lalr") and not g.is_a("slr")
# GATE 2026 (set 2) Q31: shift-reduce conflicts in the LR(0) table.
g = Grammar("S -> A C B", "A -> a A | ε", "C -> c C | ε", "B -> b B | b")
assert sum(k == "SR" for *_, k, _ in g.conflicts("lr0")) == 5
# GATE 2005 Q60: SLR and LALR have the same number of states, CLR more.
g = Grammar("S -> ( S ) | a")
assert len(g.states()) == len(g.states("lalr")) < len(g.states("lr1"))
# GATE 2020 Q24: reductions.
g = Grammar("S -> a S B | d", "B -> b")
assert sum(isinstance(a, int) for *_, a in g.lr_parse("aaadbbb", "slr")) == 7
# GATE 2019 Q19, 2017 (set 1) Q17: FOLLOW.
g = Grammar("S -> A a", "A -> B D", "B -> b | ε", "D -> d | ε")
assert g.follow("B") == {"a", "d"} and g.first("A") == {"b", "d", "ε"}
g = Grammar("P -> x Q R S", "Q -> y z | z", "R -> w | ε", "S -> y")
assert g.follow("Q") == {"w", "y"}
# GATE 2010 Q38 and 2003 Q57.
assert Grammar("S -> aSa | bS | c").is_a("ll1") and Grammar("S -> CC", "C -> cC | d").is_a("ll1")

# Books often say that every LL(1) grammar is LALR(1). It is not true: this one is LL(1) and LR(1), not LALR(1).
g = Grammar("S -> a A | b B", "A -> C c | D d", "B -> C d | D c", "C -> F E", "D -> F H", "E -> ε", "F -> ε", "H -> ε")
assert g.is_a("ll1") and g.is_a("lr1") and not g.is_a("lalr") and not g.is_a("slr")

# LL and LR runs agree with the search for trees, on every short string.
import itertools  # noqa: E402

for lines in (["E -> T X", "X -> + T X | ε", "T -> F Y", "Y -> * F Y | ε", "F -> ( E ) | id"], ["S -> aSbS | ε"], ["S -> iCtSZ | a", "Z -> eS | f", "C -> b"]):
    g = Grammar(*lines)
    for n in range(6):
        for w in itertools.product(g.terminals, repeat=n):
            made = g.makes(w)
            assert (g.ll_parse(w)[-1][2] == "accept") == made, (lines, w)
            for m in ("slr", "lalr", "lr1"):
                assert (g.lr_parse(w, m)[-1][2] == "accept") == made, (lines, w, m)
assert Grammar("E -> E + E | E * E | id").two_trees(5) == ("id", "*", "id", "*", "id")
assert Grammar("S -> aSbS | bSaS | ε").two_trees(4) is not None and Grammar("S -> aSb | ε").two_trees(6) is None
print("grammar tools agree")
