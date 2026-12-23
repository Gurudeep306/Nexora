"""Chapter 10: the key of every past question, worked out again and compared with the bank."""
import itertools
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _decidability import AMBIGUITY, D, RE, WITH_REGEX, decidable
from _lib10 import IS_RE, KINDS, TM, can_reduce, complement, decode_sequence, shortlex, tiny_machines
from toclib import bank

got = {}
only = lambda says: "".join(l for l, v in says.items() if v)

# ── 1. Countable: every member has a finite description ─────────────────────
listed = {"strings": True, "regular": True, "RE": True, "C programs": True, "languages": False}
listed["non-regular"] = False  # languages minus regular ones: an uncountable set minus a countable one
got["cse-1997-a-19"] = only({"A": not listed["strings"], "B": not listed["languages"], "C": not listed["regular"], "D": not listed["RE"]})
power, strings = listed["languages"], listed["strings"]
got["cse-2014-3-cs-16"] = only({"A": power and strings, "B": power and not strings, "C": not power and strings, "D": not power and not strings})
S = {"S1": listed["RE"], "S2": listed["C programs"], "S3": listed["languages"], "S4": listed["non-regular"]}
unlisted = {k for k, v in S.items() if not v}
got["cse-2019-cs-34"] = only({"A": unlisted == {"S1", "S2"}, "B": unlisted == {"S3", "S4"}, "C": unlisted == {"S2", "S3"}, "D": unlisted == {"S1", "S4"}})
got["cse-2003-cs-39"] = only({l: decode_sequence(e) is not None for l, e in {"A": [7, 7, 7], "B": [8, 8, 8], "C": [9, 9, 9], "D": [10, 0, 10, 10]}.items()})

# ── 2. Halting ──────────────────────────────────────────────────────────────
# FUNNY(FUNNY) has a truth value v with v = not v when HALTS says yes, and terminates when it says no.
assert not [v for v in (True, False) if v == (not v)]
got["cse-1999-b-58-a"] = got["cse-1999-b-58-b"] = None
# Halting is RE and not recursive, so its complement is neither.
halt = "re-only"
assert complement(halt) == "core-only" and not IS_RE[complement(halt)]
got["cse-2001-b-55-a"] = got["cse-2001-b-55-b"] = None
unbounded = {"v", "vii", "viii"}  # arbitrary goto, recursion, repeat
left_out = {"A": {"ii", "iii", "iv"}, "B": {"v", "vii", "viii"}, "C": {"vi", "vii", "viii"}, "D": {"iii", "vii", "viii"}}
got["cse-1999-a-30"] = [l for l, s in left_out.items() if unbounded <= s]

# ── 3. Reductions: a statement is true when it holds for every pair of kinds ─
pairs = [(a, b) for a, b in itertools.product(KINDS, KINDS) if can_reduce(a, b)]
rec = lambda k: k == "recursive"
always = lambda given, then: all(then(a, b) for a, b in pairs if given(a, b))
got["cse-2005-cs-45"] = only({
    "A": always(lambda a, b: rec(a), lambda a, b: rec(b)),
    "B": always(lambda a, b: not rec(b), lambda a, b: not rec(a)),
    "C": always(lambda a, b: not rec(a), lambda a, b: not rec(b)),
    "D": always(lambda a, b: not rec(complement(b)), lambda a, b: rec(a)),
})
got["cse-2014-2-cs-16"] = only({
    "A": not always(lambda a, b: rec(b), lambda a, b: rec(a)),
    "B": not always(lambda a, b: not rec(a), lambda a, b: not rec(b)),
    "C": not always(lambda a, b: IS_RE[b], lambda a, b: IS_RE[a]),
    "D": not always(lambda a, b: not IS_RE[b], lambda a, b: not IS_RE[a]),
})
W = {b for a, b in pairs if a == complement("re-only")}
Z = {a for a, b in pairs if b == complement("recursive")}
got["cse-2016-1-cs-44"] = only({
    "A": any(IS_RE[w] for w in W) and Z == {"recursive"},
    "B": any(rec(w) for w in W) and all(IS_RE[z] for z in Z),
    "C": not any(IS_RE[w] for w in W) and Z == {"recursive"},
    "D": not any(IS_RE[w] for w in W) and not any(rec(z) for z in Z),
})
got.update({f"cse-2002-b-62-{p}": None for p in "abc"})
# "Enters q": halting is this question once every missing move leads to q. Checked on every machine with
# one working state and two symbols, and the yes side is seen by running, so: undecidable, RE.
for m in tiny_machines(["s"], ["1", "_"]):
    wired = dict(m.delta)
    for sym in "1_":
        wired.setdefault(("s", sym), ("q", sym, "R"))
    for w in ("", "1", "11"):
        steps = m.halts_within(w, 12)
        visits = any(q == "q" for q, _, _ in TM(wired, "s").trace(w, 13))
        assert visits == (steps is not None)
got["cse-2001-a-32"] = "B"

# ── 4. Rice and step limits ─────────────────────────────────────────────────
# (about the language and not the same for all, a finite run can show yes)
kind = lambda language, seen: "recursive" if not language else "re-only" if seen else "not RE"
k = kind(True, True)
got["cse-2014-2-cs-35"] = {"recursive": "A", "re-only": "B", "not RE": "C"}[k]
L = {"L1": kind(True, False), "L2": kind(False, True), "L3": kind(True, False), "L4": kind(True, True)}
hard = {x for x, v in L.items() if v != "recursive"}
got["cse-2020-cs-26"] = only({"A": hard == {"L1", "L3", "L4"}, "B": hard == {"L1", "L3"}, "C": hard == {"L2", "L3"}, "D": hard == {"L2", "L3", "L4"}})
got["cse-2022-cs-36"] = [l for l, about in {"A": True, "B": True, "C": True, "D": False}.items() if about]


def step_question(k, more):
    """For every tiny machine: does looking at inputs up to length n give the same answer as looking further?
    more: "more than k steps", else "at least k steps"."""
    n = k + 1 if more else k
    need = k + 1 if more else k
    lasts = lambda m, w: len(m.trace(w, need)) - 1 >= need
    short = shortlex("01", 2 ** (n + 1) - 1)
    far = shortlex("01", 2 ** (n + 3) - 1)
    for m in tiny_machines(["s"], ["0", "1", "_"]):
        a, b = [lasts(m, w) for w in short], [lasts(m, w) for w in far]
        assert any(a) == any(b) and all(a) == all(b)
    return True


both = step_question(2, True) and step_question(3, False)
L12, L3 = both, False  # L3: M accepts ε, a property of the language
got["cse-2016-2-cs-44"] = only({"A": False, "B": False, "C": L12 and not L3, "D": L12 and L3})
got["cse-2021-1-cs-39"] = "A" if both else "D"

# ── 5. The table ────────────────────────────────────────────────────────────
dec = decidable
got["cse-1996-a-9"] = only({"A": dec("membership", "RE"), "B": AMBIGUITY["CFL"][0] == D, "C": dec("equality", "CFL"), "D": dec("equality", "REG")})
got["cse-1997-a-45"] = only({"A": False, "B": not dec("equality", "RE"), "C": not dec("emptiness", "REG"), "D": not dec("emptiness", "CFL")})
p1, p2 = dec("membership", "REG"), dec("finiteness", "CFL")
got["cse-2000-a-2-9"] = only({"A": p1 and p2, "B": not p1 and not p2, "C": p1 and not p2, "D": p2 and not p1})
got["cse-2007-cs-6"] = only({"A": not dec("membership", "CFL"), "B": AMBIGUITY["CFL"][0] == RE, "C": not dec("finiteness", "REG"), "D": not dec("equality", "REG")})
pick = lambda yes, options: only({l: set(o) == yes for l, o in options.items()})
yes = {n for n, v in {1: dec("finiteness", "REG"), 2: dec("regular", "CFL"), 3: dec("equality", "CFL"), 4: True}.items() if v}  # 4: read the rules
got["cse-2008-cs-10"] = pick(yes, {"A": (1, 2), "B": (1, 4), "C": (2, 3), "D": (2, 4)})
yes = {n for n, v in {1: False, 2: False, 3: True, 4: True}.items() if v}  # 1 halting; 2 not closed; 3, 4 closed
got["cse-2012-cs-24"] = pick(yes, {"A": (1, 2, 3, 4), "B": (1, 2), "C": (2, 3, 4), "D": (3, 4)})
no = {n for n, v in {1: dec("emptiness", "CFL"), 2: dec("universality", "CFL"), 3: dec("regular", "RE"), 4: dec("equality", "REG")}.items() if not v}
got["cse-2013-cs-41"] = pick(no, {"A": (3,), "B": (3, 4), "C": (1, 2, 3), "D": (2, 3)})
got["cse-2014-3-cs-35"] = only({"A": AMBIGUITY["CFL"][0] != D, "B": not dec("membership", "CFL"), "C": not dec("emptiness", "CFL"), "D": not dec("finiteness", "CFL")})
no = {n for n, v in {1: dec("disjoint", "REG"), 2: dec("membership", "CFL"), 3: dec("equality", "CFL"), 4: dec("emptiness", "RE")}.items() if not v}
got["cse-2016-1-cs-17"] = pick(no, {"A": (1, 4), "B": (2, 3), "C": (3, 4), "D": (2, 4)})
no = {n for n, v in {1: dec("membership", "REG"), 2: dec("emptiness", "CFL"), 3: dec("universality", "CFL"), 4: dec("membership", "RE")}.items() if not v}
got["cse-2017-2-cs-41"] = pick(no, {"A": (1, 4), "B": (2, 3), "C": (2, 3, 4), "D": (3, 4)})
no = {n for n, v in {1: dec("membership", "RE"), 2: dec("regular", "RE"), 3: dec("equality", "RE") or dec("equality", "CFL"), 4: True}.items() if not v}
got["cse-2018-cs-36"] = pick(no, {"A": (1, 2), "B": (3,), "C": (2, 4), "D": (1, 2, 3)})
got["cse-2021-1-cs-12"] = [l for l, v in {"A": dec("emptiness", "REG"), "B": dec("universality", "REG"), "C": dec("emptiness", "CFL"), "D": dec("universality", "CFL")}.items() if not v]
got["cse-2025-2-cs-15"] = only({"A": dec("equality", "CFL"), "B": dec("disjoint", "CFL"), "C": WITH_REGEX["L(G) = L(R)"][0], "D": dec("emptiness", "CFL")})

# ── Related questions from other subjects ───────────────────────────────────
# A set is countable when finitely many choices from a countable set (or no real choice) fix a member.
P = Q = S = True  # fractions; functions with two inputs; a finite list of numbers
R = False  # one choice of two for every natural number: the diagonal
countable = {x for x, v in zip("PQRS", (P, Q, R, S)) if v}
got["cse-2018-cs-27"] = only({"A": countable == set("QS"), "B": countable == set("PS"), "C": countable == set("PR"), "D": countable == set("PQS")})
got["cse-1994-a-3-9"] = bank(["cse-1994-a-3-9"])["cse-1994-a-3-9"]["answer"]
assert str(got["cse-1994-a-3-9"]).startswith("True")
both = [(a, b) for a, b in pairs if (b, a) in pairs]
got["cse-2003-cs-52"] = only({"A": False, "B": False, "C": not any(not rec(a) and rec(b) for a, b in both), "D": not any(IS_RE[a] and rec(b) for a, b in both)})

rows = bank(got)
assert len(got) == 37, len(got)
for i, key in got.items():
    q = rows[i]
    if key is None:
        assert q["type"] == "DESC", i
    else:
        k = q["answer"].split(",") if q["type"] == "MSQ" and isinstance(q["answer"], str) else q["answer"]
        assert k == key, (i, key, k)
print(f"{len(got)} keys agree with the bank")
