"""Chapter 7: every practice answer worked out from the words of the question."""
import os
import sys
from itertools import combinations, product

sys.path.insert(0, os.path.dirname(__file__))
from _lib07 import PDA, cfg_to_pda, counts, same, to_empty, triples, words
from toclib import practice

P = {k[-6:]: v for k, v in practice("07-pushdown-automata").items()}
got = {}
shape = lambda w, order, ok: (c := counts(w, order)) is not None and ok(*c)

# Lesson 1 ---------------------------------------------------------------------------------------------------------
m = PDA([("s", "0", "", "s", "X"), ("s", "0", "", "s", "XX"), ("s", "1", "X", "t", ""), ("t", "1", "X", "t", ""), ("t", "", "Z", "f", "Z")], "s", "Z", ("f",))


def runs(conf, w):
    return m.done(conf, w) + sum(runs(d, w) for _, d in m.next(conf, w))


got["01-q01"] = runs(("s", 0, "Z"), "0001111")

m2 = PDA([("p", "a", "Z", "p", "XZ"), ("p", "a", "X", "p", "XX"), ("p", "b", "Z", "r", "XZ"), ("p", "b", "X", "r", "XX"), ("r", "b", "X", "r", "XX"),
          ("p", "c", "X", "t", ""), ("r", "c", "X", "t", ""), ("t", "c", "X", "t", ""), ("t", "", "Z", "f", "Z")], "p", "Z", ("f",))
says = {"A": lambda l, m, n: l == m == n >= 1, "B": lambda l, m, n: l + m == n >= 1, "C": lambda l, m, n: l == m + n and n >= 1, "D": lambda l, m, n: 1 <= n <= l + m}
L = m2.language(8, "abc")
got["01-q02"] = "".join(k for k, ok in says.items() if L == {w for w in words("abc", 8) if shape(w, "abc", ok)})

one = PDA([("p", "a", "Z", "p", "XZ"), ("p", "a", "X", "p", "XX"), ("p", "b", "X", "p", "")], "p", "Z", ("p",))
L = one.language(10)
more = {w for w in words("ab", 10) if w.count("a") >= w.count("b")}
got["01-q03"] = [k for k, v in {"A": "" in L, "B": "abba" in L, "C": L <= more, "D": more <= L}.items() if v]


def pushes_work(K):
    """With pushes from K, exactly the numbers of 1s from 2n to 5n can be matched, for n up to 5."""
    totals = {0}
    for n in range(1, 6):
        totals = {t + k for t in totals for k in K}
        if totals != set(range(2 * n, 5 * n + 1)):
            return False
    return True


got["01-q04"] = min(k for k in range(1, 9) if any(pushes_work(K) for K in combinations(range(8), k)))

# L(P) and N(P): a counterexample for A and C, the construction for B, and every small machine for D.
no_final = PDA([("p", "a", "Z", "p", "")], "p", "Z", ())
small = [PDA(mv, "p", "Z", ("p", "q")) for k in (1, 2) for mv in combinations([(s, a, x, r, y) for s, r in product("pq", repeat=2) for a in ("", "a", "b") for x in "ZX" for y in ("", "XZ")], k)]
true = {
    "A": not no_final.language(4, "ab", "empty"),
    "B": all(M.language(6, "ab") == to_empty(M).language(6, "ab", "empty") for M in (one, no_final)),
    "C": one.language(6) == one.language(6, by="empty"),
    "D": all(M.language(3, "ab", "empty") <= M.language(3, "ab", "final") for M in small),
}
got["01-q05"] = [k for k, v in true.items() if v]
got["01-q06"] = sum(30 - k <= k <= 2 * (30 - k) for k in range(31))
m7 = PDA([("p", "a", "", "p", "a"), ("p", "b", "", "p", "b"), ("p", "a", "", "r", ""), ("r", "a", "a", "r", ""), ("r", "b", "b", "r", ""), ("r", "", "Z", "f", "Z")], "p", "Z", ("f",))
got["01-q07"] = sum(m7.accepts(w) for w in words("ab", 9) if len(w) == 9)


def longest(places):
    """The longest a^n b^n when every stack on the way fits."""
    n = 0
    while len("X" * (n + 1) + "Z") <= places:
        n += 1
    return 2 * n


got["01-q08"] = longest(10)

# Lesson 2 ---------------------------------------------------------------------------------------------------------
got["02-q01"] = len(cfg_to_pda({"S": ["aSB", "AB"], "A": ["aA", "a"], "B": ["b", ""]}, "S").moves)
path, _ = cfg_to_pda({"S": ["aSbc", "d"]}, "S").search("aadbcbc")
stack = next(st for _, (_, i, st) in path if i == 2)
got["02-q02"] = next(o["l"] for o in P["02-q02"]["options"] if o["t"] == f"`{stack}`")
path, _ = cfg_to_pda({"S": ["aSbb", "c"]}, "S").search("aaacbbbbbb")
got["02-q03"] = len(path)
got["02-q04"] = len(set(product("pqr", "XZ", "pqr")))
three = PDA([("p", "a", "X", "q", "YZ"), ("r", "", "Z", "r", "")], "p", "X", (), "empty")
got["02-q05"] = sum(len(rs) for v, rs in triples(three).items() if v[:2] == ("p", "X"))
MOVES = [("p", "a", "Z", "p", "XZ"), ("p", "a", "X", "p", "XX"), ("p", "b", "X", "q", ""), ("q", "b", "X", "q", ""), ("q", "", "Z", "q", "")]


def removes(w):
    """Does w take p to q while the one X is removed? Start with only that X on the stack."""
    _, seen = PDA(MOVES, "p", "X", (), "empty").search(w)
    return ("q", len(w), "") in seen


got["02-q06"] = [o["l"] for o in P["02-q06"]["options"] if removes(o["t"].strip("`"))]
same(PDA(MOVES, "p", "X", (), "empty"), lambda w: shape(w, "ab", lambda n, k: k == n + 1), "ab", 9)

# Lesson 3 ---------------------------------------------------------------------------------------------------------
# Standard theorems, as the lesson states them; everything a machine can show is shown below.
got["03-q01"] = [k for k, v in {"A": True, "B": False, "C": True, "D": True}.items() if v]
CLASS = {"DFA": 0, "NFA": 0, "PDA, 5 symbols": 0, "DPDA": 1, "PDA": 2, "DTM": 3}
offered = {"A": ("DPDA", "PDA"), "B": ("PDA, 5 symbols", "DFA"), "C": ("DPDA", "NFA"), "D": ("PDA", "DTM")}
got["03-q02"] = "".join(k for k, (x, y) in offered.items() if CLASS[x] == CLASS[y])

# A, B and D: a deterministic machine that is right on every short string. C needs a guess (proof in the lesson).
ne = PDA([("0", "a", "Z", "a", "Z"), ("0", "b", "Z", "more", "Z"), ("a", "a", "", "a", "X"),
          ("a", "b", "X", "b", ""), ("a", "b", "Z", "eq", "Z"), ("b", "b", "X", "b", ""), ("b", "b", "Z", "eq", "Z"), ("eq", "b", "Z", "more", "Z"),
          ("more", "b", "Z", "more", "Z")], "0", "Z", ("a", "b", "more"))  # one a is kept in the state
same(ne, lambda w: shape(w, "ab", lambda n, k: n != k), "ab", 10)
dbl = PDA([("p", "a", "Z", "p", "XXZ"), ("p", "a", "X", "p", "XXX"), ("p", "b", "X", "q", ""), ("q", "b", "X", "q", ""), ("q", "", "Z", "f", "Z")], "p", "Z", ("f",))
same(dbl, lambda w: shape(w, "ab", lambda n, k: k == 2 * n and n >= 1), "ab", 10)
eq = PDA([("e", "a", "Z", "o", "AZ"), ("e", "b", "Z", "o", "BZ"), ("o", "a", "A", "o", "AA"), ("o", "b", "B", "o", "BB"), ("o", "a", "B", "o", ""), ("o", "b", "A", "o", ""),
          ("o", "", "Z", "e", "Z")], "e", "Z", ("e",))
same(eq, lambda w: w.count("a") == w.count("b"), "ab", 10)
got["03-q03"] = [k for k, machine in {"A": ne, "B": dbl, "C": None, "D": eq}.items() if machine and machine.deterministic()]

pairs = {"A": [("q", "a", "X", "q", ""), ("q", "", "X", "q", "X")], "B": [("q", "a", "X", "q", "XX"), ("q", "", "Z", "q", "Z")],
         "C": [("q", "a", "X", "q", ""), ("q", "a", "X", "q", "XX")], "D": [("q", "a", "X", "q", "XX"), ("q", "b", "X", "q", "")]}
got["03-q04"] = [k for k, mv in pairs.items() if PDA(mv, "q").deterministic()]

# The signal in front: one deterministic machine. At the end: impossible (the solution gives the argument).
front = PDA([("0", "d", "Z", "d", "Z"), ("d", "a", "Z", "p", "XZ"), ("d", "c", "Z", "free", "Z"), ("p", "a", "X", "p", "XX"), ("p", "b", "X", "m", ""),
             ("m", "b", "X", "m", ""), ("m", "", "Z", "free", "Z"), ("free", "c", "Z", "free", "Z"),
             ("0", "e", "Z", "e", "Z"), ("e", "a", "Z", "e", "Z"), ("e", "b", "Z", "s", "XZ"), ("s", "b", "X", "s", "XX"), ("s", "c", "X", "t", ""),
             ("t", "c", "X", "t", ""), ("t", "", "Z", "yes", "Z")], "0", "Z", ("d", "free", "e", "yes"))
abc = lambda w, ok: shape(w, "abc", ok)
for w in words("abc", 7):
    assert front.accepts("d" + w) == abc(w, lambda i, j, k: i == j), w
    assert front.accepts("e" + w) == abc(w, lambda i, j, k: j == k), w
assert front.deterministic()
got["03-q05"] = "A"

assert set(got) == set(P), set(got) ^ set(P)
for k, v in got.items():
    assert P[k]["answer"] == v, (k, v, P[k]["answer"])
    for w in P[k]["common_wrong"]:
        assert w["answer"] != v and w["answer"] not in (v if isinstance(v, list) else []), (k, "a common wrong answer is a right one")
print(f"{len(got)} practice answers agree")
