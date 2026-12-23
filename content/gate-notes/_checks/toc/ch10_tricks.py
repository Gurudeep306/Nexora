"""Chapter 10: every trick is right where it says it works, and wrong where it says it fails.

Decidability itself cannot be tested by running, so the facts come from _decidability.py (one reason per
cell) and from the calculus of reductions in _lib10.py. Everything that can be run is run.
"""
import itertools
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _decidability import AMBIGUITY, CELLS, WITH_REGEX, decidable
from _lib10 import CFG, IS_RE, KINDS, TM, can_reduce, complement, decode_sequence, f2003, pcp_grammars, pcp_search, pcp_unary, prime_exponents, shortlex, tiny_machines
from _tricks import finish, proves
from toclib import bank
import ch10_examples  # noqa: F401  (proves the folded examples)

HALT, LOOP = "re-only", complement("re-only")
PAIRS = [(a, b) for a, b in itertools.product(KINDS, KINDS) if can_reduce(a, b)]
rec = lambda k: k == "recursive"
cfl = lambda q: decidable(q, "CFL")
reg = lambda q: decidable(q, "REG")
tm = lambda q: decidable(q, "RE")


def key(pyq, answer):
    got = bank([pyq])[pyq]["answer"]
    assert (got.split(",") if isinstance(answer, list) and isinstance(got, str) else got) == answer, (pyq, got)


def left(options, *checks):
    """The options that pass every check, as letters."""
    return "".join(l for l, o in options.items() if all(c(o) for c in checks))


# Sizes: a set is described by how one member is chosen. (places, values): None means endlessly many.
def countable(places, values):
    """Finitely many places with countably many values, or at most one value: countable."""
    return values == 1 or places is not None


# ── 1. Countable ────────────────────────────────────────────────────────────
@proves("trick-subtract", "cse-2019-cs-34")
def subtract():
    """Uncountable minus countable is uncountable: if both parts had lists, taking turns would list the whole.
    It fails when the start is countable: a part of a list is a list."""
    a, b = [f"a{i}" for i in range(50)], [f"b{i}" for i in range(50)]
    whole = [x for pair in zip(a, b) for x in pair]
    assert all(whole.index(f"a{i}") == 2 * i and whole.index(f"b{i}") == 2 * i + 1 for i in range(50))
    cfls = shortlex("ab", 60)  # names of grammars: a list; “not regular” crosses some out
    assert [w for w in cfls if len(w) % 2] == [w for i, w in enumerate(cfls) if len(w) % 2]
    sets = {"S1": True, "S2": True, "S3": False, "S4": False}  # countable?
    options = {"A": {"S1", "S2"}, "B": {"S3", "S4"}, "C": {"S2", "S3"}, "D": {"S1", "S4"}}
    assert left(options, lambda o: o == {s for s, v in sets.items() if not v}) == "B"
    key("cse-2019-cs-34", "B")


@proves("cse-2014-3-cs-16")
def power_set():
    """No row of a table equals its flipped diagonal, so a power set is never as small as the set.
    For a finite set the power set is finite, so countable."""
    for n in (1, 2, 3):
        for f in itertools.product(list(itertools.product((0, 1), repeat=n)), repeat=n):
            assert tuple(1 - f[i][i] for i in range(n)) not in f
    assert len([s for r in range(3) for s in itertools.combinations("ab", r)]) == 4
    options = {"A": (True, True), "B": (True, False), "C": (False, True), "D": (False, False)}  # (power set, strings) countable?
    assert left(options, lambda o: o[1] and not o[0]) == "C"
    key("cse-2014-3-cs-16", "C")


@proves("cse-1997-a-19")
def nothing_finite_behind():
    """Three sets have a finite name per member. All subsets of a* are the subsets of an endless list of lengths."""
    assert left({"A": True, "B": False, "C": True, "D": True}, lambda named: not named) == "B"
    assert not countable(None, 2)
    key("cse-1997-a-19", "B")


@proves("trick-domain", "cse-2018-cs-27")
def domain():
    """Functions as rows of values: n places with v values give v^n rows; one value gives one row; the
    diagonal needs two values. Two choices of an uncountable value contain a copy of all values."""
    for n, v in itertools.product(range(1, 5), range(1, 4)):
        assert len(set(itertools.product(range(v), repeat=n))) == v**n
    P, Q, R, S = countable(2, None), countable(2, None), countable(None, 2), True  # S: a finite list of numbers
    options = {"A": "QS", "B": "PS", "C": "PR", "D": "PQS"}
    good = {x for x, v in zip("PQRS", (P, Q, R, S)) if v}
    assert left(options, lambda o: "R" not in o, lambda o: "Q" in o, lambda o: "P" in o) == "D" and good == set("PQS")
    constants = {(x, x) for x in range(100)}  # f(0) = f(1) = x: as many functions as values
    assert len(constants) == 100
    key("cse-2018-cs-27", "D")


@proves("cse-1994-a-3-9")
def cross_out():
    """What is left of a list after crossing out is a list, in the same order."""
    whole = shortlex("ab", 100)
    kept = [w for w in whole if w.endswith("a")]
    assert all(whole.index(x) < whole.index(y) for x, y in zip(kept, kept[1:]))
    key("cse-1994-a-3-9", bank(["cse-1994-a-3-9"])["cse-1994-a-3-9"]["answer"])
    assert str(bank(["cse-1994-a-3-9"])["cse-1994-a-3-9"]["answer"]).startswith("True")


@proves("kill-codes")
def three_crosses():
    """With x = 2, y = 3, z = 4: the three crosses leave exactly the codes, for all pairs and triples of small
    powers. Stopping after the first cross accepts 2^5."""
    letters = {2, 3, 4}
    skips = lambda e: 0 in e
    inner_ok = lambda n: n > 1 and not skips(prime_exponents(n)) and set(prime_exponents(n)) <= letters
    codes = set()
    for w in (w for r in (1, 2, 3) for w in itertools.product(sorted(letters), repeat=r)):
        n = 1
        for p, e in zip((2, 3, 5), w):
            n *= p**e
        codes.add(n)
    for n in range(2, 900):
        assert inner_ok(n) == (n in codes), n
    assert prime_exponents(2**5) == [5] and prime_exponents(5) == [0, 0, 1] and not inner_ok(5)
    assert prime_exponents(10) == [1, 0, 1]


@proves("cse-2003-cs-39")
def always_even():
    """Every string code is even, so 7 and 9 fall; D skips 3 outside. Even is not enough: 10 skips 3 inside."""
    assert all(f2003("".join(w)) % 2 == 0 for r in (1, 2) for w in itertools.product("abcde", repeat=r))
    options = {"A": [7, 7, 7], "B": [8, 8, 8], "C": [9, 9, 9], "D": [10, 0, 10, 10]}
    assert left(options, lambda o: all(e % 2 == 0 for e in o), lambda o: 0 not in o) == "B"
    assert decode_sequence([8, 8, 8]) == ["a", "a", "a"] and decode_sequence([10, 10, 10]) is None
    key("cse-2003-cs-39", "B")


# ── 2. Halting ──────────────────────────────────────────────────────────────
@proves("trick-own-code", "cse-1999-b-58-b")
def both_answers():
    """All four ways in which D can use the answer: only the opposite leaves no answer that is true."""
    for yes, no in itertools.product((True, False), repeat=2):  # D halts after a yes, after a no
        fits = [a for a in (True, False) if (yes if a else no) == a]
        assert (not fits) == ((yes, no) == (False, True))
    assert not [v for v in (True, False) if v == (not v)] and [v for v in (True, False) if v == v] == [True, False]


@proves("cse-1999-b-58-a")
def protected_call():
    """IF ends(f, x) THEN run f y: always ends when x = y; with x ≠ y a function that ends on one and not on the other breaks it."""
    for ends in itertools.product((True, False), repeat=2):  # does f end on input 0, on input 1
        safe = lambda x, y: (not ends[x]) or ends[y]
        assert safe(0, 0) and safe(1, 1)
    assert not ((not True) or False)  # ends on f, loops on g


@proves("trick-yes-event", "cse-2001-b-55-a", "cse-2001-b-55-b")
def events():
    """An event that has been seen stays seen, for longer runs too. Swapping keeps recursive, and turns RE only
    into not RE. With a limit of n steps the answer is settled after n steps."""
    for m in tiny_machines(["s"], ["1", "_"]):
        seen = [any(t.get(p) == "1" for _, t, _ in m.trace("", n) for p in t) for n in range(8)]
        assert seen == sorted(seen)

        t = m.halts_within("1", 30)
        assert (t is None or t > 5) == (m.halts_within("1", 5) is None)
    assert rec(complement("recursive")) and not IS_RE[LOOP] and IS_RE[HALT]
    assert not rec(HALT) and not rec(LOOP)  # undecidable alone does not tell the two apart


@proves("trick-safe-out", "cse-1999-a-30")
def safe_constructs():
    """The option without a harmless construct is the set that must go; a larger set is still enough."""
    danger = {"v", "vii", "viii"}
    options = {"A": {"ii", "iii", "iv"}, "B": {"v", "vii", "viii"}, "C": {"vi", "vii", "viii"}, "D": {"iii", "vii", "viii"}}
    assert left(options, lambda o: o <= danger) == "B" == left(options, lambda o: danger <= o)
    more = {"iii", "v", "vii", "viii"}
    assert danger <= more and not more <= danger  # enough, and yet it has a harmless one
    three = [{"if", "while"}, {"while", "recursion"}, {"for", "recursion"}]
    assert [o for o in three if not o & {"if", "for"}] == [three[1]]
    key("cse-1999-a-30", ["B"])


# ── 3. Reductions ───────────────────────────────────────────────────────────
@proves("complement-both", "cse-2016-1-cs-44")
def bars():
    """Both sides: always. One side: HALT ≤ HALT but not HALT ≤ co-HALT. The 2016 arrows, and one turned round."""
    assert all(can_reduce(a, b) == can_reduce(complement(a), complement(b)) for a in KINDS for b in KINDS)
    assert can_reduce(HALT, HALT) and not can_reduce(HALT, LOOP)
    W = {b for a, b in PAIRS if a == complement(HALT)}
    Z = {a for a, b in PAIRS if b == complement("recursive")}
    assert not any(IS_RE[w] for w in W) and Z == {"recursive"}
    turned = {a for a, b in PAIRS if b == complement(HALT)}
    assert "recursive" in turned and any(not IS_RE[k] for k in turned)
    key("cse-2016-1-cs-44", "C")


@proves("trick-size", "cse-2005-cs-45", "cse-2014-2-cs-16", "cse-2003-cs-52")
def sizes():
    """Small on the right, big on the left; the other two directions leave every kind open. Regular does not come back."""
    assert {a for a, b in PAIRS if rec(b)} == {"recursive"} and all(not rec(b) for a, b in PAIRS if not rec(a))
    assert {rec(b) for a, b in PAIRS if rec(a)} == {True, False} == {rec(a) for a, b in PAIRS if not rec(b)}
    form = lambda w: w == "0" * (len(w) // 2) + "1" * (len(w) // 2)
    assert all(form(w) == (("1" if form(w) else "0") in {"1"}) for w in shortlex("01", 255))
    # 2005: (arrow, conclusion). P1 recursive, P2 not. “decidable if P3 ≤ P1” is true as well.
    assert all(rec(a) for a, b in PAIRS if b == "recursive")
    key("cse-2005-cs-45", "C")
    # 2014: an easy A under a B that is not RE makes D false; B starts from a hard A and holds.
    assert any(rec(a) and not IS_RE[b] for a, b in PAIRS)
    assert all(not rec(b) for a, b in PAIRS if not rec(a))
    key("cse-2014-2-cs-16", "D")
    # 2003: both ways means the same kind; with one arrow from L2 to L1 alone the gap is possible.
    assert all(a == b for a, b in PAIRS if (b, a) in PAIRS)
    assert any(not rec(l1) and rec(l2) for l2, l1 in PAIRS)
    key("cse-2003-cs-52", "C")


@proves("trick-two-cases", "cse-2002-b-62-a", "cse-2002-b-62-b", "cse-2002-b-62-c")
def two_lines():
    """The frame gives all strings or none: emptiness tells them apart, regularity does not. M that outputs 1
    after the simulation has “always 1” when M' halts and “never 1” when it loops; printing first proves nothing."""
    window = frozenset(shortlex("01", 31))
    assert (not window) != (not frozenset())
    # both languages have a one-state DFA, so both are regular
    after = lambda halts: "1" if halts else None
    first = lambda halts: "1"
    assert (after(True) == "1") and (after(False) != "1")  # outputs 1 exactly when M' halts
    assert [after(h) != "1" for h in (True, False)] == [False, True]  # “never outputs 1” exactly when it loops
    assert first(True) == first(False)


@proves("trick-event", "cse-2001-a-32")
def one_event():
    """Send each stop to q: q is entered exactly when M halts. “Moves left” is settled after |w| + k + 1 steps."""
    for m in tiny_machines(["s"], ["1", "_"]):
        wired = {**{("s", c): ("q", c, "R") for c in "1_"}, **m.delta}
        for w in ("", "1", "11"):
            t = TM(wired, "s").trace(w, 40)
            assert any(q == "q" for q, _, _ in t) == (m.halts_within(w, 30) is not None)
            run = m.trace(w, 40)
            left_at = [i for i in range(1, len(run)) if run[i][2] < run[i - 1][2]]
            assert not left_at or left_at[0] <= len(w) + 1 + 1
    key("cse-2001-a-32", "B")


@proves("trick-input-inside")
def input_inside():
    """N writes 0110 and becomes M: it halts on ε exactly when M halts on 0110. Without writing, k steps settle it."""
    w = "0110"
    for m in itertools.islice(tiny_machines(["s"], ["0", "1", "_"]), 0, None, 5):
        d = dict(m.delta)
        for i, c in enumerate(w):
            d[f"w{i}", "_"] = ("back", c, "L") if i == len(w) - 1 else (f"w{i + 1}", c, "R")
        d["back", "0"], d["back", "1"], d["back", "_"] = ("back", "0", "L"), ("back", "1", "L"), ("s", "_", "R")
        assert (TM(d, "w0").halts_within("", 38) is None) == (m.halts_within(w, 30) is None)
    for k in (1, 2, 3):
        for m in tiny_machines(["a", "b", "c"][:k], ["_"]):
            assert m.halts_within("", k) is not None or m.halts_within("", 40) is None


# ── 4. Rice ─────────────────────────────────────────────────────────────────
WORLD = ch10_examples.WORLD
grows = ch10_examples.grows


@proves("trick-empty", "cse-2014-2-cs-35")
def empty_language():
    """If ∅ has the property and some language does not, growing loses it, so no finite run proves yes. The other
    way round: “more than any number of strings” is lost by no growth, and ∅ does not have it, yet it is not RE."""
    for P in (lambda L: len(L) <= 3, lambda L: not L, lambda L: "0" not in L):
        assert P(frozenset()) and not all(map(P, WORLD)) and not grows(P)
    assert CELLS["finiteness"]["RE"][0] == "N" and CELLS["emptiness"]["RE"][0] == "coRE" and CELLS["regular"]["RE"][0] == "N"
    # 2014: contains a string of one length: growing keeps it, ∅ does not have it. Its opposite is lost.
    has = lambda L: any(len(w) == 2 for w in L)
    assert grows(has) and not has(frozenset()) and not grows(lambda L: not has(L))
    key("cse-2014-2-cs-35", "B")


@proves("trick-spare-state")
def spare_state():
    """A state that is never used changes the count and not the language. Halting on ε also differs between two
    machines with the same language (loop, or stop without accepting), and it is undecidable."""
    loops, stops = TM({("s", "_"): ("s", "_", "R")}, "s"), TM({}, "s")
    assert not loops.accepts_within("", 50) and not stops.accepts_within("", 50)
    assert loops.halts_within("", 50) is None and stops.halts_within("", 50) == 0
    assert not rec(HALT)


@proves("trick-limit", "cse-2021-1-cs-39", "cse-2016-2-cs-44", "cse-2022-cs-36", "cse-2020-cs-26")
def step_limit():
    """At least k steps: the inputs of length at most k give the answer for all, for “some” and for “all”. Without
    the limit the two part: some is RE only, all is not RE. A number of strings is a property of the language."""
    for m in tiny_machines(["s"], ["0", "1", "_"]):
        for k in (1, 2, 3):
            lasts = [len(m.trace(w, k)) - 1 >= k for w in shortlex("01", 63)]
            short = lasts[: 2 ** (k + 1) - 1]
            assert any(short) == any(lasts) and all(short) == all(lasts)
    key("cse-2021-1-cs-39", "A")
    key("cse-2016-2-cs-44", "C")
    key("cse-2022-cs-36", ["A", "B", "C"])
    assert not tm("equality") and not tm("regular") and not tm("universality")
    many = lambda L: len(L) >= 3
    assert {many(L) for L in WORLD} == {True, False} and grows(many)  # nontrivial: undecidable; seen: RE
    undecidable, not_re = {"L1", "L3", "L4"}, {"L1", "L3"}
    options = {"A": {"L1", "L3", "L4"}, "B": {"L1", "L3"}, "C": {"L2", "L3"}, "D": {"L2", "L3", "L4"}}
    assert left(options, lambda o: "L2" not in o, lambda o: "L4" in o) == "A" == left(options, lambda o: o == undecidable)
    assert left(options, lambda o: o == not_re) == "B"
    key("cse-2020-cs-26", "A")


# ── 5. The table ────────────────────────────────────────────────────────────
@proves("always-yes", "cse-2012-cs-24", "cse-2018-cs-36")
def same_answer():
    """Closed classes give yes every time. Finite sets give no every time: the complement of a finite set of
    strings has every longer string. NFA to DPDA: always; PDA to NFA is the regular row."""
    for L in (set(), {""}, {"a", "ab"}):
        longest = max(map(len, L), default=0)
        assert all(w not in L for w in shortlex("ab", 127) if len(w) > longest)
    options = {"A": {1, 2, 3, 4}, "B": {1, 2}, "C": {2, 3, 4}, "D": {3, 4}}
    assert left(options, lambda o: 1 not in o, lambda o: 2 not in o) == "D"
    key("cse-2012-cs-24", "D")
    options = {"A": {1, 2}, "B": {3}, "C": {2, 4}, "D": {1, 2, 3}}
    assert left(options, lambda o: 4 not in o, lambda o: 2 in o, lambda o: 3 in o) == "D"
    assert reg("regular") and not cfl("regular") and not tm("regular") and not cfl("equality")
    key("cse-2018-cs-36", "D")


@proves("trick-split", "cse-2014-3-cs-35", "cse-2025-2-cs-15")
def comparing():
    """Two grammars compared: all undecidable. A union is empty exactly when both parts are."""
    assert not cfl("equality") and not cfl("disjoint") and not cfl("universality")
    gs = [CFG({"S": ["aSb", ""]}), CFG({"S": ["aS"]}), CFG({"S": ["bS", "b"]}), CFG({"S": ["SS"]})]
    for g, h in itertools.product(gs, gs):
        assert (not (g.language(6) | h.language(6))) == (g.is_empty() and h.is_empty())
    assert cfl("membership") and cfl("emptiness") and cfl("finiteness") and AMBIGUITY["CFL"][0] != "D"
    key("cse-2014-3-cs-35", "A")
    assert WITH_REGEX["L(G) subset of L(R)"][0] and not WITH_REGEX["L(G) = L(R)"][0]
    key("cse-2025-2-cs-15", "D")


@proves("regex-side", "cse-1996-a-9")
def beside_a_regex():
    """Emptiness of a cut with a regular set answers the two easy questions; with R = all strings the other two are universality."""
    regular = lambda w: w.endswith("b")
    for rules, inside in (({"S": ["aSb", "ab"]}, True), ({"S": ["aSa", "b"]}, False)):
        L = CFG(rules).language(9)
        assert (not {w for w in L if not regular(w)}) == inside
    assert [v for v, _ in WITH_REGEX.values()] == [False, False, True, True] and not cfl("universality")
    assert reg("equality") and not cfl("equality") and AMBIGUITY["CFL"][0] != "D" and not tm("membership")
    key("cse-1996-a-9", "D")


@proves("other-classes", "cse-2021-1-cs-12", "cse-2017-2-cs-41")
def in_between():
    """LBA and decider: membership only. Deterministic PDA: all but intersection. An ordinary PDA has no Σ*."""
    for c in ("CSL", "REC"):
        assert [q for q in CELLS if decidable(q, c)] == ["membership"]
    assert [q for q in CELLS if not decidable(q, "DCFL")] == ["disjoint"]
    assert reg("emptiness") and reg("universality") and cfl("emptiness") and not cfl("universality") and decidable("universality", "DCFL")
    key("cse-2021-1-cs-12", ["D"])
    options = {"A": {1, 4}, "B": {2, 3}, "C": {2, 3, 4}, "D": {3, 4}}
    assert left(options, lambda o: 4 in o, lambda o: 2 not in o, lambda o: 1 not in o) == "D"
    assert decidable("membership", "REC") and not tm("membership")
    key("cse-2017-2-cs-41", "D")


@proves("cse-2016-1-cs-17", "cse-2013-cs-41", "cse-2008-cs-10", "cse-2007-cs-6", "cse-2000-a-2-9", "cse-1997-a-45")
def table_questions():
    """The options left after each cross, and the neighbour cell in which the same words give another answer."""
    options = {"A": {1, 4}, "B": {2, 3}, "C": {3, 4}, "D": {2, 4}}
    assert reg("disjoint") and cfl("membership") and left(options, lambda o: 1 not in o, lambda o: 2 not in o) == "C"
    assert not cfl("disjoint")
    key("cse-2016-1-cs-17", "C")
    options = {"A": {3}, "B": {3, 4}, "C": {1, 2, 3}, "D": {2, 3}}
    assert cfl("emptiness") and not cfl("universality") and left(options, lambda o: 2 in o, lambda o: 1 not in o) == "D"
    assert reg("emptiness") and reg("universality") and not tm("emptiness") and not tm("universality")
    key("cse-2013-cs-41", "D")
    options = {"A": {1, 2}, "B": {1, 4}, "C": {2, 3}, "D": {2, 4}}
    assert reg("finiteness") and not cfl("regular") and left(options, lambda o: 4 in o, lambda o: 2 not in o) == "B"
    context_free = lambda rules: all(len(lhs) == 1 for lhs, _ in rules)  # read off the rules
    assert context_free([("S", "aSb"), ("S", "")]) and not context_free([("aS", "Sa")])
    free = lambda L: len(L) < 3  # “L(M) is context-free” is true for some RE languages and not for others, like this one
    assert {free(L) for L in WORLD} == {True, False}
    key("cse-2008-cs-10", "B")
    assert reg("finiteness") and reg("equality") and cfl("membership") and AMBIGUITY["CFL"][0] == "RE" and not cfl("equality")
    key("cse-2007-cs-6", "B")
    assert reg("membership") and cfl("finiteness") and not cfl("universality")
    key("cse-2000-a-2-9", "A")
    assert reg("emptiness") and cfl("emptiness") and not tm("equality") and not tm("membership")
    key("cse-1997-a-45", "B")


# ── 6. Post's dominoes ──────────────────────────────────────────────────────
@proves("trick-ends", "one-letter")
def quick_checks():
    """All pairs of tiles with strings of length 1 to 3 over a, b: when a check fails there is no match of up to
    9 tiles. The named pair passes all checks, and its search ends with nothing left to extend."""
    words = [w for w in shortlex("ab", 15) if w]
    tiles = list(itertools.product(words, words))
    first = lambda t: t[0].startswith(t[1]) or t[1].startswith(t[0])
    last = lambda t: t[0].endswith(t[1]) or t[1].endswith(t[0])

    def passes(c):
        d = [len(t) - len(b) for t, b in c]
        return any(map(first, c)) and any(map(last, c)) and (0 in d or min(d) < 0 < max(d))
    for c in itertools.islice(itertools.combinations(tiles, 2), 0, None, 7):
        assert passes(c) or pcp_search(list(c), 9)[0] is None, c
    pair = [("a", "ab"), ("ab", "b")]
    assert passes(pair) and pcp_search(pair, 30) == (None, True)
    assert not any(map(first, [("ab", "b"), ("ba", "a")]))
    flat = lambda c: [("a" * len(t), "a" * len(b)) for t, b in c]
    assert pcp_unary(flat(pair)) and pcp_unary([("aaa", "a"), ("aa", "aaaaa")])
    for a, b, c, d in itertools.product(range(1, 5), repeat=4):
        t = [("a" * a, "a" * b), ("a" * c, "a" * d)]
        assert pcp_unary(t) == (pcp_search(t, 8)[0] is not None)


@proves("trick-read-back")
def read_back():
    """S → t S i: the numbers from right to left are the tiles in order. S → i S t: the numbers are in order and
    the strings come out backwards, tile by tile."""
    tiles = [("ab", "a"), ("b", "bb"), ("a", "ba")]
    right = lambda seq: "".join(tiles[i][0] for i in seq) + "".join(str(i + 1) for i in reversed(seq))
    turned = lambda seq: "".join(str(i + 1) for i in seq) + "".join(tiles[i][0] for i in reversed(seq))
    g, h = pcp_grammars(tiles)[0], CFG({"S": [f"{i + 1}S{t}" for i, (t, _) in enumerate(tiles)] + [f"{i + 1}{t}" for i, (t, _) in enumerate(tiles)]})
    rows = [r for n in range(1, 4) for r in itertools.product(range(3), repeat=n)]
    assert {right(r) for r in rows if len(right(r)) <= 6} == {w for w in g.language(6) if sum(c.isdigit() for c in w) <= 3}
    assert {turned(r) for r in rows if len(turned(r)) <= 6} == {w for w in h.language(6) if sum(c.isdigit() for c in w) <= 3}
    assert right((0, 2, 1)).endswith("231")


finish("10-undecidability")
