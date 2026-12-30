"""Checks for dm/03-sets-relations-functions/05-countability-proofs: numberings, the diagonal on finite pieces, inequalities,
base cases, identities, PYQ keys and practice answers."""
import itertools
import math
import pathlib
import random
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import dmlib as D  # noqa: E402

PR = D.practice(3)
N = range(400)

# ── Numberings ──
z = lambda n: (n + 1) // 2 if n % 2 else -(n // 2)  # noqa: E731
assert sorted(map(z, range(401))) == list(range(-200, 201)) and z(100) == -50 and all(z(2 * k - 1) == k and z(2 * k) == -k for k in range(1, 99))
num = lambda a, b: (a + b) * (a + b + 1) // 2 + b  # noqa: E731
walk = [(d - b, b) for d in range(40) for b in range(d + 1)]
assert [num(*p) for p in walk] == list(range(len(walk))) and num(2, 3) == 18 and walk[12] == (2, 2)
h = lambda a, b: (2 * a + 1) * 2**b - 1  # noqa: E731
assert sorted(x for a in N for b in range(12) if (x := h(a, b)) < 700) == list(range(700))
fr = [(a + 1, b + 1) for a, b in walk if math.gcd(a + 1, b + 1) == 1]
assert len({a / b for a, b in fr}) == len(fr) and (2, 2) not in fr

# ── The diagonal ──
random.seed(5)
for _ in range(300):
    rows = [[random.randint(0, 1) for _ in range(9)] for _ in range(9)]
    d = [1 - rows[k][k] for k in range(9)]
    assert d not in rows
assert [1 - (k % k == 0) for k in range(1, 9)] == [0] * 8
for n in (1, 2, 3):  # Cantor: no function from A to P(A) reaches D
    A = range(n)
    subs = [frozenset(c) for k in range(n + 1) for c in itertools.combinations(A, k)]
    assert all(frozenset(x for x in A if x not in f[x]) not in f for f in itertools.product(subs, repeat=n))

# ── Induction ──
assert [n for n in range(1, 60) if not 2**n > n * n] == [2, 3, 4]
assert all((2 * k * k >= (k + 1) ** 2) == (k >= 3) for k in range(1, 99)) and all(k * k - 2 * k - 1 >= 14 for k in range(5, 99))
diag = lambda n: sum(1 for a, b in itertools.combinations(range(n), 2) if (b - a) % n not in (1, n - 1))  # noqa: E731
assert all(diag(n) == n * (n - 3) // 2 and diag(n + 1) - diag(n) == n - 1 for n in range(3, 20))
pay = lambda n, a, b: any((n - a * i) % b == 0 for i in range(n // a + 1))  # noqa: E731
assert [n for n in range(1, 200) if not pay(n, 4, 5)][-1] == 11 and [n for n in range(4, 16) if pay(n, 4, 5)] == [4, 5, 8, 9, 10, 12, 13, 14, 15]
gap = lambda a, b: max(n for n in range(1, 400) if not pay(n, a, b))  # noqa: E731
assert all(gap(a, b) == a * b - a - b for a in range(2, 12) for b in range(a + 1, 13) if math.gcd(a, b) == 1)
assert [pay(n, 3, 5) for n in range(7, 15)] == [False] + [True] * 7
s = lambda n: n * (n + 1) // 2  # noqa: E731
assert all(s(m + n) == s(m) + s(n) + m * n for m in range(40) for n in range(40))

# ── Other proofs ──
assert all(math.gcd(a, b) * math.lcm(a, b) == a * b for a in range(1, 60) for b in range(1, 60)) and math.gcd(2, 2, 2) * math.lcm(2, 2, 2) == 4
assert all((n * n % 2 == 0) == (n % 2 == 0) and (n**3 - n) % 6 == 0 for n in range(-99, 99))
assert all(p * p != 2 * q * q for p in range(1, 400) for q in range(1, 400))

# ── PYQ keys ──
D.assert_key("cse-1993-ii-a-8-3", ["C"])
D.assert_key("cse-2001-a-27", "C")
D.assert_key("cse-2018-cs-27", "D")

# ── Practice ──
Q = lambda i: PR[f"nx-dm-03-05-q{i:02d}"]  # noqa: E731
D.assert_mcq(Q(1), "B")
D.assert_nat(Q(2), num(3, 4))
D.assert_mcq(Q(3), "ABCD"[[h(*p) == 39 for p in ((3, 2), (5, 3), (2, 3), (19, 0))].index(True)])
assert h(3, 2) == 27 and h(19, 0) == 38
D.assert_msq(Q(4), ["A", "B", "D"])
D.assert_nat(Q(5), gap(4, 7) + 1)
assert not pay(13, 4, 7) and all(pay(n, 4, 7) for n in (18, 19, 20, 21))


def reach(step, base):
    got = set(base)
    for k in range(1, 60):
        if k in got:
            got.add(k + step)
    return got


D.assert_nat(Q(6), next(k for k in range(1, 9) if set(range(1, 50)) <= reach(5, range(1, k + 1))))
assert {n for n in reach(2, [1]) if n < 50} == set(range(1, 50, 2))
D.assert_mcq(Q(7), "D")
D.assert_nat(Q(8), max(n for n in range(1, 99) if not 2**n > n**3) + 1)
assert all((2 * k**3 >= (k + 1) ** 3) == (k >= 4) for k in range(1, 99))
D.assert_msq(Q(9), ["A", "C"])
assert all((3 * k + r) ** 2 % 3 == 1 for k in range(-9, 9) for r in (1, -1))
D.assert_mcq(Q(10), "A")
print("l3_05_countability: numberings, induction, identities, PYQ keys and 10 practice answers recomputed")
