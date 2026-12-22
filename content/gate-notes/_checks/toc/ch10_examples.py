"""Chapter 10: the answer of every worked example that opens on demand, worked out again."""
import itertools
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _decidability import CELLS, RE, WITH_REGEX, decidable
from _lib10 import CFG, DFA, IS_CORE, IS_RE, KINDS, TM, can_reduce, complement, pcp_grammars, pcp_search, prime_exponents, shortlex, tiny_machines
from _tricks import proves
from toclib import ROOT

done = set()
FOLDER = os.path.join(ROOT, "content/gate-notes/toc/10-undecidability")
TEXT = "".join(open(os.path.join(FOLDER, f), encoding="utf-8").read() for f in sorted(os.listdir(FOLDER)) if f.endswith(".md"))


FOLDED = set(re.findall(r'^::::example\{#([a-z0-9-]+) [^\n]*view="row"', TEXT, re.M))


def example(*ids):
    """Runs the check; the folded examples also count for finish() in ch10_tricks.py."""
    def run(check):
        proves(*FOLDED.intersection(ids))(check)
        done.update(ids)
        return check
    return run


def says(id, *parts):
    """The lesson's example holds these words: the numbers of the text are the numbers worked out here."""
    body = re.search(r"^::::example\{#%s .*?^::::$" % id, TEXT, re.M | re.S).group(0)
    for p in parts:
        assert str(p) in body, (id, p)


pairs_of_kinds = [(a, b) for a, b in itertools.product(KINDS, KINDS) if can_reduce(a, b)]
halt, loop = "re-only", complement("re-only")

# ── 1. Countable ────────────────────────────────────────────────────────────


@example("ex-one-letter-languages")
def one_letter():
    """n languages over one letter, cut off at a^0 … a^(n-1): the flipped diagonal is none of them."""
    for n in (1, 2, 3):
        for bits in itertools.product((0, 1), repeat=n * n):
            rows = [bits[i * n:(i + 1) * n] for i in range(n)]
            assert tuple(1 - rows[i][i] for i in range(n)) not in rows


@example("ex-subsets-of-regular")
def subsets_of_regular():
    """0*1* has infinitely many strings (n + 1 of each length n), so its subsets are subsets of an infinite list."""
    for n in range(9):
        assert sum(re.fullmatch("0*1*", "".join(w)) is not None for w in itertools.product("01", repeat=n)) == n + 1


@example("ex-length-bound")
def length_bound():
    """Languages with strings of length at most n: 2^(number of strings), a finite number, and each is finite."""
    for n in range(4):
        assert len(shortlex("01", 2 ** (n + 1) - 1)[-1]) == n and len(shortlex("01", 2 ** (n + 1))[-1]) == n + 1


@example("ex-choices", "ex-sequences")
def choices():
    """A finite subset is a number (add 2^a for each member a), one to one; so is an ultimately periodic
    sequence once start and block are written down. A free bit at n places gives 2^n, without end."""
    subsets = [s for r in range(6) for s in itertools.combinations(range(8), r)]
    assert len({sum(2**a for a in s) for s in subsets}) == len(subsets)
    for n in range(1, 8):
        assert len(set(itertools.product("01", repeat=n))) == 2**n


@example("ex-pair-number")
def pair_number():
    """(3, 2) in the list by sum, then by a."""
    listed = sorted(itertools.product(range(9), repeat=2), key=lambda p: (sum(p), p[0]))
    assert listed.index((3, 2)) == 18 and listed.index((0, 5)) == 15
    says("ex-pair-number", "**18**", 15)


@example("ex-three-functions")
def three_functions():
    """Functions as rows of values: 2^3 of them, and exactly one into a set with one member."""
    assert len(list(itertools.product((0, 1), repeat=3))) == 8
    assert all(len(list(itertools.product((7,), repeat=n))) == 1 for n in range(1, 9))
    says("ex-three-functions", "**8**", "**1**")


G = {"x": 2, "y": 3, "z": 4}


def word(n):
    e = prime_exponents(n) if n > 1 else []
    back = {v: k for k, v in G.items()}
    return "".join(back[k] for k in e) if e and all(k in back for k in e) else None


@example("ex-encode", "ex-broken-code", "ex-small-lists")
def codes():
    """The codes of <z, x>, the three powers 8, 6, 4, and every number below 1000 tried as a list."""
    assert word(16) == "z" and word(4) == "x"
    says("ex-encode", "2^{16}", "3^{4}")
    assert [word(e) for e in (8, 6, 4)] == ["y", None, "x"]
    lists = [n for n in range(2, 1000) if all(e and word(e) for e in prime_exponents(n))]
    assert lists == [16, 256]
    says("ex-small-lists", "**2** lists", 1296)


# ── 2. Halting ──────────────────────────────────────────────────────────────
@example("ex-halt", "ex-copycat", "ex-hello")
def own_code():
    """D halts (or prints) by a rule of what the judge says. The opposite rule has no answer that is true; copying has two."""
    fits = lambda rule: [a for a in (True, False) if rule(a) == a]
    assert fits(lambda a: not a) == [] and fits(lambda a: a) == [True, False]


@example("ex-refuses-self", "ex-blank", "ex-count-states")
def write_then_run():
    """A machine that starts on the blank tape, writes w and goes back does what M does on w, with |w| + 1 more states."""
    for w in ("1", "10", "011", "01101"):
        for m in itertools.islice(tiny_machines(["s"], ["0", "1", "_"]), 0, None, 7):
            d = dict(m.delta)
            for i, c in enumerate(w):  # the last writing step already moves left
                last = i == len(w) - 1
                d[f"w{i}", "_"] = ("back", c, "L") if last else (f"w{i + 1}", c, "R")
            d["back", "0"], d["back", "1"], d["back", "_"] = ("back", "0", "L"), ("back", "1", "L"), ("s", "_", "R")
            n = TM(d, "w0")
            a, b = m.halts_within(w, 25), n.halts_within("", 25 + 2 * len(w))
            assert (a is None) == (b is None) and (a is None or b == a + 2 * len(w)), (w, m.delta)
    says("ex-count-states", f"**{3 + 1 + 6}**")


@example("ex-never-prints", "ex-not-re-side", "ex-loops")
def both_sides():
    """The complement of RE but undecidable is not RE; the complement of not RE is one of two kinds, never recursive."""
    assert not IS_RE[loop]
    assert {complement(k) for k in KINDS if not IS_RE[k]} == {"re-only", "neither"}


def longest_run(n):
    """The longest run that stops, over every way n configurations can lead to each other."""
    best = 0
    for f in itertools.product([None, *range(n)], repeat=n):
        c, t = 0, 0
        while c is not None and t <= n:
            c, t = f[c], t + 1
        best = max(best, t if c is None else 0)
    return best


@example("ex-loop-in-8", "ex-ten-values", "ex-lba-count", "ex-three-cells")
def configurations():
    """n configurations: still running after n steps means for ever. The four counts."""
    assert all(longest_run(n) == n for n in range(1, 6))
    for id, n in {"ex-loop-in-8": 5 * 8 * 3**8, "ex-ten-values": 20 * 10**3, "ex-lba-count": 3 * 4 * 2**4, "ex-three-cells": 4 * 3 * 2**3}.items():
        says(id, n)


@example("ex-features", "ex-loop-variable")
def loop_variable():
    """for i = 1 to 10 { i = i - 1 }: the loop variable comes back to 1 each round."""
    i, seen = 1, []
    for _ in range(50):
        assert i <= 10
        i -= 1  # the body
        i += 1  # the loop
        seen.append(i)
    assert set(seen) == {1}


@example("ex-total-language")
def total_language():
    """f(n) = P_n(n) + 1 differs from each P_n at n, for any list of functions that always answer."""
    P = [lambda n: 0, lambda n: n, lambda n: n * n, lambda n: 2**n, lambda n: n % 3]
    f = lambda n: P[n](n) + 1
    assert all(f(k) != P[k](k) for k in range(len(P)))


# ── 3. Reductions ───────────────────────────────────────────────────────────
@example("ex-direction", "ex-chain", "ex-both-halts")
def arrows():
    """Every pair and triple of kinds that arrows allow."""
    assert {b for a, b in pairs_of_kinds if a == halt} == {"re-only", "neither"}
    assert {a for a, b in pairs_of_kinds if b == "recursive"} == {"recursive"}
    assert all(IS_RE[a] and IS_RE[b] for a, b in pairs_of_kinds for b2, c in pairs_of_kinds if b2 == b and IS_RE[c])
    assert {p for p in KINDS if can_reduce(halt, p) and can_reduce(loop, p)} == {"neither"}


@example("ex-regular-does-not")
def regular_does_not_come_back():
    """w is 0^n1^n exactly when f(w) = 1. 0^n1^n has no finite automaton: 0, 00, 000, … all need different states."""
    form = lambda w: w == "0" * (len(w) // 2) + "1" * (len(w) // 2)
    f = lambda w: "1" if form(w) else "0"
    assert all(form(w) == (f(w) in {"1"}) for w in shortlex("01", 511))
    assert all(form("0" * i + "1" * i) and not form("0" * j + "1" * i) for i in range(12) for j in range(12) if i != j)


@example("ex-build", "ex-one-string", "ex-from-empty")
def two_cases():
    """L(N) in the two cases, over a finite window of strings; a question proves something when its answers differ."""
    S = frozenset(shortlex("01", 31))
    differ = lambda a, b, q: q(a) != q(b)
    assert differ(S, frozenset(), lambda L: "11" in L)
    assert not differ(S, frozenset({"1"}), lambda L: not L) and differ(S, frozenset({"1"}), lambda L: len(L) == 1)
    some = [frozenset(), S, frozenset({"0"}), frozenset({"", "01"})]
    assert all((L == frozenset()) == (not L) for L in some)  # equal to the machine that rejects everything


@example("ex-stopwatch")
def stopwatch():
    """N halts on x exactly when M has not halted on w within |x| steps."""
    for m in tiny_machines(["s"], ["1", "_"]):
        for w in ("", "1", "11"):
            t = m.halts_within(w, 30)
            halts_on = [m.halts_within(w, n) is None for n in range(12)]
            assert all(halts_on) == (t is None or t >= 12)
            assert t is None or halts_on == [n < t for n in range(12)]


@example("ex-enter", "ex-five-times")
def five_visits():
    """Every stop is sent to q, and q waits there: five visits exactly when M halts."""
    for m in tiny_machines(["s"], ["1", "_"]):
        d = dict(m.delta)
        for sym in "1_":
            d.setdefault(("s", sym), ("q0", sym, "R"))
            for i in range(5):
                if i < 4:
                    d[f"q{i}", sym] = (f"q{i + 1}", sym, "R")
        for w in ("", "1", "11"):
            visits = sum(q.startswith("q") for q, _, _ in TM(d, "s").trace(w, 40))
            assert (visits >= 5) == (m.halts_within(w, 30) is not None)


def two_state():
    """A sample of the machines with two states over 1 and blank."""
    return itertools.islice(tiny_machines(["s", "t"], ["1", "_"]), 0, None, 3)


@example("ex-moves-left", "ex-first-change")
def basic_events():
    """k = 2 states: the first left move comes within |w| + k + 1 steps or never; the first changed symbol
    comes before a (state, place) pair repeats or the head is k + 1 cells outside w, or never."""
    for m in two_state():
        for w in ("", "1", "11"):
            t = m.trace(w, 60)
            left = [i for i in range(1, len(t)) if t[i][2] < t[i - 1][2]]
            assert not left or left[0] <= len(w) + 2 + 1
            changed = [i for i in range(1, len(t)) if any(t[i][1].get(p, "_") != t[i - 1][1].get(p, "_") for p in (t[i - 1][2],))]
            limit = 2 * (len(w) + 2 * 3 + 1) + 1
            assert not changed or changed[0] <= limit


@example("ex-no-writing")
def no_writing():
    """A machine with k states that only sees blanks stops within k steps or never: every table with 1 to 5 states."""
    assert all(longest_run(k) == k for k in range(1, 6))
    says("ex-no-writing", "run 5 steps")


@example("ex-one-does-one-not")
def one_and_not_the_other():
    """HALT <= X and co-HALT <= X leave only one kind."""
    assert {x for x in KINDS if can_reduce(halt, x) and can_reduce(loop, x)} == {"neither"}


# ── 4. Rice ─────────────────────────────────────────────────────────────────
# Languages as subsets of a few strings. A property that can be seen in a finite run is kept when the language grows.
WORLD = [frozenset(s) for r in range(6) for s in itertools.combinations(["", "0", "1", "01", "11"], r)]
grows = lambda P: all(P(b) for a in WORLD for b in WORLD if P(a) and a <= b)


@example("ex-rice", "ex-nontrivial", "ex-exactly", "ex-common-string", "ex-at-most")
def properties():
    """Nontrivial or not; and which side is lost when a language grows (then it is not RE)."""
    varies = lambda P: {P(L) for L in WORLD} == {True, False}
    even = lambda L: any(len(w) % 2 == 0 for w in L)
    assert varies(even) and not varies(lambda L: L <= max(WORLD, key=len))
    exact = lambda L: L == {"01"}
    assert not grows(exact) and not grows(lambda L: not exact(L))
    assert all(grows(lambda L, M=M: bool(L & M)) for M in WORLD)
    assert grows(lambda L: len(L) >= 4) and not grows(lambda L: len(L) <= 3)
    assert grows(lambda L: "01" in L)
    assert CELLS["disjoint"]["RE"][0] == "coRE"  # so “not disjoint” is RE


@example("ex-limit", "ex-cube-steps", "ex-some-k")
def limits():
    """A machine that stops within k steps on every input of length <= k + 1 stops so on every input: to see
    that there is no move after k steps it reads one symbol more."""
    for m in tiny_machines(["s"], ["0", "1", "_"]):
        for k in (1, 2, 3):
            fast = lambda w: m.halts_within(w, k) is not None
            assert all(map(fast, shortlex("01", 2 ** (k + 2) - 1))) == all(map(fast, shortlex("01", 63)))


# ── 5. The table ────────────────────────────────────────────────────────────
@example("ex-table", "ex-regular-grammars", "ex-longer-than", "ex-hidden-rows", "ex-mixed", "ex-dpda-dfa")
def rows_and_columns():
    """Each example is a cell of the table, or a sum of cells."""
    d = decidable
    assert [False, d("finiteness", "CFL"), d("equality", "REG"), d("membership", "RE")] == [False, True, True, False]
    assert d("equality", "REG") and WITH_REGEX["L(G) and L(R) disjoint"][0]
    assert not d("universality", "CFL") and d("emptiness", "CFL")
    assert [WITH_REGEX["L(G) subset of L(R)"][0], WITH_REGEX["L(R) subset of L(G)"][0], d("membership", "CSL"), d("emptiness", "CSL")] == [True, False, True, False]
    assert d("equality", "DCFL") and not WITH_REGEX["L(G) = L(R)"][0]
    # (b): a language and its reversal are empty together
    for g in (CFG({"S": ["aSb", ""]}), CFG({"S": ["aS"]}), CFG({"S": ["AB"], "A": ["a"], "B": ["bB"]})):
        L = g.language(6)
        assert (not L) == (not (L | {w[::-1] for w in L})) == g.is_empty()


@example("ex-finite-regex")
def finite_regex():
    """Finite against finite: list both. An infinite L(G) is found first."""
    F = {"ab", "a"}
    for rules, want in (({"S": ["ab", "a"]}, True), ({"S": ["a", "aS"]}, False), ({"S": ["a"]}, False)):
        g = CFG(rules)
        assert (not g.is_infinite() and g.language(8) == F) == want


# ── 6. Post's dominoes ──────────────────────────────────────────────────────
def spell(tiles, seq):
    return tuple("".join(tiles[i][s] for i in seq) for s in (0, 1))


@example("ex-match", "ex-no-start", "ex-longer-match", "ex-never-ends")
def dominoes():
    """The matches, and the two sets without one: the search ends with no overhang left."""
    assert spell([("ab", "a"), ("b", "bb")], [0, 1]) == ("abb", "abb")
    assert pcp_search([("ab", "ba"), ("b", "ab"), ("ba", "a")], 20) == (None, True)
    assert pcp_search([("a", "ab"), ("b", "ca"), ("ca", "a"), ("abc", "c")], 9)[0] == [0, 1, 2, 0, 3]
    assert spell([("a", "ab"), ("b", "ca"), ("ca", "a"), ("abc", "c")], [0, 1, 2, 0, 3]) == ("abcaaabc",) * 2
    assert pcp_search([("a", "ab"), ("ab", "b")], 20) == (None, True)


@example("ex-grammar", "ex-write-string", "ex-one-tree", "ex-finite-common")
def two_grammars():
    """Common strings are matches; every string of G1 has one row of tiles; two matches in a row are a match."""
    tiles = [("ab", "a"), ("b", "bb")]
    g1, g2 = pcp_grammars(tiles)
    assert "abb21" in g1.language(5) & g2.language(5)
    twice = spell(tiles, [0, 1, 0, 1])
    assert twice[0] == twice[1]
    same_top = [("a", "b"), ("a", "ab")]
    rows = [r for n in range(1, 5) for r in itertools.product((0, 1), repeat=n)]
    strings = [spell(same_top, r)[0] + "".join(str(i + 1) for i in reversed(r)) for r in rows]
    assert len(set(strings)) == len(rows)


written = set(re.findall(r"^::::example\{#([a-z0-9-]+)", TEXT, re.M)) - {"ex-count-sets", "ex-decode"}  # those two: ch10_lessons.py
assert written == done, written ^ done
print(f"{len(done)} worked examples agree")
