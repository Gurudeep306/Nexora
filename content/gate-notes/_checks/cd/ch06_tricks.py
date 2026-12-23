"""Chapter 6: every trick, where it works and where it fails, the tricks of the past questions, and the folded examples."""
import itertools

import _examples06  # noqa: F401  (the folded examples)
from _lib06 import (AMB, BRACKETS, CC, CROSS, EPS, LISTL, LISTR, LVAL, PAIRS, SUML, Grammar, after, core, finished, kinds, looks,
                    place, random_grammars, reduces, shifts, sizes, yacc)
from _tricks import finish, proves

some = random_grammars(300, 13) + [LVAL, CROSS, EPS, CC, LISTL, LISTR, PAIRS, SUML, BRACKETS]


@proves("trick-two-cells")
def walk_the_stack():
    """The state after (S holds only S → (S•): a shift under ), nothing under $."""
    s = after(BRACKETS, "( S")
    assert core(s) == {BRACKETS.item("S -> ( S . )")} and BRACKETS.actions(s, "slr") == {")": {"shift"}}


@proves("trick-count-follow")
def add_up_follow():
    """Entries = |FOLLOW| × states with the finished item, summed; A → d is finished in two states of the 2025 grammar."""
    for g in some:
        assert len(reduces(g, "slr")) == sum(len(g.follow(a)) * sum(n in finished(g, s) for s in g.states()) for n, (a, _) in enumerate(g.rules, 1))
    g = Grammar("S -> A a | b A c | d c | b d a", "A -> d")
    assert sum(5 in finished(g, s) for s in g.states()) == 2 and len(reduces(BRACKETS, "slr")) == 4


@proves("trick-suffix")
def endings():
    """In a state, one part before the dot ends the other (all states tried); fitting is not enough."""
    for g in some:
        for s in g.states():
            for (n, d), (m, e) in itertools.combinations(s, 2):
                a, b = sorted((g._rule(n)[1][:d], g._rule(m)[1][:e]), key=len)
                assert b[len(b) - len(a):] == a
    g = Grammar("S -> a A b | c B b", "A -> d", "B -> d")
    assert not any({3, 4} <= finished(g, s) for s in g.states()) and any(3 in finished(g, s) for s in g.states())


@proves("trick-cover")
def read_the_rest():
    """The lookaheads of the closure are the first tokens of (rest, lookahead); with an empty rest they are handed on."""
    g = Grammar("S -> A B", "A -> a", "B -> b | ε")
    assert looks(g, g.states("lr1")[0], "A -> . a") == {"b", "$"} and g.first("B") - {"ε"} == {"b"}
    assert looks(CC, after(CC, "C", "lr1"), "C -> . d") == {"$"}


@proves("trick-equal-first", "cse-2003-cs-17")
def same_number_of_states():
    """SLR(1) = LALR(1) in states for every grammar tried; entries and conflicts can differ; S → CC has 7, 7, 10."""
    assert all(a == b for a, b, _ in map(sizes, some)) and sizes(CC) == (7, 7, 10)
    assert len(reduces(LVAL, "slr")) != len(reduces(LVAL, "lalr")) and len(LVAL.conflicts("slr")) != len(LVAL.conflicts("lalr"))


@proves("trick-two-places", "cse-2005-cs-60")
def two_endings():
    """Two endings that arrive apart split states; together or alone they do not."""
    assert sizes(PAIRS) == (6, 6, 10) and sizes(BRACKETS) == (6, 6, 10)
    assert sizes(SUML) == (6, 6, 6) and sizes(LISTR) == (5, 5, 5)
    assert all(looks(SUML, s, "T -> id .") in (set(), {"+", "$"}) for s in SUML.states("lr1"))


@proves("trick-no-end", "cse-2013-cs-40")
def no_finished_item():
    """No conflict without a finished item; X → d•, Y → d• with crossed lookaheads clash after merging."""
    for g in some:
        for m in ("lr0", "slr", "lalr", "lr1"):
            assert all(finished(g, s) for s, *_ in g.conflicts(m))
    g = Grammar("S -> a X p | a Y q | b X q | b Y p", "X -> d", "Y -> d")
    assert g.is_a("lr1") and kinds(g, "lalr") == {"RR"}
    s = after(PAIRS, "a")
    assert core(s) == {PAIRS.item("S -> a . S b"), PAIRS.item("S -> . a S b"), PAIRS.item("S -> . c")} and not finished(PAIRS, s)


@proves("trick-who-asks", "cse-2008-cs-55", "cse-2022-cs-3")
def merging_makes_only_reduce_reduce():
    """New LALR(1) conflicts are reduce-reduce, and they exist; from LALR(1) to SLR(1) a shift-reduce conflict can appear."""
    for g in some:
        assert ("SR" in kinds(g, "lalr")) == ("SR" in kinds(g, "lr1"))
    assert not kinds(CROSS, "lr1") and kinds(CROSS, "lalr") == {"RR"}
    assert not kinds(LVAL, "lalr") and kinds(LVAL, "slr") == {"SR"}


@proves("trick-real-look", "cse-2025-2-cs-30")
def three_questions():
    """Follow sets, real lookaheads, twins: the answers of the trick place every grammar as the tables do."""
    for g in some:
        clash = {m: bool(g.conflicts(m)) for m in ("slr", "lalr", "lr1")}
        name = "slr" if not clash["slr"] else "lr1 fails" if clash["lr1"] else "lr1" if clash["lalr"] else "lalr"
        assert name == ("slr" if "slr" in place(g) else "lalr" if "lalr" in place(g) else "lr1" if "lr1" in place(g) else "lr1 fails")
    s = after(LVAL, "L")
    assert "=" in LVAL.follow("R") and looks(LVAL, after(LVAL, "L", "lr1"), "R -> L .") == {"$"} and sum(core(t) == s for t in LVAL.states("lr1")) == 1
    g = Grammar("S -> A a | b A c | d c | b d a", "A -> d")
    assert g.follow("A") == {"a", "c"} and g.actions(after(g, "d"), "slr")["c"] == {"shift", 5} and g.actions(after(g, "b d"), "slr")["a"] == {"shift", 5}
    assert looks(g, after(g, "d", "lr1"), "A -> d .") == {"a"} and looks(g, after(g, "b d", "lr1"), "A -> d .") == {"c"}
    assert core(after(g, "d")) != core(after(g, "b d")) and place(g) == {"lalr", "lr1"}
    # Stopping after one good state is not enough: here the state after d is fine and the one after e is not.
    h = Grammar("S -> A a | B b | C a c | D a d", "A -> d", "B -> d", "C -> e", "D -> e")
    bad = {s for s, *_ in h.conflicts("slr")}
    assert after(h, "d") not in bad and after(h, "e") in bad and len(finished(h, after(h, "d"))) == 2


@proves("trick-ambiguous-out")
def ambiguous_grammars_are_out():
    """No grammar with two trees for a string is in a class; Aab | Bac is unambiguous and outside too."""
    assert all(not place(g) for g in some if g.two_trees(4))
    g = Grammar("S -> A a b | B a c", "A -> d", "B -> d")
    assert not place(g) and g.two_trees(4) is None
    h = Grammar("S -> S S | a")
    assert len(h.trees("aaa")) == 2 and not place(h) and not place(AMB)


@proves("trick-three-witnesses", "cse-1999-a-17")
def three_small_grammars():
    """Each of the three grammars is where the trick says. (Every deterministic language with a CLR(1) grammar has an SLR(1)
    one: Mickunas, Lancaster and Schneider, 1976.)"""
    assert "lr0" in place(LISTL) and "ll1" not in place(LISTL) and "slr" in place(LISTL)
    assert "ll1" in place(EPS) and "slr" not in place(EPS) and not place(Grammar("S -> S S | a"))
    assert all("lr1" in place(g) for g in some if place(g))


@proves("cse-1998-a-26", "cse-2017-2-cs-6", "cse-2015-3-cs-16")
def one_line():
    """SLR ⊂ LALR ⊂ CLR, each step with a witness; SLR and LALR have equal states, never more than CLR."""
    for g in some:
        p = place(g)
        assert ("slr" not in p or "lalr" in p) and ("lalr" not in p or "lr1" in p) and sizes(g)[0] == sizes(g)[1] <= sizes(g)[2]
    assert place(LVAL) == {"lalr", "lr1"} and place(CROSS) == {"lr1"}
    assert "ll1" in place(EPS) and "slr" not in place(EPS) and "ll1" not in place(LVAL)


@proves("cse-2021-1-cs-5")
def clean_table_one_tree():
    """SLR(1) grammars show no string with two trees; the L = R grammar has none either and is not SLR(1). S2 is CYK."""
    assert all(g.two_trees(4) is None for g in some if "slr" in place(g))
    assert LVAL.two_trees(6) is None and "slr" not in place(LVAL)


@proves("trick-only-reduces", "cse-1992-a-2-xiv")
def shifts_and_gotos_stay():
    """Equal shifts, equal states, fewer reduces, more error cells; CLR(1) has more rows."""
    for g in some:
        assert shifts(g, "slr") == shifts(g, "lalr") and set(g.states()) == {core(s) for s in g.states("lalr")} and reduces(g, "lalr") <= reduces(g, "slr")
    cells = lambda g, m: {(s, t) for s, t, _ in reduces(g, m)} | shifts(g, m)
    assert cells(EPS, "slr") > cells(EPS, "lalr") and reduces(SUML, "slr") == reduces(SUML, "lalr") and sizes(CC)[2] > sizes(CC)[0]


@proves("trick-from-end", "cse-2005-cs-83b")
def work_from_the_end():
    """With the default shift, a op (b op (c op …)) for every operator string tried; precedence changes it."""
    for ops in (o for n in range(1, 5) for o in itertools.product("+*", repeat=n)):
        numbers = [3, 2, 1, 4, 2][: len(ops) + 1]
        value = numbers[-1]
        for a, op in zip(numbers[-2::-1], ops[::-1]):
            value = a + value if op == "+" else a * value
        assert yacc(" ".join(str(x) for pair in itertools.zip_longest(numbers, ops) for x in pair if x is not None)) == value
    assert yacc("5 * 1 + 2") == 15 and yacc("3 * 2 + 1") == 9 and yacc("3 * 2 + 1", {"+": 1, "*": 2}) == 7
    assert yacc("3 * 2 + 1", {"+": 2, "*": 1}) == 9 and yacc("3 * 2 + 1", {"+": 1, "*": 1}) == 7


@proves("trick-stack-against-next")
def stack_against_next():
    """The rule gives the usual values, with left and with right association, as Python works them out."""
    rank = {"+": 1, "*": 2}
    for ops in itertools.product("+*", repeat=4):
        text = "3 {} 2 {} 1 {} 4 {} 2".format(*ops)
        assert yacc(text, rank) == yacc(text, rank, "+*") == eval(text)
    assert yacc("1 + 2 * 3", rank) == 7
    two = Grammar("S -> A | B", "A -> a", "B -> a")
    assert kinds(two, "lalr") == {"RR"}


@proves("cse-2005-cs-83a")
def one_kind_of_conflict():
    """After E + E with * next: shift and reduce. No reduce-reduce anywhere."""
    s = after(AMB, "E + E", "lalr")
    assert AMB.actions(s, "lalr")["*"] == {"shift", 1} and kinds(AMB, "lalr") == {"SR"}


finish("06-lr-parsers")
