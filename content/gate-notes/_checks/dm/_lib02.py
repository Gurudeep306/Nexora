"""Chapter 2: what the checks of this chapter share.

A formula that uses only one-place letters cannot count: two elements of the same kind (same letters true)
change nothing. So its worlds are the non-empty sets of kinds, and trying them all decides validity for every
domain, also an infinite one. `decide` does that. For R(x, y) a verdict "valid" needs a reason beside it.
"""
import itertools
import re

from predlib import F, counter_model, ev, interpretations, parse, predicates


def _equality(e):
    return e[0] == "eq" or any(_equality(p) for p in e[1:] if isinstance(p, tuple) and p and isinstance(p[0], str) and p[0] in KINDS)


KINDS = {"eq", "not", "and", "or", "imp", "iff", "xor", "forall", "exists", "exists1", "pred", "const"}


def tidy(s):
    """An option of a past question in the syntax of predlib."""
    s = re.sub(r"\\(mathrm|text|mathit)\{(\w+)\}", r"\2", s)
    s = s.replace("\\{", "(").replace("\\}", ")").replace("\\sim", "¬").replace("\\ ", " ").replace("\\land", "∧").replace("\\neq", "≠").replace("\\ne ", "≠ ")
    s = re.sub(r"(\\(?:forall|exists) *[a-z])(?=[A-Z])", r"\1 ", s)
    return re.sub(r"\\,|\$", " ", s)


def decide(f):
    """True when f is valid. f has only one-place letters and W without a place, and no = sign."""
    e = F(f)
    letters = predicates(e)
    assert set(letters.values()) <= {0, 1} and not _equality(e), f"cannot be decided this way: {f}"
    ones = sorted(p for p, n in letters.items() if n == 1)
    assert len(ones) <= 3, f"too many kinds, use small(): {f}"
    flat = sorted(p for p, n in letters.items() if n == 0)
    kinds = list(itertools.product((0, 1), repeat=len(ones)))
    for size in range(1, len(kinds) + 1):
        for dom in itertools.combinations(range(len(kinds)), size):
            base = {p: {(d,) for d in dom if kinds[d][i]} for i, p in enumerate(ones)}
            for values in itertools.product((0, 1), repeat=len(flat)):
                world = {**base, **{p: {()} if v else set() for p, v in zip(flat, values)}}
                if not ev(e, list(dom), world):
                    return False
    return True


def same(f, g):
    return decide(("iff", F(f), F(g)))


def world(*kinds, **more):
    """world("P", "Q") is the domain {0, 1} where 0 has P only and 1 has Q only; "" has nothing."""
    names = {c for k in kinds for c in k} | set("PQpqABCSKMV")
    return list(range(len(kinds))), {**{n: {(i,) for i, k in enumerate(kinds) if n in k} for n in names}, **more}


def true_in(f, w):
    return ev(F(f), *w)


def count(f, n, dom=None):
    """In how many worlds with n elements is f true?"""
    e = F(f)
    d = list(range(n))
    return sum(ev(e, d, i) for i in interpretations(predicates(e), d))


def small(f, top=2):
    """True in every world with at most `top` elements."""
    return counter_model(f, top) is None


def grid(*rows):
    """grid("10", "01") is R on {0, 1} with marks on the diagonal."""
    return list(range(len(rows))), {"R": {(i, j) for i, r in enumerate(rows) for j, c in enumerate(r) if c == "1"}}


def prime(n):
    return n > 1 and all(n % d for d in range(2, int(n ** 0.5) + 1))


__all__ = ["count", "decide", "grid", "parse", "prime", "same", "small", "tidy", "true_in", "world"]
