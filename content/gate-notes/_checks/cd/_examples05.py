"""Every folded example of chapter 5, worked out from its own words. Imported by ch05_tricks.py, which calls finish()."""
import re

from _lib05 import (BOOK, EXP, FULL, LIST, NEST, SUM, Grammar, bad_rule, bad_sets, ends, functions, handles, is_operator, kinds, lines, path, prec_parse, printed,
                    relations, size, stacks, strings, the_tree, viable, w)
from _tricks import proves

names = lambda hs: [" ".join(h[0]) or "ε" for h in hs]
high = lambda g, word: max(map(len, stacks(the_tree(g, word))))
meet = lambda g, *t: any({g.item(x) for x in t} <= s for s in g.states())
items = lambda g, *t: {g.item(x) for x in t}


# ------------------------------------------------------------------------------ lesson 1
@proves("ex-nested")
def first_handle_late():
    """c is the first handle, after three shifts, then a S b twice."""
    g = Grammar(*NEST)
    assert names(handles(the_tree(g, "aacbb"))) == ["c", "a S b", "a S b"]
    assert [a for *_, a in g.lr_parse(w("aacbb"))][:4] == ["shift"] * 3 + [2]


@proves("ex-left", "ex-right")
def recursion_and_the_stack():
    """Left recursion needs 3 symbols for every length, right recursion 2k - 1; the first minus goes first."""
    left, right = Grammar("E -> E - n | n"), Grammar("L -> n , L | n")
    for k in range(2, 7):
        assert high(left, " - ".join("n" * k)) == 3 and high(right, " , ".join("n" * k)) == 2 * k - 1
    assert names(handles(the_tree(left, "n - n - n"))) == ["n", "E - n", "E - n"]
    assert names(handles(the_tree(right, "n , n , n"))) == ["n", "n , L", "n , L"]


@proves("ex-empty")
def empty_handle():
    """ε is the first handle and stands just before b; A in front of the first a leads nowhere."""
    g = Grammar("S -> A b", "A -> a A | ε")
    hs = handles(the_tree(g, "aab"))
    assert names(hs) == ["ε", "a A", "a A", "A b"] and hs[0][2] == 2
    assert not path(g, "Aa")


@proves("ex-look")
def next_token():
    """With E + T on the stack the parser shifts * and reduces on + and $; no LR(0) table exists."""
    g = Grammar(*EXP)
    for word, want in [("n + n * n", "shift"), ("n + n + n", 1), ("n + n", 1)]:
        assert [a for s, _, a in g.lr_parse(w(word)) if s == w("E + T")][0] == want
    assert not g.is_a("lr0")


@proves("ex-moves")
def eight_moves():
    """5 shifts and 3 reductions."""
    acts = [a for *_, a in Grammar(*NEST).lr_parse(w("aacbb"))]
    assert acts.count("shift") == 5 and len(acts) == 9 and acts[-1] == "accept"


@proves("ex-unit")
def unit_rules():
    """3 reductions for n, 5 for n * n."""
    g = Grammar(*FULL)
    assert [size(the_tree(g, x)) for x in ("n", "n * n")] == [3, 5]
    assert names(handles(the_tree(g, "n * n"))) == ["n", "F", "n", "T * F", "T"]


@proves("ex-eps-count")
def one_more():
    """n + 1 reductions for n letters, also for none."""
    g = Grammar("S -> a S | ε")
    assert all(size(g.trees("a" * n)[0]) == n + 1 for n in range(8))


@proves("ex-three")
def length_three():
    """7 tokens need 3 reductions, 6 tokens are never in the language."""
    g = Grammar("S -> a S b | a c b")
    assert size(the_tree(g, "aaacbbb")) == 3 and {len(x) for x in strings(g, 7)} == {3, 5, 7}


@proves("ex-back-count")
def thirteen_tokens():
    """9 reductions belong to one string only, of 13 tokens."""
    g = Grammar("S -> a S B | c", "B -> b b")
    found = [n for n in range(7) for word in ["a" * n + "c" + "bb" * n] if size(the_tree(g, word)) == 9]
    assert found == [4] and 4 + 1 + 8 == 13


@proves("ex-names")
def names_of_parsers():
    """LR names end in R; the operator precedence run starts with the tokens, like every bottom-up run."""
    assert [x for x in ("CLR(1)", "LL(1)", "LALR(1)") if x.split("(")[0][-1] == "R"] == ["CLR(1)", "LALR(1)"]
    assert prec_parse(relations(Grammar(*SUM)), w("n + n"))[0] == ("n",)


@proves("ex-rebuild")
def rebuild_the_input():
    """The only string with this list of reductions is a b c."""
    g = Grammar("S -> A B", "A -> a A | b", "B -> c")
    want = [("A", "b"), ("A", "a A"), ("B", "c"), ("S", "A B")]
    assert [x for x in strings(g, 6) if [(h[1], " ".join(h[0])) for h in handles(the_tree(g, " ".join(x)))] == want] == [w("abc")]


@proves("ex-one-tree")
def two_derivations():
    """The two derivations of n + n as printed, 4 steps each."""
    t = the_tree(Grammar(*SUM), "n + n")
    assert [" ".join(x) for x in lines(t)] == ["E", "E + T", "E + n", "T + n", "n + n"]
    assert [" ".join(x) for x in lines(t, last=False)] == ["E", "E + T", "T + T", "n + T", "n + n"]


@proves("ex-lines")
def lines_of_a_run():
    """Only A b and a A b are lines of a rightmost derivation; the others are lines of leftmost ones."""
    g = Grammar("S -> A A", "A -> a A | b")
    right = {x for word in strings(g, 6) for x in lines(the_tree(g, " ".join(word)))}
    left = {x for word in strings(g, 6) for x in lines(the_tree(g, " ".join(word)), last=False)}
    assert [w(x) in right for x in ("Ab", "aAA", "aAb", "bA")] == [True, False, True, False] and w("aAA") in left and w("bA") in left


@proves("ex-deep")
def any_number_of_a():
    """a … a S is viable for every number of a's."""
    g = Grammar(*NEST)
    assert all(w("a" * n) + ("S",) in viable(g, 11) and path(g, "a" * n + "S") for n in range(1, 6))


@proves("ex-finite")
def six_stacks():
    """The six contents, in the order of the run."""
    g = Grammar("S -> A B", "A -> a", "B -> b")
    assert [" ".join(s) for s in stacks(the_tree(g, "ab"))] == ["", "a", "A", "A b", "A B", "S"] and len(viable(g, 6)) == 6


@proves("ex-regular")
def regular_stacks():
    """a*(ε + c + S) + a a* S b describes exactly the viable prefixes."""
    seen = {"".join(s) for s in viable(Grammar(*NEST), 13)}
    import itertools
    for n in range(6):
        for s in map("".join, itertools.product("aScb", repeat=n)):
            assert (s in seen) == bool(re.fullmatch(r"a*(|c|S)|aa*Sb", s))


@proves("ex-too-far")
def two_of_four():
    """Of the beginnings of n + n only ε and n are viable."""
    seen = viable(Grammar(*SUM), 7)
    assert [w(x) in seen for x in ("n", "n +", "n + n")] == [True, False, False] and () in seen


# ------------------------------------------------------------------------------ lesson 2
def goto_size(rules, *steps):
    return len(path(Grammar(*rules), steps))


@proves("ex-end", "ex-eps-item", "ex-both-move", "ex-again")
def sizes_of_gotos():
    """The printed sizes and items."""
    assert goto_size(EXP, "n") == 1
    r = ("S -> A b", "A -> a A | ε")
    assert goto_size(r) == 4 and path(Grammar(*r), "a") == items(Grammar(*r), "A -> a . A", "A -> . a A", "A -> .")
    r = ("S -> S S | a",)
    assert path(Grammar(*r), "S") == items(Grammar(*r), "S' -> S .", "S -> S . S", "S -> . S S", "S -> . a")
    r = ("S -> [ S ] | x",)
    assert path(Grammar(*r), "[") == path(Grammar(*r), "[[") == path(Grammar(*r), "[[[") and goto_size(r, "[") == 3


@proves("ex-given")
def from_a_given_set():
    """3 items, without I₀."""
    g = Grammar("S -> S ; A | A", "A -> n = E", "E -> E + n | n")
    assert g.goto(g.closure(items(g, "A -> n . = E")), "=") == items(g, "A -> n = . E", "E -> . E + n", "E -> . n")


@proves("ex-valid")
def valid_items():
    """The set of the stack E + T has two items, and E → T • is not one of them."""
    g = Grammar(*EXP)
    assert path(g, w("E + T")) == items(g, "E -> E + T .", "T -> T . * n")


@proves("ex-front", "ex-same-symbol", "ex-list-end", "ex-one-rule")
def pairs():
    """Yes, no, yes, yes; and T is always beside a dot before T."""
    g = Grammar(*SUM)
    assert all(g.item("T -> . n") in s for s in g.states() if g.item("E -> E + . T") in s)
    g = Grammar("S -> a A b | d A c", "A -> x")
    assert not meet(g, "S -> a A . b", "S -> d A . c") and meet(g, "S -> a A . b") and meet(g, "S -> d A . c")
    g = Grammar(*EXP)
    assert path(g, "T") == items(g, "E -> T .", "T -> T . * n")
    g = Grammar("S -> a S | a a b")
    assert items(g, "S -> a . a b", "S -> a a . b") <= path(g, "aa")


@proves("ex-chain", "ex-merge", "ex-eps-state", "ex-split", "ex-twelve")
def numbers_of_sets():
    """4, 5, 4, 6, 12 and 9 sets."""
    count = lambda *r: len(Grammar(*r).states())
    assert [count("S -> a b"), count("E -> E + n | n"), count("S -> a S | ε"), count("S -> a S | a a b"), count(*BOOK), count("E -> E + T | T", "T -> T * F | F", "F -> id")] == [4, 5, 4, 6, 12, 9]
    g = Grammar("S -> a S | a a b")
    assert len({path(g, x) for x in ("", "S", "a", "aa", "aS", "aab")}) == 6 and path(g, "aa") == path(g, "aaa") != path(g, "a")
    assert sum(len(r) for _, r in Grammar(*BOOK).rules) == 12
    s = Grammar("S -> a S | ε").states()
    assert len([x for x in s if (2, 0) in x]) == 2


@proves("ex-seven")
def seven_sets():
    """7 sets, 3 arrows into the set of A → y."""
    g = Grammar("S -> A A", "A -> x A | y")
    to = path(g, "y")
    assert len(g.states()) == 7 and to == items(g, "A -> y .") and [g.goto(s, "y") for s in g.states()].count(to) == 3


# ------------------------------------------------------------------------------ lesson 3
@proves("ex-alone", "ex-accept", "ex-goto-only", "ex-kernel", "ex-eps-set")
def printed_sets():
    """The verdict on each printed set."""
    assert kinds(printed("S -> ( S ) ."), "()a") == set()
    assert kinds(printed("S -> E .", "E -> E . + T"), "+n") == {"SR"}  # read as an ordinary rule …
    assert kinds(printed("S' -> E .", "E -> E . + T"), "+n") == set()  # … and as the added rule, which only accepts
    assert kinds(printed("S -> A . B", "S -> A . C", "B -> . b", "C -> . c"), "bc") == set()
    assert kinds(printed("A -> a .", "S -> a . B"), "ab") == set() and kinds(printed("A -> a .", "S -> a . B", "B -> . b"), "ab") == {"SR"}
    assert kinds(printed("A -> a . A", "A -> . a A", "A -> ."), "ab") == {"SR"}


@proves("ex-common-start", "ex-two-sets", "ex-eps-chain", "ex-rr-eps")
def count_conflicts():
    """1, 2, 2 shift-reduce; one set with 3 cells reduce-reduce."""
    for rules, sr, on in [(("S -> a | a b",), 1, {"b"}), (EXP, 2, {"*"}), (("S -> A B c", "A -> a | ε", "B -> b | ε"), 2, {"a", "b"})]:
        g = Grammar(*rules)
        assert bad_sets(g) == (sr, sr) and bad_sets(g, "RR") == (0, 0) and {t for _, t, _, _ in g.conflicts("lr0")} == on
    assert Grammar(*EXP).is_a("slr") and "*" not in Grammar(*EXP).follow("E")
    g = Grammar("S -> A a | B b", "A -> ε", "B -> ε")
    assert bad_sets(g, "RR") == (1, 3) and bad_sets(g) == (0, 0) and g.is_a("slr")


@proves("ex-left-eps")
def eps_without_conflict():
    """S → S a | ε is LR(0), S → a S | ε is not, and they make the same strings."""
    a, b = Grammar("S -> S a | ε"), Grammar("S -> a S | ε")
    assert a.is_a("lr0") and not b.is_a("lr0") and strings(a, 6) == strings(b, 6)


@proves("ex-ambiguous")
def ambiguous():
    """One conflict, on +, in every LR method."""
    g = Grammar("E -> E + E | n")
    assert bad_sets(g) == (1, 1) and [t for _, t, _, _ in g.conflicts("lr0")] == ["+"]
    assert not any(g.is_a(m) for m in ("lr0", "slr", "lalr", "lr1")) and len(g.trees(w("n + n + n"))) == 2


@proves("ex-short-run", "ex-late-error", "ex-pop-none", "ex-deep-stack")
def runs():
    """The printed runs of the LR(0) parser."""
    g = Grammar(*LIST)
    assert [a for *_, a in g.lr_parse(["n"], "lr0")] == ["shift", 2, "accept"]
    late = g.lr_parse(["n", "n"], "lr0")
    assert [a for *_, a in late] == ["shift", 2, "error"] and late[-1][1] == ("n", "$")
    g = Grammar("S -> A b", "A -> ε")
    assert g.lr_parse(["b"], "lr0")[:2] == [((), ("b", "$"), 2), (("A",), ("b", "$"), "shift")]
    g = Grammar("S -> a S | b")
    for k in range(1, 7):
        assert max(len(s) + 1 for s, *_ in g.lr_parse(w("a" * k + "b"), "lr0")) == k + 2


@proves("ex-cells")
def two_cells():
    """s4 and r1; in SLR(1) the second cell is empty."""
    g = Grammar(*LIST)
    three, four = path(g, "L,"), path(g, "L,n")
    assert [g.states().index(x) for x in (three, four)] == [3, 4]
    assert g.actions(three, "lr0")["n"] == {"shift"} and g.goto(three, "n") == four and g.actions(four, "lr0")["n"] == {1} and "n" not in g.actions(four, "slr")


# ------------------------------------------------------------------------------ lesson 4
@proves("ex-mixed", "ex-repaired", "ex-no-eps")
def operator_grammars():
    """Which rules are bad, and the repaired grammar makes the same strings."""
    g = Grammar("S -> A - A | ( S )", "A -> B | A B", "B -> n")
    assert [r for r in g.rules if bad_rule(g, r)] == [("A", ("A", "B"))]
    g = Grammar("E -> E + E | E * E | n")
    assert is_operator(g) and len(g.trees(w("n + n * n"))) == 2
    a, b = Grammar("L -> n T", "T -> , n T | ε"), Grammar("L -> n T | n", "T -> , n T | , n")
    assert not is_operator(a) and is_operator(b) and strings(a, 8) == strings(b, 8)


def order(rules, word):
    return prec_parse(relations(Grammar(*rules)), w(word))


@proves("ex-two-plus", "ex-power", "ex-bracket")
def precedence_runs():
    """The handles in the printed order."""
    r = relations(Grammar(*SUM))
    assert r[("+", "+")] == {">"} and order(SUM, "n + n + n") == [("n",), ("n",), ("+",), ("n",), ("+",)]
    p = ("P -> n ^ P | n",)
    r = relations(Grammar(*p))
    assert r[("n", "^")] == {"="} and r[("^", "n")] == {"<"} and order(p, "n ^ n ^ n") == [("n",), ("n", "^"), ("n", "^")]
    s = ("S -> ( S ) | n",)
    r = relations(Grammar(*s))
    assert r[("n", ")")] == {">"} and r[("(", ")")] == {"="} and r[(")", "$")] == {">"} and order(s, "( n )") == [("n",), ("(", ")")]


@proves("ex-value")
def unusual_table():
    """A grammar with + inside * has exactly these relations, and its only tree gives 70."""
    g = Grammar("T -> T * E | E", "E -> E + F | F", "F -> n")
    r = relations(g)
    assert [r[p] for p in (("+", "*"), ("*", "+"), ("+", "+"), ("*", "*"))] == [{">"}, {"<"}, {">"}, {">"}]
    nums = iter([2, 3, 4, 5])

    def value(t):
        if isinstance(t, str):
            return next(nums) if t == "n" else t
        v = [value(x) for x in t[1:]]
        return v[0] if len(v) == 1 else v[0] * v[2] if v[1] == "*" else v[0] + v[2]
    assert value(the_tree(g, "n * n + n * n")) == 70 and 2 * 3 + 4 * 5 == 26


@proves("ex-leading", "ex-clash")
def leading_and_clash():
    """LEADING(T) = TRAILING(T) = {*, n}, FIRST(T) = {n}; and + before + has two relations."""
    g = Grammar("T -> T * F | F", "F -> n")
    assert ends(g)["T"] == ends(g, True)["T"] == {"*", "n"} and g.first(["T"]) == {"n"}
    assert relations(Grammar("E -> E + E | n"))[("+", "+")] == {"<", ">"}


@proves("ex-functions")
def two_numbers():
    """The printed numbers satisfy every relation, and no smaller ones do."""
    g = Grammar(*FULL)
    f, h = functions(relations(g), g.terminals)
    assert f == {"$": 0, "+": 2, "*": 4, "n": 4} and h == {"$": 0, "+": 1, "*": 3, "n": 5}
