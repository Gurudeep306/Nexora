"""Checks for dm/05-algebraic-structures/04-modular-rings-fields: every remainder, inverse, order, ring, PYQ key and practice answer."""
import itertools
import math
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import dmlib as D  # noqa: E402
import grouplib as G  # noqa: E402

PR = D.practice(5)
bank = lambda q: str(D.bank()[q]["answer"])  # noqa: E731
phi = lambda n: sum(math.gcd(k, n) == 1 for k in range(1, n + 1))  # noqa: E731
prime = lambda n: n > 1 and all(n % d for d in range(2, n))  # noqa: E731


def order(a, n):
    k, x = 1, a % n
    while x != 1:
        x, k = x * a % n, k + 1
    return k


# ── Remainders ──
assert len(str(13**99)) == 111 and (10 + 27) % 12 == 1 and 2**5 % 5 == 2 and 5 % 5 == 0
for n in range(1, 13):
    for a in range(n):
        assert any(a * b % n == 1 % n for b in range(n)) == (math.gcd(a, n) == 1)
        d = math.gcd(a, n)
        for b in range(n):
            assert sum(a * x % n == b for x in range(n)) == (d if b % d == 0 else 0)
assert 7 * 13 == 91 == 1 + 6 * 15 and 17 * 53 % 60 == 1 and 2 * 60 - 7 * 17 == 1
assert 1000 == 142 * 7 + 6 and [x for x in range(30) if 14 * x % 30 == 8] == [7, 22] and 4 * 13 % 15 == 7
assert [x for x in range(35) if x % 5 == 2 and x % 7 == 3] == [17] and [x % 5 for x in (3, 10, 17, 24, 31)] == [3, 0, 2, 4, 1]
for m, n in ((5, 7), (8, 9), (4, 9)):
    assert len({(x % m, x % n) for x in range(m * n)}) == m * n
assert 123456789 % 11 == 5 and all(x % 9 == sum(map(int, str(x))) % 9 for x in range(5000))

for n in range(2, 16):
    for c, x, y in itertools.product(range(1, n), range(n), range(n)):
        assert (c * x % n == c * y % n) == ((x - y) % (n // math.gcd(c, n)) == 0)
assert [x for x in range(15) if 6 * x % 15 == 0] == [0, 5, 10] and 6 * 5 % 15 == 0

# ── Powers ──
assert [pow(3, k, 17) for k in range(6)] == [1, 3, 9, 10, 13, 5] and order(13, 17) == 4 and order(2, 7) == 3
for n in range(2, 40):
    for a in range(1, n):
        if math.gcd(a, n) == 1:
            assert pow(a, phi(n), n) == 1 and phi(n) % order(a, n) == 0 and (not prime(n) or pow(a, n - 2, n) * a % n == 1)
assert 1 not in [pow(6, k, 10) for k in range(1, 50)]
D.assert_key("it-2007-cs-16", "ABCD"[[5, 8, 12, 16].index(order(3, 17))])
assert [pow(3, k, 17) for k in (2, 4, 8, 16)] == [9, 13, 16, 1]
D.assert_key("cse-2016-2-cs-29", 13**99 % 17)
D.assert_key("cse-2019-cs-21", 3**51 % 5)
assert pow(13, 14, 17) != 4 and [pow(7, k, 10) for k in (1, 2, 3, 4)] == [7, 9, 3, 1] and pow(7, 2026, 10) == 9
assert 5**200 % 13 == 1 and order(5, 13) == 4 and pow(6, 9, 11) == 2 and [pow(6, k, 11) for k in (2, 4, 8)] == [3, 9, 4]
assert phi(33) == 20 and 3 * 7 % 20 == 1 and pow(4, 3, 33) == 31 and pow(31, 7, 33) == 4 and all(pow(pow(m, 3, 33), 7, 33) == m for m in range(33))


# ── Rings and fields ──
def ring(els, add, mul):
    """(ring, commutative, has 1, no zero divisors, field) of a finite structure, from the definitions."""
    A, M = G.Op(els, add), G.Op(els, mul)
    if A.kind() != 5 or not M.closed() or not M.associative():
        return (False,) * 5
    if not all(M(a, A(b, c)) == A(M(a, b), M(a, c)) and M(A(b, c), a) == A(M(b, a), M(c, a)) for a in els for b in els for c in els):
        return (False,) * 5
    zero, one = A.identity(), M.identity()
    com, uno = M.commutative(), one is not None and one != zero
    nz = [a for a in els if a != zero]
    dom = com and uno and all(M(a, b) != zero for a in nz for b in nz)
    return True, com, uno, dom, com and uno and all(M.inverse(a) is not None for a in nz)


for n in range(2, 14):
    assert ring(range(n), lambda a, b: (a + b) % n, lambda a, b: a * b % n) == (True, True, True, prime(n), prime(n))
X = [frozenset(c) for k in range(3) for c in itertools.combinations("xy", k)]
assert ring(X, lambda a, b: a ^ b, lambda a, b: a & b) == (True, True, True, False, False) and all(a & a == a for a in X)
D.must_contain(bank("cse-1994-b-38"), "commutative")
M2 = list(itertools.product((0, 1), repeat=4))
madd = lambda p, q: tuple((a + b) % 2 for a, b in zip(p, q))  # noqa: E731
mmul = lambda p, q: ((p[0] * q[0] + p[1] * q[2]) % 2, (p[0] * q[1] + p[1] * q[3]) % 2, (p[2] * q[0] + p[3] * q[2]) % 2, (p[2] * q[1] + p[3] * q[3]) % 2)  # noqa: E731
assert ring(M2, madd, mmul) == (True, False, True, False, False)


def gf4(a, b):  # multiply the polynomials, then use x² = x + 1
    r = (a if b & 1 else 0) ^ (a << 1 if b & 2 else 0)
    return r ^ 7 if r & 4 else r


assert ring(range(4), lambda a, b: a ^ b, gf4) == (True,) * 5
assert ring([0, 2, 4, 6], lambda a, b: (a + b) % 8, lambda a, b: a * b % 8)[:3] == (True, True, False)
D.assert_key("it-2008-it-26", "D")
assert abs(1 + 1) > 1
assert [x for x in range(8) if x * x % 8 == 1] == [1, 3, 5, 7] and [x for x in range(7) if x * x % 7 == 1] == [1, 6]
for n in range(2, 31):
    zd = [a for a in range(1, n) if any(a * b % n == 0 for b in range(1, n))]
    assert len(zd) == n - 1 - phi(n)
    if n == 20:
        assert len(zd) == 11 and phi(20) == 8
assert 2 * 1 % 6 == 2 * 4 % 6
s2 = lambda p, q: (p[0] * q[0] + 2 * p[1] * q[1], p[0] * q[1] + p[1] * q[0])  # noqa: E731
assert s2((3, 1), (3, -1)) == (7, 0) and all(a * a != 2 * b * b for a in range(1, 200) for b in range(1, 200))

assert bin(99) == "0b1100011" and 99 .bit_length() - 1 == 6 and bin(99).count("1") - 1 == 3
for p in (3, 5, 7, 11, 13, 17):
    ords = [order(a, p) for a in range(1, p)]
    assert all(ords.count(d) == phi(d) for d in range(1, p) if (p - 1) % d == 0) and math.factorial(p - 1) % p == p - 1
    assert [x for x in range(1, p) if x * x % p == 1] == [1, p - 1]
assert phi(16) == 8 and [a for a in range(1, 7) if order(a, 7) == 6] == [3, 5]
assert pow(2, 340, 341) == 1 and 341 == 11 * 31 and 561 == 3 * 11 * 17 and all(pow(a, 560, 561) == 1 for a in range(1, 561) if math.gcd(a, 561) == 1) and 720 == 7 * 103 - 1

# ── Splitting the modulus, and polynomials over Z2 as bits ──
assert pow(7, 222, 100) == 49 and 49 % 4 == 1 and 49 % 25 == 24
assert all(phi(m * n) == phi(m) * phi(n) for m in range(1, 15) for n in range(1, 15) if math.gcd(m, n) == 1)


def pmul(a, b):
    return 0 if not b else (a if b & 1 else 0) ^ (pmul(a, b >> 1) << 1)


def pmod(a, m):
    while a.bit_length() >= m.bit_length():
        a ^= m << (a.bit_length() - m.bit_length())
    return a


irr = lambda p: all(pmul(a, b) != p for a in range(2, p) for b in range(2, p) if a.bit_length() + b.bit_length() == p.bit_length() + 1)  # noqa: E731
assert [[pmod(pmul(a, b), 7) for b in range(4)] for a in range(4)] == [[0, 0, 0, 0], [0, 1, 2, 3], [0, 2, 3, 1], [0, 3, 1, 2]] and all(pmod(pmul(a, b), 7) == gf4(a, b) for a in range(4) for b in range(4))
for p in range(4, 16):
    assert irr(p) == (p & 1 == 1 and bin(p).count("1") % 2 == 1)
assert irr(0b1011) and not irr(0b1001) and pmul(7, 7) == 0b10101 and not irr(0b10101)
g8 = ring(range(8), lambda a, b: a ^ b, lambda a, b: pmod(pmul(a, b), 0b1011))
assert g8 == (True,) * 5 and G.Op(range(1, 8), lambda a, b: pmod(pmul(a, b), 0b1011)).cyclic()
assert 0b1011 ^ 0b1101 == 0b110 and pmul(5, 3) == 0b1111 and pmod(0b1111, 0b1011) == 0b100 and pmod(pmul(2, 5), 0b1011) == 1
w = 0b1101000
for shift, want in ((3, 0b110000), (2, 0b11100), (1, 0b1010), (0, 0b1)):
    w ^= 0b1011 << shift
    assert w == want
assert pmod(0b1101001, 0b1011) == 0

# ── Practice ──
A = lambda i: PR[f"nx-dm-05-04-q{i:02d}"]  # noqa: E731
D.assert_nat(A(1), 2**100 % 7)
D.assert_nat(A(2), next(b for b in range(31) if 9 * b % 31 == 1))
D.assert_mcq(A(3), "".join(l for l, n in zip("ABCD", (51, 49, 53, 57)) if prime(n)))
D.assert_nat(A(4), sum(10 * x % 25 == 15 for x in range(25)))
D.assert_nat(A(5), 17**2027 % 23)
Z15 = ring(range(15), lambda a, b: (a + b) % 15, lambda a, b: a * b % 15)
D.assert_msq(A(6), [l for l, ok in zip("ABCD", [all(Z15[:3]), any(5 * b % 15 == 0 for b in range(1, 15)), Z15[4], sum(x * x % 15 == 1 for x in range(15)) == 4]) if ok])
D.assert_nat(A(7), order(2, 31))
D.assert_mcq(A(8), "B")
D.assert_nat(A(9), next(x for x in range(1, 100) if x % 8 == 3 and x % 9 == 4))
power = lambda n: any(prime(p) and p**k == n for p in range(2, n + 1) for k in range(1, 7))  # noqa: E731
D.assert_msq(A(10), [l for l, n in zip("ABCD", (16, 12, 27, 25)) if power(n)])
print("l5_04 OK: remainders, powers, rings and fields, 5 PYQ keys and 10 practice answers")
