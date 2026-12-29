"""Chapter 16: what the lessons and figures say, counted on the train bookings, by a small buffer (_lib_storage.py) and from what PostgreSQL answered (postgres.json)."""
import json
import os

from _figs16 import FIGS
from _lib_storage import faults, pool
from railway import rows

FIGS.check()
with open(os.path.join(os.path.dirname(__file__), "postgres.json"), encoding="utf-8") as f:
    PG = json.load(f)


def join(a, b, on):
    return [{**x, **{k: v for k, v in y.items() if k not in x}} for x in a for y in b if x[on] == y[on] is not None]


# ── life-of-a-query ─────────────────────────────────────────────────────────
Q = {q["name"]: q for q in PG["life"]}
wait = [x["name"] for x in join(rows("passenger"), rows("booking"), "pid") if x["status"] == "WL"]
assert sorted(wait) == sorted(r[0] for r in Q["who waits"]["rows"]) and len(wait) == 2
table = lambda p: [p["table"]] if "table" in p else [t for k in p["kids"] for t in table(k)]  # noqa: E731
assert table(Q["who waits"]["plan"]["kids"][1]) == ["booking"]  # booking is loaded into the hash table
assert [q.get("code") for q in PG["life"]] == [None, "42601", "42703", "22012"]
small, large = PG["sizes"]
assert (small["pages"], small["plan"]["pages"], large["rows"], large["pages"], large["plan"]["pages"]) == (1, 1, 6000, 50, 3)

# ── buffer-manager: the page ────────────────────────────────────────────────
page = PG["pages"]
head, slot = 24, 4
for p in page.values():
    assert p["lower"] == head + slot * len(p["slots"]) and p["upper"] == min(s["at"] for s in p["slots"] if s["state"] == "used")
    used = sorted((s["at"], s["at"] + s["bytes"]) for s in p["slots"] if s["state"] == "used")
    assert all(a[1] <= b[0] for a, b in zip(used, used[1:])) and used[-1][1] <= p["size"] == 8192
pnrs = lambda p: sorted(s["pnr"] for s in p["slots"] if "pnr" in s)  # noqa: E731
assert pnrs(page["start"]) == pnrs(page["change"]) == pnrs(page["clean"]) == sorted(b["pnr"] for b in rows("booking"))
assert next(s for s in page["change"]["slots"] if "next" in s)["slot"] == 2 and page["clean"]["slots"][1]["state"] == "unused"
assert [page[k]["upper"] - page[k]["lower"] for k in ("start", "change", "clean")] == [7412, 7360, 7416]
M = PG["memory"]
assert M["frames"] * 8 == 128 * 1024 and M["shared"] == "128MB"
assert [(s["pages"], s["runs"][0]["held"], s["runs"][1]["hit"]) for s in M["scans"]] == [(50, 50, 50), (6016, 98, 98)] and 6016 > M["frames"] / 4 > 50

# ── buffer-manager: the policies ──────────────────────────────────────────────────────────
d = FIGS["desk"]["asks"].split()
assert d.count("A") == 4 and faults(d, 3, "LRU") == 4
assert pool(["pin A", "change B", "read C", "read D", "free A", "read E"], 3) == (5, 1, 0)
assert faults("P Q P R S Q".split(), 3, "LRU") == 5
q = FIGS["ask-reads"]
assert str(faults(q["data"]["asks"].split(), q["data"]["frames"], "LRU")) == "6" and "6" in q["options"]
loop = FIGS["loop"]["asks"].split()
assert (faults(loop, 3, "LRU"), faults(loop, 3, "MRU")) == (12, 6)
for k in range(1, 5):
    for n in range(1, 7):
        for m in range(1, 8):
            for how in ("LRU", "FIFO"):
                assert faults(list(range(n)) * k, m, how) == (n if n <= m else k * n)
assert faults(list(range(50)) * 20, 50, "LRU") == 50 and faults(list(range(50)) * 20, 49, "LRU") == 1000
print("chapter 16: figures and open examples agree with what was counted")
