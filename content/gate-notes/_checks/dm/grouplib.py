"""Finite operations as dicts, independent of client/src/motion/groups/rules/group.ts."""
import itertools
import math


class Op:
    def __init__(self, elements, f):
        self.e = list(elements)
        self.t = {(a, b): (f(a, b) if callable(f) else f[a, b]) for a in self.e for b in self.e}

    def __call__(self, *xs):
        r = xs[0]
        for x in xs[1:]:
            r = self.t[r, x]
        return r

    def closed(self):
        return all(v in self.e for v in self.t.values())

    def bad_triples(self):
        t = self.t
        return [(a, b, c) for a in self.e for b in self.e for c in self.e if t[t[a, b], c] != t[a, t[b, c]]]

    def associative(self):
        return not self.bad_triples()

    def commutative(self):
        return all(self.t[a, b] == self.t[b, a] for a, b in itertools.combinations(self.e, 2))

    def identity(self):
        return next((e for e in self.e if all(self.t[e, a] == a == self.t[a, e] for a in self.e)), None)

    def inverse(self, a):
        e = self.identity()
        return next((b for b in self.e if self.t[a, b] == e == self.t[b, a]), None)

    def kind(self):
        """0 not closed, 1 closed, 2 semigroup, 3 monoid, 4 group, 5 abelian group."""
        if not self.closed():
            return 0
        if not self.associative():
            return 1
        if self.identity() is None:
            return 2
        if any(self.inverse(a) is None for a in self.e):
            return 3
        return 5 if self.commutative() else 4

    def group(self):
        return self.kind() >= 4

    def order(self, a):
        k, x = 1, a
        while x != self.identity():
            x, k = self.t[x, a], k + 1
        return k

    def generated(self, s):
        got = {self.identity(), *s}
        while True:
            more = {self.t[a, b] for a in got for b in got} - got
            if not more:
                return frozenset(got)
            got |= more

    def subgroups(self):
        """Every subset that is a group, found by trying all of them for small groups."""
        if len(self.e) <= 12:
            e = self.identity()
            rest = [x for x in self.e if x != e]
            return {frozenset({e, *c}) for k in range(len(rest) + 1) if len(self.e) % (k + 1) == 0 for c in itertools.combinations(rest, k) if all(self.t[a, b] in {e, *c} for a in (e, *c) for b in (e, *c))}
        found, todo = set(), [self.generated([])]
        while todo:
            h = todo.pop()
            if h not in found:
                found.add(h)
                todo += [self.generated(h | {x}) for x in self.e if x not in h]
        return found

    def left(self, a, h):
        return frozenset(self.t[a, x] for x in h)

    def right(self, a, h):
        return frozenset(self.t[x, a] for x in h)

    def left_cosets(self, h):
        return {self.left(a, h) for a in self.e}

    def cyclic(self):
        return any(self.order(a) == len(self.e) for a in self.e)

    def generators(self):
        return [a for a in self.e if self.order(a) == len(self.e)]


def add(n):
    return Op(range(n), lambda a, b: (a + b) % n)


def times(els, n):
    return Op(els, lambda a, b: a * b % n)


def units(n):
    return times([a for a in range(1, max(n, 2)) if math.gcd(a, n) == 1], n)


def product(*gs):
    return Op(itertools.product(*(g.e for g in gs)), lambda a, b: tuple(g.t[x, y] for g, x, y in zip(gs, a, b)))


def perms(els):
    """Permutations as tuples p with p[i] the image of i; a then b."""
    return Op([tuple(p) for p in els], lambda a, b: tuple(b[x] for x in a))


def symmetric(n):
    return perms(itertools.permutations(range(n)))


def closure(gens):
    n = len(gens[0])
    got = {tuple(range(n))}
    while True:
        more = {tuple(g[x] for x in p) for p in got for g in gens} - got
        if not more:
            return perms(sorted(got))
        got |= more


S3 = symmetric(3)
D4 = closure([(1, 2, 3, 0), (0, 3, 2, 1)])
KLEIN = product(add(2), add(2))


def table(names, rows):
    names = names.split()
    return Op(names, {(a, b): x for a, r in zip(names, rows) for b, x in zip(names, r.split())})


def group_tables(n):
    """All group tables on 0 … n − 1 with identity 0 (n up to 5)."""
    out = []

    def go(t, cells):
        if not cells:
            g = Op(range(n), t)
            if g.associative():
                out.append(g)
            return
        a, b = cells[0]
        for x in range(n):
            if all(t.get((a, c)) != x and t.get((c, b)) != x for c in range(n)):
                go({**t, (a, b): x}, cells[1:])

    go({**{(0, a): a for a in range(n)}, **{(a, 0): a for a in range(n)}}, [(a, b) for a in range(1, n) for b in range(1, n)])
    return out


def isomorphic(g, h):
    if len(g.e) != len(h.e):
        return False
    return any(all(m[g.t[a, b]] == h.t[m[a], m[b]] for a in g.e for b in g.e) for p in itertools.permutations(h.e) for m in [dict(zip(g.e, p))])


def group_types(n):
    kinds = []
    for g in group_tables(n):
        if not any(isomorphic(g, k) for k in kinds):
            kinds.append(g)
    return kinds
