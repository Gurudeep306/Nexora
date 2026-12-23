"""Chapter 2: the folded examples, each worked out. Imported by ch02_tricks.py."""
import itertools
from fractions import Fraction

from _figs02 import (AE_EA, AND_IN, ASYM, ATMOST, BARBER, BOTH, CHAIN_NO, CHAIN_YES, DRINKER, FOUR, GIVEN, IFF_IN, IFF_OUT, JOIN, LADDER, NONE, NOTALL, NOTHING,
                     ONLY_TWO, OR_IN, PRENEX, REFL, RENAME, STAR, SWAP, SYM, THREE, TRANS, UNIQUE, W_OR, W_WRONG, WEAK, fig)
from _lib02 import count, decide, grid, parse, prime, same, small, true_in, world
from _tricks import proves
from predlib import F, ev, interpretations, push_not

N, Z = range(1, 61), range(-60, 61)


@proves("ex-empty-class")
def nobody_is_a_student():
    """“All” is true and “some” is false in a class without students."""
    w = world("K", "", "K")
    assert true_in("∀x (S(x) → K(x))", w) and not true_in("∃x (S(x) ∧ K(x))", w)


@proves("ex-two-subjects")
def sweet_fruit():
    """With sour mangoes formula 1 is still true, formula 2 is not."""
    d = [0, 1], {"A": {(0,)}, "M": {(1,)}, "S": {(0,)}}
    one, two = [f.replace("∧ M", "∧ M") for f in fig("ex-two-subjects")["tries"]]
    assert ev(F(one), *d) and not ev(F(two), *d)
    assert decide("(¬∃x (A(x) ∧ M(x))) → ∀x ((A(x) ∧ M(x)) → S(x))")


@proves("ex-condition")
def two_arrows():
    """The two ways are equivalent."""
    assert decide(JOIN)


@proves("ex-tell-apart")
def eight_worlds():
    """The weak “some” is true and the right one false in 8 of 16 worlds."""
    assert 16 - count(WEAK, 2) == 8 and count("¬∃x (A(x) ∧ B(x))", 2) == 9


@proves("ex-none-two-ways")
def none_twice():
    """The two forms of “none” agree in every world."""
    assert decide(NONE)


@proves("ex-only")
def only_members():
    """True for Asha (member, votes) and Ravi (member); the other direction is false."""
    w = world("MV", "M")
    assert true_in("∀x (V(x) → M(x))", w) and not true_in("∀x (M(x) → V(x))", w)


@proves("ex-none-not-all")
def none_and_not_all():
    """It breaks, only when there is no A."""
    assert not decide(NOTALL) and decide(f"∃x A(x) → ({NOTALL})")


def form(name, filled):
    text = fig(name)["form"]
    for i, g in enumerate(filled):
        text = text.replace("{%d}" % (i + 1), g)
    return text


@proves("ex-unless")
def unless_registered():
    """The answer is the only choice of the task that says “no student passes without being registered”."""
    right = "¬∃x ((S(x) ∧ P(x)) ∧ ¬R(x))"
    ok = [c for c in itertools.product(*[g["options"] for g in fig("ex-unless")["gaps"]]) if decide(f"({form('ex-unless', c)}) ↔ ({right})")]
    assert list(ok[0]) == fig("ex-unless")["answer"] and len(ok) == 1, ok


@proves("ex-liked-by")
def columns():
    """Every column has a mark: L with (0, 1) and (1, 0) in a world where nobody likes themselves passes; one full row passes too, one full column fails."""
    f = "∀y ∃x R(x,y)"
    assert true_in(f, grid("11", "00")) and not true_in(f, grid("10", "10")) and true_in("∀x ∃y R(x,y)", grid("10", "10"))


@proves("ex-else")
def everyone_else():
    """In the first world of the figure c is known by all others but not by c."""
    w = grid("001", "001", "000")
    assert true_in(STAR, w) and not true_in("∃y ∀x R(x,y)", w)


@proves("ex-every-problem")
def every_problem():
    """Of the four choices only ∧ then → says that one student solved every problem."""
    got = []
    for c in itertools.product("→∧", repeat=2):
        f = form("ex-every-problem", c)
        same_ = all(ev(parse(f), d, w) == any((s,) in w["S"] and all((s, q) in w["R"] for (q,) in w["P"]) for s in d) for d in ([0], [0, 1]) for w in interpretations({"S": 1, "P": 1, "R": 2}, d))
        if same_:
            got.append(list(c))
    assert got == [fig("ex-every-problem")["answer"]]


@proves("ex-no-every")
def no_every():
    """¬∃x∀y L is ∀x∃y ¬L, and weaker than ∀x∀y ¬L."""
    assert push_not(F("¬∃x ∀y R(x,y)")) == F("∀x ∃y ¬R(x,y)") and not small("∀x ∃y ¬R(x,y) → ∀x ∀y ¬R(x,y)")


exactly = lambda f, k: all(ev(parse(f), d, w) == k(len(w["P"])) for n in (1, 2, 3, 4) for d in [list(range(n))] for w in interpretations({"P": 1}, d))


@proves("ex-at-most")
def at_most():
    """ATMOST is true exactly when 0 or 1 elements have P."""
    assert exactly(ATMOST, lambda k: k <= 1)


@proves("ex-one-iff")
def one_iff():
    """A single ↔ says exactly one."""
    assert exactly("∃y ∀z (P(z) ↔ z = y)", lambda k: k == 1) and small(UNIQUE, 4)


@proves("ex-one-each")
def shared_chair():
    """All on chair 1: every row has one mark."""
    assert true_in("∀x ∃!y R(x,y)", grid("100", "100", "100")) and not true_in("∀y ∃!x R(x,y)", grid("100", "100", "100"))


@proves("ex-functions")
def functions():
    """27 relations on 3 elements."""
    assert count("∀x ∃!y R(x,y)", 3) == 27


# ── Lesson 2 ──
@proves("ex-smaller")
def smaller():
    """1 has no smaller number; with ≤ every x has itself."""
    assert not any(y < 1 for y in N) and all(any(y <= x for y in N) for x in N)


@proves("ex-one-for-all")
def one_for_all():
    """y = 1 twice; y + x = x needs 0."""
    assert [y for y in N if all(x % y == 0 for x in N)] == [1] == [y for y in N if all(x * y == x for x in N)]
    assert not [y for y in N if all(x + y == x for x in N)] and all(x + 0 == x for x in range(61))


@proves("ex-same-kind")
def swap():
    """∀∀ and ∃∃ may be swapped (up to 3 elements; both sides visit the same pairs)."""
    assert small(SWAP, 3) and small(SWAP.replace("∀", "∃"), 3)


@proves("ex-count-order")
def order_counts():
    """9, 7 and 2 of 16."""
    assert (count("∀x ∃y R(x,y)", 2), count("∃y ∀x R(x,y)", 2), 16 - count(AE_EA, 2)) == (9, 7, 2)


@proves("ex-not-friend", "ex-not-some", "ex-not-unique", "ex-not-limit", "ex-pull-not")
def pushed():
    """Each written negation is equivalent to the ¬ in front of the formula."""
    assert push_not(F("¬∀x ∃y F1(x,y)")) == F("∃x ∀y ¬F1(x,y)")
    assert same("¬∃x (S(x) ∧ B(x))", "∀x (S(x) → ¬B(x))") and same("∀x (S(x) → ¬B(x))", "∀x (B(x) → ¬S(x))")
    f = "∀x (P(x) → ∃y (P(y) ∧ y ≠ x))"
    assert exactly(f, lambda k: k != 1) and small(f"{fig('ex-not-unique')['tries'][0]} ↔ {f}", 4)
    assert push_not(F("¬∀e ∃d ∀x (N(x,d) → C(x,e))")) == F("∃e ∀d ∃x (N(x,d) ∧ ¬C(x,e))")
    assert push_not(F("¬∃x ∀y K(x,y)")) == F("∀x ∃y ¬K(x,y)")


@proves("ex-no-half")
def no_half():
    """x + x is even; 5/2 works among the rational numbers."""
    assert all((x + x) % 2 == 0 for x in N) and 5 % 2 == 1 and Fraction(5, 2) * 2 == 5


@proves("ex-nothing")
def nothing_has_p():
    """It holds in every small world; there is no x for the bad case."""
    assert small(NOTHING)


@proves("ex-partner")
def partner():
    """True from 1 to 6, false over the positive integers, true over the integers."""
    s = range(1, 7)
    assert all(7 - x in s for x in s) and 7 - 7 not in N and all(x + (7 - x) == 7 for x in Z)


@proves("ex-ladder")
def down_the_ladder():
    """∃y∀x gives ∀x∃y and ∃x∃y, not ∀x∀y."""
    assert [small(f"{LADDER[1]} → {f}", 3) for f in (LADDER[2], LADDER[3], LADDER[0])] == [True, True, False]


@proves("ex-says-least")
def divides_all():
    """Only 1 divides everything."""
    assert [x for x in N if all(y % x == 0 for y in N)] == [1]


@proves("ex-says-composite")
def composite():
    """The formula picks the composite numbers; without y ≠ 1 every number passes."""
    f = lambda x: any(y != 1 and z != 1 and x == y * z for y in range(1, x + 1) for z in range(1, x + 1))
    assert all(f(x) == (x > 1 and not prime(x)) for x in N) and f(4) and all(any(x == y * z for y in range(1, x + 1) for z in (1, x)) for x in N)


@proves("ex-no-largest")
def no_largest():
    """100 breaks it in the finite set; x + 1 always works in the infinite one."""
    s = range(1, 101)
    assert [x for x in s if not any(y > x for y in s)] == [100] and all(x + 1 > x for x in N)


# ── Lesson 3 ──
@proves("ex-two-witnesses")
def two_witnesses():
    """The split world breaks it."""
    assert not decide(AND_IN) and not true_in(AND_IN, world("P", "Q"))


@proves("ex-iff")
def iff_law():
    """One direction is valid, the other breaks in the split world."""
    assert decide(IFF_IN) and not decide(IFF_OUT) and not true_in(IFF_OUT, world("P", "Q"))


@proves("ex-count-break")
def two_and_twelve():
    """2 of 16 worlds with two elements, 12 with three."""
    assert (16 - count(OR_IN, 2), 64 - count(OR_IN, 3)) == (2, 12)


@proves("ex-syllogism")
def syllogism():
    """Argument 1 breaks with one element; argument 2 is valid."""
    assert not decide(CHAIN_NO) and not true_in(CHAIN_NO, world("BC")) and decide(CHAIN_YES)


@proves("ex-three-elements")
def needs_three():
    """No world with 1 or 2 elements breaks it; one with 3 does."""
    assert small(THREE, 2) and not small(THREE, 3) and not true_in(THREE, world("P", "Q", ""))


@proves("ex-w-two")
def w_twice():
    """∨ keeps the quantifier, → on its right side does not."""
    assert decide(W_OR) and not decide(W_WRONG)


@proves("ex-drinker")
def drinker():
    """Valid, and equivalent to ∀xP → ∀yP."""
    assert decide(DRINKER) and same(DRINKER, "∀x P(x) → ∀y P(y)")


@proves("ex-prenex")
def prenex():
    """Both quantifiers in front, the first one flipped; the middle step too."""
    assert decide(PRENEX) and same("∃x P(x) → ∀y Q(y)", "∀x (P(x) → ∀y Q(y))")


@proves("ex-rename")
def rename():
    """With two letters it is an equivalence; with one shared letter it is weaker."""
    assert decide(RENAME) and not same("∀x P(x) ∨ ∀x Q(x)", "∀x (P(x) ∨ Q(x))") and decide("(∀x P(x) ∨ ∀x Q(x)) → ∀x (P(x) ∨ Q(x))")


@proves("ex-loops")
def loops():
    """Loops give a mark in every row and column, not a full column."""
    assert [small(f"{REFL} → {f}", 3) for f in (GIVEN, FOUR[2], FOUR[1])] == [True, True, False]


@proves("ex-symmetric")
def with_symmetry():
    """The column marks follow, a full column does not."""
    p = f"({GIVEN} ∧ {SYM})"
    assert small(f"{p} → {FOUR[2]}", 3) and not small(f"{p} → {FOUR[1]}", 3)


@proves("ex-non-empty")
def empty_domain():
    """In an empty domain ∀ is true and ∃ is false; with one element the step holds."""
    e = [], {"R": set()}
    assert ev(F("∀x ∃y R(x,y)"), *e) and not ev(F("∃x ∃y R(x,y)"), *e) and small("∀x ∃y R(x,y) → ∃x ∃y R(x,y)", 3)


@proves("ex-together")
def reflexive():
    """All three together give loops; without the first they do not."""
    assert small(f"({GIVEN} ∧ ({SYM} ∧ {TRANS})) → {REFL}", 3) and not small(f"({SYM} ∧ {TRANS}) → {REFL}", 3)


def reach(starts, steps, low=0, high=400):
    got, todo = set(starts), list(starts)
    while todo:
        n = todo.pop()
        for s in steps:
            if low <= n + s <= high and n + s not in got:
                got.add(n + s)
                todo.append(n + s)
    return got


@proves("ex-down", "ex-by-two")
def walks():
    """From 5 down: six numbers. Steps of two from 0 miss 1 first; with 1 all are reached. k starts for a step of k."""
    assert reach([5], [-1]) == {0, 1, 2, 3, 4, 5}
    assert min(set(range(400)) - reach([0], [2])) == 1 and reach([0, 1], [2]) == set(range(401))
    assert all(reach(range(k), [k]) == set(range(401)) and reach(range(k - 1), [k]) != set(range(401)) for k in range(2, 9))


@proves("ex-strong")
def strong():
    """On 0..11: whenever the step holds for P, P holds everywhere (all 4096 choices of P)."""
    n = 12
    for m in range(2 ** n):
        p = [m >> i & 1 for i in range(n)]
        if all(p[x] or not all(p[:x]) for x in range(n)):
            assert all(p)


@proves("ex-integers")
def over_z():
    """x ≥ 0 satisfies start and step and not the conclusion; with a step down all are reached."""
    p = lambda x: x >= 0
    assert p(0) and all(not p(x) or p(x + 1) for x in Z) and not p(-1) and reach([0], [1, -1], -60, 60) == set(Z)


# ── Lesson 4 ──
@proves("ex-divides")
def two_meanings():
    """1 divides all; the smallest common multiple of 1..6 is 60."""
    s = range(1, 7)
    assert [x for x in s if all(y % x == 0 for y in s)] == [1] and not [x for x in s if all(x % y == 0 for y in s)]
    assert min(x for x in range(1, 999) if all(x % y == 0 for y in s)) == 60


@proves("ex-count-symmetric")
def eight_symmetric():
    """8 of 16."""
    assert count(SYM, 2) == 8


@proves("ex-barber")
def barber():
    """No world up to 3 elements has such an x; y = x gives A ↔ ¬A."""
    assert small(BARBER, 3) and not decide("∃x (P(x) ↔ ¬P(x))")


@proves("ex-no-chain")
def no_chain():
    """Two separate arrows are transitive; an arrow with its way back is not."""
    assert true_in(TRANS, grid("0100", "0000", "0001", "0000")) and not true_in(TRANS, grid("01", "10"))


@proves("ex-same-element")
def one_loop():
    """A single loop satisfies the ∃, so “no such x and y” is not valid."""
    assert true_in("∃x ∃y (R(x,y) ∧ R(y,x))", grid("1")) and not small(BOTH, 1)


@proves("ex-loop-model")
def loop_model():
    """One element with a loop."""
    assert true_in(GIVEN, grid("1")) and true_in(TRANS, grid("1"))


sizes = lambda f: [n for n in range(1, 6) if ev(parse(f), list(range(n)), {})]


@proves("ex-all-equal", "ex-upper")
def sizes_from_equality():
    """All equal: size 1. Two different: 2 and more. Every element s or t: 1 or 2."""
    assert (sizes("∀x ∀y (x = y)"), sizes("∃x ∃y (x ≠ y)"), sizes(ONLY_TWO)) == ([1], [2, 3, 4, 5], [1, 2])


@proves("ex-grandparent", "ex-goal")
def two_rules():
    """The sentences are equivalent to the rule with ∀ in front."""
    assert small("∀x ∀z ((∃y (P(x,y) ∧ P(y,z))) → G(x,z)) ↔ ∀x ∀z ∀y ((P(x,y) ∧ P(y,z)) → G(x,z))")
    assert small("∀x ∀y ¬(L(x,y) ∧ L(y,x)) ↔ ¬∃x ∃y (L(x,y) ∧ L(y,x))", 3) and small("∀x ∀y ¬(R(x,y) ∧ R(y,x)) ↔ " + ASYM, 3)


@proves("ex-socrates", "ex-new-name", "ex-knows")
def refutations():
    """The clauses have no model, and the argument with the new name is valid."""
    assert decide("(∀x (H(x) → M(x)) ∧ ∃s H(s)) → ∃s M(s)") and decide("¬∃s (∀x (¬H(x) ∨ M(x)) ∧ (H(s) ∧ ¬M(s)))")
    assert decide("(∃x (P(x) ∧ ¬Q(x)) ∧ ∀x (P(x) → R(x))) → ∃x (R(x) ∧ ¬Q(x))")
    assert small("¬∃a ∃b (∀x ∀y (¬R(x,y) ∨ R(y,x)) ∧ (R(a,b) ∧ ∀x ¬R(b,x)))", 3)
