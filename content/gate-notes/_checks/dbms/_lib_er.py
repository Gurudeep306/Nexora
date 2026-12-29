"""ER diagrams worked out from the definition: every small legal state of a relationship is tried, and what holds in all of them decides
where the relationship may be stored. Written apart from client/src/motion/database/rules/er.ts; tests/database-foundations.test.js
compares the two on random diagrams.

A model is the JSON of the figures: {"entities": [{"name", "key", "attrs", "parts", "multi", "derived"}], "rels": [{"name", "ends": [{"e", "max", "total"}], "attrs", "weak"}]}.
"""
import functools
import itertools
import json
import sys


def legal(left_max, right_max, left_total, right_total, a, b):
    """The letter at an end says how many of THIS side one partner may have. pairs: a set of (x, y)."""
    @functools.lru_cache(None)
    def ok(pairs):
        for x in a:
            n = sum(p[0] == x for p in pairs)
            if (right_max == "1" and n > 1) or (left_total and n == 0):
                return False
        for y in b:
            n = sum(p[1] == y for p in pairs)
            if (left_max == "1" and n > 1) or (right_total and n == 0):
                return False
        return True
    return ok


@functools.lru_cache(None)
def states(left_max, right_max, left_total, right_total):
    """Every legal state with one or two entities on each side."""
    out = []
    for n, m in itertools.product((1, 2), repeat=2):
        a, b = [f"a{i}" for i in range(n)], [f"b{i}" for i in range(m)]
        ok = legal(left_max, right_max, left_total, right_total, a, b)
        every = list(itertools.product(a, b))
        out += [(a, b, pairs) for k in range(len(every) + 1) for pairs in itertools.combinations(every, k) if ok(pairs)]
    return out


def facts(l, r):
    """What holds in every legal state: at most one partner, exactly one partner, for each side."""
    seen = states(l["max"], r["max"], bool(l.get("total")), bool(r.get("total")))
    count = lambda pairs, side, x: sum(p[side] == x for p in pairs)  # noqa: E731
    left = [count(p, 0, x) for a, _, p in seen for x in a]
    right = [count(p, 1, y) for _, b, p in seen for y in b]
    return {"left_one": max(left) <= 1, "right_one": max(right) <= 1, "left_is_one": set(left) == {1}, "right_is_one": set(right) == {1}}


def owner(model, name):
    for r in model["rels"]:
        if r.get("weak") == name:
            return next(e["e"] for e in r["ends"] if e["e"] != name)


def entity(model, name):
    return next(e for e in model["entities"] if e["name"] == name)


def key(model, name):
    o = owner(model, name)
    return (key(model, o) if o else []) + entity(model, name)["key"]


def tables(model, nulls=False):
    """Fewest tables: one list of (kind, number of columns) for each table."""
    group = {e["name"]: {e["name"]} for e in model["entities"]}
    size, known = {}, {}
    for e in model["entities"]:
        simple = [p for a in e.get("attrs") or [] for p in (e.get("parts") or {}).get(a, [a])]
        size[e["name"]] = len(key(model, e["name"])) + len(simple)
        known[e["name"]] = set(key(model, e["name"])) | set(simple)
    extra = []

    def give(to, other, r):
        """The key of the other side becomes columns of `to`. With "share", a column of the same name is there already and means the same."""
        k = key(model, other)
        size[to] += len([c for c in k if not (r.get("share") and c in known[to])]) + len(r.get("attrs") or [])
        known[to] |= set(k)

    for r in model["rels"]:
        own = len(r.get("attrs") or [])
        if r.get("weak"):
            size[r["weak"]] += own
            continue
        ends = r["ends"]
        if len(ends) > 2:
            extra.append(("relationship", sum(len(key(model, e["e"])) for e in ends) + own))
            continue
        a, b = ends
        f = facts(a, b)
        apart = group[a["e"]] is not group[b["e"]]
        if apart and f["left_one"] and f["right_one"] and ((f["left_is_one"] and f["right_is_one"]) or (nulls and (f["left_is_one"] or f["right_is_one"]))):
            both = group[a["e"]] | group[b["e"]]
            for x in both:
                group[x] = both
            size[a["e"]] += own
        elif f["left_one"] and (f["left_is_one"] or not f["right_is_one"]):
            give(a["e"], b["e"], r)
        elif f["right_one"]:
            give(b["e"], a["e"], r)
        elif f["left_one"]:
            give(a["e"], b["e"], r)
        else:
            extra.append(("relationship", len(key(model, a["e"])) + len(key(model, b["e"])) + own))
    for e in model["entities"]:
        extra += [("values", len(key(model, e["name"])) + 1)] * len(e.get("multi") or [])
    groups = {frozenset(g) for g in group.values()}
    return [("entity", sum(size[x] for x in g)) for g in groups] + extra


def fewest(model, nulls=False):
    return len(tables(model, nulls))


def rejoin(triples):
    """Which triples have all three of their pairs, by trying every combination of values."""
    s = set(map(tuple, triples))
    dom = [sorted({t[i] for t in s}) for i in range(3)]
    has = lambda i, j, x, y: any(t[i] == x and t[j] == y for t in s)  # noqa: E731
    return sorted(t for t in itertools.product(*dom) if has(0, 1, t[0], t[1]) and has(1, 2, t[1], t[2]) and has(0, 2, t[0], t[2]))


def ent(name, k, attrs="", **more):
    """Short form: ent("Student", "roll", "name age", multi=["phone"])."""
    return {"name": name, "key": k.split(), **({"attrs": attrs.split()} if attrs else {}), **more}


def rel(name, a, b, ratio, total="", **more):
    """rel("works_in", "Teacher", "Department", "N:1", total="a"): the letters stand at a and at b; total names the sides that must take part."""
    x, y = ("N" if c in "MN" else "1" for c in ratio.split(":"))
    return {"name": name, "ends": [{"e": a, "max": x, **({"total": True} if "a" in total else {})}, {"e": b, "max": y, **({"total": True} if "b" in total else {})}], **more}


def model(*parts):
    return {"entities": [p for p in parts if "ends" not in p], "rels": [p for p in parts if "ends" in p]}


if __name__ == "__main__" and "--json" in sys.argv:
    print(json.dumps([{"tables": sorted(n for _, n in tables(c["model"], c["nulls"])), "back": [list(t) for t in rejoin(c["facts"])]} for c in json.load(sys.stdin)]))
