"""Chapter 19: what the lessons and figures say, counted by playing messages, placing rows, voting and asking copies (_lib_beyond.py)."""
import re

from _figs19 import FIGS, PNRS, RING, RING_KEYS
from _lib_beyond import failover, moved, owner_on_ring, quorum_survives, reads_see_writes, writes_meet
from railway import rows

FIGS.check()

# ── replication ─────────────────────────────────────────────────────────────
WAITS = ("none", "one", "all")


def lose(f, waits, broken=False):
    d = FIGS[f]
    return failover(d["commits"], [(True, d["away"][0]), (not broken, d["away"][1])], waits, d["crash"])


main = {w: lose("failover", w) for w in WAITS}
assert [len(main[w]["lost"]) for w in WAITS] == [1, 0, 0] and [len(main[w]["told"]) for w in WAITS] == [4, 3, 1]
assert lose("failover", "one", True)["lost"] == [] and len(lose("failover", "one", True)["told"]) == 3 and lose("failover", "all", True)["told"] == []
for x in range(1, 260):   # whenever the crash comes: whoever waits for one never loses a confirmed booking
    assert not failover([0, 40, 80, 120], [(True, 10), (True, 45)], "one", x)["lost"] and not failover([0, 40, 80, 120], [(True, 10), (True, 45)], "all", x)["lost"]

# ── sharding ────────────────────────────────────────────────────────────────
by_range = lambda keys, ends: [sum(k > e for e in ends) for k in keys]  # noqa: E731
f = FIGS["place"]
assert moved(by_range(PNRS, f["ends"]), by_range(PNRS, f["more"])) == 2 and moved([k % 3 for k in PNRS], [k % 4 for k in PNRS]) == 9
inside = [k for k in PNRS if f["range"][0] <= k <= f["range"][1]]
assert len(set(by_range(inside, f["ends"]))) == 1 and len({k % 3 for k in inside}) == 3  # a range: one machine, or everybody
assert [k for k in range(1, 13) if k % 3 == k % 4] == [1, 2, 12]
many = range(100_000)
assert abs(sum(k % 4 != k % 5 for k in many) / len(many) - 4 / 5) < 1e-3  # m / (m + 1)
ring = {m["id"]: m["at"] for m in RING}
before = [owner_on_ring(k, ring, 100) for k in RING_KEYS]
assert moved(before, [owner_on_ring(k, {**ring, "M4": 40}, 100) for k in RING_KEYS]) == 2
gone = [owner_on_ring(k, {k2: v for k2, v in ring.items() if k2 != "M2"}, 100) for k in RING_KEYS]
assert {(a, b) for a, b in zip(before, gone) if a != b} == {("M2", "M3")}

BOOKINGS = rows("booking")
NUMBER = {"pid": lambda b: b["pid"], "train_no": lambda b: b["train_no"], "day": lambda b: int(str(b["day"])[8:10])}


def asked(key, knows):
    """The machines that must be asked, and those that have a row, when 3 machines are chosen by key."""
    at = lambda b: NUMBER[key](b) % 3  # noqa: E731
    hits = [b for b in BOOKINGS if all(b[k] == v for k, v in knows.items())]
    assert hits
    return {at(hits[0])} if key in knows else {0, 1, 2}, {at(b) for b in hits}


ASHA, LIST = dict(pid=1), dict(train_no=29205, day="2027-01-16")
assert [len(asked(k, ASHA)[0]) for k in ("pid", "train_no", "day")] == [1, 3, 3]
assert [len(asked(k, LIST)[0]) for k in ("pid", "train_no", "day")] == [3, 1, 1]
assert len({b["train_no"] % 3 for b in BOOKINGS if b["day"] == "2027-01-16"}) > 1   # with the train, the tickets of a day are spread

# ── consistency ─────────────────────────────────────────────────────────────
for n in range(1, 7):
    for a in range(1, n + 1):
        assert writes_meet(n, a) == (2 * a > n) and quorum_survives(n, a) == n - a
        assert all(reads_see_writes(n, r, a) == (r + a > n) for r in range(1, n + 1))
