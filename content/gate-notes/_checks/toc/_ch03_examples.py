"""Chapter 3: every folded example is worked out from the machine its own figure draws (run through ch03_tricks.py)."""
from itertools import product as cross
import re

from _lib03 import *  # noqa: F403
from _tricks import proves
import _figs03

AB, B = "ab", "01"


def spec(name):
    return _figs03.F[f"toc-03-ex-{name}"]


def drawn(name, i=0):
    """The machine of the example's figure."""
    m = spec(name)["machines"][i]["machine"]
    moves = {(q, "" if c == "ε" else c): set(t if isinstance(t, list) else [t]) for q, r in m["delta"].items() for c, t in r.items()}
    return NFA(m["start"], set(m["accept"]), moves, "".join(m["alphabet"]))


def as_dfa(m):
    assert all(len(t) == 1 for t in m.moves.values()) and all(c for _, c in m.moves)
    return DFA(m.start, m.finals, {k: next(iter(t)) for k, t in m.moves.items()}, m.alphabet)


def says(m, rule, upto=8):
    """The machine accepts exactly the strings of the rule."""
    bad = next((w for w in words(m.alphabet, upto) if nfa_accepts(m, w) != bool(rule(w))), None)
    assert bad is None, bad


def out(w, text, start=None):
    """A writer of a figure on one input: (last state, output)."""
    s, o = start or w["start"], ""
    for c in text:
        s, o = w["next"][s][c], o + w["out"][s][c]
    return s, o


def least(alphabet, rule, look=5):
    """States of the minimal DFA of a rule in words: count the different futures."""
    tails = list(words(alphabet, look))
    return len({tuple(bool(rule(w + t)) for t in tails) for w in words(alphabet, look + 1)})


def crossed(cuts, rule):
    """Every cut string is in, and any two cuts have a mix that is out: so many NFA states are needed."""
    return all(rule(x + y) for x, y in cuts) and all(not (rule(a + d) and rule(c + b)) for i, (a, b) in enumerate(cuts) for c, d in cuts[:i])


def names(m):
    return set(states_of(m))


full = lambda p: lambda w: re.fullmatch(p, w)
live = lambda m, w: ["".join(sorted(s)) for s in live_sets(m, w)]


# ── Lesson 1 ──

@proves("ex-start-stays", "ex-count-live", "ex-never-set")
def reachable_sets():
    """The live sets on abab; r live after 8 strings of length 4; the only sets are p, pq and pr."""
    m = drawn("start-stays")
    assert live(m, "abab") == ["p", "pq", "pr", "pq", "pr"]
    assert {"".join(sorted(s)) for s in subset(m)[0]} == {"p", "pq", "pr"}
    assert sum("r" in live_sets(drawn("count-live"), w)[-1] for w in words(AB, 4, 4)) == 8


@proves("ex-starts-ab", "ex-first-last", "ex-gap")
def designs():
    """Each drawn NFA accepts what is asked, with the numbers of states given for NFA and DFA."""
    m = drawn("starts-ab")
    says(m, lambda w: w.startswith("ab"))
    assert (len(names(m)), nfa_size(m)) == (3, 4)
    m = drawn("first-last")
    says(m, lambda w: w and w[0] == w[-1])
    assert (len(names(m)), nfa_size(m)) == (4, 5)
    m = drawn("gap")
    says(m, lambda w: re.search("a.b", w))
    assert (len(names(m)), nfa_size(m)) == (4, 5)


@proves("ex-loops-stars", "ex-two-rings", "ex-next-or-later")
def readings():
    """The languages read off three pictures; with a third letter the last two machines differ on acb."""
    says(drawn("loops-stars"), full("a*b+"))
    m = drawn("two-rings")
    says(m, full("a+|b+"))
    assert not nfa_accepts(m, "ab")
    M, N = drawn("next-or-later"), drawn("next-or-later", 1)
    says(M, lambda w: "ab" in w)
    says(N, lambda w: "ab" in w, 9)
    three = {}
    for name, m in (("M", M), ("N", N)):
        loops = ("0", "2") if name == "M" else ("0", "1", "2")
        three[name] = m._replace(alphabet="abc", moves={**m.moves, **{(q, "c"): {q} for q in loops}})
    says(three["M"], lambda w: "ab" in w, 6)
    says(three["N"], lambda w: re.search("a.*b", w), 6)
    assert nfa_accepts(three["N"], "acb") and not nfa_accepts(three["M"], "acb")


def other_rings(m):
    return m._replace(finals=names(m) - m.finals)


@proves("ex-all-ring", "ex-both-sides", "ex-swap-empty")
def rings():
    """All rings on: alternating strings. L ∩ L1 = L for "ends with 1". ε and a stay in after the swap of a*b*."""
    m = drawn("all-ring")
    says(m, full("(ab)*a?"))
    assert m.finals == names(m)
    m = drawn("both-sides")
    says(m, lambda w: w.endswith("1"))
    says(other_rings(m), lambda w: True)
    m = drawn("swap-empty")
    assert [w for w in ("", "a", "b") if nfa_accepts(m, w) and nfa_accepts(other_rings(m), w)] == ["", "a"]
    assert nfa_accepts(m, "b")


@proves("ex-only-ab", "ex-exact-or-multiple", "ex-aa-or-bb")
def fewest():
    """3 and 4 for {ab}; 4 and 3 for aaa and multiples of 3; the four cuts for aa or bb."""
    m = drawn("only-ab")
    says(m, lambda w: w == "ab")
    assert crossed([("", "ab"), ("a", "b"), ("ab", "")], lambda w: w == "ab") and (len(names(m)), nfa_size(m)) == (3, 4)
    one, many = drawn("exact-or-multiple"), drawn("exact-or-multiple", 1)
    says(one, lambda w: len(w) == 3)
    says(many, lambda w: len(w) % 3 == 0)
    assert crossed([("a" * i, "a" * (3 - i)) for i in range(4)], lambda w: w == "aaa") and len(names(one)) == 4
    assert crossed([("a" * i, "a" * (3 - i)) for i in range(3)], lambda w: len(w) % 3 == 0) and len(names(many)) == 3
    m, rule = drawn("aa-or-bb"), lambda w: "aa" in w or "bb" in w
    says(m, rule)
    assert crossed([("", "aa"), ("a", "a"), ("b", "b"), ("aa", "")], rule) and len(names(m)) == 4
    assert not rule("ab") and not rule("a") and not rule("b") and not rule("")


# ── Lesson 2 ──

@proves("ex-one-way", "ex-longer-is-shorter", "ex-survivors")
def closures():
    """Closure sizes 3, 2, 1; the shortest string has one symbol; 5 of 16 strings keep a state alive."""
    m = drawn("one-way")
    assert [len(closure(m, {q})) for q in "pqr"] == [3, 2, 1] and live(m, "a")[-1] == "r"
    assert next(w for w in words(AB, 4) if nfa_accepts(drawn("longer-is-shorter"), w)) == "a"
    m = drawn("survivors")
    assert sum(bool(live_sets(m, w)[-1]) for w in words(AB, 4, 4)) == 5


@proves("ex-three-loops", "ex-ring-moves", "ex-two-and-three")
def small_languages():
    """0*1*2*; (ab)+ and (ab)*; every length but 1."""
    m = drawn("three-loops")
    says(m, full("0*1*2*"), 6)
    assert nfa_accepts(m, "0022") and not nfa_accepts(m, "10")
    says(drawn("ring-moves"), full("(ab)+"))
    says(drawn("ring-moves", 1), full("(ab)*"))
    says(drawn("two-and-three"), lambda w: len(w) != 1, 30)


def slid(m):
    """δ' without ε, and the new rings."""
    return {(q, c): set(step(m, closure(m, {q}), c)) for q in names(m) for c in m.alphabet}, {q for q in names(m) if closure(m, {q}) & m.finals}


@proves("ex-tail-slide", "ex-double-slide", "ex-count-arrows")
def without_eps():
    """The new rows: q takes the ring of r; p on b goes to s; 5 + 4 = 9 arrows."""
    row, rings_ = slid(drawn("tail-slide"))
    assert row["p", "a"] == {"q", "r"} and rings_ == {"q", "r"} and not row["q", "a"] and not row["r", "a"]
    row, _ = slid(drawn("double-slide"))
    assert row["p", "b"] == {"s"} and all(row["p", c] == row["q", c] == row["r", c] for c in AB)
    row, rings_ = slid(drawn("count-arrows"))
    assert [sum(len(row[q, c]) for q in "pqr") for c in AB] == [5, 4] and rings_ == set("pqr")
    assert sum(len(t) for t in drawn("count-arrows").moves.values()) == 5


@proves("ex-union-count", "ex-two-bridges", "ex-plus-star")
def joins():
    """State counts of the union, both bridges for a concatenation, and ε as the only difference of plus and star."""
    m, n = drawn("union-count"), drawn("union-count", 1)
    says(m, lambda w: w == "aa")
    says(n, full("b*"))
    union = NFA("S", m.finals | n.finals, {**m.moves, **n.moves, ("S", ""): {m.start, n.start}}, AB)
    says(union, full("aa|b*"))
    assert len(names(union)) == 5 and not nfa_accepts(union, "aab")
    m, n = drawn("two-bridges"), drawn("two-bridges", 1)
    link = lambda ends: NFA(m.start, n.finals, {**m.moves, **n.moves, **{(q, ""): {n.start} for q in ends}}, AB)
    says(link(m.finals), full("(a|b)b*"))
    says(link({"q"}), full("ab*"))
    m = drawn("plus-star")
    plus = m._replace(moves={**m.moves, ("r", ""): {"p"}})
    says(plus, full("(ab)+"))
    says(NFA("S", m.finals | {"S"}, {**plus.moves, ("S", ""): {"p"}}, AB), full("(ab)*"))


# ── Lesson 3 ──

rows_of = lambda m: ["".join(sorted(s)) for s in subset(m)[0]]


@proves("ex-no-gap", "ex-first-row", "ex-all-four")
def conversions():
    """The rows of the three tables, and the size 4 for two states."""
    assert rows_of(drawn("no-gap")) == ["p", "pq"]
    m = drawn("first-row")
    assert rows_of(m) == ["pq", "q", ""] and nfa_accepts(m, "")
    m = drawn("all-four")
    order, d = subset(m)
    go = {("".join(sorted(s)), c): "".join(sorted(t)) for (s, c), t in d.moves.items()}
    assert go == {("p", "a"): "q", ("p", "b"): "", ("q", "a"): "", ("q", "b"): "pq", ("pq", "a"): "q", ("pq", "b"): "pq", ("", "a"): "", ("", "b"): ""}
    assert len(order) == nfa_size(m) == 4


def turned(m):
    assert len(m.finals) == 1
    moves = {}
    for (s, c), ts in m.moves.items():
        for t in ts:
            moves.setdefault((t, c), set()).add(s)
    return NFA(next(iter(m.finals)), {m.start}, moves, m.alphabet)


@proves("ex-front-to-end", "ex-own-reverse", "ex-three-backwards")
def reverses():
    """3 and 2 states; two machines that turn into themselves; divisibility by 3 read backwards."""
    m = drawn("front-to-end")
    says(m, lambda w: w[:1] == "a")
    says(turned(m), lambda w: w[-1:] == "a")
    assert (nfa_size(m), nfa_size(turned(m))) == (3, 2)
    m = drawn("own-reverse")
    says(m, lambda w: w.count("a") % 2 == 0)
    assert turned(m) == m and nfa_size(m) == 2
    m = drawn("three-backwards")
    says(m, lambda w: int(w or "0", 2) % 3 == 0)
    assert turned(m) == m and nfa_size(m) == 3
    assert all((int(w, 2) % 3 == 0) == (int(w[::-1], 2) % 3 == 0) for w in words(B, 10, 1))


@proves("ex-rest-fixed", "ex-among-three", "ex-both-ends")
def windows():
    """4 and 3; 4 against 8; 6 with a condition at each end."""
    says(drawn("rest-fixed"), lambda w: w.endswith("ab"))
    assert rows_of(drawn("rest-fixed")) == ["p", "pq", "pr"] and least(AB, lambda w: w[-2:-1] == "a") == 4
    m = drawn("among-three")
    says(m, lambda w: "a" in w[-3:])
    assert size(as_dfa(m)) == 4 and least(AB, lambda w: len(w) > 2 and w[-3] == "a") == 8
    m = drawn("both-ends")
    says(m, lambda w: w[:1] == "a" and w[-2:-1] == "a")
    assert nfa_size(m) == 6


@proves("ex-wasteful", "ex-dfa-is-nfa", "ex-no-gaps")
def sizes():
    """1 state from 3; a DFA gives its own rows; 7 is the limit without gaps, and it is reached."""
    m = drawn("wasteful")
    says(m, lambda w: True)
    assert len(names(m)) == 3 and nfa_size(m) == 1
    assert rows_of(drawn("dfa-is-nfa")) == ["0", "1", "2"]
    m = drawn("no-gaps")
    assert all(m.moves.get((q, c)) for q in "pqr" for c in AB) and not any(not s for s in subset(m)[0])
    assert nfa_size(m) == 7


# ── Lesson 4 ──

def as_nfa(d):
    return NFA(d.start, d.finals, {k: {t} for k, t in d.moves.items()}, d.alphabet)


def both(name, keep):
    a, b = as_dfa(drawn(name)), as_dfa(drawn(name, 1))
    return product(a, b, keep)


@proves("ex-one-table-three", "ex-never-meet", "ex-but-not")
def products():
    """1, 3 and 1 accepting pairs; 4 of 8 pairs and an empty intersection; a difference with 3 states."""
    keeps = (lambda p, q: p and q, lambda p, q: p or q, lambda p, q: p and not q)
    got = [both("one-table-three", k) for k in keeps]
    assert [len(o) for o, _ in got] == [4] * 3 and [len(d.finals) for _, d in got] == [1, 3, 1]
    order, d = both("never-meet", keeps[0])
    assert order == [("0", "0"), ("1", "1"), ("0", "2"), ("1", "3")] and not d.finals and size(d) == 1
    order, d = both("but-not", keeps[2])
    assert len(order) == 3 == size(d) and ("n", "z") not in order and d.finals == {("y", "x")}
    says(as_nfa(d), lambda w: "a" in w and w[-1] != "a")


@proves("ex-no-ab", "ex-not-both", "ex-count-rest")
def complements():
    """b*a*; three of four pairs; 24 strings of length 5."""
    m = drawn("no-ab")
    says(m, lambda w: "ab" in w)
    says(other_rings(m), full("b*a*"))
    order, d = both("not-both", lambda p, q: p or q)
    assert len(order) == 4 and len(d.finals) == 3
    says(as_nfa(d), lambda w: not (w.count("a") % 2 == 0 and w[-1:] == "b"))
    m = drawn("count-rest")
    says(m, lambda w: w.startswith("ab"))
    assert sum(not nfa_accepts(m, w) for w in words(AB, 5, 5)) == 24


def bad_pair(a, b):
    """Shortest string in the first language only, or None."""
    return next((w for w in words(a.alphabet, 7) if nfa_accepts(a, w) and not nfa_accepts(b, w)), None)


@proves("ex-longer-pattern", "ex-even-trap", "ex-changes")
def containment():
    """aab inside ab, strictly; even a's and even length, neither; equal numbers of ab and ba."""
    pair = lambda name: (drawn(name), drawn(name, 1))
    a, b = pair("longer-pattern")
    says(a, lambda w: "aab" in w)
    says(b, lambda w: "ab" in w)
    assert bad_pair(a, b) is None and bad_pair(b, a) == "ab"
    a, b = pair("even-trap")
    says(a, lambda w: w.count("a") % 2 == 0)
    says(b, lambda w: len(w) % 2 == 0)
    assert bad_pair(a, b) == "b" and nfa_accepts(b, "ab") and not nfa_accepts(a, "ab")
    a, b = pair("changes")
    says(a, lambda w: w[:1] == "a" and w[-1:] == "a")
    says(b, lambda w: w.count("ab") == w.count("ba"), 10)
    assert bad_pair(a, b) is None and bad_pair(b, a) == "" and nfa_accepts(b, "b") and not nfa_accepts(a, "b")


@proves("ex-try-empty", "ex-useless-copy", "ex-late-witness")
def equality():
    """ε; no difference; aaa."""
    witness = lambda name: next((w for w in words(drawn(name).alphabet, 8) if nfa_accepts(drawn(name), w) != nfa_accepts(drawn(name, 1), w)), None)
    assert [witness(n) for n in ("try-empty", "useless-copy", "late-witness")] == ["", None, "aaa"]
    says(drawn("try-empty", 1), full("a+"))
    assert both("useless-copy", lambda p, q: p)[0] == [("x", "x"), ("y", "y"), ("y", "z")]
    assert len(names(drawn("late-witness"))) * len(names(drawn("late-witness", 1))) == 20


# ── Lesson 5 ──

@proves("ex-everything", "ex-one-per-round", "ex-mod-four")
def minimal():
    """1 state; one split a round; remainders of 4 give 3 states."""
    d = as_dfa(drawn("everything"))
    assert len(reachable(d)) == 3 and size(d) == 1
    assert [len(p) for p in rounds(as_dfa(drawn("one-per-round")))] == [2, 3, 4]
    m = drawn("mod-four")
    says(m, lambda w: int(w or "0", 2) % 4 == 0)
    assert all(as_dfa(m).moves[str(r), c] == str((2 * r + int(c)) % 4) for r in range(4) for c in B)
    assert sorted(map(sorted, rounds(as_dfa(m))[-1])) == [["0"], ["1", "3"], ["2"]]


def table(d):
    """{pair: length of the shortest separating string, None for an empty box}."""
    order = sorted(reachable(d))
    sep = {p + q: separate(d, p, q) for i, p in enumerate(order) for q in order[i + 1:]}
    return {k: None if w is None else len(w) for k, w in sep.items()}


@proves("ex-half-marked", "ex-waiting-box", "ex-wrong-table")
def boxes():
    """6 boxes and 4 marks; box 01 in round 2; three empty boxes together, and never two of three."""
    t = table(as_dfa(drawn("half-marked")))
    assert len(t) == 6 and [k for k in t if t[k] is not None] == ["01", "03", "12", "23"] and size(as_dfa(drawn("half-marked"))) == 2
    t = table(as_dfa(drawn("waiting-box")))
    assert t == {"01": 2, "02": 1, "03": 0, "12": 1, "13": 0, "23": 0}
    t = table(as_dfa(drawn("wrong-table")))
    assert [k for k in t if t[k] is None] == ["AB", "AC", "BC"]
    for rows in cross(range(3), repeat=6):  # every 3-state DFA over {a, b}, with one accepting state
        d = DFA(0, {2}, {(q, c): rows[2 * q + i] for q in range(3) for i, c in enumerate(AB)}, AB)
        same = [separate(d, p, q) is None for p, q in ((0, 1), (1, 2), (0, 2))]
        assert sum(same) != 2


@proves("ex-at-once", "ex-which-string", "ex-mod-six")
def pairs():
    """ε for x and z; only b of the three strings for x and y; remainders of 6."""
    d = as_dfa(drawn("at-once"))
    says(drawn("at-once"), lambda w: w.endswith("ab"))
    assert separate(d, "x", "z") == "" and all(d.moves["x", c] == d.moves["z", c] for c in AB)
    d = as_dfa(drawn("which-string"))
    ends = lambda s, w: dfa_accepts(d._replace(start=s), w)
    assert [w for w in ("a", "b", "ab") if ends("x", w) != ends("y", w)] == ["b"]
    d = as_dfa(drawn("mod-six"))
    assert all(d.moves[str(r), c] == str((2 * r + int(c)) % 6) for r in range(6) for c in B)
    assert [separate(d, *p) for p in ("14", "25", "03")] == [None, None, ""] and size(d) == 4


@proves("ex-longest-string", "ex-one-hole", "ex-twice")
def changes():
    """5 states for {b, aab}, 3 without aab; k + 2 states for one hole; 2 to 3 and 2 to 2 for L·L."""
    m = drawn("longest-string")
    says(m, lambda w: w in ("b", "aab"))
    assert size(as_dfa(m)) == 5 and least(AB, lambda w: w == "b") == 3
    for lang in (("b", "aab"), ("aaa",), ("ab", "ba", "a"), ("", "abab")):
        assert least(AB, lambda w: w in lang) >= max(map(len, lang)) + 2
    for k in range(5):
        assert least("a", lambda w: len(w) != k, 8) == k + 2
    says(drawn("twice"), full("a+"))
    assert [least("a", f) for f in (full("a+"), full("aaa*"))] == [2, 3]
    even = lambda w: len(w) % 2 == 0
    says(drawn("twice", 1), even)
    assert all(any(even(w[:i]) and even(w[i:]) for i in range(len(w) + 1)) == even(w) for w in words("a", 12))


def classes(w):
    """The groups of a writer, round by round."""
    group, seen = {q: tuple(w["out"][q].values()) for q in w["next"]}, []
    while not seen or len(set(group.values())) > len(seen[-1]):
        seen.append(sorted("".join(q for q in group if group[q] == g) for g in set(group.values())))
        group = {q: (group[q], *(group[t] for t in w["next"][q].values())) for q in group}
    return seen


@proves("ex-equal-rows", "ex-trade-places", "ex-three-rounds")
def writers():
    """2 states, 1 state, and the two splits after the first."""
    w = spec("equal-rows")["writer"]
    assert w["next"]["B"] == w["next"]["C"] and w["out"]["B"] == w["out"]["C"] and classes(w)[-1] == ["A", "BC"]
    w = spec("trade-places")["writer"]
    assert w["next"]["A"] != w["next"]["B"] and classes(w)[-1] == ["AB"] and all(out(w, x)[1] == x for x in words(B, 6))
    assert classes(spec("three-rounds")["writer"]) == [["ACE", "BD"], ["AC", "BD", "E"], ["A", "BD", "C", "E"]]


# ── Lesson 6 ──

job = lambda name, i=0: spec(name)["writers"][i]["writer"]


@proves("ex-flip", "ex-share-or-not", "ex-every-second")
def jobs():
    """1001 for 0110; 0111 and 0101 for 1111; eight ones out of seventeen."""
    assert out(job("flip"), "0110")[1] == "1001" and all(out(job("flip"), w)[1] == w.translate(str.maketrans(B, "10")) for w in words(B, 7))
    assert [out(job("share-or-not", i), "1111")[1] for i in (0, 1)] == ["0111", "0101"]
    for w in words(B, 9, 1):
        assert out(job("share-or-not"), w)[1].count("1") == sum(w[i:i + 2] == "11" for i in range(len(w)))
        assert out(job("share-or-not", 1), w)[1].count("1") == w.count("11")
        assert out(job("every-second"), w)[1].count("1") == w.count("1") // 2
    assert out(job("every-second"), "1" * 17)[1].count("1") == 8


@proves("ex-last-carry", "ex-times-three", "ex-divide-three")
def numbers():
    """3 + 1 = 4 needs a third pair; times 3 from the right; divided by 3 from the left."""
    f, carry, wrote = spec("last-carry"), 0, ""
    assert (f["a"], f["b"]) == ("011", "001")
    for x, y in zip(reversed(f["a"]), reversed(f["b"])):
        if len(wrote) == 2:
            assert wrote == "00" and carry == 1
        wrote, carry = str((int(x) + int(y) + carry) % 2) + wrote, (int(x) + int(y) + carry) // 2
    assert wrote == "100" and carry == 0
    for n in range(1, 8):
        for x in range(2 ** n):
            last_first = f"{x:0{n + 2}b}"[::-1]
            assert int(out(job("times-three"), last_first)[1][::-1], 2) == 3 * x
            state, quotient = out(job("divide-three"), f"{x:0{n}b}")
            assert (int(quotient, 2), int(state)) == divmod(x, 3)
    assert out(job("divide-three"), "1001") == ("0", "0011")


def bring_together(m, upto=8):
    ends = lambda w: {_run(m, q, w) for q in names(m)}
    return next((w for w in words(B, upto) if len(ends(w)) == 1), None)


def _run(m, q, w):
    for c in w:
        (q,) = m.moves[q, c]
    return q


@proves("ex-reset", "ex-no-merge", "ex-slow-merge")
def merging():
    """1; none, since every column is a permutation; 1001, and (n − 1)² for rings of 2 to 5."""
    m = drawn("reset")
    assert bring_together(m) == "1" and _run(m, "C", "1") == "A"
    m = drawn("no-merge")
    assert bring_together(m) is None and all({next(iter(m.moves[q, c])) for q in names(m)} == names(m) for c in B)
    m = drawn("slow-merge")
    assert bring_together(m) == "1001"
    for n in range(2, 6):
        ring = NFA(0, set(), {**{(i, "0"): {(i + 1) % n} for i in range(n)}, **{(i, "1"): {0 if i == n - 1 else i} for i in range(n)}}, B)
        sets, todo = {frozenset(range(n)): 0}, [frozenset(range(n))]
        for s in todo:
            for c in B:
                t = frozenset(next(iter(ring.moves[q, c])) for q in s)
                if t not in sets:
                    sets[t] = sets[s] + 1
                    todo.append(t)
        assert min(k for s, k in sets.items() if len(s) == 1) == (n - 1) ** 2


@proves("ex-same-length", "ex-nothing-splits", "ex-full-split")
def conversions_of_writers():
    """0100 and 100; 2 states; 4 states."""
    entries = lambda w: {(t, w["out"][q][c]) for q, r in w["next"].items() for c, t in r.items()}
    w = spec("same-length")["writer"]
    lamp = dict(entries(w))
    assert lamp == {"E": "0", "O": "1"} and out(w, "110")[1] == "100"
    assert lamp["E"] + "".join(lamp[out(w, "110"[:i])[0]] for i in (1, 2, 3)) == "0100"
    assert len(entries(spec("nothing-splits")["writer"])) == 2 and len(entries(spec("full-split")["writer"])) == 4
