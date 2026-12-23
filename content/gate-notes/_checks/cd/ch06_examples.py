"""Chapter 6: the open examples, the rules of the lessons and the statements with “every” or “never”.
Rules about all grammars are tried on 1,500 small random grammars; the counterexamples are the lessons' own."""
from _lib06 import (AMB, BRACKETS, CC, CROSS, ELSE, EPS, EXPR, LISTL, LISTR, LL_ONLY, LVAL, PAIRS0, SUML, SUMR, Grammar,
                    after, core, finished, kinds, looks, place, random_grammars, reduces, shifts, sizes, strings, yacc)

# ── Rules, on many grammars ─────────────────────────────────────────────────
order = ("lr0", "slr", "lalr", "lr1")
seen = {"lalr only": 0, "clr only": 0, "slr": 0, "new RR": 0, "ll1": 0, "runs": 0}
for g in random_grammars(1500) + [LL_ONLY, CROSS, LVAL, EPS]:
    is_a = {m: g.is_a(m) for m in ("ll1", *order)}
    # LR(0) ⊂ SLR(1) ⊂ LALR(1) ⊂ CLR(1), and LL(1) ⊂ CLR(1).
    assert all(is_a[b] for a, b in zip(order, order[1:]) if is_a[a]) and (is_a["lr1"] or not is_a["ll1"]), g.rules
    # States: SLR = LALR ≤ CLR; one LALR state for each LR(0) set.
    lr0, lalr, lr1 = g.states(), g.states("lalr"), g.states("lr1")
    assert {core(s) for s in lalr} == set(lr0) and len(lalr) == len(lr0) <= len(lr1)
    # Same shifts in LR(0), SLR and LALR. Reduces only leave.
    assert shifts(g, "lr0") == shifts(g, "slr") == shifts(g, "lalr")
    r0, rs, rl = (reduces(g, m) for m in order[:3])
    assert rl <= rs <= r0
    # One finished item in one state: |FOLLOW| reduce entries.
    assert len(rs) == sum(len(g.follow(g.rules[n - 1][0])) for s in lr0 for n in finished(g, s))
    # Every lookahead lies in FOLLOW.
    assert all(t in g.follow(g.rules[n - 1][0]) for s in lr1 for n, _, t in s if n)
    # A shift-reduce conflict of LALR(1) is in a CLR(1) state with the same items, on the same token.
    old = {(core(s), t, k) for s, t, k, _ in g.conflicts("lr1")}
    new = {(core(s), t, k) for s, t, k, _ in g.conflicts("lalr")} - old
    assert all(k == "RR" for *_, k in new)
    # No twins: the same table.
    if len(lalr) == len(lr1):
        assert {frozenset(s) for s in lalr} == {frozenset(s) for s in lr1}
    # Two items of one state: the part before one dot ends the part before the other.
    for s in lr0:
        heads = [g._rule(n)[1][:d] for n, d in s]
        assert all(a[len(a) - len(b):] == b for a in heads for b in heads if len(b) <= len(a))
    # No finished item, no conflict in any table.
    assert all(finished(g, s) or (0, 1) in core(s) for m in order for s, *_ in g.conflicts(m))
    seen["lalr only"] += is_a["lalr"] and not is_a["slr"]
    seen["clr only"] += is_a["lr1"] and not is_a["lalr"]
    seen["slr"] += is_a["slr"]
    seen["ll1"] += is_a["ll1"]
    seen["new RR"] += bool(new)
    # A clean table: one tree for every string. A weaker table may reduce more before an error, but shifts nothing wrong.
    if is_a["lr1"] and (seen["runs"] < 150 or not is_a["slr"]):
        seen["runs"] += 1
        assert g.two_trees(5) is None, g.rules
        for w in strings(g, 4):
            ran = {m: [a for *_, a in g.lr_parse(w, m)] for m in ("slr", "lalr", "lr1") if is_a[m]}
            assert len({(r[-1], r.count("shift")) for r in ran.values()}) == 1
            assert len({len(r) for r in ran.values()}) == 1 or ran["lr1"][-1] == "error"
            assert all(len(r) >= len(ran["lr1"]) for r in ran.values())
assert all(seen.values()), seen

# Moving from LALR(1) to SLR(1) can make a shift-reduce conflict (the trick “Ask which side needs the lookahead”).
assert kinds(LVAL, "slr") == {"SR"} and not kinds(LVAL, "lalr") and kinds(EPS, "slr") == {"RR"}

# ── Lesson 1 ────────────────────────────────────────────────────────────────
s = after(SUMR, "T")
assert core(s) == {SUMR.item("E -> T . + E"), SUMR.item("E -> T .")} and SUMR.follow("E") == {"$"}
assert SUMR.actions(s, "lr0")["+"] == {"shift", 2} and SUMR.actions(s, "slr") == {"+": {"shift"}, "$": {2}}
assert BRACKETS.follow("S") == {")", "$"} and len(reduces(BRACKETS, "slr")) == 4 and len(reduces(BRACKETS, "lr0")) == 8
assert core(EPS.states()[0]) >= {EPS.item("A -> ."), EPS.item("B -> .")} and EPS.follow("A") == EPS.follow("B") == {"a", "b"}
assert [(t, k) for s, t, k, _ in EPS.conflicts("slr") if s == EPS.states()[0]] == [("a", "RR"), ("b", "RR")]
assert "ll1" in place(EPS)

# ── Lesson 2 ────────────────────────────────────────────────────────────────
assert looks(BRACKETS, BRACKETS.states("lr1")[0], "S -> . a") == {"$"} and looks(BRACKETS, after(BRACKETS, "(", "lr1"), "S -> . a") == {")"}
s0 = LVAL.states("lr1")[0]
assert looks(LVAL, s0, "L -> . id") == {"=", "$"} and looks(LVAL, s0, "R -> . L") == {"$"}
assert sizes(PAIRS0) == (5, 5, 8)
twice = [s for s in PAIRS0.states() if sum(core(t) == s for t in PAIRS0.states("lr1")) == 2]
assert sorted(map(core, twice), key=str) == sorted((core(after(PAIRS0, x)) for x in ("a", "a S", "a S b")), key=str)
one, two = {"A": set("df"), "B": set("e")}, {"A": set("g"), "B": set("d")}
assert not one["A"] & one["B"] and not two["A"] & two["B"] and (one["A"] | two["A"]) & (one["B"] | two["B"]) == {"d"}

# ── Lesson 3 ────────────────────────────────────────────────────────────────
g = Grammar("S -> id | V = E", "V -> id", "E -> V | n")
s = after(g, "id")
assert finished(g, s) == {1, 3} and g.follow("S") == {"$"} and g.follow("V") == {"=", "$"}
s = after(g, "id", "lr1")
assert looks(g, s, "S -> id .") == {"$"} and looks(g, s, "V -> id .") == {"="}
assert core(after(g, "V = id", "lr1")) == {g.item("V -> id .")} and place(g) == {"lalr", "lr1"}
assert place(LISTL) == {"lr0", "slr", "lalr", "lr1"}
assert place(LISTR) == set(("ll1", *order)) and place(SUMR) == {"slr", "lalr", "lr1"} and place(LVAL) == {"lalr", "lr1"}
assert place(CROSS) == {"lr1"} and not place(ELSE) and not place(AMB)
gone = reduces(LVAL, "slr") - reduces(LVAL, "lalr")
assert gone == {(core(after(LVAL, "L")), "=", LVAL.item("R -> L .")[0])} and (core(after(LVAL, "L")), "=") in shifts(LVAL, "lalr")
assert yacc("5 * 1 + 2") == 15 and 5 * 1 + 2 == 7
assert "slr" in place(EXPR) and sizes(CC) == (7, 7, 10) and sizes(SUML) == (6, 6, 6)
print(f"rules hold on 1,504 grammars {seen}; the open examples agree")
