"""Chapter 2: the 28 tricks, where they work and where they fail; with _examples02 and ch02_pyqs nothing is left unproved."""
import itertools

import _examples02  # noqa: F401  the folded examples
import _figs02
import ch02_pyqs  # noqa: F401  the past questions and their tricks
from _examples02 import N, Z, exactly, reach, sizes
from _figs02 import AE_EA, AND_IN, ASYM, FOUR, GIVEN, LADDER, SYM, TRANS, W_WRONG, fig
from _lib02 import count, decide, grid, parse, prime, same, small, true_in, world
from _tricks import finish, proves
from predlib import F, ev, interpretations, push_not

_figs02.check()


@proves("trick-outsider")
def outsider():
    """An x outside A makes ∀(A ∧ B) false and ∃(A → B) true, whatever else is there."""
    assert decide("∃x ¬S(x) → (¬∀x (S(x) ∧ K(x)) ∧ ∃x (S(x) → K(x)))")
    # Fails: it does not tell ∧ from ∨ inside the class.
    assert all(true_in(f"∀x ((A(x) {c} B(x)) → P(x))", world("")) for c in "∧∨") and not true_in("∀x ((A(x) ∨ B(x)) → P(x))", world("A"))


@proves("trick-and-means-or")
def and_means_or():
    """All A are C and all B are C is one sentence with ∨."""
    assert same("∀x ((A(x) ∨ B(x)) → C(x))", "∀x (A(x) → C(x)) ∧ ∀x (B(x) → C(x))") and not same("∀x ((A(x) ∧ B(x)) → C(x))", "∀x ((A(x) ∨ B(x)) → C(x))")


@proves("trick-there-is")
def there_is():
    """Not all, and none; a world with one of each kind keeps them apart."""
    assert same("¬∀x (A(x) → B(x))", "∃x (A(x) ∧ ¬B(x))") and same("∀x (A(x) → ¬B(x))", "¬∃x (A(x) ∧ B(x))")
    assert true_in("¬∀x (A(x) → B(x))", world("A", "AB")) and not true_in("¬∃x (A(x) ∧ B(x))", world("A", "AB"))


@proves("trick-only")
def only():
    """Only A are B: nobody outside A has B. A member may stay at home."""
    assert same("∀x (B(x) → A(x))", "¬∃x (¬A(x) ∧ B(x))") and true_in("∀x (V(x) → M(x))", world("M", "MV"))


@proves("trick-two-signs")
def two_signs():
    """∃ with → is true from one outsider, ∀ with ∧ needs everything in the class; the order is not seen by the signs."""
    assert decide("∃x ¬A(x) → ∃x (A(x) → B(x))") and decide("∀x (A(x) ∧ B(x)) → ∀x A(x)")
    assert not small("∀x (A(x) → ∃y (B(y) ∧ R(x,y))) → ∃y (B(y) ∧ ∀x (A(x) → R(x,y)))")


@proves("trick-depends")
def depends():
    """The key may change with the lock: ∀∃ is true and ∃∀ is false on the diagonal."""
    assert not true_in(AE_EA, grid("10", "01"))


@proves("trick-zero-one-two")
def zero_one_two():
    """Rows with 0, 1, 2 marks: at least, at most, exactly one. “One mark” alone tells nothing."""
    row = lambda f: [ev(parse(f), [0, 1, 2], {"P": {(i,) for i in range(k)}}) for k in (0, 1, 2)]
    assert row("∃y P(y)") == [False, True, True] and row(fig("ex-at-most")["tries"][0]) == [True, True, False]
    assert row("∃y (P(y) ∧ ∀z (P(z) → z = y))") == [False, True, False] and exactly("∃y (P(y) ∧ ∀z (P(z) → z = y))", lambda k: k == 1)


@proves("trick-function")
def function_of_x():
    """y = x + 1 for >, no constant above all; y = x − 1 leaves the natural numbers at 0. Also x + y = 0 of the worked example."""
    assert all(x + 1 > x for x in Z) and not any(all(y > x for x in Z) for y in Z) and 0 - 1 not in range(61)
    assert all(x + -x == 0 for x in Z) and not any(all(x + y == 0 for x in Z) for y in Z)


@proves("trick-picks-last")
def last_is_stronger():
    """∃∀ gives ∀∃, not the other way; in ∀x∃y∀z the y may use x."""
    assert small("∃y ∀x R(x,y) → ∀x ∃y R(x,y)", 3) and not small(AE_EA)
    s = range(6)
    assert all(any(all((z <= x) == (z <= y) for z in s) for y in s) for x in s) and not any(all((z <= x) == (z <= y) for x in s for z in s) for y in s)


@proves("trick-flip-kinds")
def flips():
    """Every quantifier flips, the order stays."""
    assert push_not(F("¬∀x ∃y ∀z P(x,y,z)")) == F("∃x ∀y ∃z ¬P(x,y,z)")


@proves("trick-arrow-gone")
def arrow_gone():
    """¬(P → Q) is P ∧ ¬Q; an arrow inside the left side stays."""
    assert push_not(F("¬∀x (S(x) → P(x))")) == F("∃x (S(x) ∧ ¬P(x))")
    assert push_not(F("¬((P(x) → Q(x)) → S(x))")) == F("(P(x) → Q(x)) ∧ ¬S(x)")
    # The two worked examples of the category and the task.
    given = "∀x (F1(x) → ∃y (B(y) ∧ N1(y,x)))"
    assert small(f"(¬{given}) ↔ ∃x (F1(x) ∧ ∀y (B(y) → ¬N1(y,x)))")
    t = fig("task-negate")
    right = "¬∀x (P(x) → ∃y R(x,y))"
    fill = lambda c: t["form"].replace("{1}", c[0]).replace("{2}", c[1]).replace("{3}", c[2])
    assert [list(c) for c in itertools.product(*[g["options"] for g in t["gaps"]]) if small(f"({fill(c)}) ↔ ({right})")] == [t["answer"]]


@proves("trick-what-breaks")
def what_breaks():
    """6 is the only divisor of 6 above 3; n² + n + 1 breaks first at 4."""
    assert [x for x in N if 6 % x == 0 and x > 3] == [6]
    assert [n for n in range(1, 5) if not prime(n * n + n + 1)] == [4]
    assert same("¬∀x (P(x) → Q(x))", "∃x (P(x) ∧ ¬Q(x))")


@proves("trick-imply-all")
def one_is_too_weak():
    """∃x premises do not give ∀x; ∃y∀x does."""
    assert not decide("∃x P(x) → ∀x P(x)") and not small("∃x (P(x) ∧ ∀y Q(x,y)) → ∀x (P(x) → ∃y Q(x,y))")
    assert small("∃y ∀x R(x,y) → ∀x ∃y R(x,y)", 3)


@proves("trick-feed")
def feed():
    """F, T, F at 1, 2, 4 for the prime formula of the figure; −1 divides everything."""
    p = lambda x: x != 1 and all(x % y or y in (1, x) for y in range(1, x + 1))
    assert [p(1), p(2), p(4)] == [False, True, False] and [x for x in range(1, 13) if p(x)] == [2, 3, 5, 7, 11]
    assert all(x % -1 == 0 for x in Z)
    # The free variable of the worked example: x is a perfect square.
    assert [x for x in N if any(x == y * y for y in N)] == [1, 4, 9, 16, 25, 36, 49]


@proves("trick-no-largest")
def largest():
    """97 is the last prime of 1..100. With a condition that is false at the largest element nothing breaks."""
    s = range(1, 101)
    assert [x for x in s if prime(x) and not any(prime(w) for w in s if w > x)] == [97]
    assert all(any(y > x for y in s) for x in s if x < 100)


@proves("trick-split")
def split():
    """a with P only, b with Q only; one that survives need not be valid."""
    w = world("P", "Q")
    assert not true_in(AND_IN, w) and not true_in("∀x (P(x) ∨ Q(x)) → (∀x P(x) ∨ ∀x Q(x))", w)
    s = "∃x P(x) → ∃x (P(x) ∧ ¬Q(x))"
    assert true_in(s, w) and not decide(s)
    # The table and the worked example of the category.
    assert same("∀x (P(x) ∧ Q(x))", "∀x P(x) ∧ ∀x Q(x)") and same("∃x (P(x) ∨ Q(x))", "∃x P(x) ∨ ∃x Q(x)")
    assert decide("(∀x P(x) ∨ ∀x Q(x)) → ∀x (P(x) ∨ Q(x))") and decide("∃x (P(x) ∧ Q(x)) → (∃x P(x) ∧ ∃x Q(x))")
    assert decide("∀x (P(x) → Q(x)) → (∃x P(x) → ∃x Q(x))")


@proves("trick-kill")
def kill():
    """An element with nothing makes ∀xP false; a has P only."""
    f = "(∀x P(x) → ∀x Q(x)) → ∀x (P(x) → Q(x))"
    assert not true_in(f, world("P", "")) and true_in("∀x (P(x) → Q(x)) → ∀x Q(x)", world("P", ""))


@proves("trick-flip-left")
def flip_left():
    """The four laws of the rule, and the wrong one with the same quantifier."""
    assert same("∀x (P(x) → W)", "∃x P(x) → W") and same("∃x (P(x) → W)", "∀x P(x) → W") and not decide(W_WRONG)
    for q in "∀∃":
        for c in "∧∨":
            assert same(f"{q}x (P(x) {c} W)", f"{q}x P(x) {c} W")
        assert same(f"{q}x (W → P(x))", f"W → {q}x P(x)")


@proves("trick-w-values")
def w_values():
    """W = T hides the mistake, W = F shows it."""
    for value, agree in ((True, True), (False, False)):
        f = W_WRONG.replace("W", "T" if value else "F")
        assert decide(f) == agree
    assert same("∀x (P(x) → F)", "∀x ¬P(x)") and same("∀x P(x) → F", "¬∀x P(x)")


@proves("trick-two-grids")
def two_grids():
    """Both grids satisfy the premise; each breaks one option. A full column is not symmetric. Also the worked example."""
    diag, col = grid("10", "01"), grid("10", "10")
    assert true_in(GIVEN, diag) and true_in(GIVEN, col) and not true_in(FOUR[1], diag) and not true_in(FOUR[2], col) and not true_in(SYM, col)


@proves("trick-ladder")
def ladder():
    """Each rung gives the next, none gives the one before; with ¬ in front it runs the other way."""
    for a, b in zip(LADDER, LADDER[1:]):
        assert small(f"{a} → {b}", 3) and not small(f"{b} → {a}", 3) and small(f"¬{b} → ¬{a}", 3)


@proves("trick-first-missed")
def first_missed():
    """1000 up misses 0; 1000 down misses 1001; start 3 misses 0, 1, 2 (the worked example)."""
    s = set(range(401))
    assert min(s - reach([3], [1])) == 0 and s - reach([3], [1]) == {0, 1, 2}
    assert 0 not in reach([1000], [1], high=1400) and 1001 not in reach([1000], [-1], high=1400)
    assert s - reach([0], [3, 5]) == {1, 2, 4, 7}


@proves("trick-two-worlds")
def two_worlds():
    """No arrows: symmetric. One arrow: not. The world of divisors 1, 2, 3 is not symmetric, “equal” is."""
    assert true_in(SYM, grid("00", "00")) and not true_in(SYM, grid("01", "00"))
    div = [1, 2, 3], {"R": {(x, y) for x in (1, 2, 3) for y in (1, 2, 3) if y % x == 0}}
    assert sorted(div[1]["R"]) == [(1, 1), (1, 2), (1, 3), (2, 2), (3, 3)] and not true_in(SYM, div) and true_in(SYM, grid("100", "010", "001"))
    # The reader's own drawing: a > b > c > a is a model of both sentences.
    assert fig("task-draw")["sentences"] == [GIVEN, ASYM] and true_in(f"{GIVEN} ∧ {ASYM}", grid("010", "001", "100"))


@proves("trick-same-variable")
def same_variable():
    """With y = x it is A ↔ ¬A; with x ≠ y in front there is a model."""
    assert small("¬∃x ∀y (R(x,y) ↔ ¬R(y,y))", 3) and count("∃x ∀y (x ≠ y → (R(x,y) ↔ ¬R(y,y)))", 2)


@proves("trick-count-leading")
def count_leading():
    """Three different elements need 3 (the worked example); ∃∃∀ shrinks to two in every world with 3 elements, for three sentences."""
    d = "∃x ∃y ∃z (x ≠ y ∧ (y ≠ z ∧ x ≠ z))"
    assert sizes(d) == [3, 4, 5] and sizes(d.replace("x ≠ y", "x = x").replace("y ≠ z", "y = y").replace("x ≠ z", "z = z")) == [1, 2, 3, 4, 5]
    for body in ("R(s,v) ∨ R(t,v)", "R(s,v) → ¬R(v,t)", "R(v,v) ↔ R(s,t)"):
        f = parse(f"∃s ∃t ∀v ({body})")
        for w in interpretations({"R": 2}, [0, 1, 2]):
            if ev(f, [0, 1, 2], w):
                assert any(ev(f, sorted({s, t}), w) for s in range(3) for t in range(3))
    # Fails: ∀∃ with no loops has no model with one element, though no ∃ is in front.
    assert not count("∀x ∃y (R(x,y) ∧ x ≠ y)", 1) and count("∀x ∃y (R(x,y) ∧ x ≠ y)", 2)


@proves("trick-next-and-order")
def next_and_order():
    """All three: no model up to 3 elements. Any two of them: a finite model."""
    no_loop = "∀x ¬R(x,x)"
    three = [GIVEN, TRANS, no_loop]
    join = lambda fs: " ∧ ".join(f"({f})" for f in fs)
    assert not any(count(join(three), n) for n in (1, 2, 3))
    assert all(any(count(join(two), n) for n in (1, 2, 3)) for two in itertools.combinations(three, 2))
    assert true_in(f"({GIVEN}) ∧ ({no_loop})", grid("010", "001", "100")) and small(f"{ASYM} → {no_loop}", 3)


@proves("trick-body-only")
def body_only():
    """∀y in front of the rule is ∃y in the body, and not ∀y in the body. Also the worked example with two letters."""
    assert small("∀x (∃y B(x,y) → A(x)) ↔ ∀x ∀y (B(x,y) → A(x))") and not small("∀x (∀y B(x,y) → A(x)) ↔ ∀x ∀y (B(x,y) → A(x))")
    assert small("∀x ∀y ((P(x,y) ∧ S(y)) → C(x)) ↔ ∀x (∃y (P(x,y) ∧ S(y)) → C(x))")


@proves("trick-short-clauses")
def short_clauses():
    """Q(a) with R(a) ∨ ¬Q(a) gives R(a); Q(a) and ¬Q(b) can both be true."""
    assert decide("∀a ((Q(a) ∧ (R(a) ∨ ¬Q(a))) → R(a))") and count("∃a ∃b (Q(a) ∧ ¬Q(b))", 2)


if __name__ == "__main__":
    finish("02-predicate-logic")
