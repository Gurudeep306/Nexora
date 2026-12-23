"""Partial orders by brute force, for chapter 6. client/src/motion/discrete/posets/order.ts is the twin the figures use
(tests/discrete-posets.test.js compares the two)."""
import itertools
import math


class Order:
    """names, and the set of pairs (a, b) with a ≤ b, loops included."""

    def __init__(self, names, test):
        self.names = list(names)
        self.pairs = {(a, b) for a in self.names for b in self.names if test(a, b)}
        assert is_partial(self.names, self.pairs), "not a partial order"

    def le(self, a, b):
        return (a, b) in self.pairs

    def lt(self, a, b):
        return a != b and (a, b) in self.pairs

    def strict(self):
        return [(a, b) for a in self.names for b in self.names if self.lt(a, b)]

    def covers(self):
        return [(a, b) for a, b in self.strict() if not any(self.lt(a, c) and self.lt(c, b) for c in self.names)]

    def dual(self):
        return Order(self.names, lambda a, b: self.le(b, a))

    def sub(self, keep):
        return Order([n for n in self.names if n in set(keep)], self.le)

    def minimal(self, among=None):
        s = self.names if among is None else among
        return [a for a in s if not any(self.lt(b, a) for b in s)]

    def maximal(self, among=None):
        s = self.names if among is None else among
        return [a for a in s if not any(self.lt(a, b) for b in s)]

    def least(self, among=None):
        s = self.names if among is None else list(among)
        return next((a for a in s if all(self.le(a, b) for b in s)), None)

    def greatest(self, among=None):
        s = self.names if among is None else list(among)
        return next((a for a in s if all(self.le(b, a) for b in s)), None)

    def upper(self, *xs):
        return [u for u in self.names if all(self.le(x, u) for x in xs)]

    def lower(self, *xs):
        return [u for u in self.names if all(self.le(u, x) for x in xs)]

    def join(self, *xs):
        return self.least(self.upper(*xs))

    def meet(self, *xs):
        return self.greatest(self.lower(*xs))

    def comparable(self, a, b):
        return self.le(a, b) or self.le(b, a)

    def apart(self):
        return [(a, b) for a, b in itertools.combinations(self.names, 2) if not self.comparable(a, b)]

    def total(self):
        return not self.apart()

    def lattice(self):
        return bool(self.names) and all(self.join(a, b) is not None and self.meet(a, b) is not None for a in self.names for b in self.names)

    def chain(self, s):
        return all(self.comparable(a, b) for a, b in itertools.combinations(s, 2))

    def antichain(self, s):
        return all(not self.comparable(a, b) for a, b in itertools.combinations(s, 2))

    def _best(self, good):
        return next(k for k in range(len(self.names), 0, -1) if any(good(s) for s in itertools.combinations(self.names, k)))

    def height(self):
        """Elements in a longest chain."""
        return self._best(self.chain)

    def width(self):
        """Elements in a largest antichain."""
        return self._best(self.antichain)

    def fewest(self, good):
        """The fewest parts, each `good`, into which the elements can be shared out."""
        best = len(self.names)

        def place(i, parts):
            nonlocal best
            if len(parts) >= best:
                return
            if i == len(self.names):
                best = len(parts)
                return
            for p in parts:
                if good(p + [self.names[i]]):
                    p.append(self.names[i])
                    place(i + 1, parts)
                    p.pop()
            place(i + 1, parts + [[self.names[i]]])

        place(0, [])
        return best

    def orders(self):
        """Every total order that keeps this one, smallest element first."""
        def grow(left):
            if not left:
                yield ()
            for x in self.minimal(left):
                for rest in grow([y for y in left if y != x]):
                    yield (x,) + rest
        return list(grow(self.names))

    def up_sets(self):
        return [s for k in range(len(self.names) + 1) for s in itertools.combinations(self.names, k) if all(b in s for a in s for b in self.upper(a))]

    def distributive(self):
        return not self.failing()

    def failing(self):
        """The choices (x, y, z) that break x ∧ (y ∨ z) = (x ∧ y) ∨ (x ∧ z)."""
        j, m = self.join, self.meet
        return [(x, y, z) for x in self.names for y in self.names for z in self.names if m(x, j(y, z)) != j(m(x, y), m(x, z))]

    def twins(self):
        """x with two partners that give the same meet and the same join."""
        return [(x, y, z) for x in self.names for y, z in itertools.combinations(self.names, 2) if self.meet(x, y) == self.meet(x, z) and self.join(x, y) == self.join(x, z)]

    def complements(self, x):
        return [y for y in self.names if self.join(x, y) == self.greatest() and self.meet(x, y) == self.least()]

    def complemented(self):
        return all(self.complements(x) for x in self.names)

    def boolean(self):
        return self.lattice() and self.distributive() and self.complemented()

    def sublattice(self, s):
        return all(self.join(a, b) in s and self.meet(a, b) in s for a in s for b in s)

    def same_shape(self, other):
        if len(self.names) != len(other.names) or len(self.pairs) != len(other.pairs):
            return False
        return any(all((f[a], f[b]) in other.pairs for a, b in self.pairs) for p in itertools.permutations(other.names) for f in [dict(zip(self.names, p))])


def is_partial(names, pairs):
    return (all((a, a) in pairs for a in names) and all(a == b or (b, a) not in pairs for a, b in pairs)
            and all((a, d) in pairs for a, b in pairs for c, d in pairs if b == c))


def from_pairs(text, names=""):
    """`a<b<c d` or `ab bc d`, the lower one first; closed under transitivity."""
    seen, up = list(names), set()
    for w in text.split():
        p = w.split("<") if "<" in w else list(w)
        seen += p
        up |= set(zip(p, p[1:]))
    seen = sorted(set(seen))
    up |= {(a, a) for a in seen}
    for k in seen:
        up |= {(a, b) for a in seen for b in seen if (a, k) in up and (k, b) in up}
    return Order(seen, lambda a, b: (a, b) in up)


def divides(nums):
    return Order(sorted(nums), lambda a, b: b % a == 0)


def divisors(n):
    return divides([d for d in range(1, n + 1) if n % d == 0])


def subsets(items):
    items = list(items)
    return Order([frozenset(c) for k in range(len(items) + 1) for c in itertools.combinations(items, k)], lambda a, b: a <= b)


def sets(text):
    """`ab abc ∅` as sets, by inclusion."""
    return Order([frozenset(w if w != "∅" else "") for w in text.split()], lambda a, b: a <= b)


def partitions(items):
    items = list(items)
    if not items:
        return [()]
    out = []
    for p in partitions(items[1:]):
        out.append(tuple(sorted(((items[0],),) + p)))
        out += [tuple(sorted(p[:i] + (tuple(sorted((items[0],) + p[i])),) + p[i + 1:])) for i in range(len(p))]
    return out


def refines(p, q):
    return all(any(set(a) <= set(b) for b in q) for a in p)


def all_orders(n):
    """Every partial order on range(n), as sets of pairs: built from total orders' subsets, so none is missed."""
    names = range(n)
    loops = {(a, a) for a in names}
    out = set()
    for perm in itertools.permutations(names):
        line = [(perm[i], perm[j]) for i in range(n) for j in range(i + 1, n)]
        for k in range(len(line) + 1):
            for some in itertools.combinations(line, k):
                r = frozenset(loops | set(some))
                if r not in out and is_partial(names, r):
                    out.add(r)
    return out


def as_order(n, pairs):
    return Order(range(n), lambda a, b: (a, b) in pairs)


PENTAGON = from_pairs("0<a<b<1 0<c<1")
DIAMOND = from_pairs("0<a<1 0<b<1 0<c<1")
