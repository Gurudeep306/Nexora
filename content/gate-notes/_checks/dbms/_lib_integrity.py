"""Keys and foreign keys from their definitions. Written apart from client/src/motion/database/rules/integrity.ts;
tests/database-foundations.test.js compares the two on random tables.

A store is {"tables": [{"name", "cols", "key", "rows"}], "refs": [{"from", "col", "to", "onDelete"}]}.
"""
import itertools
import json
import sys


def superkey(cols, rows, pick):
    """No two different rows agree in all of these columns."""
    at = [cols.index(c) for c in pick]
    return len({tuple(r[i] for i in at) for r in rows}) == len(rows)


def row_keys(cols, rows):
    good = [set(c) for n in range(1, len(cols) + 1) for c in itertools.combinations(cols, n) if superkey(cols, rows, c)]
    return sorted("".join(sorted(k)) for k in good if not any(g < k for g in good))


def _tab(store, name):
    return next(t for t in store["tables"] if t["name"] == name)


def _get(t, row, col):
    return row[t["cols"].index(col)]


def dangling(store):
    """Foreign key values that meet no row."""
    out = []
    for f in store["refs"]:
        a, b = _tab(store, f["from"]), _tab(store, f["to"])
        there = [_get(b, r, b["key"]) for r in b["rows"]]
        out += [(a["name"], _get(a, r, a["key"]), f["col"]) for r in a["rows"] if _get(a, r, f["col"]) is not None and _get(a, r, f["col"]) not in there]
    return out


def delete(store, table, key):
    """None when refused, else (the rows deleted besides the first, the store afterwards).

    The deleted rows are the smallest set that holds the first row and every row with a cascading foreign key into the set."""
    name = lambda t, r: (t["name"], _get(t, r, t["key"]))  # noqa: E731
    if key not in [_get(_tab(store, table), r, _tab(store, table)["key"]) for r in _tab(store, table)["rows"]]:
        return None
    gone = {(table, key)}
    points = [(name(a, r), (f["to"], _get(a, r, f["col"])), f) for f in store["refs"] for a in [_tab(store, f["from"])] for r in a["rows"]]
    while True:
        more = {who for who, whom, f in points if whom in gone and f.get("onDelete", "restrict") == "cascade"} - gone
        if not more:
            break
        gone |= more
    left = [(who, f) for who, whom, f in points if whom in gone and who not in gone and f.get("onDelete", "restrict") != "cascade"]
    if any(f.get("onDelete", "restrict") == "restrict" or f["col"] == _tab(store, f["from"])["key"] for _, f in left):
        return None
    after = json.loads(json.dumps(store))
    for t in after["tables"]:
        t["rows"] = [r for r in t["rows"] if name(t, r) not in gone]
        for r in t["rows"]:
            for who, f in left:
                if who == name(t, r):
                    r[t["cols"].index(f["col"])] = None
    assert not dangling(after) or dangling(store)
    return sorted(gone - {(table, key)}, key=str), after


def may_insert(store, table, row):
    t = _tab(store, table)
    k = _get(t, row, t["key"])
    if k is None or k in [_get(t, r, t["key"]) for r in t["rows"]]:
        return False
    after = json.loads(json.dumps(store))
    _tab(after, table)["rows"].append(list(row))
    return len(dangling(after)) == len(dangling(store))


def may_update(store, table, key, col, value):
    """The change alone, with every foreign key on restrict."""
    after = json.loads(json.dumps(store))
    t = _tab(after, table)
    for r in t["rows"]:
        if _get(t, r, t["key"]) == key:
            r[t["cols"].index(col)] = value
    ks = [_get(t, r, t["key"]) for r in t["rows"]]
    return None not in ks and len(set(ks)) == len(ks) and not dangling(after)


if __name__ == "__main__" and "--json" in sys.argv:
    out = []
    for c in json.load(sys.stdin):
        got = delete(c["store"], c["table"], c["key"])
        out.append({"keys": row_keys(c["cols"], c["rows"]), "delete": None if got is None else {"gone": sorted(f"{t}|{k}" for t, k in got[0]), "after": [sorted(t["rows"], key=str) for t in got[1]["tables"]]}, "insert": may_insert(c["store"], *c["insert"])})
    print(json.dumps(out))
