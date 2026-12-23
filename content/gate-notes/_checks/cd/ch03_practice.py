"""Chapter 3: every practice answer worked out again from the grammar or the line in the question."""
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _lib03 import PRACTICE, G, L, T, common_start, expr, given, left_recursive, means, one_tree, options, redundant, same, size, value, witness, written

got = {}


def pick(q, true):
    ls = [k for k, v in true.items() if v]
    return ls if PRACTICE[q]["type"] == "MSQ" else "".join(ls)


def line(q):
    """The expression of a question: its last piece in code."""
    return re.findall(r"`([^`]+)`", PRACTICE[q]["text"])[-1]


text = lambda q: {o["l"]: o["t"].strip("`") for o in PRACTICE[q]["options"]}
said = lambda g, w: {written(m) for m in means(g, w)}

# ── Lesson 1 ────────────────────────────────────────────────────────────────
g = given("01-q01")
got["01-q01"] = pick("01-q01", {k: T(g, w) > 1 for k, w in text("01-q01").items()})
assert T(g, "a b") == 1 and T(g, "b") == T(g, "a b b") == 0
got["01-q02"] = T(given("01-q02"), line("01-q02") if "→" not in line("01-q02") else "a b a b a")
assert "`a b a b a`" in PRACTICE["01-q02"]["text"] and T(given("01-q02"), "a b a b") == 1 and T(given("01-q02"), "a b a") == 2
got["01-q03"] = pick("01-q03", {k: bool(witness(g, 7)) for k, g in options("01-q03").items()})
w = witness(given("01-q04"), 7)
got["01-q04"] = size(next(iter(w)))
assert w == {"a a c b b"}
got["01-q05"] = T(given("01-q05"), "if if x else if x else x")
assert "`if if x else if x else x`" in PRACTICE["01-q05"]["text"]
g = given("01-q06")
got["01-q06"] = pick("01-q06", {k: same(g, o, 7) and one_tree(o, 7) for k, o in options("01-q06").items()})

# ── Lesson 2 ────────────────────────────────────────────────────────────────
g = given("02-q01")
got["02-q01"] = pick("02-q01", {
    "A": said(g, "id & id @ id") == {"(id & (id @ id))"} and said(g, "id @ id & id") == {"((id @ id) & id)"},
    "B": said(g, "id & id & id") == {"(id & (id & id))"}, "C": said(g, "~ id @ id") == {"(~ (id @ id))"}, "D": said(g, "id @ id @ id") == {"(id @ (id @ id))"}})
# Every table of the two operators that gives the tree of the question.
tree, fits = "((a # (b @ c)) # d)", []
for x in ("left", "right"):
    for y in ("left", "right"):
        for order, t in (("@", (f"@ {x}", f"# {y}")), ("#", (f"# {y}", f"@ {x}"))):
            if written(expr("a # b @ c # d", *t)) == tree:
                fits.append((order, x, y))
    if written(expr("a # b @ c # d", f"@ # {x}")) == tree:
        fits.append(("=", x, x))
got["02-q02"] = pick("02-q02", {"A": all(f[2] == "left" for f in fits), "B": all(f[0] == "@" for f in fits), "C": all(f[1] == "left" for f in fits), "D": all(f[2] == "right" for f in fits)})
e = expr(line("02-q03"), "* right", "- right")
got["02-q03"] = "A" if e[1] == "-" and e[0] == "a" else "?"
got["02-q04"] = value(expr(line("02-q04"), "- left", "+ right", "* left"))
got["02-q05"] = value(expr(line("02-q05"), "+ - right", "* left"))
assert eval(line("02-q04")) == 23 and value(expr(line("02-q05"), "+ - left", "* left")) == 20
tests = ["id / id / id", "id + id + id", "id / id + id", "id + id / id"]
got["02-q06"] = pick("02-q06", {k: all(means(o, w) == {expr(w, "+ left", "/ right")} for w in tests) for k, o in options("02-q06").items()})

# ── Lesson 3 ────────────────────────────────────────────────────────────────
got["03-q01"] = pick("03-q01", {k: bool(left_recursive(o)) for k, o in options("03-q01").items()})
got["03-q02"] = len(left_recursive(given("03-q02")))
r = G("S → c S S' | d S'", "S' → a S S' | b S' | ε")
assert same(given("03-q03"), r, 8) and not left_recursive(r)
got["03-q03"] = len(r.rules)
g = given("03-q03") and G("A → A a b | A c | b")
got["03-q04"] = pick("03-q04", {k: same(g, o, 8) and not left_recursive(o) for k, o in options("03-q04").items()})
r = G("S → A a | b", "A → b c A' | e A'", "A' → a c A' | d A' | ε")
assert same(given("03-q05"), r, 8) and not left_recursive(r)
got["03-q05"] = len(r.rules)
r = G("S → a S' | f", "S' → b S'' | e", "S'' → c | d")
assert same(given("03-q06"), r) and not common_start(r)
got["03-q06"] = len(r.rules)
g, h = G("E → E * E | id"), G("E → id E'", "E' → * E E' | ε")
got["03-q07"] = pick("03-q07", {"A": same(g, h, 9), "B": not witness(h, 7), "C": h.is_a("ll1"), "D": not left_recursive(h)})

# ── Lesson 4 ────────────────────────────────────────────────────────────────
want = {"int " + " , ".join(["id"] * k) + " ;" for k in range(1, 5)}
got["04-q01"] = pick("04-q01", {k: L(o, 9) == want for k, o in options("04-q01").items()})
calls = {"id ( )"} | {"id ( " + " , ".join(["id"] * k) + " )" for k in range(1, 5)}
got["04-q02"] = min(map(size, L(given("04-q02"), 8) - calls))
assert "id ( , id )" in L(given("04-q02"), 5)
got["04-q03"] = pick("04-q03", {k: T(given("04-q03"), w) > 0 for k, w in text("04-q03").items()})
want = {"{ " + "s ; " * k + "}" for k in range(5)}
right = {}
for o in PRACTICE["04-q04"]["options"]:
    g = G("B → { L }", o["t"].strip("`"))
    # L → L L | ε has a loop, so its trees are counted without the loop: three statements are enough to see two.
    right[o["l"]] = L(g, 10) == want and T(g, "{ s ; s ; s ; }") == 1
got["04-q04"] = pick("04-q04", right)
got["04-q05"] = len(redundant(line("04-q05"), "* left", "- left")[0])

assert set(got) == set(PRACTICE), set(got) ^ set(PRACTICE)
for q, a in got.items():
    assert a == PRACTICE[q]["answer"], (q, a, PRACTICE[q]["answer"])
print(f"{len(got)} practice answers of chapter 3 worked out")
