"""OS Chapter 7, Lesson 4 (I/O systems and drivers): every number in the lesson,
its practice answers and its PYQ keys, re-derived with oslib_c7_04; the
lesson's POSIX programs compiled with gcc and their output asserted; and the
lesson's scenes must be current (_viz_ch7_l04.py).

    python3 content/gate-notes/_checks/os/ch7_l04_io-systems.py
"""
import json
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import oslib_c7_04 as F  # noqa: E402
import _viz_ch7_l04 as viz  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parents[4]
LESSON = (ROOT / "content/gate-notes/os/07-files-disks-io/04-io-systems.md").read_text()
BANK = {q["id"]: q for q in json.loads((ROOT / "src/gate/questions.json").read_text())["questions"]}
PRACTICE = {q["id"]: q for q in json.loads(
    (ROOT / "content/gate-notes/os/07-files-disks-io/practice.json").read_text())
    if q["id"].startswith("nx-os-07-04-")}


def close(a, b, tol=1e-6):
    assert abs(a - b) <= tol, f"{a} != {b}"
    return True


def key(qid):
    return BANK[qid]["answer"]


# ── Lesson numbers ───────────────────────────────────────────────────────────
# Device rate table.
assert len(F.DEVICE_RATES) == 8 and len(F.IO_LAYERS) == 3

# Polling example (ex-io-01 and the polling scene): wait 10 ms, poll every 0.5 ms,
# each poll 50 us.
wasted_us, npolls = F.polling_wasted_us(10.0, 0.5, 50.0)
assert npolls == 20 and wasted_us == 950.0
assert F.polls_needed(10.0, 0.5) == 20

# Disk geometry (ex-io-03): 7200 rpm, 32 sectors x 512 B, 5000 tracks.
close(F.revolution_ms(7200), 60_000 / 7200)
close(F.sector_time_ms(7200, 32) * 1000 / 512, 0.5086, 1e-3)   # byte time us
assert 5000 * 32 * 512 == 81_920_000

# GATE 2001-b-56 disk: 3000 rpm, 16 x 1 KB sectors.
d = F.pyq2001_disk()
assert d["revolution_ms"] == 20.0 and d["sector_time_ms"] == 1.25
close(d["byte_time_us"], 1.220703125)
assert d["capacity_bytes"] == 20 * 1000 * 16 * 1024
close(F.pyq2001_interrupt_pct(), 40.96, 0.01)      # lesson: ≈ 41 %
close(F.pyq2001_dma_pct(), 8.192, 0.01)            # lesson: ≈ 8.2 %
close(F.interrupt_cpu_percent(0.2, 0.5, 500 / 512), 71.68, 0.01)   # ex-io-04: ≈ 71.7 %
close(F.dma_cpu_holdup_percent(0.2, 500 / 512), 20.48, 0.01)       # ex-io-05: ≈ 20.5 %
assert F.dma_cpu_holdup_us(1024, 0.1) == 102.4     # ex-io-06: stolen per sector
close(F.interrupt_cpu_us(1024, 0.1, 0.4), 1024 * 0.5)              # per-byte ISR cost
close(F.interrupt_cpu_us(1024, 0.1, 0.4, per_byte=False), 1024 * 0.1 + 0.4)

# GATE 1997-b-74 buffering.
p = F.pyq1997_params()
close(F.pyq1997_transfer_ms(), 4.0)
ans = F.pyq1997_answers()
assert ans["a_unbuffered_s"] == 17.0
close(ans["b_single_buffer_s"], 14.003)
close(ans["c_blocked_bf2_s"], 9.006)
# Lesson examples ex-io-09..12 (500 records, 1000 B, access 5 ms, 200000 B/s, 2 ms).
close(F.record_transfer_ms(1000, 200_000.0), 5.0)
close(F.elapsed_unbuffered(500, 5.0, 5.0, 2.0) / 1000, 6.0)                    # ex-io-09
close(F.elapsed_single_buffer(500, 5.0, 5.0, 2.0) / 1000, 5.002)               # ex-io-10
close(F.elapsed_blocked(500, 4, 5.0, 5.0, 2.0) / 1000, 3.133)                   # ex-io-11
assert F.elapsed_unbuffered(100, 1.0, 1.0, 5.0) == 700.0                       # ex-io-12
close(F.elapsed_single_buffer(100, 1.0, 1.0, 5.0), 502.0)
close(F.elapsed_double_buffer(100, 1.0, 1.0, 5.0), 502.0)
close(F.elapsed_double_buffer(1000, 10.0, 4.0, 3.0), 14003.0)                  # 1997 data, 2 buffers (device-bound: same as one buffer)
assert F.blocking_factor(3200, 8192) == 2

# Spooling and cache (ex-io-14, ex-io-13).
assert F.spool_elapsed_ms([100, 50, 200], 10.0) == 3500.0
close(F.cache_avg_access_ms(0.8, 0.05, 8.0), 1.64)                             # ex-io-13
close(7 / 7.95, 0.8805, 1e-3)                                                  # ex-io-13 hit ratio
close(F.cache_avg_access_ms(0.9, 0.1, 10.0), 1.09)

# New worked examples ex-io-17..40 (every number in the lesson text).
w7, n7 = F.polling_wasted_us(7.0, 0.3, 40.0)                                   # ex-io-17
assert n7 == 24 and w7 == 920.0
assert F.polls_needed(5.0, 2.0) == 3                                           # ex-io-42/q42 style
close(F.interrupt_cpu_us(4096, 0.2, 0.5), 2867.2)                              # ex-io-19 byte-wise
close(F.interrupt_cpu_us(4096, 0.2, 0.5, per_byte=False), 819.7)               # ex-io-19 block-wise
b7200 = F.byte_time_us(512, F.sector_time_ms(7200, 32))                        # ex-io-20 / q16
close(b7200, 0.5086, 1e-3)
close(F.interrupt_cpu_percent(0.1, 0.3, b7200), 78.64, 0.01)                   # ex-io-20
b10000 = F.byte_time_us(1024, F.sector_time_ms(10000, 40))                     # ex-io-22
close(b10000, 0.1465, 1e-3)
close(F.interrupt_cpu_percent(0.05, 0.2, b10000), 170.67, 0.01)                # ex-io-22(a)
close(F.dma_cpu_holdup_percent(0.05, b10000), 34.13, 0.01)                     # ex-io-22(b)
assert F.dma_cpu_holdup_us(2048, 0.1) == 204.8                                 # ex-io-21
close(204.8 / (2048 * 1.220703125) * 100, 8.192, 1e-3)                         # ex-io-21 fraction
assert F.dma_cpu_holdup_us(4096, 0.25) == 1024.0                               # q24
close(F.elapsed_unbuffered(200, 8.0, 2.0, 4.0), 2800.0)                        # ex-io-30
close(F.elapsed_single_buffer(200, 8.0, 2.0, 4.0), 2004.0)                     # ex-io-30
close(F.elapsed_double_buffer(200, 8.0, 2.0, 4.0), 2004.0)                     # ex-io-30
assert F.elapsed_unbuffered(100, 3.0, 5.0, 10.0) == 1800.0                     # ex-io-12/q30
close(F.elapsed_single_buffer(100, 3.0, 5.0, 10.0), 1008.0)                    # ex-io-12/q31
close(F.elapsed_double_buffer(100, 3.0, 5.0, 10.0), 1008.0)                    # ex-io-12/q32
close(F.elapsed_blocked(1000, 4, 10.0, 4.0, 3.0) / 1000, 6.512)                # ex-io-31/q33
close(F.elapsed_blocked(1000, 2, 10.0, 4.0, 3.0, nbuf=2) / 1000, 9.006)        # q34
close(F.elapsed_blocked(500, 5, 5.0, 5.0, 2.0) / 1000, 3.01)                   # q35
close(F.cache_avg_access_ms(0.9, 0.1, 10.0), 1.09)                             # ex-io-32
close(F.cache_avg_access_ms(0.7, 0.2, 20.0), 6.14)                             # ex-io-34
close(8 / 9.9, 0.808, 1e-3)                                                    # ex-io-33 hit ratio
close((10.0 - 2.0) / (10.0 - 0.1), 0.8081, 1e-3)                               # q38 hit ratio
assert F.spool_elapsed_ms([25, 75, 50, 150], 4.0) == 1200.0                    # ex-io-35/q39
assert F.spool_elapsed_ms([500, 500], 8.0) == 8000.0                           # q40
w5, n5 = F.polling_wasted_us(5.0, 2.0, 100.0)                                   # q42
assert n5 == 3 and w5 == 200.0
# ex-io-29 LOOK movement: 22 then 5 from head 20.
assert (22 - 20) + (22 - 5) == 19 and (20 - 5) + (22 - 5) == 32

# ── PYQ keys ─────────────────────────────────────────────────────────────────
assert key("cse-1992-a-2-xii") == ["C"]            # line printer is the spooled device
assert key("cse-1997-a-22") == "B"                  # redirection: existing file as input
assert str(key("cse-1997-b-74-a")).startswith("17")            # 17 seconds
assert "14.003" in str(key("cse-1997-b-74-b"))                     # 14.003 s
assert "9.006" in str(key("cse-1997-b-74-c"))                      # 9.006 s
assert close(ans["a_unbuffered_s"], 17.0) and close(ans["b_single_buffer_s"], 14.003) \
    and close(ans["c_blocked_bf2_s"], 9.006)
assert key("cse-2001-a-22") == "D"                  # disk requires a device driver
assert "41" in str(key("cse-2001-b-56-c")) and close(F.pyq2001_interrupt_pct(), 40.96, 0.01)
assert "8.2" in str(key("cse-2001-b-56-d")) and close(F.pyq2001_dma_pct(), 8.192, 0.01)

# ── Practice answers ─────────────────────────────────────────────────────────
P = PRACTICE
assert P["nx-os-07-04-q01"]["answer"] == "C"
assert P["nx-os-07-04-q02"]["answer"] == "B"
assert F.sector_time_ms(6000, 20) * 1000 == P["nx-os-07-04-q03"]["answer"] == 500
assert P["nx-os-07-04-q04"]["answer"] == 35.0 and close(F.interrupt_cpu_percent(0.2, 0.5, 2.0), 35.0)
assert P["nx-os-07-04-q05"]["answer"] == 12.5 and close(F.dma_cpu_holdup_percent(0.25, 2.0), 12.5)
assert P["nx-os-07-04-q06"]["answer"] == 6.0 and close(F.elapsed_unbuffered(500, 5, 5, 2) / 1000, 6.0)
assert P["nx-os-07-04-q07"]["answer"] == 5.002 and close(F.elapsed_single_buffer(500, 5, 5, 2) / 1000, 5.002, 1e-9)
assert P["nx-os-07-04-q08"]["answer"] == 3.133 and close(F.elapsed_blocked(500, 4, 5, 5, 2) / 1000, 3.133, 1e-9)
assert P["nx-os-07-04-q09"]["answer"] == ["A", "D"]
assert P["nx-os-07-04-q10"]["answer"] == "B"
assert P["nx-os-07-04-q11"]["answer"] == "C"
assert P["nx-os-07-04-q12"]["answer"] == 1.64 and close(F.cache_avg_access_ms(0.8, 0.05, 8.0), 1.64)
assert P["nx-os-07-04-q13"]["answer"] == "B"
assert P["nx-os-07-04-q14"]["answer"] == ["A", "B", "D"]
# q15-q60: every key re-derived from the reference library.
assert P["nx-os-07-04-q15"]["answer"] == F.sector_time_ms(4800, 20) * 1000 == 625
b7200q = F.byte_time_us(512, F.sector_time_ms(7200, 32))
assert P["nx-os-07-04-q16"]["answer"][0] <= round(b7200q, 2) <= P["nx-os-07-04-q16"]["answer"][1]
b10000q = F.byte_time_us(1024, F.sector_time_ms(10000, 40))
assert P["nx-os-07-04-q17"]["answer"][0] <= round(b10000q, 3) <= P["nx-os-07-04-q17"]["answer"][1]
assert P["nx-os-07-04-q18"]["answer"] == 100 * (0.3 + 0.7) / 2.0 == 50.0
assert P["nx-os-07-04-q19"]["answer"] == 100 * 0.3 / 2.0 == 15.0
assert P["nx-os-07-04-q20"]["answer"][0] <= round(F.interrupt_cpu_percent(0.1, 0.3, b7200q), 1) <= P["nx-os-07-04-q20"]["answer"][1]
assert P["nx-os-07-04-q21"]["answer"][0] <= round(F.dma_cpu_holdup_percent(0.1, b7200q), 1) <= P["nx-os-07-04-q21"]["answer"][1]
assert P["nx-os-07-04-q22"]["answer"] == 20.0 and close(100 * (0.2 + 0.1) / 1.5, 20.0)
assert P["nx-os-07-04-q23"]["answer"] == F.dma_cpu_holdup_us(2048, 0.1) == 204.8
assert P["nx-os-07-04-q24"]["answer"] == F.dma_cpu_holdup_us(4096, 0.25) == 1024
assert P["nx-os-07-04-q25"]["answer"] == F.interrupt_cpu_us(1024, 0.1, 0.4) == 512
assert P["nx-os-07-04-q26"]["answer"] == 102.8 and close(F.interrupt_cpu_us(1024, 0.1, 0.4, per_byte=False), 102.8)
assert P["nx-os-07-04-q27"]["answer"] == F.elapsed_unbuffered(200, 8, 2, 4) / 1000 == 2.8
assert P["nx-os-07-04-q28"]["answer"] == F.elapsed_single_buffer(200, 8, 2, 4) / 1000 == 2.004
assert P["nx-os-07-04-q29"]["answer"] == F.elapsed_double_buffer(200, 8, 2, 4) / 1000 == 2.004
assert P["nx-os-07-04-q30"]["answer"] == F.elapsed_unbuffered(100, 3, 5, 10) == 1800
assert P["nx-os-07-04-q31"]["answer"] == F.elapsed_single_buffer(100, 3, 5, 10) == 1008
assert P["nx-os-07-04-q32"]["answer"] == F.elapsed_double_buffer(100, 3, 5, 10) == 1008
assert P["nx-os-07-04-q33"]["answer"] == F.elapsed_blocked(1000, 4, 10, 4, 3) / 1000 == 6.512
assert P["nx-os-07-04-q34"]["answer"] == F.elapsed_blocked(1000, 2, 10, 4, 3, nbuf=2) / 1000 == 9.006
assert P["nx-os-07-04-q35"]["answer"] == F.elapsed_blocked(500, 5, 5, 5, 2) / 1000 == 3.01
assert P["nx-os-07-04-q36"]["answer"] == 1.09 and close(F.cache_avg_access_ms(0.9, 0.1, 10.0), 1.09)
assert P["nx-os-07-04-q37"]["answer"] == 6.14 and close(F.cache_avg_access_ms(0.7, 0.2, 20.0), 6.14)
h38 = (10.0 - 2.0) / (10.0 - 0.1)
assert P["nx-os-07-04-q38"]["answer"][0] <= round(h38, 2) <= P["nx-os-07-04-q38"]["answer"][1]
assert P["nx-os-07-04-q39"]["answer"] == F.spool_elapsed_ms([25, 75, 50, 150], 4.0) == 1200
assert P["nx-os-07-04-q40"]["answer"] == F.spool_elapsed_ms([500, 500], 8.0) == 8000
assert P["nx-os-07-04-q41"]["answer"] == F.polling_wasted_us(7.0, 0.3, 40.0)[0] == 920
assert P["nx-os-07-04-q42"]["answer"] == F.polling_wasted_us(5.0, 2.0, 100.0)[0] == 200
for qid, ans in [("nx-os-07-04-q43", "A"), ("nx-os-07-04-q44", "B"), ("nx-os-07-04-q45", "B"),
                 ("nx-os-07-04-q47", "B"), ("nx-os-07-04-q48", "B"), ("nx-os-07-04-q50", "B"),
                 ("nx-os-07-04-q51", "B"), ("nx-os-07-04-q53", "B"), ("nx-os-07-04-q54", "B"),
                 ("nx-os-07-04-q56", "B"), ("nx-os-07-04-q57", "A"), ("nx-os-07-04-q59", "A")]:
    assert P[qid]["answer"] == ans, qid
for qid, ans in [("nx-os-07-04-q46", ["A", "B", "D"]), ("nx-os-07-04-q49", ["A", "D"]),
                 ("nx-os-07-04-q52", ["A", "B", "C"]), ("nx-os-07-04-q55", ["A", "B", "C"]),
                 ("nx-os-07-04-q58", ["A", "C"]), ("nx-os-07-04-q60", ["A", "C"])]:
    assert P[qid]["answer"] == ans, qid
for q in P.values():
    assert q["blocks"] and q["solution"] and q["common_wrong"] and q["concept"], q["id"]
    # every block named by a practice question exists in the lesson
    ids = set(re.findall(r"\{#([a-z0-9-]+)", LESSON))
    for b in q["blocks"]:
        assert b in ids, f"{q['id']}: block {b} not in lesson"
    # NAT answers are numbers/ranges, never strings; MCQ/MSQ wrong answers are letters != key
    if q["type"] == "NAT":
        a = q["answer"]
        assert isinstance(a, (int, float)) or (isinstance(a, list) and len(a) == 2), q["id"]
    else:
        key = set([q["answer"]] if isinstance(q["answer"], str) else q["answer"])
        for w in q["common_wrong"]:
            wrong = set([w["answer"]] if isinstance(w["answer"], str) else w["answer"])
            assert wrong <= set("ABCD") and wrong != key, q["id"]

# ── Lesson structure: scenes, examples, practice embeds ─────────────────────
scenes = sorted(set(re.findall(r':::viz\{[^}]*spec="((?!os-story-)[^"]+)"', LESSON)))
assert len(scenes) >= 6, f"only {len(scenes)} viz scenes"
assert set(scenes) <= set(viz.SCENES), scenes
ex_blocks = re.findall(r"^::::example\{#([a-z0-9-]+)[^}]*\}\n(.*?)^::::\n", LESSON, re.S | re.M)
assert len(ex_blocks) >= 30, f"only {len(ex_blocks)} examples"
for ex_id, body in ex_blocks:
    steps = re.findall(r'^:::step\{why="([^"]+)"\}', body, re.M)
    assert len(steps) >= 2, f"{ex_id}: only {len(steps)} steps"
    assert re.search(r"^:::answer\n", body, re.M), f"{ex_id}: no final :::answer"
# >= 4 examples in every ## section that contains examples
section, counts = None, {}
for line in LESSON.splitlines():
    if line.startswith("## "):
        section = line
    m = re.match(r"^::::example\{#", line)
    if m and section:
        counts[section] = counts.get(section, 0) + 1
for sec, n in counts.items():
    assert n >= 4, f"section {sec!r} has only {n} examples"
embedded = set(re.findall(r':::practice\{id="(nx-os-07-04-q\d+)"', LESSON))
assert embedded == set(P), (sorted(set(P) - embedded), sorted(embedded - set(P)))
pyqs = re.findall(r':::pyq\{id="([^"]+)"', LESSON)
assert len(pyqs) == 8 and len(set(pyqs)) == 8

# ── The POSIX programs ───────────────────────────────────────────────────────
blocks = re.findall(r"```c\n(.*?)```", LESSON, re.S)
outputs = re.findall(r"```text\n(.*?)```", LESSON, re.S)
assert len(blocks) == 3 and len(outputs) == 3, (len(blocks), len(outputs))
if shutil.which("gcc") and sys.platform.startswith("linux"):
    with tempfile.TemporaryDirectory() as td:
        for i, (src, want) in enumerate(zip(blocks, outputs)):
            spath = pathlib.Path(td, f"prog{i}.c")
            exe = pathlib.Path(td, f"prog{i}")
            spath.write_text(src)
            subprocess.run(["gcc", "-Wall", "-Werror", "-o", str(exe), str(spath)], check=True)
            out = subprocess.run([str(exe)], cwd=td, check=True,
                                 capture_output=True, text=True).stdout
            assert out == want, (i, out, want)
else:
    print("ch7_l04_io-systems: gcc not found, POSIX programs not compiled")

# ── Scenes are current ───────────────────────────────────────────────────────
for name, fn in viz.SCENES.items():
    viz.F.save_viz(name, fn())

print("ch7_l04_io-systems: ok")
