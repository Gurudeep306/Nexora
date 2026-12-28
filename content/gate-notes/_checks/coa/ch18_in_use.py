"""Chapter 18, lessons 2 to 5: apps on a chip, the power button, from key to screen, and machines of every size."""
import json
from math import ceil, isclose
from pathlib import Path

from _practice import all_answered, answer, choices

near = lambda a, b, rel=0.02: isclose(a, b, rel_tol=rel)
MACHINES = Path(__file__).parents[2] / "coa" / "machines"
figure = lambda name: json.loads((MACHINES / f"coa-18-{name}.json").read_text())["data"]

# 18-02. Energy = power × time.
hours = lambda battery, *watts: battery / sum(watts)
assert near(hours(60, 2.8, 0.2), 20) and near(hours(60, 2.8, 9.2), 5)
assert near((40 - 0.4) * 100, 3960) and near(3960 / 3600, 1.1)
film = figure("awake")
assert film["ask"] + film["soft"] + film["show"] <= film["frame"] and film["soft"] / film["frame"] > 0.5
answer("nx-coa-18-02-q01", "B")
answer("nx-coa-18-02-q02", "B")
answer("nx-coa-18-02-q03", round(hours(54, 2.5, 0.2) - hours(54, 2.5, 8.3)))
answer("nx-coa-18-02-q04", ceil(0.01 * 10 * 3600 / 25))
answer("nx-coa-18-02-q05", choices(A=True, B=False, C=True, D=False))
all_answered("nx-coa-18-02-")


# 18-03. The longest chain, once by trying every second and once by following the chain.
def side_by_side(jobs):
    """jobs: name -> (seconds, names it needs). One clock tick is a second."""
    left, clock = {n: s for n, (s, _) in jobs.items()}, 0
    while any(left.values()):
        ready = [n for n in jobs if left[n] and not any(left[k] for k in jobs[n][1])]
        for n in ready:
            left[n] -= 1
        clock += 1
    return clock


longest = lambda jobs: max(length(jobs, n) for n in jobs)
length = lambda jobs, n: jobs[n][0] + max((length(jobs, k) for k in jobs[n][1]), default=0)
for jobs, turn, side in [
    ({"A": (2, ""), "B": (4, "A"), "C": (1, "A"), "D": (2, "BC")}, 9, 8),
    ({"P": (3, ""), "Q": (2, "P"), "R": (5, "P"), "S": (1, "QR"), "T": (4, "")}, 15, 9),
    ({i: (j["s"], j["needs"]) for i, j in enumerate(figure("chain")["jobs"])}, 9, 5),
]:
    assert sum(s for s, _ in jobs.values()) == turn and side_by_side(jobs) == longest(jobs) == side
parts = {p["name"]: p["s"] for p in figure("start")["parts"]}
start = sum(parts.values())
assert near(start, 25.6, 0.001) and (parts["Firmware"] + parts["Loader"]) / start > 0.5 and near(parts["Kernel"], 1.0)
answer("nx-coa-18-03-q01", "B")
answer("nx-coa-18-03-q02", "B")
answer("nx-coa-18-03-q03", "B")
answer("nx-coa-18-03-q04", 9)
answer("nx-coa-18-03-q05", round(25.6 - 1.0 / 2 - 5, 1))
all_answered("nx-coa-18-03-")

# 18-04. The way of a letter; the average wait is taken from many moments and not assumed.
def way(keyboard, interrupt, program, hertz, moments=1000):
    frame = 1000 / hertz
    before = keyboard + interrupt + program
    shown = [ceil((before + frame * m / moments) / frame) * frame + 2 * frame - frame * m / moments for m in range(moments)]
    return sum(shown) / moments


assert [round(way(30, 1, 7, f)) for f in (60, 120)] == [80, 59]
# Measured on one computer: 80, 60 and 50 ms at 60, 120 and 165 Hz.
assert all(abs(way(30, 1, 7, f) - m) <= 4 for f, m in ((60, 80), (120, 60), (165, 50)))
assert near(way(30, 0.5, 3.5, 60), 76, 0.01) and near(4 / 80, 0.05)
assert way(15, 1, 7, 120) > 40 > way(15, 1, 7, 240)
save = {"A": way(60, 1, 5, 60) - way(60, 0.5, 2.5, 60), "B": way(60, 1, 5, 60) - way(60, 1, 5, 120), "C": way(60, 1, 5, 60) - way(15, 1, 5, 60), "D": 0}
answer("nx-coa-18-04-q01", "B")
answer("nx-coa-18-04-q02", 1000 // 200)
answer("nx-coa-18-04-q03", round(way(15, 1, 4, 250)))
answer("nx-coa-18-04-q04", ceil(21 / 10) * 10 + 20)
answer("nx-coa-18-04-q05", max(save, key=save.get))
all_answered("nx-coa-18-04-")

# 18-05. Five machines.
assert near(1.27 / 18, 0.07) and near(14.3 / 30, 0.48) and near(14.3 / 5, 2.9, 0.02)
chips = 13_789_440 / 304
assert chips == int(chips) == 45_360
per_core = {"watch": 2 / 2, "phone": 8 / 6, "laptop": 32 / 10, "server": 1536 / 384, "super": chips * (32 + 256) / 13_789_440}
assert all(0.9 < gb <= 4 for gb in per_core.values()) and near(13_789_440 / 6, 2.3e6)
assert 42.2e6 / 2000 == 21_100 and near(2e9 / 4096, 5e5, 0.03)
assert [w["ns"] for w in figure("reach")["ways"]][2] == 30 * 2 * 5 == 300
share = lambda work, talk, n: work / n + talk * n
assert [round(share(1000, 0.1, n)) for n in (10, 100, 1000)] == [101, 20, 101]
answer("nx-coa-18-05-q01", "B")
answer("nx-coa-18-05-q02", round(1.2 / 24 * 1000))
answer("nx-coa-18-05-q03", round(80 * 5 * 2))
answer("nx-coa-18-05-q04", min(range(1, 401), key=lambda n: share(400, 1, n)))
answer("nx-coa-18-05-q05", choices(A=False, B=True, C=True, D=False))
all_answered("nx-coa-18-05-")
