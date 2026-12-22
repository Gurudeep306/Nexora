"""Chapter 8: every practice answer worked out from the words of the question (tools in _lib08.py)."""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _lib08 import Cfg, beaten, blocks, context_free, cuts, made, not_regular, picks, survivor
from toclib import practice, smallest, words

B, AB, ABC = "01", "ab", "abc"
P = {k[-6:]: v for k, v in practice("08-context-free-or-not").items()}
rev = lambda w: w[::-1]
prime = lambda n: n > 1 and all(n % d for d in range(2, int(n ** 0.5) + 1))
copy = lambda w: len(w) % 2 == 0 and w[: len(w) // 2] == w[len(w) // 2:]
equal3 = blocks(ABC, lambda i, j, k: i == j == k)
got = {}
YES, NO = True, False  # context-free or not; each one stands behind the check in front of it


def cf(*a):
    context_free(*a)
    return YES


def bad(*a, **k):
    return not beaten(*a, **k)


def regular(alphabet, rule, **k):
    smallest(alphabet, rule, **k)
    return YES


# ── Lesson 1 ────────────────────────────────────────────────────────────────
abc = lambda i, j, k: "a" * i + "b" * j + "c" * k
got["01-q01"] = picks({
    "A": cf(made(abc, 3, 10, lambda i, j, k: i + k == j), {"S": "XY", "X": "aXb|", "Y": "bYc|"}, 10)
    and not_regular(blocks(AB, lambda i, j: i == j), lambda i: "a" * i, lambda i: "b" * i),
    "B": not regular(AB, blocks(AB, lambda i, j: (i + j) % 2 == 0)),
    "C": not regular(AB, blocks(AB, lambda i, j: i <= 5), look=7),
    "D": cf(made(abc, 3, 12, lambda i, j, k: 3 * i == j + 2 * k), {"S": "aaSccc|X|aXbc|aaXbbcc", "X": "aXbbb|"}, 12)
    and not_regular(blocks(ABC, lambda i, j, k: 3 * i == j + 2 * k), lambda i: "a" * i, lambda i: "b" * 3 * i),
})

four = lambda m, n: "a" * m + "b" * n + "c" * 2 * m + "d" * 3 * n
got["01-q02"] = picks({
    "A": cf(made(lambda m, n, k: "0" * m + "1" * n + "0" * n + "1" * m + "0" * k, 3, 10), {"S": "XZ", "X": "0X1|Y", "Y": "1Y0|", "Z": "0Z|"}, 10),
    "B": cf(made(lambda m, n: "a" * m + "b" * n + "a" * (m + n), 2, 12), {"S": "aSa|X", "X": "bXa|"}, 12),
    "C": bad(blocks("abcd", lambda i, j, k, l: k == 2 * i and l == 3 * j), lambda p: four(p, p)),
    "D": cf(made(lambda m, n: "a" * m + "b" * 2 * n + "c" * n + "d" * 3 * m, 2, 14), {"S": "aSddd|X", "X": "bbXc|"}, 14),
})


def cross(s):  # w c d^n w^R e^n
    if s.count("c") != 1:
        return False
    w, t = s.split("c")
    n = t.count("d")
    return t == "d" * n + rev(w) + "e" * n and not set(w) - set(B)


got["01-q03"] = "".join(k for k, v in {
    "A": cf({w + "c" + rev(w) + "d" * n + "e" * n for w in words(B, 4) for n in range(5)}, {"S": "XY", "X": "0X0|1X1|c", "Y": "dYe|"}, 9),
    "B": cf({"d" * n + w + "c" + rev(w) + "e" * n for w in words(B, 4) for n in range(5)}, {"S": "dSe|X", "X": "0X0|1X1|c"}, 9),
    "C": bad(cross, lambda p: "0" * p + "c" + "d" * p + "0" * p + "e" * p),
    "D": cf({w + "d" * n + "c" + "e" * n + rev(w) for w in words(B, 4) for n in range(5)}, {"S": "0S0|1S1|X", "X": "dXe|c"}, 9),
}.items() if not v)

less = {"S": "XC|AY", "X": "aXb|Xb|b", "C": "cC|", "A": "aA|", "Y": "bYc|Yc|c"}
got["01-q04"] = picks({
    "A": bad(blocks(ABC, lambda i, j, k: i == j <= k), lambda p: abc(p, p, p)),
    "B": cf(made(abc, 3, 9, lambda i, j, k: i < j or j < k), less, 9),
    "C": bad(blocks(ABC, lambda i, j, k: i < j < k), lambda p: abc(p, p + 1, p + 2)),
    "D": cf(made(abc, 3, 10, lambda i, j, k: i + j < k), {"S": "aSc|X", "X": "bXc|C", "C": "cC|c"}, 10),
})

got["01-q05"] = sum([
    YES,  # 101 strings
    cf(made(lambda n, m: "a" * n + "b" * m + "c" * n, 2, 10), {"S": "aSc|X", "X": "bX|"}, 10),
    bad(blocks(ABC, lambda i, j, k: i == k and j == 2 * i), lambda p: abc(p, 2 * p, p)),
    cf(made(abc, 3, 9, lambda i, j, k: not i == j == k),
       {"S": "DC|AE", "C": "cC|", "A": "aA|", "D": "aDb|F|G", "F": "aF|a", "G": "bG|b", "E": "bEc|G|H", "H": "cH|c"}, 9),
    bad(blocks("abcde", lambda i, j, k, l, m: j == k and i == l == m), lambda p: "a" * p + "d" * p + "e" * p),
])

got["01-q06"] = picks({
    "A": bad(lambda s: s.count("c") == 1 and s.split("c")[0] == s.split("c")[1], lambda p: "0" * p + "1" * p + "c" + "0" * p + "1" * p),
    "B": cf({w + "c" + rev(w) for w in words(B, 4)}, {"S": "0S0|1S1|c"}, 9),
    "C": bad(lambda s: len(s) % 3 == 0 and (w := s[: len(s) // 3]) + rev(w) + w == s, lambda p: ("0" * p + "1" * p) + ("1" * p + "0" * p) + ("0" * p + "1" * p)),
    # a place where they differ, with equally many symbols before it on both sides; or two different lengths
    "D": cf({x + "c" + y for x in words(B, 7) for y in words(B, 7) if x != y and len(x + y) < 8},
            {"S": "P1T|Q0T|M", "T": "UT|", "U": "0|1", "P": "UPU|0Tc", "Q": "UQU|1Tc", "M": "UMU|UTc|cUT"}, 8),
})


def first_last(s):
    return any(s[:k] == rev(s[-k:]) for k in range(1, (len(s) - 1) // 2 + 1))


def front(s):  # w w^R x with both non-empty
    return any(s[:k] == rev(s[k: 2 * k]) for k in range(1, (len(s) - 1) // 2 + 1))


regular(B, first_last)
context_free({s for s in words(B, 9) if front(s)}, {"S": "XT", "X": "0X0|1X1|00|11", "T": "UT|U", "U": "0|1"}, 9)
not_regular(front, lambda i: "0" + "10" * (i + 1) + "1", lambda i: rev("0" + "10" * (i + 1) + "1") + "0", size=10)
got["01-q07"] = "B"

length = lambda ok: lambda w: set(w) <= {"a"} and ok(len(w))
square, power = {n * n + 1 for n in range(80)}, {2 ** n + 3 for n in range(14)}
got["01-q08"] = picks({
    "A": bad(length(square.__contains__), lambda p: "a" * ((p + 1) ** 2 + 1)),
    "B": regular("a", length(lambda n: any((n - 5 * j) % 3 == 0 for j in range(n // 5 + 1))), look=12, verify=60),
    "C": bad(length(power.__contains__), lambda p: "a" * (2 ** (p + 1) + 3)),
    "D": regular("a", length(lambda n: any(i != n - i for i in range(n + 1))), verify=60),
})
big = lambda p: next(n for n in range(p + 2, 99) if prime(n))
got["01-q09"] = "".join(picks({
    "A": bad(blocks(AB, lambda i, j: i == j and prime(i)), lambda p: "a" * big(p) + "b" * big(p), repeats=range(60)),
    "B": cf(made(lambda n: "a" * n + "b" * n, 1, 16, lambda n: n % 3), {"S": "aTb", "T": "aUb|", "U": "aSb|"}, 16)
    and not_regular(blocks(AB, lambda i, j: i == j and i % 3), lambda i: "a" * (3 * i + 1), lambda i: "b" * (3 * i + 1)),
    "C": bad(blocks(AB, lambda i, j: i == j * j), lambda p: "a" * p * p + "b" * p),
    "D": not regular(AB, blocks(AB, lambda i, j: i % 2 == j % 2 == 0)),
}))

# ── Lesson 2 ────────────────────────────────────────────────────────────────
# Statement C is the lemma with every "there is" and "for every" exchanged. On two small games, with the lemma's
# promise worked out by brute force, C separates them and A, B and D do not.


def opposite(strings, pumped):
    """The four statements on a finite game: strings[p] are the long strings, pumped[s, p] the verdict of each cut."""
    ps = list(strings)
    return {
        "A": any(all(all(pumped[s, p]) for s in strings[p]) for p in ps),
        "B": all(any(any(pumped[s, p]) for s in strings[p]) for p in ps),
        "C": all(any(all(pumped[s, p]) for s in strings[p]) for p in ps),
    }


def game(rule, strings):
    leaves = {(s, p): [any(not rule(u + v * i + x + y * i + z) for i in (0, 2, 3)) for u, v, x, y, z in cuts(s, p)] for p in strings for s in strings[p]}
    return opposite(strings, leaves)


good_game = game(blocks(AB, lambda i, j: i == j), {p: ["a" * n + "b" * n for n in range(p, p + 2)] for p in (2, 3, 4)})
bad_game = game(equal3, {p: [abc(n, n, n) for n in range(p, p + 2)] for p in (2, 3, 4)})
assert not good_game["C"] and bad_game["C"]
assert good_game["B"]  # so B is also true of a context-free language and proves nothing
# D is never true: one string s cannot be at least as long as every p. A is false for a language that is not
# context-free when some of its long strings can be pumped: a^n b^n c^n together with d^*
mixed = lambda w: equal3(w) or set(w) <= {"d"}
mixed_game = game(mixed, {p: [abc(p, p, p), "d" * 3 * p] for p in (2, 3, 4)})
assert mixed_game["C"] and not mixed_game["A"]
got["02-q01"] = "C"

got["02-q02"] = picks({
    "A": survivor(blocks(AB, lambda i, j: i == j), "a" * 6 + "b" * 6, 2)[0] == "a" * 5,  # its only place is the middle
    "B": survivor(lambda w: set(w) <= {"a"}, "a" * 5, 1)[1:4].count("") == 2,
    "C": all(x for u, v, x, y, z in cuts("aabb", 2)),
    "D": False,  # a^i b^n c^n d^n (i >= 1) together with b* c* d*: checked below
})


def tricky(w):
    i, j, k, l = (w.count(c) for c in "abcd")
    return w == "a" * i + "b" * j + "c" * k + "d" * l and (i == 0 or j == k == l)


for w in (w for w in words("abcd", 7, 1) if tricky(w)):
    assert survivor(tricky, w, 1), w  # every string can be pumped with a window of one symbol
beaten(blocks("abcd", lambda i, j, k, l: i == 1 and j == k == l), lambda p: "a" + "b" * p + "c" * p + "d" * p)  # filtered with ab*c*d*

shapes = {
    "A": lambda p: "0" * 2 * p,
    "B": lambda p: ("0" * p + "1") * 2,
    "C": lambda p: ("0" * p + "1" * p) * 2,
    "D": lambda p: "01" * 2 * p,
}
got["02-q03"] = "".join(k for k, f in shapes.items() if all(survivor(copy, f(p), p) is None for p in range(4, 8)))
assert all(survivor(copy, shapes[k](p), p) for k in "ABD" for p in range(4, 8))

u, v, x, y, z = "a" * 4, "a", "", "bb", "b" * 8
assert u + v + x + y + z == "a" * 5 + "b" * 10
got["02-q04"] = len(u + v * 4 + x + y * 4 + z)

# the widest tree with no variable twice on a path: a variable on level i derives at most twice what level i+1 does
widest = lambda k: 1 if k == 1 else 2 * widest(k - 1)
assert max(map(len, Cfg({"S": "AA", "A": "BB", "B": "CC", "C": "a"}).words(20))) == widest(4) == 8
got["02-q05"] = widest(4) + 1

loop = [("0", "11"), ("1", "0")]
left, right = "", ""
for l, r in loop:
    left, right = left + l, r + right
assert left + "2" + right == "012011"
assert all(left * i + "2" + right * i in Cfg({"S": "0S11|1S0|2"}).words(20) for i in range(4))
got["02-q06"] = {("0", "11"): "A", ("01", "011"): "B", ("01", "110"): "C", ("012", "011"): "D"}[left, right]

# ── Lesson 3 ────────────────────────────────────────────────────────────────
# Unsafe operations have a pair that fails; the rest have constructions, tested in ch08_pyqs.py
context_free({w for w in words(ABC, 6) if not equal3(w)}, {
    "S": "TbTaT|TcTaT|TcTbT|DC|AE", "T": "aT|bT|cT|", "C": "cC|", "A": "aA|",
    "D": "aDb|F|G", "F": "aF|a", "G": "bG|b", "E": "bEc|G|H", "H": "cH|c",
}, 6)  # with both languages equal to this one, C is the complement of it: a^n b^n c^n
bad(equal3, lambda p: abc(p, p, p))
one = made(lambda n: "a" * n + "b" * 2 * n, 1, 9)
context_free({rev(w) for w in one}, {"S": "bbSa|"}, 9)
got["03-q01"] = "C"

unlike = {w for w in made(abc, 3, 8) if w.count("a") != w.count("b")} | {w for w in made(abc, 3, 8) if w.count("b") != w.count("c")}
assert set(made(abc, 3, 8)) - unlike == made(lambda n: abc(n, n, n), 1, 8)  # so B is not deterministic
got["03-q02"] = ["A", "D"]

# On all pairs of small sets: which letter needs the complement of L? (everything = R gives exactly that)
U = frozenset(range(3))
sets = [frozenset(x for x in U if m >> x & 1) for m in range(8)]
forms = {"A": lambda l, r: l - r, "B": lambda l, r: r - l, "C": lambda l, r: (l & r) | (l - r), "D": lambda l, r: U - (l | r)}
got["03-q03"] = [k for k, f in forms.items() if not any(all(f(l, r) == U - l for l in sets) for r in sets)]
assert all(forms["C"](l, r) == l and forms["A"](l, r) == l & (U - r) for l in sets for r in sets)

count3 = lambda w: w.count("a") == w.count("b") == w.count("c")
keep = {
    "A": lambda w: w == abc(*(w.count(c) for c in ABC)),
    "B": lambda w: w == "abc" * (len(w) // 3),
    "C": lambda w: w == "a" * w.count("a") + "b" * w.count("b"),
}
assert all((count3(w) and keep["A"](w)) == equal3(w) for w in words(ABC, 8))
regular(ABC, lambda w: count3(w) and keep["B"](w), look=4, verify=7)
assert [w for w in words(ABC, 7) if count3(w) and keep["C"](w)] == [""]
got["03-q04"] = "A"

got["03-q05"] = len(made(lambda i: "a" * i + "b" * 2 * i, 1, 10))

equal2 = {"S": "aSbS|bSaS|"}
context_free({w for w in words(AB, 8) if w.count("a") == w.count("b")}, equal2, 8)
same = lambda x, y: {w for w in words(ABC, 7) if w.count(x) == w.count(y)}
g1, g2 = {"S": "cS|aSbS|bSaS|"}, {"S": "aS|bScS|cSbS|"}
assert same("a", "b") == Cfg(g1).words(7) and same("b", "c") == Cfg(g2).words(7)
context_free(same("a", "b") | same("b", "c"), {"S": "X|Y", "X": "cX|aXbX|bXaX|", "Y": "aY|bYcY|cYbY|"}, 7)
context_free({w for w in same("a", "b") if keep["C"](w)}, {"S": "aSb|"}, 7)
got["03-q06"] = "B"  # II filtered with a*b*c* is a^n b^n c^n, checked for q04

n = 12
init = {w[:i] for w in made(lambda i: "a" * i + "b" * 2 * i, 1, 3 * n) for i in range(len(w) + 1)}
sets = {"A": lambda i, j: True, "B": lambda i, j: j <= 2 * i, "C": lambda i, j: j >= 2 * i, "D": lambda i, j: i <= 2 * j}
got["03-q07"] = "".join(k for k, ok in sets.items() if all((w in init) == bool(blocks(AB, ok)(w)) for w in words(AB, 9)))

# ── Added in the second pass ────────────────────────────────────────────────
assert len(made(lambda i, j: "a" * i + "b" * j, 2, 40, lambda i, j: i * j == 36)) == 9
got["01-q10"] = picks({
    "A": YES,  # nine strings
    "B": bad(blocks(ABC, lambda i, j, k: k == i * j), lambda p: abc(p, p, p * p), upto=5),
    "C": bad(blocks(AB, lambda i, j: j == 2 ** i), lambda p: "a" * (p + 1) + "b" * 2 ** (p + 1), upto=5),
    "D": cf(made(abc, 3, 12, lambda i, j, k: k == 2 * i + 3 * j), {"S": "aScc|X", "X": "bXccc|"}, 12),
})

loose = blocks("abcd", lambda i, j, k, l: i == 0 or j == k == l)
assert all(survivor(loose, w, 1) for w in words("abcd", 6, 1) if loose(w))  # A: it passes, and is not context-free (ch08_lessons.py)
assert all(survivor(lambda w: set(w) <= {"a"}, "a" * n, 5) for n in range(5, 12))  # C: a* is regular and passes with p = 5
got["02-q07"] = "D"  # B: {ab} has no string of length 5, so there is nothing to check

fixed = {"abc", "aabbcc"}  # D: a finite set taken away is a regular filter
context_free(made(abc, 3, 8) - fixed, {"S": "|".join(sorted(made(abc, 3, 8) - fixed))}, 8)
got["03-q08"] = picks({"A": bad(equal3, lambda p: abc(p, p, p)), "B": YES, "C": NO, "D": YES})

noncopy = {w for w in words(AB, 8) if not copy(w)}
cf(noncopy, {"S": "PQ|QP|P|Q", "P": "aPa|aPb|bPa|bPb|a", "Q": "aQa|aQb|bQa|bQb|b"}, 8)
bad(copy, lambda p: ("a" * p + "b" * p) * 2)
got["03-q09"] = "B"

image = lambda x, y: (lambda w: any(w == x * n + y * n for n in range(len(w) + 1)))
regular("0", image("0", "0"))
regular("0", image("0", ""))
not_regular(image("0", "1"), lambda i: "0" * i, lambda i: "1" * i)
not_regular(image("01", "0"), lambda i: "01" * i, lambda i: "0" * i)
got["03-q10"] = ["A", "B"]

cube = made(lambda n: abc(n, n, n), 1, 60)
cutoff = {w[:len(w) - k] for w in cube for k in range(w.count("c") + 1)}
forms = {
    "A": lambda i, j, k: i == j and k == 0, "B": lambda i, j, k: i == j,
    "C": lambda i, j, k: i == j and k <= i, "D": lambda i, j, k: i == j == k,
}
got["03-q11"] = "".join(x for x, ok in forms.items() if {w for w in cutoff if len(w) <= 18} == made(abc, 3, 18, ok))
bad(blocks(ABC, forms["C"]), lambda p: abc(p, p, p))

assert set(got) == set(P), set(got) ^ set(P)
for k, v in got.items():
    assert P[k]["answer"] == v, (k, v, P[k]["answer"])
    for w in P[k]["common_wrong"]:
        assert str(w["answer"]) != str(v) and not (isinstance(v, list) and w["answer"] in v), (k, "a common wrong answer is right")
print(f"{len(got)} practice answers agree")
