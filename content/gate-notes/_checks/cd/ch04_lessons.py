"""Chapter 4: the worked examples, rules and claims of the four lessons, and the figure files."""
import os

import _figs04
from _lib04 import ambiguous, cell, common_start, descend, filled, inline, left_recursive, rules_used, seen_after, some_grammars, words_upto
from cdlib import END, Grammar

# The figures are as written by _figs04.py, and their tasks have the answers they claim.
for name, text in _figs04.files().items():
    assert open(os.path.join(_figs04.DIR, name), encoding="utf-8").read() == text, f"{name}: run _figs04.py --write"
D = {k: v["data"] for k, v in _figs04.F.items()}


def holes(rules, fill):
    return Grammar(*[r.replace(f"({i})", h) for r in rules for i, h in [next(((i, h) for i, h in enumerate(fill, 1) if f"({i})" in r), (0, ""))]])


def fits(g, sets):
    return all((g.first(n[6]) if n.startswith("FIRST") else g.follow(n[7])) == set(v.split()) for n, v in sets)


for name, right in {"fit": "D", "ex-hole-one": "C", "ex-hole-follow": "B", "ex-hole-two": "C"}.items():
    d = D[name]
    assert [k for k, o in d["options"].items() if fits(holes(d["rules"], o), d["sets"])] == [right], name
d = D["try-holes"]
good = [(i, j) for i, x in enumerate(d["holes"][0]["options"]) for j, y in enumerate(d["holes"][1]["options"]) if fits(holes(d["rules"], (x, y)), d["sets"])]
assert good == [tuple(h["right"] for h in d["holes"])], good

# ── The rules of lessons 1 and 2, on random grammars ────────────────────────
MANY = list(some_grammars(600, seed=11))
for g in MANY:
    table = g.ll1_table()
    for a, right in g.rules:
        assert ("ε" in g.first(right)) == all(s in g.nullable for s in right)
        if right and right[-1] in g.vars:
            assert g.follow(a) <= g.follow(right[-1]), "FOLLOW flows from the left side to the last variable"
    for v in g.vars:
        assert "ε" not in g.follow(v) and END not in g.first((v,))
        assert seen_after(g, v, longest=4) <= g.follow(v), "FOLLOW holds everything that is seen in the forms"
    # LL(1) means that no two choices of one variable claim the same column.
    claims = [(a, g.first(r) - {"ε"} | (g.follow(a) if "ε" in g.first(r) else set())) for a, r in g.rules]
    clash = any(a == b and x & y for i, (a, x) in enumerate(claims) for b, y in claims[i + 1:])
    assert clash == (not g.is_a("ll1")) == any(len(v) > 1 for v in table.values())
LL1 = [g for g in MANY if g.is_a("ll1")]
assert len(LL1) > 15
for g in LL1:
    assert not left_recursive(g) and not common_start(g) and ambiguous(g, 5) is None and g.is_a("lr1")
    for w in words_upto(g.terminals, 4):
        assert (g.ll_parse(w)[-1][2] == "accept") == g.makes(w) == descend(g, w)[0]
# None of the rows of the table of claims can be read backwards.
g = inline("S → A x | B y, A → a A | c, B → b B | c")
assert ambiguous(g, 5) is None and not left_recursive(g) and not common_start(g) and g.is_a("lr1") and not g.is_a("ll1")

# ── Worked examples ─────────────────────────────────────────────────────────
g = inline("S → A B e, A → a | ε, B → b B | ε")  # ex-first
assert g.first("S") == {"a", "b", "e"}
g = inline("S → ( S ) S | A x, A → S | a")  # ex-follow
assert g.follow("S") == {END, ")", "x"} and g.follow("A") == {"x"}
g = inline("S → A | B c, A → a B, B → b")  # ex-claims
assert g.follow("A") == {END} and g.follow("B") == {END, "c"}
ok = [(x, y) for x in ("T y", "y T", "T") for y in ("ε", "t", "y") if fits(inline(f"S → x S | {x}, T → t | {y}"), [["FIRST(S)", "x t y"], ["FIRST(T)", "t ε"]])]
assert ok == [("T y", "ε")]  # ex-fit

g = inline("S → ( S ) S | x | ε")  # ex-table
assert filled(g) == 4 and g.follow("S") == {END, ")"} and {t for _, t in g.ll1_table()} == {"(", ")", "x", END} and g.is_a("ll1")
g = inline("S → A b | c S, A → a A | ε")  # ex-ask
assert cell(g, "S", "b") == ["S → A b"] and cell(g, "A", "b") == ["A → ε"]
acts = [a for *_, a in inline("S → a S b | ε").ll_parse("ab")]  # ex-run
assert acts == [1, "match", 2, "match", "accept"]

g = inline("S → A c S | d, A → a | ε")  # ex-pairs
assert g.is_a("ll1") and g.first("A c S") == {"a", "c"} and g.follow("A") == {"c"}
g = inline("S → S S | a")  # ex-reason
assert left_recursive(g) and ambiguous(g) == ("a", "a", "a")
g = inline("S → A a, A → a b | ε")  # ex-family
assert not left_recursive(g) and not common_start(g) and len(cell(g, "A", "a")) == 2 and ambiguous(g) is None

g = inline("E → T R, R → + T R | ε, T → id | ( E )")  # ex-functions
assert g.follow("R") == {END, ")"} and g.first("+ T R") == {"+"}
g = inline("S → A b, A → a")  # ex-order
assert rules_used(g, "ab", "top") == [1, 2] and rules_used(g, "ab", "bottom") == [2, 1]
for case, view in (("Left recursive", ["S → S a | b"]), ("Common start", ["S → a b | a c"]), ("Only the table sees it", ["S → A a b", "A → a | ε"])):
    assert not Grammar(*view).is_a("ll1"), case

# "Palindromes have no LL(1) grammar" is a theorem (the language is not deterministic); here the two usual grammars fail.
assert not inline("S → a S a | b S b | ε").is_a("ll1") and not inline("S → a S a | b S b | a | b | ε").is_a("lr1")
print(f"four lessons and {len(D)} figure files checked")
