"""Chapter 7: operations, groups and rings on small sets, worked out by trying everything."""
from itertools import combinations, permutations, product
from math import gcd, lcm


class Op:
    """A set with one operation."""

    def __init__(self, els, f):
        self.els, self.f = list(els), f

    def __len__(self):
        return len(self.els)

    def closed(self):
        s = set(self.els)
        return all(self.f(a, b) in s for a in s for b in s)

    def associative(self):
        f = self.f
        return all(f(f(a, b), c) == f(a, f(b, c)) for a in self.els for b in self.els for c in self.els)

    def commutative(self):
        return all(self.f(a, b) == self.f(b, a) for a in self.els for b in self.els)

    def left(self):
        return [e for e in self.els if all(self.f(e, x) == x for x in self.els)]

    def right(self):
        return [e for e in self.els if all(self.f(x, e) == x for x in self.els)]

    def e(self):
        both = [x for x in self.left() if x in self.right()]
        return both[0] if both else None

    def inv(self, a):
        e = self.e()
        return next((x for x in self.els if self.f(a, x) == e == self.f(x, a)), None)

    def name(self):
        if not self.closed():
            return "not closed"
        if not self.associative():
            return "structure"
        if self.e() is None:
            return "semigroup"
        return "group" if all(self.inv(a) is not None for a in self.els) else "monoid"

    def group(self):
        return self.name() == "group"

    def power(self, a, k):
        x = a
        for _ in range(k - 1):
            x = self.f(x, a)
        return x

    def order(self, a):
        x, k, e = a, 1, self.e()
        while x != e:
            x, k = self.f(x, a), k + 1
        return k

    def orders(self):
        return sorted(self.order(a) for a in self.els)

    def generators(self):
        return [a for a in self.els if self.order(a) == len(self)]

    def own(self):
        return [a for a in self.els if self.f(a, a) == self.e()]

    def span(self, some):
        """The smallest closed set around some elements. In a finite group it is the smallest subgroup."""
        s = set(some)
        while True:
            more = {self.f(a, b) for a in s for b in s} - s
            if not more:
                return frozenset(s)
            s |= more

    def is_subgroup(self, h):
        h = set(h)
        return bool(h) and all(self.f(a, self.inv(b)) in h for a in h for b in h)

    def subgroups(self):
        """All of them: grow each one by one more element until nothing new comes."""
        found = {frozenset([self.e()])}
        new = set(found)
        while new:
            new = {self.span(h | {a}) for h in new for a in self.els if a not in h} - found
            found |= new
        return found

    def cosets(self, h, left=True):
        return {frozenset(self.f(a, x) if left else self.f(x, a) for x in h) for a in self.els}

    def classes(self):
        return {frozenset(self.f(self.f(self.inv(g), b), g) for g in self.els) for b in self.els}

    def isomorphic(self, other):
        """Send generators to every choice of images and follow the products."""
        if self.orders() != other.orders():
            return False
        gens = []
        while len(self.span(gens or [self.e()])) < len(self):
            have = self.span(gens or [self.e()])
            gens.append(max((a for a in self.els if a not in have), key=self.order))
        for images in product(other.els, repeat=len(gens)):
            m, todo, ok = {self.e(): other.e()}, [self.e()], True
            while todo and ok:
                x = todo.pop()
                for g, i in zip(gens, images):
                    y, z = self.f(x, g), other.f(m[x], i)
                    if y not in m:
                        m[y] = z
                        todo.append(y)
                    elif m[y] != z:
                        ok = False
            if ok and len(set(m.values())) == len(self):
                return True
        return False


def table(rows):
    """Rows as in the figures: ["* a b", "a a b", "b b a"]."""
    head = rows[0].split()[1:]
    t = {(r.split()[0], h): v for r in rows[1:] for h, v in zip(head, r.split()[1:])}
    return Op(head, lambda a, b: t[a, b])


def Z(*ns):
    """Z4 is Z(4); Z2 x Z4 is Z(2, 4)."""
    if len(ns) == 1:
        return Op(range(ns[0]), lambda a, b: (a + b) % ns[0])
    return Op(product(*map(range, ns)), lambda a, b: tuple((x + y) % n for x, y, n in zip(a, b, ns)))


def U(n):
    return Op([a for a in range(1, n) if gcd(a, n) == 1], lambda a, b: a * b % n)


def mod(els, n):
    return Op(els, lambda a, b: a * b % n)


def then(p, q):
    """q first, then p."""
    return tuple(p[i] for i in q)


def perms(els):
    return Op(els, then)


S3 = perms(permutations(range(3)))
A4 = perms([p for p in permutations(range(4)) if sum(p[i] > p[j] for i, j in combinations(range(4), 2)) % 2 == 0])
D4 = perms(perms(permutations(range(4))).span([(1, 2, 3, 0), (0, 3, 2, 1)]))


def _q8():
    unit = {("i", "j"): (1, "k"), ("j", "k"): (1, "i"), ("k", "i"): (1, "j"), ("j", "i"): (-1, "k"), ("k", "j"): (-1, "i"), ("i", "k"): (-1, "j")}

    def f(a, b):
        (s, x), (t, y) = a, b
        if x == "1" or y == "1":
            return (s * t, y if x == "1" else x)
        if x == y:
            return (-s * t, "1")
        u, z = unit[x, y]
        return (s * t * u, z)
    return Op([(s, x) for x in "1ijk" for s in (1, -1)], f)


Q8 = _q8()
# 3 x 3 matrices mod 3 with 1 on the diagonal and 0 below it, as (a, b, c) = (row 1 column 2, row 2 column 3, row 1 column 3)
HEIS = Op(product(range(3), repeat=3), lambda x, y: ((x[0] + y[0]) % 3, (x[1] + y[1]) % 3, (x[2] + y[2] + x[0] * y[1]) % 3))


def partitions(n, top=None):
    if n == 0:
        return [[]]
    return [[k] + rest for k in range(min(n, top or n), 0, -1) for rest in partitions(n - k, k)]


def factors(n):
    out, p = {}, 2
    while n > 1:
        while n % p == 0:
            out[p] = out.get(p, 0) + 1
            n //= p
        p += 1
    return out


def abelian_count(n):
    k = 1
    for x in factors(n).values():
        k *= len(partitions(x))
    return k


def divisors(n):
    return [d for d in range(1, n + 1) if n % d == 0]


def phi(n):
    return sum(gcd(a, n) == 1 for a in range(1, n + 1))


def smallest_power(a, n):
    """The smallest k >= 1 with a^k = 1 mod n, or None."""
    return next((k for k in range(1, n + 1) if pow(a, k, n) == 1), None)


def words_count(relators, letters="xy", cap=400):
    """How many elements the group with these generators and rules has, counted by trying to build it
    (Todd and Coxeter). Capital letters are inverses. None: more than cap rows were needed."""
    names = [c for x in letters for c in (x, x.upper())]
    back = {c: c.swapcase() for c in names}
    rows, parent = [{}], [0]

    def find(i):
        while parent[i] != i:
            i = parent[i]
        return i

    def link(i, c, j):
        """Row i under c is row j; merge what must be equal."""
        todo = [(i, c, j)]
        while todo:
            i, c, j = todo.pop()
            i, j = find(i), find(j)
            for a, x, b in ((i, c, j), (j, back[c], i)):
                a, b = find(a), find(b)
                old = rows[a].get(x)
                if old is None:
                    rows[a][x] = b
                elif find(old) != b:
                    u, v = sorted((find(old), b))
                    parent[v] = u
                    todo += [(u, y, w) for y, w in rows[v].items()]

    def scan(i, word):
        i = find(i)
        a, lo = i, 0
        while lo < len(word) and word[lo] in rows[a]:
            a, lo = find(rows[a][word[lo]]), lo + 1
        b, hi = i, len(word)
        while hi > lo and back[word[hi - 1]] in rows[b]:
            b, hi = find(rows[b][back[word[hi - 1]]]), hi - 1
        if lo == hi:
            if a != b:
                u, v = sorted((a, b))
                parent[v] = u
                for y, w in list(rows[v].items()):
                    link(u, y, w)
        elif hi == lo + 1:
            link(a, word[lo], b)
    k = 0
    while k < len(rows):
        if find(k) == k:
            for c in names:
                if c not in rows[find(k)]:
                    rows.append({})
                    parent.append(len(rows) - 1)
                    link(k, c, len(rows) - 1)
            if len(rows) > cap:
                return None
            for _ in range(3):
                for i in range(len(rows)):
                    for w in relators:
                        for s in range(len(w)):
                            if find(i) == i:
                                scan(i, w[s:] + w[:s])
        k += 1
    return sum(find(i) == i for i in range(len(rows)))


class Ring:
    def __init__(self, els, plus, times):
        self.plus, self.times = Op(els, plus), Op(els, times)

    def is_ring(self):
        els, p, t = self.plus.els, self.plus.f, self.times.f
        spread = all(t(a, p(b, c)) == p(t(a, b), t(a, c)) and t(p(b, c), a) == p(t(b, a), t(c, a)) for a in els for b in els for c in els)
        return self.plus.group() and self.plus.commutative() and self.times.closed() and self.times.associative() and spread

    def zero_divisors(self):
        z = self.plus.e()
        rest = [a for a in self.plus.els if a != z]
        return [a for a in rest if any(self.times.f(a, b) == z or self.times.f(b, a) == z for b in rest)]

    def name(self):
        assert self.is_ring()
        if not self.times.commutative():
            return "ring"
        if self.times.e() is None or self.zero_divisors():
            return "commutative ring"
        z = self.plus.e()
        return "field" if all(a == z or self.times.inv(a) is not None for a in self.times.els) else "integral domain"


def Zring(n):
    return Ring(range(n), lambda a, b: (a + b) % n, lambda a, b: a * b % n)


if __name__ == "__main__":
    assert words_count(["xx", "yy", "xyxy"]) == 4 and words_count(["xx", "yyy", "xyxyxy"]) == 12
    assert [len(g) for g in (S3, A4, D4, Q8, HEIS)] == [6, 12, 8, 8, 27] and all(g.group() for g in (S3, A4, D4, Q8, HEIS))
    print("ok")
