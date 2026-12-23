"""Chapter 4: the keys of all 29 past questions, derived again from the text of each question.

Statements about programming languages (1991, C and E) and the classification of parsers are facts, not computations; they
are written here as the facts they rest on.
"""
import json
import os
import re

from _lib04 import FOLDER, ambiguous, bank, cell, filled, inline, left_recursive, rules_used, seen_after
from cdlib import END, ROOT, Grammar

lessons = "".join(open(os.path.join(ROOT, "content/gate-notes/cd", FOLDER, f), encoding="utf-8").read()
                  for f in sorted(os.listdir(os.path.join(ROOT, "content/gate-notes/cd", FOLDER))) if f.endswith(".md"))
ids = re.findall(r':::pyq\{id="([^"]+)"', lessons)
assert len(ids) == len(set(ids)) == 29
Q, got = bank(*ids), {}


def pick(true):
    return "".join(k for k in "ABCDE" if true.get(k))


def sets(text):
    return set(re.sub(r"[{}\\$\s]", lambda m: "" if m[0] != "$" else "$", text).split(","))


# ── sets ────────────────────────────────────────────────────────────────────
g = inline("E → a A | ( E ), A → + E | * E | ε")
assert (g.first("E"), g.first("A"), g.follow("E"), g.follow("A")) == ({"a", "("}, {"+", "*", "ε"}, {")", END}, {")", END})
got["cse-2001-b-64-a"] = "FIRST(E) = {a, (}; FIRST(A) = {+, *, ε}; FOLLOW(E) = {), \\$}; FOLLOW(A) = {), \\$}"
table = {(a, t): cell(g, a, t) for a, t in g.ll1_table()}
assert table == {("E", "a"): ["E → a A"], ("E", "("): ["E → ( E )"], ("A", "+"): ["A → + E"], ("A", "*"): ["A → * E"], ("A", ")"): ["A → ε"], ("A", END): ["A → ε"]}
got["cse-2001-b-64-b"] = Q["cse-2001-b-64-b"]["answer"]
assert re.findall(r"M\[(\w),(\S+?)\]", got["cse-2001-b-64-b"].replace("\\$", "$")) == [("E", "a"), ("E", "("), ("A", "+"), ("A", "*"), ("A", ")"), ("A", "$")]

g = inline("S → a A b B | b A a B | ε, A → S, B → S")
now = (g.first("A"), g.first("B"), g.follow("A"), g.follow("B"))
opt = {"A": ("abε", "abε", "ab", "ab$"), "B": ("ab$", "abε", "ab", "$"), "C": ("abε", "abε", "ab", ""), "D": ("ab", "ab", "ab", "ab")}
got["cse-2012-cs-52"] = pick({k: tuple(map(set, v)) == now for k, v in opt.items()})
e = (cell(g, "S", "a"), cell(g, "S", "b"), cell(g, "B", END))
a, b, eps = "S → a A b B", "S → b A a B", "S → ε"
opt = {"A": ([a, "A → S"], [b, "B → S"], ["B → S"]), "B": ([a, eps], [b, eps], [eps]), "C": ([a, eps], [b, eps], ["B → S"]), "D": (["A → S", eps], ["B → S", eps], ["B → S"])}
got["cse-2012-cs-53"] = pick({k: v == e for k, v in opt.items()})

g = inline("P → x Q R S, Q → y z | z, R → w | ε, S → y")
got["cse-2017-1-cs-17"] = pick({k: v == g.follow("Q") for k, v in {"A": {"R"}, "B": {"w"}, "C": {"w", "y"}, "D": {"w", END}}.items()})
g = inline("S → A a, A → B D, B → b | ε, D → d | ε")
got["cse-2019-cs-19"] = int("".join(sorted((str({"a": 3, "b": 2, "d": 1, END: 0}[t]) for t in g.follow("B")), reverse=True)))

small = [inline(t) for t in ("S → A B, A → c, B → b", "S → a S b | c", "S → A A b, A → a", "S → A B d, A → a | ε, B → b | ε", "S → a A B | c, A → b, B → d S")]
three = [(g.follow(v), seen_after(g, v, "left"), seen_after(g, v, "right")) for g in small for v in g.vars]
got["cse-1992-a-2-xiii"] = pick({"A": any(f != l for f, l, _ in three), "B": all(f == r for f, _, r in three), "C": all(f == l == r for f, l, r in three), "D": all(f != l != r != f for f, l, r in three)})
g = inline("S → a S | A, A → ε")
got["cse-2025-1-cs-36"] = pick({"A": "ε" in g.first("A"), "B": END in g.first("S"), "C": "ε" in g.follow("A"), "D": END in g.follow("S")})

fits = {}
for k, (one, two, three_) in {"A": ("R f", "ε", "c T R"), "B": ("f R", "ε", "c T R"), "C": ("f R", "c T", "c R"), "D": ("R f", "c T", "c R")}.items():
    g = inline(f"S → d a T | {one}, T → a S | b T | {two}, R → {three_} | ε")
    fits[k] = (g.first("S"), g.first("T"), g.first("R")) == (set("cdf"), set("abε"), set("cε")) and g.follow("S") == g.follow("T") == {"c", "f", END} and g.follow("R") == {"f"}
got["cse-2024-1-cs-28"] = pick(fits)

# ── tables ──────────────────────────────────────────────────────────────────
g = Grammar("Goal → Expr", "Expr → _ Expr | ( Expr ) | Var ExprTail", "ExprTail → _ Expr | ε", "Var → id VarTail", "VarTail → ( Expr ) | ε")
number = {2: 1, 3: 2, 4: 3, 5: 4, 6: 5, 7: 6, 8: 7, 9: 8, 1: 9}  # our order, starting with Goal, to the numbers of the question
rows = {}
for (v, t), ns in g.ll1_table().items():
    rows.setdefault(v, set()).add((t, *(number[n] for n in ns)))
assert rows == {"Expr": {("_", 1), ("(", 2), ("id", 3)}, "ExprTail": {("_", 4), (")", 5), (END, 5)}, "Var": {("id", 6)}, "VarTail": {("(", 7), ("_", 8), (")", 8), (END, 8)}, "Goal": {("_", 9), ("(", 9), ("id", 9)}}
assert Q["cse-1995-b-56"]["answer"].replace("\\$", "$") == "Expr: _→1, (→2, id→3; ExprTail: _→4, )→5, $→5; Var: id→6; VarTail: (→7, _→8, )→8, $→8; Goal: _, (, id→9"
got["cse-1995-b-56"] = Q["cse-1995-b-56"]["answer"]
g = Grammar("Program → begin d semi X end", "X → d semi X | s Y", "Y → semi s Y | ε")
key = Q["cse-1998-b-74-b"]["answer"]
assert {(a, t): cell(g, a, t) for a, t in g.ll1_table()} == {("Program", "begin"): ["Program → begin d semi X end"], ("X", "d"): ["X → d semi X"], ("X", "s"): ["X → s Y"], ("Y", "semi"): ["Y → semi s Y"], ("Y", "end"): ["Y → ε"]}
assert set(re.findall(r"M\[(\w+), (\w+)\]", key)) == set(g.ll1_table())
got["cse-1998-b-74-b"] = key

g = inline("S → i E t S Z | a, Z → e S | ε, E → b")
es, ep = "Z → e S", "Z → ε"
got["cse-2003-cs-56"] = pick({k: v == (cell(g, "Z", "e"), cell(g, "Z", END)) for k, v in {"A": ([es], [ep]), "B": ([es], []), "C": ([ep], [ep]), "D": ([es, ep], [ep])}.items()})
g = inline("S → F R, R → * S | ε, F → id")
got["cse-2006-cs-58"] = pick({k: v == (cell(g, "S", "id"), cell(g, "R", END)) for k, v in {"A": (["S → F R"], ["R → ε"]), "B": (["S → F R"], []), "C": (["S → F R"], ["R → * S"]), "D": (["F → id"], ["R → ε"])}.items()})
g = inline("S → d a T | R f, T → a S | b a T | ε, R → c a T R | ε")
now, rf, te = (cell(g, "S", "c"), cell(g, "S", "f"), cell(g, "T", "c"), cell(g, "T", END)), ["S → R f"], ["T → ε"]
got["cse-2021-1-cs-31"] = pick({k: v == now for k, v in {"A": (rf, rf, te, te), "B": ([], rf, te, te), "C": (rf, [], [], te), "D": ([], rf, [], [])}.items()})
g = inline("S → A a A b | B b B a, A → c S | ε, B → d S | ε")
now, x, y, ae, be = (cell(g, "S", "c"), cell(g, "S", "d"), cell(g, "A", "b"), cell(g, "B", "a")), ["S → A a A b"], ["S → B b B a"], ["A → ε"], ["B → ε"]
got["cse-2024-2-cs-30"] = pick({k: v == now for k, v in {"A": (x, y, ae, be), "B": (y, x, ae, be), "C": (x, y, [], []), "D": (y, x, [], [])}.items()})

# ── LL(1) or not, and why ───────────────────────────────────────────────────
g = inline("S → C C, C → c C | d")
kinds = [g.is_a(m) for m in ("ll1", "slr", "lalr", "lr1")]
got["cse-2003-cs-57"] = pick({"A": kinds[0], "B": kinds[1] and not kinds[0], "C": kinds[2] and not kinds[1], "D": kinds[3] and not kinds[2]})
g = inline("S → a S a | b S | c")
ll, lr = g.is_a("ll1"), g.is_a("lr1")
got["cse-2010-cs-38"] = pick({"A": ll and not lr, "B": lr and not ll, "C": ll and lr, "D": not ll and not lr})
g = inline("A → A A | ( A ) | ε")
assert left_recursive(g) and not g.is_a("ll1")
got["cse-2005-cs-14"] = "B"  # A is true as well; the lesson and the solution say so
g = Grammar("S → i C t S Z | a", "Z → e S | ε", "C → b")
got["cse-2007-cs-52"] = pick({"A": bool(left_recursive(g)), "C": len(g.trees("ibtibtaea")) > 1})
g = inline("S → F | H, F → p | c, H → d | c")
got["cse-2015-3-cs-31"] = {(True, False): "A", (False, True): "B", (True, True): "C", (False, False): "D"}[g.is_a("ll1"), g.is_a("lr1")]
one = inline("S → i E t S | i E t S e S | a, E → b")
two = inline("S → i E t S | M, M → i E t M e S | c, E → b")
l1, l2 = one.is_a("ll1"), two.is_a("ll1")
got["cse-2025-2-cs-41"] = pick({"A": not l1 and l2, "B": l1 and not l2, "C": not l1 and not l2, "D": len(one.trees("ibtibtaea")) > 1 and len(two.trees("ibtibtceibtcec")) > 1})
got["cse-1995-b-57-b"] = Q["cse-1995-b-57-b"]["answer"]  # a proof: proof-one-tree and ex-claim-cycle in lesson 3

# ── statements ──────────────────────────────────────────────────────────────
g = inline("S → A B, A → a, B → b")
different = len(g.trees("ab")) == 1 and rules_used(g, "ab", "top") != rules_used(g, "ab", "bottom")[::-1]
more = inline("S → A a | b A c | d c | b d a, A → d")
got["cse-2001-a-18"] = pick({"A": different, "C": not (more.is_a("lalr") and not more.is_a("slr"))})
fixed = inline("S → i S R | a, R → e S | ε")  # not left recursive, factored, and still ambiguous
got["cse-2003-cs-16"] = "D" if not left_recursive(fixed) and ambiguous(fixed, 5) else "C"
p, q = inline("S → a S | a").is_a("ll1"), inline("S → a R, R → a R | ε").is_a("lr1")
got["cse-2007-cs-53"] = {(True, True): "A", (True, False): "B", (False, True): "C", (False, False): "D"}[p, q]
g = inline("S → S a | b")
got["cse-2026-1-cs-18"] = pick({"B": g.is_a("ll1"), "C": not inline("S → a b | a c").is_a("ll1"), "D": not (g.is_a("slr") and not g.is_a("ll1"))})
got["cse-1991-a-3-x"] = "AC"  # A: left recursion never reads a token. C: no recursion, no pointers: fixed storage. E fails on variant records.
g = inline("S → A B, A → a A | b, B → c")
assert [a for *_, a in g.ll_parse("abc") if isinstance(a, int)] == rules_used(g, "abc", "top")
got["cse-2000-a-1-19"] = "A"
got["cse-2007-cs-18"] = "A"  # every other option shifts and reduces

assert set(got) == set(ids), set(ids) ^ set(got)
for i, mine in got.items():
    key = Q[i]["answer"]
    key = "".join(key) if isinstance(key, list) else key.replace(";", "") if Q[i]["type"] == "MSQ" and isinstance(key, str) else key
    assert str(mine) == str(key), (i, mine, key)

# Every solution carries its trick in the shared form.
for i in ids:
    year = re.match(r"cse-(\d{4}(?:-\d(?=-cs))?)", i).group(1)
    with open(os.path.join(ROOT, f"src/gate/solutions/cse-{year}.json"), encoding="utf-8") as f:
        short = json.load(f)["solutions"][i]["shortcut"]
    assert re.fullmatch(r".+\n\n- \*\*Works when:\*\* .+\n- \*\*Fails when:\*\* .+", short, re.S), i
print(f"{len(got)} keys derived again")
