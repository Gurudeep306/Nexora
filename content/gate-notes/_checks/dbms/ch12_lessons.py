"""Chapter 12: what the lessons and figures say, worked out from the definitions (_lib_schedule.py and _lib_run.py)."""
from _figs12 import FIGS
from _lib_run import run, serial_ends

FIGS.check()


def ends(d, i=0):
    """The end of a run of a figure, and the ends of its serial orders."""
    r = d["runs"][i]
    start = r.get("start", d["start"])
    return run(r["script"], start), serial_ends(r["script"], start)


# ── acid ────────────────────────────────────────────────────────────────────
d = FIGS["alone"]
sums = [s["A"] + s["B"] for s in run(d["runs"][0]["script"], d["start"], trace=True)]
assert sum(d["start"].values()) == 6000 and sums[-1] == 6000 and min(sums) == 5000
end, serial = ends(FIGS["joint"])
assert end == {"A": 4000, "B": 3000} and serial == {"12": {"A": 3000, "B": 3000}, "21": {"A": 3000, "B": 3000}}
assert sum(end.values()) == 7000 and ends(FIGS["joint"], 1)[0] == serial["12"]

# ── anomalies ───────────────────────────────────────────────────────────────
o = FIGS["overlap"]
assert o["n"] * (o["cpu"] + o["disk"]) == 24 and o["n"] * o["cpu"] + o["disk"] == 12
r = FIGS["right"]
one, two, good, bad = (ends(r, i)[0] for i in range(4))
assert one == {"A": 4400, "B": 2200} and two == {"A": 4500, "B": 2100} and sum(one.values()) == sum(two.values()) == 6600
assert good == one and bad == {"A": 4400, "B": 2100} and bad not in ends(r, 3)[1].values()
assert ends(FIGS["which"])[0] == {"A": 5500}
assert round(60000 * 1.2) == 72000 and round(72000 * 1.1) == 79200


print("chapter 12: figures and open examples agree with the definitions")
