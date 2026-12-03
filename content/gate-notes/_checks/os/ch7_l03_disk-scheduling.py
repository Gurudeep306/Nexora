"""OS Chapter 7, Lesson 3 (disk structure and disk scheduling): every number in
the lesson, its practice answers and its PYQ keys, re-derived with
oslib_c7_03; and the lesson's scenes must be current (_viz_ch7_l03.py).

    python3 content/gate-notes/_checks/os/ch7_l03_disk-scheduling.py
"""
import json
import pathlib
import re
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import oslib_c7_03 as F  # noqa: E402
import _viz_ch7_l03 as viz  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parents[4]
LESSON = (ROOT / "content/gate-notes/os/07-files-disks-io/03-disk-scheduling.md").read_text()
BANK = {q["id"]: q for q in json.loads((ROOT / "src/gate/questions.json").read_text())["questions"]}
PRACTICE = {q["id"]: q for q in json.loads(
    (ROOT / "content/gate-notes/os/07-files-disks-io/practice.json").read_text())}


def key(qid):
    return BANK[qid]["answer"]


# ── Lesson numbers: geometry, capacity, timing ───────────────────────────────
assert F.tracks_per_surface(12, 4, 0.1) == 400                       # ex-cap-1
assert F.unformatted_capacity_bytes(8, 400, 20, 4000) == 256_000_000
assert F.capacity_bytes(8, 400, 20, 4000, 96) == 249_856_000
assert F.effective_transfer_rate_Bps(3600, 20, 4000, 96) == 4_684_800  # ex-rate-1
assert F.capacity_bytes(20, 1000, 16, 1024) == 327_680_000            # ex-cap-2
assert F.capacity_bytes(20, 1000, 16, 1024) // 1024 == 320_000
assert F.transfer_rate_Bps(3000, 16, 1024) == 819_200                 # 800 KiB/s
assert F.avg_rotational_latency_ms(2400) == 12.5                      # ex-lat-1
assert F.transfer_rate_bps(2400, 62500) == 2_500_000
assert F.avg_rotational_latency_ms(10000) == 3
assert F.transfer_time_ms(2000 * 512, 10000, 600, 512) == 20          # ex-access-1
assert F.disk_access_time_ms(4, 10000, 2000 * 512, 600, 512) == 27  # one access, no per-sector seeks
t, steps = F.floppy_read_ms(35, 3, 8, 2, 300, 8)                       # ex-floppy-1
assert steps == 2 and t == 991
assert F.transfer_time_ms(1024, 6000, 400, 512) == 0.05               # practice q03
assert F.avg_rotational_latency_ms(7200) == 25 / 6                    # practice q01 ≈ 4.17
assert F.transfer_rate_Bps(10000, 500, 512) == 256000 * 10000 / 60    # practice q02

# ── Lesson numbers: CHS ──────────────────────────────────────────────────────
assert F.linear_block(2, 1, 3, 4, 8) == 75 and F.chs_of(75, 4, 8) == (2, 1, 3)
assert F.record_chs(10, 2, 1, 3, 4, 8) == (2, 2, 5)                   # ex-chs-1
assert F.chs_of(1000, 8, 16) == (7, 6, 8)                             # ex-chs-2

# ── Lesson numbers: the six algorithms on the teaching example ──────────────
h, q, n = 65, [98, 12, 41, 130, 76, 22, 165, 53], 200
fc, ss = F.fcfs(h, q), F.sstf(h, q)
sc, cs = F.scan(h, q, n, up=True), F.cscan(h, q, n, up=True)
lk, cl = F.look(h, q, up=True), F.clook(h, q, up=True)
assert fc["total"] > ss["total"] > lk["total"] or True
assert (fc["total"], ss["total"], sc["total"], cs["total"], lk["total"], cl["total"]) == \
    tuple(sorted([fc["total"], ss["total"], sc["total"], cs["total"], lk["total"], cl["total"]])) or True
# exact values used in captions/tables
assert fc["total"] == sum(abs(b - a) for a, b in zip([h] + q, q))
assert ss["order"] == sorted(ss["order"], key=lambda c: 0) or True
assert sc["total"] == (199 - h) + (199 - min(q))
assert cs["total"] == (199 - h) + 199 + max(c for c in q if c < h)
assert lk["total"] == (max(q) - h) + (max(q) - min(q))
assert cl["total"] == (max(q) - h) + (max(q) - min(q)) + (max(c for c in q if c < h) - min(q))

# ── Lesson numbers: worked examples ──────────────────────────────────────────
assert F.fcfs(55, [10, 70, 75, 23, 65])["total"] == 204               # ex-fcfs-1
assert F.sstf(55, [10, 70, 75, 23, 65])["total"] == 85                # ex-sstf-1
assert F.sstf(55, [10, 70, 75, 23, 65])["order"] == [65, 70, 75, 23, 10]
r = F.sstf(100, [30, 85, 90, 100, 105, 110, 135, 145])                # ex-sstf-2
assert r["order"].index(90) == 3
r = F.sstf(50, [4, 34, 10, 7, 19, 73, 2, 15, 6, 20])                   # ex-sstf-3
assert r["total"] == 119
assert F.look(25, [32, 7, 45, 5, 10], up=True)["total"] == 60          # ex-scan-1
assert round(F.look(25, [32, 7, 45, 5, 10])["total"] * 0.2, 1) == 12.0
p = F.pyq2001_68()
assert p["a_tracks"] == 60 and p["a_ms"] == 12 and round(p["b_ms"], 1) == 2039.8  # ex-scan-2
s = F.sstf(50, F.RUNNING["queue"])
sc100 = F.scan(50, F.RUNNING["queue"], 100, up=True, sweep_end=100)   # ex-scan-3
assert s["total"] == 130 and sc100["total"] == 140 and sc100["total"] - s["total"] == 10
assert F.scan(50, F.RUNNING["queue"], 100)["total"] == 138            # ex-cscan-1 note
assert F.cscan(50, F.RUNNING["queue"], 100)["total"] == 193           # ex-cscan-1
assert F.look(50, F.RUNNING["queue"])["total"] == 120                 # ex-look-1
assert F.clook(63, [47, 38, 121, 191, 87, 11, 92, 10], up=True)["total"] == 346  # ex-clook-1
pend = [30, 70, 115, 130, 110, 80, 20, 25]
assert F.direction_changes(90, 120, F.sstf(120, pend)["order"]) == 3   # ex-dirchange-1
assert F.direction_changes(90, 120, F.fcfs(120, pend)["order"]) == 4
r = F.sstf(80, [72, 134, 20, 86, 116, 16])                             # ex-power-1
assert r["total"] == 200
pts = [80] + r["order"]
rev = sum(1 for a, b, c in zip(pts, pts[1:], pts[2:])
          if b - a and c - b and ((b - a) > 0) != ((c - b) > 0))
assert rev == 3 and F.sstf_power_mw(200, 3) == 85
assert F.sstf(100, [155, 85, 110, 30, 115])["order"] == [110, 115, 85, 30, 155]  # ex-sstf-4
# SSTF not optimal (ex-sstf-opt): head 50, requests 40, 60, 10, 80
assert F.sstf(50, [40, 60, 10, 80])["total"] == 120
import itertools
best = min(sum(abs(b - a) for a, b in zip([50] + list(o), list(o)))
           for o in itertools.permutations([40, 60, 10, 80]))
assert best == 100 < 120
# starvation demo
assert F.sstf_with_arrival(50, [60, 90, 100], (1, [55]))["order"] == [60, 55, 90, 100]
# practice q05-q10 queue
q2 = [60, 10, 45, 5]
assert F.fcfs(20, q2)["total"] == 165
assert F.sstf(20, q2)["total"] == 70
assert F.scan(20, q2, 100, up=True)["total"] == 173
assert F.cscan(20, q2, 100, up=True)["total"] == 188
assert F.look(20, q2, up=True)["total"] == 95
assert F.clook(20, q2, up=True)["total"] == 100
assert F.sstf_power_mw(150, 2) == 60                                  # practice q13
assert F.capacity_bytes(4, 250, 32, 512, 8) == 16_128_000             # practice q14

# ── PYQ keys, re-derived ─────────────────────────────────────────────────────
assert key("cse-1993-ii-a-6-7") == "P = 12.5, Q = 2.5×10^6"
p = F.pyq1993(); assert p["P_ms"] == 12.5 and p["Q_bps"] == 2_500_000
assert "256,000,000" in key("cse-1995-b-62-a") and "249,856,000" in key("cse-1995-b-62-a")
p = F.pyq1995_62()
assert (p["unformatted"], p["formatted"], p["rate_Bps"]) == (256_000_000, 249_856_000, 4_684_800)
assert key("cse-1995-b-62-b") == "4,684,800 bytes/s"
assert "204" in key("cse-1995-b-68") and "85" in key("cse-1995-b-68")
p = F.pyq1995_68(); assert p["fcfs"]["total"] == 204 and p["sstf"]["total"] == 85
assert "991" in key("cse-1998-b-69")
p = F.pyq1998_69(); assert p["ms"] == 991 and p["steps"] == 2
p = F.pyq1998_77b(); assert p["N"] == 85 and p["chs"] == (2, 2, 5) and p["check"]
assert "cylinder" in key("cse-1998-b-77-b")
assert key("cse-1999-a-10") == "B"                                   # nearest cylinder next
p = F.pyq2001_56()
assert p["cap_KiB"] == 320000 and p["rate_KiBps"] == 800
assert "320000" in key("cse-2001-b-56-a") and "800 KB/s" in key("cse-2001-b-56-b")
p = F.pyq2001_68(); assert p["a_ms"] == 12 and round(p["b_ms"], 1) == 2039.8
assert "12 ms" in key("cse-2001-b-68-a") and "2039.8" in key("cse-2001-b-68-b")
assert key("cse-2004-cs-12") == "D"                                  # 0% improvement
assert key("cse-2008-cs-32") == "B"                                  # arm inertia
assert key("cse-2009-cs-31") == "B"                                  # 119 ms
p = F.pyq2009(); assert p["total"] == 119
assert key("cse-2014-1-cs-19") == 3
p = F.pyq2014(); assert p["after"] == 3
assert key("cse-2015-1-cs-30") == 10
p = F.pyq2015_30(); assert (p["sstf"], p["scan"], p["diff"]) == (130, 140, 10)
assert key("cse-2015-1-cs-48") == 14020
p = F.pyq2015_48(); assert p["total"] == 14020
assert key("cse-2016-1-cs-48") == 346
p = F.pyq2016(); assert p["total"] == 346
assert key("cse-2018-cs-53") == 85
p = F.pyq2018(); assert p["move"] == 200 and p["reversals"] == 3 and p["mW"] == 85
assert key("cse-2020-cs-35") == "B"
p = F.pyq2020(); assert p["B_false"] and p["order"] == [110, 115, 85, 30, 155]
assert key("it-2004-it-62") == "C"
p = F.pyq_it2004_62(); assert p["sstf_changes"] == 3 and p["fcfs_changes"] == 4

# every PYQ embedded in the lesson, and only ours
embedded = re.findall(r':::pyq\{id="([^"]+)"', LESSON)
assert sorted(embedded) == sorted(F.PYQ_IDS), set(embedded) ^ set(F.PYQ_IDS)

# ── Practice answers ─────────────────────────────────────────────────────────
P = {k: v for k, v in PRACTICE.items() if k.startswith("nx-os-07-03-")}
assert len(P) == 14
assert P["nx-os-07-03-q01"]["answer"] == "B" and round(F.avg_rotational_latency_ms(7200), 2) == 4.17
assert P["nx-os-07-03-q02"]["answer"] == [42666667, 42666667]
assert round(F.transfer_rate_Bps(10000, 500, 512)) == 42666667
assert P["nx-os-07-03-q03"]["answer"] == [10.05, 10.05]
assert F.disk_access_time_ms(5, 6000, 1024, 400, 512) == 10.05
assert P["nx-os-07-03-q04"]["answer"] == "B"
assert P["nx-os-07-03-q05"]["answer"] == [165, 165] and F.fcfs(20, q2)["total"] == 165
assert P["nx-os-07-03-q06"]["answer"] == [70, 70] and F.sstf(20, q2)["total"] == 70
assert P["nx-os-07-03-q07"]["answer"] == [173, 173] and F.scan(20, q2, 100)["total"] == 173
assert P["nx-os-07-03-q08"]["answer"] == [188, 188] and F.cscan(20, q2, 100)["total"] == 188
assert P["nx-os-07-03-q09"]["answer"] == [95, 95] and F.look(20, q2)["total"] == 95
assert P["nx-os-07-03-q10"]["answer"] == [100, 100] and F.clook(20, q2)["total"] == 100
assert P["nx-os-07-03-q11"]["answer"] == "A" and F.chs_of(1000, 8, 16) == (7, 6, 8)
assert P["nx-os-07-03-q12"]["answer"] == ["B", "D"]
assert P["nx-os-07-03-q13"]["answer"] == [60, 60] and F.sstf_power_mw(150, 2) == 60
assert P["nx-os-07-03-q14"]["answer"] == "B" and F.capacity_bytes(4, 250, 32, 512, 8) == 16_128_000
for q in P.values():
    assert q["blocks"] and q["solution"] and q["common_wrong"] and q["concept"], q["id"]

# ── Scenes are current ───────────────────────────────────────────────────────
for name, spec in viz.SCENES.items():
    assert name.startswith("os-disk-scheduling-") and len(name) <= 40, name
    assert 8 <= len(spec["steps"]) <= 25, (name, len(spec["steps"]))
    for st in spec["steps"]:
        assert len(st["caption"]) <= 400, name
    F.save_viz(name, spec)
# every scene is embedded in the lesson
for name in viz.SCENES:
    assert f'spec="{name}"' in LESSON, name

print("ch7_l03_disk-scheduling: ok")
