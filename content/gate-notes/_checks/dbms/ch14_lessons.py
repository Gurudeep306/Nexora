"""Chapter 14: what the lessons and their open examples say, worked out from the definition of a right restart (_lib_log.py, _lib_aries.py)."""
from _figs14 import FIGS
from _lib_aries import crash
from _lib_backup import restore
from _lib_log import after, disks, lists, oldest_needed, parse, repairs, right, wal, write_all

FIGS.check()

# ── write-ahead-log ─────────────────────────────────────────────────────────
f = FIGS["crash"]
for state in wal(f["do"], f["start"]):
    who, values = after(state, f["start"])
    # Never half a payment: the sum of the two accounts stays, whatever the moment of the crash.
    assert sum(values.values()) == sum(f["start"].values()) and values["A"] == (500 if who else 1000)
half = {"A": 500, "C": 200}
assert sum(f["start"].values()) - sum(half.values()) == 500
r = FIGS["rule"]
assert wal(r["do"], r["start"], ahead=False)[-1]["safe"] == 0 and wal(r["do"], r["start"])[-1]["safe"] == 2
t = FIGS["told"]
state = wal(t["do"], t["start"])[-1]
assert after(state, t["start"])[0] == ["T2"] and state["safe"] == 5
o = wal(FIGS["order"]["do"], FIGS["order"]["start"])
assert [s["safe"] for s in o] == [0, 0, 2, 2, 2, 2, 4]  # the first page may go at once, the second takes the log along
five = parse("start T1; T1 X 5 8; T1 Y 6 9; T1 X 8 2; T1 Z 7 1")
assert max(i for i, q in enumerate(five, 1) if q[0] == "write" and q[2] == "X") == 4
paid = parse("start T1; T1 X 5 8; commit T1")
assert after(dict(log=paid, safe=3), {"X": 5}) == (["T1"], {"X": 8})

# ── undo-redo ───────────────────────────────────────────────────────────────
log = parse(FIGS["restart"]["log"])
assert lists(log)[:2] == (["T2"], ["T1"]) and right(log) == {"A": 500, "R": 700, "C": 700} and all(write_all(d, repairs(log)) == right(log) for d in disks(log))
log = parse("start T2; T2 X 700 900; T2 X 900 650")
assert write_all({}, repairs(log)) == {"X": 700} and write_all({}, repairs(log)[::-1]) == {"X": 900}
log = parse("start T1; start T2; T1 X 5 8; T2 Y 6 9; commit T1; T2 X 8 3")
assert right(log) == {"X": 8, "Y": 6} and repairs(log) == [("undo", "X", 8), ("undo", "Y", 6), ("redo", "X", 8)]
f = FIGS["lists"]
u, r, _ = lists(parse(f["log"]))
assert (u, r) == (["T3"], ["T1", "T2"]) and "T3" in f["undo"] and "T1, T2" in f["redo"] and len(parse(f["log"])) == 9
assert write_all(FIGS["again"]["disk"], repairs(parse(FIGS["again"]["log"]))) == {"X": 8, "Y": 6}
assert 700 + 500 == 1200

# ── checkpoints ─────────────────────────────────────────────────────────────
assert 6 < 40_000_000 / 100_000 / 60 < 7
log = parse("start T1; start T2; commit T1; checkpoint; start T3; commit T2; start T4; commit T4")
assert lists(log) == (["T3"], ["T2", "T4"], ["T1"])
f = FIGS["cp-lists"]
assert lists(parse(f["log"])) == (["T2"], ["T3"], ["T1"])
f = FIGS["range"]
parts = f["log"].split("; ")
log = parse("; ".join(parts[:f["at"]] + ["checkpoint"] + parts[f["at"]:]))
assert oldest_needed(log) == 4 and log[5] == ("checkpoint",) and lists(log) == (["T2"], ["T3"], ["T1"])

# ── aries ───────────────────────────────────────────────────────────────────
c = crash(FIGS["pass2"]["run"])
assert FIGS["pass1"]["run"] == FIGS["pass2"]["run"] == FIGS["pass3"]["run"] and c["losers"] == ["T2"] and c["lost"] == [60, 80, 90] and c["back"] == [90, 80, 40]
c = crash("start T1; T1 P1 5 8; start T1b; T1 P2 6 9".replace("start T1b; ", "start T2; "))
assert c["back"][:2] == [40, 20]
c = crash(FIGS["losers"]["run"])
assert c["losers"] == ["T1", "T3"] and c["dirty"] == {"P2": 40, "P3": 90, "P4": 80}
# Four records, three tests: a page is read only when the table cannot decide.
table, stamp, read, done = {"P1": 40, "P2": 70}, {"P1": 40, "P2": 50, "P3": 60}, 0, []
for lsn, p in ((40, "P1"), (50, "P2"), (60, "P3"), (70, "P2")):
    if p in table and table[p] <= lsn:
        read += 1
        if stamp[p] < lsn:
            stamp[p] = lsn
            done.append(lsn)
assert (read, done) == (2, [70])

# ── backups ─────────────────────────────────────────────────────────────────
week = [dict(at=0, kind="full"), dict(at=24, kind="inc"), dict(at=48, kind="inc"), dict(at=72, kind="inc")]
loaded, reached = restore(week, 92, 90)
assert loaded == [0, 24, 48, 72] and reached == 90 and 90 - 72 == 18 and 92 - reached == 2
f = FIGS["moment"]
assert restore(f["copies"], f["want"], f["log"]) == ([0, 24, 48, 72], 90)
f = FIGS["half"]["steps"]
total = lambda rows: sum(int(r[2]) for r in rows)  # noqa: E731
assert total(f[0]["rows"]["disk"]) == total(f[1]["rows"]["mem"]) == total(f[2]["rows"]["disk"]) + 500 == 1200
f = FIGS["replica"]["steps"]
assert len(f[0]["rows"]["main"]) == 4 and f[1]["rows"]["main"] == f[2]["rows"]["copy"] == []
print("chapter 14: figures and open examples agree with the definition")
