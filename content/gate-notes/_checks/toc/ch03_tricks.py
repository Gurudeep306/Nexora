"""Chapter 3: every trick is proved, where it works and where it is said to fail. The folded examples are in _ch03_examples.py."""
from itertools import combinations, product as cross
import os
import random
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _lib03 import *  # noqa: F403,E402
from _tricks import finish, proves  # noqa: E402
import _ch03_examples  # noqa: E402,F401
from ch03_pyqs import recovered_2007  # noqa: E402

random.seed(33)
AB, B = "ab", "01"
key = lambda qid: BANK[qid]["answer"]
short = lambda m, w: nfa_accepts(m, w)
lang = lambda m, upto=6: {w for w in words(m.alphabet, upto) if nfa_accepts(m, w)}


def as_nfa(d):
    return NFA(d.start, d.finals, {k: {t} for k, t in d.moves.items()}, d.alphabet)


def any_nfa(n, alphabet=AB, eps=0.0):
    row = {(s, c): {t for t in range(n) if random.random() < (eps if c == "" else 0.4)} for s in range(n) for c in (*alphabet, "")}
    return NFA(0, {s for s in range(n) if random.random() < 0.5}, row, alphabet)


def any_dfa(n, alphabet=AB):
    return DFA(0, {s for s in range(n) if random.random() < 0.5}, {(s, c): random.randrange(n) for s in range(n) for c in alphabet}, alphabet)


def least(alphabet, rule, look=4):
    """States of the minimal DFA of a rule given in words: count the different futures."""
    tails = list(words(alphabet, look))
    return len({tuple(bool(rule(w + t)) for t in tails) for w in words(alphabet, look + 1)})


def same_lang(a, b):
    return not product(subset(a)[1], subset(b)[1], lambda p, q: p != q)[1].finals


def crossed(pairs, rule):
    """No two pairs may share a state (Birget): every string is in, and each two pairs have a cross that is out."""
    return all(rule(x + y) for x, y in pairs) and all(not (rule(a + d) and rule(c + b)) for (a, b), (c, d) in combinations(pairs, 2))


def writer(rows):
    """rows: {"A": "B1 H1"}: next state and output for 0 and 1. The partitions, round by round."""
    mm = {(s, c): (x[0], x[1:]) for s, r in rows.items() for c, x in zip("01", r.split())}
    group, out = {s: tuple(mm[s, c][1] for c in "01") for s in rows}, []
    while not out or len(set(group.values())) > len(out[-1]):
        ids = sorted(set(group.values()), key=str)
        out.append([sorted(s for s in rows if group[s] == g) for g in ids])
        group = {s: (group[s], *(group[mm[s, c][0]] for c in "01")) for s in rows}
    return mm, out


def run(mm, s, w):
    return mealy_run(mm, s, w)[1]


# ── Lesson 1 ──

@proves("trick-last-symbol")
def last_symbol():
    """Without ε, a state not entered on c is dead after ...c, on random NFAs; one ε-arrow breaks it."""
    for _ in range(200):
        m = any_nfa(4)
        for c in AB:
            entered = set().union(*(m.moves[s, c] for s in range(4)))
            assert all(live_sets(m, w + c)[-1] <= entered for w in words(AB, 4))
    m = nfa(AB, "x", "y", "x a x; x eps y")
    assert "y" in live_sets(m, "a")[-1]


@proves("trick-shortest")
def shortest_plus_one():
    """An NFA with n states accepts some string shorter than n; lengths divisible by 3 need 3 states, not 1."""
    for _ in range(300):
        n = random.randint(1, 4)
        L = lang(any_nfa(n), 4)
        assert not L or len(min(L, key=len)) + 1 <= n
    third = lambda w: len(w) % 3 == 0
    assert third("") and crossed([("a" * i, "a" * (3 - i)) for i in (1, 2, 3)], third)
    assert crossed([("011"[:i], "011"[i:]) for i in range(4)], lambda w: w.endswith("011"))


@proves("trick-middle")
def middle():
    """Loop, path, loop means "contains the path"; a start that loops only on a gives a*b."""
    for p in words(B, 3, 1):
        n = len(p)
        m = NFA(0, {n}, {}, B)
        for i, c in enumerate(p):
            m.moves.setdefault((i, c), set()).add(i + 1)
        for c in B:
            m.moves.setdefault((0, c), set()).add(0)
            m.moves.setdefault((n, c), set()).add(n)
        assert lang(m, 7) == {w for w in words(B, 7) if p in w}
    m = nfa(AB, "s", "t", "s a s; s b t")
    assert lang(m) == {w for w in words(AB, 6) if re.fullmatch("a*b", w)} and "bb" not in lang(m)


@proves("trick-no-arrow", "cse-2016-2-cs-42")
def no_arrow():
    """A symbol the start cannot read is rejected with every choice of rings; with all arrows, all-accepting gives Σ*."""
    for rings in ("", "p", "q", "p q"):
        assert not short(nfa(AB, "p", rings, "p a q"), "b")
    late = nfa(AB, "p", "p q", "p a,b q; q a q")
    assert short(late, "a") and short(late, "b") and not short(late, "ab")
    for _ in range(100):
        m = any_nfa(3)
        moves = {(s, c): m.moves[s, c] or {0} for s in range(3) for c in AB}
        assert len(lang(NFA(0, set(range(3)), moves, AB))) == 2 ** 7 - 1
    assert key("cse-2016-2-cs-42") == "B"


@proves("trick-cuts")
def cuts():
    """Pairs with a cross that is out give a true lower bound, on random NFAs; for a* both crosses are in."""
    for _ in range(150):
        n = random.randint(1, 3)
        L = lang(any_nfa(n), 6)
        pool = [(w[:i], w[i:]) for w in L if len(w) <= 3 for i in range(len(w) + 1)]
        random.shuffle(pool)
        got = []
        for p in pool:
            if crossed([*got, p], L.__contains__):
                got.append(p)
        assert len(got) <= n
    assert crossed([("", "01"), ("0", "1"), ("01", "")], lambda w: w in ("", "0", "1", "01"))
    star = lambda w: set(w) <= {"a"}
    assert not crossed([("", "a"), ("a", "")], star) and least("a", star) == 1


@proves("cse-2014-1-cs-16")
def count_arrows():
    """q3 needs a 1 with two more symbols after it, for every string up to 8; an ε-arrow q2 to q3 changes the answer."""
    arrows = "q0 0,1 q0; q0 1 q1; q1 0,1 q2; q2 1 q2; q2 0,1 q3"
    m = nfa(B, "q0", "q3", arrows)
    assert all("1" in w[:-2] for w in lang(m, 8))
    assert live_sets(m, "0011")[-1] == {"q0", "q1", "q2"} and key("cse-2014-1-cs-16") == "A"
    assert "q3" in live_sets(nfa(B, "q0", "q3", arrows + "; q2 eps q3"), "0011")[-1]


@proves("cse-2002-b-69-a")
def loop_at_start():
    """Loop at the start: ends with abb. For "starts with abb" the loop is at the end."""
    chain = "0 a 1; 1 b 2; 2 b 3"
    ends, begins = nfa(AB, "0", "3", chain + "; 0 a,b 0"), nfa(AB, "0", "3", chain + "; 3 a,b 3")
    assert lang(ends, 8) == {w for w in words(AB, 8) if w.endswith("abb")}
    assert lang(begins, 8) == {w for w in words(AB, 8) if w.startswith("abb")}


@proves("it-2008-it-36")
def contains_11():
    """Both say "contains 11". With a loop on 0 at q1, M1 accepts 101 and L2 is strictly smaller."""
    m1 = "q0 0 q0; q0 1 q1; q1 1 q2; q2 0,1 q2"
    L2 = lang(nfa(B, "0", "2", "0 0,1 0; 0 1 1; 1 1 2; 2 0,1 2"), 8)
    assert lang(nfa(B, "q0", "q2", m1 + "; q1 0 q0"), 8) == L2 == {w for w in words(B, 8) if "11" in w}
    other = lang(nfa(B, "q0", "q2", m1 + "; q1 0 q1"), 8)
    assert "101" in other and L2 < other and key("it-2008-it-36") == "A"


@proves("it-2006-cs-5")
def too_short():
    """ε kills B and D, ab kills C; the changed option passes both tests and falls on abba."""
    m = nfa(AB, "1", "4", "1 a,b 1; 1 a 2; 2 a,b 3; 3 b 4")
    assert min(map(len, lang(m))) == 3
    rx = {"A": "[ab]*a[ab]b", "B": "(abb)*", "C": "[ab]*a[ab]*b[ab]*", "D": "[ab]*"}
    out = {l for l, r in rx.items() if re.fullmatch(r, "") or re.fullmatch(r, "ab")}
    assert out == {"B", "C", "D"} and key("it-2006-cs-5") == "A"
    far = "[ab]*a[ab]b[ab]*"
    assert not re.fullmatch(far, "") and not re.fullmatch(far, "ab") and re.fullmatch(far, "abba") and not short(m, "abba")


@proves("it-2005-cs-37")
def together():
    """Y and Z are in the same reachable sets; without Z to Y on 1 the string 01 tells them apart."""
    arrows = "X 1 X; X 0 Y; X 0 Z; Y 0 Y; Y 0 Z; Z 1 Z; Z 0 X"
    m = nfa(B, "X", "Y", arrows + "; Z 1 Y")
    assert {frozenset(s) for s in subset(m)[0]} == {frozenset("X"), frozenset("YZ"), frozenset("XYZ")} and key("it-2005-cs-37") == "A"
    assert short(nfa(B, "X", "Z", arrows), "01") and not short(nfa(B, "X", "Y", arrows), "01")


@proves("cse-2003-cs-55")
def full_loop():
    """After the swap nothing is rejected; with the loop only on 0, 01 is."""
    rest = "p 0,1 q; q 0 p; p 1 r; q 0 r"
    assert len(lang(nfa(B, "p", "p q", rest + "; q 0,1 q"), 8)) == 2 ** 9 - 1 and key("cse-2003-cs-55") == "B"
    assert not short(nfa(B, "p", "p q", rest + "; q 0 q"), "01")


@proves("cse-2010-cs-41")
def put_in_n():
    """w = 0 needs 2 states and only n + 1 gives 2; at n = 3 two options meet."""
    subs = lambda w: w in ("", "0")
    assert crossed([("", "0"), ("0", "")], subs)
    f = {"A": lambda n: n - 1, "B": lambda n: n, "C": lambda n: n + 1, "D": lambda n: 2 ** (n - 1)}
    assert [l for l in f if f[l](1) == 2] == ["C"] == [key("cse-2010-cs-41")] and f["C"](3) == f["D"](3) == 4


# ── Lesson 2 ──

@proves("trick-ring")
def eps_ring():
    """Two states on an ε-ring are live together, always; with one arrow, one can be live alone."""
    for _ in range(200):
        m = any_nfa(4, eps=0.15)
        m.moves[0, ""].add(1)
        m.moves[1, ""].add(0)
        assert all((0 in s) == (1 in s) for s in subset(m)[0])
    ring = nfa(AB, "p", "r", "p eps q; q eps p; q a r")
    assert live_sets(ring, "a")[-1] == {"r"}
    assert live_sets(nfa(AB, "x", "q", "p eps q; x a q"), "a")[-1] == {"q"}


def slide_before(m):
    """No ε: δ'(q, c) = the states c enters from closure(q). Rings by closure. States nothing enters are dropped."""
    names = states_of(m)
    moves = {(s, c): {t for q in closure(m, {s}) for t in m.moves.get((q, c), ())} for s in names for c in m.alphabet}
    keep = {m.start} | set().union(*moves.values())
    return NFA(m.start, {s for s in keep if closure(m, {s}) & m.finals}, {k: t for k, t in moves.items() if k[0] in keep}, m.alphabet)


@proves("trick-once")
def slide_once():
    """Sliding only before the symbol keeps the language of 300 machines; without new rings it does not."""
    for _ in range(300):
        m = any_nfa(random.randint(1, 4), eps=0.2)
        assert same_lang(m, slide_before(m))
    m = nfa(AB, "p", "q", "p a p; p eps q")
    bad = slide_before(m)._replace(finals={"q"})
    assert short(m, "a") and not short(bad, "a")
    union = slide_before(nfa(AB, "S", "r t", "S eps p; S eps q; p a r; q b t"))
    assert set(states_of(union)) == {"S", "r", "t"} and lang(union) == {"a", "b"}


@proves("trick-lengths", "cse-2012-cs-12")
def one_letter():
    """Over {a} the length is the string; with a second letter ab and ba part, and the complement grows."""
    m = nfa("a", "1", "2", "1 a 2; 2 eps 3; 3 eps 1")
    assert [n for n in range(9) if not short(m, "a" * n)] == [0] and key("cse-2012-cs-12") == "B"
    m = m._replace(alphabet=AB)
    assert all(not short(m, w) for w in words(AB, 5) if "b" in w)
    assert short(nfa(AB, "0", "2", "0 a 1; 1 b 2"), "ab") and not short(nfa(AB, "0", "2", "0 a 1; 1 b 2"), "ba")


def joined(x, y, leave=False):
    """L(x)L(y) by ε-arrows; `leave` forgets to take the rings off x."""
    moves = {}
    for tag, m in (("x", x), ("y", y)):
        for (s, c), t in m.moves.items():
            moves.setdefault(((tag, s), c), set()).update((tag, u) for u in t)
    for f in x.finals:
        moves.setdefault((("x", f), ""), set()).add(("y", y.start))
    return NFA(("x", x.start), {("y", f) for f in y.finals} | ({("x", f) for f in x.finals} if leave else set()), moves, x.alphabet)


@proves("trick-first-part")
def first_part():
    """If ε is not in L2, the shortest string of L1 is accepted only when a ring was left behind; if ε is in L2 it always is."""
    seen = set()
    for _ in range(400):
        x, y = any_nfa(2), any_nfa(2)
        L = lang(x)
        if not L or not lang(y):
            continue
        w = min(L, key=lambda t: (len(t), t))
        eps = short(y, "")
        assert short(joined(x, y), w) == eps and short(joined(x, y, True), w)
        seen.add(eps)
    assert seen == {True, False}
    x, y = nfa(AB, "0", "1", "0 b 0; 0 a 1"), nfa(AB, "0", "1", "0 a 1; 1 b 1")
    assert not short(joined(x, y), "a") and short(joined(x, y), "aa")


@proves("cse-2017-2-cs-39")
def ring_2017():
    """q0 and q2 are one state, so aba gives {q0, q1, q2}; without q2 to q0 the answer is ∅."""
    arrows = "q0 eps q2; q0 a q1; q0 b q0; q1 eps q2; q1 a q2; q1 b q3; q3 b q2"
    m = nfa(AB, "q0", "", arrows + "; q2 eps q0")
    got = [set(s) for s in live_sets(m, "aba", "q2")]
    R = {"q0", "q2"}
    assert got == [R, {"q1"} | R, {"q3"} | R, {"q1"} | R] and key("cse-2017-2-cs-39") == "C"
    assert not live_sets(nfa(AB, "q0", "", arrows), "aba", "q2")[-1]


def looped(m):
    """ε-arrows from every ring back to the start, and nothing else."""
    moves = {k: set(t) for k, t in m.moves.items()}
    for f in m.finals:
        moves.setdefault((f, ""), set()).add(m.start)
    return m._replace(moves=moves)


@proves("cse-1996-b-60")
def star_and_empty():
    """Arrows back to the start give the star exactly when ε was in L, on random machines; b*a loses ε."""
    seen = set()
    for _ in range(200):
        m = any_nfa(3)
        L = lang(m, 5)
        star = {""}
        for _ in range(5):
            star |= {u + v for u in star for v in L if len(u + v) <= 5}
        assert (lang(looped(m), 5) == star) == ("" in L)
        seen.add("" in L)
    assert seen == {True, False}
    m = nfa("01ab", "A", "C D", "A 0,1 B; B 0,1 A; C a C; C b D; D b D; D a E; E a,b E; A eps C")
    assert short(m, "") and lang(m, 4) == {w for w in words("01ab", 4) if re.fullmatch("([01]{2})*a*b*", w)}
    assert not short(looped(nfa(AB, "0", "1", "0 b 0; 0 a 1")), "")


# ── Lesson 3 ──

@proves("trick-trap")
def accepting_trap():
    """All sets with an accepting trap are equivalent; contains ab has 4 rows but 3 states; a partial loop fails."""
    for _ in range(200):
        m = any_nfa(4)
        for c in AB:
            m.moves[3, c].add(3)
        m = m._replace(finals=m.finals | {3})
        order, d = subset(m)
        assert sum(any(3 in s for s in g) for g in rounds(d)[-1]) <= 1
    order, d = subset(nfa(AB, "p", "r", "p a,b p; p a q; q b r; r a,b r"))
    assert {"".join(sorted(s)) for s in order} == {"p", "pq", "pr", "pqr"} and size(d) == 3
    order, d = subset(nfa(AB, "p", "r", "p a,b p; p a q; q b r; r a r"))
    assert separate(d, frozenset("pr"), frozenset("pqr")) is not None


def turned(m):
    moves = {}
    for (s, c), ts in m.moves.items():
        for t in ts:
            moves.setdefault((t, c), set()).add(s)
    return moves


@proves("trick-turn-nfa")
def turn_nfa():
    """One ring: turning the arrows gives the reverse with no new state. With several rings, one of them is not enough."""
    for _ in range(200):
        m = any_nfa(random.randint(1, 4))
        f = random.randrange(4)
        one = m._replace(finals={f})
        assert lang(NFA(f, {0}, turned(one), AB), 5) == {w[::-1] for w in lang(one, 5)}
    m = nfa(AB, "0", "1 2", "0 a 1; 0 b 2")
    assert all(lang(NFA(f, {"0"}, turned(m), AB)) != {"a", "b"} for f in m.finals)
    second = nfa(AB, "0", "2", "0 a,b 0; 0 a 1; 1 a,b 2")
    assert lang(NFA("2", {"0"}, turned(second), AB)) == {w for w in words(AB, 6) if w[1:2] == "a"}


kth = lambda k, c="a": lambda w: len(w) >= k and w[-k] == c


@proves("trick-factors", "cse-2017-1-cs-22")
def count_factors():
    """k symbols from the marked one to the end: 2^k states. With a star after it, 2."""
    assert [least(AB, kth(k, "b"), k) for k in (1, 2, 3, 4)] == [2, 4, 8, 16]
    assert key("cse-2017-1-cs-22") in (4, "4")
    assert least(AB, lambda w: "b" in w) == 2


@proves("cse-1991-b-17-b")
def right_or_left():
    """Third from the right: 8 states. Third from the left: 5."""
    assert least(B, kth(3, "1")) == 8 and str(key("cse-1991-b-17-b")) == "8"
    assert least(B, lambda w: w[2:3] == "1") == 5


def chain(k):
    return nfa(AB, "0", str(k), "0 a,b 0; 0 a 1; " + "; ".join(f"{i} a,b {i + 1}" for i in range(1, k)))


@proves("trick-two-machines", "cse-2018-cs-6")
def two_machines():
    """Σ* with 2 states has m = 1. k-th from the end has n = k + 1 and m = 2^k, which passes n² only from n = 7."""
    all_ = nfa(AB, "0", "0 1", "0 a,b 0; 0 a,b 1; 1 a,b 1")
    assert nfa_size(all_) == 1
    m = {k + 1: nfa_size(chain(k)) for k in range(1, 7)}
    assert m == {k + 1: 2 ** k for k in range(1, 7)}
    assert [n for n in m if m[n] > n * n] == [7] and key("cse-2018-cs-6") == "D"
    assert m[7] == 64  # "may be larger than n²" is proved by the same machine, not broken


@proves("cse-2026-1-cs-16")
def one_number():
    """65 and 128 are above 2^6; but useless states make a DFA of any larger size for the same language."""
    assert "; ".join(o["l"] for o in BANK["cse-2026-1-cs-16"]["options"] if int(o["t"]) > 2 ** 6) == key("cse-2026-1-cs-16")
    d = dfa("a", "0", "0", "0 0")
    for total_ in (65, 128):
        big = DFA("0", {"0"}, {**d.moves, **{(i, "a"): "0" for i in range(total_ - 1)}}, "a")
        assert len(states_of(big)) == total_ and size(big) == 1


@proves("cse-2025-1-cs-18")
def may_and_must():
    """A wasteful NFA gives "may"; a^1 needs 2 NFA states, so "must have fewer" is false; the subset DFA breaks "every"."""
    assert nfa_size(nfa(AB, "0", "0 1", "0 a,b 0; 0 a,b 1; 1 a,b 1")) == 1
    assert crossed([("", "a"), ("a", "")], lambda w: w == "a")
    assert all(len(subset(any_nfa(3))[0]) <= 8 for _ in range(100)) and key("cse-2025-1-cs-18") == "D"


@proves("it-2008-it-6")
def any_nfa_or_least():
    """Σ* kills B and D, {ε, a} kills C. A smallest NFA never has more states than the minimal DFA, which is an NFA."""
    d = subset(nfa("a", "0", "0 1", "0 a 1"))[1]
    assert sum(bool(set(g) & d.finals) for g in rounds(d)[-1]) == 2 and key("it-2008-it-6") == "A"
    for _ in range(50):
        d = any_dfa(3)
        assert lang(as_nfa(d)) == {w for w in words(AB, 6) if dfa_accepts(d, w)}


@proves("cse-2001-a-6")
def small_n():
    """N = 3 kills N², N = 4 kills N!, and at N = 2 three options are equal."""
    f = lambda n: (n * n, 2 ** n, 2 * n, [1, 1, 2, 6, 24][n])
    assert f(3) == (9, 8, 6, 6) and f(4) == (16, 16, 8, 24) and f(2)[:3] == (4, 4, 4) and key("cse-2001-a-6") == "B"
    for n in (3, 4):  # and 2^N is reached
        best = 0
        while best < 2 ** n:
            best = max(best, nfa_size(any_nfa(n, "abc")))


@proves("cse-2002-b-69-b")
def first_letter_once():
    """For every pattern whose first letter is not repeated, each such letter leads to state 1; for aba it does not."""
    def goes_to(p, i):  # from "the first i letters are read", on the first letter of p
        have = p[:i] + p[0]
        return max(j for j in range(len(p) + 1) if have.endswith(p[:j]))
    for p in words(AB, 5, 1):
        if p[0] not in p[1:]:
            assert all(goes_to(p, i) == 1 for i in range(len(p) + 1))
    assert goes_to("aba", 2) == 3
    order, d = subset(nfa(AB, "0", "3", "0 a,b 0; 0 a 1; 1 b 2; 2 b 3"))
    assert len(order) == 4 and len({d.moves[s, "a"] for s in order}) == 1


# ── Lesson 4 ──

last = lambda c: lambda w: w[-1:] == c


@proves("trick-words", "cse-2015-1-cs-52")
def in_words():
    """Opposite sentences leave one state; "starts with a" and "ends with b" share ab; the union needs 2."""
    M, N = dfa(AB, "s", "t", "s t s; t t s"), dfa(AB, "s", "t", "s s t; t s t")
    assert same_words(AB, lambda w: dfa_accepts(M, w), last("a")) is None and same_words(AB, lambda w: dfa_accepts(N, w), last("b")) is None
    assert size(product(M, N, lambda p, q: p and q)[1]) == 1 and str(key("cse-2015-1-cs-52")) == "1"
    assert size(product(M, N, lambda p, q: p or q)[1]) == 2
    assert "ab"[0] == "a" and last("b")("ab")
    even, odd = dfa(AB, "0", "0", "0 1 1; 1 0 0"), dfa(AB, "0", "1", "0 1 1; 1 0 0")
    assert size(product(even, odd, lambda p, q: p and q)[1]) == 1


@proves("trick-flip-one", "it-2008-it-32")
def flip_one():
    """Every string changes its answer in a complete DFA; with a missing arrow b is rejected before and after."""
    for _ in range(100):
        d = any_dfa(4)
        assert all(dfa_accepts(d, w) != dfa_accepts(swap(d), w) for w in words(AB, 5))
    d = dfa(AB, "q0", "q2", "q0 q1 q0; q1 q1 q2; q2 q1 q0")
    new = {"A": lambda w: not w.endswith("ab"), "B": bool, "C": lambda w: "ab" not in w, "D": lambda w: re.fullmatch("b*aa*(ba)*b*", w)}
    assert dfa_accepts(d, "ab") and [l for l, f in new.items() if not f("ab")] == ["A", "C"]
    assert not dfa_accepts(d, "aba") and [l for l in "AC" if new[l]("aba")] == ["A"] == [key("it-2008-it-32")]
    for rings in ("p", "q"):
        assert not dfa_accepts(DFA("p", {rings}, {("p", "a"): "q"}, AB), "b")


@proves("trick-short-first")
def short_first():
    """b ends with b and does not contain ab. Passing the shortest strings proves nothing."""
    assert "b".endswith("b") and "ab" not in "b"
    L1, L2 = (lambda w: "a" in w), (lambda w: "a" in w and len(w) < 4)
    first = sorted(filter(L1, words(AB, 5)), key=len)
    assert all(map(L2, first[:4])) and not all(map(L2, first))


@proves("trick-sizes")
def sizes():
    """Equal languages have equal minimal sizes, on random DFAs; even and odd have the same size and differ."""
    ds = [any_dfa(3) for _ in range(120)]
    for a, b in combinations(ds, 2):
        if size(a) != size(b):
            assert product(a, b, lambda p, q: p != q)[1].finals
    even, odd = dfa("a", "0", "0", "0 1; 1 0"), dfa("a", "0", "1", "0 1; 1 0")
    assert size(even) == size(odd) == 2 and dfa_accepts(even, "") != dfa_accepts(odd, "")


@proves("cse-2008-cs-49")
def one_move():
    """The start goes on b to the only accepting pair, and only option A does so; for the union three pairs accept."""
    Y, Z = dfa(AB, "1", "2", "1 1 2; 2 2 1"), dfa(AB, "1", "2", "1 2 2; 2 1 1")
    order, d = product(Z, Y, lambda p, q: p and q)
    assert d.finals == {("2", "2")} == {d.moves[d.start, "b"]}
    rows = {o["l"]: re.search(r"→ P \| (\w) \| (\w)", o["t"]).groups() for o in BANK["cse-2008-cs-49"]["options"]}
    assert [l for l, (a, b) in rows.items() if b == "R"] == ["A"] == [key("cse-2008-cs-49")]
    assert len(product(Z, Y, lambda p, q: p or q)[1].finals) == 3


@proves("it-2007-cs-50")
def two_strings():
    """aac and abb leave only A; ab is accepted by all four options."""
    P, Q, opts = recovered_2007()
    assert dfa_accepts(P, "aac") and dfa_accepts(Q, "aac") and not dfa_accepts(Q, "abb")
    left = [l for l, m in opts.items() if short(m, "aac")]
    assert left == ["A", "C"] and [l for l in left if not short(m := opts[l], "abb")] == ["A"] == [key("it-2007-cs-50")]
    assert all(short(m, "ab") for m in opts.values())


@proves("cse-1999-b-54-b")
def one_product():
    """Strictly contained = no (yes, no) pair and some (no, yes) pair, on random DFAs; a missing arrow hides the bad pair."""
    seen = set()
    for _ in range(300):
        a, b = any_dfa(2), any_dfa(3)
        order, _d = product(a, b, lambda p, q: p)
        kinds = {(p in a.finals, q in b.finals) for p, q in order}
        A, C = ({w for w in words(AB, 6) if dfa_accepts(d, w)} for d in (a, b))
        assert ((True, False) not in kinds and (False, True) in kinds) == (A < C)
        seen.add(A < C)
    assert seen == {True, False}
    a, b = dfa("a", "0", "0", "0 0"), DFA("0", {"0"}, {}, "a")  # a* and {ε}
    pairs = {("0", "0")}  # with b's missing arrow the walk stops here, and looks contained
    assert ("0", "a") not in b.moves and all((p in a.finals) <= (q in b.finals) for p, q in pairs)
    assert product(a, b, lambda p, q: p and not q)[1].finals


# ── Lesson 5 ──

ring4 = DFA(0, {0, 2}, {(i, "a"): (i + 1) % 4 for i in range(4)}, "a")


@proves("trick-twins", "cse-2013-cs-33")
def twins():
    """Equal rows and answers are equivalent states; a ring of 4 has none and still shrinks to 2."""
    for _ in range(300):
        d = any_dfa(4)
        for p, q in combinations(range(4), 2):
            if (p in d.finals) == (q in d.finals) and all(d.moves[p, c] == d.moves[q, c] for c in AB):
                assert separate(d, p, q) is None
    assert len({ring4.moves[i, "a"] for i in range(4)}) == 4 and size(ring4) == 2
    A = dfa(B, "q0", "q2", "q0 q2 q1; q1 q2 q1; q2 q2 q2")
    assert separate(A, "q0", "q1") is None and size(A) == 2 and not dfa_accepts(A, "11") and key("cse-2013-cs-33") == "D"
    ends = dfa(AB, "P", "S", "P Q R; Q Q S; R Q R; S Q R")
    assert all(ends.moves["P", c] == ends.moves["R", c] for c in AB) and size(ends) == 3


@proves("trick-groups")
def groups():
    """States saved = Σ(g − 1), empty boxes = Σ g(g − 1)/2, on random DFAs; three equal states: 3 boxes, 2 saved."""
    seen = set()
    for _ in range(400):
        d = any_dfa(5)
        names = reachable(d)
        empty = sum(separate(d, p, q) is None for p, q in combinations(names, 2))
        g = [len(b) for b in rounds(d)[-1]]
        assert empty == sum(n * (n - 1) // 2 for n in g) and len(names) - size(d) == sum(n - 1 for n in g)
        seen |= set(g)
    assert 3 in seen


@proves("trick-count", "cse-2024-1-cs-40")
def remainders():
    """States with equal remainders are equal in both rings; one changed arrow parts 2 and 5."""
    six = DFA(0, {0, 3}, {(i, "a"): (i + 1) % 6 for i in range(6)}, "a")
    assert all((separate(six, p, q) is None) == (p % 3 == q % 3) for p, q in combinations(range(6), 2))
    rows = "1 2 4; 2 3 1; 3 1 2; 4 1 5; 5 4 {}"
    d = dfa(B, "1", "1", rows.format(1))
    mark = {"1": 0, "2": 1, "5": 1, "3": 2, "4": 2}
    assert all(mark[d.moves[s, c]] == (mark[s] + (1 if c == "0" else -1)) % 3 for s in mark for c in B)
    assert all((separate(d, p, q) is None) == (mark[p] == mark[q]) for p, q in combinations(mark, 2))
    assert key("cse-2024-1-cs-40").replace(" ", "") == "B;C"
    assert separate(dfa(B, "1", "1", rows.format(4)), "2", "5") is not None


@proves("trick-tiny", "cse-2021-2-cs-9")
def tiny():
    """The sizes of ∅, {01} and their changes; ∅ alone leaves A, C and D."""
    n = lambda S: least(B, lambda w: w in S, 5)
    assert (n(()), n(("01",)), n(("0101",))) == (1, 4, 6)
    co = lambda S: least(B, lambda w: w not in S, 5)
    empty = {"A": n(()), "B": n(("01",)), "C": co(()), "D": n(())}
    one = {"A": n(()), "B": n(("01",)), "C": co(("01",)), "D": n(("0101",))}
    assert [l for l in empty if empty[l] == 1] == ["A", "C", "D"]
    assert [l for l in empty if empty[l] == 1 and one[l] == 4] == ["C"] == [key("cse-2021-2-cs-9")]


@proves("trick-bounds")
def bounds():
    """Output rows ≤ minimal size ≤ size with equal rows merged, on random writers; the example gives 2, 4 and 3."""
    def limits(rows):
        merged = dict(rows)
        while twin := next(((p, q) for p, q in combinations(merged, 2) if merged[p] == merged[q]), None):
            p, q = twin
            del merged[q]
            merged = {s: " ".join(p + x[1:] if x[0] == q else x for x in r.split()) for s, r in merged.items()}
        return len({tuple(x[1:] for x in r.split()) for r in rows.values()}), len(writer(rows)[1][-1]), len(merged)
    for _ in range(300):
        low, true, high = limits({s: " ".join(random.choice("ABCDE") + random.choice(B) for _ in B) for s in "ABCDE"})
        assert low <= true <= high
    assert limits({"A": "B0 C0", "B": "A0 C0", "C": "D0 C1", "D": "B0 D0"}) == (2, 3, 4)


@proves("cse-2011-cs-45")
def two_tests():
    """b and bba leave only A; D itself passes every test with one state more."""
    D = dfa(AB, "p", "s t", "p s q; q t r; r r r; s s s; t t t")
    o = {"A": dfa(AB, "p", "s", "p s q; q s r; r r r; s s s"), "B": dfa(AB, "p", "q r", "p q q; q r s; r r r; s s s"),
         "C": dfa(AB, "p", "q", "p q q; q q r; r r r"), "D": dfa(AB, "p", "s", "p s q; q s q; s s s")}
    assert not dfa_accepts(D, "b") and not dfa_accepts(D, "bba")
    assert [l for l, m in o.items() if dfa_accepts(m, "b")] == ["B", "C"]
    assert [l for l, m in o.items() if not dfa_accepts(m, "b") and not dfa_accepts(m, "bba")] == ["A"] == [key("cse-2011-cs-45")]
    assert same_words(AB, lambda w: dfa_accepts(D, w), lambda w: dfa_accepts(o["A"], w)) is None and len(states_of(D)) == 5


@proves("cse-2007-cs-75")
def closed_group():
    """Accepting states that never leave the group are one state; with an arrow out, 3 states."""
    d = dfa(AB, "q0", "q1 q2", "q0 q1 q0; q1 q2 q1; q2 q1 q2; q3 q1 q2")
    assert "q3" not in reachable(d) and size(d) == 2 and key("cse-2007-cs-75") == "B"
    assert size(dfa(AB, "q0", "q1 q2", "q0 q1 q0; q1 q2 q1; q2 q0 q2")) == 3


@proves("cse-2000-a-2-8")
def unary_pairs():
    """Exactly four languages over {a} have a 2-state minimal DFA: odd, even, {ε} and a⁺."""
    found = set()
    for f in cross([0, 1], repeat=2):
        for to in cross([0, 1], repeat=2):
            d = DFA(0, {i for i in (0, 1) if f[i]}, {(0, "a"): to[0], (1, "a"): to[1]}, "a")
            if size(d) == 2:
                found.add(tuple(dfa_accepts(d, "a" * n) for n in range(6)))
    assert found == {(0, 1) * 3, (1, 0) * 3, (1, 0, 0, 0, 0, 0), (0, 1, 1, 1, 1, 1)} and key("cse-2000-a-2-8") == "D"
    assert size(dfa("a", "0", "0", "0 0")) == 1


T25 = {"A": "F0 B0", "B": "D0 C0", "C": "F0 E0", "D": "G1 A0", "E": "D0 C0", "F": "F1 B1", "G": "G0 H1", "H": "G1 A0"}
T97 = {"A": "B1 H1", "B": "F1 D1", "C": "D0 E1", "D": "C0 F1", "E": "D1 C1", "F": "C1 C1", "G": "C1 D1", "H": "C0 A1"}


@proves("cse-2025-1-cs-49")
def table_2025():
    """Twins B=E, D=H, then A=C; A and B part on 0: 5. A table without twins may still shrink."""
    mm, parts = writer(T25)
    assert T25["B"] == T25["E"] and T25["D"] == T25["H"]
    assert sorted(parts[-1]) == [["A", "C"], ["B", "E"], ["D", "H"], ["F"], ["G"]]
    assert re.match(r"5\b", str(key("cse-2025-1-cs-49")))
    assert run(mm, "F", "0") != run(mm, "D", "0") or run(mm, "F", "1") != run(mm, "D", "1")
    loop = {"A": "B0 A1", "B": "A0 B1"}
    assert loop["A"] != loop["B"] and len(writer(loop)[1][-1]) == 1


@proves("cse-1997-b-70-a", "cse-1997-b-70-b")
def table_1997():
    """No two rows are equal, yet five groups; each group's rows agree at the end, and do not after round one."""
    mm, parts = writer(T97)
    assert len(set(T97.values())) == 8 and sorted(parts[-1]) == [["A"], ["B"], ["C", "D"], ["E", "F", "G"], ["H"]]
    name = lambda g: {s: "".join(b) for b in g for s in b}
    end, first = name(parts[-1]), name(parts[0])
    row = lambda n, s: tuple((n[mm[s, c][0]], mm[s, c][1]) for c in B)
    assert all(row(end, s) == row(end, b[0]) for b in parts[-1] for s in b)
    assert first["A"] == first["F"] == first["B"] != first["C"] and row(first, "A")[0] != row(first, "F")[0]
    assert row(end, "C") == (("CD", "0"), ("EFG", "1"))


@proves("cse-1996-a-48")
def table_1996():
    """Three states; the output rows alone give 2, which is option C."""
    _, parts = writer({"A": "D0 B1", "B": "A0 C1", "C": "A0 B1", "D": "A1 C1"})
    assert len(parts[0]) == 2 and sorted(parts[-1]) == [["A"], ["B", "C"], ["D"]]
    text = {o["l"]: o["t"] for o in BANK["cse-1996-a-48"]["options"]}
    assert text[key("cse-1996-a-48")] == "3" and text["C"] == "2"


# ── Lesson 6 ──

SUB = {("borrow", "0"): ("borrow", "1"), ("borrow", "1"): ("done", "0"), ("done", "0"): ("done", "0"), ("done", "1"): ("done", "1")}
TWOS = {("Q0", "0"): ("Q0", "0"), ("Q0", "1"): ("Q1", "1"), ("Q1", "0"): ("Q1", "1"), ("Q1", "1"): ("Q1", "0")}


@proves("trick-probe", "cse-2005-cs-63")
def probe():
    """0 kills three options; a copier agrees with two's complement on 0…0 and on 1, and differs on 11."""
    for n in range(1, 7):
        for x in range(2 ** n):
            low = lambda v: "".join(str(v >> i & 1) for i in range(n))
            assert run(TWOS, "Q0", low(x)) == low(-x % 2 ** n) and run(SUB, "borrow", low(x)) == low((x - 1) % 2 ** n)
    flip = lambda w: w.translate(str.maketrans("01", "10"))
    assert run(TWOS, "Q0", "000") == "000" and flip("000") == run(SUB, "borrow", "000") == "111" and key("cse-2005-cs-63") == "B"
    assert flip("100") != run(SUB, "borrow", "100")
    assert run(TWOS, "Q0", "1") == "1" and run(TWOS, "Q0", "11") != "11"


@proves("trick-carry", "cse-1994-a-3-3")
def carries():
    """k numbers have carries 0…k−1. For a product the number of different futures keeps growing."""
    for k in range(2, 8):
        seen, todo = {0}, [0]
        for c in todo:
            for s in range(k + 1):
                if (t := (s + c) // 2) not in seen:
                    seen.add(t)
                    todo.append(t)
        assert seen == set(range(k))
    grows = [len({x * y >> n for x in range(2 ** n) for y in range(2 ** n)}) for n in (1, 2, 3, 4, 5)]
    assert all(a < b for a, b in zip(grows, grows[1:])) and grows[-1] > 32 / 2  # fed zeros, each value writes itself out
    assert key("cse-1994-a-3-3") == "True"


def first_into(moves, starts, goal, alphabet=B, upto=6):
    return next(w for w in words(alphabet, upto) if all(_go(moves, s, w) == goal for s in starts))


def _go(moves, s, w):
    for c in w:
        s = moves[s, c]
    return s


@proves("trick-backwards", "cse-1995-a-48")
def backwards():
    """The last symbol is the one that enters the target; all starts need 10, B alone needs 0."""
    ex = {(s, c): t for s, r in {"A": "AB", "B": "CB", "C": "AB"}.items() for c, t in zip(B, r)}
    assert [k for k, t in ex.items() if t == "C"] == [("B", "0")] and first_into(ex, "ABC", "C") == "10"
    q = {(s, c): t for s, r in {"A": "BD", "B": "CB", "C": "DB", "D": "CB"}.items() for c, t in zip(B, r)}
    assert {c for (s, c), t in q.items() if t == "C"} == {"0"} and {_go(q, s, "1") for s in "ABCD"} == {"B", "D"}
    assert first_into(q, "ABCD", "C") == "10" and first_into(q, "B", "C") == "0" and key("cse-1995-a-48") == "B"


@proves("cse-2009-cs-27")
def right_output():
    """101 is the shortest way into 01 with output 1; the state alone is reached by 1."""
    q = {("00", "0"): ("00", "1"), ("01", "0"): ("10", "0"), ("10", "0"): ("01", "0"), ("11", "0"): ("10", "0"),
         ("00", "1"): ("01", "0"), ("01", "1"): ("00", "1"), ("10", "1"): ("01", "1"), ("11", "1"): ("00", "1")}
    text = BANK["cse-2009-cs-27"]["text"]
    for (s, c), (t, o) in q.items():
        assert f"| {s[0]} | {s[1]} | {c} | {t[0]} | {t[1]} | {o} |" in text
    ends = lambda w: (mealy_run(q, "00", w)[0], mealy_run(q, "00", w)[1][-1:])
    assert next(w for w in words(B, 5) if ends(w) == ("01", "1")) == "101" and ends("1") == ("01", "0")
    assert key("cse-2009-cs-27") == "A"


@proves("trick-entries")
def entries():
    """Different entries = Moore states when the start is entered: minimal Moore sizes of random reduced writers."""
    def moore_size(mm, s):
        lamps = {(s, None)} | set(mm.values())
        names = {(s, None)}
        todo = [(s, None)]
        for q in todo:
            for c in B:
                if mm[q[0], c] not in names:
                    names.add(mm[q[0], c])
                    todo.append(mm[q[0], c])
        assert names <= lamps
        entered = any(t == s for t, _ in (mm[q[0], c] for q in names for c in B))
        return len(names) - (1 if entered else 0), len({mm[q[0], c] for q in names for c in B}), entered
    for _ in range(300):
        mm = {(s, c): (random.choice("ABC"), random.choice(B)) for s in "ABC" for c in B}
        states, different, entered = moore_size(mm, "A")
        assert states == different + (0 if entered else 1)
    mm = {("A", "0"): ("A", "0"), ("A", "1"): ("B", "1"), ("B", "0"): ("A", "1"), ("B", "1"): ("B", "1")}
    assert moore_size(mm, "A") == (3, 3, True)


@proves("cse-2021-2-cs-28")
def already_read():
    """t = b, y = s·b makes the paper's output; replacing the last 1 of a run needs the future."""
    mm = {(s, b): (b, "1" if s == b == "1" else "0") for s in B for b in B}
    found = dict(re.findall(r"(Input|Output) sequence:\s+`([01]+)`", BANK["cse-2021-2-cs-28"]["text"]))
    assert run(mm, "0", found["Input"]) == found["Output"] and key("cse-2021-2-cs-28") == "B"
    assert all(run(mm, "0", w) == re.sub("1+", lambda r: "0" + r[0][1:], w) for w in words(B, 8))
    last_one = lambda w: re.sub("1+", lambda r: r[0][1:] + "0", w)
    assert last_one("1") != last_one("11")[0]  # the first output would depend on the second input


@proves("cse-2002-a-30")
def last_bit():
    """B and C are twins, and two-bit inputs decide; a three-bit sum looks the same on them."""
    mm = {("A", "0"): ("A", "00"), ("A", "1"): ("B", "01"), ("B", "0"): ("A", "01"), ("B", "1"): ("C", "10"), ("C", "1"): ("C", "10"), ("C", "0"): ("A", "01")}
    assert all(mm["B", c] == mm["C", c] for c in B)
    end = lambda w: run(mm, "A", w)[-2:]
    assert (end("11"), end("10")) == ("10", "01") and all(int(end(w), 2) == sum(map(int, w[-2:])) for w in words(B, 7, 1))
    assert all(sum(map(int, w[-3:])) == sum(map(int, w[-2:])) for w in words(B, 2, 1)) and sum(map(int, "111")) != int(end("111"), 2)
    assert key("cse-2002-a-30") == "A"


@proves("cse-2001-b-59-a")
def modes():
    """Copy until 00, complement until 11: 4 states and no fewer; with three equal bits, 6."""
    def out(w, n):
        flip, r, o = False, 0, ""
        for c in w:
            o += str(int(c) ^ flip)
            r = r + 1 if c == ("1" if flip else "0") else 0
            if r == n:
                flip, r = not flip, 0
        return o
    count = lambda n, look: len({tuple(out(w + t, n)[len(w):] for t in words(B, look)) for w in words(B, 6)})
    assert out("101100", 2) + out("10110001001011", 2)[6:] == "101100" + "10110100"
    assert count(2, 4) == 4 and count(3, 5) == 6


finish("03-nfa-and-minimisation")
