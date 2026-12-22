"""Chapter 4: the rules, worked examples and figures of the four lessons. The figures' own steps are
tested in tests/regex-motion.test.js; here the words around them are."""
import json
import os
import pathlib
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _lib04 import accepts, equal, grammar_words, left_linear_nfa, min_dfa, parse, right_linear_nfa, separator, subset, to_nfa, words

B, AB = "01", "ab"
ok = lambda e, w: accepts(to_nfa(e), w)
rule = lambda e, says, alphabet, upto=9: all(accepts(m, w) == bool(says(w)) for m in [to_nfa(e)] for w in words(alphabet, upto))
val = lambda w: int(w or "0", 2)
SPEC = {p.stem[7:]: json.loads(p.read_text()) for p in (pathlib.Path(__file__).parents[2] / "toc" / "regex").glob("toc-04-*.json")}

# ── Lesson 1 ────────────────────────────────────────────────────────────────
assert ok("(a+b)*", "ab") and not ok("a*+b*", "ab")
assert rule("(0+1)*0(0+1)", lambda w: len(w) > 1 and w[-2] == "0", B)  # fig-read
assert rule("(0+1)*1(0+1)*0", lambda w: "1" in w and w.endswith("0"), B)
assert rule("(b+abb)*", lambda w: all(w[i + 1:i + 3] == "bb" for i, c in enumerate(w) if c == "a"), AB)
A20, B20, C20, D20 = "((0+1)*1(0+1)*1)*10*", "(0*10*10*)*0*1", "10*(0*10*10*)*", "(0*10*10*)*10*"
assert not ok(D20, "01") and not ok(B20, "10") and not ok(C20, "01") and ok(A20, "1111")
assert all(w.count("1") % 2 for w in words(B, 9) if ok(D20, w))
for r, s in [("a", "b"), ("ab", "b"), ("a+ba", "ab"), ("aa", "a*b")]:
    r, s = f"({r})", f"({s})"
    for x, y in [(f"({r}*)*", f"{r}*"), (f"(ε+{r})*", f"{r}*"), (f"({r}*{s}*)*", f"({r}+{s})*"), (f"({r}*+{s}*)*", f"({r}+{s})*"), (f"({r}*{s})*{r}*", f"({r}+{s})*"), (f"({r}{s})*{r}", f"{r}({s}{r})*")]:
        assert equal(x, y, AB), (x, y)
assert subset("a*(ab)*", "(a+ab)*", AB) and separator("(a+ab)*", "a*(ab)*", AB)[0] == "aba"
miss = [w for w in words(AB, 3) if not ok("a*(ba)*b*", w)]
assert len(miss[0]) == 3 and "baa" in miss
assert not ok("(00+(11)*0)*", "1101") and all(w == "" or w.endswith("0") for w in words(B, 8) if ok("(00+(11)*0)*", w))
one, two = ({w for w in words(AB, 4) if ok(e, w)} for e in ("a*b", "ab*"))
assert len(one) == len(two) == 4 and one & two == {"ab"} and len(one | two) == 7
assert all(sum(1 for _ in words(B, n)) == 2 ** (n + 1) - 1 for n in range(8))
assert rule(SPEC["try-different-ends"]["target"], lambda w: w and w[0] != w[-1], AB)
# the table of patterns, read from the lesson itself
LESSON = (pathlib.Path(__file__).parents[2] / "toc" / "04-regular-expressions" / "01-regex.md").read_text()
row = lambda says: LESSON.split(f"| {says} | $")[1].split("$")[0].replace("^*", "*").replace("\\varepsilon", "ε")
for says, test in {
    "start with 01": lambda w: w.startswith("01"),
    "end with 01": lambda w: w.endswith("01"),
    "contain 01": lambda w: "01" in w,
    "do not contain 01": lambda w: "01" not in w,
    "have no two 1s together": lambda w: "11" not in w,
    "have exactly two 1s": lambda w: w.count("1") == 2,
    "have an even number of 1s": lambda w: w.count("1") % 2 == 0,
    "have length divisible by 3": lambda w: len(w) % 3 == 0,
    "have 1 as third symbol from the end": lambda w: w[-3:-2] == "1",
    "start and end with the same symbol": lambda w: w and w[0] == w[-1],
}.items():
    assert rule(row(says), test, B), says
assert equal("(ε+a)*(a+∅b)", "a*a", AB) and equal("∅*", "ε", AB) and equal("ε*", "ε", AB)
by_len = lambda e, n, alphabet=B: sum(ok(e, w) for w in words(alphabet, n, n))
assert [by_len("(00+111)*", n) for n in range(8)] == [1, 0, 1, 1, 1, 2, 2, 3]
for u, v in [("0", "10"), ("00", "111"), ("01", "0010"), ("0", "1"), ("01", "010")]:
    f = [by_len(f"({u}+{v})*", n) for n in range(10)]
    assert all(f[n] == (f[n - len(u)] if n >= len(u) else 0) + (f[n - len(v)] if n >= len(v) else 0) for n in range(1, 10)), (u, v)
assert by_len("(0+00)*", 2) == 1  # two ways to cut 00: the rule would say 2

# ── Lesson 2 ────────────────────────────────────────────────────────────────


def cost(t):
    k = t[0]
    return 2 if k in ("sym", "eps") else cost(t[1]) + 2 if k == "star" else cost(t[1]) + cost(t[2]) + (2 if k == "alt" else -1)


assert cost(parse("(ab)*b")) == 6 and cost(parse("(a+b)*a")) == 9
assert rule("b*ab*", lambda w: w.count("a") == 1, AB)
assert len(min_dfa("b*a(a+b)", AB)[0]) == 4
assert rule("(0+10)*", lambda w: "11" not in w and not w.endswith("1"), B) and len(min_dfa("(0+10)*", B)[0]) == 3
dfa = json.loads((pathlib.Path(__file__).parents[2] / "toc" / "machines" / "toc-04-try-dfa.json").read_text())["machine"]


def machine(m):
    many = lambda t: t if isinstance(t, list) else [t]
    return frozenset([m["start"]]), frozenset(m["accept"]), [(p, "" if c == "ε" else c, q) for p, row in m["delta"].items() for c, t in row.items() for q in many(t)]


assert equal(machine(dfa), "(0+10)*", B)
fits = [o["name"] for o in SPEC["which-machine"]["options"] if equal(machine(o["machine"]), SPEC["which-machine"]["expr"], AB)]
assert fits == ["Q"]

# ── Lesson 3 ────────────────────────────────────────────────────────────────
ex = (frozenset("A"), frozenset("C"), [("A", "1", "B"), ("B", "0", "B"), ("B", "1", "A"), ("B", "0", "C")])
assert equal(ex, "(10*1)*10*0", B)
by = {c["name"]: machine(c["machine"]) for s in ("remove", "equations", "divisible") for c in SPEC[s]["cases"]}
for name, says, alphabet in [("One accepting state", lambda w: w.endswith("10"), B), ("Two, and a dead state", lambda w: "11" not in w, B), ("Even number of a’s", lambda w: w.count("a") % 2 == 0, AB), ("Contains aa", lambda w: "aa" in w, AB), ("Divisible by 3", lambda w: val(w) % 3 == 0, B), ("Divisible by 2", lambda w: val(w) % 2 == 0, B)]:
    assert all(accepts(by[name], w) == says(w) for w in words(alphabet, 9)), name
xy = (frozenset("X"), frozenset("Y"), [("X", "a", "X"), ("X", "b", "Y"), ("Y", "a", "Y")])
assert equal(xy, "a*ba*", AB)
D3 = "(0+1(01*0)*1)*"
assert rule(D3, lambda w: val(w) % 3 == 0, B) and all(ok(D3, f"{n:b}") for n in (9, 21)) and (val("1001"), val("10101")) == (9, 21)
assert equal(machine(SPEC["try-from-machine"]["machine"]), SPEC["try-from-machine"]["target"], AB)
for name, bad in [("No abb", "abb"), ("No ab", "ab")]:
    m = next(machine(c["machine"]) for c in SPEC["avoid"]["cases"] if c["name"] == name)
    assert all(accepts(m, w) == (bad not in w) for w in words(AB, 9)), name
assert rule("b*(a+ab)*", lambda w: "abb" not in w, AB)

# ── Lesson 4 ────────────────────────────────────────────────────────────────
assert grammar_words({"S": ["aA", ""], "A": ["Sb"]}, "S", 8) == {"a" * n + "b" * n for n in range(5)}
odd = right_linear_nfa({"P": ["0P", "1Q"], "Q": ["0Q", "1P", ""]}, "P")
assert rule(odd, lambda w: w.count("1") % 2, B)
assert equal(right_linear_nfa({"S": ["0S", "1A"], "A": ["0A", "1B"], "B": ["0B", ""]}, "S"), "0*10*10*", B)
turned = right_linear_nfa({"T": ["aA"], "A": ["aA", "b"]}, "T")
assert equal(turned, "aa*b", AB) and equal(left_linear_nfa({"S": ["Ab"], "A": ["Aa", "a"]}, "S"), turned, AB)


def rules(text):
    out = {}
    for line in text.split("\n"):
        v, rs = line.split("->")
        out[v.strip()] = [r.strip().replace("eps", "") for r in rs.split("|")]
    return out


two = SPEC["grammar-machine"]["grammars"]
assert equal(right_linear_nfa(rules(two[0]["rules"]), "S"), left_linear_nfa(rules(two[1]["rules"]), "S"), AB)
assert rule(right_linear_nfa(rules(SPEC["try-grammar"]["target"]), "S"), lambda w: w[:1] == "a" and len(w) % 2 == 0, AB)
size = lambda e: len(min_dfa(e, "a")[0])
for k in range(1, 7):
    for r in range(0, 8):
        assert size("a" * r + f"({'a' * k})*" if r else f"({'a' * k})*") == max(k, r + 1), (k, r)
ring = right_linear_nfa({"S": ["aP", "aQ"], "P": ["aS", ""], "Q": ["aR"], "R": ["aaS"]}, "S")
assert equal(ring, "a(aa)*", "a") and size(ring) == 2
assert grammar_words({"S": ["aSa", ""]}, "S", 8) == {"a" * n for n in range(0, 9, 2)}
for pair in SPEC["owed"]["pairs"]:
    for s in pair["sides"]:
        v, rs = s["rule"].split(" → ")
        made = grammar_words({v: rs.split(" | ")}, v, 9)
        n = lambda i: s["left"] * i + s["base"] + s["right"] * i
        assert made == {n(i) for i in range(9) if len(n(i)) <= 9}, s["rule"]
print("the lessons of Chapter 4 agree")
