"""Functional dependencies from their definition. Nothing here uses the closure algorithm: a dependency is followed over every table of
two rows, which is enough to refute one that does not follow (chapter 7 proves why). The figures use client/src/motion/database/rules/fd.ts;
the two are compared in tests/database-figures.test.js (`python3 _lib_fd.py --json` reads cases and answers them).
"""
import itertools
import json
import re
import sys


def attrs(s):
    return s if isinstance(s, (tuple, list, set, frozenset)) else re.findall(r"[A-Z]", s) if not re.search(r"[a-z]", s) else re.split(r"[\s,]+", s.strip())


def fds(text):
    """'A -> B; CD -> E' as pairs of frozensets."""
    return [tuple(frozenset(attrs(side)) for side in part.split("->")) for part in text.split(";") if part.strip()]


def as_fds(fs):
    return fds(fs) if isinstance(fs, str) else fs


def agreements(schema, fs):
    """Two rows agree in some set of attributes. Every such set that breaks no dependency, that is, every legal pair of rows."""
    names = sorted(attrs(schema))
    for n in range(len(names) + 1):
        for same in itertools.combinations(names, n):
            s = set(same)
            if all(not left <= s or right <= s for left, right in as_fds(fs)):
                yield s


def plus(x, schema, fs):
    """X⁺: what every legal pair of rows that agrees in X must agree in."""
    x = set(attrs(x))
    out = set(attrs(schema))
    for s in agreements(schema, fs):
        if x <= s:
            out &= s
    return out


def follows(left, right, schema, fs):
    return set(attrs(right)) <= plus(left, schema, fs)


def superkeys(schema, fs):
    names = sorted(attrs(schema))
    legal = list(agreements(schema, fs))
    full = set(names)
    return [set(c) for n in range(len(names) + 1) for c in itertools.combinations(names, n) if all(s == full for s in legal if set(c) <= s)]


def keys(schema, fs):
    """The superkeys without a smaller superkey inside."""
    sup = superkeys(schema, fs)
    return [k for k in sup if not any(o < k for o in sup)]


def word(s):
    return "".join(sorted(s))


if __name__ == "__main__" and "--json" in sys.argv:
    out = []
    for c in json.load(sys.stdin):
        out.append({"plus": word(plus(c["from"], c["schema"], c["fds"])), "keys": sorted(map(word, keys(c["schema"], c["fds"]))), "superkeys": len(superkeys(c["schema"], c["fds"]))})
    print(json.dumps(out))
