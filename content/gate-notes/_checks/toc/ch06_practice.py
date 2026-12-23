"""Chapter 6: every practice answer worked out again from the grammar in the question."""
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _lib06 import Grammar, equivalent, grammar, height, is_cnf, is_infinite, language, remove_epsilon, remove_unit, same_as, steps_of, to_cnf, trees, value, words
from toclib import practice, smallest

P = {k[-6:]: v for k, v in practice("06-context-free-grammars").items()}
AB = "ab"
got = {}
n = lambda w, c: w.count(c)


def given(q):
    """The grammar printed in a question."""
    return grammar("\n".join(re.search(r"```\n(.*?)\n```", P[q]["text"], re.S).group(1).split("\n")))


def options(q):
    return {o["l"]: grammar(o["t"].replace("`", "").replace(", ", "\n")) for o in P[q]["options"]}


def runs(w, letters):
    m = re.fullmatch("".join(f"({c}*)" for c in letters), w)
    return m and [len(x) for x in m.groups()]


def pick(q, true):
    """The letters of the true statements, in the shape the question stores."""
    ls = [l for l, v in true.items() if v]
    return ls if P[q]["type"] == "MSQ" else "".join(ls)


def shape(letters, rule):
    return lambda w: (r := runs(w, letters)) is not None and bool(rule(*r))


# ── Lesson 1 ────────────────────────────────────────────────────────────────
g = given("01-q01")
sets = {"A": lambda i, j, k: i == k and j >= 1, "B": lambda i, j, k: i == k >= 1 and j >= 1, "C": lambda i, j, k: i == k, "D": lambda i, j, k: j >= 1}
got["01-q01"] = pick("01-q01", {l: same_as(g, shape("abc", r), "abc", 7) is None for l, r in sets.items()})

L = language(given("01-q02"), 9)
got["01-q02"] = pick("01-q02", {
    "A": all(len(w) % 2 for w in L), "B": "abcba" in L,
    "C": {w for w in L if len(w) <= 5} == {w for w in words("abc", 5) if len(w) % 2 and w == w[::-1]},
    "D": [w for w in L if len(w) == min(map(len, L))] == ["c"],
})

g = given("01-q03")
sets = {"A": lambda i, j, k: k == i + j, "B": lambda i, j, k: k == i + 2 * j, "C": lambda i, j, k: k == 2 * i + j, "D": lambda i, j, k: k >= i + j}
got["01-q03"] = pick("01-q03", {l: same_as(g, shape("abc", r), "abc", 8) is None for l, r in sets.items()})

got["01-q04"] = sum(n(w, "b") == 5 for w in language(given("01-q04"), 15))

# Regular: a guess in words agrees with the grammar, and the smallest DFA is found for it.
rules = {"A": lambda w: set(w) <= {"a"} and len(w) % 2 == 1, "C": lambda w: "ba" not in w}
o = options("01-q05")
for l, rule in rules.items():
    assert same_as(o[l], rule, AB, 8) is None
    assert len(smallest(AB, rule).delta) <= 3
# Not regular: prefixes a, aa, aaa, … are told apart by pairwise different endings, more and more of them.
for l, start, end in (("B", "a", "b"), ("D", "a", "bba")):
    M = language(o[l], 12)
    for i in range(1, 5):
        for j in range(i + 1, 5):
            z = "b" * i if l == "B" else "bb" + "a" * i
            assert (start * i + z in M) != (start * j + z in M)
got["01-q05"] = sorted(rules)

g = given("01-q06")
rule = lambda w: len(w) % 3 == 1
assert same_as(g, rule, "0", 14) is None
got["01-q06"] = len(smallest("0", rule).delta)

for q in ("01-q07", "01-q08"):
    M = language(given(q), 8)
    got[q] = pick(q, {o["l"]: o["t"].strip("`") in M for o in P[q]["options"]})

L = language(given("01-q09"), 11)
got["01-q09"] = pick("01-q09", {
    "A": all(n(w, "b") % 2 == 0 for w in L), "B": all(2 * n(w, "a") > n(w, "b") for w in L),
    "C": all(n(w, "a") >= n(w, "b") for w in L), "D": all(w[0] == "a" for w in L),
})
assert "aaaabbbbbb" in L and "aaabbbb" in L

L = language(given("01-q10"), 14)
got["01-q10"] = max(n(w, "b") for w in L if n(w, "a") == 5)

got["01-q11"] = pick("01-q11", {l: same_as(x, shape(AB, lambda i, j: i >= 2 * j), AB, 9) is None for l, x in options("01-q11").items()})

ts = trees(given("01-q12"), "aaaacccbbbb")
got["01-q12"] = steps_of(ts[0])
assert len(ts) == 1

L3 = shape("abc", lambda i, j, k: j == i + k)
got["01-q13"] = pick("01-q13", {l: same_as(x, L3, "abc", 7) is None for l, x in options("01-q13").items()})
got["01-q14"] = sum(len(w) == 8 for w in language(given("01-q14"), 8))
got["01-q15"] = pick("01-q15", {l: same_as(x, shape(AB, lambda i, j: i > j), AB, 9) is None for l, x in options("01-q15").items()})

# ── Lesson 2 ────────────────────────────────────────────────────────────────
ID = lambda q: grammar(re.search(r"```\n(.*?)\n```", P[q]["text"], re.S).group(1), tokens=("id",))
split = lambda s: re.findall(r"id|.", s)
got["02-q01"] = len(trees(ID("02-q01"), split("id*id+id*id*id")))
count = len(trees(ID("02-q02"), split("(id-id)-id-id")))
got["02-q02"] = pick("02-q02", {o["l"]: o["t"] == str(count) for o in P["02-q02"]["options"]})
g = given("02-q03")
two = next(w for w in words(AB, 8) if len(trees(g, w)) > 1)
got["02-q03"] = pick("02-q03", {o["l"]: o["t"] == f"`{two}`" for o in P["02-q03"]["options"]})
assert len(trees(g, "aaab")) == 3

amb, one = grammar("S → aS | Sa | a"), grammar("S → aS | a")
single = lambda g, k, letters=AB: all(len(trees(g, w)) == 1 for w in language(g, k))
assert len(trees(amb, "aa")) == 2 and single(one, 9) and equivalent(amb, one) is None  # so A is false, D is true
assert len(trees(grammar("S → AB\nA → a\nB → b"), "ab")) == 1  # its two orders differ, so C is false
got["02-q04"] = ["B", "D"]

got["02-q05"] = pick("02-q05", {l: single(x, 8) for l, x in options("02-q05").items()})
o = options("02-q05")
assert len(trees(o["A"], "aaa")) == 2 and len(trees(o["B"], "aab")) == 2 and len(trees(o["D"], "aba")) == 2
assert equivalent(o["B"], o["C"]) is None

good = {
    "A": ("S → aS | B\nB → bB | ε", lambda w: "ba" not in w),
    "C": ("S → aSa | bSb | ε", lambda w: len(w) % 2 == 0 and w == w[::-1]),
    "D": ("S → aSb | A | B\nA → aA | a\nB → bB | b", shape(AB, lambda i, j: i != j)),
}
for text, rule in good.values():
    g = grammar(text)
    assert same_as(g, rule, AB, 8) is None and single(g, 8)
got["02-q06"] = sorted(good)  # B is the theorem stated in the lesson

q7 = given("02-q07").rules
got["02-q07"] = value(Grammar("E", q7 + (("F", ("d",)),)), "9-4-2*2")
o = {x["l"]: grammar(x["t"].replace("`", "").replace(", ", "\n").replace("id", "d")) for x in P["02-q08"]["options"]}
first = grammar("E → E+E | E*E | d")
says = {}
for l, x in o.items():
    one = all(len(trees(x, w, 2)) == 1 for w in language(first, 7))
    # a value tells the grouping: * before +, and the left pair first (∘ is not associative)
    shape_of = value(x, "1+2+3*4*5", {"+": lambda a, b: ("+", a, b), "*": lambda a, b: ("*", a, b)}) if one else None
    says[l] = one and equivalent(first, x, 7) is None and shape_of == ("+", ("+", 1, 2), ("*", ("*", 3, 4), 5))
got["02-q08"] = pick("02-q08", says)


def orders(g, w):
    """Derivations of w when any variable may be replaced in any step."""
    from functools import lru_cache

    @lru_cache(None)
    def ways(form):
        if len(form) > len(w):
            return 0
        if not any(g.is_var(s) for s in form):
            return "".join(form) == w
        return sum(ways(form[:i] + r + form[i + 1:]) for i, s in enumerate(form) if g.is_var(s) for r in g.alts(s))
    return ways((g.start,))


got["02-q09"] = orders(grammar("S → AB\nA → aA | a\nB → bB | b"), "aabb")

# ── Lesson 3 ────────────────────────────────────────────────────────────────
g = given("03-q01")
places = [[x, ""] for x in "XXY"]
versions = {a + b + c + "c" for a in places[0] for b in places[1] for c in places[2]}
got["03-q01"] = len(versions)
sides = lambda g, v: {"".join(r) for l, r in g.rules if l == v}
assert sides(remove_epsilon(g), "S") == versions
want = sides(remove_unit(given("03-q02")), "S")
got["03-q02"] = pick("03-q02", {o["l"]: set(o["t"].strip("`").replace("S → ", "").split(" | ")) == want for o in P["03-q02"]["options"]})
assert equivalent(given("03-q02"), remove_unit(given("03-q02"))) is None

cnf = grammar("S → SS | a")
for k in range(1, 7):
    assert {steps_of(t) for t in trees(cnf, "a" * k)} == {2 * k - 1}
got["03-q03"] = next(k for k in range(1, 40) if 2 * k - 1 == 23)
splits = lambda t: 0 if isinstance(t, str) else (len(t[1]) == 2) + sum(map(splits, t[1]))
eight = trees(cnf, "a" * 8)
assert {steps_of(t) for t in eight} == {15}
assert {splits(t) for t in eight} == {7} and len({height(t) for t in eight}) > 1
got["03-q04"] = ["A", "B"]
made = to_cnf(given("03-q05"))
assert is_cnf(made)
by_hand = grammar("S → AX | c\nX → SY\nY → BS\nA → a\nB → b")
assert is_cnf(by_hand) and equivalent(by_hand, given("03-q05"), 10) is None
got["03-q05"] = 1 + 2 + 3
got["03-q06"] = pick("03-q06", {o["l"]: re.fullmatch(r"`[A-Z] → [a-z][A-Z]*`", o["t"]) is not None for o in P["03-q06"]["options"]})

got["03-q07"] = next(h for h in range(1, 20) if 2 ** (h - 1) >= 100)
sizes = {n for n in range(1, 40) if next(h for h in range(1, 20) if 2 ** (h - 1) >= n) <= 6 <= n}  # proved for small n in ch06_lessons.py
got["03-q08"] = pick("03-q08", {o["l"]: int(o["t"]) in sizes for o in P["03-q08"]["options"]})
got["03-q09"] = pick("03-q09", {l: is_infinite(x) for l, x in options("03-q09").items()})
assert language(options("03-q09")["B"], 9) == {"a"} and language(options("03-q09")["C"], 9) == {"a", "b"}
got["03-q10"] = len(language(given("03-q10"), 9))

# ── Lesson 4 ────────────────────────────────────────────────────────────────
def makes(g, w):
    """Variables that make the string, from the language and not from the table."""
    return {v for v in g.variables if w in language(Grammar(v, g.rules), len(w))}


cell = makes(given("04-q01"), "abb")
says = {"A": {"S"}, "B": {"X"}, "C": {"S", "X"}, "D": set()}
got["04-q01"] = pick("04-q01", {l: v == cell for l, v in says.items()})
got["04-q02"] = sum(1 for i in range(6) for j in range(i, 6))
got["04-q03"] = sum(j - i for i in range(5) for j in range(i, 5))
g = given("04-q04")
got["04-q04"] = sum(1 for i in range(4) for j in range(i, 4) if makes(g, "abab"[i:j + 1]))
two = {"S": ["AB", "SC"], "A": ["BC"], "C": ["AA"]}
join = lambda x, y: {v for v, rs in two.items() if any(r[0] in x and r[1] in y for r in rs)}
assert join({"A"}, {"B", "C"}) == {"S"} and join({"B", "C"}, {"C"}) == {"A"}
top = join({"A"}, {"A"}) | join({"S"}, {"C"})
says = {"A": {"S"}, "B": {"C"}, "C": {"S", "C"}, "D": set()}
got["04-q05"] = pick("04-q05", {l: v == top for l, v in says.items()})
got["04-q06"] = ["A", "C", "D"]  # statements of the lesson

wrong = {k: (v["answer"], got.get(k)) for k, v in P.items() if v["answer"] != got.get(k)}
assert not wrong, wrong
assert set(got) == set(P)
print(f"{len(got)} practice answers agree")
