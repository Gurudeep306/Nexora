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
    (ROOT / "content/gate-notes/os/07-files-disks-io/practice.json").read_text())}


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
close(F.elapsed_double_buffer(1000, 10.0, 4.0, 3.0), 14000.0)                  # 1997(b), 2 buffers
assert F.blocking_factor(3200, 8192) == 2

# Spooling and cache (ex-io-14, ex-io-13).
assert F.spool_elapsed_ms([100, 50, 200], 10.0) == 3500.0
close(F.cache_avg_access_ms(0.8, 0.05, 8.0), 1.64)                             # ex-io-13
close(7 / 7.95, 0.8805, 1e-3)                                                  # ex-io-13 hit ratio
close(F.cache_avg_access_ms(0.9, 0.1, 10.0), 1.09)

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
for q in P.values():
    if q["id"].startswith("nx-os-07-04-"):
        assert q["blocks"] and q["solution"] and q["common_wrong"] and q["concept"], q["id"]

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
