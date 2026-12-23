"""Chapter 7: every practice question worked out, and the wrong answers that name a number."""
from itertools import product

import ch07_pyqs as past
from _bank import Practice
from _lib07 import D4, HEIS, Q8, S3, U, Z, Op, Zring, abelian_count, divisors, mod, phi, smallest_power, table, words_count

p = Practice("07-algebraic-structures")
R = range(30)

d = lambda a, b: abs(a - b)
assoc, comm = past.law(d, range(8))
p.is_("01-q01", {"A": comm, "B": assoc, "C": all(d(0, x) == x == d(x, 0) for x in R), "D": any(d(x, x) for x in R)})
assert (d(d(1, 1), 2), d(1, d(1, 2))) == (2, 0)

count = lambda n: sum(all(t[i * n + j] == t[j * n + i] for i in range(n) for j in range(i)) and all(t[j] == j for j in range(n)) for t in product(range(n), repeat=n * n))
assert count(2) == 2 and count(3) == 3 ** 3
p.is_("01-q02", 4 ** (3 * 4 // 2))
assert (4 ** 9, 4 ** 10) == (262144, 1048576)

p.is_("01-q03", next(y for y in range(-50, 50) if 10 + y - 7 == 7))
from math import lcm
assert not any(lcm(2, y) == 1 for y in range(1, 50)) and past.law(lcm, range(1, 9))[0]
p.is_("01-q04", {"A": True, "B": not any(1 + y == 0 for y in R), "C": past.law(lambda a, b: a - b)[0], "D": mod([1, 2, 4], 7).name() == "monoid"})
assert mod([1, 2, 4], 7).group()
p.is_("01-q05", {"A": any(2 * y == 1 for y in range(-50, 50)), "B": past.law(lambda a, b: a * b) == (True, True), "C": False, "D": False})

rows = [r.replace("*", "").strip("| ").split("|") for r in p.all["01-q06"]["text"].split("\n") if r.startswith("|") and "---" not in r]
P, T = (table([" ".join(c.strip() for c in r) for r in rows[k:k + 4]]).f for k in (0, 4))
pairs = list(product("pqr", repeat=2))
one, two = [[c for c in pairs if ok(*c)] for ok in (lambda x, y: P(T("q", x), T("r", y)) == "q", lambda x, y: T(x, y) == "r")]
p.is_("01-q06", len(set(one) & set(two)))
assert (len(one), len(two)) == (3, 2) and one == [("p", "r"), ("q", "p"), ("r", "q")]

must = [True] * 4
for n in (2, 3):
    for s in past.semigroups(n):
        f = s.f
        for a, b in product(s.els, repeat=2):
            if f(a, b) == f(b, a):
                bb, aa = f(b, b), f(a, a)
                now = (f(f(a, b), f(a, b)) == f(aa, bb), f(a, bb) == f(bb, a), all(f(a, c) == f(c, a) for c in s.els), f(f(a, b), a) == f(aa, b))
                must = [x and y for x, y in zip(must, now)]
p.is_("01-q07", dict(zip("ABCD", must)))

p.is_("02-q01", {"A": mod([1, 5, 7, 11], 12).group(), "B": mod(range(1, 8), 8).group(), "C": True, "D": (3 + 5) % 2 == 1})
p.is_("02-q02", next(x for x in range(50) if 4 + x + 4 * x == 19))
p.is_("02-q03", pow(11, -1, 26))
assert next(v for v in range(1, 999, 26) if v % 11 == 0) == 209 and 77 % 26 == 25
[g] = [g for g in past.completions(["* e a b c", "e e a b c", "a a e ? ?", "b b ? a ?", "c c ? ? ?"])]
p.is_("02-q04", {l: t == " ".join(g.f("c", x) for x in "eabc") for l, t in p.options("02-q04").items()})
eight = {"A": True, "B": True, "C": D4.commutative(), "D": S3.commutative()}
assert all(Op(h, S3.f).commutative() for h in S3.subgroups() if len(h) < 6)
p.is_("02-q05", eight)
p.is_("02-q06", sum(S3.f(a, b) == S3.f(b, a) for a in S3.els for b in S3.els))
assert sum(S3.e() in (a, b) for a in S3.els for b in S3.els) == 11
p.is_("02-q07", len(Z(2, 6, 9)) - len(Z(2, 6, 9).own()))
p.is_("02-q08", len(U(15).own()))
assert U(15).own() == [1, 4, 11, 14] and len(U(15)) == 8

p.is_("03-q01", Z(30).orders().count(10))
assert phi(10) == 4 and phi(30) == 8
p.is_("03-q02", Z(48).order(18))
p.is_("03-q03", abelian_count(400))
p.is_("03-q04", {"A": Z(12).isomorphic(Z(3, 4)), "B": Z(12).isomorphic(Z(2, 6)), "C": U(5).isomorphic(Z(4)), "D": U(8).isomorphic(Z(4))})
p.is_("03-q05", words_count(["xx", "yy", "xy" * 5]))

[left] = [x for x in divisors(75) if 16 <= x < 75]
p.is_("04-q01", left)
g21 = Op([(a, b) for a in (1, 2, 4) for b in range(7)], lambda s, t: (s[0] * t[0] % 7, (s[0] * t[1] + s[1]) % 7))
assert g21.group() and len(g21) == 21 and not g21.commutative()
both = [Z(21), g21]
sevens = [h for h in g21.subgroups() if len(h) == 7]
p.is_("04-q02", {"A": all(Op(h, g.f).generators() for g in both for h in g.subgroups() if len(h) < 21), "B": all(g.generators() for g in both), "C": any(6 in g.orders() for g in both),
                 "D": all(len(a & b) == 1 for g in both for a in g.subgroups() for b in g.subgroups() if len(a) == len(b) == 7 and a != b)})
h = Z(30).span([12])
assert h == {0, 6, 12, 18, 24}
p.is_("04-q03", len(Z(30).cosets(h)))
p.is_("04-q04", {"A": Z(18).is_subgroup([0, 6, 12]), "B": Z(18).is_subgroup([0, 3, 6, 9]), "C": Z(18).is_subgroup([0, 9]), "D": Z(18).is_subgroup(range(0, 18, 2))})
ok = dict.fromkeys("ABCD", True)
for g in (Z(3), S3, D4, Q8):
    for h in g.subgroups():
        ok["A"] &= all(past.relation(g, lambda a, b: g.f(a, g.inv(b)) in h))
    ok["B"] &= all(past.relation(g, lambda a, b: g.f(a, b) == g.f(b, a)))
    ok["C"] &= all(past.relation(g, lambda a, b: g.order(a) == g.order(b)))
    ok["D"] &= all(past.relation(g, lambda a, b: g.f(a, b) == g.e()))
p.is_("04-q05", ok)
p.is_("04-q06", len(Q8.classes()))
assert len(set(Q8.orders())) == 3

p.is_("05-q01", pow(7, 2027, 11))
assert 2027 % 11 == 3 and pow(7, 3, 11) == 2
p.is_("05-q02", pow(2, 70, 24))
assert [pow(2, k, 24) for k in range(1, 7)] == [2, 4, 8, 16, 8, 16] and phi(24) == 8
p.is_("05-q03", smallest_power(5, 13))
p.is_("05-q04", {"A": Zring(11).name() == "field", "B": Zring(9).name() == "field", "C": not any(a * a == 5 * b * b for a in range(1, 300) for b in range(1, 300)), "D": False})
p.is_("05-q05", len(Zring(12).zero_divisors()))
p.done()
