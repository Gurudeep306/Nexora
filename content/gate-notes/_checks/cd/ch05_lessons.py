"""Chapter 5: what the open lessons say, worked out again (the folded examples and the tricks are in ch05_tricks.py)."""
from _lib05 import (BOOK, EXP, FULL, LIST, NEST, SUM, Grammar, bad_sets, functions, handles, is_operator, kinds, lines, neighbours, path, prec_parse, printed,
                    relations, size, stacks, strings, the_tree, viable, w)

# ------------------------------------------------------------- 1: shift, reduce, handle
g = Grammar("S -> a A B", "A -> A b | b", "B -> d")
hs = handles(the_tree(g, "abbd"))
assert [" ".join(h[0]) for h in hs] == ["b", "A b", "d", "a A B"]
assert [" ".join(h[3]) for h in hs] == ["a b b d", "a A b d", "a A d", "a A B"]

# The handle always ends at the top of the stack and only tokens stand after it.
for rules, longest in [(SUM, 7), (EXP, 7), (NEST, 7), (LIST, 7), (("S -> A b", "A -> a A | ε"), 6)]:
    g = Grammar(*rules)
    for word in strings(g, longest):
        t = the_tree(g, " ".join(word))
        for right, _, at, line in handles(t):
            assert not set(line[at + len(right):]) & set(g.vars)
        # reductions = inner nodes = derivation steps, and the parser's own run makes the same ones
        assert len(handles(t)) == size(t) == len(lines(t)) - 1 == len(lines(t, last=False)) - 1
        acts = [a for *_, a in g.lr_parse(word)]
        assert acts.count("shift") == len(word) and len([a for a in acts if isinstance(a, int)]) == size(t)

assert size(the_tree(Grammar(*LIST), "n , n , n , n")) == 4 and len(w("n , n , n , n")) == 7
t = the_tree(Grammar("S -> A B", "A -> a", "B -> b c"), "abc")
assert [" ".join(x) for x in lines(t)] == ["S", "A B", "A b c", "a b c"]

# Viable prefixes: from the derivations and from the automaton the same, for every string of up to 4 symbols.
import itertools
for rules, longest in [(SUM, 9), (NEST, 11), (("S -> A B", "A -> a", "B -> b"), 4), (LIST, 9)]:
    g = Grammar(*rules)
    seen = viable(g, longest)
    for n in range(5):
        for s in itertools.product([*g.vars, *g.terminals], repeat=n):
            assert (s in seen) == bool(path(g, s)), (rules, s)
seen = viable(Grammar(*SUM), 7)
assert [w(x) in seen for x in ("E +", "E + n", "T +", "E + E")] == [True, True, False, False]

# --------------------------------------------------------------------------- 2: items
g = Grammar("S -> ( S ) S | ε")
i0 = g.states()[0]
assert len(i0) == 3 and len(g.goto(i0, "(")) == 3
g = Grammar("S -> a A b | a B c | d A c", "A -> x", "B -> x")
meet = lambda g, *t: any({g.item(x) for x in t} <= s for s in g.states())
assert meet(g, "S -> a . A b", "S -> a . B c") and not meet(g, "S -> a . A b", "S -> d . A c") and meet(g, "S -> d . A c", "A -> . x")
# Moved items of one set have one symbol before the dot, in every grammar here.
for rules in [SUM, EXP, FULL, BOOK, NEST, LIST, ("S -> a S | a a b",)]:
    g = Grammar(*rules)
    for s in g.states()[1:]:
        assert len({g._rule(n)[1][d - 1] for n, d in s if d}) == 1
assert [len(s) for s in Grammar("S -> a S | b").states()] == [3, 1, 3, 1, 1]

# ----------------------------------------------------------------------- 3: conflicts
assert kinds(printed("A -> x .", "B -> x .", "A -> x . y"), "xyz") == {"SR", "RR"}
assert kinds(printed("A -> x .", "B -> x .", "A -> x . y"), "xz") == {"RR"}
g = Grammar("S -> a S b | ε")
assert bad_sets(g) == (2, 2) and bad_sets(g, "RR") == (0, 0)
assert Grammar("S -> a S b | a b").is_a("lr0")

# The table of S -> ( S ) | a, numbered as in the figure.
g = Grammar("S -> ( S ) | a")
s = g.states()
at = [0, *(s.index(path(g, p)) for p in (("(",), ("(", "S"), ("(", "S", ")")))]
assert at == [0, 2, 4, 5] and s.index(g.goto(s[0], "S")) == 1
assert g.actions(s[5], "lr0") == {t: {1} for t in ("(", ")", "a", "$")}
assert g.is_a("lr0")

# ---------------------------------------------------------------------- 4: precedence
bad = Grammar("E -> E A E | ( E ) | n", "A -> + | *")
good = Grammar("E -> E + E | E * E | ( E ) | n")
assert not is_operator(bad) and is_operator(good)
assert set(strings(bad, 5)) == set(strings(good, 5))
both = relations(Grammar("E -> E + E | n"))
assert both[("+", "+")] == {"<", ">"}

# LEADING and TRAILING give exactly the relations that the parse trees of short strings show.
for rules, longest in [(SUM, 5), (FULL, 5), (("E -> E + E | n",), 5), (("S -> ( S ) | n",), 5), (("P -> n ^ P | n",), 5), (("S -> a S b S | c",), 7)]:
    g = Grammar(*rules)
    assert relations(g) == neighbours(g, longest), rules

g = Grammar(*FULL)
r = relations(g)
assert prec_parse(r, w("n + n * n")) == [("n",), ("n",), ("n",), ("*",), ("+",)]
assert r[("+", "*")] == {"<"} and r[("*", "+")] == {">"} and ("n", "n") not in r
b = relations(Grammar("E -> E + T | T", "T -> T * F | F", "F -> ( E ) | n"))
assert b[("(", "+")] == {"<"} and b[("+", "(")] == {"<"}  # not an order
for rules in (SUM, EXP, NEST, LIST, ("S -> A b", "A -> a A | ε"), ("E -> E + E | n",)):
    g = Grammar(*rules)
    assert strings(g, 6) == sorted(g.words(6), key=lambda x: (len(x), x))
print("the four lessons of chapter 5 hold")
