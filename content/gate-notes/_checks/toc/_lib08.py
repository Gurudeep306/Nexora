"""
Tools of chapter 8 (context-free or not). A claim is never typed, it is shown on every short string:

  Cfg(rules)          a grammar; .words(n) are all its strings up to length n
  made(f, k, n)       the strings f(i, j, ...) with k exponents, up to length n (a language written in set notation)
  context_free(...)   a grammar gives exactly the language
  beaten(rule, s, p)  the pumping game is won on s: every cut has a repeat that leaves the language
  not_regular(...)    prefixes that all need different states, as many as we like
"""
from itertools import product


def made(f, k, n, ok=lambda *e: True):
    """All strings f(e1, ..., ek) of length <= n whose exponents satisfy ok."""
    out = set()
    for e in product(range(n + 1), repeat=k):
        if ok(*e):
            w = f(*e)
            if len(w) <= n:
                out.add(w)
    return out


class Cfg:
    """rules = {"S": "aSb | "}: one capital letter per variable, an empty option is the empty string."""

    def __init__(self, rules, start="S"):
        self.rules = {v: [o.strip() for o in r.split("|")] for v, r in rules.items()}
        self.start = start

    def words(self, n):
        """Every string of length <= n the grammar derives, as the least fixed point."""
        got = {v: set() for v in self.rules}
        grew = True
        while grew:
            grew = False
            for v, options in self.rules.items():
                for option in options:
                    parts = {""}
                    for c in option:
                        parts = {x + y for x in parts for y in (got[c] if c in got else (c,)) if len(x) + len(y) <= n}
                    if not parts <= got[v]:
                        got[v] |= parts
                        grew = True
        return got[self.start]


def context_free(language, rules, n):
    """Assert that the grammar gives exactly the strings of `language` up to length n."""
    mine, theirs = Cfg(rules).words(n), {w for w in language if len(w) <= n}
    assert mine == theirs, (sorted(mine ^ theirs, key=len)[:5], rules)


def cuts(s, p):
    """Every (u, v, x, y, z) with |vxy| <= p and |vy| >= 1."""
    for a in range(len(s)):
        for size in range(1, min(p, len(s) - a) + 1):
            for v in range(size + 1):
                for y in range(size - v + 1):
                    if v + y:
                        yield s[:a], s[a:a + v], s[a + v:a + size - y], s[a + size - y:a + size], s[a + size:]


def survivor(rule, s, p, repeats=(0, 2, 3, 4)):
    """A cut that stays in the language for these repeats, or None. The language is given by a test."""
    assert rule(s) and len(s) >= p, s
    for u, v, x, y, z in cuts(s, p):
        if all(rule(u + v * i + x + y * i + z) for i in repeats):
            return u, v, x, y, z
    return None


def beaten(rule, witness, repeats=(0, 2, 3, 4), upto=6):
    """The pumping game is won with witness(p) for p = 1 .. upto."""
    for p in range(1, upto + 1):
        cut = survivor(rule, witness(p), p, repeats)
        assert cut is None, (p, witness(p), cut)
    return True


def not_regular(rule, prefix, ending, size=12):
    """prefix(0..size-1) all need different states: ending(i) completes prefix(i) and no other one."""
    for i in range(size):
        for j in range(size):
            if i != j:
                x, y = rule(prefix(i) + ending(i)), rule(prefix(j) + ending(i))
                a, b = rule(prefix(i) + ending(j)), rule(prefix(j) + ending(j))
                assert x != y or a != b, (i, j)
    return True


def blocks(syms, ok):
    """The test for strings s1^i s2^j ... (all symbols different) whose exponents satisfy ok."""

    def rule(w):
        e = [w.count(c) for c in syms]
        return w == "".join(c * n for c, n in zip(syms, e)) and bool(ok(*e))

    return rule


def picks(says):
    """The letters of the true options."""
    return [k for k, v in says.items() if v]
