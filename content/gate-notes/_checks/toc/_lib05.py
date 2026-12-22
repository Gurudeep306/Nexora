#!/usr/bin/env python3
"""Chapter 5 (regular or not?): one place for every language and every verdict.

A verdict is never typed on its own. `regular` needs an expression that agrees with
the definition on every string up to a length; `not_regular` needs an endless family
of prefixes and, for each pair of them, an ending that separates them (Myhill-Nerode).
"""
import itertools
import re


def words(alphabet, n):
    """Every string over `alphabet` of length 0..n, shortest first."""
    for k in range(n + 1):
        for t in itertools.product(alphabet, repeat=k):
            yield "".join(t)


def regular(member, expression, alphabet, n):
    """`member` is exactly the language of `expression` (Python syntax) up to length n."""
    rx = re.compile(expression)
    for w in words(alphabet, n):
        assert bool(member(w)) == bool(rx.fullmatch(w)), (expression, w, member(w))
    return True


def not_regular(member, prefix, ending, count=9):
    """prefix(0), prefix(1), … are pairwise separated: for i < j, ending(i, j) joins
    exactly one of the two to the language. So no finite number of states is enough."""
    for i in range(count):
        for j in range(i + 1, count):
            z = ending(i, j)
            a, b = bool(member(prefix(i) + z)), bool(member(prefix(j) + z))
            assert a != b, ("not separated", prefix(i), prefix(j), z, a, b)
    return True


def classes(member, alphabet, n, m):
    """Prefixes up to length n grouped by which endings up to length m accept them.
    Returns {signature: [prefixes, shortest first]}, in order of first appearance."""
    ends = list(words(alphabet, m))
    out = {}
    for w in words(alphabet, n):
        out.setdefault(tuple(bool(member(w + z)) for z in ends), []).append(w)
    return out


def rev(w):
    return w[::-1]


def count_of(w, f):
    """Occurrences of f in w, overlaps counted."""
    return sum(w.startswith(f, i) for i in range(len(w) - len(f) + 1))


def is_prime(n):
    return n > 1 and all(n % d for d in range(2, int(n ** 0.5) + 1))


def is_square(n):
    return int(n ** 0.5 + 0.5) ** 2 == n


def blocks(w, letters):
    """(count of letters[0], count of letters[1], …) when w is those blocks in order, else None."""
    m = re.fullmatch("".join(f"({c}*)" for c in letters), w)
    return tuple(len(g) for g in m.groups()) if m else None


def on_blocks(letters, test):
    """The language of blocks in order whose lengths satisfy `test`."""
    def member(w):
        b = blocks(w, letters)
        return b is not None and bool(test(*b))
    return member


# ── the pumping lemma ─────────────────────────────────────────────────────────

def cuts(w, p):
    """Every legal cut (x, y, z): |xy| <= p and y not empty."""
    for i in range(min(p, len(w))):
        for j in range(i + 1, min(p, len(w)) + 1):
            yield w[:i], w[i:j], w[j:]


def survives(member, x, y, z, up_to=6):
    """The first i with x y^i z outside the language, or None when i = 0..up_to all stay."""
    for i in range(up_to + 1):
        if not member(x + y * i + z):
            return i
    return None


def pumpable(member, w, p, up_to=6):
    """A cut that survives, or None when every legal cut breaks."""
    for x, y, z in cuts(w, p):
        if survives(member, x, y, z, up_to) is None:
            return x, y, z
    return None


def works_as_length(strings, member, p, up_to=6):
    """(True, None), or (False, the shortest string of length >= p that cannot be pumped)."""
    for w in sorted((s for s in strings if len(s) >= p), key=len):
        if pumpable(member, w, p, up_to) is None:
            return False, w
    return True, None


def smallest_length(strings, member, limit, up_to=6):
    """The smallest p that works for every listed string (list them far enough)."""
    for p in range(1, limit + 1):
        if works_as_length(strings, member, p, up_to)[0]:
            return p
    raise AssertionError("no length up to the limit works")
