"""Chapter 17: what the lessons and figures say, counted by running loops, sorts and joins (_lib_cost.py) and from what PostgreSQL answered (postgres.json)."""
import json
import os

from _figs17 import FIGS
from _lib_cost import block_loop, external_sort, hash_join, merge_join
from dbmslib import ROOT
from railway import rows

FIGS.check()
one = lambda b: [[0]] * b  # noqa: E731  a file of b blocks with one record in each
passes = lambda b, m: external_sort(one(b), m)[0]  # noqa: E731  the runs after each pass
with open(os.path.join(os.path.dirname(__file__), "postgres.json"), encoding="utf-8") as f:
    BIG = json.load(f)["big"]


def text(name):
    with open(os.path.join(ROOT, "content/gate-notes/dbms/17-slow-queries", name), encoding="utf-8") as g:
        return g.read()


def nodes(p):
    return [p, *(n for k in p.get("kids", []) for n in nodes(k))]


def own(p):
    return p["pages"] - sum(k["pages"] for k in p.get("kids", []))


def bookings():
    """The 24,000 bookings of scripts/gate-notes/postgres.mjs, made again: (pid, train, day, waits)."""
    return [(1 + i * 7919 % 6000, i // 30 % 20, i % 30, i % 30 == 14 and i % 7 < 5) for i in range(1, 24001)]


# ── reading-explain ─────────────────────────────────────────────────────────
ALL = bookings()
assert (BIG["passenger"], BIG["booking"]) == (dict(pages=50, rows=6000), dict(pages=153, rows=24000))
first = BIG["first"]
# The printed plan stands in the lesson, only with its long first line cut in three.
block = text("01-reading-explain.md").split("```text\n")[1].split("```")[0]
assert " ".join(block.split()) == " ".join(" ".join(first["text"]).split())
assert sum(b[0] == 4000 for b in ALL) == 4 == first["plan"]["rows"]
plans = {x["name"]: x["plan"] for x in BIG["explain"]}
slow, fast, stale, fresh = plans.values()
for p in (*plans.values(), first["plan"], *(j["plan"] for j in BIG["joins"])):
    assert all(own(n) >= 0 for n in nodes(p))
    for n in nodes(p):  # the cost of a scan is the formula of the lesson: one test for each column of the condition
        if n["node"] == "Seq Scan":
            t = BIG[n["table"]]
            size = (179, 28000) if n["cost"] in (529, 529.98) else (t["pages"], t["rows"])
            tests = sum(c[1].count("=") for c in n.get("conds", []))
            assert abs(size[0] + size[1] * (0.01 + 0.0025 * tests) - n["cost"]) < 1.5, n
assert (slow["pages"], fast["pages"]) == (1869, 203) and (stale["pages"], fresh["pages"]) == (12179, 229)
assert [(n["guess"], n["rows"], n["loops"], own(n)) for n in nodes(slow)] == [(19, 572, 1, 0), (19, 572, 1, 153), (1, 1, 572, 1716)]
holiday, waits = sum(b[2] == 14 for b in ALL), sum(b[3] for b in ALL)
assert (holiday, waits) == (800, 572) and round(24000 * holiday / 24000 * waits / 24000) == 19 and all(b[2] == 14 for b in ALL if b[3])
assert nodes(stale)[1]["guess"] == 1 and nodes(stale)[1]["rows"] == 4000 == nodes(stale)[2]["loops"]

# ── choosing-indexes ────────────────────────────────────────────────────────
LAB = {x["cols"]: x for x in BIG["lab"]["indexes"]}
use = lambda cols: [p["pages"] for p in LAB[cols]["plans"]]  # noqa: E731
assert [use(c) for c in ("", "pid", "day", "train_no, day", "day, train_no", "status")] == [[153] * 3, [6, 153, 153], [153, 5, 156], [153, 45, 3], [153, 5, 3], [153] * 3]
assert all(x["insert"] == LAB[""]["insert"] + 2 for c, x in LAB.items() if c)
assert sum(b[1] == 4 and b[2] == 10 for b in ALL) == 40 and all(sum(b[1] == t and b[2] == d for b in ALL) == 40 for t in range(20) for d in (0, 14, 29))
B = rows("booking")
assert FIGS["composite"]["rows"] == [[b["train_no"], f"{int(b['day'][8:])} Jan"] for b in B] and len(B) == 13
one_day, tickets = BIG["copy"]
assert [one_day[k] for k in ("count", "read", "write")] == [3, 3, 6] and [tickets[k] for k in ("count", "read", "write")] == [153, 1, 3]
assert 20 * 152 == 3040 > 200 * 3 > 0 == 20 * (3 - 3)

# ── external-sorting ────────────────────────────────────────────────────────
assert passes(100, 5) == [20, 5, 2, 1] and external_sort(one(100), 5)[1] == 800
f = FIGS["sort"]
assert [(s["where"], s["kb"]) for s in BIG["sorts"]] == [("Disk", 816), ("Disk", 800), ("Memory", 1706)]
counts, _, done = external_sort(f["blocks"], 3)
assert done == sorted(x for block in f["blocks"] for x in block) and len(counts) > len(external_sort(f["blocks"], 4)[0])

# ── sort-hash-joins ─────────────────────────────────────────────────────────
assert (block_loop(200, 400, 22), merge_join(200, 400, 22), hash_join(200, 400, 22)) == (4200, 3000, 1800)
assert merge_join(200, 400, 22, True, True) == 600 and len(passes(200, 22)) == len(passes(400, 22)) == 2 and passes(200, 22)[0] == 10 and passes(400, 22)[0] == 19
assert [(j["name"], j["plan"]["pages"]) for j in BIG["joins"]] == [("hashjoin", 203), ("mergejoin", 221), ("nestloop", 72153)]
f = FIGS["fingers"]
assert sum(x == y for x in f["left"] for y in f["right"]) == 3
# Any hash function keeps equal values together, and x < y can lie in two buckets.
f = FIGS["buckets"]
pairs = {(x, y) for x in f["left"] for y in f["right"] if x == y}
assert pairs == {(x, y) for i in range(3) for x in f["left"] for y in f["right"] if x % 3 == y % 3 == i and x == y} and any(x < y and x % 3 != y % 3 for x in f["left"] for y in f["right"])

print("chapter 17: figures and open examples agree with what was counted")
