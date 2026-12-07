"""Reference library for OS Chapter 7, Lesson 4 (I/O systems and drivers).

Every number, table and trace the lesson shows is computed here, and the check
content/gate-notes/_checks/os/ch7_l04_io-systems.py re-derives them (plus the
PYQ keys and the practice answers) from this file.

    python3 content/gate-notes/_checks/os/oslib_c7_04.py        # self-test
"""
import json
import math
import pathlib
import sys
import sys as _sys, pathlib as _pl
_sys.path.insert(0, str(_pl.Path(__file__).resolve().parent.parent))
from _tidy import tidy  # noqa: E402  (float noise out of figure JSON)

ROOT = pathlib.Path(__file__).resolve().parents[4]
VIZ = ROOT / "content" / "gate-notes" / "os" / "viz"


def save_viz(name, spec):
    """Write a generated scene. Without --write, only check that the file on
    disk is current."""
    path = VIZ / f"{name}.json"
    text = tidy(json.dumps(spec, indent=1, ensure_ascii=False)) + "\n"
    if path.exists() and path.read_text() == text:
        return path
    assert "--write" in sys.argv, f"{path.name} is stale or missing: re-run this generator with --write"
    VIZ.mkdir(parents=True, exist_ok=True)
    path.write_text(text)
    return path


def fmt(x):
    """Format a number the way the lesson prints it."""
    f = float(x)
    if f == int(f):
        return str(int(f))
    return f"{f:.4g}"


# ── I/O hardware: device data rates ──────────────────────────────────────────
# (device, typical data rate) — our own rounded figures, in the spirit of the
# tables in Tanenbaum 4e §5.1.1 and Silberschatz 10e ch. 12.1.
DEVICE_RATES = [
    ("keyboard", "10 B/s (a fast typist)"),
    ("mouse", "100 B/s"),
    ("line printer (old)", "1 KB/s"),
    ("laser printer", "100 KB/s – 1 MB/s"),
    ("USB 2.0", "60 MB/s"),
    ("SATA disk", "300–600 MB/s"),
    ("network (1 Gbit LAN)", "125 MB/s"),
    ("graphics display", "1 GB/s and up"),
]

# The three layers between the CPU and a physical device.
IO_LAYERS = [
    ("device", "the mechanical/electronic part: platters, heads, keys, paper"),
    ("device controller (adapter)", "the chip on the device that runs the command: registers (data, status, control) plus a small local buffer"),
    ("bus + CPU/memory", "the path the data travels; the CPU talks to the controller's registers, never to the device directly"),
]

# ── Polling (busy-wait) ──────────────────────────────────────────────────────
def polling_cpu_percent():
    """While polling, the CPU spends 100 % of its time asking 'ready yet?'."""
    return 100.0


def polls_needed(wait_ms, poll_interval_ms):
    """How many times the CPU asks during a wait of wait_ms."""
    assert poll_interval_ms > 0
    return math.ceil(wait_ms / poll_interval_ms)


def polling_wasted_us(wait_ms, poll_interval_ms, poll_cost_us):
    """Total CPU time burned on polls that find 'not ready' (the last poll finds
    it ready and does useful work)."""
    n = polls_needed(wait_ms, poll_interval_ms)
    return (n - 1) * poll_cost_us, n


# ── Disk geometry and per-byte times (GATE 2001-b-56 model) ──────────────────
def revolution_ms(rpm):
    return 60_000.0 / rpm


def sector_time_ms(rpm, sectors_per_track):
    return revolution_ms(rpm) / sectors_per_track


def byte_time_us(sector_bytes, sector_ms):
    """Time for the head to pass over one byte: sector time / sector bytes."""
    return sector_ms * 1000.0 / sector_bytes


def disk_model(surfaces, tracks, sectors, sector_bytes, rpm):
    """The GATE 2001-b-56 disk."""
    return {
        "surfaces": surfaces,
        "tracks_per_surface": tracks,
        "sectors_per_track": sectors,
        "sector_bytes": sector_bytes,
        "rpm": rpm,
        "revolution_ms": revolution_ms(rpm),
        "sector_time_ms": sector_time_ms(rpm, sectors),
        "byte_time_us": byte_time_us(sector_bytes, sector_time_ms(rpm, sectors)),
        "capacity_bytes": surfaces * tracks * sectors * sector_bytes,
    }


# ── Interrupt-driven vs DMA, per-byte (GATE 2001-b-56 c/d) ───────────────────
def interrupt_cpu_us_per_byte(mem_us_per_byte, interrupt_overhead_us):
    """Each byte moved by the CPU inside the ISR: memory cycle + interrupt cost."""
    return mem_us_per_byte + interrupt_overhead_us


def interrupt_cpu_percent(mem_us_per_byte, interrupt_overhead_us, byte_time_us_):
    """Fraction of wall-clock time the CPU spends on byte-wise interrupt I/O."""
    cpu = interrupt_cpu_us_per_byte(mem_us_per_byte, interrupt_overhead_us)
    return 100.0 * cpu / byte_time_us_


def dma_cpu_holdup_percent(mem_us_per_byte, byte_time_us_):
    """Cycle-stealing DMA: for each byte the DMA steals one memory cycle, so the
    CPU is held up only for the memory transfer itself (requests always granted)."""
    return 100.0 * mem_us_per_byte / byte_time_us_


def dma_cpu_holdup_us(block_bytes, mem_us_per_byte):
    """Total time the CPU is held up while the DMA moves a whole block."""
    return block_bytes * mem_us_per_byte


def interrupt_cpu_us(block_bytes, mem_us_per_byte, interrupt_overhead_us, per_byte=True):
    """CPU time for interrupt-driven transfer of a block: per byte (GATE 2001
    style) or one interrupt per block plus memory time per byte."""
    if per_byte:
        return block_bytes * (mem_us_per_byte + interrupt_overhead_us)
    return block_bytes * mem_us_per_byte + interrupt_overhead_us


# ── Buffering and blocking factor (GATE 1997-b-74 model) ─────────────────────
def record_transfer_ms(record_bytes, rate_bytes_per_s):
    return record_bytes / rate_bytes_per_s * 1000.0


def elapsed_unbuffered(n, access_ms, transfer_ms, process_ms):
    """No buffering: every record pays access + transfer + processing, serially."""
    return n * (access_ms + transfer_ms + process_ms)


def elapsed_single_buffer(n, access_ms, transfer_ms, process_ms):
    """One buffer, read-ahead: the device reads record i+1 while the CPU processes
    record i. The copy from buffer to a local variable is negligible (as the
    question states). First read is unoverlapped, the last process is unoverlapped."""
    step = access_ms + transfer_ms
    return step + (n - 1) * max(step, process_ms) + process_ms


def simulate_buffers(n, read_ms, process_ms, nbuf):
    """Event-by-event timeline of a device reading n items into nbuf buffers while the
    CPU processes them in order. A buffer is free again once the CPU has copied its
    item out (the copy is negligible, as GATE questions state), i.e. when processing
    of that item starts. Returns the time the last item finishes processing."""
    device_free = 0.0
    buf_free = [0.0] * nbuf          # when each buffer can take the next read
    cpu_free = 0.0
    for i in range(n):
        b = i % nbuf
        start_read = max(device_free, buf_free[b])
        done_read = start_read + read_ms
        device_free = done_read
        start_proc = max(done_read, cpu_free)
        buf_free[b] = start_proc     # copied out: the buffer can be refilled
        cpu_free = start_proc + process_ms
    return cpu_free


def elapsed_double_buffer(n, access_ms, transfer_ms, process_ms):
    """Two buffers: the device reads into one while the CPU works on the other.
    Simulated event by event; the last item still needs its processing after it
    arrives, so a device-bound run takes n(a+t) + p, not n(a+t)."""
    return simulate_buffers(n, access_ms + transfer_ms, process_ms, 2)


def elapsed_blocked(n, blocking_factor, access_ms, record_transfer_ms, process_ms, nbuf=1):
    """Records packed blocking_factor per block; each block read costs one access
    plus the transfer of all its records."""
    assert n % blocking_factor == 0, "lesson examples use n divisible by bf"
    blocks = n // blocking_factor
    block_transfer = blocking_factor * record_transfer_ms
    step = access_ms + block_transfer
    if nbuf == 1:
        last_process = blocking_factor * process_ms
        return step + (blocks - 1) * max(step, blocking_factor * process_ms) + last_process
    if nbuf == 2:
        return simulate_buffers(blocks, step, blocking_factor * process_ms, 2)
    return blocks * (step + blocking_factor * process_ms)


def blocking_factor(record_bytes, block_bytes):
    """How many records fit in one block."""
    return block_bytes // record_bytes


# ── Spooling ─────────────────────────────────────────────────────────────────
def spool_elapsed_ms(jobs_pages, print_ms_per_page, disk_write_ms_per_page=0.0):
    """A spooled printer: every job's pages are first written to the spool area
    on disk (fast), then printed one at a time. Total wall time from the first
    submit to the last page out."""
    total_pages = sum(jobs_pages)
    return total_pages * (print_ms_per_page + disk_write_ms_per_page)


def spool_speedup(print_ms_per_page, disk_write_ms_per_page):
    """How much faster the submit returns when output is spooled to disk first."""
    return print_ms_per_page / disk_write_ms_per_page


# ── Disk-block cache ─────────────────────────────────────────────────────────
def cache_avg_access_ms(hit_ratio, mem_ms, disk_ms):
    """EMAT of a block cache: hit ratio x memory latency + miss x disk access."""
    return hit_ratio * mem_ms + (1 - hit_ratio) * disk_ms


# ── GATE 2001-b-56: the full worked disk ──────────────────────────────────────
def pyq2001_disk():
    return disk_model(surfaces=20, tracks=1000, sectors=16, sector_bytes=1024, rpm=3000)


def pyq2001_interrupt_pct():
    d = pyq2001_disk()
    return interrupt_cpu_percent(0.1, 0.4, d["byte_time_us"])


def pyq2001_dma_pct():
    d = pyq2001_disk()
    return dma_cpu_holdup_percent(0.1, d["byte_time_us"])


# ── GATE 1997-b-74: the full worked buffering problem ────────────────────────
def pyq1997_params():
    return {"n": 1000, "record_bytes": 3200, "access_ms": 10.0,
            "rate": 800_000.0, "process_ms": 3.0}


def pyq1997_transfer_ms():
    p = pyq1997_params()
    return record_transfer_ms(p["record_bytes"], p["rate"])


def pyq1997_answers():
    p = pyq1997_params()
    t = pyq1997_transfer_ms()
    return {
        "a_unbuffered_s": elapsed_unbuffered(p["n"], p["access_ms"], t, p["process_ms"]) / 1000.0,
        "b_single_buffer_s": elapsed_single_buffer(p["n"], p["access_ms"], t, p["process_ms"]) / 1000.0,
        "c_blocked_bf2_s": elapsed_blocked(p["n"], 2, p["access_ms"], t, p["process_ms"]) / 1000.0,
    }


# ── Self-test ────────────────────────────────────────────────────────────────
if __name__ == "__main__":
    d = pyq2001_disk()
    assert abs(d["revolution_ms"] - 20.0) < 1e-9
    assert abs(d["sector_time_ms"] - 1.25) < 1e-9
    assert abs(d["byte_time_us"] - 1.220703125) < 1e-9
    assert d["capacity_bytes"] == 20 * 1000 * 16 * 1024
    assert abs(pyq2001_interrupt_pct() - 40.96) < 0.01      # ≈ 41 %
    assert abs(pyq2001_dma_pct() - 8.192) < 0.01             # ≈ 8.2 %
    assert abs(pyq2001_interrupt_pct() - 100 * 0.5 / 1.220703125) < 1e-9
    assert abs(pyq2001_dma_pct() - 100 * 0.1 / 1.220703125) < 1e-9

    assert abs(pyq1997_transfer_ms() - 4.0) < 1e-9
    ans = pyq1997_answers()
    assert ans["a_unbuffered_s"] == 17.0
    assert abs(ans["b_single_buffer_s"] - 14.003) < 1e-9
    assert abs(ans["c_blocked_bf2_s"] - 9.006) < 1e-9

    w, n = polling_wasted_us(10.0, 0.5, 2.0)
    assert n == 20 and w == 19 * 2.0
    assert polls_needed(10.0, 0.5) == 20

    assert blocking_factor(3200, 8192) == 2
    assert elapsed_double_buffer(1000, 10.0, 4.0, 3.0) == 14003.0
    assert elapsed_blocked(1000, 2, 10.0, 4.0, 3.0, nbuf=2) == 9006.0
    assert spool_elapsed_ms([100, 50, 200], 10.0) == 3500.0
    assert abs(cache_avg_access_ms(0.9, 0.1, 10.0) - 1.09) < 1e-9
    print("oslib_c7_04: ok")
