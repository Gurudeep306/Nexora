"""Chapter 6: the key of every past question, worked out again."""
from _lib06 import (AMB, BRACKETS, CC, CROSS, EPS, LL_ONLY, LVAL, SUML, Grammar, bank, finished, kinds, place, random_grammars, reduces,
                    shifts, sizes, yacc)

B, got = bank(), {}


def one(true):
    ls = [l for l, v in true.items() if v]
    assert len(ls) == 1, true
    return ls[0]


some = random_grammars(300, 7) + [LVAL, CROSS, EPS, CC, LL_ONLY, SUML, BRACKETS]
n = [sizes(g) for g in some]
got["cse-2003-cs-17"] = one({"A": all(a < b for a, b, _ in n), "B": all(a == b for a, b, _ in n), "C": all(a > b for a, b, _ in n)})

n1, n3, n2 = sizes(BRACKETS)
assert (n1, n3, n2) == (6, 6, 10)
got["cse-2005-cs-60"] = one({"A": n1 < n2 < n3, "B": n1 == n3 < n2, "C": n1 == n2 == n3, "D": n1 >= n3 >= n2})

# 2013: the two sets are the states after c, read before and after the first X.
g = Grammar("S -> X X", "X -> c X | d")
st = g.states("lr1")
one_, two = g.goto(st[0], "c"), g.goto(g.goto(st[0], "X"), "c")
strip = lambda s: {(a, b) for a, b, _ in s}
assert {t for *_, t in one_} == {"c", "d"} and {t for *_, t in two} == {"$"}
union = one_ | two
cells = g.actions(union, "lalr")
false = {1: strip(one_) == strip(two), 2: not any("shift" in a and len(a) > 1 for a in cells.values()),
         3: not any(sum(x != "shift" for x in a) > 1 for a in cells.values()),
         4: strip(one_) == strip(two) and strip(g.goto(one_, "c")) == strip(g.goto(two, "c"))}
assert not finished(g, union)
got["cse-2013-cs-40"] = one({l: {k for k, v in false.items() if v} == s for l, s in {"A": {1}, "B": {2}, "C": {1, 4}, "D": {1, 2, 3, 4}}.items()})

more = some + random_grammars(500, 8)
sr = lambda m: [("SR" in kinds(g, m)) for g in more]
got["cse-2008-cs-55"] = one({l: sr("lalr") == other for l, other in {"A": sr("slr"), "B": sr("lr1"), "C": sr("lr0"), "D": ["RR" in kinds(g, "lalr") for g in more]}.items()})

# 2022: A falls to a grammar; B and C are facts about compilers (the parser and later phases use the symbol table; data flow
# analysis serves optimisation); D: every deterministic context-free language has an LR(1) grammar (Knuth, 1965).
assert not kinds(CROSS, "lr1") and "RR" in kinds(CROSS, "lalr")
got["cse-2022-cs-3"] = "D"

p = place(Grammar("S -> A a | b A c | d c | b d a", "A -> d"))
got["cse-2025-2-cs-30"] = one({"A": not p & {"slr", "lalr"}, "B": "lr1" in p and "lalr" not in p, "C": "lalr" in p and "slr" not in p, "D": {"slr", "lalr"} <= p})

# “X is more powerful than Y”: X takes all of Y's grammars and some more.
taken = [place(g) for g in some]
over = lambda x, y: all(x in p for p in taken if y in p) and any(x in p and y not in p for p in taken)
assert over("lalr", "slr") and over("lr1", "lalr") and over("lr1", "ll1") and not over("slr", "ll1") and not over("ll1", "slr") and not over("lalr", "ll1")
got["cse-1998-a-26"] = one({"A": over("slr", "lalr"), "B": over("lalr", "lr1"), "C": over("lr1", "lalr"), "D": all(p & {"slr", "lalr", "lr1"} in (set(), {"slr", "lalr", "lr1"}) for p in taken)})
names = {"A": "ll1", "B": "lr1", "C": "slr", "D": "lalr"}
got["cse-1999-a-17"] = one({l: all(over(m, o) for o in names.values() if o != m) for l, m in names.items()})
three = ("slr", "lalr", "lr1")
top = next(m for m in three if all(over(m, o) for o in three if o != m))
easy = min(three, key=lambda m: (sum(s[three.index(m)] for s in n), three.index(m)))  # fewest states; SLR needs only FOLLOW
got["cse-2015-3-cs-16"] = one({"A": (easy, top) == ("slr", "lalr"), "B": (easy, top) == ("lr1", "lalr"), "C": (easy, top) == ("slr", "lr1"), "D": (easy, top) == ("lalr", "lr1")})
true = {k for k, v in {"I": over("lr1", "slr"), "II": over("slr", "lalr"), "III": over("slr", "lr1")}.items() if v}
got["cse-2017-2-cs-6"] = one({"A": true == {"I"}, "B": true == {"II"}, "C": true == {"III"}, "D": true == {"II", "III"}})

s1 = all(g.two_trees(4) is None for g, p in zip(some, taken) if "slr" in p) and "slr" not in place(LVAL) and LVAL.two_trees(6) is None
s2 = True  # CYK on a grammar in Chomsky normal form: n(n+1)/2 cells, at most n cuts each
got["cse-2021-1-cs-5"] = one({"A": s1 and not s2, "B": not s1 and s2, "C": s1 and s2, "D": not s1 and not s2})

same_shift = all(shifts(g, "slr") == shifts(g, "lalr") for g in some)
other = [g for g in some if reduces(g, "slr") != reduces(g, "lalr")]
filled = lambda g, m: shifts(g, m) | {(s, t) for s, t, _ in reduces(g, m)}
got["cse-1992-a-2-xiv"] = [l for l, v in {
    "A": any(set(g.states()) != {frozenset((a, b) for a, b, _ in s) for s in g.states("lalr")} for g in some),
    "B": same_shift, "C": bool(other), "D": any(filled(g, "slr") != filled(g, "lalr") for g in other)}.items() if v]

assert kinds(AMB, "lalr") == {"SR"}  # no reduce-reduce; and Yacc's rule for it is to shift
got["cse-2005-cs-83a"] = "C"
v = {"A": yacc("3 * 2 + 1", {"+": 1, "*": 1}), "B": yacc("3 * 2 + 1", {"+": 1, "*": 1}, "+*"), "C": yacc("3 * 2 + 1", {"+": 1, "*": 2}), "D": yacc("3 * 2 + 1", {"+": 2, "*": 1})}
assert v == {"A": 7, "B": 9, "C": 7, "D": 9}
# The default gives the results of B on every expression tried, and those of D not on all.
tries = ["3 * 2 + 1", "2 + 1 * 3", "4 * 2 + 1 * 3", "1 + 2 * 3 + 4", "2 * 3 * 4 + 1"]
assert all(yacc(t) == yacc(t, {"+": 1, "*": 1}, "+*") for t in tries) and any(yacc(t) != yacc(t, {"+": 2, "*": 1}) for t in tries)
got["cse-2005-cs-83b"] = "B"

bad = {k: (a, B[k]["answer"]) for k, a in got.items() if a != B[k]["answer"]}
assert not bad and len(got) == 14, bad
print("14 past-question keys agree")
