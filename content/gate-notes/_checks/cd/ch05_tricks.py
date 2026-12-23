"""The tricks of chapter 5 and of its past questions: they give the right answer where they say so, and a wrong one where they say that."""
import itertools
import random

import _examples05  # noqa: F401  (its proofs count too)
from _examples05 import high, items, meet, order
from _lib05 import (BOOK, EXP, FULL, LIST, NEST, SUM, Grammar, bad_rule, bad_sets, ends, handles, is_operator, kinds, lines, on, path, prec_parse, printed,
                    relations, size, stacks, strings, the_tree, viable, w)
from _tricks import finish, proves


def some_grammars(n, seed=5):
    """Random small grammars in which every variable makes a string and is reached from S."""
    rnd, out = random.Random(seed), []
    while len(out) < n:
        rules = [f"{v} -> " + " | ".join(" ".join(rnd.choices("SABabc"[:6], k=rnd.randint(1, 3))) if rnd.random() < .85 else "ε" for _ in range(rnd.randint(1, 3))) for v in "SAB"]
        g = Grammar(*rules)
        makes = set()
        for _ in g.rules:
            makes |= {a for a, r in g.rules if all(x in makes or x not in g.vars for x in r)}
        reach = {"S"}
        for _ in g.rules:
            reach |= {x for a, r in g.rules if a in reach for x in r if x in g.vars}
        if makes == reach == set("SAB") and not any(r == (a,) for a, r in g.rules):
            out.append(g)
    return out


MANY = some_grammars(400)
KNOWN = [Grammar(*r) for r in (SUM, EXP, FULL, BOOK, NEST, LIST, ("S -> A A", "A -> x A | y"), ("S -> a S | b",), ("S -> ( S ) | a",))]


# ------------------------------------------------------------------------------ lesson 1
@proves("trick-right-side")
def whole_right_side():
    """Every handle is a right side; E - E is none; T in E + T is a right side and no handle."""
    g = Grammar("E -> E - n | n")
    assert all(h[0] in {r for _, r in g.rules} for x in strings(g, 7) for h in handles(the_tree(g, " ".join(x)))) and w("E - E") not in {r for _, r in g.rules}
    g = Grammar(*SUM)
    at = [h for x in strings(g, 7) for h in handles(the_tree(g, " ".join(x))) if h[3] == w("E + T")]
    assert ("E", ("T",)) in g.rules and {h[0] for h in at} == {w("E + T")}


@proves("trick-cut-tree")
def cut_the_leaves():
    """The first node whose children are all leaves, cut again and again, gives the handles in order; an ambiguous string has two lists."""
    def cut(t):
        out = []

        def first(t):
            """The tree without its first ready node, or None if t is itself ready."""
            if all(isinstance(x, str) for x in t[1:]):
                return None
            i = next(k for k, x in enumerate(t[1:], 1) if not isinstance(x, str))
            new = first(t[i])
            if new is None:
                out.append((t[i][1:], t[i][0]))
                new = t[i][0]
            return (*t[:i], new, *t[i + 1:])
        while not isinstance(t, str):
            new = first(t)
            if new is None:
                out.append((t[1:], t[0]))
                new = t[0]
            t = new
        return out
    for rules in (NEST, SUM, EXP, FULL, ("S -> A b", "A -> a A | ε"), ("S -> A A", "A -> a A | b")):
        g = Grammar(*rules)
        for x in strings(g, 6):
            t = the_tree(g, " ".join(x))
            assert cut(t) == [(h[0], h[1]) for h in handles(t)]
    assert [" ".join(r) for r, _ in cut(the_tree(Grammar(*NEST), "acb"))] == ["c", "a S b"]
    two = [[h[0] for h in handles(t)] for t in Grammar("E -> E + E | E * E | n").trees(w("n + n * n"))]
    assert len(two) == 2 and two[0] != two[1]


@proves("trick-token-count")
def token_counts_rule():
    """a and c count the two rules of the nest; unit rules leave no token."""
    g = Grammar(*NEST)
    assert all(size(the_tree(g, " ".join(x))) == x.count("a") + x.count("c") for x in strings(g, 9)) and size(the_tree(g, "aaacbbb")) == 4
    a, b = the_tree(Grammar("E -> T", "T -> n"), "n"), the_tree(Grammar("T -> n"), "n")
    assert size(a) != size(b)


@proves("trick-same-length")
def equal_lengths():
    """(n - 1)/(k - 1) for k = 2 and 3; wrong for mixed lengths."""
    for rules, k in [(("S -> S a | a a",), 2), (("S -> a S b | a c b",), 3), (("S -> S S a | a a a",), 3)]:
        g = Grammar(*rules)
        for x in strings(g, 9):
            assert all(size(t) * (k - 1) == len(x) - 1 for t in g.trees(x))
    assert size(the_tree(Grammar(*NEST), "aacbb")) == 3 != (5 - 1) // 2 and (9 - 1) // 2 == 4


@proves("trick-last-letter")
def last_letter():
    """The letter before the bracket sorts the LL and LR names; the second letter would miss LALR and SLR."""
    up = {"LL(1)": False, "LL(k)": False, "LR(0)": True, "SLR(1)": True, "LALR(1)": True, "CLR(1)": True}
    assert all((n.split("(")[0][-1] == "R") == u for n, u in up.items())
    assert "LALR(1)"[1] != "R" and "SLR(1)"[1] != "R"


@proves("trick-reverse-list")
def reverse_the_list():
    """The reversed list replaces the last variable each time; the leftmost derivation has another order."""
    g = Grammar("S -> A B", "A -> a", "B -> b c")
    t = the_tree(g, "abc")
    assert [h[1] for h in handles(t)] == ["A", "B", "S"]
    for last, want in [(True, ["S", "B", "A"]), (False, ["S", "A", "B"])]:
        used = [next(v for v in x if v in g.vars and (x.count(v) > y.count(v))) for x, y in zip(lines(t, last), lines(t, last)[1:])]
        assert used == want


@proves("trick-inside")
def forgotten_handle():
    """n + is no stack of the sum grammar; T * is one of the product grammar although T is a right side."""
    assert w("n +") not in viable(Grammar(*SUM), 7) and not path(Grammar(*SUM), w("n +"))
    g = Grammar(*EXP)
    assert w("T *") in viable(g, 7) and ("E", ("T",)) in g.rules


@proves("trick-shorten")
def beginnings():
    """Every beginning of a viable prefix is viable; E + is, E + E is not."""
    for rules in (SUM, EXP, NEST, LIST, ("S -> A b", "A -> a A | ε")):
        seen = viable(Grammar(*rules), 7)
        assert all(s[:k] in seen for s in seen for k in range(len(s)))
    seen = viable(Grammar(*SUM), 7)
    assert w("E + T") in seen and w("E +") in seen and w("E + E") not in seen


# ------------------------------------------------------------------------------ lesson 2
def behind(g, moved):
    return {g._rule(n)[1][d] for n, d in moved if d < len(g._rule(n)[1]) and g._rule(n)[1][d] in g.vars}


@proves("trick-count-rules")
def count_rules():
    """Moved items + rules of every variable behind a dot is the size of every goto; LR(1) sets are larger."""
    for g in [*KNOWN, *MANY]:
        for s in g.states()[1:]:
            moved = [i for i in s if i[1]]
            need, todo = set(), behind(g, moved)
            while todo:
                v = todo.pop()
                need.add(v)
                todo |= {r[0] for a, r in g.rules if a == v and r and r[0] in g.vars} - need
            assert len(s) == len(moved) + sum(a in need for a, _ in g.rules)
    g = Grammar("S -> C C", "C -> c C | d")
    assert (len(g.states()[0]), len(g.states("lr1")[0])) == (4, 6)
    g = Grammar(*FULL[:2], "F -> ( E ) | id")
    assert len(path(g, "(")) == 1 + 6


@proves("trick-start-again")
def start_again():
    """Moved + |I₀| - 1 whenever S alone stands behind the moved dots; wrong for a list variable."""
    hits = 0
    for g in [*KNOWN, *MANY]:
        i0 = g.states()[0]
        for s in g.states()[1:]:
            moved = [i for i in s if i[1]]
            if behind(g, moved) == {g.start}:
                hits += 1
                assert len(s) == len(moved) + len(i0) - 1
    assert hits > 100
    g = Grammar("S -> ( L ) | a", "L -> L , S | S")
    assert len(path(g, "(")) == 5 and 1 + len(g.states()[0]) - 1 == 3
    assert len(path(Grammar("S -> ( S ) | a"), "(")) == 3


@proves("trick-before-dot")
def symbol_before():
    """Two items with different symbols before their dots never meet; a front dot and equal symbols decide nothing."""
    for g in [*KNOWN, *MANY]:
        assert all(len({g._rule(n)[1][d - 1] for n, d in s if d}) <= 1 for s in g.states())
    g = Grammar("S -> a A b | d A c", "A -> x")
    assert not meet(g, "S -> a A . b", "S -> d A . c") and meet(Grammar(*SUM), "E -> E + . T", "T -> . n") and not meet(Grammar(*SUM), "E -> E + . T", "E -> T .")


@proves("trick-suffix")
def left_parts():
    """In one set the shorter left part ends the longer one; the test passes for c y x and x, which never meet."""
    for g in [*KNOWN, *MANY]:
        for s in g.states():
            left = [g._rule(n)[1][:d] for n, d in s]
            assert all(b[len(b) - len(a):] == a for a in left for b in left if len(a) <= len(b))
    g = Grammar("S -> c y x | A", "A -> x")
    assert not meet(g, "S -> c y x .", "A -> x .") and meet(g, "A -> x .") and meet(g, "S -> c y x .")


@proves("trick-lengths")
def lengths():
    """2 + all symbols of the right sides, whenever no two items of a set wait for the same symbol; one set less for E → E + n | n."""
    hits = 0
    for g in [*KNOWN, *MANY]:
        waits = [[g._rule(n)[1][d] for n, d in s if d < len(g._rule(n)[1])] for s in g.states()]
        if all(len(x) == len(set(x)) for x in waits):
            hits += 1
            assert len(g.states()) == 2 + sum(len(r) for _, r in g.rules)
    assert hits >= 5
    assert len(Grammar("E -> E + n | n").states()) == 5 and len(Grammar("S -> A A", "A -> x A | y").states()) == 7


# ------------------------------------------------------------------------------ lesson 3
@proves("trick-finished-first")
def finished_first():
    """No finished item, no conflict, in every set; and the pair T, T * n is no conflict in SLR(1)."""
    for g in [*KNOWN, *MANY]:
        bad = {s for s, *_ in g.conflicts("lr0")}
        assert all(any(n and d == len(g._rule(n)[1]) for n, d in s) for s in bad)
    g = Grammar(*EXP)
    assert {s for s, *_ in g.conflicts("lr0")} >= {path(g, "T")} and g.is_a("slr")
    assert kinds(printed("S -> a . b", "S -> a . c"), "abc") == set()


@proves("trick-named-token")
def one_column():
    """Quiet on c, a conflict on b; and one action on +."""
    s = printed("S -> a . b", "A -> a .")
    assert len(on(s, "c")) == 1 and len(on(s, "b")) == 2
    assert len(on(printed("E -> T .", "T -> T . * n"), "+")) == 1


@proves("trick-eps-beside")
def eps_beside_token():
    """Every set that waits for such a variable has a shift-reduce conflict; S → S a | ε has none."""
    hits = 0
    for g in MANY:
        for v in g.vars:
            if (v, ()) in g.rules and any(a == v and r and r[0] not in g.vars for a, r in g.rules):
                bad = {s for s, _, k, _ in g.conflicts("lr0") if k == "SR"}
                for s in g.states():
                    if v in behind(g, s):
                        hits += 1
                        assert s in bad
    assert hits > 100
    assert Grammar("S -> S a | ε").is_a("lr0") and bad_sets(Grammar("S -> A b", "A -> a A | ε")) == (2, 2)


@proves("trick-begins-another")
def one_begins_another():
    """A right side, not ε, that begins another one of the same variable: never LR(0). The opposite does not follow."""
    hits = 0
    for g in MANY:
        if any(a == b and p and p != q and q[:len(p)] == p for a, p in g.rules for b, q in g.rules):
            hits += 1
            assert not g.is_a("lr0"), g.rules
    assert hits > 50
    g = Grammar("S -> A c | B d", "A -> a", "B -> a")
    assert bad_sets(g, "RR")[0] == 1 and bad_sets(g)[0] == 0
    g = Grammar("B -> b B | b")
    assert path(g, "b") in {s for s, *_ in g.conflicts("lr0")}


@proves("trick-pop")
def cover_and_read():
    """Popping one state for each symbol gives the state of the shorter stack, in every run; with symbols between, 2k entries."""
    for g in (Grammar(*LIST), Grammar("S -> ( S ) | a"), Grammar("S -> a S | b"), Grammar("S -> A b", "A -> ε")):
        for x in strings(g, 6):
            for symbols, _, a in g.lr_parse(x, "lr0"):
                if isinstance(a, int):
                    v, r = g.rules[a - 1]
                    states = [path(g, symbols[:i]) for i in range(len(symbols) + 1)]
                    left = states[:len(states) - len(r)]
                    assert left[-1] == path(g, symbols[:len(symbols) - len(r)]) and g.goto(left[-1], v)
    g = Grammar("S -> a S | b")
    s = g.states()
    assert [s.index(path(g, p)) for p in ("", "a", "aa", "aab", "aaS")] == [0, 2, 2, 3, 4]
    both = "0 ( 2 S 4 ) 5".split()
    assert both[:-2 * 3] == ["0"] and both[:-3] != ["0"]


@proves("trick-full-rows")
def full_rows():
    """An empty cell beside a reduction never happens in LR(0); S → S a | a has one table for both methods."""
    for g in [*KNOWN, *MANY]:
        cells = {*g.terminals, "$"}
        for s in g.states():
            acts = g.actions(s, "lr0")
            assert not any(isinstance(x, int) for a in acts.values() for x in a) or set(acts) == cells
    g = Grammar("S -> S a | a")
    assert all(g.actions(s, "lr0") == g.actions(s, "slr") for s in g.states())
    g = Grammar(*LIST)
    assert any(g.actions(s, "lr0") != g.actions(s, "slr") for s in g.states())


# ------------------------------------------------------------------------------ lesson 4
@proves("trick-two-capitals")
def two_capitals():
    """The look at capitals is the definition; E → E * E | n passes and still has two relations for * before *."""
    g = Grammar("A -> B c D | c B D", "B -> b", "D -> d")
    assert [bad_rule(g, r) for r in g.rules[:2]] == [False, True]
    g = Grammar("E -> E * E | n")
    assert is_operator(g) and relations(g)[("*", "*")] == {"<", ">"}


@proves("trick-who-first")
def who_is_first():
    """For every pair of operators, precedence and associativity give the relation of the grammar; n before n has none."""
    for assoc in itertools.product("LR", repeat=2):
        low = "E -> E + T | T" if assoc[0] == "L" else "E -> T + E | T"
        top = "T -> T * F | F" if assoc[1] == "L" else "T -> F * T | F"
        r = relations(Grammar(low, top, "F -> n"))
        assert r[("+", "*")] == {"<"} and r[("*", "+")] == {">"} and ("n", "n") not in r
        assert r[("+", "+")] == {">" if assoc[0] == "L" else "<"} and r[("*", "*")] == {">" if assoc[1] == "L" else "<"}


@proves("trick-side")
def side_of_the_variable():
    """Before the operator: ⋗ with itself; after it: ⋖; on both sides: both."""
    assert relations(Grammar(*SUM))[("+", "+")] == {">"}
    assert relations(Grammar("T -> F ^ T | F", "F -> n"))[("^", "^")] == {"<"}
    assert relations(Grammar("A -> B = A | B", "B -> n"))[("=", "=")] == {"<"}
    assert relations(Grammar("E -> E + E | n"))[("+", "+")] == {"<", ">"}


# ----------------------------------------------------------------- the past questions' tricks
@proves("cse-2005-cs-59")
def pyq_2005():
    """The struck strings are no right sides; in E + n the handle is the whole."""
    g = Grammar("E -> E + n | E x n | n")
    sides = {r for _, r in g.rules}
    assert not {w("E + n x n"), w("E + E x n"), w("n + n")} & sides
    t = the_tree(g, "n + n")
    assert [h[0] for h in handles(t) if h[3] == w("E + n")] == [w("E + n")]


@proves("cse-2008-cs-11")
def pyq_2008():
    """A handle is found as a rule with a place, for the next reduction; a list of handles names right sides only."""
    h = handles(the_tree(Grammar("E -> E + n | E x n | n"), "n + n x n"))
    assert [" ".join(x[0]) for x in h] == ["n", "E + n", "E x n"] and all((x[1], x[0]) and x[2] == 0 for x in h)


@proves("cse-2020-cs-24")
def pyq_2020():
    """Each token counts one rule: the length of the string. With b inside the first rule: 4."""
    g = Grammar("S -> a S B | d", "B -> b")
    assert all(size(the_tree(g, " ".join(x))) == len(x) for x in strings(g, 9))
    assert size(the_tree(Grammar("S -> a S b | d"), "aaadbbb")) == 4


@proves("cse-2013-cs-9")
def pyq_2013():
    """n = 3 leaves only n - 1; n = 2 leaves two options."""
    g = Grammar("S -> S a | a a")
    assert size(the_tree(g, "aaa")) == 2
    opts = lambda n: [n / 2, n - 1, 2 * n - 1, 2 * n]
    assert opts(3) == [1.5, 2, 5, 6] and opts(2).count(1) == 2


@proves("cse-2019-cs-3", "cse-2024-1-cs-16")
def pyq_names():
    """LR runs give the rightmost derivation from its end, LL runs the leftmost one from its start."""
    g = Grammar("S -> a A B", "A -> b", "B -> c")
    t = the_tree(g, "abc")
    lr = [a for *_, a in g.lr_parse(w("abc")) if isinstance(a, int)]
    ll = [a for *_, a in g.ll_parse(w("abc")) if isinstance(a, int)]
    assert lr == [2, 3, 1] and ll == [1, 2, 3]
    assert [" ".join(x) for x in lines(t)] == ["S", "a A B", "a A c", "a b c"]


@proves("cse-2015-1-cs-13")
def pyq_2015():
    """The three stacks of S → a; and a b, a beginning of the input, is never on the stack."""
    assert [" ".join(s) for s in stacks(the_tree(Grammar("S -> a"), "a"))] == ["", "a", "S"]
    assert w("ab") not in viable(Grammar("S -> A b", "A -> a"), 5)


@proves("cse-2019-cs-43")
def pyq_2019():
    """5 LR(0) items, 9 LR(1) items."""
    g = Grammar("S -> < L > | id", "L -> L , S | S")
    assert len(path(g, "<")) == 5 and len(g.goto(g.states("lr1")[0], "<")) == 9


@proves("cse-2021-2-cs-51")
def pyq_2021():
    """8 after <, the same after << ; 4 + 7 after S."""
    g = Grammar("S -> S # c S | S S | S @ | < S > | a | b | c")
    assert path(g, "<") == path(g, "<<") and len(path(g, "<")) == 8
    s = path(g, "S")
    assert (len([i for i in s if i[1]]), len(s)) == (4, 11)


@proves("cse-2022-cs-19")
def pyq_2022():
    """5 after +, 7 after (."""
    g = Grammar("S -> S + R | R", "R -> R * P | P", "P -> ( S ) | id")
    assert len(path(g, "S+")) == 5 and len(path(g, "(")) == 7


@proves("cse-2024-2-cs-55")
def pyq_2024():
    """|I₀| = 8, so 2 + 8 - 1 = 9; after b only 4."""
    g = Grammar("S -> S S | A a | b A c | B c | b B a", "A -> d #", "B -> @")
    s, b = path(g, "S"), path(g, "b")
    assert len(path(g, "")) == 8 and len(s) == 9 and len([i for i in s if i[1]]) == 2 and len(b) == 4 and len([i for i in b if i[1]]) == 2


@proves("cse-2006-cs-7")
def pyq_2006():
    """The three do not meet; E → . F + E meets item 1."""
    g = Grammar("S -> S * E | E", "E -> F + E | F", "F -> id")
    assert not any(meet(g, *p) for p in itertools.combinations(("S -> S * . E", "E -> F . + E", "E -> F + . E"), 2))
    assert meet(g, "S -> S * . E", "E -> . F + E")


@proves("cse-2014-1-cs-34")
def pyq_2014():
    """One action on <, two on >."""
    s = printed("S -> L . > R", "Q -> R .")
    assert len(on(s, "<")) == 1 and len(on(s, ">")) == 2


@proves("cse-2026-2-cs-31")
def pyq_2026():
    """2 + 2 + 1 conflicts by the two tricks, none in SLR(1)."""
    g = Grammar("S -> A C B", "A -> a A | ε", "C -> c C | ε", "B -> b B | b")
    assert [sum(v in behind(g, s) for s in g.states()) for v in "AC"] == [2, 2] and bad_sets(g) == (5, 5) and g.is_a("slr")


@proves("cse-2004-cs-8")
def pyq_2004():
    """(i) and (iii) by the look; the ambiguous sum passes and has two relations for one pair."""
    g = Grammar("P -> Q R | Q s R | ε | Q t R r", "Q -> s", "R -> r")
    assert [bad_rule(g, r) for r in g.rules[:4]] == [True, False, True, False]
    assert relations(Grammar("E -> E + E | n"))[("+", "+")] == {"<", ">"}


finish("05-bottom-up-parsing")
