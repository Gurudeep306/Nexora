"""Chapter 10: the figures, worked examples, rules and the decidability table of all six lessons."""
import itertools
import os
import random
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _decidability import CELLS, FIGURE_ROWS, GIVEN, WITH_REGEX, D, RE, decidable
from _figures10 import FIGURES, stale
from _lib10 import CFG, DFA, IS_CORE, IS_RE, KINDS, TM, can_reduce, complement, diagonal, pcp_grammars, pcp_search, pcp_unary, prime_exponents, shortlex, shortlex_position, tiny_machines

assert stale() == [], f"run _figures10.py: {stale()}"

# ── 1. Lists, the diagonal, codes ───────────────────────────────────────────
words = shortlex("ab", 200)
assert all(shortlex_position("ab", w) == i for i, w in enumerate(words))
for bits in itertools.product([False, True], repeat=9):
    table = [list(bits[i : i + 3]) for i in (0, 3, 6)]
    assert diagonal(table) not in table
LETTERS = {2: "x", 3: "y", 4: "z"}


def word(n):
    e = prime_exponents(n) if n > 1 else None
    return "".join(LETTERS[k] for k in e) if e and all(k in LETTERS for k in e) else None


assert [word(36), word(8)] == ["xx", "y"]  # ex-decode
assert [word(e) for e in FIGURES["list-code"]["exps"]] == ["x", "xy", "y"]
assert word(5) is None

# ── 2. Two recognisers; finite memory ───────────────────────────────────────
# A set is recursive exactly when it and its complement are RE.
assert all((k == "recursive") == (IS_RE[k] and IS_CORE[k]) and IS_CORE[k] == IS_RE[complement(k)] for k in KINDS)
# n configurations: a run that lasts n steps never ends, and one of n - 1 steps may.
for n in range(1, 6):
    longest = 0
    for f in itertools.product([None, *range(n)], repeat=n):
        c, t = 0, 0
        while c is not None and t <= n:
            c, t = f[c], t + 1
        if c is None:
            longest = max(longest, t)
    assert longest == n  # n lines run, then it stops: still running after n steps means for ever

# ── 3. Reductions ───────────────────────────────────────────────────────────
for a, b in itertools.product(KINDS, KINDS):
    assert can_reduce(a, b) == can_reduce(complement(a), complement(b))  # complement both sides
    for c in KINDS:
        assert not (can_reduce(a, b) and can_reduce(b, c)) or can_reduce(a, c)
# The frame "run M on w, then accept": N accepts all or nothing.
for m in tiny_machines(["s"], ["1", "_"]):
    halts = m.halts_within("11", 20) is not None
    N = lambda x: halts  # x is never looked at
    assert {N(x) for x in shortlex("01", 15)} == {halts}

# ── 4. A step limit ─────────────────────────────────────────────────────────
assert len(shortlex("01", 15)) == 1 + 2 + 4 + 8 and max(map(len, shortlex("01", 15))) == 3
for m in tiny_machines(["s"], ["0", "1", "_"]):
    for w in shortlex("01", 63):
        assert len(m.trace(w, 3)) == len(m.trace(w[:3], 3))

# ── 5. The table ────────────────────────────────────────────────────────────
for q, row in CELLS.items():
    assert set(row) == set(GIVEN), q
    # A problem on a bigger class is at least as hard: DFAs are CFGs, CFGs are LBAs, LBAs are deciders.
    chain = [decidable(q, g) for g in ("REG", "DCFL", "CFL", "CSL", "REC", "RE")]
    assert chain == sorted(chain, reverse=True), q
assert [decidable(q, "CFL") for q, _, _ in FIGURE_ROWS] == [True] * 3 + [False] * 4
assert all(decidable(q, "REG") and not decidable(q, "RE") for q, _, _ in FIGURE_ROWS)
assert [q for q in CELLS if decidable(q, "REC")] == ["membership"] == [q for q in CELLS if decidable(q, "CSL")]
assert {q for q in CELLS if decidable(q, "DCFL")} - {q for q in CELLS if decidable(q, "CFL")} == {"universality", "equality", "regular"}
# The algorithms the table names, against brute force on every DFA with 2 states and on random grammars.
sigma = "ab"
strings = shortlex(sigma, 127)
dfas = [DFA({(q, c): t[2 * q + i] for q in (0, 1) for i, c in enumerate(sigma)}, 0, acc, sigma) for t in itertools.product((0, 1), repeat=4) for acc in ((), (0,), (1,), (0, 1))]
for m in dfas:
    L = [w for w in strings if m.run(w)]
    assert m.is_empty() == (not L)
    assert m.is_infinite() == any(2 <= len(w) < 4 for w in L)
    assert m.complement().is_empty() == (len(L) == len(strings))
for a, b in itertools.product(dfas[::3], dfas[::3]):
    assert a.product(b, lambda x, y: x != y).is_empty() == all(a.run(w) == b.run(w) for w in strings[:31])
    assert a.product(b, lambda x, y: x and y).is_empty() == (not any(a.run(w) and b.run(w) for w in strings[:31]))
random.seed(10)
for _ in range(400):
    rhs = lambda: "".join(random.choice("abSAB") for _ in range(random.choice((0, 1, 1, 2, 2, 3))))
    g = CFG({v: [rhs() for _ in range(random.choice((1, 2)))] for v in "SAB"})
    L = g.language(7)
    if L:
        assert not g.is_empty()
    if g.is_empty():
        assert not L
    # Lengths only: read b as a. Without a growing cycle a string has at most 3 * 3 * 3 letters.
    flat = CFG({v: [r.replace("b", "a") for r in rs] for v, rs in g.rules.items()})
    assert g.is_infinite() == any(len(w) > 27 for w in flat.language(54))
    for w in ("", "a", "ab", "aab", "abab"):
        assert g.generates(w) == (w in L)
assert [v for v, _ in WITH_REGEX.values()] == [False, False, True, True]

# ── 6. Post's dominoes ──────────────────────────────────────────────────────
spell = lambda tiles, seq, side: "".join(tiles[i][side] for i in seq)
both = lambda tiles, seq: spell(tiles, seq, 0) == spell(tiles, seq, 1)
closes, never = FIGURES["dominoes"]["sets"]
assert both(closes["tiles"], closes["seq"]) and spell(closes["tiles"], closes["seq"], 0) == "bbabbaba"
assert all(len(t) > len(b) for t, b in never["tiles"])
twin = FIGURES["twin"]["tiles"]
assert both(twin, [0, 1]) and spell(twin, [0, 1], 0) == "abb" and not both(twin, [1, 0]) and both(twin, [0, 1, 0, 2])
lay = FIGURES["try-dominoes"]["tiles"]
assert pcp_search(lay, 9)[0] is not None
# One letter: the rule against search. A match needs at most (largest gap) * 2 tiles.
for tiles in itertools.combinations([(i, j) for i in range(1, 5) for j in range(1, 5)], 2):
    t = [("a" * i, "a" * j) for i, j in tiles]
    assert pcp_unary(t) == (pcp_search(t, 8)[0] is not None), tiles
# Two grammars: a common string is a match, written with its tile numbers in reverse.
for tiles in (twin, closes["tiles"], never["tiles"], [["ab", "ba"], ["ba", "ab"]]):
    g1, g2 = pcp_grammars(tiles)
    want = set()
    for n in range(1, 5):
        for seq in itertools.product(range(len(tiles)), repeat=n):
            s = spell(tiles, seq, 0) + "".join(str(i + 1) for i in reversed(seq))
            if both(tiles, seq) and len(s) <= 9:
                want.add(s)
    assert g1.language(9) & g2.language(9) == want
print("chapter 10: figures, examples, rules and the table are right")
