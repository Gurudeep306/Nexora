"""Chapter 3: the rules, the open examples and the tasks of the four lessons, worked out again."""
import itertools
import json
import os
import random
import sys
from math import comb

sys.path.insert(0, os.path.dirname(__file__))
from _figs03 import FIGS
from _lib03 import G, L, T, by_levels, common_start, expr, left_recursive, means, one_tree, redundant, same, top_down, trees, value, witness, written
from cdlib import ROOT

ELSE = G("S → if S | if S else S | x")
said = lambda g, w: {written(m) for m in means(g, w)}

# The figure files are the ones this chapter writes.
for name, spec in FIGS.items():
    with open(os.path.join(ROOT, f"content/gate-notes/cd/machines/cd-03-{name}.json"), encoding="utf-8") as f:
        assert json.load(f) == spec, f"{name}: run _figs03.py"

# The two ways to read a table agree on 3,000 random lines.
rng = random.Random(3)
for _ in range(3000):
    ops = rng.sample("+-*/^&", rng.randint(1, 4))
    levels, k = [], 0
    while k < len(ops):
        n = rng.randint(1, len(ops) - k)
        levels.append(" ".join(ops[k:k + n]) + " " + rng.choice(("left", "right")))
        k += n
    line = "a"
    for i in range(rng.randint(1, 6)):
        line += f" {rng.choice(ops)} " + rng.choice(("b", f"( c {rng.choice(ops)} d )", "e"))
    assert top_down(line, *levels) == by_levels(line, *levels)

# ── Lesson 1 ────────────────────────────────────────────────────────────────
g = G("D → T id | int id", "T → int | float")
assert witness(g) == {"int id"} and T(g, "float id") == 1
a, b, c = G("S → S ; S | x"), G("S → x ; S | x"), G("S → S ; x | x ; S | x")
assert same(a, b, 9) and same(b, c, 9) and witness(a, 9) == {"x ; x ; x"} and one_tree(b, 9) and witness(c, 9) == {"x ; x"}
assert T(ELSE, "if if if x else x else x") == comb(3, 2) == 3
near = G("S → M | U", "M → if M else M | x", "U → if S | if M else U")
assert same(ELSE, near, 9) and one_tree(near, 9)
# With the nearest-if rule the first of three ifs stays without an else.
top = trees(near, "if if if x else x else x")[0][1]
assert top[0] == "U" and len(top) == 3
g = G("S → a S | S a | a")
assert same(g, G("S → a S | a")) and one_tree(G("S → a S | a")) and "a a" not in L(G("S → a a S | a")) and one_tree(G("S → a a S | a"))
assert T(g, "a a") == 2

# ── Lesson 2 ────────────────────────────────────────────────────────────────
g = G("E → T - E | T", "T → T + F | F", "F → 9 | 2 | 1 | 4")
assert [value(m) for m in means(g, "9 - 2 + 1 - 4")] == [10] and 9 - 2 + 1 - 4 == 4
assert written(expr("a % b @ c % d", "@ left", "% right")) == "(a % ((b @ c) % d))" == written(expr("a % b @ c % d", "@ right", "% right"))
assert value(expr("2 * 9 - 4 - 1 + 2", "+ left", "- right", "* left")) == 16 and 2 * 9 - 4 - 1 + 2 == 15
levels = ("^ right", "& left", "# left")
g = G("E → E # T | T", "T → T & P | P", "P → F ^ P | F", "F → ( E ) | id")
for ops in itertools.chain.from_iterable(itertools.product("#&^", repeat=k) for k in (1, 2, 3, 4)):
    w = "id" + "".join(f" {o} id" for o in ops)
    assert means(g, w) == {expr(w, *levels)} and T(g, w) == 1

# ── Lesson 3 ────────────────────────────────────────────────────────────────
assert not left_recursive(G("S → A b", "A → c S | d")) and left_recursive(G("S → A b", "A → S c | d")) == {"S", "A"}
g, r = G("P → P [ num ] | id"), G("P → id P'", "P' → [ num ] P' | ε")
assert same(g, r, 10) and not left_recursive(r) and r.is_a("ll1")
g = G("S → A x | y", "A → S z | w")
r = G("S → A x | y", "A → y z A' | w A'", "A' → x z A' | ε")
assert same(g, G("S → A x | y", "A → A x z | y z | w"), 9) and same(g, r, 9) and not left_recursive(r)
g, r = G("S → id = E | id ( E ) | id", "E → e"), G("S → id S'", "S' → = E | ( E ) | ε", "E → e")
assert same(g, r) and common_start(g) and not common_start(r) and r.is_a("ll1")
g = G("E → id E'", "E' → + E E' | ε")
assert not left_recursive(g) and not g.is_a("ll1") and T(g, "id + id + id") == 2
# The grammar of the first figure: one token is always enough.
assert G(*FIGS["one-token"]["data"]["rules"]).is_a("ll1")

# ── Lesson 4 ────────────────────────────────────────────────────────────────
bad, good = L(G("D → int L ;", "L → id , L | ε"), 9), L(G("D → int L ;", "L → id , L | id"), 9)
assert {"int ;", "int id , ;"} <= bad and "int id ;" not in bad and good == {"int " + " , ".join(["id"] * k) + " ;" for k in (1, 2, 3, 4)}
g = G("F → int id ( P ) { L }", "P → Q | ε", "Q → Q , int id | int id", "L → L s | ε")
want = {"int id ( " + " , ".join(["int id"] * p) + (" " if p else "") + ") { " + "s " * k + "}" for p in range(4) for k in range(6)}
assert L(g, 11) == {w for w in want if len(w.split()) <= 11} and one_tree(g, 11) and (len(g.vars), len(g.rules)) == (4, 7)
assert redundant("( a / b ) - ( c - ( d * e ) )", "* / left", "+ - left")[1] == "a / b - ( c - d * e )"

# The rule for a pair of brackets, tried on every line with two operators inside one pair.
strength = {"*": 2, "/": 2, "+": 1, "-": 1}
for outer, inner in itertools.product("+-*/", repeat=2):
    school = ("* / left", "+ - left")
    left = redundant(f"( a {inner} b ) {outer} c", *school)[0] == []
    right = redundant(f"a {outer} ( b {inner} c )", *school)[0] == []
    assert left == (strength[inner] < strength[outer]) and right == (strength[inner] <= strength[outer])

# ── The tasks: the stored answer makes the asked language, with one tree ─────
for name in ("write-unmatched", "write-levels", "write-prime", "write-declaration"):
    d = FIGS[name]["data"]
    mine = G(*[line.replace("?", d["answer"][line.split("→")[0].strip()]) if line.endswith("?") else line for line in d["lines"]])
    assert one_tree(mine, 8), name
    if "same" in d:
        assert same(mine, G(*d["same"]), 8), name
    if "not left recursive" in d.get("also", []):
        assert not left_recursive(mine)
d = FIGS["find-two"]["data"]
assert witness(G(*d["rules"])) == {d["answer"]}
assert said(G("E → E - T | T", "T → F ^ T | F", "F → id"), "id ^ id ^ id - id - id") == {written(expr("id ^ id ^ id - id - id", "^ right", "- left"))}
print("the rules, open examples and tasks of chapter 3 hold")
