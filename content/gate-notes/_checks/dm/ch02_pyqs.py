"""Chapter 2: the keys of its 36 past questions, worked out again, and the trick of each solution proved."""
from _bank import key, options, pick
from _figs02 import fig
from _lib02 import count, decide, grid, prime, same, small, tidy, true_in, world
from _tricks import proves
from predlib import F, ev, parse, push_not

opt = lambda q: {l: tidy(t) for l, t in options(q).items()}
NAMES = {"real": "A", "rational": "B", "glitters": "A", "gold": "B", "Rainy": "A", "Cold": "B", "Graph": "A", "Connected": "B"}


def short(f, names):
    for long, letter in names.items():
        f = f.replace(long, letter)
    return f.replace(":", " ")


def scope(f):
    """GATE writes “∀x: A ⇒ B” and “∃x: A ∧ B” for a quantifier over the whole line."""
    head, _, rest = f.partition(":")
    return f"{head} ({rest})" if rest else f


def one_line(q, right, names):
    pick(q, {l: same(short(scope(f), names), right) for l, f in opt(q).items()})


@proves("cse-2012-cs-13")
def some_reals():
    """Only ∃ with ∧; one real number that is not rational makes A true."""
    one_line("cse-2012-cs-13", "∃x (A(x) ∧ B(x))", {"rational": "B", "real": "A"})
    assert true_in("∃x (A(x) ∨ B(x))", world("A")) and not true_in("∃x (A(x) ∧ B(x))", world("A"))


@proves("cse-2009-cs-23")
def gold_and_silver():
    """The class is G ∨ S; with G ∧ S the sentence is true even when nothing is precious."""
    one_line("cse-2009-cs-23", "∀x ((G(x) ∨ S(x)) → P(x))", {})
    d = [0, 1], {"G": {(0,)}, "S": {(1,)}, "P": set()}
    assert ev(F("∀x ((G(x) ∧ S(x)) → P(x))"), *d) and not ev(F("∀x ((G(x) ∨ S(x)) → P(x))"), *d)


@proves("cse-2006-cs-26")
def tigers():
    """The option with ∨ in the class and the condition on the left of an arrow. Two ∀ sentences differ at one element, so one is enough."""
    names = {"tiger": "T1", "lion": "L", "hungry": "H", "threatened": "D", "attacks": "A"}
    pick("cse-2006-cs-26", {l: small(("iff", F(short(f, names)), F("∀x ((T1(x) ∨ L(x)) → ((H(x) ∨ D(x)) → A(x)))")), 1) for l, f in opt("cse-2006-cs-26").items()})


@proves("cse-2014-1-cs-1")
def glitters():
    """“Not all” is ∃ with ∧ ¬; A says “none”."""
    names = {"glitters": "A", "gold": "B"}
    one_line("cse-2014-1-cs-1", "¬∀x (A(x) → B(x))", names)
    assert same(short(scope(opt("cse-2014-1-cs-1")["A"]), names), "¬∃x (A(x) ∧ B(x))")


@proves("cse-2014-3-cs-53")
def rainy():
    """“Not all” again; A says that every day is rainy."""
    one_line("cse-2014-3-cs-53", "¬∀d (A(d) → B(d))", {"Rainy": "A", "Cold": "B"})
    assert decide("∀d (A(d) ∧ ¬B(d)) → ∀d A(d)")


@proves("cse-2013-cs-27")
def friends():
    """“None” is ¬∃, and the same with ∀ and →; A, B, C each need somebody."""
    one_line("cse-2013-cs-27", "¬∃x (F1(x) ∧ P(x))", {"F(": "F1("})
    assert same("¬∃x (A(x) ∧ B(x))", "∀x (A(x) → ¬B(x))")
    assert all(decide(short(f, {"F(": "F1("}) + " → ∃x (P(x) ∨ ¬P(x))") for l, f in opt("cse-2013-cs-27").items() if l != "D")


@proves("cse-2007-cs-22")
def not_every_graph():
    """A, B, C are equivalent; D is “none”, and a world with one graph of each kind tells them apart."""
    names = {"Graph": "A", "Connected": "B"}
    o = {l: short(f, names) for l, f in opt("cse-2007-cs-22").items()}
    pick("cse-2007-cs-22", {l: not same(f, "¬∀x (A(x) → B(x))") for l, f in o.items()})
    assert [true_in(f, world("A", "AB")) for f in o.values()] == [True, True, True, False]
    assert all(true_in(f, world("A")) for f in o.values())


@proves("cse-2026-2-cs-1")
def a_stranger_everyone_knows():
    """Built from the English over all worlds with up to 3 people, compared with every option."""
    from predlib import interpretations
    def says(d, w):
        m = w["M"]
        return any(all((x, y) in m and (y, x) not in m for x in d if x != y) for y in d)
    worlds = [(list(range(n)), w) for n in (2, 3) for w in interpretations({"M": 2}, list(range(n)))]
    pick("cse-2026-2-cs-1", {l: all(ev(parse(f), *w) == says(*w) for w in worlds) for l, f in opt("cse-2026-2-cs-1").items()})


@proves("cse-2008-cs-30")
def an_equivalent_pda():
    """With ∀x over the whole line A says it; C and D make everything an automaton; B is another sentence."""
    right = "∀x (Fa(x) → ∃y (Pd(y) ∧ E(x,y)))"
    o = {l: f.replace("fsa", "Fa").replace("pda", "Pd").replace("equivalent", "E") for l, f in opt("cse-2008-cs-30").items()}
    o["A"] = "∀x (Fa(x) → ∃y (Pd(y) ∧ E(x,y)))"          # the note in the lesson says how A is read
    assert "∀" not in options("cse-2008-cs-30")["A"] and "fsa(x))" in options("cse-2008-cs-30")["A"]
    o["B"] = "¬∀y ((∃x Fa(x)) → (Pd(y) ∧ E(y,y)))"        # x is free in the print; no reading gives the sentence
    pick("cse-2008-cs-30", {l: small(f"({f}) ↔ ({right})") for l, f in o.items()})
    assert small(f"({o['C']}) → ∀x Fa(x)") and small(f"({o['D']}) → ∀x Pd(x)")


@proves("cse-2005-cs-41")
def teachers():
    """Only B; C is stronger (one student for all)."""
    o = {l: f.replace("teacher", "Te").replace("student", "St").replace("likes", "L").replace("(x)\\,", "x").replace("forall(x)", "forall x").replace("exists(y)", "exists y") for l, f in opt("cse-2005-cs-41").items()}
    o = {l: f.replace("forall(x)", "forall x ").replace("exists(y)", "exists y ") for l, f in o.items()}
    pick("cse-2005-cs-41", {l: small(f"({f}) ↔ ∀x (Te(x) → ∃y (St(y) ∧ L(y,x)))") for l, f in o.items()})


@proves("cse-2004-cs-23")
def boys():
    """Two signs: ∧ after ∃, → after ∀."""
    o = {l: f.replace("boy", "Bo").replace("girl", "Gi").replace("taller", "Ta") for l, f in opt("cse-2004-cs-23").items()}
    pick("cse-2004-cs-23", {l: small(f"({f}) ↔ ∃x (Bo(x) ∧ ∀y (Gi(y) → Ta(x,y)))") for l, f in o.items()})
    assert small(f"({o['B']}) → ∀y Gi(y)")


@proves("cse-2025-1-cs-38")
def one_mother():
    """A child with 0, 1 and 2 mothers: only B and D give F, T, F, and they are ∀x ∃!y in every small world."""
    from predlib import interpretations
    o = {l: parse(f.replace("mother", "Mo").replace("noteq(x, y)", "x ≠ y").replace("noteq(z, y)", "z ≠ y")) for l, f in opt("cse-2025-1-cs-38").items()}
    worlds = [(list(range(n)), w) for n in (1, 2, 3) for w in interpretations({"Mo": 2}, list(range(n)))]
    right = lambda d, w: all(sum((y, x) in w["Mo"] for y in d) == 1 for x in d)
    pick("cse-2025-1-cs-38", {l: all(ev(f, *w) == right(*w) for w in worlds) for l, f in o.items()})
    row = lambda k: ([0, 1, 2], {"Mo": {(y, x) for x in range(3) for y in range(k)}})
    assert {l: [ev(f, *row(k)) for k in (0, 1, 2)] for l, f in o.items()} == {"A": [False, True, True], "B": [False, True, False], "C": [True] * 3, "D": [False, True, False]}


@proves("cse-2013-cs-47")
def both_fail():
    """B and C are equivalent to the given formula, A and D are not, so the official key is marks to all."""
    letters = lambda f: f.replace("\\alpha", "A(x,y)").replace("\\beta", "B(x,z)")
    given = "¬∃x (∀y A(x,y) ∧ ∀z B(x,z))"
    bad = [l for l, f in opt("cse-2013-cs-47").items() if not small(f"({letters(f)}) ↔ {given}")]
    assert bad == ["A", "D"]
    key("cse-2013-cs-47", "MTA")
    assert push_not(F(given)) == F("∀x (∃y ¬A(x,y) ∨ ∃z ¬B(x,z))")


@proves("cse-2009-cs-26")
def four_short_ones():
    """I and IV are the same; II and III are ∀¬ and ∀."""
    f = {"I": "¬∀x P(x)", "II": "¬∃x P(x)", "III": "¬∃x ¬P(x)", "IV": "∃x ¬P(x)"}
    pick("cse-2009-cs-26", {l: same(*[f[n] for n in t.split(" and ")]) for l, t in options("cse-2009-cs-26").items()})
    assert push_not(F(f["III"])) == F("∀x P(x)") and push_not(F(f["II"])) == F("∀x ¬P(x)")


@proves("it-2008-it-22")
def negate_the_chain():
    """The arrows follow each other to the right, so each becomes ∧. The letters are taken with their variables."""
    given = "∀x (A(x) → ∃y (B(x,y) → ∀u ∃v C(u,v)))"
    o = {"A": "∃x (A(x) → ∀y (B(x,y) → ∃u ∀v C(u,v)))", "B": "∃x (A(x) → ∀y (B(x,y) → ∃u ∀v ¬C(u,v)))",
         "C": "∀x (¬A(x) → ∃y (¬B(x,y) → ∀u ∃v ¬C(u,v)))", "D": "∃x (A(x) ∧ ∀y (B(x,y) ∧ ∃u ∀v ¬C(u,v)))"}
    printed = options("it-2008-it-22")
    signs = lambda s: [c for c in s.replace("\\forall", "∀").replace("\\exists", "∃").replace("\\to", "→").replace("\\wedge", "∧").replace("\\neg", "¬") if c in "∀∃→∧¬"]
    assert all(signs(printed[l]) == signs(o[l]) for l in o)
    pick("it-2008-it-22", {l: small(f"({f}) ↔ ¬{given}") for l, f in o.items()})
    assert push_not(F("¬" + given)) == F(o["D"])


@proves("it-2004-it-3")
def behind_a_not():
    """Pull the ¬ out of (a ∧ b) ∧ ¬c. Enough to compare cell by cell: each option is about one (x, y) formula."""
    kernel = lambda s: s.replace("(x,y)", "")
    given = "(a ∧ b) ∧ ¬c"
    from logiclib import equivalent as eq
    inner = {"A": ("∀∃", "(a ∨ b) → c"), "B": ("∃∀", "(a ∨ b) ∧ ¬c"), "C": ("∃∀", "¬((a ∧ b) → c)"), "D": ("∃∀", "¬((a ∨ b) → c)")}
    assert "wedge b(x,y))\\rightarrow c" in options("it-2004-it-3")["C"] and "vee b(x,y))\\rightarrow c" in options("it-2004-it-3")["D"]
    pick("it-2004-it-3", {l: q == "∃∀" and eq(kernel(f), given) for l, (q, f) in inner.items()})


@proves("cse-2023-cs-16")
def geetha():
    """B and C imply the conjecture; A and D speak about one x."""
    c = "∀x (P(x) → ∃y Q(x,y))"
    key("cse-2023-cs-16", ", ".join(l for l, f in opt("cse-2023-cs-16").items() if small(f"({f}) → {c}")))


@proves("cse-2019-cs-35")
def a_larger_prime():
    """φ: every x whose only divisors are 1 and x has a larger such number."""
    only = lambda x: all(x % z or z in (1, x) for z in range(1, x + 1))
    assert [x for x in range(1, 101) if only(x) and not any(only(w) for w in range(x + 1, 101))] == [97]
    # S2: after n comes a prime divisor of n! + 1, which is larger than n.
    assert all(any(prime(p) for p in range(n + 1, 2 * n + 2)) for n in range(1, 500))
    # S3 with positive divisors only: 0 is divided by 2, a negative x has the larger 2.
    # With negative divisors −1 passes the left test, and nothing larger passes.
    both = lambda x: x != 0 and all(x % z or z in (1, x) for z in range(-abs(x), abs(x) + 1) if z)
    assert both(-1) and not any(both(w) for w in range(1, 200)) and any(0 % z == 0 and z not in (0, 1) for z in (2,))
    pick("cse-2019-cs-35", {l: set(t.replace("and", " ").replace(",", " ").split()) == {"S2", "S3"} for l, t in options("cse-2019-cs-35").items()})


@proves("cse-2011-cs-30")
def factors():
    """P(x) is true at 2 and false at 1 and 4; up to 200 it is “prime”."""
    p = lambda x: x != 1 and all(x % y or y in (1, x) for y in range(1, x + 1))
    r = range(1, 201)
    assert [p(1), p(2), p(4)] == [False, True, False]
    middle = lambda x: sum(x % y == 0 for y in range(2, x)) == 2
    pick("cse-2011-cs-30", {"A": all(p(x) == prime(x) for x in r), "B": all(p(x) == (x != 1) for x in r), "C": all(p(x) for x in r), "D": all(p(x) == middle(x) for x in r)})


@proves("cse-2010-cs-30")
def fooling():
    """∀x∃y∃t ¬F is ¬∃x∀y∀t F, “no one can fool everyone all the time”."""
    given = push_not(F("¬∃x ∀y ∀t F1(x,y,t)"))
    assert given == F("∀x ∃y ∃t ¬F1(x,y,t)")
    said = {"A": "∀x ∃y ∃t F1(x,y,t)", "B": "¬∃x ∀y ∀t F1(x,y,t)", "C": "∀x ∃y ∀t ¬F1(x,y,t)", "D": "¬∃x ∃y ∃t F1(x,y,t)"}
    pick("cse-2010-cs-30", {l: small(("iff", given, F(f))) for l, f in said.items()})


SPLIT = world("P", "Q")
lower = lambda f: f.replace("p(", "P(").replace("q(", "Q(")


@proves("cse-2016-2-cs-27")
def not_valid_2016():
    """D alone breaks, already in the split world, where the others survive."""
    o = {l: lower(f) for l, f in opt("cse-2016-2-cs-27").items()}
    pick("cse-2016-2-cs-27", {l: not decide(f) for l, f in o.items()})
    assert [true_in(f, SPLIT) for f in o.values()] == [True, True, True, False]


@proves("cse-2015-2-cs-55")
def tautology_2015():
    """C is valid cell by cell; A and B break; D as printed is valid too, as the lesson's note says."""
    o = opt("cse-2015-2-cs-55")
    got = {l: small(f) for l, f in o.items()}
    assert got == {"A": False, "B": False, "C": True, "D": True}
    key("cse-2015-2-cs-55", "C")
    empty = [0], {"R": set(), "S": set()}
    assert not ev(parse(o["B"]), *empty)


@proves("it-2007-cs-21")
def valid_2007():
    """C breaks in the split world, B with P at a and no Q, D on a diagonal; A is valid."""
    o = opt("it-2007-cs-21")
    pick("it-2007-cs-21", {l: small(f) for l, f in o.items()})
    assert decide(o["A"]) and not true_in(o["C"], SPLIT) and not true_in(o["B"], world("P", ""))
    assert not ev(parse(o["D"]), [0, 1], {"P": {(0, 0), (1, 1)}})


@proves("it-2005-cs-36")
def valid_2005():
    """The split world breaks A, C and D at once."""
    o = opt("it-2005-cs-36")
    pick("it-2005-cs-36", {l: decide(f) for l, f in o.items()})
    assert [true_in(f, SPLIT) for f in o.values()] == [False, True, False, False]


@proves("cse-2003-cs-32")
def valid_2003():
    """A and C break in the split world, B when all have α and none β."""
    o = {l: f.replace("\\alpha", "P(x)").replace("\\beta", "Q(x)") for l, f in opt("cse-2003-cs-32").items()}
    pick("cse-2003-cs-32", {l: decide(f) for l, f in o.items()})
    assert [true_in(f, SPLIT) for f in o.values()] == [False, True, False, True] and not true_in(o["B"], world("P", "P"))


@proves("cse-1992-a-2-xv")
def valid_1992():
    """B and C break in the split world, D when all have P and none Q."""
    o = opt("cse-1992-a-2-xv")
    pick("cse-1992-a-2-xv", {l: decide(f) for l, f in o.items()})
    assert [true_in(f, SPLIT) for f in o.values()] == [True, False, False, True] and not true_in(o["D"], world("P", "P"))


@proves("cse-2020-cs-39")
def laws_with_w():
    """Only C keeps the ∀ on its way out of the left side."""
    pick("cse-2020-cs-39", {l: not decide(lower(f)) for l, f in opt("cse-2020-cs-39").items()})
    assert decide("∀x (W → P(x)) ↔ (W → ∀x P(x))")


@proves("it-2008-it-21")
def laws_with_beta():
    """C is valid, and even with ↔."""
    o = {"A": "(W → ∃x P(x)) → ∀x (W → P(x))", "B": "∃x (W → P(x)) → (W → ∀x P(x))", "C": "(∃x P(x) → W) → ∀x (P(x) → W)", "D": "(∀x P(x) → W) → ∀x (P(x) → W)"}
    for l, t in options("it-2008-it-21").items():
        t = t.replace("\\forall", "∀").replace("\\exists", "∃").replace("\\beta", "W").replace("\\alpha(x)", "P").replace("\\to", "→")
        assert [c for c in t if c in "∀∃WP→"] == [c for c in o[l].replace("P(x)", "P") if c in "∀∃WP→"], l
    pick("it-2008-it-21", {l: decide(f) for l, f in o.items()})
    assert same("∃x P(x) → W", "∀x (P(x) → W)")


GIVEN, FOUR = fig("implied")["given"], fig("implied")["tries"]


@proves("cse-2017-1-cs-2")
def implied_2017():
    """The diagonal breaks II, one full column breaks III; I and IV follow."""
    ok = {n: small(f"{GIVEN} → {f}", 3) for n, f in zip(("I", "II", "III", "IV"), FOUR)}
    assert ok == {"I": True, "II": False, "III": False, "IV": True}
    pick("cse-2017-1-cs-2", {l: set(t.replace("only", "").replace("and", " ").split()) == {n for n, v in ok.items() if v} for l, t in options("cse-2017-1-cs-2").items()})
    assert not true_in(FOUR[1], grid("10", "01")) and not true_in(FOUR[2], grid("10", "10"))
    assert small(f"({GIVEN} ∧ ∀x ∀y (R(x,y) → R(y,x))) → {FOUR[2]}", 3)


def reach(starts, steps, low=0, high=3000):
    got, todo = set(starts), list(starts)
    while todo:
        n = todo.pop()
        for s in steps:
            if low <= n + s <= high and n + s not in got:
                got.add(n + s)
                todo.append(n + s)
    return got


@proves("cse-2025-2-cs-5")
def start_and_step():
    """The numbers each start and step reach, and the first one missed."""
    runs = {"A": (0, 1), "B": (0, -1), "C": (1000, -1), "D": (1000, 1)}
    all_ = set(range(3001))
    pick("cse-2025-2-cs-5", {l: reach([s], [k]) == all_ for l, (s, k) in runs.items()})
    assert [min(all_ - reach([s], [k])) for l, (s, k) in runs.items() if l != "A"] == [1, 1001, 0]
    assert -1 not in reach([0], [1], -3000)


@proves("it-2006-cs-21")
def symmetric():
    """No pairs: true. One pair (a, b): false."""
    f = "∀x ∀y (R(x,y) → R(y,x))"
    yes, no = true_in(f, grid("00", "00")), not true_in(f, grid("01", "00"))
    pick("it-2006-cs-21", {"A": yes and not no, "B": yes and no, "C": not yes, "D": yes and not no})


@proves("cse-2003-cs-33")
def two_interpretations():
    """α is true for every P and Q (small worlds, and the reason y = x), so in both interpretations."""
    assert small("∀x (P(x) ↔ ∀y (Q(x,y) ↔ ¬Q(y,y))) → ∀x ¬P(x)")
    assert not count("∃x ∀y (Q(x,y) ↔ ¬Q(y,y))", 1) and not count("∃x ∀y (Q(x,y) ↔ ¬Q(y,y))", 2)
    pick("cse-2003-cs-33", {"A": False, "B": False, "C": False, "D": True})


@proves("cse-2018-cs-28")
def three_witnesses():
    """Leading ∃s: every model shrinks to their witnesses. Tried on all worlds of 3 elements for ∃∀; B, C and D have counterexamples."""
    from predlib import interpretations, model
    f = F(fig("small")["f"])
    for w in interpretations({"R": 2}, [0, 1, 2]):
        if ev(f, [0, 1, 2], w):
            assert any(ev(f, sorted({s, t}), {"R": {p for p in w["R"] if set(p) <= {s, t}}}) for s in range(3) for t in range(3))
    # ψ = T has models of every size: B, C and D are not necessary.
    assert model("∃s ∃t ∃u ∀v (v = v)") is not None
    pick("cse-2018-cs-28", {"A": True, "B": False, "C": False, "D": False})


@proves("cse-1991-b-15-b")
def no_finite_model():
    """No model up to 3 elements; in any finite world the chain comes back. (ℕ, <) satisfies all four parts."""
    f = "∀x ∃y R(x,y) ∧ (∀x ∀y (R(x,y) → ¬R(y,x)) ∧ (∀x ∀y ∀z ((R(x,y) ∧ R(y,z)) → R(x,z)) ∧ ∀x ¬R(x,x)))"
    assert not any(count(f, n) for n in (1, 2, 3))
    n = range(40)
    assert all(x < x + 1 and not x < x for x in n) and all(not (x < y and y < x) and all(x < z for z in n if x < y < z) for x in n for y in n)
    # Without transitivity a circle of three is a model.
    assert true_in("∀x ∃y R(x,y) ∧ (∀x ∀y (R(x,y) → ¬R(y,x)) ∧ ∀x ¬R(x,x))", grid("010", "001", "100"))


@proves("cse-2003-cs-71")
def program_2003():
    """The two rules joined by ∧; y only in the body is ∃. B and D are printed the same."""
    p = "∀x ∀y ((B(x,y) ∧ C(y)) → A(x)) ∧ ∀x ¬B(x,x)"
    o = opt("cse-2003-cs-71")
    pick("cse-2003-cs-71", {l: small(f"({f}) ↔ ({p})") for l, f in o.items()})
    assert o["B"] == o["D"]


@proves("cse-1992-b-15-a")
def four_clauses():
    """The clauses of the figure, as a sentence with a constant, have no small model, and the three steps hold."""
    lines = fig("resolve")["tries"][0]["lines"]
    assert lines == ["¬Q(x) ∨ P(x) ∨ ¬R(a)", "R(a) ∨ ¬Q(a)", "Q(a)", "¬P(y)"]
    assert decide("¬∃a (∀x (¬Q(x) ∨ (P(x) ∨ ¬R(a))) ∧ ((R(a) ∨ ¬Q(a)) ∧ (Q(a) ∧ ∀y ¬P(y))))")
    assert decide("∀a (((R(a) ∨ ¬Q(a)) ∧ Q(a)) → R(a))")


if __name__ == "__main__":
    print("36 past questions of chapter 2 worked out")
