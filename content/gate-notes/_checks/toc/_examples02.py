"""Chapter 2: the answer of every folded example, worked out from the words of its question. Imported by ch02_tricks.py,
whose finish() fails while an example has no proof here. The figures come from _figs02.py."""
import json
import os
import re
import sys
from itertools import product

sys.path.insert(0, os.path.dirname(__file__))
import _figs02
from _tricks import proves
from toclib import ROOT, Fsm, agree, dfa, equal, figure, product_of, smallest, witness, words

B, AB = "01", "ab"
val = lambda w: int(w or "0", 2)
at = lambda m, w: next(iter(m.run(w)))


def drawn(name, rule, states, alphabet=AB, accepting=None, **k):
    """The figure accepts exactly the strings of the rule, and is as small as a DFA for them can be."""
    m = figure(f"toc-02-ex-{name}")
    assert m.is_dfa() and equal(m, smallest(alphabet, rule, **k)) and len(m.delta) == m.size() == states, name
    assert accepting is None or len(m.accept) == accepting, name
    return m


def least(rule, states, alphabet=AB, accepting=None, **k):
    """The fewest states for the rule. Figures from a family are tested against brute force in tests/automata.test.js."""
    m = smallest(alphabet, rule, **k)
    assert len(m.delta) == states and (accepting is None or len(m.accept) == accepting), (states, len(m.delta))
    return m


for name, spec in _figs02.FILES.items():
    with open(os.path.join(ROOT, "content/gate-notes/toc/machines", f"{name}.json"), encoding="utf-8") as f:
        assert json.load(f) == spec, f"{name}.json was changed by hand: run _figs02.py"


# ── Lesson 1 ────────────────────────────────────────────────────────────────
@proves("ex-run-empty", "ex-run-from", "ex-run-block")
def runs():
    """Only ε; from 2 on 101; and 101 blocks of ab."""
    m = drawn("only-empty", lambda w: w == "", 2, B)
    assert [w for w in ("", "0", "10") if m.accepts(w)] == [""]
    ring = lambda start: Fsm(B, start, {0}, {r: {c: {(2 * r + int(c)) % 3} for c in B} for r in range(3)})
    assert [at(ring(2), "101"[:i]) for i in range(4)] == [2, 2, 1, 0] and at(ring(0), "10") == 2 and at(ring(0), "101") == 2
    m = figure("toc-02-ex-big-arrow")
    from_ = lambda q, w: at(Fsm(AB, q, m.accept, m.delta), w)
    assert from_("q0", "ab") == "q2" and from_("q2", "ab") == "q0"
    assert at(m, "ab" * 101) == "q2" and m.accepts("ab" * 101) and at(m, "ab" * 100) == "q0" and not m.accepts("ab" * 100) and len("ab" * 101) == 202


@proves("ex-words-not", "ex-words-reset", "ex-words-unreachable", "ex-words-twins")
def words_for_machines():
    """Each sentence is the language of its figure."""
    m = drawn("not-side", lambda w: not w.startswith("b"), 3)
    assert m.accepts("")
    m = drawn("reset", lambda w: len(w.split("b")[-1]) % 2 == 1, 2)
    assert m.accepts("aba") and "aba".count("a") == 2
    m = figure("toc-02-ex-unreachable")
    assert m.is_dfa() and not any(m.accepts(w) for w in words(B, 8)) and m.size() == 1 and len(m.delta) == 3
    assert not any("C" in t for q, row in m.delta.items() if q != "C" for t in row.values())
    m = figure("toc-02-ex-twins")
    agree(m, lambda w: len(w) == 1)
    assert len(m.delta) == 4 and m.size() == 3 and m.delta["q1"] == m.delta["q2"]


@proves("ex-count-free-places", "ex-count-pairs", "ex-count-letters", "ex-count-upto")
def counts():
    """Each count, by listing the strings, and the pairs of numbers on the way."""
    n = lambda alphabet, rule, k: sum(map(rule, words(alphabet, k, k)))
    assert n(B, lambda w: w.endswith("01"), 6) == 2 ** 4 == 16
    assert all(n(B, lambda w: w.count("1") % 2 == 0, k) == 2 ** (k - 1) for k in range(1, 9)) and n(B, lambda w: w.count("1") % 2 == 0, 0) == 1
    pairs = [(1, 0)]
    for _ in range(3):
        x, y = pairs[-1]
        pairs.append((2 * (x + y), x))
    assert pairs == [(1, 0), (2, 1), (6, 2), (16, 6)] and all(sum(p) == n("abc", lambda w: "aa" not in w, i) for i, p in enumerate(pairs)) and 3 ** 3 == 27
    totals = [n(B, lambda w: "00" not in w, k) for k in range(5)]
    assert totals == [1, 2, 3, 5, 8] and sum(totals) == 19


@proves("ex-many-one", "ex-many-start", "ex-many-forced")
def how_many():
    """Every machine is built and counted."""
    def machines(states, alphabet, starts):
        cells = [(q, c) for q in states for c in alphabet]
        for s in starts:
            for to in product(states, repeat=len(cells)):
                delta = {q: {} for q in states}
                for (q, c), t in zip(cells, to):
                    delta[q][c] = {t}
                for ring in product((0, 1), repeat=len(states)):
                    yield Fsm(alphabet, s, {q for q, r in zip(states, ring) if r}, delta)
    one = list(machines("A", B, "A"))
    assert len(one) == 2 and sorted(sum(m.accepts(w) for w in words(B, 4)) for m in one) == [0, 31]
    assert sum(1 for _ in machines("AB", "a", "AB")) == 32
    assert sum(1 for m in machines("ABC", B, "A") if m.accept == {"C"} and m.delta["A"]["0"] == {"B"} and m.accepts("01")) == 3 ** 4 == 81
    assert figure("toc-02-ex-forced").accepts("01")


@proves("ex-compare-opposite", "ex-compare-neither", "ex-compare-equal")
def compared():
    """Opposite rings, two witnesses, and four pairs of states."""
    m = smallest(B, lambda w: "11" in w)
    assert not any(m.accepts(w) == m.complement().accepts(w) for w in words(B, 8))
    even_a, even = smallest(AB, lambda w: w.count("a") % 2 == 0), smallest(AB, lambda w: len(w) % 2 == 0)
    assert even_a.accepts("b") and not even.accepts("b") and even.accepts("ab") and not even_a.accepts("ab") and even_a.accepts("aa") and even.accepts("aa")
    ring = lambda n, good: Fsm(AB, 0, good, {i: {c: {(i + 1) % n} for c in AB} for i in range(n)})
    both = product_of(ring(4, {0, 2}), ring(2, {0}), lambda x, y: x != y)
    assert witness(ring(4, {0, 2}), ring(2, {0})) is None and {(next(iter(p)), next(iter(q))) for p, q in both.delta} == {(0, 0), (1, 1), (2, 0), (3, 1)}


# ── Lesson 2 ────────────────────────────────────────────────────────────────
@proves("ex-starts-one", "ex-starts-two", "ex-starts-ends")
def starts():
    """One symbol, two starts, and a front that overlaps the back."""
    least(lambda w: w.startswith("a"), 3)
    drawn("starts-two", lambda w: w[:2] in ("ab", "ba"), 5)
    drawn("starts-ends", lambda w: w.startswith("ab") and w.endswith("ba"), 6)


@proves("ex-ends-overlap", "ex-ends-mixed", "ex-ends-exact")
def ends():
    """The loop on the full match, endings of two lengths, and exactly two 0s."""
    m = least(lambda w: w.endswith("aa"), 3)
    assert at(m, "aa") == at(m, "aaa") == at(m, "aaaaaa")
    m = drawn("ends-mixed", lambda w: w.endswith("1") or w.endswith("00"), 4, B, 2)
    assert all(m.accepts(w) != (w == "" or w == "0" or w.endswith("10")) for w in words(B, 8))
    drawn("ends-exact", lambda w: len(w) - len(w.rstrip("0")) == 2, 4, B)
    least(lambda w: w.endswith("00"), 3, B)


@proves("ex-differ", "ex-first-or-last", "ex-comes-back")
def first_and_last():
    """Five states, four without a dead one, and four because the branches join."""
    m = least(lambda w: w != "" and w[0] != w[-1], 5)
    assert m.accepts("ab") and not m.accepts("b")
    m = drawn("first-or-last", lambda w: w.startswith("a") or w.endswith("a"), 4)
    assert all(any(Fsm(AB, q, m.accept, m.delta).accepts(w) for w in words(AB, 4)) for q in m.delta)
    least(lambda w: w.startswith("a") and w.endswith("a"), 4)
    drawn("comes-back", lambda w: w != "" and w[0] in w[1:], 4)
    least(lambda w: w != "" and w[0] == w[-1], 5)


@proves("ex-contains-order", "ex-both-found", "ex-two-patterns", "ex-wanted-forbidden")
def contains():
    """0*1*, sets of symbols found, two patterns at once, and one wanted with one forbidden."""
    assert all(("10" in w) != bool(re.fullmatch("0*1*", w)) for w in words(B, 10))
    least(lambda w: "10" in w, 3, B)
    drawn("both-found", lambda w: set(w) == {"a", "b"}, 4)
    for letters in ("a", "ab", "abc"):
        least(lambda w: set(w) == set(letters), 2 ** len(letters), letters, look=4, verify=7)
    m = drawn("two-patterns", lambda w: "00" in w or "11" in w, 4, B)
    assert not m.accepts("0101")
    drawn("wanted-forbidden", lambda w: "aa" in w and "bb" not in w, 6)


@proves("ex-avoids-loop", "ex-even-blocks", "ex-gap")
def avoids():
    """The loop in the middle, blocks judged when they close, and a gap of at least k."""
    m = least(lambda w: "aab" not in w, 4)
    assert at(m, "aa") == at(m, "aaa") and m.accepts("a" * 1000)
    drawn("even-blocks", lambda w: all(len(r) % 2 == 0 for r in w.split("b")), 3, accepting=1)
    gap = lambda k: lambda w: all(len(z) >= k for z in w.split("1")[1:-1])
    drawn("gap", gap(2), 4, B, 3)
    assert all(gap(2)(w) == ("11" not in w and "101" not in w) for w in words(B, 10))
    for k in range(1, 5):
        least(gap(k), k + 2, B, look=6)


@proves("ex-two-places", "ex-equal-places", "ex-if-any")
def places():
    """Two tests, two places compared, and a test that short strings skip."""
    drawn("two-places", lambda w: len(w) >= 3 and w[0] == "a" and w[2] == "b", 5)
    least(lambda w: len(w) >= 3 and w[2] == "b", 5)
    drawn("equal-places", lambda w: len(w) >= 2 and w[0] == w[1], 5)
    for letters in ("ab", "abc", "abcd"):
        least(lambda w: len(w) >= 2 and w[0] == w[1], len(letters) + 3, letters, look=3, verify=6)
    m = drawn("if-there-is-one", lambda w: len(w) < 3 or w[2] == "a", 5, accepting=4)
    on = lambda q, w: Fsm(AB, q, m.accept, m.delta).accepts(w)
    assert not on("2", "b") and on("1", "b") and not on("1", "bb") and on("0", "bb")


@proves("ex-at-most", "ex-length-rem", "ex-one-or-three", "ex-length-merge")
def lengths():
    """An upper limit, another remainder, two lengths on one path, and two remainders that make one rule."""
    n = lambda rule, states, accepting=None: least(lambda w: rule(len(w)), states, AB, accepting)
    n(lambda k: k <= 2, 4, 3)
    assert not n(lambda k: k % 3 == 1, 3).accepts("")
    n(lambda k: k % 3 == 0 and k > 0, 4)
    n(lambda k: k == 1, 3)
    n(lambda k: k == 3, 5)
    drawn("one-or-three", lambda w: len(w) in (1, 3), 5)
    n(lambda k: k % 4 in (1, 3), 2)


@proves("ex-even-or", "ex-free-letter", "ex-weights")
def two_counts():
    """Three of four accept, a letter that loops, and a weighted sum."""
    least(lambda w: w.count("a") % 2 == 0 or w.count("b") % 2 == 0, 4, accepting=3)
    m = drawn("free-letter", lambda w: w.count("a") % 2 == 0 and w.count("b") % 2 == 0, 4, "abc", look=4, verify=7)
    assert all(row["c"] == {q} for q, row in m.delta.items())
    drawn("weights", lambda w: (w.count("a") + 2 * w.count("b")) % 4 == 0, 4)


@proves("ex-one-limit", "ex-between", "ex-one-each", "ex-limits-or")
def limits():
    """One limit, two limits on one count, a finite language, and limits joined by or."""
    least(lambda w: w.count("a") <= 1, 3)
    drawn("two-or-three", lambda w: 2 <= w.count("a") <= 3, 5, accepting=2)
    m = drawn("one-each", lambda w: w.count("a") == w.count("b") == 1, 5)
    assert [w for w in words(AB, 8) if m.accepts(w)] == ["ab", "ba"]
    drawn("limits-or", lambda w: w.count("a") <= 1 or w.count("b") <= 1, 9, accepting=8)
    least(lambda w: w.count("a") <= 1 and w.count("b") <= 1, 5)


@proves("ex-even-number", "ex-rem-two", "ex-no-zero", "ex-backwards")
def numbers():
    """Last bits, a start of its own, and the bits read backwards."""
    m = least(lambda w: val(w) % 2 == 0, 2, B)
    assert all(m.accepts(w) != w.endswith("1") for w in words(B, 8))
    least(lambda w: val(w) % 4 == 2, 3, B)
    assert all((val(w) % 4 == 2) == w.endswith("10") for w in words(B, 10))
    drawn("no-leading-zero", lambda w: w.startswith("1") and val(w) % 3 == 0, 5, B)
    for w in words(B, 10):
        assert val(w[::-1]) % 3 == val(w) * (2 if len(w) % 2 == 0 else 1) % 3
    least(lambda w: val(w[::-1]) % 3 == 0, 3, B)


@proves("ex-odd-length", "ex-two-stars", "ex-tail-ring")
def one_letter():
    """Odd lengths, two stars that do not mix, and a tail into a ring."""
    far = {"look": 20, "verify": 60}
    drawn("odd-length", lambda w: len(w) % 2 == 1, 2, "a", **far)
    drawn("two-stars", lambda w: len(w) % 2 == 0 or len(w) % 3 == 0, 6, "a", **far)
    least(lambda w: len(w) != 1, 3, "a", **far)
    m = drawn("tail-ring", lambda w: len(w) == 1 or (len(w) % 2 == 0 and len(w) >= 4), 5, "a", **far)
    assert m.delta["4"]["a"] == {"3"}


@proves("ex-digit-sum", "ex-robot", "ex-cups")
def running_values():
    """A sum, a place on a strip, and one ball among three cups against the whole arrangement."""
    drawn("digit-sum", lambda w: sum(map(int, w)) % 3 == 0, 3, "012", look=3, verify=7)

    def robot(w):
        cell = 1
        for c in w:
            cell += 1 if c == "R" else -1
            if not 1 <= cell <= 3:
                return False
        return cell == 3
    drawn("robot", robot, 4, "LR")

    def cups(w):
        at_ = [1, 2, 3]
        for c in w:
            i = 0 if c == "s" else 1
            at_[i], at_[i + 1] = at_[i + 1], at_[i]
        return at_
    drawn("cups", lambda w: cups(w)[0] == 1, 3, "st")
    least(lambda w: cups(w) == [1, 2, 3], 6, "st")
