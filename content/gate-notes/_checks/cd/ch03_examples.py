"""Chapter 3: the examples that open on demand. Each answer is worked out again from the words of its question."""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _lib03 import G, L, T, arrows, common_start, expr, figure, left_recursive, means, meaning, one_tree, redundant, same, size, tables, trees, value, witness, written
from _tricks import proves

ELSE = G("S → if S | if S else S | x")
MINUS_L, MINUS_R = "((id - id) - id)", "(id - (id - id))"
said = lambda g, w: {written(m) for m in means(g, w)}


# ── Lesson 1 ────────────────────────────────────────────────────────────────
@proves("ex-count-cuts")
def _():
    """ε, a and b have one tree, ab has two."""
    g = figure("ex-count-cuts")
    assert [T(g, w) for w in ("", "a", "b", "a b")] == [1, 1, 1, 2] and witness(g) == {"a b"}


@proves("ex-first-token")
def _():
    """Own first token for every rule: one tree each."""
    g = figure("ex-first-token")
    assert one_tree(g, 9) and g.is_a("ll1") and len(L(g, 9)) > 3


@proves("ex-second-home")
def _():
    """Two trees, one for each rule at the top."""
    g = figure("ex-second-home")
    t = trees(g, "a a c b c")
    assert len(t) == 2 and {len(x) - 1 for x in t} == {2, 4}


@proves("ex-index")
def _():
    """The index belongs to the sum or to the last name."""
    assert said(figure("ex-index"), "id + id [ id ]") == {"((id + id) [ id ])", "(id + (id [ id ]))"}


@proves("ex-arguments")
def _():
    """Five trees, the same names in the same order; the repair keeps the lists."""
    g = figure("ex-arguments")
    assert T(g, "id , id , id , id") == 5 and not g.is_a("ll1") and not g.is_a("lr1")
    r = G("L → L , id | id")
    assert same(g, r, 9) and one_tree(r, 9)


@proves("ex-across-rules")
def _():
    """0011 is the shortest string with two trees."""
    g = figure("ex-across-rules")
    assert witness(g) == {"0 0 1 1"} and T(g, "0 0 1 1") == 2


@proves("ex-useless-sign")
def _():
    """Without an ending A makes nothing; with A → d there are two trees for dcdcd."""
    g, h = figure("ex-useless-sign"), figure("ex-useless-sign", 1)
    assert one_tree(g, 9) and L(G("A → A c A"), 9) == set()
    assert T(h, "d c d c d") == 2 and "d c d c d" in witness(h)


@proves("ex-spread-sign")
def _():
    """id * id * id has two trees; T → T * id | id cures it."""
    g = figure("ex-spread-sign")
    assert T(g, "id * id * id") == 2 and min(map(size, witness(g))) == 5
    assert one_tree(G("E → T + E | T", "T → T * id | id"), 9)


@proves("ex-no-sign")
def _():
    """No recursion at all, and abc twice."""
    g = figure("ex-no-sign")
    assert L(g) == {"a b c", "a c", "a b b c"} and witness(g) == {"a b c"}


@proves("ex-else-if")
def _():
    """One tree."""
    assert T(ELSE, "if x else if x else x") == 1


@proves("ex-three-ifs")
def _():
    """Three homes for the else, and Q runs only as the else of b."""
    assert T(ELSE, "if if if x else x") == 3
    a, b, c, ran = True, False, True, []
    P, Q, no = "P", "Q", None
    readings = {"a": (lambda: ((P if c else no) if b else no) if a else Q), "b": (lambda: ((P if c else no) if b else Q) if a else no), "c": (lambda: ((P if c else Q) if b else no) if a else no)}
    assert [k for k, run in readings.items() if run() == Q] == ["b"]
    assert not readings["c"]()


@proves("ex-while-between")
def _():
    """Two trees; the repair with a matched and an open while has one and the same strings."""
    g = figure("ex-while-between")
    assert T(g, "if while if x else x") == 2
    r = G("S → M | U", "M → while M | if M else M | x", "U → while U | if S | if M else U")
    assert same(g, r, 8) and one_tree(r, 8)
    half = G("S → M | U", "M → while S | if M else M | x", "U → if S | if M else U")
    assert not one_tree(half, 7)


@proves("ex-end-if")
def _():
    """One tree for each string, but if x is lost."""
    g = figure("ex-end-if")
    assert one_tree(g, 9) and "if x" in L(ELSE) and "if x" not in L(g) and "if x fi" in L(g)


@proves("ex-lost-empty")
def _():
    """The student's grammar loses exactly ε."""
    from _figs03 import FIGS
    d = FIGS["ex-lost-empty"]["data"]
    g, bad, good = G(*d["from"]["rules"]), G(*d["to"][0]["rules"]), G(*d["to"][1]["rules"])
    assert L(g) - L(bad) == {""} and not L(bad) - L(g) and same(g, good) and one_tree(good)


@proves("ex-nested-pairs")
def _():
    """S → a S b S | ε makes the same strings with one tree each."""
    from _figs03 import FIGS
    d = FIGS["ex-nested-pairs"]["data"]
    g, r = G(*d["from"]["rules"]), G(*d["to"][0]["rules"])
    assert same(g, r, 8) and one_tree(r, 10) and T(G("S → S S | a S b | a b"), "a b a b a b") == 2


@proves("ex-two-repairs")
def _():
    """The same strings, the values 3 and 5."""
    a, b = figure("ex-two-repairs"), figure("ex-two-repairs", 1)
    loose = G("E → E - E | N", "N → 7 | 3 | 1")
    assert same(a, b, 5) and same(a, loose, 5) and one_tree(a, 5) and one_tree(b, 5)
    assert [value(next(iter(means(g, "7 - 3 - 1")))) for g in (a, b)] == [3, 5]


# ── Lesson 2 ────────────────────────────────────────────────────────────────
@proves("ex-writer")
def _():
    """! before @ from the right before # from the left."""
    g = figure("ex-writer")
    assert said(g, "id # id # id") == {"((id # id) # id)"} and said(g, "id @ id @ id") == {"(id @ (id @ id))"}
    assert said(g, "id # id @ id !") == {"(id # (id @ (id !)))"} and one_tree(g, 6)


@proves("ex-power")
def _():
    """2 ^ 3 ^ 2 = 512, from the left 64."""
    m = next(iter(means(figure("ex-power"), "id ^ id ^ id")))
    assert written(m) == "(id ^ (id ^ id))"
    assert value(expr("2 ^ 3 ^ 2", "^ right")) == 512 and value(expr("2 ^ 3 ^ 2", "^ left")) == 64


@proves("ex-shared-level")
def _():
    """8 - 3 + 2 = 7, and 3 if + were done first."""
    g = figure("ex-shared-level")
    assert said(g, "id - id + id") == {"((id - id) + id)"} and said(g, "id + id - id") == {"((id + id) - id)"}
    assert value(expr("8 - 3 + 2", "+ - left")) == 7 and value(expr("8 - 3 + 2", "+ left", "- left")) == 3


@proves("ex-sign")
def _():
    """The power is done before the sign; a sign may stand in the exponent."""
    g = figure("ex-sign")
    assert said(g, "- id ^ id") == {"(- (id ^ id))"} and said(g, "id ^ - id") == {"(id ^ (- id))"} and one_tree(g)
    assert -2 ** 2 == -4 and 2 ** -1 == 0.5


@proves("ex-two-sides")
def _():
    """Either operator can be at the top."""
    g = figure("ex-two-sides")
    assert said(g, "id - id + id") == {"((id - id) + id)", "(id - (id + id))"}


@proves("ex-draw-tree")
def _():
    """(a ^ (b ^ c)) + d"""
    (t,), (w,) = tables("ex-draw-tree")
    assert written(expr(w, *t)) == "((a ^ (b ^ c)) + d)"


@proves("ex-root")
def _():
    """Root the second minus, its left child the first."""
    (t,), (w,) = tables("ex-root")
    e = expr(w, *t)
    assert written(e) == "((a - (b * c)) - d)" and e[1] == e[0][1] == "-"


@proves("ex-bracket-tree")
def _():
    """+ hangs under * because of the bracket, with * stronger."""
    (t,), (w, other) = tables("ex-bracket-tree")
    assert t[0].startswith("*") and written(expr(w, *t)) == "((a + b) * c)" and written(expr(other, *t)) == "(a + (b * c))"


@proves("ex-silent-tree")
def _():
    """All tables that give this tree have @ stronger and # from the right; the side of @ is open."""
    w = "a # b @ c # d"
    goal = "(a # ((b @ c) # d))"
    fits = []
    for x in ("left", "right"):
        for y in ("left", "right"):
            fits += [(first, x, y) for first, levels in {"@": (f"@ {x}", f"# {y}"), "#": (f"# {y}", f"@ {x}")}.items() if written(expr(w, *levels)) == goal]
        assert written(expr(w, f"@ # {x}")) != goal
    assert fits == [("@", "left", "right"), ("@", "right", "right")]


@proves("ex-two-levels")
def _():
    """16, by school order 8."""
    (t,), (w,) = tables("ex-two-levels")
    assert value(expr(w, *t)) == 16 and value(expr(w, "* left", "+ left")) == 8


@proves("ex-swap")
def _():
    """8, the same as the school value."""
    (t,), (w,) = tables("ex-swap")
    assert value(expr(w, *t)) == 8 == 6 - 2 + 5 - 1


@proves("ex-divide-right")
def _():
    """7 from the right, 1 from the left."""
    t, (w,) = tables("ex-divide-right")
    assert [value(expr(w, *x)) for x in t] == [7, 1]


@proves("ex-four-levels")
def _():
    """10."""
    (t,), (w,) = tables("ex-four-levels")
    assert t == ["- right", "+ left", "/ right", "* right"] and value(expr(w, *t)) == 10


@proves("ex-find-table")
def _():
    """3, 7, 8 and 12."""
    t, (w,) = tables("ex-find-table")
    assert [value(expr(w, *x)) for x in t] == [3, 7, 8, 12]


def agrees(g, levels, ops, n=3):
    """The grammar makes every chain of up to n operators, and each has the one tree of the table."""
    import itertools
    for k in range(1, n + 1):
        for c in itertools.product(ops, repeat=k):
            w = "id" + "".join(f" {o} id" for o in c)
            assert means(g, w) == {expr(w, *levels)}, w
            assert T(g, w) == 1


@proves("ex-other-way")
def _():
    """* from the right and stronger, + from the left."""
    agrees(G("E → E + T | T", "T → F * T | F", "F → id"), ["* right", "+ left"], "+*")


@proves("ex-brackets-in")
def _():
    """F writes the bracket with E inside; the levels stay."""
    g = figure("ex-brackets-in")
    agrees(g, ["* left", "+ left"], "+*")
    assert said(g, "( id + id ) * id") == {"((id + id) * id)"} and one_tree(g)


@proves("ex-share")
def _():
    """Four variables, ten rules."""
    g = G("E → E + T | E - T | T", "T → T * P | T / P | P", "P → F ^ P | F", "F → ( E ) | id")
    (t,), _ = tables("ex-share")
    agrees(g, t, "+-*/^")
    assert (len(g.vars), len(g.rules)) == (4, 10)


@proves("ex-compare")
def _():
    """One comparison, never two."""
    g = figure("ex-compare")
    assert said(g, "id + id < id") == {"((id + id) < id)"} and T(g, "id < id < id") == 0 and one_tree(g)


# ── Lesson 3 ────────────────────────────────────────────────────────────────
@proves("ex-way-back")
def _():
    """S, A and B are on one loop."""
    g = figure("ex-way-back")
    assert arrows(g) == {"S": {"A"}, "A": {"B"}, "B": {"S"}} and left_recursive(g) == set("SAB")


@proves("ex-right-side")
def _():
    """No arrow, no loop."""
    g = figure("ex-right-side")
    assert arrows(g) == {"S": set()} and not left_recursive(g)


@proves("ex-hidden")
def _():
    """S behind two variables that vanish; free if B cannot vanish."""
    assert left_recursive(figure("ex-hidden")) == {"S"} and not left_recursive(G("S → A B S c | d", "A → a | ε", "B → b"))


@proves("ex-which-free")
def _():
    """Only I is free; III stays left recursive without its ε-rule."""
    assert [bool(left_recursive(figure("ex-which-free", k))) for k in range(3)] == [False, True, True]
    assert left_recursive(G("S → A c | b", "A → A' a", "A' → S"))


def repaired(name, *rules, n=9):
    """The answer makes the same strings and is not left recursive."""
    g, r = figure(name), G(*rules)
    assert left_recursive(g) and not left_recursive(r) and same(g, r, n)
    return g, r


@proves("ex-tails")
def _():
    """Ends d and e, tails ab and c: 4 rules become 5."""
    g, r = repaired("ex-tails", "S → d S' | e S'", "S' → a b S' | c S' | ε")
    assert (len(g.rules), len(r.rules)) == (4, 5)


@proves("ex-args-list")
def _():
    """One token decides after the repair."""
    _, r = repaired("ex-args-list", "P → id P'", "P' → ; id P' | ε")
    assert r.is_a("ll1")


@proves("ex-empty-end")
def _():
    """A → a A | ε makes the same strings, as does the longer form."""
    repaired("ex-empty-end", "A → A'", "A' → a A' | ε")
    repaired("ex-empty-end", "A → a A | ε")


@proves("ex-count-rules")
def _():
    """7 rules become 9."""
    g, r = repaired("ex-count-rules", "E → T E'", "E' → + T E' | - T E' | ε", "T → F T'", "T' → * F T' | ε", "F → ( E ) | id", n=7)
    assert (len(g.rules), len(r.rules)) == (7, 9)


@proves("ex-still-two")
def _():
    """Two trees before and after."""
    g, r = repaired("ex-still-two", "E → id E'", "E' → + E E' | ε")
    assert T(g, "id + id + id") == T(r, "id + id + id") == 2


@proves("ex-two-cycle")
def _():
    """S stays, A → 11A', A' → 01A' | ε."""
    repaired("ex-two-cycle", "S → A 0 | 1", "A → 1 1 A'", "A' → 0 1 A' | ε", n=11)
    assert same(figure("ex-two-cycle"), G("S → A 0 | 1", "A → A 0 1 | 1 1"), 11)


@proves("ex-three-cycle")
def _():
    """Only B changes."""
    repaired("ex-three-cycle", "S → A a | d", "A → B b", "B → d c B'", "B' → b a c B' | ε", n=13)
    for step in ("B → A a c | d c", "B → B b a c | d c"):
        assert same(figure("ex-three-cycle"), G("S → A a | d", "A → B b", step), 13)


@proves("ex-both-kinds")
def _():
    """Both kinds in Y. Repairing the direct part first leaves a loop."""
    repaired("ex-both-kinds", "X → Y p | q", "Y → q s Y' | t Y'", "Y' → r Y' | p s Y' | ε")
    assert same(figure("ex-both-kinds"), G("X → Y p | q", "Y → Y r | Y p s | q s | t"), 9)
    early = G("X → Y p | q", "Y → X s Y' | t Y'", "Y' → r Y' | ε")
    assert same(figure("ex-both-kinds"), early, 9) and left_recursive(early)


@proves("ex-uncover")
def _():
    """First without the ε-rule, then without the recursion."""
    assert same(figure("ex-uncover"), G("S → A S b | S b | c", "A → a"), 9)
    repaired("ex-uncover", "S → A S b S' | c S'", "S' → b S' | ε", "A → a")


def factored(name, *rules, k=0, n=9):
    g, r = figure(name, k), G(*rules)
    assert not common_start(r) and same(g, r, n)
    return g, r


@proves("ex-factor-list")
def _():
    """S → aS', S' → b | cS | ε."""
    g, r = factored("ex-factor-list", "S → a S'", "S' → b | c S | ε")
    assert common_start(g) == {"S"} and r.is_a("ll1")


@proves("ex-factor-eps")
def _():
    """Two rounds."""
    g, r = factored("ex-factor-eps", "T → id T'", "T' → ε | [ num ] T''", "T'' → ε | [ num ]")
    assert common_start(G("T → id T'", "T' → ε | [ num ] | [ num ] [ num ]")) == {"T'"} and r.is_a("ll1")


@proves("ex-factor-hidden")
def _():
    """No common first symbol, but not LL(1); after the substitution it is."""
    g = figure("ex-factor-hidden", 1)
    assert not common_start(g) and not g.is_a("ll1") and same(g, figure("ex-factor-hidden"))
    _, r = factored("ex-factor-hidden", "S → a S' | d b", "S' → c b | e")
    assert r.is_a("ll1")


@proves("ex-factor-if")
def _():
    """Factored, still ambiguous, and both rules of S' fit on else."""
    _, r = factored("ex-factor-if", "S → if S S' | x", "S' → else S | ε")
    assert T(r, "if if x else x") == 2 and [(a, t) for a, t, *_ in r.ll1_conflicts()] == [("S'", "else")]


@proves("ex-empty-left")
def _():
    """Without ε-rules only ε is missing."""
    g = figure("ex-empty-left")
    assert L(g, 9) - L(G("S → a S b | a b"), 9) == {""} and same(g, G("S' → S | ε", "S → a S b | a b"), 9)


@proves("ex-units-gone")
def _():
    """5 rules become 6; the trees keep their grouping and get shorter."""
    g, r = figure("ex-units-gone"), G("E → E + T | T * F | id", "T → T * F | id", "F → id")
    assert (len(g.rules), len(r.rules)) == (5, 6) and same(g, r, 9) and one_tree(r)
    count = lambda t: 1 + sum(count(k) for k in t[1:]) if isinstance(t, tuple) else 0
    for w in L(g, 7):
        a, b = trees(g, w)[0], trees(r, w)[0]
        assert meaning(a) == meaning(b) and count(b) < count(a)


@proves("ex-claims-three")
def _():
    """Hidden recursion gone together with the ε-rule."""
    g, r = figure("ex-claims-three"), G("S → A S | b", "A → a")
    assert left_recursive(g) == {"S"} and not left_recursive(r) and r.is_a("ll1") and same(g, r)


@proves("ex-not-enough")
def _():
    """Clean and unambiguous, but two rules on token a."""
    g = figure("ex-not-enough")
    assert not left_recursive(g) and not common_start(g) and one_tree(g, 9) and not g.is_a("ll1")
    assert [(a, t) for a, t, *_ in g.ll1_conflicts()] == [("S", "a")] and {"a a", "a a a a"} <= L(g)


# ── Lesson 4 ────────────────────────────────────────────────────────────────
def chains(make, n):
    """Strings of a description: make(k) for k = 0, 1, 2, … up to n tokens."""
    return {w for k in range(n + 2) for w in make(k) if size(w) <= n}


def rights(name, wanted, n=9):
    """Which of the two grammars make exactly the wanted strings."""
    return [L(figure(name, k), n) == wanted for k in (0, 1)]


@proves("ex-init")
def _():
    """G1 only."""
    assert rights("ex-init", {"int id ;", "int id = num ;"}) == [True, False]
    assert L(figure("ex-init", 1)) == {"int id = num ;", "int id = ;"}


@proves("ex-stars")
def _():
    """G1 only, and both make the smallest string."""
    assert rights("ex-stars", chains(lambda k: ["int " + "* " * k + "id ;"], 9)) == [True, False]
    assert "int id ;" in L(figure("ex-stars", 1)) and "int id * ;" in L(figure("ex-stars", 1))


@proves("ex-call")
def _():
    """G1 only; G2 makes ( , id ) and never one name alone."""
    want = {"id ( )"} | chains(lambda k: ["id ( " + " , ".join(["id"] * k) + " )"] if k else [], 9)
    b = L(figure("ex-call", 1), 9)
    assert rights("ex-call", want) == [True, False] and "id ( , id )" in b and "id ( id )" not in b and "id ( )" in b


@proves("ex-first-open")
def _():
    """G1 only."""
    want = chains(lambda k: ["int id " + f + " [ num ]" * k + " ;" for f in ("[ ]", "[ num ]")], 12)
    assert rights("ex-first-open", want, 12) == [True, False]
    assert {"int id [ num ] [ ] ;", "int id ;"} <= L(figure("ex-first-open", 1), 12)


@proves("ex-semicolons")
def _():
    """Between and after each."""
    a, b = (L(figure("ex-semicolons", k), 9) for k in (0, 1))
    assert a == chains(lambda k: ["{ " + " ; ".join(["s"] * k) + " }"] if k else [], 9)
    assert b == chains(lambda k: ["{ " + "s ; " * k + "}"] if k else [], 9)
    assert "{ s }" in a - b and "{ s ; }" in b - a


@proves("ex-loose-list")
def _():
    """The same strings, two trees for three statements."""
    a, b = figure("ex-loose-list"), figure("ex-loose-list", 1)
    assert same(a, b, 9) and T(a, "s ; s ; s") == 2 and one_tree(b, 9)


@proves("ex-repeat")
def _():
    """One tree without begin and end."""
    g = figure("ex-repeat")
    assert T(g, "repeat s ; s until e") == 1 and one_tree(g, 8) and T(g, "repeat repeat s until e until e") == 1


@proves("ex-condition")
def _():
    """One tree each, and no second comparison."""
    g = figure("ex-condition")
    assert T(g, "if id + id < id id = id") == 1 and T(g, "if id < id < id id = id") == 0 and one_tree(g, 9)


@proves("ex-around-all")
def _():
    """Both pairs go."""
    (t,), (w,) = tables("ex-around-all")
    assert redundant(w, *t) == ([0, 1], "a * b + c")


@proves("ex-inside-weaker")
def _():
    """No pair goes."""
    (t,), (w,) = tables("ex-inside-weaker")
    assert redundant(w, *t) == ([], w)
    assert written(expr("( a + b ) * c * d", *t)) == "(((a + b) * c) * d)"


@proves("ex-same-side")
def _():
    """The first pair goes from the left, the second from the right."""
    t, (w,) = tables("ex-same-side")
    assert [redundant(w, *x)[1] for x in t] == ["a - b - ( c - d )", "( a - b ) - c - d"]


def needed_only(g, ops, levels, n):
    """The grammar makes exactly the expressions in which every pair is needed, each with the tree of the table."""
    strong, weak = ops
    loose = G(f"E → E {weak} T | T", f"T → T {strong} F | F", "F → ( E ) | id")
    want = set()
    for w in L(loose, n):
        toks = w.split()
        lone = any(toks[i] == "(" and toks[i + 2:i + 3] == [")"] for i in range(len(toks)))
        if not lone and not redundant(w, *levels)[0]:
            want.add(w)
    assert L(g, n) == want and len(want) > 10
    for w in want:
        assert means(g, w) == {expr(w, *levels)} and T(g, w) == 1


@proves("ex-need-only")
def _():
    """Exactly the needed pairs, checked on every expression of up to 11 tokens."""
    needed_only(figure("ex-need-only", 1), "*+", ["* left", "+ left"], 11)
