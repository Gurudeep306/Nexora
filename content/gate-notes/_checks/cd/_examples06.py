"""Chapter 6: every folded example, worked out by program. Run by ch06_tricks.py."""
from _lib06 import (AMB, CC, CROSS, ELSE, EPS, EXPR, LISTL, LISTR, LL_ONLY, LVAL, PAIRS, PAIRS0, SUML, SUMR, Grammar,
                    after, core, finished, kinds, looks, place, reduces, run, shifts, sizes, yacc)
from _tricks import proves

FOUR = {"slr", "lalr", "lr1"}


@proves("ex-row")
def accept_and_shift_in_one_row():
    """After one S: accept under $, shift under a, nothing under b."""
    s = after(LISTL, "S")
    assert core(s) == {(0, 1), LISTL.item("S -> S . a")} and LISTL.actions(s, "slr") == {"$": {"accept"}, "a": {"shift"}}


@proves("ex-eps")
def empty_rule_finished_twice():
    """S → ε is finished in state 0 and after a, under b and $; both states shift on a without a clash."""
    n = PAIRS0.item("S -> .")[0]
    mine = {(s, t) for s, t, k in reduces(PAIRS0, "slr") if k == n}
    assert mine == {(core(after(PAIRS0, x)), t) for x in ("", "a") for t in "b$"} and len(mine) == 4
    assert all(PAIRS0.actions(after(PAIRS0, x), "slr")["a"] == {"shift"} for x in ("", "a"))


@proves("ex-count-r")
def three_entries_fewer():
    """LR(0) has 9 reduce entries, SLR(1) 6, and the three lost ones stand under id."""
    a, b = reduces(SUML, "lr0"), reduces(SUML, "slr")
    assert (len(a), len(b)) == (9, 6) and {t for _, t, _ in a - b} == {"id"} and SUML.follow("E") == SUML.follow("T") == {"+", "$"}


@proves("ex-times")
def star_is_not_in_follow_of_e():
    """After T: * shifts, + and $ reduce."""
    g = Grammar("E -> E + T | T", "T -> T * id | id")
    assert g.actions(after(g, "T"), "slr") == {"*": {"shift"}, "+": {2}, "$": {2}} and g.follow("E") == {"+", "$"}


@proves("ex-two")
def disjoint_follow_sets():
    """Two finished items after ad, SLR(1) and not LR(0)."""
    g = Grammar("S -> a A b | a B c", "A -> d", "B -> d")
    assert finished(g, after(g, "a d")) == {3, 4} and g.follow("A") == {"b"} and g.follow("B") == {"c"} and place(g) == FOUR


@proves("ex-far")
def a_rule_elsewhere_widens_follow():
    """SLR(1) before the new rule, not after it; the clash is on b and the real lookahead of A there is a."""
    g, h = Grammar("S -> A a | B b", "A -> d", "B -> d"), Grammar("S -> A a | B b | c A b", "A -> d", "B -> d")
    assert g.is_a("slr") and not h.is_a("slr") and (g.follow("A"), h.follow("A"), h.follow("B")) == ({"a"}, {"a", "b"}, {"b"})
    assert [(s, t, k) for s, t, k, _ in h.conflicts("slr")] == [(after(h, "d"), "b", "RR")]
    assert looks(h, after(h, "d", "lr1"), "A -> d .") == {"a"} and h.is_a("lalr")


@proves("ex-else")
def dangling_else():
    """After iS: shift e against reduce on e, and a string with two trees."""
    assert ELSE.follow("S") == {"e", "$"} and ELSE.actions(after(ELSE, "i S"), "slr")["e"] == {"shift", 2} and not place(ELSE)
    assert ELSE.two_trees(5) == tuple("iiaea")


@proves("ex-goto")
def goto_copies_the_lookahead():
    """$ after one a, b after two, and the same state again after three."""
    got = [looks(PAIRS, after(PAIRS, x, "lr1"), "S -> a . S b") for x in ("a", "a a", "a a a")]
    assert got == [{"$"}, {"b"}, {"b"}] and after(PAIRS, "a a", "lr1") == after(PAIRS, "a a a", "lr1")


@proves("ex-vanish")
def the_rest_can_vanish():
    """A → •a has b and $."""
    g = Grammar("S -> A B", "A -> a", "B -> b | ε")
    assert looks(g, g.states("lr1")[0], "A -> . a") == {"b", "$"}


@proves("ex-loop")
def seven_items():
    """7 LR(1) items with 4 cores in state 0."""
    s = SUML.states("lr1")[0]
    assert len(s) == 7 and len(core(s)) == 4 and looks(SUML, s, "T -> . id") == {"+", "$"}


@proves("ex-count-same")
def only_the_end_marker():
    """5, 5, 5 states and no lookahead but $."""
    assert sizes(LISTR) == (5, 5, 5) and {t for s in LISTR.states("lr1") for *_, t in s} == {"$"}


@proves("ex-count-left")
def together_from_the_start():
    """6 states for all; with T → (E) the canonical parser has more."""
    g = Grammar("E -> E + T | T", "T -> id | ( E )")
    assert sizes(SUML) == (6, 6, 6) and sizes(g)[2] > sizes(g)[1] == sizes(g)[0]


@proves("ex-count-lval")
def ten_ten_fourteen():
    """The four twins are the states after *, id, *R and *L."""
    twins = [core(s) for s in LVAL.states("lr1")]
    assert sizes(LVAL) == (10, 10, 14)
    assert {c for c in twins if twins.count(c) == 2} == {core(after(LVAL, x)) for x in ("*", "id", "* R", "* L")}
    assert core(after(LVAL, "L")) != core(after(LVAL, "* L"))


@proves("ex-merge-pairs")
def one_item_never_clashes():
    """Two states hold only S → c•, with $ and with b."""
    two = [s for s in PAIRS.states("lr1") if core(s) == {PAIRS.item("S -> c .")}]
    assert sorted("".join(t for *_, t in s) for s in two) == ["$", "b"] and PAIRS.is_a("lalr")


@proves("ex-merge-fine")
def merged_and_still_apart():
    """A on d, f and B on e, g; FOLLOW is enough too."""
    g = Grammar("S -> a A d | a B e | b A f | b B g", "A -> c", "B -> c")
    s = after(g, "a c", "lalr")
    assert looks(g, s, "A -> c .") == {"d", "f"} and looks(g, s, "B -> c .") == {"e", "g"} and place(g) == FOUR
    assert looks(g, after(g, "a c", "lr1"), "A -> c .") == {"d"} and looks(g, after(g, "b c", "lr1"), "B -> c .") == {"g"}


@proves("ex-merge-none")
def no_twins():
    """After ac two items, after bc one: nothing is merged, LALR(1) but not SLR(1)."""
    g = Grammar("S -> a A d | a B e | b A e", "A -> c", "B -> c")
    assert finished(g, after(g, "a c")) == {4, 5} and finished(g, after(g, "b c")) == {4}
    assert place(g) == {"lalr", "lr1"} and set(g.states("lalr")) == set(g.states("lr1"))
    assert looks(g, after(g, "a c", "lr1"), "A -> c .") == {"d"} and looks(g, after(g, "a c", "lr1"), "B -> c .") == {"e"}


@proves("ex-trace-else")
def the_twin_had_the_clash():
    """One twin has S → iS• on e and $ and shifts e, the other only $."""
    one, two = after(ELSE, "i S", "lr1"), after(ELSE, "i i S", "lr1")
    assert core(one) == core(two) and looks(ELSE, one, "S -> i S .") == {"$"} and looks(ELSE, two, "S -> i S .") == {"e", "$"}
    assert ELSE.actions(two, "lr1")["e"] == {"shift", 2} and len(ELSE.actions(one, "lr1")["e"]) == 1


@proves("ex-trace-old")
def the_clash_is_older_than_merging():
    """CLR(1) has the reduce-reduce conflict on d; acd has two trees."""
    g = Grammar("S -> a A d | a B d | b A e | b B e", "A -> c", "B -> c")
    assert "d" in {t for _, t, k, _ in g.conflicts("lalr") if k == "RR"}
    assert g.actions(after(g, "a c", "lr1"), "lr1")["d"] == {5, 6} and len(g.trees("acd")) == 2


@proves("ex-trace-ll")
def ll1_and_not_lalr1():
    """The two states with E → A• and F → A• have crossed lookaheads."""
    g = LL_ONLY
    st = [s for s in g.states("lr1") if core(s) == {g.item("E -> A ."), g.item("F -> A .")}]
    assert place(g) == {"ll1", "lr1"} and len(st) == 2 and after(g, "( A", "lr1") in st
    assert sorted((sorted(looks(g, s, "E -> A .")), sorted(looks(g, s, "F -> A ."))) for s in st) == [([")"], ["]"]), (["]"], [")"])]
    assert kinds(g, "lalr") == {"RR"}


@proves("ex-place-sum")
def common_beginning():
    """SLR(1), not LL(1), not LR(0)."""
    assert place(SUMR) == FOUR and SUMR.follow("E") == {"$"}


@proves("ex-place-eps")
def ll1_and_lalr1():
    """LL(1) and LALR(1), not SLR(1); both FOLLOW sets are {a, b}."""
    assert place(EPS) == {"ll1", "lalr", "lr1"} and EPS.follow("A") == EPS.follow("B") == {"a", "b"}
    both = {EPS.item("A -> ."), EPS.item("B -> .")}
    assert sum(both <= s for s in EPS.states()) == 1


@proves("ex-place-k2")
def two_tokens_needed():
    """In no class, two strings, one tree each; behind the a stands b or c, which decides."""
    g = Grammar("S -> A a b | B a c", "A -> d", "B -> d")
    s = after(g, "d", "lr1")
    assert not place(g) and looks(g, s, "A -> d .") == looks(g, s, "B -> d .") == {"a"}
    assert ["".join(w) for w in g.words(4)] == ["dab", "dac"] and g.two_trees(4) is None


@proves("ex-rank-two")
def neither_contains_the_other():
    """S → Sa | b against S → AaAb | BbBa."""
    assert "slr" in place(LISTL) - {"ll1"} and "ll1" not in place(LISTL) and "ll1" in place(EPS) and "slr" not in place(EPS)


@proves("ex-rank-lang")
def same_strings_better_grammar():
    """Four strings; the plain list of them is LR(0)."""
    g = Grammar("S -> a c d | b c d | a c e | b c e")
    assert place(CROSS) == {"lr1"} and g.is_a("lr0") and CROSS.words(4) == g.words(4) and len(g.words(4)) == 4


@proves("ex-rank-amb")
def ambiguity_stays():
    """No method takes E → E+E | E*E | id; the grammar with levels is SLR(1)."""
    assert not place(AMB) and len(AMB.trees("id + id + id".split())) == 2 and "slr" in place(EXPR)


@proves("ex-share-same")
def equal_tables():
    """No entry differs."""
    assert reduces(SUML, "slr") == reduces(SUML, "lalr") and shifts(SUML, "slr") == shifts(SUML, "lalr")


@proves("ex-share-late")
def one_reduce_later():
    """On the input d: CLR(1) stops at once, LALR(1) reduces C → d first."""
    assert run(CC, "d", "lr1") == ["shift", "error"] and run(CC, "d", "lalr") == ["shift", 3, "error"]


@proves("ex-share-cure")
def eight_against_four():
    """Entries of the two empty rules: 8 and 4. Two cells lose a conflict, two become errors."""
    a, b = reduces(EPS, "slr"), reduces(EPS, "lalr")
    empty = {EPS.item("A -> .")[0], EPS.item("B -> .")[0]}
    count = lambda r: sum(n in empty for *_, n in r)
    gone = a - b
    assert (count(a), count(b), len(gone)) == (8, 4, 4)
    zero = core(EPS.states()[0])
    assert sum(s == zero for s, *_ in gone) == 2 == len(EPS.conflicts("slr"))
    left = {(s, t) for s, t, _ in b} | shifts(EPS, "lalr")
    assert sum((s, t) not in left for s, t, _ in gone) == 2


@proves("ex-yacc-cells")
def four_conflicts():
    """Four shift-reduce cells in two states."""
    c = AMB.conflicts("lalr")
    assert len(c) == 4 and {k for *_, k, _ in c} == {"SR"} and len({s for s, *_ in c}) == 2 and {t for _, t, *_ in c} == {"+", "*"}


@proves("ex-yacc-chain")
def three_operators():
    """20 by default, 11 with the usual precedence."""
    assert yacc("4 * 2 + 1 * 3") == 20 == 4 * (2 + 1 * 3) and yacc("4 * 2 + 1 * 3", {"+": 1, "*": 2}) == 11


@proves("ex-yacc-plus")
def plus_first():
    """9 with + higher, 5 as usual."""
    assert yacc("2 + 1 * 3", {"+": 2, "*": 1}) == 9 and yacc("2 + 1 * 3", {"+": 1, "*": 2}) == 5


@proves("ex-rank-det")
def the_middle_is_not_seen():
    """The palindromes: unambiguous, a shift-reduce conflict on a and b in CLR(1). With c in the middle: LR(0). (That no
    deterministic pushdown automaton accepts the even palindromes is a theorem, proved in the TOC course.)"""
    g, h = Grammar("S -> a S a | b S b | ε"), Grammar("S -> a S a | b S b | c")
    assert g.two_trees(8) is None and kinds(g, "lr1") == {"SR"} and {t for _, t, *_ in g.conflicts("lr1")} == {"a", "b"}
    assert h.is_a("lr0") and h.is_a("ll1")


@proves("ex-yacc-rr")
def the_first_rule_wins():
    """With the reduce by A → d kept, dab is accepted and dac is not, though the grammar makes both."""
    g = Grammar("S -> A a b | B a c", "A -> d", "B -> d")
    s = after(g, "d", "lalr")
    assert g.actions(s, "lalr") == {"a": {3, 4}} and ["".join(w) for w in g.words(3)] == ["dab", "dac"]
    then = g.actions(after(g, "A a", "lalr"), "lalr")
    assert then == {"b": {"shift"}} and "accept" in g.actions(after(g, "S", "lalr"), "lalr")["$"]
