"""Chapter 1 (strings and languages): finite sets of strings, worked out by brute force.

A string is a Python str and the empty string "" is ε. An infinite language is cut at a
length `n`, and every operation says how that cut stays exact.
"""
from itertools import product

EPS = "ε"


def show(w):
    return w if w else EPS


def by_length(language):
    """The order used everywhere in the chapter: short strings first, then alphabetical."""
    return sorted(language, key=lambda w: (len(w), w))


def all_strings(sigma, n):
    """Every string over sigma of length 0 to n."""
    return ["".join(t) for k in range(n + 1) for t in product(sigma, repeat=k)]


def windows(w):
    """The substrings of w by position: one list per length, longest list first."""
    return [[w[i:i + k] for i in range(len(w) - k + 1)] for k in range(1, len(w) + 1)]


def substrings(w):
    return {""} | {s for row in windows(w) for s in row}


def prefixes(w):
    return {w[:i] for i in range(len(w) + 1)}


def suffixes(w):
    return {w[i:] for i in range(len(w) + 1)}


def subsequences(w):
    out = {""}
    for c in w:
        out |= {s + c for s in out}
    return out


def concat(a, b, n=None):
    """AB, keeping strings up to length n. Exact up to n when a and b are."""
    return {x + y for x in a for y in b if n is None or len(x + y) <= n}


def power(a, k, n=None):
    out = {""}
    for _ in range(k):
        out = concat(out, a, n)
    return out


def star(a, n):
    """A*, every string up to length n."""
    out, new = {""}, {""}
    while new:
        new = concat(new, a, n) - out
        out |= new
    return out


def plus(a, n):
    return concat(a, star(a, n), n)


def order(a, n, limit=12):
    """Smallest k with A^k = A^(k+1) up to length n, or None if none is found up to `limit`."""
    now = power(a, 0, n)
    for k in range(limit + 1):
        nxt = concat(now, a, n)
        if nxt == now:
            return k
        now = nxt
    return None


def tilings(w, tiles):
    """Every way to cut w into tiles."""
    if not w:
        return [[]]
    return [[t] + rest for t in tiles if w.startswith(t) for rest in tilings(w[len(t):], tiles)]


def search(w, tiles):
    """Cut w from the left, trying the tiles in order and backing up at a dead end.

    Returns (found, events); an event is ("place" | "stuck" | "back" | "done", tiles laid so far).
    A position that already failed is not tried twice.
    """
    events, dead = [], set()

    def go(at, laid):
        if at == len(w):
            events.append(("done", list(laid)))
            return True
        for t in tiles:
            if w.startswith(t, at) and at + len(t) not in dead:
                laid.append(t)
                events.append(("place", list(laid)))
                if go(at + len(t), laid):
                    return True
                laid.pop()
                events.append(("back", list(laid)))
        dead.add(at)
        events.append(("stuck", list(laid)))
        return False

    return go(0, []), events


def reachable(w, tiles):
    """Positions of w that can be reached by whole tiles laid from the left."""
    ok = {0}
    for i in range(len(w)):
        if i in ok:
            ok |= {i + len(t) for t in tiles if w.startswith(t, i)}
    return ok
