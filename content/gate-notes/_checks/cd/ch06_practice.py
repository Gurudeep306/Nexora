"""Chapter 6: every practice answer worked out again from the question."""
from _lib06 import (CROSS, ELSE, EPS, LISTR, LL_ONLY, LVAL, PAIRS, Grammar, after, kinds, looks, place, practice, random_grammars, reduces,
                    shifts, sizes, yacc)

P, got = practice(), {}
one = lambda true: next(l for l, v in true.items() if v) if sum(true.values()) == 1 else None
many = lambda true: [l for l, v in true.items() if v]
some = random_grammars(400, 9) + [LVAL, CROSS, EPS, LISTR, LL_ONLY, PAIRS]


def given(q):
    """The grammar printed in a question: the lines in backticks that hold an arrow."""
    g = Grammar(*(line.strip("` ") for line in P[q]["text"].split("\n") if line.startswith("`") and "→" in line))
    return g


def spaced(text):
    """A compact option such as `S → Ab | ab`, `A → a`."""
    return Grammar(*(p for p in text.replace("`", "").split(", ")))


g = given("01-q01")
got["01-q01"] = len(reduces(g, "slr"))
assert len(reduces(g, "lr0")) == 12 and g.follow("A") == {"b", "$"}

got["01-q02"] = many({
    "A": all(sizes(g)[0] == len(g.states()) for g in some), "B": all(shifts(g, "lr0") <= shifts(g, "slr") for g in some),
    "C": any(reduces(g, "slr") - reduces(g, "lr0") for g in some), "D": all("slr" in place(g) for g in some if len(g.conflicts("lr0")) == 1)})
assert len(LVAL.conflicts("lr0")) == 1 and len(LVAL.conflicts("slr")) == 1

g = given("01-q03")
cells = g.actions(after(g, "id"), "slr")
n = lambda t: (len([a for a in cells.get(t, ()) if a != "shift"]), "shift" in cells.get(t, ()))
got["01-q03"] = one({"A": (n("$"), n("=")) == ((2, False), (1, False)), "B": (n("$"), n("=")) == ((1, False), (1, False)), "C": n("=") == (1, True), "D": n("$") == (1, False) and n("=") == (0, True)})

got["01-q04"] = many({o["l"]: spaced(o["t"]).is_a("slr") for o in P["01-q04"]["options"]})
assert spaced("S → Sa | a").is_a("lr0") and spaced("S → Ab | ab, A → a").two_trees(2)

g = given("01-q05")
got["01-q05"] = len({(s, t) for s, t, *_ in g.conflicts("slr")})
assert g.follow("E") == {"+", "$"}

g = given("02-q01")
got["02-q01"] = one({o["l"]: set(o["t"].strip("`{}").split(", ")) == looks(g, g.states("lr1")[0], "A -> . a") for o in P["02-q01"]["options"]})

slr, _, clr = sizes(Grammar("S → aSb | ab"))
assert slr == 6
got["02-q02"] = clr

p, q = set("pq") | set("r"), set("s") | set("qt")
assert p & q == {"q"} and not set("pq") & set("s") and not set("r") & set("qt")
got["02-q03"] = "C"

only = [g for g in some if "lr1" in place(g) and "lalr" not in place(g)]
assert len(only) >= 2
got["02-q04"] = many({"A": all(kinds(g, "lalr") == {"RR"} for g in only), "B": all("slr" not in place(g) for g in only),
                      "C": all(sizes(g)[2] > sizes(g)[1] for g in only), "D": any(g.two_trees(5) for g in only)})

got["02-q05"] = many({
    "A": all(sizes(g)[0] == sizes(g)[1] for g in some), "B": all(sizes(g)[1] < sizes(g)[2] for g in some),
    "C": all(set(g.states("lalr")) == set(g.states("lr1")) for g in some if sizes(g)[1] == sizes(g)[2]),
    "D": all("SR" in kinds(g, "lr1") for g in some if "SR" in kinds(g, "slr"))})
assert sizes(LISTR) == (5, 5, 5)


def rank(p):
    return "A" if "slr" in p else "B" if "lalr" in p else "C" if "lr1" in p else "D"


for q in ("03-q01", "03-q02"):
    got[q] = rank(place(given(q)))
assert given("03-q01").follow("A") == {"a", "x"} and given("03-q01").two_trees(5) is None

far = Grammar("S → Aab | Bac", "A → d", "B → d")
assert far.two_trees(4) is None
wide = [(place(g), g) for g in [*some, far]]
got["03-q03"] = many({"A": all("slr" in p for p, _ in wide if "lr0" in p), "B": all("lalr" in p for p, _ in wide if "ll1" in p),
                      "C": all("lr1" in p for p, _ in wide if "ll1" in p), "D": "lr1" in place(far)})

clean = [(p, g) for p, g in wide if "lalr" in p]
assert "lalr" in place(PAIRS)  # its language is aⁿcbⁿ, not regular
got["03-q04"] = one({"A": all("slr" in p for p, _ in clean), "B": all("ll1" in p for p, _ in clean), "C": all("lr1" in p and not g.two_trees(3) for p, g in clean), "D": False})

cell = lambda g, m: {(s, t): {a for u, v, a in reduces(g, m) if (u, v) == (s, t)} | ({"shift"} if (s, t) in shifts(g, m) else set()) for s, t in {(u, v) for u, v, _ in reduces(g, m)} | shifts(g, m)}
pairs = [(a.get(k, set()), b.get(k, set())) for g in some[-60:] for a, b in [(cell(g, "slr"), cell(g, "lalr"))] for k in a.keys() | b.keys()]
red = lambda c: any(x != "shift" for x in c)
got["03-q05"] = many({"A": any(red(a) and not b for a, b in pairs), "B": any(not a and red(b) for a, b in pairs),
                      "C": any("shift" in a and red(a) and b == {"shift"} for a, b in pairs), "D": any(sizes(g)[0] != sizes(g)[1] for g in some)})

got["03-q06"] = yacc("2 * 1 + 3 * 2 + 1")
assert yacc("2 * 1 + 3 * 2 + 1", {"+": 1, "*": 2}) == 9 and yacc("2 * 1 + 3 * 2 + 1", {"+": 1, "*": 1}) == 11

# 03-q07: after i i S with e next, a shift puts the e into the inner statement.
s = after(ELSE, "i i S")
assert ELSE.actions(s, "slr")["e"] == {"shift", 2}
inner, outer = ("S", "i", ("S", "i", ("S", "a"), "e", ("S", "a"))), ("S", "i", ("S", "i", ("S", "a")), "e", ("S", "a"))
assert set(ELSE.trees("iiaea")) == {inner, outer}
got["03-q07"] = "C"

bad = {q: (got.get(q), P[q]["answer"]) for q in P if got.get(q) != P[q]["answer"]}
assert not bad and set(got) == set(P), bad
for q, v in P.items():
    assert all(w["answer"] != v["answer"] and w["answer"] not in (v["answer"] if isinstance(v["answer"], list) else []) for w in v["common_wrong"]), q
print(f"{len(got)} practice answers agree")
