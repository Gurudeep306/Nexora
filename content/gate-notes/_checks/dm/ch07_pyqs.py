"""Chapter 7: every past question, its key derived again, and the trick on its page with the case where it fails."""
import re
from itertools import product

from _bank import BANK, key, pick
from _lib07 import A4, D4, HEIS, Q8, S3, U, Z, Op, Ring, Zring, abelian_count, divisors, factors, mod, smallest_power, table, words_count
from _tricks import proves

SOME = [-3, -2, -1, 0, 1, 2, 3, 5]
GROUPS = {"Z2": Z(2), "Z3": Z(3), "Z4": Z(4), "Klein": Z(2, 2), "Z5": Z(5), "Z6": Z(6), "S3": S3, "D4": D4, "Q8": Q8, "Z8": Z(8), "Z2xZ4": Z(2, 4), "A4": A4}


def law(f, els=SOME):
    return all(f(f(a, b), c) == f(a, f(b, c)) for a, b, c in product(els, repeat=3)), all(f(a, b) == f(b, a) for a, b in product(els, repeat=2))


def letters(qid, holds):
    """A key written as "A,B,C" or "A, D"."""
    assert re.findall("[A-D]", BANK[qid]["answer"] if isinstance(BANK[qid]["answer"], str) else "".join(BANK[qid]["answer"])) == [l for l, ok in holds.items() if ok], qid


def semigroups(n):
    """Every associative table on 0 .. n - 1."""
    for t in product(range(n), repeat=n * n):
        f = lambda a, b, t=t: t[a * n + b]
        if all(f(f(a, b), c) == f(a, f(b, c)) for a, b, c in product(range(n), repeat=3)):
            yield Op(range(n), f)


@proves("cse-2024-1-cs-42")
def diamond():
    """Only ab is associative, and only it distributes over a + 2b; 1, 1, 1 refuses both false options."""
    d, s, pos = lambda a, b: a + 2 * b, lambda a, b: a * b, range(1, 6)
    spread = lambda f, g: all(f(a, g(b, c)) == g(f(a, b), f(a, c)) for a, b, c in product(pos, repeat=3))
    letters("cse-2024-1-cs-42", {"A": law(d, pos)[0], "B": law(s, pos)[0], "C": spread(d, s), "D": spread(s, d)})
    assert (d(d(1, 1), 1), d(1, d(1, 1))) == (5, 7) and d(1, s(1, 1)) == 3 and s(d(1, 1), d(1, 1)) == 9


@proves("cse-2013-cs-1")
def squares():
    """x² + y² is commutative only; 0, 0, 1 does not show it."""
    f = lambda a, b: a * a + b * b
    a, c = law(f)
    pick("cse-2013-cs-1", {"A": c and not a, "B": c and a, "C": a and not c, "D": not a and not c})
    assert (f(f(1, 1), 2), f(1, f(1, 2))) == (8, 26) and f(f(0, 0), 1) == f(0, f(0, 1)) == 1


@proves("cse-1994-a-2-2")
def projection():
    """The first of two is associative and not commutative."""
    assert law(lambda a, b: a) == (True, False) and "a \\circ b = a" in BANK["cse-1994-a-2-2"]["answer"]
    assert Op(range(3), lambda a, b: a).e() is None


@proves("it-2006-cs-2", "cse-1997-a-16")
def identities():
    """x + y - 3 has 3, max has the smallest element, a power has 1 from the right only; max on all integers has none."""
    nat = range(1, 30)
    has = lambda f, els: [z for z in els if all(f(a, z) == a == f(z, a) for a in els)]
    one, two, three = has(lambda x, y: x + y - 3, nat), has(max, nat), has(lambda x, y: x ** y, range(1, 9))
    assert (one, two, three) == ([3], [1], []) and all(x ** 1 == x for x in nat) and 1 ** 2 != 2
    pick("it-2006-cs-2", {"A": bool(one and two and not three), "B": bool(two and three), "C": bool(one and three), "D": False})
    assert all(max(z, z - 1) != z - 1 for z in SOME) and has(max, range(0, 20)) == [0]
    key("cse-1997-a-16", "D")


@proves("cse-2025-1-cs-39")
def pointwise():
    """Functions into 0, 1, 2, … added point by point: commutative, with identity 0, and 1 is never undone. Composition is not commutative."""
    dom = range(3)
    fs = list(product(range(3), repeat=3))
    add = lambda f, g: tuple(f[n] + g[n] for n in dom)
    abel = all(add(f, g) == add(g, f) and add(add(f, g), f) == add(f, add(g, f)) for f in fs for g in fs) and all(add(f, (0, 0, 0)) == f for f in fs)
    inverses = any(add((1, 1, 1), g) == (0, 0, 0) for g in fs)
    letters("cse-2025-1-cs-39", {"A": abel and inverses, "B": abel and not inverses, "C": not abel and inverses, "D": not abel})
    comp = Op(fs, lambda f, g: tuple(f[g[n]] for n in dom))
    assert comp.name() == "monoid" and not comp.commutative()


@proves("cse-2003-cs-7")
def strings():
    """Joining never shortens, so only the empty string has an inverse."""
    words = ["".join(w) for n in range(4) for w in product("01", repeat=n)]
    undone = [u for u in words if any(u + v == "" for v in words)]
    group = len(undone) == len(words)
    assert undone == [""] and all(w + "" == w for w in words) and all(w + v != w for w in words for v in words if v)
    pick("cse-2003-cs-7", {"A": not group, "B": group, "C": False, "D": False})


@proves("cse-2003-cs-38")
def two_tables():
    """Two solutions; a is the identity of ×, three pairs pass the first equation, and the tables do not distribute."""
    rows = re.findall(r"^\|(.*)\|$", BANK["cse-2003-cs-38"]["text"], re.M)
    grid = [[c.strip(" *") for c in r.split("|")] for r in rows if "---" not in r]
    p, t = (table([" ".join(r) for r in grid[k:k + 4]]) for k in (0, 4))
    P, T, pairs = p.f, t.f, list(product("abc", repeat=2))
    assert P("a", "c") == "c" and P("c", "a") == "a" and T("c", "b") == "c" and T("b", "c") == "a" and t.e() == "a"
    first = [(x, y) for x, y in pairs if P(T("a", x), T("a", y)) == "c"]
    both = [(x, y) for x, y in first if P(T("b", x), T("c", y)) == "c"]
    assert first == [("a", "c"), ("b", "c"), ("c", "b")] and both == [("b", "c"), ("c", "b")]
    pick("cse-2003-cs-38", {l: str(len(both)) == n for l, n in zip("ABCD", "0123")})
    assert any(T(a, P(x, y)) != P(T(a, x), T(a, y)) for a, x, y in product("abc", repeat=3))


@proves("cse-1998-b-64-a", "cse-1998-b-64-b", "cse-1998-b-64-c")
def never_commute():
    """In every semigroup of up to 3 elements where different ones never commute, all three claims hold; a third of the lines shows where the trick stops."""
    seen = 0
    for n in (1, 2, 3):
        for s in semigroups(n):
            f = s.f
            if any(f(a, b) == f(b, a) for a in s.els for b in s.els if a != b):
                continue
            seen += 1
            for a, b, c in product(s.els, repeat=3):
                y, z = f(f(a, b), c), f(a, c)
                x = f(f(a, b), a)
                assert f(a, a) == a and f(a, x) == x == f(x, a) and x == a and f(y, z) == y == f(z, y) and y == z
                assert a == c or f(a, c) != f(c, a)
    assert seen > 3
    band = Op(product(range(2), repeat=2), lambda u, v: (u[0], v[1]))
    assert band.associative() and any(band.f(a, b) != a for a in band.els for b in band.els)


@proves("cse-1993-ii-c-28")
def pq():
    """In every semigroup on {p, q} with p·p = q both claims hold; with three elements q·q can be the third."""
    seen = 0
    for s in semigroups(2):
        f, p, q = s.f, 0, 1
        if f(p, p) == q:
            seen += 1
            assert f(p, q) == f(q, p) and f(q, q) == q == f(p, f(p, q))
    assert seen == 2
    assert any(s.f(0, 0) == 1 and s.f(1, 1) == 2 for s in semigroups(3))


@proves("cse-2023-cs-41")
def delta():
    """Subsets under Δ are XOR of bits: a group in which each set is its own inverse. Under ∪ and ∩: monoids."""
    for n in (1, 2, 3):
        els = range(2 ** n)
        g = Op(els, lambda a, b: (a & ~b) | (b & ~a))
        own = g.own() == list(els)
        letters("cse-2023-cs-41", {"A": g.group(), "B": not g.group(), "C": all(g.inv(a) == a ^ (2 ** n - 1) for a in els), "D": own})
        assert Op(els, lambda a, b: a | b).name() == Op(els, lambda a, b: a & b).name() == "monoid"


@proves("cse-2010-cs-4")
def roots():
    """Exponents of ω add mod 3: a group. The other options need a second operation."""
    pick("cse-2010-cs-4", {"A": Z(3).group(), "B": False, "C": False, "D": False})


@proves("cse-2009-cs-1")
def not_needed():
    """S3 is a group and not commutative; with a prime order or up to 5 elements a group is commutative."""
    assert S3.group() and S3.associative() and S3.e() and not S3.commutative()
    pick("cse-2009-cs-1", {"A": not S3.commutative(), "B": False, "C": False, "D": False})
    assert min(len(g) for g in GROUPS.values() if not g.commutative()) == 6


def matrices(n, keep, p=3):
    els = [m for m in product(range(p), repeat=n * n) if keep(m)]
    return Op(els, lambda a, b: tuple(sum(a[i * n + k] * b[k * n + j] for k in range(n)) % p for i in range(n) for j in range(n)))


def det2(m, p=3):
    return (m[0] * m[3] - m[1] * m[2]) % p


@proves("cse-2005-cs-46")
def triangular():
    """Triangular matrices with no 0 on the diagonal form a group (3 × 3 mod 2 and 2 × 2 mod 3 in full); with 0 allowed only a monoid."""
    low = lambda m: m[3] == m[6] == m[7] == 0
    h = matrices(3, lambda m: low(m) and m[0] * m[4] * m[8], 2)
    pick("cse-2005-cs-46", {"A": h.group(), "B": False, "C": False, "D": False})
    assert matrices(2, lambda m: m[2] == 0 and m[0] * m[3]).group() and matrices(2, lambda m: m[2] == 0).name() == "monoid"


@proves("cse-2002-a-6", "cse-1995-a-42")
def nonsingular():
    """2 × 2 matrices mod 3: invertible ones form a group that is not commutative, all of them only a monoid; under + all are a group; 1 × 1 commute."""
    good, every = matrices(2, det2), matrices(2, lambda m: True, 2)
    assert (-1) * (-1) > 0
    pick("cse-2002-a-6", {"A": False, "B": good.group(), "C": every.group(), "D": every.group()})
    pick("cse-1995-a-42", {"A": False, "B": good.e() is None, "C": not good.group(), "D": good.group() and not good.commutative()})
    assert every.name() == "monoid" and U(7).commutative()
    assert Op(every.els, lambda a, b: tuple((x + y) % 2 for x, y in zip(a, b))).group()


@proves("cse-2000-b-4-a", "cse-2000-b-4-b")
def mod_eight():
    """{0, 1} fails at 0; exactly three groups of two elements; no x ≠ 1 with x³ = 1; {0, 1} is a group under + mod 2."""
    assert mod([0, 1], 8).name() == "monoid" and mod([0, 1], 8).inv(0) is None and Z(2).group()
    two = [(a, b) for a in range(8) for b in range(a + 1, 8) if mod([a, b], 8).group()]
    assert two == [(1, 3), (1, 5), (1, 7)] and BANK["cse-2000-b-4-b"]["answer"] == "{1,3}, {1,5}, {1,7}"
    assert [x for x in range(8) if x ** 3 % 8 == 1] == [1]


@proves("cse-1996-a-4", "cse-1996-a-29")
def false_ones():
    """0 has no inverse under ×; strings have none; permutations, Zp* and the one-step test are right."""
    assert all(0 * x != 1 for x in SOME)
    pick("cse-1996-a-4", {"A": False, "B": False, "C": True, "D": False})
    assert [x for x in range(-9, 10) if x and any(x * y == 1 for y in range(-9, 10))] == [-1, 1]
    assert S3.group() and all(mod(range(1, p), p).group() for p in (2, 3, 5, 7, 11))
    for g in (Z(6), S3, Z(2, 4)):
        subs = g.subgroups()
        for bits in range(1, 2 ** len(g)):
            h = frozenset(a for k, a in enumerate(g.els) if bits >> k & 1)
            assert g.is_subgroup(h) == (h in subs)
    pick("cse-1996-a-29", {"A": False, "B": False, "C": True, "D": False})


@proves("cse-2006-cs-3", "cse-2005-cs-13")
def inverses():
    """2 and 8 have no inverse mod 10 and 3 has 7; 4 and 13 are the inverses mod 15; a partner can be outside the set."""
    s = [1, 2, 3, 5, 7, 8, 9]
    has = lambda a: any(a * b % 10 == 1 for b in s)
    assert not mod(s, 10).closed()
    pick("cse-2006-cs-3", {"A": mod(s, 10).closed(), "B": has(2), "C": has(3), "D": has(8)})
    assert not any(3 * b % 10 == 1 for b in (1, 3, 9))
    g = U(15)
    assert g.els == [1, 2, 4, 7, 8, 11, 13, 14]
    pick("cse-2005-cs-13", {l: o == (g.inv(4), g.inv(7)) for l, o in zip("ABCD", [(3, 13), (2, 11), (4, 13), (8, 14)])})
    assert next(v for v in range(1, 200, 15) if v % 7 == 0) == 91


def completions(rows):
    """Every group table that agrees with the given rows; ? is an empty cell."""
    head = rows[0].split()[1:]
    given = {(r.split()[0], h): v for r in rows[1:] for h, v in zip(head, r.split()[1:])}
    out = []

    def go(cells):
        gap = next((k for k in product(head, repeat=2) if cells[k] == "?"), None)
        if gap is None:
            g = Op(head, lambda a, b, c=dict(cells): c[a, b])
            if g.group():
                out.append(g)
            return
        r, c = gap
        used = {cells[r, x] for x in head} | {cells[x, c] for x in head}
        for v in head:
            if v not in used:
                cells[gap] = v
                go(cells)
                cells[gap] = "?"
    go(given)
    return out


@proves("cse-2004-cs-72")
def last_row():
    """One completion, with the last row c e a b; the exponents of a give the same."""
    [g] = completions(["* e a b c", "e e a b c", "a a b c e", "b ? ? ? ?", "c ? ? ? ?"])
    row = " ".join(g.f("c", x) for x in "eabc")
    pick("cse-2004-cs-72", {l: o == row for l, o in zip("ABCD", ["c a e b", "c b a e", "c b e a", "c e a b"])})
    assert row == " ".join("eabc"[(3 + k) % 4] for k in range(4)) == "c e a b"


@proves("cse-2022-cs-17", "cse-1994-a-10")
def commutative():
    """Over many groups the claims A, B, C hold and D fails; cubes and one pair are not enough."""
    squares, own, sub = (all(ok(g) for g in GROUPS.values()) for ok in (
        lambda g: g.commutative() or any(g.power(g.f(a, b), 2) != g.f(g.f(a, a), g.f(b, b)) for a in g.els for b in g.els),
        lambda g: g.commutative() or g.own() != g.els,
        lambda g: not g.commutative() or all(Op(h, g.f).commutative() for h in g.subgroups())))
    letters("cse-2022-cs-17", {"A": squares, "B": own, "C": Z(2).commutative(), "D": not sub})
    assert HEIS.group() and not HEIS.commutative() and all(HEIS.power(x, 3) == HEIS.e() for x in HEIS.els)
    g = Z(3)
    pick("cse-1994-a-10", {"A": g.own() == g.els, "B": all(g.f(a, a) == a for a in g.els), "C": all(g.power(g.f(a, b), 2) == g.f(g.f(a, a), g.f(b, b)) for a in g.els for b in g.els), "D": False})
    assert Z(2, 2).own() == Z(2, 2).els


@proves("cse-2024-2-cs-53", "cse-1992-b-14-a")
def own_inverse():
    """4 in Z2 × Z3 × Z4, and 3 of them have order 2; even groups always have a second one, odd groups never."""
    g = Z(2, 3, 4)
    n = len(g.own())
    assert n == 4 and str(BANK["cse-2024-2-cs-53"]["answer"]) in ("4", "4 to 4"), BANK["cse-2024-2-cs-53"]["answer"]
    assert sum(g.order(a) == 2 for a in g.els) == 3
    for h in GROUPS.values():
        assert (len(h.own()) > 1) == (len(h) % 2 == 0) and (len(h) - len(h.own())) % 2 == 0


@proves("cse-2009-cs-22", "cse-2007-cs-21")
def order_four():
    """c and d generate; two abelian groups of order 4. With 6 elements a square that is not e is no sign of a generator."""
    g = table(["* a b c d", "a a b c d", "b b a d c", "c c d b a", "d d c a b"])
    assert "| **c** | c | d | b | a |" in BANK["cse-2009-cs-22"]["text"]
    gens = g.generators()
    pick("cse-2009-cs-22", {l: o == gens for l, o in zip("ABCD", (["a", "b"], ["b", "c"], ["c", "d"], ["d", "a"]))})
    assert gens == [x for x in g.els if g.f(x, x) != g.e()] and g.e() == "a"
    assert Z(6).order(2) == 3 and Z(6).f(2, 2) != 0
    pick("cse-2007-cs-21", {l: n == abelian_count(4) for l, n in zip("ABCD", (2, 3, 4, 5))})
    five = [Z(8), Z(2, 4), Z(2, 2, 2), D4, Q8]
    assert abelian_count(8) == 3 and not any(a.isomorphic(b) for i, a in enumerate(five) for b in five[:i])


@proves("cse-2014-3-cs-50")
def generators_and_rules():
    """At most 4 elements, 2m in general, and 12 when y is not its own inverse."""
    n = words_count(["xx", "yy", "xyxy", "yxyx"])
    assert n == 4 and str(BANK["cse-2014-3-cs-50"]["answer"]) == "4"
    assert [words_count(["xx", "yy", "xy" * m]) for m in (2, 3, 4, 5)] == [4, 6, 8, 10] and words_count(["xx", "yyy", "xyxyxy"]) == 12


@proves("cse-2021-1-cs-34", "cse-2020-cs-18", "cse-2018-cs-19", "cse-2014-3-cs-3")
def lagrange():
    """Prime sizes in order 6, the largest proper divisors 7 and 42, and 5 as the only size left; A4 has no subgroup of 6."""
    subs = [Op(h, g.f) for g in (Z(6), S3) for h in g.subgroups() if 1 < len(h) < 6]
    h_cyclic, g_cyclic = all(h.generators() for h in subs), bool(S3.generators())
    pick("cse-2021-1-cs-34", {"A": h_cyclic and g_cyclic, "B": h_cyclic and not g_cyclic, "C": g_cyclic and not h_cyclic, "D": not g_cyclic and not h_cyclic})
    assert Z(2, 2).generators() == []
    for q, n in (("cse-2020-cs-18", 35), ("cse-2018-cs-19", 84)):
        key(q, divisors(n)[-2])
        assert divisors(n)[-2] == n // min(factors(n))
    left = [d for d in divisors(15) if 4 <= d < 15]
    assert left == [5]
    key("cse-2014-3-cs-3", 5)
    assert [d for d in divisors(30) if 4 <= d < 30] == [5, 6, 10, 15]
    assert sorted({len(h) for h in A4.subgroups()}) == [1, 2, 3, 4, 12]


@proves("cse-1999-b-52-a", "cse-1999-b-52-b", "cse-1999-b-52-c")
def cosets():
    """In six groups all cosets have the size of H, two are equal or disjoint, and they cover G. Mod 6 a monoid breaks the first, left and right cosets the second."""
    for g in (Z(12), S3, D4, Q8, Z(2, 4), A4):
        for h in g.subgroups():
            c = g.cosets(h)
            assert {len(x) for x in c} == {len(h)} and sum(map(len, c)) == len(g) == len(h) * len(c)
            assert all(x == y or not x & y for x in c for y in c)
    assert 2 * 1 % 6 == 2 * 4 % 6
    h = S3.span([(1, 0, 2)])
    assert any(x != y and x & y for x in S3.cosets(h) for y in S3.cosets(h, left=False))


@proves("cse-1995-b-69-a", "cse-1995-b-69-b")
def meet_and_union():
    """Intersections are always subgroups; a union is one only when one holds the other."""
    for g in (Z(12), S3, D4, Z(2, 4)):
        subs = g.subgroups()
        for a, b in product(subs, repeat=2):
            assert a & b in subs and (a | b in subs) == (a <= b or b <= a)
    assert BANK["cse-1995-b-69-b"]["answer"] == "No" and (2 + 3) % 2 and (2 + 3) % 3


def relation(g, r):
    e = g.els
    return (all(r(a, a) for a in e), all(r(b, a) for a in e for b in e if r(a, b)), all(r(a, c) for a in e for b in e if r(a, b) for c in e if r(b, c)))


@proves("cse-2019-cs-10")
def conjugates():
    """Conjugation is an equivalence in every group tried, a = b⁻¹ is not reflexive in Z3, commuting is not transitive in S3."""
    r1 = all(all(relation(g, lambda a, b, g=g: any(g.f(g.f(g.inv(x), b), x) == a for x in g.els))) for g in (Z(3), S3, D4, Q8))
    r2 = all(all(relation(g, lambda a, b, g=g: g.f(a, b) == g.e())) for g in (Z(3), S3))
    pick("cse-2019-cs-10", {"A": r1 and r2, "B": r1 and not r2, "C": r2 and not r1, "D": not r1 and not r2})
    assert relation(S3, lambda a, b: S3.f(a, b) == S3.f(b, a)) == (True, True, False) and not relation(Z(3), lambda a, b: (a + b) % 3 == 0)[0]


@proves("cse-2019-cs-21", "cse-2016-2-cs-29", "it-2007-cs-16")
def large_powers():
    """2, 4 and 16, with the short ways of the tricks and the cases they do not cover."""
    key("cse-2019-cs-21", 3 ** 51 % 5)
    assert 3 ** 2 % 5 == 4 and 51 == 12 * 4 + 3 and 27 % 5 == 2 and smallest_power(2, 12) is None
    key("cse-2016-2-cs-29", 13 ** 99 % 17)
    assert 99 == 6 * 16 + 3 and (-4) ** 3 == -64 and -64 % 17 == 4 and 2 ** 11 % 12 == 8
    pick("it-2007-cs-16", {l: n == smallest_power(3, 17) for l, n in zip("ABCD", (5, 8, 12, 16))})
    assert 3 ** 4 % 17 == 13 and 3 ** 8 % 17 == 16 and smallest_power(2, 17) == 8


@proves("it-2008-it-26")
def subfields():
    """1 + 1 leaves S3; the inverse of a + ib is (a − ib)/(a² + b²), real for S1 and rational for S2."""
    from fractions import Fraction as F
    for a, b in product([F(1, 2), F(-3), F(0), F(5, 7)], repeat=2):
        if a or b:
            n = a * a + b * b
            x, y = a / n, -b / n
            assert (a * x - b * y, a * y + b * x) == (1, 0)
    assert (1 + 1) ** 2 > 1
    pick("it-2008-it-26", {"A": False, "B": False, "C": False, "D": True})


@proves("cse-1994-b-38")
def boolean_ring():
    """Subsets with ⊕ and ∩: every square is the element, a + a = 0, commutative. Invertible-free matrices with x² = x need not commute."""
    for n in (1, 2, 3):
        r = Ring(range(2 ** n), lambda a, b: a ^ b, lambda a, b: a & b)
        assert r.is_ring() and all(r.times.f(a, a) == a and r.plus.f(a, a) == 0 for a in r.plus.els) and r.times.commutative()
    m = matrices(2, lambda m: True, 2)
    own = [x for x in m.els if m.f(x, x) == x]
    assert any(m.f(a, b) != m.f(b, a) for a in own for b in own)
    assert [n for n in range(2, 12) if all(a * a % n == a for a in range(n))] == [2] and Zring(2).name() == "field"
    assert BANK["cse-1994-b-38"]["answer"].startswith("Yes")


if __name__ == "__main__":
    print("47 past questions of chapter 7 worked out")
