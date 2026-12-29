"""Chapter 13: what the lessons and their open examples say, worked out from the definitions (_lib_locks.py, _lib_schedule.py, _lib_stamps.py, _lib_versions.py)."""
import itertools

from _figs13 import FIGS
from _lib_locks import MODES, circle, compatible, judge, meet, parse, queue, rigorous, stuck
from _lib_schedule import orders
from _lib_schedule import parse as plain
from _lib_stamps import fates
from _lib_versions import passes, snapshot_run, troubles

FIGS.check()

# ── locks ───────────────────────────────────────────────────────────────────
f = FIGS["lost"]["money"]
assert f["start"]["S"] == 2 and f["start"]["S"] + sum(f["add"].values()) == 0 and f["start"]["S"] + f["add"]["w2S"] == 1
f = FIGS["early"]["money"]  # the report reads the new A and the old B: 3 free seats, and with two phases both new ones: 2
assert f["start"]["A"] + f["start"]["B"] == 2 and f["start"]["A"] + f["add"]["w1A"] + f["start"]["B"] == 3 and sum(f["start"].values()) + sum(f["add"].values()) == 2
assert [compatible(a, b) for a in "SX" for b in "SX"] == [True, False, False, False]
assert queue("s1(A) s2(A) x3(A)") == (["3"], {("3", "1"), ("3", "2")}) and queue("s2(A) x3(A)")[0] == ["3"]
f = FIGS["who"]
assert queue(f["run"])[0] == ["1"] and "T1" in f["options"]
assert orders(plain(FIGS["early"]["run"])) == []
assert 1000 * 50 == 50000

# ── two-phase-locking ───────────────────────────────────────────────────────
want = [dict(twoPhase=True, strict=False, rigorous=False), dict(twoPhase=False, strict=False, rigorous=False), dict(twoPhase=True, strict=True, rigorous=False), dict(twoPhase=True, strict=True, rigorous=True)]
for run, w in zip(FIGS["phases"]["runs"], want):
    j = judge(list(parse(run["run"])))
    assert {k: j[k] for k in w} == w, run
j = judge(list(parse("s1(A) r1(A) x1(B) u1(A) w1(B) c1 u1(B)")))
assert j == dict(twoPhase=True, strict=True, rigorous=False, conservative=False)
j = judge(list(parse(FIGS["rule"]["run"])))
assert j["strict"] and not j["rigorous"]
assert sorted([("T1", 5), ("T2", 3), ("T3", 9)], key=lambda p: p[1]) == [("T2", 3), ("T1", 5), ("T3", 9)]

# ── deadlocks ───────────────────────────────────────────────────────────────
assert stuck(rigorous("w1(A) w1(B) c1"), rigorous("w2(B) w2(A) c2"))
f = FIGS["graph"]
assert circle([tuple(w) for w in f["waits"]]) == ["T2", "T3", "T4"] and "T2, T3, T4" in f["options"]
assert circle(queue("s1(A) x2(B) s3(C) x1(B) x2(C) x3(A)")[1]) == ["1", "2", "3"]
assert [meet("wait-die", 5, 10), meet("wait-die", 15, 10), meet("wound-wait", 5, 10), meet("wound-wait", 15, 10)] == ["waits", "dies", "wounds", "waits"]
for a, b in itertools.permutations(range(4), 2):
    for rule in ("wait-die", "wound-wait"):
        how = meet(rule, a, b)
        assert how == "waits" or (max(a, b) == (a if how == "dies" else b))  # the younger one goes
one, two, three = (rigorous(p) for p in ("w1(A) w1(C) c1", "w2(B) w2(C) c2", "w3(C) w3(A) c3"))
assert not stuck(one, two) and stuck(one, three) and not stuck(two, three) and stuck(one, two, three)

# ── granularity ─────────────────────────────────────────────────────────────
together = {a: [b for b in MODES if compatible(a, b)] for a in MODES}
assert together == {"IS": ["IS", "IX", "S", "SIX"], "IX": ["IS", "IX"], "S": ["IS", "S"], "SIX": ["IS"], "X": []}
assert "IS" in FIGS["pairs"]["options"] and FIGS["pairs"]["held"] == "SIX"

# ── timestamp-ordering ──────────────────────────────────────────────────────
f = FIGS["stamps"]
assert fates(plain(f["run"])) == ["ok", "ok", "ok", "ok", "late", "ok", "ok"] and f["start"] == dict(A=40, B=3)
assert fates(plain(FIGS["thomas"]["run"]))[2] == "late" and fates(plain(FIGS["thomas"]["run"]), thomas=True)[2] == "skip"
assert fates(plain("r1(A) r3(A) w2(A) w4(A)")) == fates(plain("r1(A) r3(A) w2(A) w4(A)"), thomas=True) == ["ok", "ok", "late", "ok"]
assert fates(plain("r9(A) r4(A) w7(A)"))[2] == "late"
s = plain(FIGS["late"]["run"])
assert [o[0] for o, how in zip(s, fates(s)) if how == "late"] == ["1", "2"] and "T1, T2" in FIGS["late"]["options"]

# ── mvcc ────────────────────────────────────────────────────────────────────
seen = lambda run: [u for _, _, u in snapshot_run(plain(run), dict(A=0, B=0, M=0, S=0))["seen"]]  # noqa: E731
assert seen(FIGS["versions"]["run"]) == ["0", "2", "0"] and seen("w1(A) r2(A) c1 r2(A) r3(A)") == ["0", "0", "1"]
f = FIGS["seen"]
assert snapshot_run(plain(f["run"]), f["start"])["seen"][-1] == ("2", "A", "0") and f["options"][0] == str(f["start"]["A"])
who = lambda name: [o["t"] for o in FIGS[name]["all"] if passes(FIGS[name]["all"], o)]  # noqa: E731
assert who("check") == ["T1", "T2"] and set("AC") & set("BC") == {"C"} and ", ".join(who("passes")) in FIGS["passes"]["options"]

# ── isolation-levels ────────────────────────────────────────────────────────
for name, trouble in (("read-dirty", "dirty read"), ("read-twice", "non-repeatable read"), ("read-range", "phantom"), ("level", "non-repeatable read")):
    assert troubles(plain(FIGS[name]["run"])) == [trouble], name
