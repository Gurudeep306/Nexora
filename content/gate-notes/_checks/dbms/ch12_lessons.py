"""Chapter 12: what the lessons and figures say, worked out from the definitions (_lib_schedule.py and _lib_run.py)."""
import math

from _figs12 import FIGS
from _lib_run import run, serial_ends
from _lib_schedule import cascadeless, conflicts, fall, is_serial, mixes, orders, parse, reach, recoverable, strict, view_orders
from railway import rows

FIGS.check()


def ends(d, i=0):
    """The end of a run of a figure, and the ends of its serial orders."""
    r = d["runs"][i]
    start = r.get("start", d["start"])
    return run(r["script"], start), serial_ends(r["script"], start)


# ── acid ────────────────────────────────────────────────────────────────────
def seats(d, store):
    """The rule under the rows: free seats + tickets. An S that no ticket goes with is not asked for one."""
    return eval(d["rule"]["expr"], {"__builtins__": {}}, dict(store))  # noqa: S307  our own expressions


for fig, table, col in (("alone", "run", "seats_left"), ("which", "run", "seats_left"), ("ex-seat", "run", "seats_left"), ("ex-order", "run", "seats_left")):
    row = FIGS[fig]["places"]["S"]["row"]
    train, day = row.split("-")
    assert [r["seats_left"] for r in rows("run") if r["train_no"] == int(train) and f"{int(r['day'][8:])}Jan" == day] == [FIGS[fig]["start"]["S"]], fig
full = [r for r in rows("booking") if r["train_no"] == 29101 and r["day"] == "2027-01-15" and r["status"] == "CNF"]
assert sorted(r["pnr"] for r in full) == [4101, 4104] and len([s for s in rows("seat") if s["train_no"] == 29101]) == 2
assert [p["amount"] for p in rows("payment") if p["pnr"] == 4101] == [540]
d = FIGS["alone"]
assert [seats(d, s) for s in run(d["runs"][0]["script"], d["start"], trace=True)] == [1, 1, 2, 2] and seats(d, d["start"]) == 2
d = FIGS["joint"]
end, serial = ends(d)
assert end == {"S": 1, "T": 1, "U": 1} and set(map(str, serial.values())) == {str({"S": 2, "T": 1, "U": 1})}
assert seats(d, end) == 1 and ends(d, 1)[0] == serial["12"] and seats(d, serial["12"]) == 2

# ── anomalies ───────────────────────────────────────────────────────────────
o = FIGS["overlap"]
assert o["n"] * (o["cpu"] + o["disk"]) == 24 and o["n"] * o["cpu"] + o["disk"] == 12
r = FIGS["right"]
one, two, good, bad = (ends(r, i)[0] for i in range(4))
assert one == {"A": 2255, "B": 1529} and two == {"A": 2265, "B": 1539}
assert good == one and bad == {"A": 2255, "B": 1539} and bad not in ends(r, 3)[1].values()
assert [f["amount"] for f in rows("fare") if f["train_no"] == 29417] == list(r["start"].values())
w = FIGS["which"]
assert ends(w, 0)[0] == {"S": 1} and {s["S"] for s in ends(w, 0)[1].values()} == {0}, "two seats sold, one counted"
assert ends(w, 1)[0] == {"S": 2} and run(w["runs"][1]["script"], w["start"], trace=True)[1] == {"S": 0}, "2 was right, 0 was seen"
p = FIGS["phantom"]
assert len([b for b in rows("booking") if b["train_no"] == p["train"] and b["day"] == "2027-01-16"]) == 3 and not [b for b in rows("booking") if b["pnr"] == p["pnr"]]
up = FIGS["raise"]
twice = [f["amount"] for f in rows("fare") if f["amount"] <= up["limit"] < f["amount"] * up["low"]]
assert twice == [1180, 1180] and round(1180 * 1.2, 6) == 1416 and round(1416 * 1.1, 6) == 1557.6


# ── conflicts ───────────────────────────────────────────────────────────────
luck = FIGS["luck"]
assert ends(luck, 0)[0]["S"] == 2 == ends(luck, 0)[1]["12"]["S"]
assert ends(luck, 1)[0]["S"] == 4 and {s["S"] for s in ends(luck, 1)[1].values()} == {6, 8}
assert len(conflicts(parse("r1(X) w2(X) r2(Y) w1(X) w1(Y)"))) == 3
assert parse("r2(X) w1(Y) r1(X) w2(Y)") in reach(parse("w1(Y) r2(X) w2(Y) r1(X)"))
w = FIGS["walk"]
assert orders(parse(w["schedule"])) == ["12"]


# ── conflict-serializability ────────────────────────────────────────────────
assert orders(parse(FIGS["undo"]["schedule"])) == ["12"]
assert [orders(parse(c["schedule"])) for c in FIGS["arrow"]["cases"]] == [["12"], []]
assert [orders(parse(c["schedule"])) for c in FIGS["graph"]["cases"]] == [[], ["123"]]
assert [orders(parse(c["schedule"])) for c in FIGS["order"]["cases"]] == [["231"], ["213", "231"]]
assert orders(parse("r1(A) w2(A) r2(B) w3(B) r1(C) w3(C)")) == ["123"]
assert orders(parse("w1(X) r3(X) w2(Y) r3(Y)")) == ["123", "213"]
assert orders(parse(FIGS["try"]["schedule"])) == ["213"]
one, two = map(parse, FIGS["mixes"]["programs"])
assert [is_serial(m) for m in mixes(one, two) if orders(m)] == [True, True] and len(list(mixes(one, two))) == 6


# ── counting-schedules ──────────────────────────────────────────────────────
def count(fig):
    """All schedules of the two programs of a figure, and the conflict serializable ones, one after the other."""
    all_ = list(mixes(*map(parse, FIGS[fig]["programs"])))
    return len(all_), sum(bool(orders(m)) for m in all_)


assert math.comb(20, 10) == 184756 and math.comb(8, 4) == 70
assert count("riffle") == (3, 2) and count("ways-small")[0] == math.comb(4, 2) == 6 and count("ways-all")[0] == 20
assert count("walls") == (20, 8)
one, two = map(parse, FIGS["walls"]["programs"])
assert [sum(orders(m) == [o] for m in mixes(one, two)) for o in ("12", "21")] == [4, 4]


# ── view-serializability ────────────────────────────────────────────────────
blind_run = FIGS["blind-run"]["runs"][0]["script"]
end = run(blind_run, FIGS["blind-run"]["start"])
assert end == {"X": 1600} and not orders(parse(blind_run)) and "123" in view_orders(parse(blind_run))
assert view_orders(parse("r2(X) w1(X) r3(X) w3(Y) w2(Y)")) == []
assert [view_orders(parse(c["schedule"])) for c in FIGS["same-view"]["cases"]] == [["12"], []]
assert [view_orders(parse(c["schedule"])) for c in FIGS["circle"]["cases"]] == [["123"], []]
s = parse(FIGS["kind"]["schedule"])
assert view_orders(s) and not orders(s)


# ── recoverability ──────────────────────────────────────────────────────────
def classes(text):
    s = parse(text)
    return recoverable(s), cascadeless(s), strict(s)


early, wait = (ends(FIGS["ghost"], i) for i in (0, 1))
assert early[0] == {"S": 0, "N": 1} and seats(FIGS["ghost"], early[0]) == 3 and early[0] not in early[1].values() and wait[0] in wait[1].values()
assert not recoverable(parse(FIGS["ghost"]["runs"][0]["script"]))
over, wait = (ends(FIGS["before"], i) for i in (0, 1))
assert over[0] == {"A": 2150} and wait[0] == {"A": 2300} == over[1]["2"]
assert fall(parse("w1(X) r2(X) r3(X) w3(Y) r4(Y) r5(Z)"), "1") == ["2", "3", "4"]
assert [classes(t) for t in ("w1(X) r2(X) c2 c1", "w1(X) r2(X) c1 c2", "w1(X) c1 r2(X) c2")] == [(False,) * 3, (True, False, False), (True,) * 3]
assert [classes(c["schedule"]) for c in FIGS["gates"]["cases"]] == [(False,) * 3, (True, False, False), (True, True, False), (True,) * 3]
assert classes(FIGS["class"]["schedule"]) == (True, True, False)
assert not recoverable(parse(FIGS["late"]["schedule"] + " c1"))


print("chapter 12: figures and open examples agree with the definitions")
