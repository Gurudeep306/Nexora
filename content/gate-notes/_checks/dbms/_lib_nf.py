"""Normal forms and decompositions from their definitions, apart from client/src/motion/database/rules/{nf,armstrong,rows}.ts.
tests/database-design.test.js compares the two (`python3 _lib_nf.py --json` reads cases and answers them).

Everything stands on `plus` of _lib_fd.py, which looks at every legal pair of rows. Lossless is decided on rows: the parts of a table are
joined again. The chase gives one table; it is lossy when that table itself comes back with a row too many.
"""
import itertools
import json
import sys

from _lib_fd import as_fds, attrs, keys, plus, word


def subsets(s, least=0):
    s = sorted(s)
    return [frozenset(c) for n in range(least, len(s) + 1) for c in itertools.combinations(s, n)]


def closures(schema, fs):
    """X⁺ for every X, once."""
    return {x: frozenset(plus(x, schema, fs)) for x in subsets(attrs(schema), 1)}


def prime(schema, fs):
    return set().union(*keys(schema, fs))


def level(schema, fs):
    """1, 2, 3 or 4 (BCNF), from the definitions, over every dependency that holds."""
    all_, table = frozenset(attrs(schema)), closures(schema, fs)
    ks = [frozenset(k) for k in keys(schema, fs)]
    p = set().union(*ks)
    if any(table[part] - part - p for k in ks for part in subsets(k, 1) if part != k):
        return 1
    bad = [(x, a) for x, y in table.items() for a in y - x if y != all_]
    if any(a not in p for x, a in bad):
        return 2
    return 3 if bad else 4


def projected(part, schema, fs):
    """Every X → Y with all of it inside the part."""
    part = frozenset(attrs(part))
    return [(x, frozenset(plus(x, schema, fs)) & part) for x in subsets(part, 1)]


def level_of_part(part, schema, fs):
    return level(part, projected(part, schema, fs))


def lost(parts, schema, fs):
    """The given dependencies that the parts together no longer say."""
    left = [f for p in parts for f in projected(p, schema, fs)]
    left = [(x, y) for x, y in left if y - x]
    return [(x, y) for x, y in as_fds(fs) if not y <= frozenset(plus(x, schema, left))]


def join(tables):
    """Tables as (columns, set of rows); rows are tuples in the order of the columns."""
    cols, rows = tables[0]
    for c2, r2 in tables[1:]:
        common = [c for c in cols if c in c2]
        more = [c for c in c2 if c not in cols]
        rows = {a + tuple(b[c2.index(c)] for c in more) for a in rows for b in r2 if all(a[cols.index(c)] == b[c2.index(c)] for c in common)}
        cols = cols + more
    return cols, rows


def back(cols, rows, parts):
    """Cut a table into the parts and join them again, columns in the old order."""
    c, r = join([([x for x in cols if x in set(attrs(p))], {tuple(row[cols.index(x)] for x in cols if x in set(attrs(p))) for row in rows}) for p in parts])
    return {tuple(row[c.index(x)] for x in cols) for row in r}


def legal(cols, rows, fs):
    """Does the table keep every dependency?"""
    rows = list(rows)
    at = {c: i for i, c in enumerate(cols)}
    return all(any(a[at[x]] != b[at[x]] for x in left) or all(a[at[y]] == b[at[y]] for y in right) for left, right in as_fds(fs) for a, b in itertools.combinations(rows, 2))


def chased(schema, parts, fs):
    """The smallest table that has, for some row of all 0, its piece in every part, and keeps the dependencies: numbers are merged until it is legal."""
    cols = sorted(attrs(schema))
    rows = [[0 if c in set(attrs(p)) else i + 1 for c in cols] for i, p in enumerate(parts)]
    while True:
        change = None
        for left, right in as_fds(fs):
            for a, b in itertools.combinations(rows, 2):
                if all(a[cols.index(x)] == b[cols.index(x)] for x in left):
                    change = change or next(((cols.index(y), a[cols.index(y)], b[cols.index(y)]) for y in right if a[cols.index(y)] != b[cols.index(y)]), None)
        if not change:
            return cols, {tuple(r) for r in rows}
        c, u, v = change
        for r in rows:
            if r[c] in (u, v):
                r[c] = min(u, v)


def lossless(parts, schema, fs):
    cols, rows = chased(schema, parts, fs)
    assert legal(cols, rows, fs)
    again = back(cols, rows, parts)
    assert rows <= again
    # The row of all 0 always comes back. If it was not there, this legal table is the proof that the split loses something.
    assert tuple([0] * len(cols)) in again
    return tuple([0] * len(cols)) in rows


def mvd(cols, rows, x, y):
    """X →→ Y on rows: whenever two rows agree in X, the row with Y of the one and the rest of the other is there."""
    x, y = set(attrs(x)), set(attrs(y))
    return all(tuple(a[i] if c in x | y else b[i] for i, c in enumerate(cols)) in rows for a in rows for b in rows if all(a[i] == b[i] for i, c in enumerate(cols) if c in x))


def says(cols, rows, x, y):
    """X → Y on rows."""
    return legal(cols, rows, [(frozenset(attrs(x)), frozenset(attrs(y)))])


def tables(cols, values=(0, 1), most=None):
    """Every table over a few values."""
    every = list(itertools.product(values, repeat=len(cols)))
    for n in range((most or len(every)) + 1):
        for rows in itertools.combinations(every, n):
            yield set(rows)


if __name__ == "__main__" and "--json" in sys.argv:
    out = []
    for c in json.load(sys.stdin):
        s, f, parts = c["schema"], c["fds"], c["parts"]
        out.append({"level": level(s, f), "prime": word(prime(s, f)), "lossless": lossless(parts, s, f), "lost": len(lost(parts, s, f)), "parts": [level_of_part(p, s, f) for p in parts],
                    "made": [{"lossless": lossless(m, s, f), "lost": len(lost(m, s, f)), "levels": [level_of_part(p, s, f) for p in m]} for m in c["made"]]})
    print(json.dumps(out))
