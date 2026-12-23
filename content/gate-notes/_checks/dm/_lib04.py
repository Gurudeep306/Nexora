"""Chapter 4: short ways to write relations, for the check scripts. Everything is listed, nothing is looked up."""
import itertools

from rellib import PROPS, all_relations, compose, equivalence, inverse, props, set_partitions

SIX = tuple(PROPS)


def rel(text, names=None):
    """rel("ab bc d") is the relation {(a, b), (b, c)} on {a, b, c, d}: (pairs, names)."""
    words = text.split()
    pairs = frozenset((w[0], w[1]) for w in words if len(w) == 2)
    return pairs, sorted(names or set("".join(words)))


def by(A, rule):
    A = list(A)
    return frozenset((a, b) for a in A for b in A if rule(a, b))


def having(R, A):
    """The names of the six properties that hold."""
    return {k for k, ok in props(R, A).items() if ok}


def powers(R, A, top):
    """[R^0, R^1, …, R^top], each made by one more step."""
    out = [frozenset((a, a) for a in A)]
    for _ in range(top):
        out.append(compose(out[-1], R))
    return out


def first_repeat(R, A, top=200):
    """The smallest 1 <= m < n with R^m = R^n."""
    seen = {}
    for k, P in enumerate(powers(R, A, top)):
        if k and P in seen:
            return seen[P], k
        if k:
            seen[P] = k
    raise AssertionError("no repeat")


def equivalences(A):
    return [frozenset((a, b) for B in p for a in B for b in B) for p in set_partitions(list(A))]


def circular(R, A=None):
    return all((c, a) in R for a, b in R for x, c in R if x == b)


def euclidean(R, A=None):
    return all((b, c) in R for a, b in R for x, c in R if x == a)


def dense(R, A):
    return all(any((a, c) in R and (c, b) in R for c in A) for a, b in R)


def always(claim, sizes=(1, 2, 3), start=1):
    """claim(R, A) for every relation on up to 3 elements."""
    return all(claim(R, list(range(start, start + n))) for n in sizes for R in all_relations(range(start, start + n)))


def reach(R, a):
    """Whom a reaches with one arrow or more, by walking."""
    seen, now = set(), {b for x, b in R if x == a}
    while now - seen:
        seen |= now
        now = {b for x, b in R if x in seen}
    return seen


def pieces(R, A):
    """The connected pieces of the drawing without arrowheads."""
    left, out = set(A), []
    both = R | inverse(R)
    while left:
        a = min(left)
        p = {a} | reach(both, a)
        out.append(sorted(p))
        left -= p
    return out


functions = lambda A, B: [dict(zip(A, v)) for v in itertools.product(B, repeat=len(A))]
__all__ = [n for n in dir() if not n.startswith("_")]
assert equivalence(rel("aa bb ab ba")[0], "ab")
