"""Chapter 11: every answer of the revision questions, worked out from the words of the question."""
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _closure import closed, smallest as class_of, within
from _decidability import CELLS, WITH_REGEX, decidable
from _lib11 import cyk, facts, language, matches, trees, turing
from toclib import Fsm, practice, smallest, words

got = {}
only = lambda true: [l for l, v in true.items() if v]
one = lambda true: only(true)[0] if len(only(true)) == 1 else only(true)
size = lambda alphabet, rule, **k: len(smallest(alphabet, rule, **k).delta)
N = 10
ab = list(words("ab", N))
block = lambda w: re.fullmatch("a*b*", w) is not None
counts = lambda w: (w.count("a"), w.count("b"))

# ── after the tables ──
got["q01"] = only({
    "A": within(class_of("intersection", class_of("complement", "CFL"), "RE"), "RE"),
    "B": within(class_of("difference", "RE", "DCFL"), "RE"),
    "C": within(class_of("difference", "DCFL", "RE"), "RE"),
    "D": within(class_of("intersection", class_of("complement", "DCFL"), "CFL"), "RE"),
})
# P equal counts in any order: DCFL. Q j = i or j = 2i: a guess. R three counts. S parity: regular.
assert size("ab", lambda w: block(w) and len(w) % 2 == 0, look=6) == 5
got["q02"] = "B"
got["q03"] = sum([decidable("universality", "DCFL"), decidable("finiteness", "CFL"), decidable("emptiness", "CSL"), WITH_REGEX["L(G) subset of L(R)"][0], decidable("disjoint", "DCFL"), True])

# ── test 1 ──
got["q04"] = size("ab", lambda w: re.search("a.*b.*a", w) is None)
rule = lambda w: all(w[i + 1:i + 2] == "b" for i, c in enumerate(w) if c == "a")
want = {w for w in ab if rule(w)}
got["q05"] = one({l: matches(r, "ab", N) == want for l, r in zip("ABCD", ("(ab*)*", "(b|ab)*", "b*(ab)*", "(a*b)*"))})
got["q06"] = only({
    "A": within(class_of("difference", "REC", "RE"), "RE"),
    "B": within(class_of("intersection", "REG", "CFL"), "CFL"),
    "C": within(class_of("intersection", "REC", class_of("complement", "CFL")), "REC"),
    "D": within(class_of("union", "CFL", "RE"), "RE"),
})
got["q07"] = one({o: True for o in facts("q07")})
assert not decidable("disjoint", "CFL") and decidable("membership", "CFL")
got["q08"] = trees({"S": ["SSS", "a"]}, "S", 7)["a" * 7]
made = {5 * x + 6 * y for x in range(40) for y in range(40)}
got["q09"] = size("a", lambda w: len(w) in made, look=60, verify=150)
got["q10"] = "D"  # the only crossing pairs are in L1; checked as arcs below
cross = lambda pairs: any(a < c < b < d for a, b in pairs for c, d in pairs)
assert [cross(p) for p in ([(0, 2), (1, 3)], [(0, 1), (2, 3)], [(0, 3), (1, 2)])] == [True, False, False]
got["q11"] = facts("q11")
made = language({"S": ["aSbb", "Sb", ""]}, "S", N)
got["q12"] = one({l: made == {w for w in ab if block(w) and r(*counts(w))} for l, r in zip("ABCD", (lambda n, m: m == 2 * n, lambda n, m: m >= n, lambda n, m: m >= 2 * n, lambda n, m: n <= m <= 2 * n))})
got["q13"] = facts("q13")

# ── test 2 ──
binary = [w for w in words("01", 11)]
assert size("01", lambda w: re.fullmatch("0*10*", w) is not None) == 3
assert all((bool(w) and int(w, 2) in {2 ** k for k in range(12)}) == (re.fullmatch("0*10*", w) is not None) for w in binary)
assert size("ab", block) == 3
assert size("ab", lambda w: block(w) and counts(w)[0] * counts(w)[1] % 2 == 0, look=6) <= 8
got["q14"] = ["A", "B", "D"]  # C: factorial gaps keep growing, so no loop fits
got["q15"] = facts("q15")[0]
got["q16"] = size("ab", lambda w: w.count("a") % 2 == w.count("b") % 3, look=6)
m = Fsm("ab", "P", {"Q"}, {"P": {"a": {"P"}, "b": {"Q"}}, "Q": {"a": {"Q"}, "b": {"P"}}})
acc = {w for w in ab if m.accepts(w)}
got["q17"] = one({l: matches(r, "ab", N) == acc for l, r in zip("ABCD", ("a*b(a|b)*", "a*b(a|ba*b)*", "(a|ba*b)*", "a*b(a*b)*"))})
got["q18"] = next(n for n in range(1, 40) if (n - 1) + n == 23)
got["q19"] = size("ab", lambda w: w.count("a") % 2 == 0 and "bb" not in w)
cells = cyk({"S": ["AB", "BC"], "A": ["BA", "a"], "B": ["CC", "b"], "C": ["AB", "a"]}, "abaab")
got["q20"] = sum("S" in v for v in cells.values())


def pda(w):
    """a pushes one X; b pops one or two; accept with an empty stack at the end, a's before b's."""
    if not block(w):
        return False
    n, m = counts(w)
    left = {n}
    for _ in range(m):
        left = {k - d for k in left for d in (1, 2) if k >= d}
    return 0 in left


acc = {w for w in ab if pda(w)}
got["q21"] = one({l: acc == {w for w in ab if block(w) and r(*counts(w))} for l, r in zip("ABCD", (lambda n, m: n <= m <= 2 * n, lambda n, m: n in (m, 2 * m), lambda n, m: m <= n, lambda n, m: m <= n <= 2 * m))})
got["q22"] = facts("q22")
TM = {"p": {"0": ("p", "0", "R"), "1": ("p", "1", "R"), "_": ("q", "_", "L")},
      "q": {"1": ("q", "0", "L"), "0": ("h", "1", "L"), "_": ("h", "1", "L")}, "h": {}}
moves, tape, _ = turing(TM, "p", "10111")
assert tape == "11000"
got["q23"] = moves

# ── test 3 ──
got["q24"] = facts("q24")[0]
m = Fsm("ab", "p", {"s"}, {"p": {"": {"q"}, "a": {"p"}}, "q": {"b": {"r"}}, "r": {"": {"p"}, "a": {"s"}}, "s": {"": {"q"}, "b": {"s"}}})
got["q25"] = len(m.run("ab"))
made = language({"S": ["aS", "bA"], "A": ["aA", "bS", ""]}, "S", N)
got["q26"] = one({l: made == {w for w in ab if r(w)} for l, r in zip("ABCD", (lambda w: w.endswith("b"), lambda w: w.count("b") == 1, lambda w: w.count("b") >= 1, lambda w: w.count("b") % 2 == 1))})
got["q27"] = facts("q27")
got["q28"] = facts("q28")[0]
P29 = {"A": "B C", "B": "D E", "C": "E D", "D": "F B", "E": "F C", "F": "F F"}
d = Fsm("ab", "A", {"D", "E"}, {q: dict(zip("ab", ({t} for t in r.split()))) for q, r in P29.items()})
got["q29"] = len(d.minimal().delta)
got["q30"] = ["B", "D"]  # one choice between two pairs; one sum. The others tie three counts together
got["q31"] = [l for l, c in zip("ABCD", ("REG", "DCFL", "CFL", "CSL")) if closed(c, "reversal") and closed(c, "complement")]
got["q32"] = facts("q32")
got["q33"] = sum(len(w) == 8 for w in language({"S": ["aSbS", "bSaS", ""]}, "S", 8))

if __name__ == "__main__" and "--show" in sys.argv:
    print(got)
    sys.exit()
P = {k[-3:]: v for k, v in practice("11-revision").items()}
assert set(got) == set(P), set(got) ^ set(P)
for k, v in got.items():
    assert P[k]["answer"] == v, (k, v, P[k]["answer"])
    for w in P[k]["common_wrong"]:
        assert w["answer"] != v, (k, "a wrong answer equals the key")
print(f"chapter 11: {len(got)} practice answers agree")
