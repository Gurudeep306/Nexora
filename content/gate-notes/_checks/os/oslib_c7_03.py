"""Reference library for OS Chapter 7, Lesson 3 (disk structure and disk
scheduling: geometry, seek / rotational / transfer time, CHS addressing, and
the FCFS, SSTF, SCAN, C-SCAN, LOOK and C-LOOK arm schedulers).

Every number, table and trace the lesson shows is computed here, and the check
content/gate-notes/_checks/os/ch7_l03_disk-scheduling.py re-derives them (plus
the PYQ keys and the practice answers) from this file.

    python3 content/gate-notes/_checks/os/oslib_c7_03.py        # self-test
"""
import json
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


# ── Disk geometry and timing ─────────────────────────────────────────────────
def rotation_time_ms(rpm):
    """Time for one full revolution, in milliseconds."""
    assert rpm > 0
    return 60_000.0 / rpm


def avg_rotational_latency_ms(rpm):
    """Average wait for the wanted sector to come under the head: half a
    revolution, because on average the sector is half a turn away."""
    return rotation_time_ms(rpm) / 2.0


def transfer_rate_bps(rpm, bits_per_track):
    """Bits per second: the whole track passes under the head once per
    revolution."""
    return bits_per_track * rpm / 60.0


def bytes_per_revolution(sectors_per_track, sector_bytes):
    return sectors_per_track * sector_bytes


def transfer_rate_Bps(rpm, sectors_per_track, sector_bytes):
    """Bytes per second (the disk's data transfer rate)."""
    return bytes_per_revolution(sectors_per_track, sector_bytes) * rpm / 60.0


def transfer_time_ms(nbytes, rpm, sectors_per_track, sector_bytes):
    """Time the head spends actually reading nbytes once on the right track."""
    return 1000.0 * nbytes / transfer_rate_Bps(rpm, sectors_per_track, sector_bytes)


def sector_time_ms(rpm, sectors_per_track):
    """Time for one sector to pass under the head."""
    return rotation_time_ms(rpm) / sectors_per_track


def disk_access_time_ms(seek_ms, rpm, nbytes, sectors_per_track, sector_bytes):
    """seek + average rotational latency + transfer."""
    return seek_ms + avg_rotational_latency_ms(rpm) + transfer_time_ms(
        nbytes, rpm, sectors_per_track, sector_bytes)


def tracks_per_surface(outer_diameter_cm, inner_diameter_cm, inter_track_mm):
    """Usable radial span in mm divided by the inter-track gap."""
    span_mm = (outer_diameter_cm - inner_diameter_cm) / 2.0 * 10.0
    return int(round(span_mm / inter_track_mm))


def capacity_bytes(surfaces, tracks_per_surface_, sectors_per_track, sector_bytes,
                   overhead_per_sector=0):
    """Total bytes the surfaces hold; formatting overhead is per sector."""
    return surfaces * tracks_per_surface_ * sectors_per_track * (sector_bytes - overhead_per_sector)


def unformatted_capacity_bytes(surfaces, tracks_per_surface_, sectors_per_track, sector_bytes):
    return capacity_bytes(surfaces, tracks_per_surface_, sectors_per_track,
                          sector_bytes, 0)


def effective_transfer_rate_Bps(rpm, sectors_per_track, sector_bytes, overhead_per_sector=0):
    """Bytes per second of USER data after formatting overhead: one formatted
    track passes per revolution."""
    return sectors_per_track * (sector_bytes - overhead_per_sector) * rpm / 60.0


# ── CHS addressing ───────────────────────────────────────────────────────────
def linear_block(c, t, s, tracks_per_cyl, sectors_per_track):
    """Cylinder/track/sector -> linear block number (0-based, sectors numbered
    from 0): blocks are numbered cylinder by cylinder, then track, then sector."""
    assert 0 <= t < tracks_per_cyl and 0 <= s < sectors_per_track
    return (c * tracks_per_cyl + t) * sectors_per_track + s


def chs_of(n, tracks_per_cyl, sectors_per_track):
    """Linear block number -> (cylinder, track, sector)."""
    assert n >= 0
    per_cyl = tracks_per_cyl * sectors_per_track
    c = n // per_cyl
    rem = n % per_cyl
    return c, rem // sectors_per_track, rem % sectors_per_track


def record_chs(n, c0, t0, s0, tracks_per_cyl, sectors_per_track):
    """GATE 1998-b-77-b: a contiguous file starts at (c0, t0, s0) and record n
    (record length = sector length) sits at block N = linear(c0,t0,s0) + n."""
    return chs_of(linear_block(c0, t0, s0, tracks_per_cyl, sectors_per_track) + n,
                  tracks_per_cyl, sectors_per_track)


# ── Floppy-style sequential read ─────────────────────────────────────────────
def floppy_read_ms(n_sectors, start_sector, sectors_per_track, sides, rpm, step_ms):
    """GATE 1998-b-69: read n_sectors starting at start_sector (1-based) of the
    current track, sides on the same cylinder switched electronically (free),
    each track-to-track step costs step_ms. Returns (total_ms, track_steps).

    Time = average initial rotational latency + one sector-time per sector
    + step_ms per track-to-track move.
    """
    assert 1 <= start_sector <= sectors_per_track
    rev = rotation_time_ms(rpm)
    sec = sector_time_ms(rpm, sectors_per_track)
    remaining = n_sectors
    # first pass over the current side, from start_sector to the end
    first = min(remaining, sectors_per_track - start_sector + 1)
    remaining -= first
    track = 0          # current track index
    steps = 0
    side = 0
    while remaining > 0:
        if side + 1 < sides:
            side += 1          # switch head on the same track: free
        else:
            side = 0
            track += 1         # move one track out: costs step_ms
            steps += 1
        take = min(remaining, sectors_per_track)
        remaining -= take
    return avg_rotational_latency_ms(rpm) + n_sectors * sec + steps * step_ms, steps


# ── Disk arm scheduling ──────────────────────────────────────────────────────
def _res(order, head, path=None):
    path = path if path is not None else [head] + list(order)
    total = sum(abs(b - a) for a, b in zip(path, path[1:]))
    return {"order": list(order), "path": list(path), "total": total}


def fcfs(head, queue):
    """First come first served: serve the queue in arrival order."""
    return _res(queue, head)


def sstf(head, queue):
    """Shortest seek time first: always the pending request nearest the head.
    Ties broken by the earlier position in the queue."""
    pending = list(queue)
    cur = head
    order = []
    while pending:
        nxt = min(range(len(pending)), key=lambda i: (abs(pending[i] - cur), i))
        order.append(pending.pop(nxt))
        cur = order[-1]
    return _res(order, head)


def _split(queue, head):
    low = sorted(q for q in queue if q < head)
    high = sorted(q for q in queue if q >= head)
    return low, high


def scan(head, queue, ncyl, up=True, sweep_end=None):
    """SCAN (elevator): sweep to the end of the disk servicing on the way,
    then reverse and sweep back servicing on the way down. sweep_end defaults
    to the last cylinder (ncyl - 1); a question may fix it (GATE 2015-1-cs-30
    says 'towards 100' on a 0..99 disk and the accepted key sweeps to 100)."""
    assert ncyl > 1
    end_hi = ncyl - 1 if sweep_end is None else sweep_end
    low, high = _split(queue, head)
    if up:
        order = high + sorted(low, reverse=True)
        path = [head] + high
        if end_hi > max([head] + high):
            path = path + [end_hi]
        path = path + sorted(low, reverse=True)
        total = (end_hi - head) + ((end_hi - min(low)) if low else 0)
    else:
        order = sorted(low, reverse=True) + sorted(high)
        path = [head] + sorted(low, reverse=True)
        if 0 < min([head] + low):
            path = path + [0]
        path = path + sorted(high)
        total = (head - 0) + ((max(high) - 0) if high else 0)
    r = _res(order, head, path)
    r["total"] = total
    return r


def cscan(head, queue, ncyl, up=True):
    """C-SCAN: sweep in one direction only, servicing on the way; at the end,
    jump (counted) to the other end and sweep again in the same direction."""
    end_hi = ncyl - 1
    low, high = _split(queue, head)
    if up:
        order = high + sorted(low)
        path = [head] + high + [end_hi] + ([0] + sorted(low) if low else [])
        total = (end_hi - head) + ((end_hi - 0) + max(low) if low else 0)
    else:
        order = sorted(low, reverse=True) + sorted(high, reverse=True)
        path = [head] + sorted(low, reverse=True) + [0] + ([end_hi] + sorted(high, reverse=True) if high else [])
        total = (head - 0) + ((end_hi - 0) + (end_hi - min(high)) if high else 0)
    r = _res(order, head, path)
    r["total"] = total
    return r


def look(head, queue, up=True):
    """LOOK: like SCAN but the arm reverses at the LAST REQUEST in the current
    direction, not at the disk end."""
    low, high = _split(queue, head)
    if up:
        order = high + sorted(low, reverse=True)
    else:
        order = sorted(low, reverse=True) + sorted(high)
    return _res(order, head)


def clook(head, queue, up=True):
    """C-LOOK: like C-SCAN but the return jump goes to the lowest request, not
    to cylinder 0."""
    low, high = _split(queue, head)
    if up:
        order = high + sorted(low)
        hi_end = max(high) if high else head
        lo_end = min(low) if low else head
        total = (hi_end - head) + (hi_end - lo_end) + ((max(low) - lo_end) if low else 0)
        path = [head] + high + sorted(low)
    else:
        order = sorted(low, reverse=True) + sorted(high, reverse=True)
        lo_end = min(low) if low else head
        hi_end = max(high) if high else head
        total = (head - lo_end) + (hi_end - lo_end) + ((hi_end - min(high)) if high else 0)
        path = [head] + sorted(low, reverse=True) + sorted(high, reverse=True)
    r = _res(order, head, path)
    r["total"] = total
    return r


def direction_changes(prev, head, order):
    """IT-2004-it-62 convention: count a direction change whenever two
    consecutive moves differ, counting the move INTO the current head position
    (prev -> head) as the first move."""
    pts = [prev, head] + list(order)
    changes = 0
    for a, b, c in zip(pts, pts[1:], pts[2:]):
        d1, d2 = b - a, c - b
        if d1 != 0 and d2 != 0 and (d1 > 0) != (d2 > 0):
            changes += 1
    return changes


def sstf_power_mw(movement, reversals, mw_per_100_cyl=20.0, mw_per_reversal=15.0):
    """GATE 2018-cs-53: power = movement/100 * 20 mW + reversals * 15 mW."""
    return movement / 100.0 * mw_per_100_cyl + reversals * mw_per_reversal


def sstf_with_arrival(head, queue, arrives_after):
    """SSTF with one new request arriving right after the k-th service
    (arrives_after = (k, [tracks])): shows starvation — the arm keeps turning
    back to the new nearer request. Returns the result dict."""
    pending = list(queue)
    cur = head
    order = []
    k, new = arrives_after
    while pending:
        nxt = min(range(len(pending)), key=lambda i: (abs(pending[i] - cur), i))
        order.append(pending.pop(nxt))
        cur = order[-1]
        if len(order) == k:
            pending.extend(new)
    return _res(order, head)


# ── PYQ re-derivations (keys re-checked in ch7_l03_disk-scheduling.py) ───────
RUNNING = {"head": 50, "queue": [45, 20, 90, 10, 50, 60, 80, 25, 70], "ncyl": 100}


def pyq1993():
    """cse-1993-ii-a-6-7: 200 tracks/surface, 2400 rpm, 62500 bits/track.
    Average latency P = 12.5 ms; transfer rate Q = 2.5e6 bits/s."""
    return {"P_ms": avg_rotational_latency_ms(2400),
            "Q_bps": transfer_rate_bps(2400, 62500)}


def pyq1995_62():
    """cse-1995-b-62-a/b: 8 surfaces, 12 cm outer / 4 cm inner, 0.1 mm
    inter-track, 20 sectors of 4000 B, 96 B overhead. 400 tracks/surface;
    unformatted 256,000,000 B; formatted 249,856,000 B; at 3600 rpm the
    effective rate is 4,684,800 B/s."""
    tr = tracks_per_surface(12, 4, 0.1)
    return {"tracks": tr,
            "unformatted": unformatted_capacity_bytes(8, tr, 20, 4000),
            "formatted": capacity_bytes(8, tr, 20, 4000, 96),
            "rate_Bps": effective_transfer_rate_Bps(3600, 20, 4000, 96)}


def pyq1995_68():
    """cse-1995-b-68: head 55, queue 10,70,75,23,65 (0..99). FCFS 204, SSTF 85."""
    return {"fcfs": fcfs(55, [10, 70, 75, 23, 65]),
            "sstf": sstf(55, [10, 70, 75, 23, 65])}


def pyq1998_69():
    """cse-1998-b-69: 300 RPM, 8 sectors/track, 2 sides, step 8 ms, first
    sector 3 of track 10, 35 sectors: 100 + 35*25 + 2*8 = 991 ms."""
    t, steps = floppy_read_ms(35, 3, 8, 2, 300, 8)
    return {"ms": t, "steps": steps,
            "latency": avg_rotational_latency_ms(300),
            "read": 35 * sector_time_ms(300, 8),
            "seek": steps * 8}


def pyq1998_77b():
    """cse-1998-b-77-b: N = (c_L*t + t_L)*s + s_L + n; cylinder = N//(t*s),
    track = (N mod t*s)//s, sector = N mod s."""
    t, s = 4, 8
    n = record_chs(10, 2, 1, 3, t, s)
    N = linear_block(2, 1, 3, t, s) + 10
    return {"N": N, "chs": n,
            "check": chs_of(N, t, s) == n}


def pyq2001_56():
    """cse-2001-b-56-a/b: 20 surfaces, 1000 tracks, 16 sectors of 1 KiB,
    3000 rpm. Capacity 320,000 KiB; rate 16 KiB/rev * 50 rev/s = 800 KiB/s."""
    return {"cap_B": capacity_bytes(20, 1000, 16, 1024),
            "cap_KiB": capacity_bytes(20, 1000, 16, 1024) // 1024,
            "rate_Bps": transfer_rate_Bps(3000, 16, 1024),
            "rate_KiBps": transfer_rate_Bps(3000, 16, 1024) / 1024}


def pyq2001_68():
    """cse-2001-b-68-a/b: 100 tracks 0..99, 3000 rpm (20 ms/rev, 100 sectors,
    0.2 ms/track). (a) 'elevator' from 25 moving up over 32,7,45,5,10: the
    stored key reverses at the last request (45) — the LOOK reading — giving
    60 tracks = 12 ms. (b) worst case: all 100 requests at 99: 99*0.2 ms seek
    + 100*(20 ms rotation + 0.2 ms transfer) = 2039.8 ms."""
    a = look(25, [32, 7, 45, 5, 10], up=True)
    seek_worst = 99 * 0.2
    per = rotation_time_ms(3000) + sector_time_ms(3000, 100)
    return {"a_tracks": a["total"], "a_ms": a["total"] * 0.2,
            "b_ms": seek_worst + 100 * per, "per_req": per}


def pyq2009():
    """cse-2009-cs-31: head 50, queue 4,34,10,7,19,73,2,15,6,20, 1 ms/cylinder.
    SSTF total 119 -> 119 ms (option B)."""
    r = sstf(50, [4, 34, 10, 7, 19, 73, 2, 15, 6, 20])
    return {"order": r["order"], "total": r["total"], "ms": r["total"] * 1}


def pyq2014():
    """cse-2014-1-cs-19: head 100, queue 30,85,90,100,105,110,135,145 on
    0..200. SSTF order 100,105,110,90,...: 90 is serviced after 3 requests."""
    r = sstf(100, [30, 85, 90, 100, 105, 110, 135, 145])
    return {"order": r["order"], "idx90": r["order"].index(90),
            "after": r["order"].index(90)}


def pyq2015_30():
    """cse-2015-1-cs-30: head 50, queue 45,20,90,10,50,60,80,25,70 (0..99).
    SSTF = 130; SCAN 'towards 100' sweeps to cylinder 100 then back to 10:
    50 + 90 = 140; extra = 10."""
    s = sstf(50, RUNNING["queue"])
    sc = scan(50, RUNNING["queue"], 100, up=True, sweep_end=100)
    return {"sstf": s["total"], "scan": sc["total"], "diff": sc["total"] - s["total"],
            "sstf_order": s["order"]}


def pyq2015_48():
    """cse-2015-1-cs-48: seek 4 ms, 10000 rpm (6 ms/rev), 600 sectors of 512 B
    per track, 2000 sectors, every access needs a seek, avg latency half a
    revolution. 2000*4 + 2000*3 + 20 = 14020 ms."""
    seek = 2000 * 4
    lat = 2000 * avg_rotational_latency_ms(10000)
    tr = transfer_time_ms(2000 * 512, 10000, 600, 512)
    return {"seek": seek, "latency": lat, "transfer": tr, "total": seek + lat + tr}


def pyq2016():
    """cse-2016-1-cs-48: C-LOOK from 63 up over 47,38,121,191,87,11,92,10 on
    0..199: 63->191 (128) + jump 191->10 (181) + 10->47 (37) = 346."""
    r = clook(63, [47, 38, 121, 191, 87, 11, 92, 10], up=True)
    return {"order": r["order"], "total": r["total"]}


def pyq2018():
    """cse-2018-cs-53: SSTF from 80 over cylinders 72,134,20,86,116,16.
    Order 86,72,116,134,20,16: movement 200, reversals 3 -> 40 + 45 = 85 mW."""
    cyls = [72, 134, 20, 86, 116, 16]
    r = sstf(80, cyls)
    rev = direction_changes(80, 80, r["order"])
    # the head starts at 80; count reversals along the serviced path only
    pts = [80] + r["order"]
    rev = 0
    for a, b, c in zip(pts, pts[1:], pts[2:]):
        d1, d2 = b - a, c - b
        if d1 and d2 and (d1 > 0) != (d2 > 0):
            rev += 1
    return {"order": r["order"], "move": r["total"], "reversals": rev,
            "mW": sstf_power_mw(r["total"], rev)}


def pyq2020():
    """cse-2020-cs-35: head 100, SSTF over 155,85,110,30,115. Order 110,115,85,
    30,155. Q(85) is serviced BEFORE S(30), so statement B is FALSE."""
    r = sstf(100, [155, 85, 110, 30, 115])
    o = r["order"]
    return {"order": o,
            "B_false": o.index(85) < o.index(30),
            "T_before_P": o.index(115) < o.index(155),
            "R_before_P": o.index(110) < o.index(155)}


def pyq_it2004_62():
    """it-2004-it-62: head 120 (previous 90), pending 30,70,115,130,110,80,20,25.
    Direction changes counting the move into 120: SSTF 3, FCFS 4 -> option C."""
    pend = [30, 70, 115, 130, 110, 80, 20, 25]
    return {"sstf_changes": direction_changes(90, 120, sstf(120, pend)["order"]),
            "fcfs_changes": direction_changes(90, 120, fcfs(120, pend)["order"]),
            "sstf_order": sstf(120, pend)["order"]}


# ── GATE radar data for this lesson ──────────────────────────────────────────
PYQ_IDS = [
    "cse-1993-ii-a-6-7",   # average rotational latency + transfer rate (FILL)
    "cse-1995-b-62-a",     # unformatted vs formatted capacity (DESC)
    "cse-1995-b-62-b",     # effective transfer rate after formatting (DESC)
    "cse-1995-b-68",       # FCFS 204 vs SSTF 85 tracks (DESC)
    "cse-1998-b-69",       # 35 sectors on a floppy: 991 ms (DESC)
    "cse-1998-b-77-b",     # CHS addressing formula (DESC)
    "cse-1999-a-10",       # best throughput strategy: nearest cylinder next (MCQ)
    "cse-2001-b-56-a",     # disk capacity 320000 KB (DESC)
    "cse-2001-b-56-b",     # transfer rate 800 KB/s (DESC)
    "cse-2001-b-68-a",     # elevator seek 12 ms (DESC)
    "cse-2001-b-68-b",     # elevator worst case 2039.8 ms (DESC)
    "cse-2004-cs-12",      # SSTF '50% better' claim: 0% real improvement (MCQ)
    "cse-2008-cs-32",      # seek not linear: arm inertia (MCQ)
    "cse-2009-cs-31",      # SSTF 119 ms (MCQ)
    "cse-2014-1-cs-19",    # SSTF: 90 serviced after 3 requests (NAT)
    "cse-2015-1-cs-30",    # SSTF vs SCAN extra distance 10 (NAT)
    "cse-2015-1-cs-48",    # access time 14020 ms (NAT)
    "cse-2016-1-cs-48",    # C-LOOK 346 cylinders (NAT)
    "cse-2018-cs-53",      # SSTF power 85 mW (NAT)
    "cse-2020-cs-35",      # SSTF false statement (MCQ)
    "it-2004-it-62",       # direction changes SSTF 3, FCFS 4 (MCQ)
]


if __name__ == "__main__":
    # Geometry and timing.
    assert rotation_time_ms(2400) == 25 and avg_rotational_latency_ms(2400) == 12.5
    assert transfer_rate_bps(2400, 62500) == 2_500_000
    assert rotation_time_ms(3000) == 20 and sector_time_ms(3000, 100) == 0.2
    assert rotation_time_ms(10000) == 6 and avg_rotational_latency_ms(10000) == 3
    assert transfer_rate_Bps(3000, 16, 1024) == 819200
    assert transfer_time_ms(2000 * 512, 10000, 600, 512) == 20
    assert disk_access_time_ms(4, 10000, 2000 * 512, 600, 512) == 27

    # Capacity.
    assert tracks_per_surface(12, 4, 0.1) == 400
    assert unformatted_capacity_bytes(8, 400, 20, 4000) == 256_000_000
    assert capacity_bytes(8, 400, 20, 4000, 96) == 249_856_000
    assert effective_transfer_rate_Bps(3600, 20, 4000, 96) == 4_684_800
    assert capacity_bytes(20, 1000, 16, 1024) == 327_680_000

    # CHS.
    assert linear_block(2, 1, 3, 4, 8) == (2 * 4 + 1) * 8 + 3
    assert chs_of(75, 4, 8) == (2, 1, 3)
    assert record_chs(10, 2, 1, 3, 4, 8) == chs_of(75 + 10, 4, 8)

    # Floppy read.
    t, steps = floppy_read_ms(35, 3, 8, 2, 300, 8)
    assert steps == 2 and t == 100 + 35 * 25 + 16 == 991

    # Scheduling algorithms on the running example.
    q = RUNNING["queue"]
    assert fcfs(50, q)["total"] == sum(abs(b - a) for a, b in zip([50] + q, q))
    r = sstf(50, q)
    assert r["order"] == [50, 45, 60, 70, 80, 90, 25, 20, 10] and r["total"] == 130
    sc = scan(50, q, 100, up=True)
    assert sc["total"] == (99 - 50) + (99 - 10) == 138
    sc100 = scan(50, q, 100, up=True, sweep_end=100)
    assert sc100["total"] == 50 + 90 == 140
    cs = cscan(50, q, 100, up=True)
    assert cs["total"] == (99 - 50) + 99 + 45 == 193
    lk = look(50, q, up=True)
    assert lk["total"] == (90 - 50) + (90 - 10) == 120 and lk["order"][-1] == 10
    cl = clook(50, q, up=True)
    assert cl["total"] == (90 - 50) + (90 - 10) + (45 - 10) == 155

    # SSTF tie: same total either way.
    assert sstf(50, [45, 55])["total"] == 15   # tie: either order, same total

    # PYQ re-derivations.
    p = pyq1993()
    assert p["P_ms"] == 12.5 and p["Q_bps"] == 2_500_000
    p = pyq1995_62()
    assert (p["tracks"], p["unformatted"], p["formatted"], p["rate_Bps"]) == \
        (400, 256_000_000, 249_856_000, 4_684_800)
    p = pyq1995_68()
    assert p["fcfs"]["total"] == 204 and p["sstf"]["total"] == 85
    assert p["sstf"]["order"] == [65, 70, 75, 23, 10]
    p = pyq1998_69()
    assert p["steps"] == 2 and p["ms"] == 991
    p = pyq1998_77b()
    assert p["N"] == 85 and p["chs"] == (2, 2, 5) and p["check"]
    p = pyq2001_56()
    assert p["cap_KiB"] == 320000 and p["rate_KiBps"] == 800
    p = pyq2001_68()
    assert p["a_tracks"] == 60 and p["a_ms"] == 12 and round(p["b_ms"], 1) == 2039.8
    p = pyq2009()
    assert p["order"] == [34, 20, 19, 15, 10, 7, 6, 4, 2, 73] and p["total"] == 119
    p = pyq2014()
    assert p["order"] == [100, 105, 110, 90, 85, 135, 145, 30] and p["after"] == 3
    p = pyq2015_30()
    assert p["sstf"] == 130 and p["scan"] == 140 and p["diff"] == 10
    p = pyq2015_48()
    assert (p["seek"], p["latency"], p["transfer"], p["total"]) == (8000, 6000, 20, 14020)
    p = pyq2016()
    assert p["total"] == 346 and p["order"] == [87, 92, 121, 191, 10, 11, 38, 47]
    p = pyq2018()
    assert p["order"] == [86, 72, 116, 134, 20, 16] and p["move"] == 200
    assert p["reversals"] == 3 and p["mW"] == 85
    p = pyq2020()
    assert p["order"] == [110, 115, 85, 30, 155] and p["B_false"]
    p = pyq_it2004_62()
    assert p["sstf_changes"] == 3 and p["fcfs_changes"] == 4

    # Starvation demo: after one service a nearer request arrives.
    r = sstf_with_arrival(50, [60, 70, 80], (1, [55]))
    assert r["order"] == [60, 55, 70, 80] and r["total"] == 10 + 5 + 15 + 10

    print("oslib_c7_03: ok")
