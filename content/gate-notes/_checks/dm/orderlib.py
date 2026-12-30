"""Partial orders as dicts of sets, independent of client/src/motion/sets/rules/order.ts."""
import functools
import itertools


class Poset:
    def __init__(self, elements, le):
        """`le` is a function, or an iterable of pairs (a, b) with a < b that is closed here."""
        self.e = list(elements)
        if callable(le):
            self.up = {a: {b for b in self.e if le(a, b)} for a in self.e}
        else:
            self.up = {a: {a} for a in self.e}
            for a, b in le:
                self.up[a].add(b)
            again = True
            while again:
                again = False
                for a in self.e:
                    new = set().union(*(self.up[b] for b in self.up[a]))
                    if new - self.up[a]:
                        self.up[a] |= new
                        again = True
        assert all(a in self.up[a] for a in self.e)
        assert all(a == b or a not in self.up[b] for a in self.e for b in self.up[a]), "not antisymmetric"
        assert all(self.up[b] <= self.up[a] for a in self.e for b in self.up[a]), "not transitive"

    def le(self, a, b):
        return b in self.up[a]

    def pairs(self):
        return {(a, b) for a in self.e for b in self.up[a]}

    def covers(self):
        s = {(a, b) for a, b in self.pairs() if a != b}
        return {(a, b) for a, b in s if not any((a, c) in s and (c, b) in s for c in self.e)}

    def minimal(self, t=None):
        t = self.e if t is None else t
        return [x for x in t if not any(y != x and self.le(y, x) for y in t)]

    def maximal(self, t=None):
        t = self.e if t is None else t
        return [x for x in t if not any(y != x and self.le(x, y) for y in t)]

    def least(self, t=None):
        t = self.e if t is None else t
        return next((x for x in t if all(self.le(x, y) for y in t)), None)

    def greatest(self, t=None):
        t = self.e if t is None else t
        return next((x for x in t if all(self.le(y, x) for y in t)), None)

    def upper(self, t):
        return [u for u in self.e if all(self.le(x, u) for x in t)]

    def lower(self, t):
        return [d for d in self.e if all(self.le(d, x) for x in t)]

    def lub(self, *t):
        return self.least(self.upper(t))

    def glb(self, *t):
        return self.greatest(self.lower(t))

    def lines(self):
        """All total orders that contain the order, found among all permutations (small sets)."""
        return [p for p in itertools.permutations(self.e) if all(not (j > i and self.le(b, a)) for i, a in enumerate(p) for j, b in enumerate(p))]

    def is_chain(self, t):
        return all(self.le(a, b) or self.le(b, a) for a in t for b in t)

    def is_antichain(self, t):
        return all(a == b or not self.le(a, b) for a in t for b in t)

    def subsets(self):
        return (c for k in range(len(self.e), 0, -1) for c in itertools.combinations(self.e, k))

    def height(self):
        return len(next(c for c in self.subsets() if self.is_chain(c)))

    def width(self):
        return len(next(c for c in self.subsets() if self.is_antichain(c)))

    def is_lattice(self):
        return all(self.lub(a, b) is not None and self.glb(a, b) is not None for a in self.e for b in self.e)

    def bad_triples(self):
        J = functools.cache(self.lub)
        M = functools.cache(self.glb)
        return [(x, y, z) for x in self.e for y in self.e for z in self.e if J(x, M(y, z)) != M(J(x, y), J(x, z))]

    def distributive(self):
        return not self.bad_triples()

    def complements(self, x):
        return [y for y in self.e if self.lub(x, y) == self.greatest() and self.glb(x, y) == self.least()]

    def boolean(self):
        return self.is_lattice() and self.distributive() and all(self.complements(x) for x in self.e)


def divides(nums):
    return Poset(nums, lambda a, b: b % a == 0)


def divisors(n):
    return divides([d for d in range(1, n + 1) if n % d == 0])


def subsets(letters):
    return Poset([frozenset(c) for k in range(len(letters) + 1) for c in itertools.combinations(letters, k)], lambda a, b: a <= b)


def refines(p, q):
    return all(any(set(b) <= set(c) for c in q) for b in p)


M3 = Poset("0abc1", ["0a", "0b", "0c", "a1", "b1", "c1"])
N5 = Poset("0abc1", ["0a", "ac", "c1", "0b", "b1"])
