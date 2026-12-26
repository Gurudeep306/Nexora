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
print("chapter 12: figures and open examples agree with the definitions")
