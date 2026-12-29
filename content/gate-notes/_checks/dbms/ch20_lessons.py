"""Chapter 20: what the lessons and figures say, against real PostgreSQL (postgres.json), the bookings, and _lib_beyond.py."""
import json
import math
from pathlib import Path

from _figs20 import ASKS, FIGS, LSM, NEAR, SHARED, WRITES
from _lib_beyond import Lsm, near, nearest, walk
from railway import rows

FIGS.check()
STORES = json.loads((Path(__file__).parent / "postgres.json").read_text(encoding="utf-8"))["stores"]

# ── key-value ───────────────────────────────────────────────────────────────
u = FIGS["updates"]
home, end = {k // u["per"] for k in u["keys"]}, {i // u["per"] for i in range(len(u["keys"]))}
assert (len(home), len(end)) == (8, 2) and u["per"] - 1 == 3
t = Lsm(LSM["size"], LSM["files"])
for k, v in WRITES:
    t.put(k, v)
assert all(t.right(k) for k in range(12))
t = Lsm(3, 99)
for k in (4, 1, 6, 2, 4, 8, 9, 5):
    t.put(k, "v")
assert [sorted(x) for x in t.level0] == [[2, 4, 8], [1, 4, 6]] and sorted(t.memory) == [5, 9] and [t.get(k)[0] for k in (4, 6, 7)] == [1, 2, 2]


def hold(tries, limit):
    """Who gets the seat: (passenger, minute) one after another; a key is gone when its time is over."""
    until, got = -1, []
    for _, at in tries:
        got.append(at >= until)
        if got[-1]:
            until = at + limit
    return got


# The table, asked in PostgreSQL, gives the same answers as a key with a time limit.
assert hold([(h["pid"], h["min"]) for h in STORES["hold"]], 10) == [h["rows"] == 1 for h in STORES["hold"]] == [True, False, True]

# ── document ────────────────────────────────────────────────────────────────
docs = {d["pnr"]: d["doc"] for d in STORES["docs"]}
P, B, T, PAY = ({r[k]: r for r in rows(n)} for n, k in (("passenger", "pid"), ("booking", "pnr"), ("train", "train_no"), ("payment", "pay_id")))
for pnr, d in docs.items():
    b = B[pnr]
    assert d["passenger"] == dict(name=P[b["pid"]]["name"], phone=P[b["pid"]]["phone"]) and d["train"] == T[b["train_no"]]["name"]
    assert (d["day"], d["seat"]) == (b["day"], b["seat_no"]) and d["paid"] == [p["amount"] for p in PAY.values() if p["pnr"] == pnr]
assert [x.get("rows") for x in STORES["phone"]] == [3, 1, 1, 0, None] and "fone" in STORES["phone"][4]["error"]
mine = [p for p, d in docs.items() if d["passenger"]["name"] == "Asha Verma"]
assert mine == [4101, 4102, 4103]


def day(shown, changes, copies):
    """Reads and writes of a day with the value inside, and apart: done one by one."""
    inside = apart = 0
    for _ in range(shown):
        inside, apart = inside + 1, apart + 2
    for _ in range(changes):
        inside, apart = inside + copies, apart + 1
    return inside, apart


assert day(1000, 5, 40) == (1200, 2005) and max(c for c in range(100) if day(1000, c, 40)[0] < day(1000, c, 40)[1]) == 25


# ── graph-and-vector ────────────────────────────────────────────────────────
def reach(start, lines):
    """The new points of each round; lines are (from, to)."""
    seen, ring, out = {start}, [start], []
    while ring:
        ring = sorted({b for a, b in lines if a in ring} - seen)
        seen |= set(ring)
        out.append(ring)
    return out


LINES = [(t["from_code"], t["to_code"]) for t in rows("train")]
for start, ways in STORES["routes"].items():
    first = {}
    for w in ways:
        first.setdefault(w["code"], w["trains"])
        assert len(set(w["path"])) == len(w["path"]) and all(x in LINES for x in zip(w["path"], w["path"][1:]))
    assert first == {start: 0, **{c: k + 1 for k, r in enumerate(reach(start, LINES)) for c in r}}
assert sorted(c for r in reach("JP", LINES) for c in r) == ["ADI", "MMCT", "NDLS"]

RUN = {"r1": (29101, "2027-01-15"), "r2": (29205, "2027-01-16"), "r3": (29101, "2027-01-16")}
name = {p: r["name"].split()[0] for p, r in P.items()}
real = {(name[b["pid"]], k) for b in B.values() for k, v in RUN.items() if (b["train_no"], b["day"]) == v and b["pid"] != 6}   # pid 6 has the same name as pid 2
drawn = {tuple(e) for e in SHARED["edges"]}
assert drawn == real, drawn ^ real

XY = [p["at"] for p in NEAR["points"]]
LINKS = near(XY, NEAR["links"])
ends = [(walk(XY, LINKS, NEAR["entry"], a["at"])[0][-1], nearest(XY, a["at"])) for a in ASKS]
assert [a == b for a, b in ends] == [True, True, False]
assert walk(XY, LINKS, NEAR["entry"], ASKS[2]["at"])[1] == 4 and [NEAR["points"][i]["name"] for i in ends[2]] == ["Somebody in my seat", "Two hours late"]
assert math.isclose(1_000_000 * 768 * 4 / 1e9, 3.072)
