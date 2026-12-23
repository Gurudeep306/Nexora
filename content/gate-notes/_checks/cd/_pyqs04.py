"""Chapter 4: the tricks of the past questions: right on the question, wrong on the look-alike they name.
Imported by ch04_tricks.py, which proves the tricks shared with the lessons."""
from _lib04 import ambiguous, cell, common_start, filled, forms, inline, left_recursive, rules_used, seen_after
from _tricks import proves
from cdlib import END, Grammar

SMALL = "E → a A | ( E ), A → + E | * E | ε"
ASBB = "S → a A b B | b A a B | ε, A → S, B → S"


@proves("cse-2001-b-64-a", "cse-2001-b-64-b")
def small_expressions():
    """Equal FOLLOW sets and 4 + 2 cells; with E → a A b the sets differ; E → A a alone fills three columns."""
    g = inline(SMALL)
    assert g.follow("E") == g.follow("A") == {")", END} and filled(g) == 6 and g.is_a("ll1")
    g = inline("E → a A b | ( E ), A → + E | * E | ε")
    assert "b" in g.follow("A") and g.follow("A") != inline("E → a A b | ( E ), A → + a | * a | ε").follow("E")
    g = inline("E → a A b | ( E ), A → + a | * a | ε")
    assert g.follow("A") == {"b"} and g.follow("E") == {")", END}
    g = inline("E → A a | ( E ), A → + E | * E | ε")
    assert {t for (v, t), ns in g.ll1_table().items() if v == "E" and 1 in ns} == {"+", "*", "a"}


@proves("cse-2012-cs-52", "cse-2012-cs-53")
def linked_2012():
    """The sets and the cells of the linked questions."""
    g = inline(ASBB)
    assert g.first("A") == g.first("B") == g.first("S") == {"a", "b", "ε"}
    assert END in g.follow("B") and END not in g.follow("A")
    assert len(cell(g, "S", "a")) == len(cell(g, "S", "b")) == 2 and cell(g, "S", END) == ["S → ε"] and cell(g, "B", END) == ["B → S"]


@proves("cse-2017-1-cs-17", "cse-2019-cs-19")
def followers():
    """Short strings with the variable marked show its FOLLOW set; the look-alikes lose y, or give 10."""
    g = inline("P → x Q R S, Q → y z | z, R → w | ε, S → y")
    assert seen_after(g, "Q") == {"w", "y"} == g.follow("Q")
    assert inline("P → x Q R S, Q → y z | z, R → w, S → y").follow("Q") == {"w"}
    index = {"a": 3, "b": 2, "d": 1, END: 0}
    say = lambda g: "".join(sorted((str(index[t]) for t in g.follow("B")), reverse=True))
    assert say(inline("S → A a, A → B D, B → b | ε, D → d | ε")) == "31"
    assert say(inline("S → A, A → B D, B → b | ε, D → d | ε")) == "10"


@proves("cse-1992-a-2-xiii")
def left_and_right():
    """One grammar separates LFOLLOW; with one variable per form all three agree."""
    g = inline("S → A B, A → c, B → b")
    assert seen_after(g, "A", "left") == set() and seen_after(g, "A", "right") == {"b"} == g.follow("A")
    g = inline("S → a S b | c")
    assert seen_after(g, "S", "left") == seen_after(g, "S", "right") == g.follow("S")


@proves("cse-2024-1-cs-28")
def three_holes():
    """FIRST sets leave only A; R f and R f R start alike and differ in FOLLOW(R)."""
    make = lambda one, two, three: inline(f"S → d a T | {one}, T → a S | b T | {two}, R → {three} | ε")
    a, b, c, d = make("R f", "ε", "c T R"), make("f R", "ε", "c T R"), make("f R", "c T", "c R"), make("R f", "c T", "c R")
    assert "ε" not in c.first("T") | d.first("T") and "c" not in b.first("S") and a.first("S") == {"c", "d", "f"}
    x = make("R f R", "ε", "c T R")
    assert x.first("S") == a.first("S") and x.follow("R") != a.follow("R") == {"f"}


TAIL = Grammar("Goal → Expr", "Expr → _ Expr | ( Expr ) | Var ExprTail", "ExprTail → _ Expr | ε", "Var → id VarTail", "VarTail → ( Expr ) | ε")


@proves("cse-1995-b-56", "cse-1998-b-74-b")
def two_tables():
    """Only the ε-rules need FOLLOW; the look-alikes need more."""
    assert {t for (a, t) in TAIL.ll1_table() if cell(TAIL, a, t) == ["VarTail → ε"]} == {"_", ")", END} == TAIL.follow("Var")
    assert {t for (a, t) in TAIL.ll1_table() if cell(TAIL, a, t) == ["ExprTail → ε"]} == {")", END}
    assert TAIL.nullable == {"ExprTail", "VarTail"} and TAIL.is_a("ll1")
    assert cell(inline("S → X c, X → Y Z, Y → y | ε, Z → z | ε"), "X", "c") == ["X → Y Z"]
    g = Grammar("P → begin d semi X end", "X → d semi X | s Y", "Y → semi s Y | ε")
    assert all(not r or r[0] not in g.vars for _, r in g.rules) and filled(g) == 5 and g.follow("Y") == {"end"}
    assert filled(inline("S → A x, A → a | b")) == 4


@proves("cse-2003-cs-56", "cse-2006-cs-58")
def rows():
    """The dangling else has a cell with two rules; closed by a token it has not. Rows of the 2006 table."""
    g = inline("S → i E t S Z | a, Z → e S | ε, E → b")
    assert len(cell(g, "Z", "e")) == 2 and cell(g, "Z", END) == ["Z → ε"] and len(g.trees("ibtibtaea")) == 2
    g = inline("S → i E t S Z f | a, Z → e S | ε, E → b")
    assert cell(g, "Z", "e") == ["Z → e S"] and g.is_a("ll1")
    g = inline("S → F R, R → * S | ε, F → id")
    assert cell(g, "S", "id") == ["S → F R"] and cell(g, "R", END) == ["R → ε"]


@proves("cse-2021-1-cs-31", "cse-2024-2-cs-30")
def numbered_cells():
    """The deciding cells, and the followers one misses by looking at one place or one neighbour."""
    g = inline("S → d a T | R f, T → a S | b a T | ε, R → c a T R | ε")
    assert cell(g, "S", "c") == cell(g, "S", "f") == ["S → R f"] and cell(g, "T", "c") == cell(g, "T", END) == cell(g, "T", "f") == ["T → ε"]
    assert "f" not in g.first("R") and "R" in g.nullable
    g = inline("S → A a A b | B b B a, A → c S | ε, B → d S | ε")
    assert cell(g, "S", "c") == ["S → A a A b"] and cell(g, "S", "d") == ["S → B b B a"] and cell(g, "A", "b") == ["A → ε"] and cell(g, "B", "a") == ["B → ε"]


@proves("cse-2005-cs-14", "cse-2015-3-cs-31", "cse-2025-2-cs-41")
def why_not():
    """Left recursive and ambiguous (2005); ambiguous (2015) and its LR(1) look-alike; both grammars of 2025, and a common start without ambiguity."""
    g = inline("A → A A | ( A ) | ε")
    assert left_recursive(g) == {"A"} and not g.is_a("ll1") and not g.is_a("lr1")
    two = ("(", ")", "(", ")", "(", ")")
    assert len(inline("A → A A | ( A ) | ( )").trees(two)) == 2
    g = inline("S → F | H, F → p | c, H → d | c")
    assert ambiguous(g) == ("c",) and not g.is_a("ll1") and not g.is_a("lr1")
    g = inline("S → F x | H y, F → p | c, H → d | c")
    assert not g.is_a("ll1") and g.is_a("lr1")
    one = inline("S → i E t S | i E t S e S | a, E → b")
    two = inline("S → i E t S | M, M → i E t M e S | c, E → b")
    for g, w in ((one, "ibtibtaea"), (two, "ibtibtceibtcec")):
        assert ("S", "i") in g.ll1_conflicts() and not left_recursive(g), w
    assert len(one.trees("ibtibtaea")) == 2
    assert len(two.trees("ibtibtceibtcec")) == 2
    g = inline("S → a b | a c")
    assert common_start(g) and ambiguous(g) is None and not g.is_a("ll1")


@proves("cse-1995-b-57-b")
def cycles():
    """A cycle is seen as a second derivation of the same string; a useless cycle leaves the start symbol unambiguous."""
    g = inline("S → A | b, A → S")
    assert {("S",), ("A",)} <= forms(g)
    plain = inline("S → a, A → A")
    assert len(plain.trees("a")) == 1 and not any("A" in f for f in forms(plain))


@proves("cse-2001-a-18")
def derivations():
    """Two different derivations, one tree; with one variable per form they are the same."""
    g = inline("S → A B, A → a, B → b")
    assert len(g.trees("ab")) == 1
    assert rules_used(g, "ab", "top") == [1, 2, 3] != rules_used(g, "ab", "bottom")[::-1] == [1, 3, 2]
    g = inline("S → a S | b")
    assert rules_used(g, "aab", "top") == rules_used(g, "aab", "bottom")[::-1]


@proves("cse-1991-a-3-x")
def statements_1991():
    """Only the first statement is about grammars: E → E + T is left recursive and its function never reads a token."""
    from _examples04 import fails_forever
    g = inline("E → E + T | T, T → id")
    assert left_recursive(g) == {"E"} and fails_forever(g, "id + id")
