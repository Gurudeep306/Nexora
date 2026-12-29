"""Chapter 3: what the figures and the open examples say, with the definitions of _lib_integrity.py."""
import itertools

from _figs03 import FIGS, cut
from _lib_integrity import dangling, delete, may_insert, may_update, row_keys, superkey

FIGS.check()


def store(name):
    return {"tables": FIGS[name]["tables"], "refs": FIGS[name]["refs"]}


def allowed(name):
    """For each change of a figure: may it be done? Foreign keys without an action restrict."""
    s, out = store(name), {}
    assert not dangling(s), name
    for o in FIGS[name]["ops"]:
        if o["kind"] == "insert":
            out[o["name"]] = may_insert(s, o["table"], o["row"])
        elif o["kind"] == "delete":
            out[o["name"]] = delete(s, o["table"], o["key"]) is not None
        else:
            out[o["name"]] = may_update(s, o["table"], o["key"], o["col"], o["value"])
    return out


def lines(name, i=0):
    """The rows of a try, as a store with one table that points at itself."""
    d = FIGS[name]
    rows = [[None if v == "NULL" else v for v in line.split()] for line in d["tries"][i]["lines"]]
    return {"tables": [{"name": "R", "cols": d["cols"], "key": d["cols"][0], "rows": rows}], "refs": [{"from": "R", "col": d["cols"][1], "to": "R", "onDelete": "cascade"}]}, str(d["tries"][i]["del"])


def wave(rows, start):
    """The additional rows of a cascade in one table: rows of (key, foreign key)."""
    s = {"tables": [{"name": "R", "cols": ["K", "F"], "key": "K", "rows": [list(r) for r in rows]}], "refs": [{"from": "R", "col": "F", "to": "R", "onDelete": "cascade"}]}
    assert not dangling(s)
    return sorted(k for _, k in delete(s, "R", start)[0])


# relations
seats = list(itertools.product(range(1, 6), ("left", "right")))
assert len(seats) == 10 and 2 ** len(seats) == 1024

# Three answers: None is unknown.
no = lambda a: None if a is None else not a  # noqa: E731
both = lambda a, b: False if a is False or b is False else None if a is None or b is None else True  # noqa: E731
some = lambda a, b: no(both(no(a), no(b)))  # noqa: E731
same = lambda a, b: None if a is None or b is None else a == b  # noqa: E731
waiting = same(None, "C1-12")
assert waiting is None and no(waiting) is None and some(waiting, no(waiting)) is None and same(None, None) is None
# A CHECK refuses a row only for false.
above = lambda a, b: None if a is None or b is None else a > b  # noqa: E731
accepted = [r for r in [(5, 3), (3, 5), (None, 3), (None, None)] if above(*r) is not False]
assert len(accepted) == 3 and [r for r in accepted if above(*r)] == [(5, 3)]

# keys
assert row_keys("ABC", [(1, "x", 5), (2, "x", 6), (3, "y", 5)]) == ["A", "BC"]
people = cut("passenger", "pid name city", [1, 2, 3])
later = people + [m["cells"] for m in FIGS["promise"]["more"]]
assert superkey(["pid", "name", "city"], people, ["name"]) and superkey(["pid", "name", "city"], later[:4], ["name"]) and not superkey(["pid", "name", "city"], later, ["name"])

# foreign-keys: which operation can break it, tried on every small state
seen = {"new thread": set(), "lost post": set()}
for ks in itertools.product((False, True), repeat=2):
    posts = [[k] for k, y in zip((1, 2), ks) if y]
    for threads in itertools.product([None, *[p[0] for p in posts]], repeat=2):
        s = {"tables": [{"name": "S", "cols": ["d", "e"], "key": "e", "rows": [[t, i] for i, t in enumerate(threads)]}, {"name": "R", "cols": ["a"], "key": "a", "rows": posts}], "refs": [{"from": "S", "col": "d", "to": "R"}]}
        assert may_insert(s, "R", [9]) and all(delete(s, "S", i) is not None for i in (0, 1)) and may_insert(s, "S", [None, 9])
        seen["new thread"].add(may_insert(s, "S", [1, 9]))
        seen["lost post"] |= {delete(s, "R", p[0]) is not None for p in posts}
        for p in posts:
            free = p[0] not in threads
            assert may_update(s, "R", p[0], "a", 7) == free == (delete(s, "R", p[0]) is not None)
assert seen == {"new thread": {True, False}, "lost post": {True, False}}
assert list(allowed("four").values()) == [True, False, True, True, False, True]
assert list(allowed("self").values()) == [True, True, False, False]
sizes = {len(set(b)) for b in itertools.product(range(5), repeat=8)}
assert sizes == {1, 2, 3, 4, 5} and max(len(set(b)) for b in itertools.product(range(5), repeat=3)) == 3
flight = {"from_city": "city", "to_city": "city", "plane_id": "plane", "next_fno": "flight"}
assert len(flight) == 4 and len(set(flight.values())) == 3

# referential-actions
assert wave([(1, None), (2, 1), (3, 1), (4, 2), (5, 4), (6, 3)], 2) == [4, 5]
assert [sorted(k for _, k in delete(*lines("wave", i)[:1], "R", lines("wave", i)[1])[0]) for i in range(3)] == [["3", "4"], ["2", "3"], []]
mixed = delete(store("mixed"), "project", "P1")
assert mixed[0] == [("employee", 11), ("employee", 12)] and mixed[1]["tables"][0]["rows"] == [["P2", None], ["P3", None]]
assert delete(store("mixed"), "employee", 10)[0] == []
for action, gone in (("cascade", 5), ("set null", 0), ("restrict", None)):
    s = store("three")
    got = delete({**s, "refs": [{**r, "onDelete": action} for r in s["refs"]]}, "passenger", 2)
    assert (got and len(got[0])) == gone or (got is not None and len(got[0]) == gone)
print("chapter 3: figures and open examples agree with the definitions")
