"""Chapter 2: every practice answer worked out from the words of the question."""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from toclib import agree, dfa, equal, practice, product_of, smallest, witness, words

B, AB = "01", "ab"
P = {k[-6:]: v for k, v in practice("02-finite-automata").items()}
size = lambda alphabet, rule, **k: len(smallest(alphabet, rule, **k).delta)
val = lambda w: int(w or "0", 2)
got = {}

ring = {"P": "Q P", "Q": "R Q", "R": "P R"}
m = dfa(B, "P", {"R"}, ring)
got["01-q01"] = [l for l, w in zip("ABCD", ("1001", "010", "000", "00000")) if m.accepts(w)]

m = dfa(AB, "P", {"P"}, {"P": "Q P", "Q": "Q P"})
says = {"A": lambda w: w.endswith("b"), "B": lambda w: "a" not in w, "C": lambda w: not w.endswith("a"), "D": lambda w: w.count("a") % 2 == 0}
got["01-q02"] = "".join(l for l, rule in says.items() if equal(m, smallest(AB, rule)))

m = dfa(AB, "P", {"R"}, {"P": "Q P", "Q": "Q R", "R": "R R"})
agree(m, lambda w: "ab" in w)
L = [w for w in words(AB, 9) if m.accepts(w)]
true = {
    "A": all("a" in w and "b" in w for w in L),
    "B": all((not m.accepts(w)) == (w == "b" * w.count("b") + "a" * w.count("a")) for w in words(AB, 9)),
    "C": min(map(len, L)) == 2,
    "D": all(w.endswith("ab") for w in L),
}
got["01-q03"] = [l for l, v in true.items() if v]
got["01-q04"] = smallest(B, lambda w: "11" not in w).count(8)
got["01-q05"] = dfa(AB, "P", {"P"}, ring).count(6)
got["01-q06"] = len(witness(smallest(B, lambda w: "01" in w), smallest(B, lambda w: "01" in w and w[-1] == "1")))
d1, d2 = (smallest(AB, lambda w, n=n: w.count("a") % n == 0) for n in (2, 4))
true = {
    "A": witness(d2, d1, lambda x, y: x and not y) is None and not equal(d1, d2),
    "B": equal(product_of(d1, d2, lambda x, y: x and y), d2),
    "C": equal(product_of(d1, d2, lambda x, y: x or y), smallest(AB, lambda w: True)),
    "D": len(witness(d1, d2)) == 2,
}
got["01-q07"] = [l for l, v in true.items() if v]

got["02-q01"] = size(B, lambda w: w.startswith("0110"))
got["02-q02"] = size(B, lambda w: w.endswith("0100"))
m = smallest(AB, lambda w: w.endswith("aba"))
got["02-q03"] = next(l for l, w in zip("ABCD", ("", "a", "ab", "aba")) if m.run(w) == m.run("abab"))
got["02-q04"] = size("abc", lambda w: w != "" and w[0] == w[-1], look=3, verify=7)
got["02-q05"] = size(B, lambda w: "0101" in w)
got["02-q06"] = size(AB, lambda w: "aaaa" not in w)
got["02-q07"] = size(B, lambda w: "000" not in w and "111" not in w)
got["02-q08"] = size(AB, lambda w: len(w) >= 8 and w[3] == "b", look=8, verify=10)
got["02-q09"] = size(AB, lambda w: len(w) == 6 and w[2] == "a", look=6)
got["02-q10"] = size(B, lambda w: 2 <= len(w) <= 4)
got["02-q11"] = size(B, lambda w: len(w) >= 2)
got["02-q12"] = size(AB, lambda w: w.count("a") % 4 == 0 and w.count("b") % 3 != 0, look=5)
got["02-q13"] = size("a", lambda w: len(w) % 4 == 0 and len(w) % 6 != 0, look=24, verify=60)
got["02-q14"] = size(B, lambda w: val(w) % 6 == 0)
got["02-q15"] = size("a", lambda w: any((len(w) - 4 * i) % 6 == 0 for i in range(len(w) // 4 + 1)), look=20, verify=60)


def prod(w):
    p = 1
    for c in w:
        p = p * int(c) % 7
    return p


got["02-q16"] = size("124", lambda w: prod(w) == 1, look=3, verify=7)
got["02-q17"] = size("246", lambda w: sum(map(int, w)) % 8 == 0, look=4, verify=7)


def machines(n, alphabet, rings):
    """How many DFAs with n named states and a fixed start, one at a time."""
    from itertools import product
    cells = n * len(alphabet)
    return sum(1 for _ in product(range(n), repeat=cells)) * sum(1 for r in product((0, 1), repeat=n) if rings(r))


got["01-q08"] = machines(3, AB, lambda r: sum(r) == 1)
m = dfa(B, "P", {"R"}, {"P": "Q P", "Q": "Q R", "R": "Q P"})
says = {"A": lambda w: "01" in w, "B": lambda w: w.endswith("01"), "C": lambda w: w.endswith("1"), "D": lambda w: w.count("1") % 2 == 1}
got["01-q09"] = "".join(l for l, rule in says.items() if equal(m, smallest(B, rule)))
got["02-q18"] = size(AB, lambda w: w.count("a") == 2 and w.count("b") >= 2)
got["02-q19"] = size(AB, lambda w: w.count("a") <= 1 and w.count("b") <= 2)
got["02-q20"] = size(B, lambda w: w.count("01") == w.count("10"))
got["02-q21"] = size(B, lambda w: w.endswith("01") or w.endswith("10"))
got["02-q22"] = size("012", lambda w: int(w or "0", 3) % 4 == 0, look=4, verify=7)
got["02-q23"] = size(B, lambda w: "0" not in w[::2])

assert set(got) == set(P), set(got) ^ set(P)
for k, v in got.items():
    assert P[k]["answer"] == v, (k, v, P[k]["answer"])
    for w in P[k]["common_wrong"]:
        assert w["answer"] != v, (k, "a common wrong answer is the right one")
print(f"{len(got)} practice answers agree")
