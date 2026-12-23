"""Chapter 7: every trick is shown to work where the lesson says so, and to fail where it says so."""
import json
import os
import re
import sys
from itertools import product

sys.path.insert(0, os.path.dirname(__file__))
from _lib07 import PDA, cfg_to_pda, counts, generates, nfa_accepts, pumps, same, to_empty, triples, unfold, useful, words
from _machines07 import *
from _tricks import finish, proves
from toclib import ROOT

with open(os.path.join(ROOT, "src/gate/questions.json"), encoding="utf-8") as f:
    _q = json.load(f)
BANK = {q["id"]: q for q in (_q if isinstance(_q, list) else _q["questions"])}
key = lambda i: BANK[i]["answer"]
rev = lambda w: w[::-1]
flip = lambda w, s="01": w.translate(str.maketrans(s, s[::-1]))
ab = lambda ok, s="ab": lambda w: (c := counts(w, s)) is not None and bool(ok(*c))
anbn = ab(lambda n, m: n == m >= 1)
even_mirror = lambda w: len(w) % 2 == 0 and w == rev(w)
P = lambda moves, start, finals=("f",), by="final": PDA(moves, start, "Z", finals, by)
STORE = [("p", c, "", "p", c) for c in "ab"]
MATCH = [("m", c, c, "m", "") for c in "ab"] + [("m", "", "Z", "f", "Z")]
STEP = [("p", "", "", "m", "")]
# a^n b^m: store, match, and then one ending. `match` needs no signal, so these machines guess when the a's end.
CORE = [("p", "a", "", "p", "X"), ("p", "", "", "q", ""), ("q", "b", "X", "q", "")]
EQUAL, MORE_A = [("q", "", "Z", "f", "Z")], [("q", "", "X", "f", "X")]
MORE_B = [("q", "b", "Z", "f", "Z"), ("f", "b", "Z", "f", "Z")]


def classes(ok, sigma, n, tails):
    """Prefixes up to length n that some ending tells apart: a DFA needs at least this many states."""
    return len({tuple(ok(w + t) for t in tails) for w in words(sigma, n)})


# ── Lesson 1: read and run ───────────────────────────────────────────────────

@proves("trick-length")
def parity():
    """Store and match only: odd strings are always rejected. A move that skips a letter lets odd strings in."""
    assert not any(WWR.accepts(w) for w in words("ab", 9) if len(w) % 2)
    assert len("babbaab") == 7 and not WWR.accepts("babbaab")
    skip = P(STORE + STEP + [("p", c, "", "m", "") for c in "ab"] + MATCH, "p")
    assert any(skip.accepts(w) for w in words("ab", 5) if len(w) % 2)


@proves("trick-last-arrow")
def last_arrow():
    """Z before the accepting state means equal, X means more a's. It misleads with a drain, or with a second accepting state."""
    same(P(CORE + EQUAL, "p"), ab(lambda n, m: n == m), "ab", 9)
    same(P(CORE + MORE_A, "p"), ab(lambda n, m: n > m), "ab", 9)
    drain = P(CORE + [("q", "", "X", "f", ""), ("f", "", "X", "f", ""), ("f", "", "Z", "f", ""), *[("q", "", "Z", "f", "")]], "p", (), "empty")
    assert drain.accepts("aab") and drain.accepts("ab")  # Z goes last in both, although aab is not equal
    second = PDA(ANBN.moves, "q0", "Z", ("q0", "q2"))
    assert second.accepts("aaa") and not ANBN.accepts("aaa")


@proves("trick-pops-z")
def pops_z():
    """No move removes Z: nothing is accepted by empty stack. A move that does is not enough: it must be reached."""
    for m in (ANBN, WWR, WCWR, P(CORE + MORE_B, "p")):
        assert not any(x == "Z" and "Z" not in y for _, _, x, _, y in m.moves) and not m.language(7, "abc", "empty")
    lonely = PDA([*ANBN.moves, ("nowhere", "c", "Z", "nowhere", "")], "q0", "Z", ("q2",))
    assert not lonely.language(6, "abc", "empty")


@proves("trick-half")
def half():
    """Half the length counts a^n b^m; not when the order is free or a letter is required."""
    for n in range(60):
        assert sum(m <= n - m for m in range(n + 1)) == n // 2 + 1
        assert sum(m < n - m for m in range(n + 1)) == (n + 1) // 2
        assert sum(m <= n - m for m in range(1, n + 1)) == n // 2
    assert (9 // 2 + 1, 10 // 2, 10 // 2 + 1, 11 // 2) == (5, 5, 6, 5)
    assert sum(w.count("b") <= w.count("a") for w in words("ab", 4) if len(w) == 4) != 4 // 2 + 1



def _fits(m, w, places):
    """Is there an accepting run whose stack never has more than `places` symbols?"""
    seen, todo = {(m.start, 0, m.bottom)}, [(m.start, 0, m.bottom)]
    while todo:
        c = todo.pop()
        if m.done(c, w):
            return True
        for _, d in m.next(c, w):
            if len(d[2]) <= places and d not in seen:
                seen.add(d)
                todo.append(d)
    return False


def fixed_and_growing():
    """A fixed limit keeps only small n. Half the length plus one keeps the whole of a^n b^n, which is not regular."""
    for w in words("ab", 10):
        assert _fits(ANBN, w, 4) == (anbn(w) and len(w) <= 6)
        assert _fits(ANBN, w, len(w) // 2 + 1) == anbn(w)
    assert classes(anbn, "ab", 6, ["b" * k for k in range(8)]) >= 7


proves("trick-fixed-limit", "cse-2002-a-7")(fixed_and_growing)
assert key("cse-2002-a-7") == "B"


@proves("it-2004-it-40")
def middle_is_a():
    """One stack symbol: only the length and the middle letter count. With two symbols aab is rejected."""
    opts = {o["l"]: o["t"] for o in BANK["it-2004-it-40"]["options"]}
    assert [l for l, w in opts.items() if not (len(w) % 2 and w[len(w) // 2] == "a")] == [key("it-2004-it-40")]
    same(IT04_40, lambda w: len(w) % 2 == 1 and w[len(w) // 2] == "a", "ab", 9)
    two = PDA([("s", "a", "", "s", "a"), ("s", "b", "", "s", "b"), ("s", "a", "", "f", ""), ("f", "a", "a", "f", ""), ("f", "b", "b", "f", "")], "s", "", ("f",), "both")
    assert IT04_40.accepts("aab") and not two.accepts("aab")


@proves("cse-2015-1-cs-51")
def reverse_and_flip():
    """Five letters after six: the sixth is skipped. Six letters after six: nothing is skipped."""
    given = "101100"
    ends = {n: [t for t in map("".join, product("01", repeat=n)) if Y15_51.accepts(given + t)] for n in (5, 6)}
    assert ends[5] == [flip(rev(given[:5]))] == ["10010"] and rev("10110") == "01101"
    assert ends[6] == [flip(rev(given))] == ["110010"]
    assert next(o["t"] for o in BANK["cse-2015-1-cs-51"]["options"] if o["l"] == key("cse-2015-1-cs-51")) == "10010"


@proves("cse-2023-cs-30")
def test_epsilon():
    """ε is rejected, and B, C, D contain it. With one more ε-move on the bottom ε gets in."""
    claims = {"A": ab(lambda m, n: 1 <= m and n < m), "B": ab(lambda m, n: n <= m), "C": ab(lambda m, n: True), "D": ab(lambda m, n: not m or not n)}
    assert not Y23_30.accepts("") and [l for l, c in claims.items() if not c("")] == [key("cse-2023-cs-30")]
    more = PDA([*Y23_30.moves, ("s", "", "Z", "q", "")], "s", "Z", (), "empty")
    assert more.accepts("")
    # b, then aab, would settle the other three: they answer differently.
    assert len({(claims[l]("b"), claims[l]("aab")) for l in "BCD"}) == 3


@proves("cse-2016-1-cs-43")
def competing_moves():
    """a is accepted and no moves compete. A machine that guesses can still have a deterministic language."""
    assert Y16_43.accepts("a") and Y16_43.deterministic() and key("cse-2016-1-cs-43") == "D"
    guess = P(CORE + EQUAL, "p")
    assert not guess.deterministic() and ANBN.deterministic()
    assert guess.language(9) - {""} == ANBN.language(9)


@proves("it-2006-cs-33")
def weights():
    """Every accepted string adds up to 0 with a = 2, b = c = -1. abb adds up to 0 and is rejected."""
    total = lambda w: 2 * w.count("a") - w.count("b") - w.count("c")
    assert all(total(w) == 0 for w in IT06_33.language(8, "abc"))
    assert total("abb") == 0 and not IT06_33.accepts("abb") and IT06_33.accepts("abc")


@proves("cse-1998-b-65-a", "cse-1998-b-65-b")
def corrected_rule():
    """With X on top the machine checks blocks. As printed only ε and 01 work, and 1010 gets stuck."""
    assert Y98_INTENDED.accepts("1010") and Y98_INTENDED.accepts("110110" + "1010")
    assert Y98_PRINTED.language(10) == {"", "01"} and not Y98_PRINTED.accepts("1010")
    assert not list(Y98_PRINTED.next(("q0", 1, "XZ"), "10"))
    up = {q: {len(y) - len(x) for p, a, x, _, y in Y98_INTENDED.moves if p == q and a == "1"} for q in ("q0", "q1")}
    assert up == {"q0": {1}, "q1": {-1}}


@proves("it-2005-cs-38")
def laziest():
    """No moves: {ε} and nothing. With a, Z/Z for every letter L(P) is everything."""
    none = PDA([], "q", "Z", ("q",))
    assert none.language(4, "ab") == {""} and not none.language(4, "ab", "empty")
    loop = PDA([("q", c, "Z", "q", "Z") for c in "ab"], "q", "Z", ("q",))
    assert loop.language(6, "ab") == set(words("ab", 6))


def starts_another(L):
    return any(w[:i] in L for w in L for i in range(len(w)))


@proves("cse-1999-a-6", "trick-prefix")
def by_empty_stack():
    """Every deterministic machine that empties its stack accepts no string that starts another; one that guesses can."""
    pops = [("", ), ("Z",), ("ZZ",)]
    options = [(q, y[0]) for q in "pq" for y in pops]
    # every deterministic machine over {a} with two states and one stack symbol: per state one a-move, or one ε-move, or none
    per_state = [None, *[("a", *o) for o in options], *[("", *o) for o in options]]
    for one, two in product(per_state, repeat=2):
        moves = [(p, m[0], "Z", m[1], m[2]) for p, m in zip("pq", (one, two)) if m]
        d = PDA(moves, "p", "Z", (), "empty")
        assert d.deterministic() and not starts_another(d.language(4, "a"))
    guess = PDA([("p", "a", "Z", "p", "Z"), ("p", "a", "Z", "p", "")], "p", "Z", (), "empty")
    assert guess.language(7) == {"a" * n for n in range(1, 8)} and starts_another(guess.language(4))
    final = PDA([("p", "a", "Z", "p", "Z")], "p", "Z", ("p",))
    assert final.deterministic() and final.language(6) == set(words("a", 6))
    for m in (ANBN, WWR, Y16_43):  # and machines that may guess can always be rebuilt
        assert to_empty(m).language(6, m.sigma) == m.language(6, m.sigma)


@proves("cse-2021-1-cs-51")
def below_half():
    """m < n and n + m = 100: 50 strings. With equality 51."""
    assert sum(m < 100 - m for m in range(101)) == 50 == key("cse-2021-1-cs-51")
    assert sum(m <= 100 - m for m in range(101)) == 51


# ── Lesson 2: design ─────────────────────────────────────────────────────────

def pushes(ks, extra=0):
    """0^n 1^m: each 0 pushes one of ks; `extra` free 1s are allowed at the end."""
    mv = [("p", "0", "", "p", "X" * k) for k in ks] + [("p", "", "", "q", ""), ("q", "1", "X", "q", ""), ("q", "", "Z", "f0", "Z")]
    mv += [(f"f{i}", "1", "Z", f"f{i + 1}", "Z") for i in range(extra)]
    return P(mv, "p", tuple(f"f{i}" for i in range(extra + 1)))


@proves("trick-one-zero", "cse-2000-b-8-b")
def one_zero():
    """The values at n = 1 are the pushes. With a constant added, three pushes accept 00111111, and one free 1 is right."""
    for p, q in ((p, q) for q in range(1, 4) for p in range(q + 1)):
        at_one = [m for m in range(q + 1) if p <= m <= q]
        same(pushes(at_one), ab(lambda n, m: p * n <= m <= q * n, "01"), "01", 8)
    want = ab(lambda n, m: n <= m <= 2 * n + 1, "01")
    assert [m for m in range(9) if want("0" + "1" * m)] == [1, 2, 3]
    assert pushes([1, 2, 3]).accepts("00111111") and not want("00111111")
    same(pushes([1, 2], 1), want, "01", 9)


@proves("trick-middle-arrow", "cse-1996-b-61")
def middle_arrow():
    """What the arrow reads gives even, odd or marked. With one stack symbol for both letters it does not give a mirror."""
    same(P(STORE + STEP + MATCH, "p"), even_mirror, "ab", 9)
    same(P(STORE + [("p", c, "", "m", "") for c in "ab"] + MATCH, "p"), lambda w: len(w) % 2 == 1 and w == rev(w), "ab", 9)
    same(P(STORE + [("p", "c", "", "m", "")] + MATCH, "p"), lambda w: w.count("c") == 1 and len(w) % 2 == 1 and w == rev(w) and w[len(w) // 2] == "c", "abc", 7)
    blind = P([("p", c, "", "p", "X") for c in "ab"] + STEP + [("m", c, "X", "m", "") for c in "ab"] + [("m", "", "Z", "f", "Z")], "p")
    assert blind.accepts("aabb") and not even_mirror("aabb")
    # 1996: store, or pop just past the middle. Both blanks are needed, and an even palindrome has equal letters in the middle.
    same(Y96_FULL, lambda w: w and even_mirror(w), "ab", 9)
    assert all(w[len(w) // 2 - 1] == w[len(w) // 2] for w in words("ab", 9) if w and even_mirror(w))
    assert key("cse-1996-b-61") == "(3) {(q1, aa), (q2, ε)}; (4) {(q1, bb), (q2, ε)}"


@proves("trick-split")
def split():
    """n ≠ m from two endings. Two ≠ joined by "and": the machine that guesses one of them accepts abbcc."""
    same(P(CORE + MORE_A + MORE_B, "p"), ab(lambda n, m: n != m), "ab", 9)
    either = lambda w: ab(lambda i, j, k: i != j or j != k, "abc")(w)
    both = ab(lambda i, j, k: i != j and j != k, "abc")
    ij = [("s", "", "Z", "p", "Z"), *CORE, *MORE_A, *MORE_B, ("f", "c", "", "g", ""), ("g", "c", "", "g", "")]
    jk = [("s", "", "Z", "A", "Z"), ("A", "a", "Z", "A", "Z"), ("A", "", "Z", "P", "Z"), ("P", "b", "", "P", "X"), ("P", "", "", "Q", ""), ("Q", "c", "X", "Q", ""),
          ("Q", "", "X", "F", "X"), ("Q", "c", "Z", "F", "Z"), ("F", "c", "Z", "F", "Z")]
    m = P(ij + jk, "s", ("f", "g", "F"))
    same(m, either, "abc", 7)
    assert m.accepts("abbcc") and not both("abbcc")


@proves("trick-weights")
def weights_any_order():
    """a = 2, b = -1 adds up to 0 exactly when #b = 2#a. Brackets add up to 0 too soon: )( ."""
    double = P([("p", "a", "Z", "p", "AAZ"), ("p", "a", "A", "p", "AAA"), ("p", "a", "B", "h", ""), ("h", "", "B", "p", ""), ("h", "", "Z", "p", "AZ"),
                ("p", "b", "Z", "p", "BZ"), ("p", "b", "B", "p", "BB"), ("p", "b", "A", "p", ""), ("p", "", "Z", "f", "Z")], "p")
    same(double, lambda w: 2 * w.count("a") - w.count("b") == 0, "ab", 9)
    brackets = P([("p", "(", "", "p", "X"), ("p", ")", "X", "p", ""), ("p", "", "Z", "f", "Z")], "p")
    assert ")(".count("(") - ")(".count(")") == 0 and not brackets.accepts(")(") and brackets.accepts("()")


@proves("trick-arcs")
def arcs():
    """Nested and side by side work. Crossing pairs cannot be pumped, but one crossing equation has a machine."""
    order = "abcd"
    nested = P([("a", "a", "", "a", "X"), ("a", "b", "X", "b", "YX"), ("b", "b", "Y", "b", "YY"), ("b", "c", "Y", "c", ""), ("c", "c", "Y", "c", ""),
                ("c", "d", "X", "d", ""), ("d", "d", "X", "d", ""), ("d", "", "Z", "f", "Z")], "a")
    beside = P([("a", "a", "", "a", "X"), ("a", "b", "X", "b", ""), ("b", "b", "X", "b", ""), ("b", "c", "Z", "c", "YZ"), ("c", "c", "Y", "c", "YY"),
                ("c", "d", "Y", "d", ""), ("d", "d", "Y", "d", ""), ("d", "", "Z", "f", "Z")], "a")
    one = P([("a", "a", "", "a", "X"), ("a", "", "", "b", ""), ("b", "b", "", "b", "X"), ("b", "", "", "c", ""), ("c", "c", "X", "c", ""), ("c", "", "", "d", ""),
             ("d", "d", "X", "d", ""), ("d", "", "Z", "f", "Z")], "a")
    crossing = ab(lambda i, j, k, l: i == k >= 1 and j == l >= 1, order)
    sum_rule = ab(lambda i, j, k, l: i + j == k + l, order)
    for e in product(range(5), repeat=4):
        w = "".join(c * n for c, n in zip(order, e))
        i, j, k, l = e
        assert nested.accepts(w) == (i == l >= 1 and j == k >= 1), w
        assert beside.accepts(w) == (i == j >= 1 and k == l >= 1), w
        assert one.accepts(w) == sum_rule(w) == (i + j == k + l), w
    for p in range(1, 6):
        assert pumps(crossing, "a" * p + "b" * p + "c" * p + "d" * p, p) is None
    assert pumps(sum_rule, "aabbccdd", 3)


@proves("trick-or-and")
def or_and():
    """"and" on one block leaves a^n b^n c^n, which cannot be pumped. One after the other works."""
    both = ab(lambda i, j, k: i == j == k, "abc")
    for p in range(1, 7):
        assert pumps(both, "a" * p + "b" * p + "c" * p, p) is None
    beside = P([("a", "a", "", "a", "X"), ("a", "", "", "b", ""), ("b", "b", "X", "b", ""), ("b", "", "Z", "c", "Z"), ("c", "c", "", "c", "X"), ("c", "", "", "d", ""),
                ("d", "d", "X", "d", ""), ("d", "", "Z", "f", "Z")], "a")
    for i, j, k, l in product(range(4), repeat=4):
        assert beside.accepts("a" * i + "b" * j + "c" * k + "d" * l) == (i == j and k == l)


@proves("cse-2001-b-54")
def push_the_ratio():
    """Two per a is right for a^n c b^2n. For a^2n c b^3n it accepts aacbbbb and rejects aacbbb."""
    same(Y01_54, lambda w: bool(re.fullmatch("a+cb*", w)) and w.count("b") == 2 * w.count("a"), "abc", 8)
    assert Y01_54.accepts("aacbbbb") and not Y01_54.accepts("aacbbb")


@proves("cse-2000-b-8-a")
def copy_the_edges():
    """The same edges for 0 as for 1. When 1 answers 0, the pop edges need the other letter."""
    same(Y00_8A, lambda w: w == "" or w.count("2") == 1 and w.split("2")[1] == rev(w.split("2")[0]), "012", 7)
    swap = PDA([m if m[0] == "q0" else (m[0], flip(m[1]), *m[2:]) for m in Y00_8A.moves], "q0", "", (), "empty")
    same(swap, lambda w: w == "" or w.count("2") == 1 and w.split("2")[1] == flip(rev(w.split("2")[0])), "012", 7)
    assert not Y00_8A.accepts("021") and swap.accepts("021")


# ── Lesson 3: grammar and machine ────────────────────────────────────────────

@proves("trick-steps")
def steps():
    """Moves = derivation steps + letters with one state; two more with a start and an end state."""
    g = {"S": ["aSb", "ab"]}
    small = cfg_to_pda(g, "S")
    big = PDA([("i", "", "$", "q", "S$"), *small.moves, ("q", "", "$", "f", "")], "i", "$", ("f",), "both")
    for n in range(1, 6):
        w = "a" * n + "b" * n  # n derivation steps, one tree
        assert len(small.search(w)[0]) == n + len(w) and len(big.search(w)[0]) == n + len(w) + 2
    assert len(small.search("aabb")[0]) == 6 and len(big.search("aabb")[0]) == 8


@proves("trick-useful")
def ends_of_names():
    """Useful names end where a pop arrives; the construction still writes all 5 rules for p and X."""
    m = PDA([("p", "a", "Z", "p", "XZ"), ("p", "a", "X", "p", "XX"), ("p", "b", "X", "q", ""), ("q", "b", "X", "q", ""), ("q", "", "Z", "q", "")], "p", "Z", (), "empty")
    entered = {r for _, _, _, r, y in m.moves if not y}
    g = triples(m)
    u = useful(g)
    assert all(v[2] in entered for v in u if v != "S") and entered == {"q"}
    count = lambda h: sum(len(rs) for v, rs in h.items() if v[:2] == ("p", "X"))
    assert (count(g), count(u)) == (5, 2)


# ── Lesson 4: deterministic ──────────────────────────────────────────────────
# Used as theorems, with their proofs or sources in the lesson: NFA = DFA, NTM = DTM, one tape = many tapes,
# and no DPDA accepts w w^R or {a^i b^j c^k : i = j or j = k}.

@proves("trick-pda-row", "cse-1992-a-2-xx")
def size_is_not_power():
    """Third letter from the end is a: an NFA with 4 states, no DFA with fewer than 8."""
    arrows = [(0, "a", 0), (0, "b", 0), (0, "a", 1), *[(i, c, i + 1) for i in (1, 2) for c in "ab"]]
    ok = lambda w: len(w) >= 3 and w[-3] == "a"
    assert all(nfa_accepts(0, arrows, lambda s: s == 3, w) == ok(w) for w in words("ab", 8))
    assert classes(ok, "ab", 5, list(words("ab", 3))) == 8
    assert key("cse-1992-a-2-xx") == ["A", "C"]


@proves("cse-1994-a-16")
def one_machine():
    """One guessing PDA for a^n b^n has a deterministic equal."""
    guess = P(CORE + EQUAL, "p")
    exact = PDA([*ANBN.moves], "q0", "Z", ("q2",))
    assert not guess.deterministic() and exact.deterministic() and guess.language(10) - {""} == exact.language(10)
    assert key("cse-1994-a-16") == "C"


@proves("cse-1998-a-11")
def fixed_limit():
    """With a fixed limit a guessing PDA unfolds into a finite automaton, so both kinds accept regular languages."""
    for places in range(2, 6):
        seen, arrows = unfold(WWR, places)
        assert len(seen) < 200
        for w in words("ab", 7):
            assert nfa_accepts(("p", "Z"), arrows, lambda c: c[0] == "f", w) == _fits(WWR, w, places)
    assert key("cse-1998-a-11") == "B"


@proves("cse-2005-cs-54")
def proper_subset():
    """With proper subset the finite pair leaves C and D. With ⊆ it removes nothing."""
    options = {"A": ("<", "<"), "B": ("<", "="), "C": ("=", "="), "D": ("=", "<")}
    assert [k for k, (f, _) in options.items() if f == "="] == ["C", "D"]
    assert [k for k, v in options.items() if v == ("=", "<")] == [key("cse-2005-cs-54")]
    one = {1, 2}
    assert one <= set(one) and not one < set(one)


@proves("cse-2009-cs-16", "cse-2025-2-cs-14", "cse-2011-cs-8")
def one_language():
    """Every deterministic machine is a PDA as it stands. a^n b^n: a DPDA, and more classes than any fixed DFA."""
    assert isinstance(ANBN, PDA) and ANBN.deterministic()
    same(ANBN, anbn, "ab", 9)
    sizes = [classes(anbn, "ab", n, ["b" * k for k in range(n + 2)]) for n in range(2, 8)]
    assert sizes == sorted(set(sizes))
    assert (key("cse-2009-cs-16"), key("cse-2025-2-cs-14"), key("cse-2011-cs-8")) == ("D", "A", "B")


@proves("it-2004-it-9")
def regular_only():
    """A DFA is a DPDA that never touches its stack."""
    dfa = {(0, "a"): 1, (0, "b"): 0, (1, "a"): 0, (1, "b"): 1}
    m = PDA([(p, c, "Z", q, "Z") for (p, c), q in dfa.items()], 0, "Z", (1,))
    assert m.deterministic() and key("it-2004-it-9") == "C"
    same(m, lambda w: w.count("a") % 2 == 1, "ab", 8)


@proves("cse-1997-a-46")
def mark_inside():
    """A mark that w cannot hold is a signal. If w may hold c, switching at the first c rejects ccc."""
    assert WCWR.deterministic() and WCWR.accepts("abcba")
    first_c = P([("p", c, "", "p", c) for c in "ab"] + [("p", "c", "", "m", "")] + [("m", c, c, "m", "") for c in "abc"] + [("m", "", "Z", "f", "Z")], "p")
    assert "ccc" == "c" + "c" + rev("c") and not first_c.accepts("ccc")
    assert key("cse-1997-a-46") == "A"


@proves("cse-2005-cs-57")
def copy_with_mark():
    """w#w^R has a DPDA. w#w cannot be pumped, mark or no mark."""
    ok = lambda w: w.count("#") == 1 and w.split("#")[0] == w.split("#")[1]
    for p in range(1, 5):
        half = "0" * p + "1" * p
        assert pumps(ok, half + "#" + half, p) is None
    assert WCWR.deterministic() and not WCWR.accepts("abcab") and key("cse-2005-cs-57") == "B"


@proves("cse-2007-cs-30")
def third_block():
    """0^i 2 1^i has a DPDA (ch07_pyqs.py). A third equal block cannot be pumped."""
    ok = lambda w: (m := re.fullmatch("(0*)2(1*)2(0*)", w)) is not None and len({len(g) for g in m.groups()}) == 1
    for p in range(1, 6):
        assert pumps(ok, "0" * p + "2" + "1" * p + "2" + "0" * p, p) is None
    assert key("cse-2007-cs-30") == "B"


@proves("cse-2014-3-cs-36")
def one_letter():
    """Over one letter w w^R is even length: two states are enough."""
    even = {w + rev(w) for w in words("0", 6)}
    assert even == {"0" * n for n in range(0, 13, 2)}
    assert classes(lambda w: len(w) % 2 == 0, "0", 8, ["", "0"]) == 2 and key("cse-2014-3-cs-36") == "C"


@proves("trick-two-futures", "it-2006-cs-31")
def futures():
    """After aa, one more a has two uses in w w^R. In a^n b^n or a^n c^2n (or c^n) the next letter decides: no clash."""
    after = {(q, st) for q, i, st in WWR.search("aab")[1] if i == 2}
    assert ("p", "aaZ") in after and ("m", "aaZ") in after  # the same stack, once to store and once to match
    for each in (1, 2):
        cs = [("p", "c", "X", "c", ""), ("c", "c", "X", "c", "")] if each == 1 else [("p", "c", "X", "o", "X"), ("o", "c", "X", "c", ""), ("c", "c", "X", "o", "X")]
        m = P([("p", "a", "Z", "p", "XZ"), ("p", "a", "X", "p", "XX"), ("p", "b", "X", "b", ""), ("b", "b", "X", "b", ""), ("b", "", "Z", "f", "Z"), *cs, ("c", "", "Z", "f", "Z")], "p")
        assert m.deterministic()
        same(m, lambda w: (c := counts(w, "abc")) is not None and c[0] >= 1 and c[1:] in ([c[0], 0], [0, each * c[0]]), "abc", 8)
    assert key("it-2006-cs-31") == "B"


def ll1(g, start):
    """Is this grammar LL(1)? FIRST and FOLLOW, one letter ahead."""
    first = {v: set() for v in g}
    follow = {v: set() for v in g}
    follow[start].add("$")

    def of(s):
        out = set()
        for c in s:
            f = first[c] if c in g else {c}
            out |= f - {""}
            if "" not in f:
                return out
        return out | {""}
    for _ in range(20):
        for v, rs in g.items():
            for r in rs:
                first[v] |= of(r)
                for i, c in enumerate(r):
                    if c in g:
                        rest = of(r[i + 1:])
                        follow[c] |= (rest - {""}) | (follow[v] if "" in rest else set())
    for v, rs in g.items():
        sets = [(of(r) - {""}) | (follow[v] if "" in of(r) else set()) for r in rs]
        if any(sets[i] & sets[j] for i in range(len(sets)) for j in range(i)):
            return False
    return True


@proves("trick-first-letter", "cse-2020-cs-10")
def evidence():
    """The grammars the lesson calls LL(1) are; S → Sa | a is not, although a+ has an LL(1) grammar."""
    assert ll1({"S": ["aSb", ""]}, "S") and ll1({"S": ["aSa", "bSb", "c"]}, "S") and ll1({"S": ["(S)S", ""]}, "S")
    left, right = {"S": ["Sa", "a"]}, {"S": ["aT"], "T": ["aT", ""]}
    assert not ll1(left, "S") and ll1(right, "S") and not ll1({"S": ["A", "B"], "A": ["aA", ""], "B": ["aBb", "ab"]}, "S")
    assert {w for w in words("a", 7) if generates(right, "S", w)} == {"a" * n for n in range(1, 8)}
    assert Y16_43.deterministic() and key("cse-2020-cs-10") == "C"


import ch07_examples  # noqa: E402,F401  proves the folded examples

finish("07-pushdown-automata")
