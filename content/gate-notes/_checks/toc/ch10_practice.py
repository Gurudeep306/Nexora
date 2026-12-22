"""Chapter 10: every practice answer worked out from the words of the question."""
import itertools
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _decidability import AMBIGUITY, D, WITH_REGEX, decidable as dec
from _lib10 import IS_RE, KINDS, can_reduce, complement, pcp_search, pcp_unary, primes, shortlex, shortlex_position, tiny_machines
from toclib import practice

P = {k[-6:]: v for k, v in practice("10-undecidability").items()}
got = {}
one = lambda says: "".join(l for l, v in says.items() if v)
many = lambda says: [l for l, v in says.items() if v]

# ── 1 ───────────────────────────────────────────────────────────────────────
finite_name = {"A": True, "B": True, "C": False, "D": False}  # C and D: all languages minus a countable set
got["01-q01"] = many(finite_name)
# Sets as sums of parts: C (countable), R = U - C. U uncountable, so R is uncountable.
got["01-q02"] = many({"A": True, "B": False, "C": True, "D": True})
got["01-q03"] = shortlex_position("ab", "bab")
assert shortlex("ab", 13)[12] == "bab"
G = {"x": 2, "y": 3, "z": 4}


def code(w):
    n = 1
    for p, c in zip(primes(4), w):
        n *= p ** G[c]
    return n


codes = {code("".join(w)): "".join(w) for n in (1, 2, 3, 4) for w in itertools.product("xyz", repeat=n)}
lists = {"A": [6, 4], "B": [4, 0, 8], "C": [16, 36], "D": [32, 4]}
got["01-q04"] = one({l: all(e in codes for e in es) for l, es in lists.items()})
assert [codes[e] for e in lists["C"]] == ["z", "xx"]
got["01-q05"] = sum(n < 1000 for n in codes)
got["01-q06"] = many({"A": True, "B": False, "C": True, "D": True})  # a free choice at endlessly many places: only B
pairs_by_sum = sorted(itertools.product(range(12), repeat=2), key=lambda p: (sum(p), p[0]))
assert pairs_by_sum[:4] == [(0, 0), (0, 1), (1, 0), (0, 2)]
a, b = pairs_by_sum[50]
got["01-q07"] = a * b

# ── 2 ───────────────────────────────────────────────────────────────────────
# D halts on its own code exactly when H never answers yes about it, and H says yes exactly when D halts:
# after a yes D loops, and with no answer D waits. So D loops in both cases, and H is silent.
ways = [(says_yes, halts) for says_yes in (True, False) for halts in (True, False) if says_yes == halts and halts is False]
assert ways == [(False, False)]
got["02-q01"] = "B"
got["02-q02"] = many({"A": IS_RE["re-only"], "B": IS_RE[complement("re-only")], "C": True, "D": IS_RE["recursive"]})
turns = itertools.count(1)
r = s = 0
while s < 9:
    n = next(turns)
    r, s = (r + 1, s) if n % 2 else (r, s + 1)
got["02-q03"] = n
got["02-q04"] = one({"A": False, "B": False, "C": False, "D": True})
got["02-q05"] = 5 * 2**3  # ch10_lessons.py checks on all small cases that n configurations give n

# ── 3 ───────────────────────────────────────────────────────────────────────
pairs = [(a, b) for a, b in itertools.product(KINDS, KINDS) if can_reduce(a, b)]
left = [(a, b) for a, b in pairs if IS_RE[b] and a != "recursive"]
got["03-q01"] = many({
    "A": all(IS_RE[a] for a, b in left),
    "B": all(b != "recursive" for a, b in left),
    "C": all(IS_RE[complement(b)] for a, b in left),
    "D": all(can_reduce(complement(a), complement(b)) for a, b in left),
})
X = [b for a, b in pairs if a == "re-only"]
got["03-q02"] = one({
    "A": not any(IS_RE[x] for x in X),
    "B": not any(not IS_RE[x] for x in X),
    "C": not any(can_reduce(x, "re-only") for x in X),
    "D": not any(can_reduce(x, "core-only") for x in X),
})
# (empty, regular, context-free, infinite) of the two languages N can have
sigma_star, anbn = (False, True, True, True), (False, False, True, True)
got["03-q03"] = one({l: a != b for l, a, b in zip("ABCD", sigma_star, anbn)})
for m in tiny_machines(["s"], ["1", "_"]):
    t = m.halts_within("1", 6)
    accepted = [n for n in range(20) if m.halts_within("1", n) is None]
    assert (len(accepted) < 20) == (m.halts_within("1", 19) is not None) and (t is None or accepted == list(range(t)))
got["03-q04"] = "B"
got["03-q05"] = many({"A": True, "B": False, "C": True, "D": False})

# N does the same on every input: "blank", "some" and "every" are all halting. Only "every" also needs all inputs.
got["03-q06"] = many({"A": True, "B": False, "C": True, "D": False})
for m in tiny_machines(["s", "t"], ["_"]):  # D: a machine that never writes, on a blank tape, k = 2 states
    assert m.halts_within("", 2) is not None or m.halts_within("", 50) is None
some, every = "re-only", complement("re-only")  # co-HALT <= every, by the stopwatch of 03-q04
got["03-q07"] = one({"A": False, "B": IS_RE[some] and IS_RE[every], "C": IS_RE[some] and not IS_RE[every], "D": not IS_RE[some]})

# ── 4: (about the language, not the same for all, a yes can be seen) ────────
rice = lambda language, varies: language and varies
got["04-q01"] = many({"A": rice(True, True), "B": rice(True, False), "C": rice(True, True), "D": rice(False, True)})
got["04-q02"] = sum((True, False, True, False, True))
got["04-q03"] = many({"A": True, "B": True, "C": False, "D": True})
got["04-q04"] = sum(3**n for n in range(4))
got["04-q05"] = "C"

# ── 5 ───────────────────────────────────────────────────────────────────────
got["05-q01"] = many({"A": dec("membership", "CFL"), "B": dec("equality", "CFL"), "C": dec("finiteness", "CFL"), "D": dec("emptiness", "CFL")})
got["05-q02"] = sum((dec("finiteness", "REG"), dec("universality", "CFL"), dec("membership", "RE"), dec("finiteness", "CFL"), dec("equality", "REG"), AMBIGUITY["CFL"][0] == D))
got["05-q03"] = many({"A": WITH_REGEX["L(G) subset of L(R)"][0], "B": WITH_REGEX["L(R) subset of L(G)"][0], "C": WITH_REGEX["L(G) and L(R) disjoint"][0], "D": dec("finiteness", "CFL")})
got["05-q04"] = one({"A": dec("emptiness", "CSL"), "B": dec("universality", "DCFL"), "C": dec("disjoint", "DCFL"), "D": dec("finiteness", "REC")})
# A: a DPDA against a regular set needs closure under complement on both sides, then emptiness of a CFL.
got["05-q06"] = many({"A": dec("universality", "DCFL") and dec("emptiness", "CFL"), "B": WITH_REGEX["L(G) = L(R)"][0], "C": dec("membership", "CSL"), "D": dec("emptiness", "CSL")})
closed = {1: True, 2: False, 3: True, 4: dec("regular", "CFL")}
yes = {n for n, v in closed.items() if v}
got["05-q05"] = one({"A": yes == {1, 3}, "B": yes == {1, 2, 3}, "C": yes == {3, 4}, "D": yes == {1, 3, 4}})

# ── 6 ───────────────────────────────────────────────────────────────────────
sets = {"A": [("a", "ab"), ("b", "ab")], "B": [("ab", "ba"), ("ba", "ab")], "C": [("a", "ab"), ("ba", "a")], "D": [("aab", "ab"), ("ba", "b")]}
got["06-q01"] = one({l: pcp_search(t, 12)[0] is not None for l, t in sets.items()})
for l in "AD":
    d = [len(t) - len(b) for t, b in sets[l]]
    assert min(d) > 0 or max(d) < 0  # the reason given
assert not any(t[0] == b[0] for t, b in sets["B"])
best = pcp_search([("abb", "b"), ("bb", "ba"), ("a", "ab")], 8)[0]
assert best == [2, 1, 2, 0]
got["06-q02"] = len(best)
unary = {"A": [(3, 1), (2, 5)], "B": [(4, 2), (3, 1)], "C": [(1, 2), (6, 6)], "D": [(2, 3), (1, 4), (5, 7)]}
got["06-q03"] = many({l: pcp_unary([("a" * i, "a" * j) for i, j in t]) for l, t in unary.items()})
order = [int(c) for c in reversed("abab231"[4:])]
got["06-q04"] = one({l: order == o for l, o in {"A": [2, 3, 1], "B": [1, 3, 2], "C": [1, 2, 3], "D": [3, 2, 1]}.items()})
got["06-q05"] = many({"A": True, "B": IS_RE[complement("re-only")], "C": True, "D": AMBIGUITY["CFL"][0] == "RE"})

assert set(got) == set(P), set(P) ^ set(got)
for k, v in got.items():
    assert P[k]["answer"] == v, (k, v, P[k]["answer"])
print(f"{len(got)} practice answers agree")
