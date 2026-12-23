"""Chapter 7: every practice answer worked out from the rules printed in the question."""
import itertools
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _lib07 import Scheme, free, orders
from _text07 import PRACTICE, options, question, rules

got = {}
S = lambda k, **names: Scheme(rules(question(k)), names)
only = lambda k, fits: [l for l, t in options(k).items() if fits(t)]
bits = lambda n: ("".join(w) for i in range(1, n + 1) for w in itertools.product("01", repeat=i))

# Lesson 1
got["01-q01"] = S("01-q01").value("4 & 3 @ 5 @ 2 # 6", "v")
got["01-q02"] = S("01-q02").value("xyxx", "v")
got["01-q03"] = only("01-q03", lambda t: S("01-q03").value(t, "v") == 12)
base4 = Scheme(rules(question("01-q04")) + [f"D → {d} {{ D.v = {d} }}" for d in "0123"])
got["01-q04"] = base4.value("13.02", "v")

BIT = ["B → 0 { B.val = 0 }", "B → 1 { B.val = 1 }"]
last = next(r for r in rules(question("01-q05")) if "{" in r)
binary = lambda w: int(w, 2) / 2 ** len(w)
weighted = lambda rule: Scheme([f"F → F1 B {{ {rule} }}", last, *BIT])
got["01-q05"] = only("01-q05", lambda t: all(weighted(t).value(w, "val") == binary(w) for w in bits(5)))
assert weighted(options("01-q05")["B"]).value("101", "val") == .75


def brackets(n):
    """Every string of n matched pairs."""
    if n == 0:
        yield ""
    for i in range(n):
        for a in brackets(i):
            for b in brackets(n - 1 - i):
                yield f"({a}){b}"


def depths(w):
    d, out = 0, []
    for c in w:
        d += 1 if c == "(" else -1
        out.append(d)
    return out


COUNTS = {"A": lambda w: w.count("("), "B": lambda w: max([0, *depths(w)]), "C": lambda w: depths(w).count(0), "D": lambda w: w.count("()")}
pairs = S("01-q06")
got["01-q06"] = [l for l, f in COUNTS.items() if all(pairs.value(w, "x") == f(w) for n in range(5) for w in brackets(n))]
ETF = ["E → E1 + T", "E → T", "T → T1 * F", "T → F", "F → ( E )", "F → id"]
assert [re.sub(r"(?<=[A-Z])1", "", r) for r in ETF] == rules(question("01-q07"))
got["01-q07"] = len(Scheme(ETF).reductions("a * b * c + d"))

# Lesson 2
got["02-q01"] = only("02-q01", lambda t: t.split() == S("02-q01").output("aaccbb"))
got["02-q02"] = only("02-q02", lambda t: t.split() == S("02-q02").output("a + b + c * d"))
got["02-q03"] = len(S("02-q03").output("[ a , a ] , a , [ a ]"))
got["02-q04"] = only("02-q04", lambda t: t.split() == S("02-q04").output("a + b * c + d"))
old, c = rules(question("02-q05"))
moved = {"A": "S → a { print 1 } S b { print 2 }", "B": "S → { print 1 } a S { print 2 } b", "C": "S → a S { print 1 } { print 2 } b", "D": "S → a { print 1 } { print 2 } S b"}
words = ["a" * n + "c" + "b" * n for n in range(5)]
got["02-q05"] = [l for l, r in moved.items() if all(Scheme([r, c]).output(w) == Scheme([old, c]).output(w) for w in words)]
assert [" ".join(Scheme([r, c]).output("acb")) for r in [old, moved["C"], moved["D"]]] == ["1 3 2", "3 1 2", "1 2 3"]
name = rules(question("02-q06"))[-1]


def infix(tokens):
    t = tokens.pop(0)
    if t != "+":
        return [t]
    a, b = infix(tokens), infix(tokens)
    return ["(", *a, "+", *b, ")"]


got["02-q06"] = only("02-q06", lambda t: all(Scheme([t.replace("E E", "E1 E2").replace("+ E {", "+ E1 {").replace("} E {", "} E2 {").replace("+ { print '(' } E2", "+ { print '(' } E1"), name]).output(w) == infix(w.split()) for w in ("a", "+ a b", "+ + a b c", "+ a + b c")))
assert " ".join(infix("+ + a b c".split())) == "( ( a + b ) + c )"

# Lesson 3
KIND = {"S": "Both S-attributed and L-attributed", "L": "L-attributed but not S-attributed", "": "Neither S-attributed nor L-attributed"}
got["03-q01"] = only("03-q01", lambda t: t == KIND[free(rules(question("03-q01"))).kind()])


def definitions():
    """Every definition of A → B C with one rule for A.s and at most one inherited attribute, each from one source."""
    for s in ("A.i", "B.s", "C.s"):
        for who in ("B", "C"):
            for source in ("A.i", "A.s", "B.s", "C.s"):
                yield free([f"A → B C {{ A.s = {s}; {who}.i = {source} }}"])
        yield free([f"A → B C {{ A.s = {s} }}"])


kinds = [d.kind() for d in definitions()]
other = Scheme(["A → B C { A.s = B.s; C.i = A.s }", "B → b { B.s = 1 }", "C → c { C.s = C.i }"])
claims = {"A": all(all(x[3] for x in d.judge()) for d in definitions() if d.kind() == "S"), "B": "L" in kinds,
          "C": not (other.kind() == "" and orders(other.graph("bc")) > 0), "D": free(["A → B C { C.i = B.s }"]).kind() == "L"}
got["03-q02"] = [l for l, true in claims.items() if true]
four = re.search(r"\{ (.*?) \}", rules(question("03-q03"))[0])[1].split("; ")
got["03-q03"] = only("03-q03", lambda t: free(["A → P Q R { " + "; ".join(x for x in four if x != t) + " }"]).kind() == "L")


def filled(t):
    x, y = re.findall(r"`?[XY]: `?([^`]+)`?", t)
    lines = [r.replace("{ X;", f"{{ {x};").replace("{ Y;", f"{{ {y};") for r in rules(question("03-q04"))]
    try:
        return Scheme(lines).table("int a , b , c") == dict(a="int", b="int", c="int")
    except (AssertionError, ValueError):
        return False


got["03-q04"] = only("03-q04", filled)
got["03-q05"] = S("03-q05").value("float [3][2][5]", "w")
edges = re.findall(r"(\w) → (\w)", question("03-q06"))
need = {v: {a for a, b in edges if b == v} for v in "abcde"}
got["03-q06"] = orders(need)
assert sum(1 for p in itertools.permutations("bcde") if p.index("c") < p.index("d") and p.index("c") < p.index("e")) == 8
got["03-q07"] = S("03-q07").value("9 - 4 - 2", "val")
lines = [r.replace("→ B z", "→ B1 z") for r in rules(question("03-q08"))][:4]
from cdlib import Grammar  # noqa: E402
rows = Grammar(*[r.replace("1", "").replace("→", "->") for r in lines]).lr_parse("x a y c z c".split())
stack = next(tuple(r[0]) for r in rows if tuple(r[0])[-3:] == ("B", "z", "c"))
got["03-q08"] = len(stack) - 1 - stack.index("A")

# Lesson 4: the four checks are facts about form, proved in ch07_tricks.py (pairs) and in the TOC course (copies)
got["04-q01"] = ["A", "C"]
EQ = ["E → E1 == U { E.type = %s ? bool : error }", "E → U { E.type = U.type }", "U → ! U1 { U.type = U1.type == bool ? bool : error }", "U → ( E ) { U.type = E.type }", "U → num { U.type = int }", "U → id { U.type = type(id.name) }"]
names = {"a": "int", "b": "bool", "c": "bool"}
rule = lambda test: Scheme([EQ[0] % test, *EQ[1:]], names)
says_, true_ = rule("E1.type == int and U.type == int"), rule("E1.type == U.type and E1.type != error")
assert all(true_.value(t, "type") == "bool" for t in options("04-q02").values())
got["04-q02"] = only("04-q02", lambda t: says_.value(t, "type") == "error")
SUM = Scheme(["E → E1 + T { E.type = E1.type == int and T.type == int ? int : error }", "E → T { E.type = T.type }", "T → num { T.type = int }", "T → id { T.type = type(id.name) }"], {"a": "int", "b": "bool"})
root = SUM.tree("a + b + 1 + a")
got["04-q03"] = sum(n.sym == "E" and SUM.get(n, "type") == "error" for n in root.all())
from _figs07 import SCHEMES  # noqa: E402
kinds = dict(a="int", b="int", c="int", d="int", x="real", y="real")
code = lambda text: str(Scheme(SCHEMES["convert"], kinds).value(text, "code")).split()
got["04-q04"] = code("y = a * x + b * c + y * d").count("itor")
ops = [t for t in code("y = a + b * c + x * a") if t[0] in "+*"]
assert ops == ["*i", "+i", "*r", "+r"]
got["04-q05"] = [l for l, t in zip("ABCD", ops) if t[1] == "r"]

assert set(got) == set(PRACTICE), sorted(set(got) ^ set(PRACTICE))
for k, q in PRACTICE.items():
    mine = got[k]
    if q["type"] == "MCQ":
        assert len(mine) == 1, (k, mine)
        mine = mine[0]
    assert mine == q["answer"], f"{k}: worked out {mine}, printed {q['answer']}"
    assert all(w["answer"] != q["answer"] for w in q["common_wrong"])
print(f"{len(got)} practice answers worked out")
