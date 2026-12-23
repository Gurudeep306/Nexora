"""Chapter 4: every trick is proved where it works, and is wrong where the lesson says that it fails."""
import _examples04  # noqa: F401  (proves the folded examples)
from _examples04 import fails_forever
from _lib04 import ambiguous, cell, common_start, depth, descend, filled, forms, inline, inner, left_recursive, rules_used, some_grammars, words_upto
from _tricks import finish, proves
from cdlib import END, Grammar

MANY = list(some_grammars(1000))
LL1 = [g for g in MANY if g.is_a("ll1")]
assert len(LL1) >= 25, len(LL1)


def ends(g, a, b):
    """b ends a rule of a (what stands after it, if anything, can vanish)."""
    return any(x == a and any(s == b and all(y in g.nullable for y in r[i + 1:]) for i, s in enumerate(r)) for x, r in g.rules)


# ── Lesson 1 ────────────────────────────────────────────────────────────────

def rounds(g):
    """Rounds from the last variable to the first until FIRST does not change; the last round only confirms."""
    sets, n = {v: set() for v in g.vars}, 0
    while True:
        before = {v: set(s) for v, s in sets.items()}
        for v in reversed(g.vars):
            for a, right in g.rules:
                if a != v:
                    continue
                for s in right:
                    sets[v] |= (sets[s] - {"ε"}) if s in sets else {s}
                    if s not in sets or "ε" not in sets[s]:
                        break
                else:
                    sets[v].add("ε")
        if sets == before:
            assert all(sets[v] == g.first((v,)) for v in g.vars)
            return n
        n += 1


@proves("trick-bottom-first")
def one_round_from_the_end():
    """From the last line up, one round is enough for the expression grammar; two variables that start with each other need more."""
    assert rounds(inline("E → T X, X → + T X | ε, T → F Y, Y → * F Y | ε, F → ( E ) | id")) == 1
    assert rounds(inline("S → A a | b, A → S c | d")) == 2
    g = inline("E → T X, X → + T X | ε, T → F Y, Y → * F Y | ε, F → ( E ) | id")
    assert g.first("F") == g.first("T") == g.first("E") == {"(", "id"}


@proves("trick-token-no-eps")
def tokens_kill_epsilon():
    """Without the rules that hold a token the same variables vanish; for the other symbols of FIRST these rules count."""
    for g in MANY:
        left = [(a, r) for a, r in g.rules if all(s in g.vars for s in r)]
        gone = set()
        for _ in g.vars:
            gone |= {a for a, r in left if all(s in gone for s in r)}
        assert gone == g.nullable
    assert "b" in inline("S → A b, A → ε").first("S")
    assert "S" not in inline("S → a S b | A B c, A → a | ε, B → b | ε").nullable


@proves("trick-own-rules")
def only_the_places():
    """With a neighbour that cannot vanish at every place, FOLLOW is what these neighbours start with."""
    tested = 0
    for g in MANY:
        for v in g.vars[1:]:
            rests = [r[i + 1:] for _, r in g.rules for i, s in enumerate(r) if s == v]
            if all("ε" not in g.first(rest) for rest in rests):
                tested += 1
                assert g.follow(v) == set().union(*(g.first(rest) for rest in rests))
    assert tested > 50
    assert inline("S → x A b, A → c d | ε").follow("A") == {"b"}
    assert inline("S → x A B b, A → c, B → d | ε").follow("A") == {"d", "b"}, "the rest can vanish"


@proves("trick-same-follow")
def equal_follow():
    """Each ends a rule of the other: equal sets, in every tested grammar. One way only: they can differ."""
    pairs = [(g, a, b) for g in MANY for a in g.vars for b in g.vars if a < b and ends(g, a, b) and ends(g, b, a)]
    assert len(pairs) > 50 and all(g.follow(a) == g.follow(b) for g, a, b in pairs)
    g = inline("S → A x | B, A → B, B → b")
    assert g.follow("A") == {"x"} and g.follow("B") == {"x", END}
    g = inline("E → a A, A → + E | ε")
    assert g.follow("E") == g.follow("A") == {END}


@proves("trick-homes", "cse-2025-1-cs-36")
def homes():
    """ε is in no FOLLOW set and $ in no FIRST set; in the table an ε-rule does stand under $."""
    for g in MANY:
        assert all("ε" not in g.follow(v) and END not in g.first((v,)) for v in g.vars)
        assert END in g.follow(g.start)
    g = inline("S → a S | ε")
    assert "ε" in g.first("S") and "ε" not in g.follow("S") and cell(g, "S", END) == ["S → ε"]


@proves("trick-stand-alone")
def second_place():
    """One more place for B separates the two FOLLOW sets."""
    g = inline("S → A | B c, A → a B, B → b")
    assert g.follow("A") == {END} and g.follow("B") == {END, "c"}
    g = inline("S → A, A → a B, B → b")
    assert g.follow("A") == g.follow("B")


@proves("trick-eps-hole")
def the_hole_vanishes():
    """R → c R | (hole) with ε in FIRST(R): the hole vanishes. With a visible vanishing rule it need not."""
    for hole in ("ε", "a", "c", "B", "a B", "B B"):
        g = inline(f"S → R B, R → c R | {hole}, B → b | ε")
        assert ("ε" in g.first("R")) == ("ε" in g.first(hole))
    assert "ε" in inline("S → R, R → B | c, B → b | ε").first("R")


@proves("trick-missing-symbol")
def the_unexplained_symbol():
    """The hole brings what is missing and nothing else; two options that start alike pass the FIRST test together."""
    fit = [h for h in ("b", "b A", "c", "a", "A") if inline(f"S → a S | {h}, A → a | ε").first("S") == {"a", "b"}]
    assert fit == ["b", "b A"]
    one, two = inline("S → a S | b A, A → a | ε"), inline("S → a S | b, A → a | ε")
    assert one.first("S") == two.first("S") and one.follow("A") != two.follow("A")


# ── Lesson 2 ────────────────────────────────────────────────────────────────

def count(g):
    return sum(len((f := g.first(r)) - {"ε"} | (g.follow(a) if "ε" in f else set())) for a, r in g.rules)


@proves("trick-count-cells")
def sum_of_sets():
    """The sum is the number of filled cells exactly for LL(1) grammars, and larger otherwise."""
    for g in MANY:
        assert (count(g) == filled(g)) == g.is_a("ll1") and count(g) >= filled(g)
    assert filled(inline("S → a S b | ε")) == 3


@proves("trick-check-row")
def a_row():
    """The filled columns of a row are FIRST without ε, with FOLLOW if the variable vanishes: true for every grammar."""
    for g in MANY:
        for v in g.vars:
            want = g.first((v,)) - {"ε"} | (g.follow(v) if v in g.nullable else set())
            assert {t for a, t in g.ll1_table() if a == v} == want
    g = inline("E → T X, X → + T X | ε, T → id | ( E )")
    assert g.first("X") == {"+", "ε"} and g.follow("X") == {END, ")"}
    assert len(cell(inline("S → a | a b"), "S", "a")) == 2, "one filled cell, two rules"


@proves("trick-given-cells")
def printed_cells():
    """A vanishing variable of an LL(1) grammar: its row shows FOLLOW exactly under the rule that vanishes and holds only ε."""
    tested = 0
    for g in LL1:
        for v in g.vars:
            if (v, ()) in g.rules:
                n = g.rules.index((v, ())) + 1
                tested += 1
                assert {t for (a, t), ns in g.ll1_table().items() if a == v and n in ns} == g.follow(v)
    assert tested > 10
    g = inline("S → d a T | R f, T → a S | b a T | ε, R → c a T R | ε")
    assert cell(g, "R", "f") == ["R → ε"] and not cell(g, "R", END) and g.follow("R") == {"f"}
    assert cell(inline("S → A b, A → a"), "A", "a") and "a" not in inline("S → A b, A → a").follow("A")


@proves("trick-climb")
def climb():
    """With nothing that vanishes, the column of t is found by climbing first symbols; a vanishing front breaks it."""
    def climbed(g, t):
        got, heads = set(), {t}
        for _ in range(len(g.rules) + 1):
            for n, (a, r) in enumerate(g.rules, 1):
                if r and r[0] in heads:
                    got.add(n)
                    heads.add(a)
        return got
    tested = 0
    for g in MANY:
        if not g.nullable:
            for t in g.terminals:
                tested += 1
                assert climbed(g, t) == {n for (_, x), ns in g.ll1_table().items() if x == t for n in ns}
    assert tested > 20
    g = inline("S → A c, A → ε")
    assert cell(g, "S", "c") == ["S → A c"] and climbed(g, "c") == set()
    g = inline("S → A x | B y, A → p, B → q")
    assert climbed(g, "q") == {2, 4}


@proves("trick-count-moves")
def moves():
    """Moves = tokens + inner nodes on every accepted string; an error stops earlier."""
    for text in ("S → a S b | ε", "S → a S b S | ε", "E → T X, X → + T X | ε, T → id | ( E )"):
        g = inline(text)
        for w in g.words(6):
            assert len(g.ll_parse(w)) - 1 == len(w) + inner(g.trees(w)[0]), (text, w)
    g = inline("S → a S b | ε")
    assert len(g.ll_parse("aabb")) - 1 == 7
    assert len(g.ll_parse("abb")) - 1 < 7 and g.ll_parse("abb")[-1][2] == "error"


@proves("trick-stack-form")
def matched_and_stack():
    """At every moment, matched tokens + stack from the top is a leftmost form."""
    for text in ("S → a S b | ε", "E → T X, X → + T X | ε, T → id | ( E )"):
        g = inline(text)
        good = forms(g, "left", 12)
        for w in g.words(5):
            for stack, rest, _ in g.ll_parse(w):
                done = w[:len(w) + 1 - len(rest)]
                assert not rest or (*done, *stack[:-1]) in good
    g = inline("S → a S b | c")
    assert ("S", "b", "b", END) in [s for s, *_ in g.ll_parse("aacbb")]


# ── Lesson 3 ────────────────────────────────────────────────────────────────

def own_tokens(g):
    return all(r and r[0] not in g.vars for _, r in g.rules) and not common_start(g)


@proves("trick-own-token", "cse-2003-cs-57", "cse-2010-cs-38")
def different_tokens():
    """Different tokens in front and no ε: LL(1), always. With ε it can fail; the two past questions and their look-alikes."""
    simple = [g for g in some_grammars(4000, 9, "SA", "abc", 3) if own_tokens(g)]
    assert len(simple) > 40 and all(g.is_a("ll1") for g in simple)
    assert not inline("S → a S a | ε").is_a("ll1") and inline("S → a S | b A c | c, A → a").is_a("ll1")
    g = inline("S → C C, C → c C | d")
    assert g.is_a("ll1") and not inline("S → C C, C → c C | ε").is_a("ll1")
    g = inline("S → a S a | b S | c")
    assert g.is_a("ll1") and g.is_a("lr1") and ("S", "a") in inline("S → a S a | b S | ε").ll1_conflicts()


@proves("trick-one-eps")
def two_vanish():
    """Two choices of one variable that vanish: not LL(1), in every tested grammar."""
    hit = [g for g in MANY if any(sum(a == v and all(s in g.nullable for s in r) for a, r in g.rules) > 1 for v in g.vars)]
    assert len(hit) > 20 and not any(g.is_a("ll1") for g in hit)
    assert inline("S → A B, A → a | ε, B → b | ε").is_a("ll1")
    assert ambiguous(inline("S → A | B, A → a | ε, B → b | ε")) == ()


@proves("trick-reason-order", "cse-2007-cs-52")
def the_order_of_reasons():
    """The dangling else: neither left recursive nor a common start, but ambiguous. The look-alike passes all three and is not LL(1)."""
    g = inline("S → i S R | a, R → e S | ε")
    assert not left_recursive(g) and not common_start(g) and ambiguous(g, 5) == ("i", "i", "a", "e", "a") and not g.is_a("ll1")
    g = Grammar("S → i C t S Z | a", "Z → e S | ε", "C → b")
    assert not left_recursive(g) and not common_start(g) and len(g.trees("ibtibtaea")) == 2 and not g.is_a("ll1")
    for text in ("S → A a b, A → a | ε", "S → A a, A → a b | ε"):
        g = inline(text)
        assert not left_recursive(g) and not common_start(g) and ambiguous(g) is None and not g.is_a("ll1")


@proves("trick-right-innocent")
def right_recursion():
    """Right recursive and LL(1); recursive on both sides and not LL(1). Left recursion is never LL(1)."""
    assert inline("S → a S | b").is_a("ll1") and not inline("S → S S | a").is_a("ll1")
    assert not any(left_recursive(g) for g in LL1) and not any(common_start(g) for g in LL1)


@proves("trick-needed-enough", "cse-2003-cs-16", "cse-2026-1-cs-18")
def needed_or_enough():
    """Needed: no LL(1) grammar has either fault. Not enough: a clean grammar that is not LL(1). SLR(1) without LL(1)."""
    assert not any(left_recursive(g) or common_start(g) for g in LL1)
    g = inline("S → A a, A → a b | ε")
    assert not left_recursive(g) and not common_start(g) and not g.is_a("ll1")
    g = inline("S → S a | b")
    assert not common_start(g) and g.is_a("slr") and not g.is_a("ll1")
    # An ambiguous grammar stays ambiguous after both repairs (the dangling else).
    g = inline("S → i S R | a, R → e S | ε")
    assert not left_recursive(g) and not common_start(g) and ambiguous(g, 5)


@proves("trick-grammar-language", "cse-2007-cs-53")
def regular():
    """A DFA written as a grammar, one rule per arrow, is LL(1) and LR(1) and makes the language: all DFAs with two states over {a, b}."""
    import itertools
    for to in itertools.product((0, 1), repeat=4):
        for ends_ in ((0,), (1,), (0, 1)):
            n = "SR"
            g = Grammar(*(f"{n[q]} → a {n[to[2 * q]]} | b {n[to[2 * q + 1]]}" + (" | ε" if q in ends_ else "") for q in (0, 1)))
            assert not g.ll1_conflicts() and g.is_a("lr1")
            for w in words_upto("ab", 4):
                q = 0
                for c in w:
                    q = to[2 * q + "ab".index(c)]
                assert g.makes(w) == (q in ends_)
    one, two = inline("S → a S | a"), inline("S → a R, R → a R | ε")
    assert not one.is_a("ll1") and two.is_a("ll1") and one.words(6) == two.words(6)


# ── Lesson 4 ────────────────────────────────────────────────────────────────

@proves("trick-calls-nodes")
def calls_and_nodes():
    """Calls = inner nodes and the most calls open = the longest way down, on every accepted string of LL(1) grammars."""
    for text in ("S → a S | b", "S → a S b | A, A → c A | d", "E → T X, X → + T X | ε, T → id | ( E )", "S → a S b S | ε"):
        g = inline(text)
        for w in g.words(6):
            tree = g.trees(w)[0]
            assert descend(g, w) == (True, inner(tree), depth(tree)), (text, w)
    assert descend(inline("S → a S | b"), "aab") == (True, 3, 3)


@proves("trick-first-call")
def first_calls():
    """A circle of first calls (over calls that can return at once) is left recursion, and only it runs for ever."""
    def ever(g):
        return any(fails_forever(g, w) for w in words_upto(g.terminals, 4))
    assert not any(ever(g) for g in MANY[:150] if not left_recursive(g))
    for text in ("A → B a, B → A b | c", "S → A S b | c, A → d | ε", "S → S a | b"):
        assert left_recursive(inline(text)) and ever(inline(text)), text
    assert not ever(inline("S → a S | b"))


@proves("trick-second-letter", "cse-2007-cs-18")
def names():
    """The name rule gives the right side for every name with two letters, and nothing for the others."""
    side = {"LL(1)": "top", "LR(0)": "bottom", "SLR(1)": "bottom", "LALR(1)": "bottom", "CLR(1)": "bottom", "LR(k)": "bottom", "LALR(k)": "bottom"}
    for name, s in side.items():
        assert {"LL": "top", "LR": "bottom"}[name.split("(")[0][-2:]] == s
    assert not any(x in y for x in ("LL", "LR") for y in ("operator precedence", "recursive descent", "shift-reduce"))


@proves("trick-start-last", "cse-2000-a-1-19")
def the_start_rule():
    """Top-down begins with a rule of the start symbol, bottom-up ends with one; the LL run is the leftmost and the LR run the reversed rightmost derivation."""
    g = inline("S → A B, A → a, B → b")
    assert rules_used(g, "ab", "bottom") == [2, 3, 1] and rules_used(g, "ab", "top") == [1, 2, 3]
    for text in ("S → A B, A → a A | b, B → c", "S → a S B | c, B → b", "S → a S b | ε"):
        g = inline(text)
        for w in g.words(6):
            top, bottom = rules_used(g, w, "top"), rules_used(g, w, "bottom")
            assert g.rules[top[0] - 1][0] == g.start == g.rules[bottom[-1] - 1][0]
            assert [a for *_, a in g.ll_parse(w) if isinstance(a, int)] == top
            assert [a for *_, a in g.lr_parse(w) if isinstance(a, int)] == bottom
    g = inline("S → a S | b")
    assert {g.rules[n - 1][0] for n in rules_used(g, "aab", "bottom")} == {"S"}, "every rule is a rule of the start symbol"


import _pyqs04  # noqa: E402, F401  (the tricks of the other past questions)

finish("04-top-down-parsing")
