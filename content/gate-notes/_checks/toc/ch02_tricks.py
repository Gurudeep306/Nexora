"""Chapter 2: every trick works where it says, and fails where it says."""
import os
import random
import sys
from itertools import permutations, product
from math import gcd

sys.path.insert(0, os.path.dirname(__file__))
import _examples02  # noqa: F401  (proves the folded examples)
from _tricks import finish, proves
from toclib import Fsm, agree, dfa, equal, product_of, smallest, witness, words

B, AB = "01", "ab"
size = lambda alphabet, rule, **k: len(smallest(alphabet, rule, **k).delta)
val = lambda w: int(w or "0", 2)
at = lambda m, w: next(iter(m.run(w)))
one = lambda rule, n=40: size("a", lambda s: rule(len(s)), look=n, verify=2 * n)


def does_nothing(m, block):
    return all(at(Fsm(m.alphabet, q, m.accept, m.delta), block) == q for q in m.delta)


# ── Lesson 1 ────────────────────────────────────────────────────────────────
three = dfa(AB, "s", {"t"}, {"s": "r t", "t": "t s", "r": "s r"})  # it-2006-cs-3
evens = dfa(B, "E", {"E"}, {"E": "E O", "O": "O E"})


@proves("trick-no-op", "it-2006-cs-3")
def delete_what_does_nothing():
    """Striking out a block that returns every state changes no verdict; one that returns only the start does."""
    assert does_nothing(three, "aa") and does_nothing(three, "bb")
    for w in words(AB, 9):
        assert three.accepts(w) == three.accepts(w.replace("aa", "")) == three.accepts(w.replace("bb", ""))
    assert [at(three, "ba"[:i]) for i in range(3)] == ["s", "t", "t"] and "abbaba".replace("bb", "").replace("aa", "") == "ba"
    assert [at(three, "bab"[:i]) for i in range(4)] == ["s", "t", "t", "s"] and "aabb".replace("aa", "").replace("bb", "") == ""
    assert does_nothing(evens, "0") and does_nothing(evens, "11") and not evens.accepts("1") and not evens.accepts("11010")
    # Only the start comes back on "ab" here, and cutting it in the middle changes the verdict.
    m = dfa(AB, "p", {"p"}, {"p": "q r", "q": "r p", "r": "r r"})
    assert at(m, "ab") == "p" and not does_nothing(m, "ab") and m.accepts("aabb".replace("ab", "")) != m.accepts("aabb")


ends00 = dfa(B, "q0", {"q2"}, {"q0": "q1 q0", "q1": "q2 q0", "q2": "q2 q0"})


@proves("kill-options", "cse-2009-cs-41")
def short_strings_kill_options():
    """The strings named leave one option, and stopping one symbol early leaves two."""
    options = {"A": lambda w: w != "", "B": lambda w: w.endswith("0"), "C": lambda w: w.endswith("00"), "D": lambda w: "00" in w}
    left = lambda tried: [l for l, r in options.items() if all(r(w) == ends00.accepts(w) for w in tried)]
    assert left(["0", "00", "001"]) == ["C"] and left(["0", "00"]) == ["C", "D"]
    assert left(["", "0", "1", "00"]) == ["C", "D"]


@proves("trick-exit", "cse-2025-1-cs-40")
def look_at_the_arrows_out():
    """A single accepting state that loops on every symbol: accepted strings stay accepted. Otherwise not."""
    m = dfa(AB, "q0", {"q3"}, {"q0": "q0 q1", "q1": "q2 q1", "q2": "q0 q3", "q3": "q2 q1"})
    assert next(w for w in words(AB, 5) if m.accepts(w)) == "bab" and not m.accepts("")
    options = {"A": lambda w: w.count("b") % 2 == 0, "B": lambda w: "bab" in w, "C": lambda w: w.endswith("bab"), "D": lambda w: "aba" not in w}
    assert [l for l, r in options.items() if equal(m, smallest(AB, r))] == ["C"] and options["A"]("") and options["D"]("")
    for w in words(B, 4, 1):
        for rule, stays in ((lambda s: w in s, True), (lambda s: s.startswith(w), True), (lambda s: s.endswith(w), False)):
            m = smallest(B, rule)
            (q,) = m.accept
            assert all(m.delta[q][c] == {q} for c in B) == stays
    # The same loop does not name the pattern: "contains", "starts with" and "length at least" all have it.
    m = smallest(B, lambda s: len(s) >= 2)
    (q,) = m.accept
    assert all(m.delta[q][c] == {q} for c in B)


@proves("cse-2004-cs-86")
def empty_string_first():
    """The two strings named leave option A."""
    m = dfa("10", "q0", {"q0"}, {"q0": "q1 p0", "q1": "q2 p1", "q2": "q0 p2", "p0": "p1 q0", "p1": "p2 q1", "p2": "p0 q2"})
    n = lambda w, c, k, r=0: w.count(c) % k == r
    options = {"A": lambda w: n(w, "1", 3) and n(w, "0", 2), "B": lambda w: n(w, "1", 2, 1) and n(w, "0", 2), "C": lambda w: n(w, "1", 2) and n(w, "0", 2, 1), "D": lambda w: n(w, "1", 2) and n(w, "0", 3)}
    assert m.accepts("") and [l for l, r in options.items() if r("")] == ["A", "D"]
    assert not m.accepts("11") and options["D"]("11") and not options["A"]("11")


@proves("it-2007-cs-47")
def every_arrow_crosses():
    """All arrows cross between the halves, so only the length counts; with one symbol staying, only the other counts."""
    m = dfa("xy", "s0", {"s1", "s3"}, {"s0": "s1 s3", "s1": "s0 s2", "s2": "s3 s1", "s3": "s2 s0"})
    assert all((t in m.accept) != (q in m.accept) for q, row in m.delta.items() for ts in row.values() for t in ts)
    agree(m, lambda w: len(w) % 2 == 1)
    agree(m, lambda w: (w.count("x") % 2 == 0) != (w.count("y") % 2 == 0))
    stay = dfa("xy", "s0", {"s1", "s2"}, {"s0": "s1 s3", "s1": "s0 s2", "s2": "s3 s1", "s3": "s2 s0"})
    agree(stay, lambda w: w.count("x") % 2 == 1)


@proves("cse-2005-cs-53")
def one_string_per_option():
    """Each string named goes against exactly the option it removes; the empty string goes against the key."""
    m = dfa(AB, "q0", {"q3"}, {"q0": "q1 q0", "q1": "q4 q2", "q2": "q4 q3", "q3": "q1 q3", "q4": "q4 q4"})
    runs = lambda w: [len(x) for x in w.split("a")[1:]]
    options = {"A": lambda w: all(r == 2 for r in runs(w)), "B": lambda w: all(r >= 2 for r in runs(w)), "C": lambda w: "abb" in w, "D": lambda w: "aa" not in w}
    for w, out in (("abbb", "A"), ("abba", "C"), ("ab", "D")):
        assert options[out](w) != m.accepts(w) and options["B"](w) == m.accepts(w)
    for w in ("", "bb"):
        assert options["B"](w) and not m.accepts(w)


@proves("count-free", "cse-2003-cs-50", "cse-2021-2-cs-17")
def count_the_smaller_side():
    """Accepted + rejected = all. Both past questions, and both places where the short cut breaks."""
    for w in ("11", "001", "010"):
        m = smallest(B, lambda s: w in s)
        for n in range(1, 9):
            assert m.count(n) == 2 ** n - m.complement().count(n)
    assert smallest(B, lambda s: "11" in s).count(4) == 16 - 8
    fixed = [w for w in words(B, 7, 7) if w[0] == w[3] == w[6] == "1"]
    assert len(fixed) == 16 and sum("001" in w for w in fixed) == 16 - 3 * 3 == 7
    assert all(("001" in w) == ("00" in (w[1:3], w[4:6])) for w in fixed)
    # 010 reaches across the fixed 1: some strings hold it, and neither gap decides alone.
    has = {(w[1:3], w[4:6]): "010" in w for w in fixed}
    gaps = ["00", "01", "10", "11"]
    assert any(has[g, h] and not all(has[g, x] for x in gaps) and not all(has[x, h] for x in gaps) for g in gaps for h in gaps)
    m = dfa(B, "s", {"f"}, {"s": "u l", "u": "ur lr", "l": "ur lr", "ur": "f f", "lr": "f f", "f": "f f"})
    assert all(m.accepts(w) == (len(w) >= 3) for w in words(B, 9)) and m.count(8) == 256
    # A missing arrow is a rejected path that no accepting state shows.
    part = Fsm(B, "p", {"q"}, {"p": {"1": {"q"}}, "q": {"0": {"q"}, "1": {"q"}}})
    assert part.count(3) == 4


@proves("trick-fibonacci")
def add_the_last_two():
    """No 11: each count is the sum of the two before. With 111 it takes three, with three letters another rule."""
    f = lambda alphabet, bad, n: sum(bad not in w for w in words(alphabet, n, n))
    no11 = [f(B, "11", n) for n in range(10)]
    assert no11[:7] == [1, 2, 3, 5, 8, 13, 21] and all(no11[n] == no11[n - 1] + no11[n - 2] for n in range(2, 10))
    no00 = [f(B, "00", n) for n in range(10)]
    assert no00 == no11
    no111 = [f(B, "111", n) for n in range(10)]
    assert no111[3] == 7 != no111[2] + no111[1] == 6 and all(no111[n] == no111[n - 1] + no111[n - 2] + no111[n - 3] for n in range(3, 10))
    assert [f(B, "01", n) for n in range(6)] == [1, 2, 3, 4, 5, 6]


@proves("trick-long-enough")
def how_long_to_test():
    """Complete DFAs with m and n states that agree up to length m + n - 2 are equal. Checked on 40,000 random pairs, and the limit is reached."""
    rnd = random.Random(2)
    make = lambda n: Fsm(B, 0, {q for q in range(n) if rnd.random() < 0.5}, {q: {c: {rnd.randrange(n)} for c in B} for q in range(n)})
    longest = {}
    for _ in range(40000):
        m, n = rnd.randint(1, 4), rnd.randint(1, 4)
        w = witness(make(m), make(n))
        if w is not None:
            assert len(w) <= m + n - 2
            longest[m, n] = max(longest.get((m, n), 0), len(w))
    assert longest[2, 2] == 2 and longest[1, 2] == 1
    d2, d3 = smallest("a", lambda w: len(w) % 2 == 0), smallest("a", lambda w: len(w) % 3 == 0)
    assert witness(d2, d3) == "aa"
    # Missing arrows are a hidden state, so the count of states is one too small.
    p = Fsm("a", 0, {0, 1}, {0: {"a": {1}}, 1: {}})
    q = Fsm("a", 0, {0}, {0: {"a": {0}}})
    assert len(witness(p, q)) == 2 > 2 + 1 - 2


@proves("cse-2026-2-cs-37")
def blocks_of_one_length():
    """The two lists of blocks, and the pair {0}, {00} where 'nothing in common' misleads."""
    d1 = Fsm(B, "s", {"s"}, {"s": {"0": "m", "1": "r"}, "m": {"0": "t", "1": "f"}, "t": {"0": "s", "1": "s"}, "f": {"0": "s"}, "r": {"0": "l"}, "l": {"1": "s"}})
    d2 = Fsm(B, "s", {"s"}, {"s": {"0": "u", "1": "v"}, "u": {"1": "x"}, "x": {"1": "s"}, "v": {"1": "xw", "0": "w"}, "w": {"0": "s"}})
    b1, b2 = ({w for w in words(B, 3, 1) if d.accepts(w)} for d in (d1, d2))
    assert b1 == {"000", "001", "010", "101"} and b2 == {"011", "100", "110", "111"}
    x, y = smallest("0", lambda w: True), smallest("0", lambda w: len(w) % 2 == 0)
    assert x.accepts("00") and y.accepts("00")


@proves("trick-same-machine")
def machines_and_languages():
    """n^(nk) * 2^n machines with named states and a fixed start; far fewer languages."""
    def machines(n, alphabet):
        cells = [(q, c) for q in range(n) for c in alphabet]
        for targets in product(range(n), repeat=len(cells)):
            for ring in product((0, 1), repeat=n):
                yield tuple(targets), ring, Fsm(alphabet, 0, {q for q in range(n) if ring[q]}, {q: {c: {targets[cells.index((q, c))]} for c in alphabet} for q in range(n)})
    for n, alphabet in ((1, "a"), (2, "a"), (3, "a"), (1, AB), (2, AB)):
        all_ = list(machines(n, alphabet))
        assert len(all_) == n ** (n * len(alphabet)) * 2 ** n
    two = list(machines(2, AB))
    assert len(two) == 64 and sum(sum(r) == 1 for _, r, _ in two) == 32 and sum(r[0] for _, r, _ in two) == 32
    # m + n - 2 = 2 symbols are enough to tell 2-state machines apart.
    assert len({tuple(m.accepts(w) for w in words(AB, 2)) for _, _, m in two}) == 26


# ── Lesson 2 ────────────────────────────────────────────────────────────────
@proves("trick-add-parts")
def fixed_start_then_the_rest():
    """|u| + the states of the rest (dead state counted once), and the case where the rest comes back to the start."""
    rests = {"even length": lambda s: len(s) % 2 == 0, "ends in b": lambda s: s.endswith("b"), "anything": lambda s: True, "no aa": lambda s: "aa" not in s}
    for u in words(AB, 3, 1):
        for name, r in rests.items():
            rest = size(AB, r)
            dead = 0 if name == "no aa" else 1
            assert size(AB, lambda s: s.startswith(u) and r(s[len(u):]), look=5) == len(u) + rest + dead, (u, name)
    assert size(AB, lambda s: s.startswith("ab") and len(s) % 2 == 0) == 5
    back = lambda s: s == "b" + "ab" * (len(s) // 2)
    assert size(AB, lambda s: s == "ab" * (len(s) // 2)) == 3 and size(AB, back) == 3


@proves("trick-land-on", "cse-2001-b-53-a", "cse-2021-1-cs-38")
def where_an_arrow_can_land():
    """In 'ends with w' an arrow on c lands on a prefix ending in c, or on the empty one; the longest that fits."""
    for w in words(B, 4, 1):
        name = [w[:i] for i in range(len(w) + 1)]
        longest = lambda s: max((p for p in name if s.endswith(p)), key=len)
        m = Fsm(B, "", {w}, {p: {c: {longest(p + c)} for c in B} for p in name})
        agree(m, lambda s: s.endswith(w), 7)
        assert all(t == "" or t[-1] == c for p in name for c in B for t in m.delta[p][c])
        assert all(longest(p + c) == max((q for q in name if q == "" or (p + c).endswith(q)), key=len) for p in name for c in B)
    m = smallest(AB, lambda s: "baab" in s)
    assert m.run("bab") == m.run("b") and m.run("baaa") == m.run("") and len(m.delta) == 5
    assert m.run("baaba") == m.run("baab") != m.run("a")
    chain = {"q0": "q1 q0", "q1": "q1 q2", "q2": "q1 q3"}
    opt = {l: dfa(B, "q0", {"q3"}, {**chain, "q3": x}) for l, x in {"A": "q1 q3", "B": "q3 q3", "C": "q1 q2", "D": "q1 q0"}.items()}
    assert opt["A"].accepts("0111") and opt["B"].accepts("0111") and opt["C"].accepts("01111") and not opt["C"].accepts("0111")
    assert [l for l in opt if not opt[l].accepts("0110")] == ["A", "C", "D"]


@proves("trick-several-endings", "cse-1998-a-40")
def count_the_different_prefixes():
    """Different starts of the endings: never too few, exact when the endings finish differently, too many for 01 and 11."""
    for a, b in product(words(B, 3, 1), repeat=2):
        if a < b:
            names = {x[:i] for x in (a, b) for i in range(len(x) + 1)}
            n = size(B, lambda s: s.endswith(a) or s.endswith(b))
            assert n <= len(names)
            assert n == len(names) or a[-1] == b[-1] or len(a) == len(b) == 1
    n = lambda a, b: size(B, lambda s: s.endswith(a) or s.endswith(b))
    assert n("00", "11") == n("01", "10") == 5 and n("01", "11") == 3
    assert size(B, lambda s: len(s) >= 2 and s[-1] == "1") == 3


@proves("cse-2015-2-cs-53")
def star_in_front_or_behind():
    """(0+1)*10 takes 3 states and 10(0+1)* takes 4."""
    assert size(B, lambda s: s.endswith("10")) == 3 and size(B, lambda s: s.startswith("10")) == 4


@proves("trick-01-10")
def switches_come_back():
    """As many 01 as 10 is the same as equal first and last symbol, or empty. Not true for 00 and 11, nor for three letters."""
    for w in words(B, 11):
        assert (w.count("01") == w.count("10")) == (w == "" or w[0] == w[-1])
    assert size(B, lambda w: w.count("01") == w.count("10")) == 5
    pairs = lambda w, x: sum(w[i:i + 2] == x for i in range(len(w) - 1))
    assert pairs("0010", "00") != pairs("0010", "11") and "0010"[0] == "0010"[-1]
    assert "0120".count("01") == 1 and "0120".count("10") == 0


@proves("trick-copies")
def several_copies():
    """At least t copies of w (they may overlap): t|w| + 1 states. Exactly t: the next copy is the dead state, (t + 1)|w| + 1."""
    copies = lambda s, w: sum(s.startswith(w, i) for i in range(len(s)))
    for w in words(B, 3, 1):
        for t in (1, 2):
            look = (t + 1) * len(w)
            assert size(B, lambda s: copies(s, w) >= t, look=min(look, 7), verify=11) == t * len(w) + 1, (w, t)
            assert size(B, lambda s: copies(s, w) == t, look=min(look, 8), verify=11) == (t + 1) * len(w) + 1, (w, t)
    assert size(B, lambda s: copies(s, "01") >= 3, look=6) == 7 and size(B, lambda s: copies(s, "01") == 1) == 5


@proves("trick-runs", "cse-2023-cs-53", "cse-2000-b-7-a", "cse-1993-ii-c-27")
def limits_on_runs():
    """At most k in a row: k + 2 for one symbol, sk + 2 when all s symbols are limited."""
    for k in range(1, 5):
        assert size(AB, lambda s: "a" * (k + 1) not in s) == k + 2
        assert size(AB, lambda s: s.count("a") <= k) == k + 2
        for alphabet in (AB, "abc"):
            if k <= 2 or alphabet == AB:
                assert size(alphabet, lambda s: all(c * (k + 1) not in s for c in alphabet), look=k + 1, verify=k + 4) == len(alphabet) * k + 2
    m = smallest(AB, lambda s: "bbb" not in s)
    assert m.run("bba") == m.run("") and len(m.accept) == 3
    m = smallest(AB, lambda s: s.count("b") <= 2)
    assert all(m.run("b" * i + "a") == m.run("b" * i) for i in range(4))
    assert size(B, lambda s: "00" not in s) == 3 and size(B, lambda s: "000" not in s and "111" not in s) == 6
    # Runs of exactly 2 are another question: a run of one may not end the string.
    m = smallest(AB, lambda s: all(len(r) in (0, 2) for r in s.split("b")))
    assert len(m.delta) == 4 and len(m.accept) == 2


@proves("cse-2015-3-cs-18")
def complement_costs_nothing():
    """Same size for a complete DFA; a left-out dead state shows up in the complement."""
    for w in words(B, 4, 1):
        assert size(B, lambda s: w in s) == size(B, lambda s: w not in s) == len(w) + 1
    m = smallest(B, lambda s: s.startswith("01"))
    useful = [q for q in m.delta if any(Fsm(B, q, m.accept, m.delta).accepts(w) for w in words(B, 4))]
    assert len(useful) == 3 and m.complement().size() == 4


@proves("cse-2012-cs-46")
def names_end_in_the_symbol():
    """Only option D lands every arrow on a state ending in its symbol; a remainder machine need not."""
    options = {
        "A": {"00": {"1": "00", "0": "01"}, "01": {"1": "11"}, "10": {"0": "00"}, "11": {"0": "10"}},
        "B": {"00": {"0": "01", "1": "q"}, "01": {"1": "01"}, "10": {"0": "11"}, "11": {"0": "01"}},
        "C": {"00": {"1": "01", "0": "q"}, "01": {"1": "01"}, "10": {"0": "10"}, "11": {"0": "01"}},
        "D": {"00": {"1": "01", "0": "q"}, "01": {"1": "11"}, "10": {"0": "00"}, "11": {"0": "10"}},
    }
    fits = lambda o: all(t == "q" or t[-1] == c for row in o.values() for c, t in row.items())
    assert [l for l, o in options.items() if fits(o)] == ["D"]
    assert options["A"]["00"]["1"] == "00" and options["B"]["00"]["0"] == "01" and options["C"]["11"]["0"] == "01"


@proves("trick-free-test", "cse-2017-2-cs-25")
def length_first_then_one():
    """Tests at fixed places: one more state for 'at least n', none for 'exactly n'."""
    for n in range(2, 6):
        for places in [(k,) for k in range(n)] + [(i, j) for i in range(n) for j in range(i + 1, n)]:
            ok = lambda s: all(s[k] == "a" for k in places)
            assert size(AB, lambda s: len(s) >= n and ok(s), look=n) == (n + 1) + 1
            assert size(AB, lambda s: len(s) == n and ok(s), look=n) == n + 2
    assert size(AB, lambda s: len(s) >= 6 and s[2] == "a", look=6) == 8 == size(AB, lambda s: len(s) == 6 and s[2] == "a", look=6)
    # A place counted from the end is not a fixed place when the length is open.
    assert size(AB, lambda s: len(s) >= 3 and s[-3] == "a") == 8


@proves("trick-factors", "cse-2016-2-cs-16")
def factors_without_a_star():
    """m whole-alphabet factors without a star: at least m with a star somewhere, exactly m without."""
    for m in range(1, 5):
        assert size(B, lambda s: len(s) >= m) == m + 1 and size(B, lambda s: len(s) == m, look=6) == m + 2
    assert size(B, lambda s: s[-2:-1] == "1") == 4


@proves("trick-longest", "cse-1999-a-4")
def longest_string():
    """A finite language whose longest string has n symbols needs at least n + 2 states; not so for infinite ones."""
    rnd = random.Random(5)
    pool = list(words(AB, 4))
    for _ in range(300):
        some = set(rnd.sample(pool, rnd.randint(1, 6)))
        assert size(AB, lambda s: s in some, look=5, verify=6) >= max(map(len, some)) + 2
    assert size(AB, lambda s: s in ("ab", "bba")) == 6 >= 5
    assert size(AB, lambda s: len(s) >= 3) == 4
    for n in range(1, 4):
        assert size(B, lambda s: len(s) == n) == n + 2
    assert 2 * 1 + 1 == 1 + 2 and 2 * 2 + 1 != 2 + 2


@proves("cse-2002-a-38", "cse-2011-cs-42")
def multiples_and_positive_multiples():
    """n states with length 0 allowed, n + 1 without; the options of 2011 at n = 1."""
    for n in range(1, 8):
        assert one(lambda x: x % n == 0) == n and one(lambda x: x > 0 and x % n == 0) == n + 1
    assert (1 + 1, 2 ** (1 + 1)) == (2, 4)


@proves("trick-live-parts")
def multiply_the_live_parts():
    """Limits on two symbols joined by 'and': multiply the states that are not dead, then add one dead state if any limit had one."""
    rules = {"exactly": lambda x, n: x == n, "at least": lambda x, n: x >= n, "at most": lambda x, n: x <= n}
    for (p, f), (q, g) in product(rules.items(), repeat=2):
        for i, j in product(range(1, 4), repeat=2):
            dead = p != "at least" or q != "at least"
            assert size(AB, lambda s: f(s.count("a"), i) and g(s.count("b"), j), look=6, verify=8) == (i + 1) * (j + 1) + dead, (p, i, q, j)
    f = lambda op: size(AB, lambda s: op(s.count("a") == 2, s.count("b") == 1), look=5)
    assert f(lambda x, y: x and y) == 3 * 2 + 1 == 7 and size(AB, lambda s: s.count("a") == 2) * size(AB, lambda s: s.count("b") == 1) == 12
    assert f(lambda x, y: x or y) == 12


@proves("trick-one-number", "cse-2007-cs-29", "cse-2001-a-30")
def can_one_number_decide():
    """Two symbols, two remainders: m * n. A joined count is one remainder; one symbol gives the lcm."""
    for m, n in product(range(2, 5), repeat=2):
        grid = Fsm(AB, (0, 0), {(0, 0)}, {(i, j): {"a": {((i + 1) % m, j)}, "b": {(i, (j + 1) % n)}} for i in range(m) for j in range(n)})
        assert grid.size() == m * n
    for n in range(2, 5):
        assert size(AB, lambda s: len(s) % n == 0) == n
        assert size(AB, lambda s: (s.count("a") - s.count("b")) % n == 0) == n
        assert size(AB, lambda s: (s.count("a") + 2 * s.count("b")) % n == 0) == n
    assert 3 * 5 == 15 and 6 * 8 == 48 and one(lambda x: x % 6 == 0 and x % 8 == 0) == 24
    assert size(AB, lambda s: s.count("a") % 2 == s.count("b") % 2) == 2


@proves("trick-verdict-row", "cse-2020-cs-51")
def the_row_of_verdicts():
    """Conditions on remainders of one count: the states are the shortest repeat of the row of verdicts."""
    period = lambda row: next(p for p in range(1, len(row) + 1) if all(row[i] == row[i % p] for i in range(len(row))))
    for m, n in product(range(2, 7), repeat=2):
        for rule in (lambda x: x % m == 0 and x % n == 0, lambda x: x % m == 0 or x % n == 0, lambda x: x % m == 0 and x % n != 0):
            assert one(rule) == period([rule(x) for x in range(2 * m * n)])
    assert [int(x % 2 == 0 and x % 3 != 0) for x in range(6)] == [0, 0, 1, 0, 1, 0] and one(lambda x: x % 2 == 0 and x % 3 != 0) == 6
    assert one(lambda x: x % 2 == 0 or x % 4 == 0) == 2
    # A limit breaks the pattern at the start: 0 1 0 1 ... after one odd entry.
    assert one(lambda x: x > 0 and x % 2 == 0) == 3 and [int(x > 0 and x % 2 == 0) for x in range(6)] == [0, 0, 1, 0, 1, 0]


@proves("cse-2001-b-53-b", "cse-1997-b-65")
def draw_the_grid():
    """The corner opposite the start, three corners for 'or', and the check with aa and bbb."""
    sq = lambda acc: Fsm(AB, (0, 0), acc, {(i, j): {"a": {(1 - i, j)}, "b": {(i, 1 - j)}} for i in (0, 1) for j in (0, 1)})
    agree(sq({(1, 1)}), lambda s: s.count("a") % 2 == 1 and s.count("b") % 2 == 1)
    agree(sq({(1, 1), (0, 1), (1, 0)}), lambda s: s.count("a") % 2 == 1 or s.count("b") % 2 == 1)
    assert sq({(1, 1)}).size() == sq({(1, 1), (0, 1), (1, 0)}).size() == 4
    m = Fsm(AB, (0, 0), {(0, 0)}, {(i, j): {"a": {(1 - i, j)}, "b": {(i, (j + 1) % 3)}} for i in range(2) for j in range(3)})
    agree(m, lambda s: s.count("a") % 2 == 0 and s.count("b") % 3 == 0)
    assert m.size() == 6 and does_nothing(m, "aa") and does_nothing(m, "bbb")
    assert size(AB, lambda s: s.count("a") == 2 and s.count("b") % 3 == 0) == 3 * 3 + 1


@proves("trick-count-table", "cse-1998-a-57")
def fill_the_table_by_counting():
    """Counting 0 .. n-1 round and round, b per row, is the remainder table in base b. Read backwards it is not."""
    for base in (2, 3, 4):
        for n in range(2, 12):
            digits = [str(d) for d in range(base)]
            rows = {r: {d: {(base * r + int(d)) % n} for d in digits} for r in range(n)}
            flat = [next(iter(rows[r][d])) for r in range(n) for d in digits]
            assert flat == [i % n for i in range(n * base)]
            agree(Fsm(digits, 0, {0}, rows), lambda w: int(w or "0", base) % n == 0, 5)
    assert [i % 5 for i in range(10)] == [0, 1, 2, 3, 4, 0, 1, 2, 3, 4]
    five = Fsm(B, 0, {0}, {r: {d: {(2 * r + int(d)) % 5} for d in B} for r in range(5)})
    six = Fsm(B, 0, {0}, {r: {d: {(2 * r + int(d)) % 6} for d in B} for r in range(6)})
    assert five.size() == 5 and six.size() == 4
    back = lambda n: next(w for w in words(B, 8) if (val(w[::-1]) % n == 0) != (val(w) % n == 0))
    assert back(5) and back(6) == "011"


@proves("cse-2006-cs-30")
def remainders_are_regular():
    """35 remainders decide the language; 'as many 0s as 1s' keeps needing new states."""
    m = Fsm(B, 0, {r for r in range(35) if r % 5 == 2 and r % 7 == 4}, {r: {d: {(2 * r + int(d)) % 35} for d in B} for r in range(35)})
    agree(m, lambda w: val(w) % 5 == 2 and val(w) % 7 == 4)
    same = lambda w: w.count("0") == w.count("1")
    for i, j in product(range(12), repeat=2):
        assert same("0" * i + "1" * i) and (i == j or not same("0" * j + "1" * i))


@proves("trick-common-factor", "cse-2006-cs-34")
def take_out_the_common_factor():
    """Blocks dp and dq: d * F + d + 1 states with F = pq - p - q, unless one block divides the other."""
    made = lambda x, p, q: any((x - p * i) % q == 0 for i in range(x // p + 1))
    for d, p, q in product(range(1, 4), range(2, 6), range(3, 7)):
        if p < q and gcd(p, q) == 1:
            assert one(lambda x: made(x, d * p, d * q), 80) == d * (p * q - p - q) + d + 1
    assert one(lambda x: made(x, 4, 6)) == 2 * 1 + 2 + 1 == 5 and 4 * 6 - 4 - 6 + 2 == 16
    assert one(lambda x: made(x, 3, 5)) == 3 * 5 - 3 - 5 + 2 == 9
    assert one(lambda x: made(x, 3, 6)) == 3


@proves("trick-undo", "cse-2025-2-cs-50", "cse-2019-cs-48")
def count_the_values_you_reach():
    """Symbols that can be undone: one state per value reached. Otherwise values that cannot reach the goal share a dead state."""
    def reach(n, symbols, start, step):
        seen, todo = {start}, [start]
        while todo:
            v = todo.pop()
            for c in symbols:
                t = step(v, c)
                if t not in seen:
                    seen.add(t)
                    todo.append(t)
        return seen

    def machine(symbols, start, goal, step):
        vals = reach(None, symbols, start, step)
        return Fsm(symbols, start, {goal}, {v: {c: {step(v, c)} for c in symbols} for v in vals})
    for p in (3, 5, 7):
        for symbols in ([1, 2], [2, 3], [1, 2, 4]):
            use = [c for c in symbols if c % p]
            m = machine(use, 1, 1, lambda v, c: v * c % p)
            assert m.size() == len(m.delta)
    times = lambda n: (lambda v, c: v * c % n)
    assert machine([1, 2, 3, 4], 1, 2, times(7)).size() == 6 and [pow(3, k, 7) for k in range(6)] == [1, 3, 2, 6, 4, 5]
    assert machine([1, 2, 4], 1, 2, times(7)).size() == 3
    m = machine([1, 2, 3], 1, 1, times(4))
    assert len(m.delta) == 4 and m.size() == 3
    comp = lambda f, g: tuple(f[x] for x in g)
    for n in (2, 3):
        ident = tuple(range(n))
        bij, every = list(permutations(ident)), list(product(ident, repeat=n))
        assert machine(bij, ident, ident, comp).size() == len(bij) and machine(every, ident, ident, comp).size() == len(bij) + 1


@proves("trick-floor")
def shortest_string_is_a_floor():
    """Shortest accepted string of length n: at least n + 1 states. Checked on random machines; it is only a floor."""
    rnd = random.Random(9)
    for _ in range(5000):
        n = rnd.randint(1, 5)
        m = Fsm(AB, 0, {q for q in range(n) if rnd.random() < 0.3}, {q: {c: {rnd.randrange(n)} for c in AB} for q in range(n)})
        w = next((w for w in words(AB, 5) if m.accepts(w)), None)
        if w is not None:
            assert n >= len(w) + 1
    assert size(AB, lambda s: s.count("a") % 3 == 2 and s.count("b") % 2 == 1) == 6 and next(len(w) for w in words(AB, 5) if w.count("a") % 3 == 2 and w.count("b") % 2 == 1) == 3
    assert size(AB, lambda s: s.count("a") % 5 == 0) == 5


finish("02-finite-automata")
