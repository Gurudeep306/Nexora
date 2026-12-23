"""Chapter 7: the figures are what their script writes, and every worked example and general claim of the lessons holds."""
import itertools
import os
import random
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
import _figs07
from _figs07 import FIGS, SCHEMES
from _lib07 import Scheme, free, orders, run_ll
from _text07 import TEXT, answer, block, rules, says
from cdlib import Grammar

_figs07.check()
used = {name for text in TEXT.values() for name in re.findall(r'spec="cd-07-([a-z0-9-]+)"', text)}
assert used == set(FIGS), f"figures without a place, or places without a figure: {sorted(used ^ set(FIGS))}"

# ── every number and output that a figure gives, whichever engine asks ───────
for name, spec in FIGS.items():
    if spec["view"] == "attributes/run":
        d = spec["data"]
        s = Scheme(d["scheme"], d.get("names"))
        for text in d["tries"]:
            s.tree(text)  # exactly one tree

# ── Lesson 1 ────────────────────────────────────────────────────────────────
assert Scheme(rules(block("ex-root"))).value("20 @ 2 ~ 3 @ 5", "v") == 9
says("ex-root", "= 9$")
BIT = ["B → 0 { B.val = 0 }", "B → 1 { B.val = 1 }"]
front = Scheme(["L → B L1 { L.val = B.val * 2 ^ L1.len + L1.val; L.len = L1.len + 1 }", "L → B { L.val = B.val; L.len = 1 }", *BIT])
for n in range(1, 7):
    for w in map("".join, itertools.product("01", repeat=n)):
        assert front.value(w, "val") == int(w, 2)
says("ex-front-bit", "L.val = B.val * 2 ^ L1.len + L1.val", "= 6$")
high = Scheme([r for r in rules(block("ex-height")) if "{" in r][::-1])  # printed from the leaves up


def height(n):
    return 0 if n.rule is None else 1 + max(height(k) for k in n.kids)


for text in ("1", "1 + 2", "1 + 2 + 3", "1 + 2 + 3 + 4"):
    assert high.value(text, "h") == height(high.tree(text))
assert [high.value(t, "h") for t in ("1", "1 + 2", "1 + 2 + 3")] == [2, 3, 4] and "**4**" in answer("ex-height")

# "The operator further from the start symbol binds tighter; X → X op Y groups from the left"
for low, high_, text, value in [("@", "~", "9 @ 2 ~ 3", 9 - 6), ("~", "@", "9 @ 2 ~ 3", 21)]:
    do = {"@": "-", "~": "*"}
    s = Scheme([f"E → E1 {low} T {{ E.v = E1.v {do[low]} T.v }}", "E → T { E.v = T.v }", f"T → T1 {high_} F {{ T.v = T1.v {do[high_]} F.v }}", "T → F { T.v = F.v }", "F → num { F.v = num.val }"])
    assert s.value(text, "v") == value

# ── Lesson 2 ────────────────────────────────────────────────────────────────
listed = Scheme([r.replace("→ L ,", "→ L1 ,") for r in rules(block("ex-list"))])
assert listed.output("( a , a )") == answer("ex-list").strip("`").split() == list("24231")
old = Scheme(["E → E1 + T { print '+' }", "E → T", "T → id { print id.name }"])
new = ["E → T R", "R → + T { print '+' } R1", "R → ε", "T → id { print id.name }"]
late = [new[0], "R → + T R1 { print '+' }", *new[2:]]
for text in ("a", "a + b", "a + b + c", "a + b + c + d"):
    assert old.output(text) == Scheme(new).output(text) == run_ll(Scheme(new), text)
assert old.g.ll1_conflicts() and Scheme(new).g.is_a("ll1")
says("ex-take-out", " ".join(old.output("a + b + c")), " ".join(Scheme(late).output("a + b + c")))

# "the output is the list of reductions, the postorder": one print per rule gives the reductions of the LR parser
for name in ("reduce", "ex-outside", "ex-leftside", "ex-from-output"):
    lines = [line.split(" {")[0] for line in SCHEMES[name]]
    s = Scheme([f"{line} {{ print {i} }}" for i, line in enumerate(lines)])
    for text in FIGS[name]["data"]["tries"]:
        moves = [r[2] - 1 for r in s.g.lr_parse([k for k, _ in s.tokens(text)]) if isinstance(r[2], int)]
        assert [int(x) for x in s.output(text)] == moves and [lines[m] for m in moves] == s.reductions(text)

# ── Lesson 3 ────────────────────────────────────────────────────────────────
assert free(rules(block("ex-judge"))).kind() == "L" and answer("ex-judge").startswith("L-attributed, not S")
pascal = Scheme([r for r in rules(block("ex-type-last")) if "{" in r][::-1] + ["T → int { T.type = int }"])
assert pascal.kind() == "S" and list(pascal.table("a, b : int").items()) == [("b", "int"), ("a", "int")]
arrows = [("a", "b"), ("a", "c"), ("b", "d"), ("c", "d"), ("d", "e")]
fine = lambda p: all(p.index(a) < p.index(b) for a, b in arrows)
assert ["".join(p) for p in itertools.permutations("abcde") if fine(p)] == ["abcde", "acbde"] and not fine("abdce")

# "With an L-attributed definition a circle cannot occur": every value that the L condition allows is used at once
most = Scheme(["S → A { A.i = 0; S.s = A.i + A.s }",
               "A → a A1 A2 { A1.i = A.i; A2.i = A.i + A1.i + A1.s; A.s = A.i + A1.i + A1.s + A2.i + A2.s }",
               "A → b { A.s = A.i }"])
assert most.kind() == "L"


def shape(n):
    return "b" if n == 0 else "a" + shape(k := random.randrange(n)) + shape(n - 1 - k)


random.seed(7)
for _ in range(60):
    need = most.graph(shape(random.randrange(7)))
    done = set()
    while len(done) < len(need):
        ready = {k for k, v in need.items() if k not in done and v <= done}
        assert ready, "a circle"
        done |= ready
# and S is part of L: an assignment that S allows is allowed in L
for data in FIGS["classes"]["data"]["schemes"]:
    assert all(l for _, _, s, l in free(data["lines"]).judge() if s)
assert [free(d["lines"]).kind() for d in FIGS["classes"]["data"]["schemes"]] == ["S", "L", "", ""]

# val[top - n]: the type below the right side in every L → L , id and L → id
g = Grammar("D -> T L", "T -> int", "L -> L , id", "L -> id")
for n in range(1, 5):
    word = ["int", "id", *[t for _ in range(n - 1) for t in (",", "id")]]
    seen = {tuple(r[0]) for r in g.lr_parse(word)}
    assert ("T", "id") in seen and all(s[0] == "T" for s in seen if len(s) > 1)
    assert n == 1 or ("T", "L", ",", "id") in seen
says("ex-pointer", "val[top - 3]", "val[top - 1]")

# ── Lesson 4 ────────────────────────────────────────────────────────────────
AND = lambda less: Scheme(["E → E1 & C { E.type = E1.type == bool and C.type == bool ? bool : error }", "E → C { E.type = C.type }", f"C → F1 < F2 {{ C.type = {less} }}", "F → num"])
assert AND("int").value("1 < 2 & 3 < 4", "type") == "error" and AND("bool").value("1 < 2 & 3 < 4", "type") == "bool"
says("ex-bad-rule", "must set **bool**")
PLAIN = Scheme(["E → E1 + T { E.type = (E1.type == int and T.type == int) ? int : real; E.code = E1.code || T.code || (E.type == int ? '+i' : '+r') }",
                "E → T { E.type = T.type; E.code = T.code }", "T → id { T.type = type(id.name); T.code = id.name }"], {"a": "int", "b": "int", "x": "real"})
assert [PLAIN.value(t, "code") for t in ("a + b", "a + x", "a + b + x")] == ["a b +i", "a x +r", "a b +i x +r"] and PLAIN.kind() == "S"
says("ex-scheme", "E.type = (E1.type == int and T.type == int) ? int : real", "E.code = E1.code || T.code || (E.type == int ? '+i' : '+r')")
print(f"{len(FIGS)} figures, all worked examples and general claims of chapter 7 hold")
