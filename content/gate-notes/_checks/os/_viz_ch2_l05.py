"""Scenes for OS Chapter 2, Lesson 5 (multiprocessor and multicore scheduling), generated
from mplib.

    python3 content/gate-notes/_checks/os/_viz_ch2_l05.py --write   # regenerate
    python3 content/gate-notes/_checks/os/_viz_ch2_l05.py           # check they are current
"""
import sys
import pathlib
from fractions import Fraction as F

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from schedlib import save_viz, fmt  # noqa: E402
from _vizkit import responsive, num  # noqa: E402
import mplib as mp  # noqa: E402

# The lesson's examples (our own numbers).
GLOBAL_JOBS = [("P1", 0, 6), ("P2", 1, 4), ("P3", 2, 3), ("P4", 3, 5), ("P5", 5, 2)]
PERCPU_JOBS = [("A", 0, 5), ("B", 0, 4), ("C", 0, 3), ("D", 0, 2), ("E", 0, 3), ("F", 0, 2)]
PERCPU_HOME = {"A": 0, "B": 0, "C": 0, "D": 0, "E": 1, "F": 2}
AFF_JOBS = [("B", 0, 3), ("A", 0, 10)]
AFF_HOME = {"B": 0, "A": 0}
SMT_C, SMT_S, SMT_T = 2, 6, 16
NUMA = dict(local=100, remote=250, accesses=10**6)
GANG_JOBS = [("A", 4), ("B", 2), ("C", 3), ("D", 1), ("E", 2)]
GANG_M = 4
SPIN_JOBS = [("A", 2), ("B", 2)]
SPIN_LOOSE = [["A1", "B2"], ["B1", "A2"], ["A1", "B2"], ["B1", "A2"]]
SPIN_GANG = [["A1", "A2"], ["B1", "B2"], ["A1", "A2"], ["B1", "B2"]]
CFS_TASKS = [("A", 1, 0), ("B", 1, 0), ("C", 2, 0), ("D", 1, 8)]
CFS_TICKS = 12
LPT_JOBS = [("J1", 2), ("J2", 3), ("J3", 4), ("J4", 6), ("J5", 2), ("J6", 7)]
TIGHT_JOBS = [("A", 5), ("B", 5), ("C", 4), ("D", 4), ("E", 3), ("F", 3), ("G", 3)]

TONE = {"idle": None, "cold": "warning"}


def bars_of(segs, tones=None, only=None):
    tones = tones or {}
    out = []
    for s, e, l in segs:
        if only is not None and l not in only and l != "cold":
            continue
        b = {"from": num(s), "to": num(e), "label": l}
        t = tones.get(l, TONE.get(l))
        if t:
            b["tone"] = t
            b["fill"] = t
        out.append(b)
    return out


def cap(text):
    assert len(text) <= 400, (len(text), text)
    return text


def cpu_rows(m, T, W, y0, gap, pad, h=32, label_w=None):
    """m gantt rows labelled CPU 0 … CPU m−1."""
    wide = W > 400
    lw = label_w or (64 if wide else 50)
    els = []
    for c in range(m):
        y = y0 + c * gap
        els.append({"id": f"l{c}", "type": "text", "x": pad, "y": y + h / 2 + 4, "text": f"CPU {c}", "anchor": "start", "weight": "bold", "size": 13 if wide else 12})
        els.append({"id": f"g{c}", "type": "gantt", "x": pad + lw, "y": y, "w": W - 2 * pad - lw, "h": h, "t0": 0, "t1": T, "bars": [], "size": 12})
    return els


def shared_events(jobs, r):
    """Merged arrival / dispatch events for a shared-queue run, in time order."""
    names = [n for n, _, _ in jobs]
    idx = {n: i for i, n in enumerate(names)}
    ev = [(F(a), 0, idx[n], "arr", n) for n, a, _ in jobs]
    ev += [(F(t), 1, 0, "disp", (c, n)) for t, c, n, _, _ in r.log]
    ev.sort(key=lambda e: (e[0], e[1], e[2]))
    return ev


def queue_at(r, jobs, t):
    """Who is waiting in the shared queue at time t (arrival order)."""
    names = [n for n, _, _ in jobs]
    arr = {n: a for n, a, _ in jobs}
    idx = {n: i for i, n in enumerate(names)}
    return sorted([n for n in names if arr[n] <= t and r.start[n] > t], key=lambda n: (arr[n], idx[n]))


# ── 1. One shared ready queue, two CPUs, FCFS ─────────────────────────────────
def global_queue():
    r = mp.global_queue(GLOBAL_JOBS, 2, "fcfs")
    T = num(r.makespan)

    def build(W):
        wide = W > 400
        pad = 20 if wide else 10
        rows = [["", "AT", "BT", "CPU", "start", "wait"]] + [[n, str(a), str(b), "", "", ""] for n, a, b in GLOBAL_JOBS]
        els = [{"id": "rq", "type": "queue", "x": pad, "y": 40, "cell": 46 if wide else 42, "items": [], "cap": 5, "label": "one shared ready queue (FCFS)", "mono": True}]
        els += cpu_rows(2, T, W, 126, 66, pad)
        els.append({"id": "tb", "type": "table", "x": pad if wide else 10, "y": 266, "cellW": 92 if wide else 53, "cellH": 26, "rows": rows, "header": True, "mono": True})
        return {"title": "Two CPUs share one ready queue", "height": 440,
                "intro": "Five processes arrive at times 0, 1, 2, 3 and 5. Both CPUs take work from the same FCFS queue: whichever CPU is free takes the process at the front. CPU 0 chooses first when both are free.",
                "elements": els, "steps": shared_steps(r, GLOBAL_JOBS, "fcfs")}

    return responsive(build)


def shared_steps(r, jobs, policy):
    names = [n for n, _, _ in jobs]
    arr = {n: a for n, a, _ in jobs}
    bur = {n: b for n, _, b in jobs}
    out = []
    rows = [["", "AT", "BT", "CPU", "start", "wait"]] + [[n, str(arr[n]), str(bur[n]), "", "", ""] for n in names]

    def bars_upto(t):
        return {c: bars_of([s for s in r.segments[c] if s[0] <= t]) for c in range(r.m)}

    for t, _, _, kind, payload in shared_events(jobs, r):
        if kind == "arr":
            n = payload
            q = queue_at(r, jobs, t)
            out.append({"caption": cap(f"t = {fmt(t)}: {n} (burst {fmt(bur[n])}) arrives and joins the back of the shared queue. Waiting now: {', '.join(q) if q else 'nobody'}."),
                        "patches": [{"id": "rq", "set": {"items": list(q)}}, {"id": "g0", "set": {"bars": bars_upto(t)[0], "cursor": num(t)}}, {"id": "g1", "set": {"bars": bars_upto(t)[1], "cursor": num(t)}}]})
        else:
            c, n = payload
            i = names.index(n) + 1
            rows[i][3], rows[i][4], rows[i][5] = str(c), fmt(t), fmt(r.waiting[n])
            q = queue_at(r, jobs, t)
            why = f"it arrived at {fmt(arr[n])}, so it waited {fmt(r.waiting[n])}" if r.waiting[n] else f"it arrived at {fmt(arr[n])} and started at once"
            if policy == "sjf":
                choice = f"{n} is the shortest job waiting ({fmt(bur[n])})"
            else:
                choice = f"{n} is at the front of the queue"
            out.append({"caption": cap(f"t = {fmt(t)}: CPU {c} is free and takes {n} from the shared queue ({choice}; {why}). {n} runs to {fmt(r.completion[n])}. Still waiting: {', '.join(q) if q else 'nobody'}."),
                        "patches": [{"id": "rq", "set": {"items": list(q)}}, {"id": f"g{c}", "set": {"bars": bars_upto(t)[c], "cursor": num(t)}},
                                    {"id": f"g{1 - c}", "set": {"bars": bars_upto(t)[1 - c], "cursor": num(t)}},
                                    {"id": f"l{c}", "set": {"tone": "accent"}}, {"id": f"l{1 - c}", "set": {"tone": "ink"}},
                                    {"id": "tb", "set": {"rows": [list(x) for x in rows], "highlight": [[i, 3], [i, 4], [i, 5]]}}]})
    w = r.waiting
    out.append({"caption": cap(f"All done at t = {fmt(r.makespan)}. Average waiting = ({' + '.join(fmt(w[n]) for n in names)}) / {len(names)} = {fmt(r.avg_waiting)}. No CPU sat idle while a process waited: that is the strength of one shared queue. Its cost is the lock every CPU must take to use it."),
                "patches": [{"id": "l0", "set": {"tone": "ink"}}, {"id": "l1", "set": {"tone": "ink"}}, {"id": "g0", "set": {"bars": bars_of(r.segments[0]), "cursor": num(r.makespan)}}, {"id": "g1", "set": {"bars": bars_of(r.segments[1]), "cursor": num(r.makespan)}},
                            {"id": "tb", "set": {"highlight": [[i, 5] for i in range(1, len(names) + 1)]}}]})
    return out


# ── 2. One shared ready queue, SJF ────────────────────────────────────────────
def global_sjf():
    r = mp.global_queue(GLOBAL_JOBS, 2, "sjf")
    T = num(r.makespan)

    def build(W):
        wide = W > 400
        pad = 20 if wide else 10
        rows = [["", "AT", "BT", "CPU", "start", "wait"]] + [[n, str(a), str(b), "", "", ""] for n, a, b in GLOBAL_JOBS]
        els = [{"id": "rq", "type": "queue", "x": pad, "y": 40, "cell": 46 if wide else 42, "items": [], "cap": 5, "label": "shared queue, shortest job first", "mono": True}]
        els += cpu_rows(2, T, W, 126, 66, pad)
        els.append({"id": "tb", "type": "table", "x": pad if wide else 10, "y": 266, "cellW": 92 if wide else 53, "cellH": 26, "rows": rows, "header": True, "mono": True})
        return {"title": "The same queue, shortest job first", "height": 440,
                "intro": "The same five processes on two CPUs sharing one queue, but now the CPU that becomes free takes the SHORTEST waiting job, not the front one. Watch the choices at t = 5 and t = 6.",
                "elements": els, "steps": shared_steps(r, GLOBAL_JOBS, "sjf")}

    return responsive(build)


# ── 3. AMP: the master becomes the bottleneck ─────────────────────────────────
AMP_MS = [1, 2, 4, 7, 8, 15]


def amp_scene():
    vals = {m: mp.lock_busy(m, F(2, 10), 2) for m in AMP_MS}

    def build(W):
        wide = W > 400
        pad = 20 if wide else 10
        rows = [["workers m", "master busy"]] + [[str(m), ""] for m in AMP_MS]
        els = [{"id": "note", "type": "text", "x": pad, "y": 34, "text": "each worker needs a decision every 2 ms; the master spends 0.2 ms per decision", "anchor": "start", "size": 13 if wide else 11},
               {"id": "tb", "type": "table", "x": pad, "y": 56, "cellW": 130 if wide else 100, "cellH": 28, "rows": rows, "header": True, "mono": True},
               {"id": "ch", "type": "chart", "x": pad if not wide else pad + 280, "y": 56 if wide else 280, "w": W - pad - (280 if wide else 0) - pad, "h": 240, "bars": [{"label": f"m={m}", "value": 0} for m in AMP_MS], "max": 160, "unit": "%", "label": "share of the master CPU spent scheduling"}]
        return {"title": "AMP: one master schedules for all workers", "height": 330 if wide else 540,
                "intro": "In asymmetric multiprocessing only the master CPU runs the kernel. Every scheduling decision for every worker CPU costs the master 0.2 ms, and each worker asks for one every 2 ms on average.",
                "elements": els, "steps": amp_steps(vals)}

    return responsive(build)


def amp_steps(vals):
    out = [{"caption": cap("The master does ALL kernel work: scheduling decisions, I/O, system calls. Each decision costs it 0.2 ms, and each of the m workers asks for one every 2 ms. Load = m × 0.2/2."),
            "patches": []}]
    rows = [["workers m", "master busy"]] + [[str(m), ""] for m in AMP_MS]
    for shown, m in enumerate(AMP_MS):
        v = vals[m]
        pct = fmt(100 * v)
        rows[shown + 1][1] = pct + " %"
        bars = [{"label": f"m={mm}", "value": num(100 * vals[mm]) if AMP_MS.index(mm) <= shown else 0,
                 "tone": "danger" if vals[mm] > 1 else "warning" if vals[mm] >= F(1, 2) else "info"} for mm in AMP_MS]
        out.append({"caption": cap(f"With {m} workers the master spends {m} × 0.2 ms per 2 ms = {pct} % of its time on scheduling decisions alone. " + ("That is still survivable." if v <= 1 else "The demand exceeds one whole CPU: decisions queue up and workers wait idle.")),
                    "patches": [{"id": "tb", "set": {"rows": [list(x) for x in rows], "highlight": [[shown + 1, 1]]}}, {"id": "ch", "set": {"bars": bars}}]})
    out.append({"caption": cap(f"At m = 7 the master is {fmt(100 * vals[7])} % busy just scheduling; at m = 15 it owes {fmt(100 * vals[15])} % of a CPU it does not have. This is why AMP does not scale and every modern system is SMP: each CPU schedules itself."),
                "patches": [{"id": "ch", "set": {"bars": [{"label": f"m={mm}", "value": num(100 * vals[mm]), "tone": "danger" if vals[mm] > 1 else "warning" if mm == 7 else "info"} for mm in AMP_MS]}},
                            {"id": "note", "set": {"text": "load = m × 0.2 / 2  →  70 % at 7 workers, 150 % at 15: impossible"}}]})
    return out


# ── 4. One run-queue lock under contention ────────────────────────────────────
LOCK_MS = [4, 8, 16, 32, 64]


def lock_scene():
    vals = {m: mp.lock_busy(m, 2, 100) for m in LOCK_MS}

    def build(W):
        wide = W > 400
        pad = 20 if wide else 10
        rows = [["CPUs m", "lock held"]] + [[str(m), ""] for m in LOCK_MS]
        els = [{"id": "note", "type": "text", "x": pad, "y": 34, "text": "one shared queue needs one lock; each CPU holds it 2 µs every 100 µs", "anchor": "start", "size": 13 if wide else 11},
               {"id": "tb", "type": "table", "x": pad, "y": 56, "cellW": 110 if wide else 90, "cellH": 28, "rows": rows, "header": True, "mono": True},
               {"id": "ch", "type": "chart", "x": pad if not wide else pad + 250, "y": 56 if wide else 250, "w": W - pad - (250 if wide else 0) - pad, "h": 240, "bars": [{"label": f"m={m}", "value": 0} for m in LOCK_MS], "max": 140, "unit": "%", "label": "share of time the lock is held"}]
        return {"title": "One lock, many CPUs", "height": 330 if wide else 510,
                "intro": "A single shared ready queue is protected by one lock. Each of the m CPUs takes that lock for 2 µs every 100 µs on average. The lock is held for the SUM of those times.",
                "elements": els, "steps": lock_steps(vals)}

    return responsive(build)


def lock_steps(vals):
    out = [{"caption": cap("Only one CPU can hold the run-queue lock at a time, so the held fractions of all CPUs ADD UP: lock held = m × 2/100. The table and chart fill in as m grows."),
            "patches": []}]
    rows = [["CPUs m", "lock held"]] + [[str(m), ""] for m in LOCK_MS]
    for i, m in enumerate(LOCK_MS):
        v = vals[m]
        rows[i + 1][1] = fmt(100 * v) + " %"
        bars = [{"label": f"m={mm}", "value": num(100 * vals[mm]) if LOCK_MS.index(mm) <= i else 0,
                 "tone": "danger" if vals[mm] > 1 else "warning" if vals[mm] >= F(1, 2) else "info"} for mm in LOCK_MS]
        out.append({"caption": cap(f"m = {m}: the lock is held {m} × 2/100 = {fmt(100 * v)} % of the time. " + ("Fine." if v < F(1, 2) else "Half the time or more: CPUs start waiting for each other at the lock." if v <= 1 else "Over 100 %: the lock cannot keep up at all, and scheduling slows the whole machine.")),
                    "patches": [{"id": "tb", "set": {"rows": [list(x) for x in rows], "highlight": [[i + 1, 1]]}}, {"id": "ch", "set": {"bars": bars}}]})
    out.append({"caption": cap("Read the chart against the 100 % mark: at 32 CPUs the lock is held 64 % of the time, so a CPU arriving at the queue often finds it taken and waits; the wait is pure overhead on top of running the process."),
                "patches": []})
    out.append({"caption": cap(f"8 CPUs: {fmt(100 * vals[8])} %, 32: {fmt(100 * vals[32])} %, 64: {fmt(100 * vals[64])} %. Long before 100 % the lock becomes the bottleneck; per-CPU queues remove it because each CPU takes only its own lock."),
                "patches": [{"id": "note", "set": {"text": "lock held = m × 2/100  →  64 CPUs need 128 % of one lock: impossible"}}]})
    return out


# ── 5. Per-CPU queues and pull migration ──────────────────────────────────────
def pull_migration():
    none = mp.per_cpu(PERCPU_JOBS, 3, PERCPU_HOME)
    pull = mp.per_cpu(PERCPU_JOBS, 3, PERCPU_HOME, "pull")
    T = num(none.makespan)
    init = [[n for n, _, _ in PERCPU_JOBS if PERCPU_HOME[n] == c] for c in range(3)]

    def build(W):
        wide = W > 400
        pad = 20 if wide else 10
        els = []
        for c in range(3):
            if wide:
                x, y = pad + c * 206, 44
            else:
                x, y = pad + 56, 30 + c * 58
            els.append({"id": f"q{c}", "type": "queue", "x": x, "y": y, "cell": 40 if wide else 38, "items": list(init[c]), "cap": 4, "label": f"CPU {c} queue", "mono": True})
        y0 = 140 if wide else 218
        els += cpu_rows(3, T, W, y0, 62, pad)
        els.append({"id": "ch", "type": "chart", "x": pad + (120 if wide else 0), "y": y0 + 196, "w": W - 2 * pad - (240 if wide else 0), "h": 150, "bars": [{"label": "no balancing", "value": 0}, {"label": "pull", "value": 0}], "max": 14, "label": "time when the last job ends"})
        return {"title": "Per-CPU queues: an idle CPU pulls work", "height": 500 if wide else 580,
                "intro": "Six jobs, all at time 0. Each CPU has its own FCFS queue, but the jobs landed unevenly: CPU 0 holds A, B, C and D (14 units of work), CPU 1 holds E and CPU 2 holds F.",
                "elements": els, "steps": pull_steps(none, pull)}

    return responsive(build)


def pull_steps(none, pull):
    out = []
    p = [{"id": f"g{c}", "set": {"bars": bars_of(none.segments[c]), "cursor": num(none.cpu_end(c))}} for c in range(3)]
    out.append({"caption": cap(f"Without balancing, each CPU only runs its own queue. CPU 2 is idle from {fmt(none.cpu_end(2))} and CPU 1 from {fmt(none.cpu_end(1))}, while D still waits on CPU 0 until {fmt(none.start['D'])}. The last job ends at {fmt(none.makespan)}."),
                "patches": p + [{"id": "q0", "set": {"items": []}}, {"id": "q1", "set": {"items": []}}, {"id": "q2", "set": {"items": []}},
                                {"id": "ch", "set": {"bars": [{"label": "no balancing", "value": num(none.makespan), "tone": "danger"}, {"label": "pull", "value": 0}]}}]})
    init = [[n for n, _, _ in PERCPU_JOBS if PERCPU_HOME[n] == c] for c in range(3)]
    reset = [{"id": f"g{c}", "set": {"bars": [], "cursor": 0}} for c in range(3)] + [{"id": f"q{c}", "set": {"items": list(init[c])}} for c in range(3)]
    out.append({"caption": cap("Same start, now with pull migration: a CPU whose own queue is empty looks for the queue with the most waiting work and steals the job at its back."),
                "patches": reset})
    for t, c, n, how, queues in pull.log:
        segs = [s for s in pull.segments[c] if s[1] <= pull.completion[n]]
        qp = [{"id": f"q{k}", "set": {"items": list(queues[k])}} for k in range(3)]
        if how == "pull":
            src = [mg for mg in pull.migrated if mg[1] == n][0][2]
            text = f"t = {fmt(t)}: CPU {c}'s queue is empty. CPU {src} has the most waiting work, so CPU {c} pulls {n} from the back of CPU {src}'s queue and runs it to {fmt(pull.completion[n])}."
        else:
            text = f"t = {fmt(t)}: CPU {c} runs {n} from its own queue, to {fmt(pull.completion[n])}."
        out.append({"caption": cap(text), "patches": qp + [{"id": f"g{c}", "set": {"bars": bars_of(segs, {x[1]: "info" for x in pull.migrated}), "cursor": num(t)}}]})
    out.append({"caption": cap(f"With pulling, the last job ends at {fmt(pull.makespan)} instead of {fmt(none.makespan)}. The lower bound is the total work over the CPUs, 19/3 ≈ 6.33, so pulling came close. D, C and B changed CPU: their caches there were cold, which this run ignores."),
                "patches": [{"id": "ch", "set": {"bars": [{"label": "no balancing", "value": num(none.makespan), "tone": "danger"}, {"label": "pull", "value": num(pull.makespan), "tone": "success"}]}}]})
    return out


# ── 6. Pull migration with a cold cache ───────────────────────────────────────
def pull_cold():
    none = mp.per_cpu(PERCPU_JOBS, 3, PERCPU_HOME)
    pull = mp.per_cpu(PERCPU_JOBS, 3, PERCPU_HOME, "pull")
    pc = mp.per_cpu(PERCPU_JOBS, 3, PERCPU_HOME, "pull", mig_cost=1)
    T = num(none.makespan)
    init = [[n for n, _, _ in PERCPU_JOBS if PERCPU_HOME[n] == c] for c in range(3)]
    names = [n for n, _, _ in PERCPU_JOBS]

    def build(W):
        wide = W > 400
        pad = 20 if wide else 10
        els = []
        for c in range(3):
            x, y = (pad + c * 206, 44) if wide else (pad + 56, 30 + c * 58)
            els.append({"id": f"q{c}", "type": "queue", "x": x, "y": y, "cell": 40 if wide else 38, "items": list(init[c]), "cap": 4, "label": f"CPU {c} queue", "mono": True})
        y0 = 140 if wide else 218
        els += cpu_rows(3, T, W, y0, 62, pad)
        rows = [["job", "start", "wait", "CPU"]] + [[n, "", "", ""] for n in names]
        els.append({"id": "tb", "type": "table", "x": pad, "y": y0 + 196, "cellW": 80 if wide else 62, "cellH": 26, "rows": rows, "header": True, "mono": True})
        els.append({"id": "ch", "type": "chart", "x": pad if not wide else pad + 340, "y": y0 + 196 if wide else y0 + 396, "w": W - 2 * pad - (340 if wide else 0), "h": 170, "bars": [{"label": "none", "value": 0}, {"label": "pull", "value": 0}, {"label": "cold", "value": 0}], "max": 14, "label": "makespan"})
        return {"title": "Pull migration with a cold cache", "height": 520 if wide else 840,
                "intro": "The same six jobs and pull migration, but every migrated job now pays 1 extra unit on its new CPU (orange) while its cache is refilled. Watch B: by the time a thief is free, its own CPU is free too, so it stays home.",
                "elements": els, "steps": pull_cold_steps(none, pull, pc)}

    return responsive(build)


def pull_cold_steps(none, pull, pc):
    out = []
    rows = [["job", "start", "wait", "CPU"]] + [[n, "", "", ""] for n in [x for x, _, _ in PERCPU_JOBS]]
    out.append({"caption": cap("Queues as before: CPU 0 holds A, B, C, D; CPU 1 holds E; CPU 2 holds F. A migrated job draws an orange 'cold' segment before it runs: 1 unit of cache refill, which is running time, not waiting."),
                "patches": [{"id": f"g{c}", "set": {"bars": [], "cursor": 0}} for c in range(3)]})
    for t, c, n, how, queues in pc.log:
        i = [x for x, _, _ in PERCPU_JOBS].index(n) + 1
        rows[i][1], rows[i][2], rows[i][3] = fmt(t), fmt(pc.waiting[n]), str(c)
        segs = [s for s in pc.segments[c] if s[0] <= t]
        if how == "pull":
            src = [mg for mg in pc.migrated if mg[1] == n][0][2]
            text = f"t = {fmt(t)}: CPU {c} pulls {n} from CPU {src} — the orange cold block is the refill, then {n} runs to {fmt(pc.completion[n])}."
        else:
            text = f"t = {fmt(t)}: CPU {c} runs {n} from its own queue (warm cache, no refill) to {fmt(pc.completion[n])}."
        out.append({"caption": cap(text),
                    "patches": [{"id": f"q{k}", "set": {"items": list(queues[k])}} for k in range(3)] +
                               [{"id": f"g{c}", "set": {"bars": bars_of(segs), "cursor": num(t)}},
                                {"id": "tb", "set": {"rows": [list(x) for x in rows], "highlight": [[i, 1], [i, 2], [i, 3]]}}]})
    out.append({"caption": cap(f"Cold-cache pulling ends at {fmt(pc.makespan)} (free pulling: {fmt(pull.makespan)}, none: {fmt(none.makespan)}), average waiting {fmt(pc.avg_waiting)} ≈ 1.67. Migration cost changed the balance: B stayed home. The refill is extra running time, so it does not count as waiting."),
                "patches": [{"id": f"g{c}", "set": {"bars": bars_of(pc.segments[c])}} for c in range(3)] +
                           [{"id": "ch", "set": {"bars": [{"label": "none", "value": num(none.makespan), "tone": "danger"}, {"label": "pull", "value": num(pull.makespan), "tone": "success"}, {"label": "cold", "value": num(pc.makespan), "tone": "warning"}]}}]})
    return out


# ── 7. Push migration ─────────────────────────────────────────────────────────
def push_migration():
    push = mp.per_cpu(PERCPU_JOBS, 3, PERCPU_HOME, "push", push_every=4)
    pull = mp.per_cpu(PERCPU_JOBS, 3, PERCPU_HOME, "pull")
    T = 14
    init = [[n for n, _, _ in PERCPU_JOBS if PERCPU_HOME[n] == c] for c in range(3)]

    def build(W):
        wide = W > 400
        pad = 20 if wide else 10
        els = []
        for c in range(3):
            x, y = (pad + c * 206, 44) if wide else (pad + 56, 30 + c * 58)
            els.append({"id": f"q{c}", "type": "queue", "x": x, "y": y, "cell": 40 if wide else 38, "items": list(init[c]), "cap": 4, "label": f"CPU {c} queue", "mono": True})
        y0 = 140 if wide else 218
        els += cpu_rows(3, T, W, y0, 62, pad)
        els.append({"id": "ch", "type": "chart", "x": pad + (80 if wide else 0), "y": y0 + 196, "w": W - 2 * pad - (160 if wide else 0), "h": 150, "bars": [{"label": "none", "value": 14, "tone": "danger"}, {"label": "push", "value": 0}, {"label": "pull", "value": 0}], "max": 14, "label": "time when the last job ends"})
        return {"title": "Push migration: a balancer evens out the queues", "height": 500 if wide else 580,
                "intro": "The same six jobs and the same uneven queues. Now a balancer task wakes every 4 time units (first at time 0) and pushes jobs from long queues to short ones.",
                "elements": els, "steps": push_steps(push, pull)}

    return responsive(build)


def push_steps(push, pull):
    out = []
    qs = [[n for n, _, _ in PERCPU_JOBS if PERCPU_HOME[n] == c] for c in range(3)]
    out.append({"caption": cap("Before anything runs, the queues hold 4, 1 and 1 jobs. The balancer compares lengths and, while they differ by 2 or more, moves the back job of the longest queue to the shortest."),
                "patches": [{"id": f"q{c}", "set": {"items": list(qs[c])}} for c in range(3)]})
    for t, n, hi, lo, _ in push.migrated:
        qs[hi].remove(n)
        qs[lo].append(n)
        lens = [len(q) for q in qs]
        out.append({"caption": cap(f"t = {fmt(t)}: the balancer pushes {n} from the back of CPU {hi}'s queue to CPU {lo}'s queue. Lengths are now {lens[0]}, {lens[1]}, {lens[2]}."),
                    "patches": [{"id": f"q{k}", "set": {"items": list(qs[k]), "highlight": [qs[k].index(n)] if n in qs[k] else []}} for k in range(3)]})
    out.append({"caption": cap("Every queue now holds two jobs, so the balancer stops. Each CPU starts running its own queue in order (A, E, F at t = 0)."),
                "patches": [{"id": f"q{k}", "set": {"items": list(qs[k]), "highlight": []}} for k in range(3)] +
                           [{"id": f"g{c}", "set": {"bars": bars_of([s for s in push.segments[c] if s[0] <= 0]), "cursor": 0}} for c in range(3)]})
    for t, c, n, how, _ in push.log:
        if t == 0:
            continue
        segs = [s for s in push.segments[c] if s[0] <= t]
        out.append({"caption": cap(f"t = {fmt(t)}: CPU {c} becomes free and runs {n} from its own queue to {fmt(push.completion[n])}."),
                    "patches": [{"id": f"g{c}", "set": {"bars": bars_of(segs, {"C": "info", "D": "info"}), "cursor": num(t)}}]})
    out.append({"caption": cap(f"Push ends at {fmt(push.makespan)}, pull at {fmt(pull.makespan)}, nothing at 14. Counting jobs is a rough measure of load: CPU 0 kept A and B (9 units of work) while the others got 5 each. Real balancers weigh the work, and Linux uses both push and pull."),
                "patches": [{"id": f"g{c}", "set": {"bars": bars_of(push.segments[c], {"C": "info", "D": "info"})}} for c in range(3)] +
                           [{"id": "ch", "set": {"bars": [{"label": "none", "value": 14, "tone": "danger"}, {"label": "push", "value": num(push.makespan), "tone": "warning"}, {"label": "pull", "value": num(pull.makespan), "tone": "success"}]}}]})
    return out


# ── 8. Processor affinity: wait for the warm CPU or move and refill? ──────────
def affinity():
    stay = mp.per_cpu(AFF_JOBS, 2, AFF_HOME)
    mv4 = mp.per_cpu(AFF_JOBS, 2, AFF_HOME, "pull", mig_cost=4)
    mv2 = mp.per_cpu(AFF_JOBS, 2, AFF_HOME, "pull", mig_cost=2)
    T = 14

    def build(W):
        wide = W > 400
        pad = 20 if wide else 10
        bw = 250 if wide else 150
        els = [
            {"id": "c0", "type": "box", "x": pad + (40 if wide else 0), "y": 34, "w": bw, "h": 46, "label": "CPU 0 cache: A's data", "tone": "success", "fill": "success", "size": 13 if wide else 11},
            {"id": "c1", "type": "box", "x": W - pad - bw - (40 if wide else 0), "y": 34, "w": bw, "h": 46, "label": "CPU 1 cache: empty", "tone": "muted", "size": 13 if wide else 11},
        ]
        els += cpu_rows(2, T, W, 120, 66, pad)
        els.append({"id": "ch", "type": "chart", "x": pad + (90 if wide else 0), "y": 256, "w": W - 2 * pad - (180 if wide else 0), "h": 160, "bars": [{"label": "stay", "value": 0}, {"label": "move, refill 4", "value": 0}, {"label": "move, refill 2", "value": 0}], "max": 14, "label": "when A finishes"})
        return {"title": "Processor affinity: wait for the warm cache or move?", "height": 430,
                "intro": "A (10 units) last ran on CPU 0, so CPU 0's cache still holds A's data. It becomes ready at time 0, but B (3 units) is already on CPU 0. CPU 1 is idle, with nothing of A's in its cache.",
                "elements": els, "steps": [
                    {"caption": cap("t = 0: B (3 units) is already on CPU 0. A (10 units) is ready, its home is CPU 0, and CPU 1 is idle with a cold cache. Three choices: wait on CPU 0, or move to CPU 1 and pay a refill."),
                     "patches": []},
                    {"caption": cap(f"Choice 1 — stay: B runs 0–{fmt(stay.segments[0][0][1])} on CPU 0 while A waits in its queue (waiting is free; only the cache would be lost by moving)."),
                     "patches": [{"id": "g0", "set": {"bars": bars_of([s for s in stay.segments[0] if s[0] <= 0])}}]},
                    {"caption": cap(f"Stay (affinity kept): A waits. B runs 0–{fmt(stay.segments[0][0][1])}, then A runs with a warm cache and finishes at {fmt(stay.completion['A'])}. CPU 1 idles the whole time."),
                     "patches": [{"id": "g0", "set": {"bars": bars_of(stay.segments[0], {"A": "success"})}}, {"id": "g1", "set": {"bars": []}},
                                 {"id": "ch", "set": {"bars": [{"label": "stay", "value": num(stay.completion["A"]), "tone": "success"}, {"label": "move, refill 4", "value": 0}, {"label": "move, refill 2", "value": 0}]}}]},
                    {"caption": cap(f"Move with a 4-unit refill: CPU 1 pulls A at once. The orange block is the cold cache being refilled; A finishes at {fmt(mv4.completion['A'])} — one unit LATER than waiting 3 units for the warm CPU."),
                     "patches": [{"id": "g0", "set": {"bars": bars_of(mv4.segments[0])}}, {"id": "g1", "set": {"bars": bars_of([s for s in mv4.segments[1] if s[2] == "cold"])}},
                                 {"id": "c1", "set": {"label": "CPU 1 cache: refilling", "tone": "warning", "fill": "warning"}},
                                 {"id": "ch", "set": {"bars": [{"label": "stay", "value": num(stay.completion["A"]), "tone": "success"}, {"label": "move, refill 4", "value": 0}, {"label": "move, refill 2", "value": 0}]}}]},
                    {"caption": cap(f"After the 4-unit refill, A itself runs 4–{fmt(mv4.completion['A'])} on CPU 1. Total finish {fmt(mv4.completion['A'])}: moving cost more than the 3-unit wait."),
                     "patches": [{"id": "g1", "set": {"bars": bars_of(mv4.segments[1], {"A": "info"})}},
                                 {"id": "ch", "set": {"bars": [{"label": "stay", "value": num(stay.completion["A"]), "tone": "success"}, {"label": "move, refill 4", "value": num(mv4.completion["A"]), "tone": "danger"}, {"label": "move, refill 2", "value": 0}]}}]},
                    {"caption": cap(f"If the refill costs only 2 units (a smaller working set), moving wins: A runs 0–{fmt(mv2.completion['A'])} on CPU 1 and finishes EARLIER than waiting ({fmt(stay.completion['A'])})."),
                     "patches": [{"id": "g1", "set": {"bars": bars_of(mv2.segments[1], {"A": "info"})}}, {"id": "c1", "set": {"label": "CPU 1 cache: warm enough", "tone": "success", "fill": "success"}},
                                 {"id": "ch", "set": {"bars": [{"label": "stay", "value": num(stay.completion["A"]), "tone": "success"}, {"label": "move, refill 4", "value": num(mv4.completion["A"]), "tone": "danger"}, {"label": "move, refill 2", "value": num(mv2.completion["A"]), "tone": "success"}]}}]},
                    {"caption": cap("The three finishes side by side: stay 13, move with refill 4 → 14 (worse), move with refill 2 → 12 (better). The decision rule follows in the next step."),
                     "patches": []},
                    {"caption": cap("Rule: move a process away from its warm CPU only when it would wait there LONGER than the refill costs. Here waiting 3 < refill 4, so stay; but 3 > refill 2, so move. Real schedulers approximate this with a 'cache-hot' flag (Linux) or hard affinity (taskset)."),
                     "patches": [{"id": "c0", "set": {"tone": "success", "fill": "success"}}]},
                ]}

    return responsive(build)


# ── 9. Hardware threads hide memory stalls ────────────────────────────────────
def smt_scene():
    runs = {k: mp.smt(k, SMT_C, SMT_S, SMT_T) for k in (1, 2, 4)}
    runs_sw = mp.smt(4, SMT_C, SMT_S, SMT_T, sw=1)
    T = SMT_T

    def build(W):
        wide = W > 400
        pad = 20 if wide else 10
        lw = 64 if wide else 46
        els = [{"id": "lcore", "type": "text", "x": pad, "y": 60, "text": "core", "anchor": "start", "weight": "bold", "size": 13 if wide else 12},
               {"id": "core", "type": "gantt", "x": pad + lw, "y": 40, "w": W - 2 * pad - lw, "h": 32, "t0": 0, "t1": T, "bars": [], "size": 11}]
        for i in range(4):
            y = 108 + i * 50
            els.append({"id": f"lt{i}", "type": "text", "x": pad, "y": y + 15, "text": f"T{i}", "anchor": "start", "weight": "bold", "size": 12, "tone": "muted"})
            els.append({"id": f"t{i}", "type": "gantt", "x": pad + lw, "y": y, "w": W - 2 * pad - lw, "h": 22, "t0": 0, "t1": T, "bars": [], "size": 11})
        els.append({"id": "ch", "type": "chart", "x": pad + (60 if wide else 0), "y": 320, "w": W - 2 * pad - (120 if wide else 0), "h": 150, "bars": [{"label": "1 thread", "value": 0}, {"label": "2 threads", "value": 0}, {"label": "4 threads", "value": 0}, {"label": "4, switch 1", "value": 0}], "max": 100, "unit": "%", "label": "share of cycles the core computes"})
        return {"title": "Hardware threads fill the memory stalls", "height": 480,
                "intro": f"One core. Each hardware thread computes for {SMT_C} cycles, then waits {SMT_S} cycles for memory (a cache miss), again and again. When a thread stalls, the core switches to another ready thread.",
                "elements": els, "steps": smt_steps(runs, runs_sw)}

    return responsive(build)


def smt_steps(runs, runs_sw):
    out = []
    vals = []
    labels = ["1 thread", "2 threads", "4 threads", "4, switch 1"]

    def chart():
        bars = [{"label": labels[i], "value": vals[i] if i < len(vals) else 0} for i in range(4)]
        for i, b in enumerate(bars[:len(vals)]):
            b["tone"] = "danger" if b["value"] < 50 else "warning" if b["value"] < 100 else "success"
        return {"id": "ch", "set": {"bars": bars}}

    def thread_bars(th, i):
        return [{"from": num(s), "to": num(min(e, SMT_T)), "label": "run" if l == "run" else "stall", **({"tone": "warning", "fill": "none"} if l == "stall" else {"tone": "accent", "fill": "accent"})} for s, e, l in th[i] if s < SMT_T]

    out.append({"caption": cap(f"The model: each thread alternates {SMT_C} cycles of compute with {SMT_S} cycles stalled on memory. One thread alone leaves the core idle during every stall."),
                "patches": [{"id": "core", "set": {"bars": []}}]})
    for k, text in [(1, f"One thread: it computes {SMT_C} cycles, then the core sits idle for {SMT_S} cycles while the cache miss is served. The core computes only {SMT_C} of every {SMT_C + SMT_S} cycles: {fmt(100 * mp.smt_util(1, SMT_C, SMT_S))} %."),
                    (2, "Two hardware threads: when T0 stalls, the core runs T1. Now 4 of every 8 cycles are used: 50 %. The operating system sees each hardware thread as a separate logical CPU."),
                    (4, "Four hardware threads: by the time the last thread stalls, the first one's memory access has completed, so the core never idles: 100 %. This is why chips run 2 (or more) threads per core.")]:
        core, th, work = runs[k]
        vals.append(num(100 * mp.smt_util(k, SMT_C, SMT_S)))
        assert work == mp.smt_util(k, SMT_C, SMT_S) * SMT_T
        core_b = [b for b in bars_of([(s, min(e, SMT_T), l) for s, e, l in core if s < SMT_T])]
        p = [{"id": "core", "set": {"bars": core_b}}]
        p += [{"id": f"t{i}", "set": {"bars": thread_bars(th, i) if i < k else []}} for i in range(4)]
        p += [{"id": f"lt{i}", "set": {"tone": "ink" if i < k else "muted"}} for i in range(4)]
        out.append({"caption": cap(text), "patches": p + [chart()]})
    out.append({"caption": cap(f"A fifth thread would add nothing: utilisation is already 100 % with 4, because (c + s)/c = {SMT_C + SMT_S}/{SMT_C} = {num(F(SMT_C + SMT_S, SMT_C))} threads exactly cover the stall. Extra threads only fight over the cache."),
                "patches": []})
    core, th, work = runs_sw
    vals.append(num(round(100 * float(mp.smt_util(4, SMT_C, SMT_S, 1)), 1)))
    core_b = bars_of([(s, min(e, SMT_T), "sw" if l == "switch" else l) for s, e, l in core if s < SMT_T], {"sw": "warning"})
    out.append({"caption": cap("A real core pays for each switch (here 1 cycle to swap thread state, orange). With 4 threads the core now computes 2 of every 3 cycles, about 66.7 %. Fine-grained designs switch every cycle with no such cost; coarse-grained ones switch only on a long stall."),
                "patches": [{"id": "core", "set": {"bars": core_b}}] + [{"id": f"t{i}", "set": {"bars": thread_bars(th, i)}} for i in range(4)] + [chart()]})
    out.append({"caption": cap("So there are two levels of scheduling: the operating system picks which software thread runs on each hardware thread (logical CPU), and the core itself picks which hardware thread uses the pipeline in each cycle."),
                "patches": [{"id": "lcore", "set": {"tone": "accent"}}]})
    out.append({"caption": cap(f"The long-run utilisation is U = min(k·{SMT_C}/({SMT_C}+{SMT_S}+w), {SMT_C}/({SMT_C}+w)): enough threads cover the stall, but every switch costs w cycles, so the core can never pass {SMT_C}/({SMT_C}+w)."),
                "patches": []})
    return out


# ── 10. NUMA: the cost of running far from your memory ────────────────────────
def numa():
    L, R, N = NUMA["local"], NUMA["remote"], NUMA["accesses"]
    t_local = mp.numa_avg(L, R, 0) * N / 10**6   # ms
    t_remote = mp.numa_avg(L, R, 1) * N / 10**6
    t_mix = mp.numa_avg(L, R, F(1, 4)) * N / 10**6

    def build(W):
        wide = W > 400
        pad = 20 if wide else 10
        if wide:
            n0, n1 = (pad, 40), (W - pad - 280, 40)
            nw, nh = 280, 190
        else:
            n0, n1 = (pad, 30), (pad, 225)
            nw, nh = W - 2 * pad, 175
        els = []
        for k, (x, y) in enumerate([n0, n1]):
            els.append({"id": f"n{k}", "type": "box", "x": x, "y": y, "w": nw, "h": nh, "label": "", "tone": "muted", "dashed": True})
            els.append({"id": f"nl{k}", "type": "text", "x": x + 10, "y": y + 18, "text": f"node {k}", "anchor": "start", "size": 12, "tone": "muted"})
            els.append({"id": f"cpu{k}", "type": "box", "x": x + 16, "y": y + 34, "w": 108 if wide else 120, "h": 46, "label": f"CPUs {2 * k}–{2 * k + 1}", "size": 13})
            els.append({"id": f"mem{k}", "type": "box", "x": x + 16, "y": y + nh - 62, "w": nw - 32, "h": 46, "label": f"memory {k}" + (": thread X's pages" if k == 0 else ""), "size": 13 if wide else 12, "tone": "success" if k == 0 else "ink", "fill": "success" if k == 0 else "none"})
            els.append({"id": f"loc{k}", "type": "arrow", "from": f"cpu{k}", "to": f"mem{k}", "label": f"local {L} ns", "tone": "muted"})
        els.append({"id": "far", "type": "arrow", "from": "cpu1", "to": "mem0", "label": f"remote {R} ns", "tone": "muted", "hidden": True, "curve": 0.2 if wide else -0.3})
        els.append({"id": "x", "type": "node", "cx": n0[0] + (190 if wide else 200), "cy": n0[1] + 57, "r": 20, "label": "X", "tone": "accent", "fill": "accent"})
        els.append({"id": "x1", "type": "node", "cx": n1[0] + (190 if wide else 200), "cy": n1[1] + 57, "r": 20, "label": "X", "tone": "danger", "fill": "danger", "hidden": True})
        els.append({"id": "note", "type": "text", "x": W / 2, "y": 270 if wide else 425, "text": "", "size": 13 if wide else 11, "anchor": "middle"})
        return {"title": "NUMA: a thread should run near its memory", "height": 300 if wide else 450,
                "intro": f"Two NUMA nodes, each with its own CPUs and its own memory. A CPU reaches its own node's memory in {L} ns and the other node's in {R} ns. Thread X's pages live in memory 0.",
                "elements": els, "steps": [
                    {"caption": cap("Two nodes, each with two CPUs and its own memory bank. Thread X's pages were allocated in memory 0 (Linux 'first touch': the page lives where it was first written)."),
                     "patches": []},
                    {"caption": cap(f"X runs on node 0, next to its pages. Every cache-missing access is local: the CPU-to-memory arrow stays inside the node ({L} ns)."),
                     "patches": [{"id": "loc0", "set": {"tone": "success"}}, {"id": "note", "set": {"text": f"X on node 0: all accesses local ({L} ns)"}}]},
                    {"caption": cap(f"X makes {N:,} memory accesses that miss its caches — that is the whole cost of a memory-heavy program."),
                     "patches": [{"id": "note", "set": {"text": f"{N:,} cache-missing accesses to serve"}}]},
                    {"caption": cap(f"All local: {N:,} × {L} ns = {fmt(t_local)} ms of memory time."),
                     "patches": [{"id": "note", "set": {"text": f"all local: {N:,} × {L} ns = {fmt(t_local)} ms"}}]},
                    {"caption": cap("A load balancer that ignores NUMA moves X to node 1 (red X). Its pages stay in memory 0, so every access now crosses the interconnect."),
                     "patches": [{"id": "loc0", "set": {"tone": "muted"}}, {"id": "far", "set": {"hidden": False, "tone": "danger"}}, {"id": "x", "set": {"hidden": True}}, {"id": "x1", "set": {"hidden": False}},
                                 {"id": "note", "set": {"text": "X moved to node 1: pages still in memory 0"}}]},
                    {"caption": cap(f"All remote: {N:,} × {R} ns = {fmt(t_remote)} ms of memory time — {fmt(F(R, L))}× slower than local, for the same program."),
                     "patches": [{"id": "note", "set": {"text": f"all remote: {N:,} × {R} ns = {fmt(t_remote)} ms ({fmt(F(R, L))}× slower)"}}]},
                    {"caption": cap(f"Even a quarter of remote accesses hurts: average = 0.75 × {L} + 0.25 × {R} = {fmt(mp.numa_avg(L, R, F(1, 4)))} ns, so {fmt(t_mix)} ms in all. This is the same weighted-average formula as caches and TLBs in Chapter 5."),
                     "patches": [{"id": "far", "set": {"tone": "warning"}}, {"id": "x1", "set": {"tone": "warning", "fill": "warning"}}, {"id": "note", "set": {"text": f"¼ remote: avg {fmt(mp.numa_avg(L, R, F(1, 4)))} ns → {fmt(t_mix)} ms"}}]},
                    {"caption": cap("Rule: migration has a second cost on NUMA machines — remote memory. NUMA-aware schedulers keep a thread on its home node and balance within a node first, moving threads between nodes only for a large imbalance."),
                     "patches": [{"id": "note", "set": {"text": "NUMA rule: balance inside a node before crossing nodes"}}]},
                ]}

    return responsive(build)


# ── 11. Gang scheduling: the Ousterhout matrix ────────────────────────────────
def gang_matrix():
    rows_final = mp.ousterhout(GANG_JOBS, GANG_M)
    filled = sum(1 for r in rows_final for x in r if x)
    total = len(rows_final) * GANG_M

    def table(rows):
        return [["slot"] + [f"CPU {c}" for c in range(GANG_M)]] + [[str(i)] + [x or "·" for x in r] for i, r in enumerate(rows)]

    def build(W):
        wide = W > 400
        pad = 20 if wide else 10
        blank = [[""] * GANG_M for _ in rows_final]
        return {"title": "Gang scheduling: one time slot per gang", "height": 300,
                "intro": "Four CPUs. Five parallel jobs with 4, 2, 3, 1 and 2 threads. Gang scheduling gives every thread of a job a CPU in the SAME time slot; the slots then take turns, like round robin over rows.",
                "elements": [{"id": "tb", "type": "table", "x": pad if wide else 10, "y": 30, "cellW": 110 if wide else 64, "cellH": 34, "rows": table(blank), "header": True, "mono": True},
                             {"id": "note", "type": "text", "x": W / 2, "y": 260, "text": "", "size": 13 if wide else 11, "anchor": "middle"}],
                "steps": gang_steps(table, filled, total)}

    return responsive(build)


def gang_steps(table, filled, total):
    out = []
    out.append({"caption": cap("The matrix starts empty: one row per time slot, one column per CPU. Each gang must fit in a single row — all its threads run together or not at all."),
                "patches": []})
    so_far = []
    rows = []
    for name, k in GANG_JOBS:
        so_far.append((name, k))
        new = mp.ousterhout(so_far, GANG_M)
        r = next(i for i, row in enumerate(new) if f"{name}1" in row)
        cols = [c for c, x in enumerate(new[r]) if x.startswith(name) and x[len(name):].isdigit()]
        fresh = r >= len(rows)
        rows = new
        padded = rows + [[""] * GANG_M for _ in range(len(mp.ousterhout(GANG_JOBS, GANG_M)) - len(rows))]
        why = "No existing slot has enough free CPUs, so a new slot is opened" if fresh and r > 0 else ("It fills slot 0" if r == 0 else f"Slot {r} still has room, so it goes there")
        out.append({"caption": cap(f"Job {name} has {k} thread{'s' if k > 1 else ''}. {why}: all of {name}'s threads will run together in slot {r}."),
                    "patches": [{"id": "tb", "set": {"rows": table(padded), "highlight": [[r + 1, c + 1] for c in cols]}}]})
    out.append({"caption": cap("The CPUs now cycle through the slots top to bottom, one quantum each: slot 0 runs A's four threads, slot 1 runs B and D together, and so on. Partners are always on stage at the same time."),
                "patches": [{"id": "tb", "set": {"highlight": [[1, c + 1] for c in range(GANG_M)]}}, {"id": "note", "set": {"text": "CPUs cycle down the rows, one quantum per row"}}]})
    out.append({"caption": cap(f"{filled} of the {total} cells are used ({fmt(F(100 * filled, total))} %): the empty cells are CPU time lost to keeping gangs together. Idle cells can be lent to single-thread jobs that fit."),
                "patches": [{"id": "tb", "set": {"highlight": []}}, {"id": "note", "set": {"text": f"{filled} of {total} cells busy = {fmt(F(100 * filled, total))} %"}}]})
    return out


# ── 12. Why gangs: spinning threads ───────────────────────────────────────────
def gang_spin():
    loose, spin_l = mp.gang_progress(SPIN_LOOSE, SPIN_JOBS)
    gang, spin_g = mp.gang_progress(SPIN_GANG, SPIN_JOBS)

    def table(slots, upto):
        return [["slot", "CPU 0", "CPU 1"]] + [[str(i), s[0], s[1]] if i < upto else [str(i), "", ""] for i, s in enumerate(slots)]

    def build(W):
        wide = W > 400
        pad = 20 if wide else 10
        cw = 70 if wide else 52
        return {"title": "Without gangs, threads spin waiting for partners", "height": 420,
                "intro": "Two CPUs, two jobs A and B, each with two threads that must exchange data every quantum (each round of work needs both threads at once). A thread whose partner is not running spins on a lock for its whole quantum.",
                "elements": [{"id": "ta", "type": "table", "x": pad, "y": 40, "cellW": cw, "cellH": 30, "rows": table(SPIN_LOOSE, 0), "header": True, "mono": True},
                             {"id": "la", "type": "text", "x": pad, "y": 24, "text": "independent", "anchor": "start", "size": 13},
                             {"id": "tg", "type": "table", "x": (W - pad - 3 * cw), "y": 40, "cellW": cw, "cellH": 30, "rows": table(SPIN_GANG, 0), "header": True, "mono": True},
                             {"id": "lg", "type": "text", "x": (W - pad - 3 * cw), "y": 24, "text": "gang", "anchor": "start", "size": 13},
                             {"id": "ch", "type": "chart", "x": pad + (90 if wide else 0), "y": 220, "w": W - 2 * pad - (180 if wide else 0), "h": 180, "bars": [{"label": "independent", "value": 0}, {"label": "gang", "value": 0}], "max": 4, "label": "rounds of useful work in 4 slots"}],
                "steps": [
                    {"caption": cap("Independent scheduling: each CPU time-slices its own queue (CPU 0: A1, B1; CPU 1: B2, A2). Four slots follow; in each, highlight marks a thread whose partner is NOT running — it spins for the whole slot."),
                     "patches": []},
                    {"caption": cap("Slot 0: A1 runs with B2. Neither A2 nor B1 is on stage, so both threads spin (red cells)."),
                     "patches": [{"id": "ta", "set": {"rows": table(SPIN_LOOSE, 1), "highlight": [[1, 1], [1, 2]]}}]},
                    {"caption": cap("Slot 1: B1 with A2 — same problem, the other way round."),
                     "patches": [{"id": "ta", "set": {"rows": table(SPIN_LOOSE, 2), "highlight": [[1, 1], [1, 2], [2, 1], [2, 2]]}}]},
                    {"caption": cap("Slot 2: A1 with B2 again. The CPUs stay out of step for the whole run."),
                     "patches": [{"id": "ta", "set": {"rows": table(SPIN_LOOSE, 3), "highlight": [[i, j] for i in range(1, 4) for j in (1, 2)]}}]},
                    {"caption": cap("Slot 3: B1 with A2. All 8 thread-slots were spent spinning and the jobs made 0 rounds of progress — the CPU time was not wrong, only the pairing was."),
                     "patches": [{"id": "ta", "set": {"rows": table(SPIN_LOOSE, 4), "highlight": [[i, j] for i in range(1, 5) for j in (1, 2)]}},
                                 {"id": "ch", "set": {"bars": [{"label": "independent", "value": loose["A"] + loose["B"], "tone": "danger"}, {"label": "gang", "value": 0}]}}]},
                    {"caption": cap("Gang scheduling: slot 0 runs A1 with A2 — A's threads meet and finish one round of real work."),
                     "patches": [{"id": "tg", "set": {"rows": table(SPIN_GANG, 1), "highlight": [[1, 1], [1, 2]]}}]},
                    {"caption": cap("Slot 1 runs B1 with B2: B makes its round too. Partners are always on stage together."),
                     "patches": [{"id": "tg", "set": {"rows": table(SPIN_GANG, 2), "highlight": [[1, 1], [1, 2], [2, 1], [2, 2]]}}]},
                    {"caption": cap(f"Slots 2 and 3 give A and B a second round each. Total: {gang['A'] + gang['B']} rounds of progress, {spin_g} slots spinning. Same CPUs, same quanta: only the coordination changed."),
                     "patches": [{"id": "tg", "set": {"rows": table(SPIN_GANG, 4), "highlight": []}},
                                 {"id": "ch", "set": {"bars": [{"label": "independent", "value": loose["A"] + loose["B"], "tone": "danger"}, {"label": "gang", "value": gang["A"] + gang["B"], "tone": "success"}]}}]},
                ]}

    return responsive(build)


# ── 13. CFS: virtual runtime picks the next task ──────────────────────────────
def cfs_scene():
    ran, hist, cpu = mp.cfs(CFS_TASKS, 1, CFS_TICKS)
    names = [n for n, _, _ in CFS_TASKS]
    wt = {n: w for n, w, _ in CFS_TASKS}

    def build(W):
        wide = W > 400
        pad = 20 if wide else 10
        rows = [["task", "weight", "vruntime", "CPU time"]] + [[n, str(wt[n]), "–", "0"] for n in names]
        els = [
            {"id": "g", "type": "gantt", "x": pad, "y": 40, "w": W - 2 * pad, "h": 34, "t0": 0, "t1": CFS_TICKS, "bars": [], "cursor": 0, "label": "who runs, one 1 ms tick at a time"},
            {"id": "rq", "type": "queue", "x": pad, "y": 134, "cell": 46, "items": [], "cap": 4, "label": "tree order: smallest vruntime first", "mono": True},
            {"id": "tb", "type": "table", "x": (pad + 230) if wide else pad, "y": 120 if wide else 210, "cellW": 92 if wide else 80, "cellH": 26, "rows": rows, "header": True, "mono": True},
            {"id": "ch", "type": "chart", "x": pad + (60 if wide else 0), "y": 270 if wide else 360, "w": W - 2 * pad - (120 if wide else 0), "h": 150, "bars": [{"label": n, "value": 0} for n in names], "max": 3, "unit": "", "label": "vruntime (ms)"},
        ]
        return {"title": "CFS: run the task with the smallest virtual runtime", "height": 440 if wide else 530,
                "intro": "Three tasks start at time 0: A and B with weight 1 (a nice-0 task) and C with weight 2. Each tick, the task with the smallest vruntime runs, and its vruntime grows by tick ÷ weight. D (weight 1) arrives at t = 8.",
                "elements": els, "steps": cfs_steps(ran, hist, names, wt)}

    return responsive(build)


def cfs_steps(ran, hist, names, wt):
    out, shown = [], []
    cpu = {n: 0 for n in names}
    prev = {}
    for k, (n, vr) in enumerate(zip(ran, hist)):
        cpu[n] += 1
        if shown and shown[-1]["label"] == n:
            shown[-1] = {**shown[-1], "to": k + 1}
        else:
            shown.append({"from": k, "to": k + 1, "label": n})
        before = prev.get(n, vr[n] - F(1, wt[n]))
        order = sorted(vr, key=lambda x: (vr[x], names.index(x)))
        rows = [["task", "weight", "vruntime", "CPU time"]] + [[m, str(wt[m]), fmt(vr[m]) if m in vr else "–", str(cpu[m])] for m in names]
        i = names.index(n) + 1
        joined = ""
        if names[-1] in vr and names[-1] not in prev:
            joined = f" D arrived at t = {k}: it starts at min_vruntime = {fmt(vr['D'] if n != 'D' else before)}, not at 0, so it cannot hog the CPU to catch up."
        tie = " (a tie, broken by list order)" if sum(1 for m in prev if prev[m] == before) > 1 else ""
        out.append({"caption": cap(f"t = {k}: {n} has the smallest vruntime, {fmt(before)}{tie}, so it runs one tick. Its vruntime grows by 1 ÷ {wt[n]} = {fmt(F(1, wt[n]))}, to {fmt(vr[n])}.{joined}"),
                    "patches": [{"id": "g", "set": {"bars": [dict(b) for b in shown], "cursor": k + 1}}, {"id": "rq", "set": {"items": order, "highlight": [order.index(n)]}},
                                {"id": "tb", "set": {"rows": rows, "highlight": [[i, 2], [i, 3]]}},
                                {"id": "ch", "set": {"bars": [{"label": m, "value": num(vr.get(m, 0)), **({"tone": "accent"} if m == n else {})} for m in names]}}]})
        prev = dict(vr)
    out.append({"caption": cap("In the first 8 ticks A and B got 2 ms each and C got 4 ms: CPU time in proportion to weight 1 : 1 : 2, with all vruntimes equal at 2. From t = 8, D shares the CPU on equal terms. A heavier task's virtual clock runs slower. The kernel keeps tasks in a red-black tree ordered by vruntime and runs the leftmost."),
                "patches": [{"id": "rq", "set": {"highlight": []}}, {"id": "tb", "set": {"highlight": []}}]})
    return out


# ── 14. CFS weights, nice levels and slices ───────────────────────────────────
NICE_ROWS = [(-5, 3121), (-1, 1277), (0, 1024), (1, 820), (5, 335), (10, 110), (19, 15)]


def cfs_nice():
    sh = mp.share([1024, 335])
    sh01 = mp.share([1024, 820])
    slices = [12 * F(w, 4096) for w in (1024, 1024, 2048)]

    def build(W):
        wide = W > 400
        pad = 20 if wide else 10
        rows = [["nice", "weight"]] + [[str(n), ""] for n, _ in NICE_ROWS]
        els = [{"id": "tb", "type": "table", "x": pad, "y": 44, "cellW": 100 if wide else 80, "cellH": 26, "rows": rows, "header": True, "mono": True},
               {"id": "la", "type": "text", "x": pad, "y": 28, "text": "nice → weight", "anchor": "start", "size": 13},
               {"id": "ch", "type": "chart", "x": pad if not wide else pad + 240, "y": 44 if wide else 270, "w": W - pad - (240 if wide else 0) - pad, "h": 200, "bars": [{"label": "nice 0", "value": 0}, {"label": "nice 5", "value": 0}, {"label": "nice 1", "value": 0}], "max": 100, "unit": "%", "label": "CPU share vs a nice-0 task"},
               {"id": "note", "type": "text", "x": pad, "y": 300 if wide else 495, "text": "", "anchor": "start", "size": 13 if wide else 11}]
        return {"title": "CFS weights: nice levels and slices", "height": 330 if wide else 530,
                "intro": "A task's weight comes from its nice value: nice 0 is 1024, and each nice step multiplies the weight by about 1.25. vruntime grows as Δt × 1024/w, so shares end up proportional to weights.",
                "elements": els, "steps": cfs_nice_steps(sh, sh01, slices)}

    return responsive(build)


def cfs_nice_steps(sh, sh01, slices):
    out = [{"caption": cap("CFS gives every task a weight from its nice value and always runs the smallest vruntime. Two consequences to watch: shares become proportional to weights, and slices shrink when many tasks share the CPU."),
            "patches": []}]
    out.append({"caption": cap("The weight table fills in: nice −5 is 3121 (a very important task ages slowly), nice 0 is 1024, nice 5 is 335, nice 19 is 15. Each step of nice changes the weight by a factor of about 1.25."),
                "patches": [{"id": "tb", "set": {"rows": [["nice", "weight"]] + [[str(n), str(w)] for n, w in NICE_ROWS]}}]})
    out.append({"caption": cap(f"Two CPU-bound tasks, nice 0 (1024) and nice 5 (335): shares are 1024/1359 = {fmt(100 * sh[0])} % and 335/1359 = {fmt(100 * sh[1])} %. The nicer task gets about a quarter of the CPU — roughly 10 % less CPU per nice level."),
                "patches": [{"id": "ch", "set": {"bars": [{"label": "nice 0", "value": num(100 * sh[0]), "tone": "accent"}, {"label": "nice 5", "value": num(100 * sh[1]), "tone": "info"}, {"label": "nice 1", "value": 0}]}},
                            {"id": "note", "set": {"text": f"nice 0 vs nice 5: {fmt(100 * sh[0])} % vs {fmt(100 * sh[1])} %"}}]})
    out.append({"caption": cap(f"Nice 0 against nice 1: {fmt(100 * sh01[0])} % against {fmt(100 * sh01[1])} % — one nice level is about a 10 % CPU difference, the rule of thumb."),
                "patches": [{"id": "ch", "set": {"bars": [{"label": "nice 0", "value": num(100 * sh[0]), "tone": "accent"}, {"label": "nice 5", "value": num(100 * sh[1]), "tone": "info"}, {"label": "nice 1", "value": num(100 * sh01[1]), "tone": "warning"}]}},
                            {"id": "note", "set": {"text": f"nice 0 vs nice 1: {fmt(100 * sh01[0])} % vs {fmt(100 * sh01[1])} %"}}]})
    out.append({"caption": cap(f"vruntime check: a nice-5 task running for 10 ms gains Δvruntime = 10 × 1024/335 = {fmt(round(10 * 1024 / 335, 2))} ms of virtual time, so it must wait about three times as long as a nice-0 task to be 'behind' again."),
                "patches": [{"id": "note", "set": {"text": f"Δvruntime = Δt × 1024/w: 10 ms at nice 5 → +{fmt(round(10 * 1024 / 335, 2))} ms vruntime"}}]})
    out.append({"caption": cap(f"Slices: with a target latency of 12 ms and weights 1024, 1024, 2048, each task's slice is 12 × w/4096 → {fmt(slices[0])}, {fmt(slices[1])} and {fmt(slices[2])} ms. One round serves everyone, heavier tasks getting longer slices."),
                "patches": [{"id": "note", "set": {"text": f"slices for 12 ms target: {fmt(slices[0])}, {fmt(slices[1])}, {fmt(slices[2])} ms"}}]})
    out.append({"caption": cap("But 40 equal tasks would get 12/40 = 0.3 ms each, below the 0.75 ms minimum granularity. Each gets the 0.75 ms floor and one round takes 40 × 0.75 = 30 ms: the floor exists so tiny slices are not eaten by context switches."),
                "patches": [{"id": "note", "set": {"text": "40 tasks: slice floor 0.75 ms → one round = 30 ms, past the target"}}]})
    out.append({"caption": cap("Summary: CPU share = weight ÷ Σweights; vruntime grows at 1024/w times real time; slices are target latency × w/Σw with a minimum-granularity floor. All three follow from one rule — always run the smallest vruntime."),
                "patches": []})
    return out


# ── 15. List scheduling and LPT on three CPUs ─────────────────────────────────
def lpt_scene():
    lst = mp.list_schedule(LPT_JOBS, 3, "list")
    lpt = mp.list_schedule(LPT_JOBS, 3, "lpt")
    lb = mp.lower_bound(LPT_JOBS, 3)
    T = num(lst.makespan)

    def build(W):
        wide = W > 400
        pad = 20 if wide else 10
        els = cpu_rows(3, T, W, 40, 60, pad)
        els.append({"id": "ch", "type": "chart", "x": pad + (90 if wide else 0), "y": 230, "w": W - 2 * pad - (180 if wide else 0), "h": 170, "bars": [{"label": "list order", "value": 0}, {"label": "LPT", "value": 0}, {"label": "lower bound", "value": 0}], "max": 12, "label": "makespan (time the last job ends)"})
        return {"title": "List scheduling and LPT on three CPUs", "height": 420,
                "intro": "Six independent jobs, all ready at time 0, with lengths J1 2, J2 3, J3 4, J4 6, J5 2, J6 7 (total 24). Each job goes to whichever CPU becomes free first.",
                "elements": els, "steps": lpt_steps(lst, lpt, lb)}

    return responsive(build)


def lpt_steps(lst, lpt, lb):
    out = []
    for r, name in ((lst, "list"), (lpt, "LPT")):
        shown = {0: [], 1: [], 2: []}
        if name == "LPT":
            out.append({"caption": cap("LPT (longest processing time first): sort the jobs longest first, J6 7, J4 6, J3 4, J2 3, J1 2, J5 2, then do the same greedy assignment."),
                        "patches": [{"id": f"g{c}", "set": {"bars": [], "cursor": 0}} for c in range(3)]})
        for t, c, n, _, left in r.log:
            shown[c].append({"from": num(t), "to": num(r.completion[n]), "label": n})
            out.append({"caption": cap(f"{name}: t = {fmt(t)}, CPU {c} is the first free CPU, so it takes {n} (length {fmt(r.burst[n])}) and finishes it at {fmt(r.completion[n])}."),
                        "patches": [{"id": f"g{c}", "set": {"bars": [dict(b) for b in shown[c]], "cursor": num(t)}}] + [{"id": f"l{k}", "set": {"tone": "accent" if k == c else "ink"}} for k in range(3)]})
        if name == "list":
            out.append({"caption": cap(f"In the given order the long job J6 comes last and lands on top of CPU 2's work: makespan {fmt(r.makespan)}, while CPU 1 is idle from {fmt(r.cpu_end(1))}."),
                        "patches": [{"id": "ch", "set": {"bars": [{"label": "list order", "value": num(r.makespan), "tone": "danger"}, {"label": "LPT", "value": 0}, {"label": "lower bound", "value": 0}]}}]})
    out.append({"caption": cap(f"LPT ends at {fmt(lpt.makespan)}. No schedule can beat max(total ÷ CPUs, longest job) = max(24 ÷ 3, 7) = {fmt(lb)}, and trying every assignment shows {fmt(mp.brute_opt(LPT_JOBS, 3))} is the best possible here, so LPT is optimal on this input."),
                "patches": [{"id": f"l{k}", "set": {"tone": "ink"}} for k in range(3)] + [{"id": "ch", "set": {"bars": [{"label": "list order", "value": num(lst.makespan), "tone": "danger"}, {"label": "LPT", "value": num(lpt.makespan), "tone": "success"}, {"label": "lower bound", "value": num(lb), "tone": "info"}]}}]})
    return out


# ── 16. LPT at its worst: the tight bound on three CPUs ───────────────────────
def lpt_tight():
    t = mp.list_schedule(TIGHT_JOBS, 3, "lpt")
    opt = mp.brute_opt(TIGHT_JOBS, 3)
    T = num(t.makespan)

    def build(W):
        wide = W > 400
        pad = 20 if wide else 10
        els = cpu_rows(3, T, W, 40, 60, pad)
        els.append({"id": "ch", "type": "chart", "x": pad + (90 if wide else 0), "y": 230, "w": W - 2 * pad - (180 if wide else 0), "h": 170, "bars": [{"label": "LPT", "value": 0}, {"label": "optimal", "value": 0}], "max": 12, "label": "makespan"})
        els.append({"id": "note", "type": "text", "x": pad, "y": 420, "text": "", "anchor": "start", "size": 13 if wide else 11})
        return {"title": "LPT's worst case on three CPUs", "height": 450,
                "intro": "Seven jobs: 5, 5, 4, 4, 3, 3, 3 on three CPUs. LPT sorts longest first and greedily fills the first free CPU. Watch where the last job lands.",
                "elements": els, "steps": lpt_tight_steps(t, opt)}

    return responsive(build)


def lpt_tight_steps(t, opt):
    out = [{"caption": cap("Jobs A 5, B 5, C 4, D 4, E 3, F 3, G 3, all ready at time 0. Total work 27, so the lower bound is max(27/3, 5) = 9."),
            "patches": []}]
    shown = {0: [], 1: [], 2: []}
    for tt, c, n, _, _ in t.log:
        shown[c].append({"from": num(tt), "to": num(t.completion[n]), "label": n})
        out.append({"caption": cap(f"t = {fmt(tt)}: CPU {c} is free first and LPT takes the next longest job, {n} ({fmt(t.burst[n])}), finishing at {fmt(t.completion[n])}."),
                    "patches": [{"id": f"g{c}", "set": {"bars": [dict(b) for b in shown[c]], "cursor": num(tt)}}] + [{"id": f"l{k}", "set": {"tone": "accent" if k == c else "ink"}} for k in range(3)]})
    out.append({"caption": cap(f"LPT ends at {fmt(t.makespan)}: it paired the two 5s with 3s and left the three 3s together, so one CPU got 5+3+3 = 11. A better packing is 5+4, 5+4, 3+3+3 = loads 9, 9, 9, which meets the lower bound, so OPT = {fmt(opt)}."),
                "patches": [{"id": f"l{k}", "set": {"tone": "ink"}} for k in range(3)] +
                           [{"id": "ch", "set": {"bars": [{"label": "LPT", "value": num(t.makespan), "tone": "danger"}, {"label": "optimal", "value": num(opt), "tone": "success"}]}},
                            {"id": "note", "set": {"text": f"LPT {fmt(t.makespan)} vs OPT {fmt(opt)}: ratio {fmt(F(t.makespan, opt))}"}}]})
    out.append({"caption": cap(f"Ratio {fmt(t.makespan)}/{fmt(opt)} = {fmt(F(t.makespan, opt))}, and the LPT bound for m = 3 is 4/3 − 1/(3·3) = {fmt(mp.lpt_bound(3))}. The bound is reached exactly: this input is the worst case."),
                "patches": []})
    return out


# ── 17. SPT minimises average completion time ─────────────────────────────────
def spt_scene():
    ls, lp, sp = (mp.list_schedule(LPT_JOBS, 3, r) for r in ("list", "lpt", "spt"))
    T = num(sp.makespan)

    def build(W):
        wide = W > 400
        pad = 20 if wide else 10
        els = cpu_rows(3, T, W, 40, 60, pad)
        els.append({"id": "ch", "type": "chart", "x": pad + (90 if wide else 0), "y": 230, "w": W - 2 * pad - (180 if wide else 0), "h": 170, "bars": [{"label": "SPT", "value": 0}, {"label": "list", "value": 0}, {"label": "LPT", "value": 0}], "max": 8, "label": "average completion time"})
        els.append({"id": "note", "type": "text", "x": pad, "y": 420, "text": "", "anchor": "start", "size": 13 if wide else 11})
        return {"title": "SPT: best average completion, not best makespan", "height": 450,
                "intro": "The six jobs J1 2, J2 3, J3 4, J4 6, J5 2, J6 7 on three CPUs, scheduled shortest-first (SPT). Short jobs go first and finish early; the long jobs fill the gaps at the end.",
                "elements": els, "steps": spt_steps(ls, lp, sp)}

    return responsive(build)


def spt_steps(ls, lp, sp):
    out = [{"caption": cap("SPT order: J1 2, J5 2, J2 3, J3 4, J4 6, J6 7. Each job goes to the first free CPU."),
            "patches": []}]
    shown = {0: [], 1: [], 2: []}
    for t, c, n, _, _ in sp.log:
        shown[c].append({"from": num(t), "to": num(sp.completion[n]), "label": n})
        out.append({"caption": cap(f"t = {fmt(t)}: CPU {c} takes {n} (length {fmt(sp.burst[n])}), finishing at {fmt(sp.completion[n])}."),
                    "patches": [{"id": f"g{c}", "set": {"bars": [dict(b) for b in shown[c]], "cursor": num(t)}}] + [{"id": f"l{k}", "set": {"tone": "accent" if k == c else "ink"}} for k in range(3)]})
    out.append({"caption": cap(f"Completions: J1 {fmt(sp.completion['J1'])}, J5 {fmt(sp.completion['J5'])}, J2 {fmt(sp.completion['J2'])}, J3 {fmt(sp.completion['J3'])}, J4 {fmt(sp.completion['J4'])}, J6 {fmt(sp.completion['J6'])}. Sum {fmt(sum(sp.completion.values()))}, average {fmt(sp.avg_turnaround)} ≈ 5.17 — the smallest of the three orders. But the makespan is {fmt(sp.makespan)}, worse than LPT's {fmt(lp.makespan)}."),
                "patches": [{"id": f"l{k}", "set": {"tone": "ink"}} for k in range(3)] +
                           [{"id": "ch", "set": {"bars": [{"label": "SPT", "value": num(sp.avg_turnaround), "tone": "success"}, {"label": "list", "value": num(ls.avg_turnaround), "tone": "warning"}, {"label": "LPT", "value": num(lp.avg_turnaround), "tone": "danger"}]}},
                            {"id": "note", "set": {"text": f"avg SPT {round(float(sp.avg_turnaround), 2)} < list {round(float(ls.avg_turnaround), 2)} < LPT {round(float(lp.avg_turnaround), 2)} · makespan {fmt(sp.makespan)}/{fmt(ls.makespan)}/{fmt(lp.makespan)}"}}]})
    out.append({"caption": cap(f"So the two goals pull apart: SPT minimises the average completion time ({fmt(sp.avg_turnaround)} vs list {fmt(ls.avg_turnaround)} and LPT {fmt(lp.avg_turnaround)}), while LPT minimises the makespan ({fmt(lp.makespan)} vs SPT {fmt(sp.makespan)}). Pick the order by the goal — the same lesson as SJF versus finishing everything early on one shared queue."),
                "patches": []})
    return out


# ── 18. PYQ walkthrough: GATE 2007 matching question ──────────────────────────
def pyq_2007():
    def build(W):
        wide = W > 400
        pad = 20 if wide else 8
        lw = 240 if wide else 150
        rx = (W - pad - lw) if wide else (pad + lw + 20)
        ys = [60, 130, 200]
        els = []
        left = [("p", "P · Gang scheduling"), ("q", "Q · Rate monotonic"), ("r", "R · Fair share")]
        right = [("n3", "3 · Thread scheduling"), ("n2", "2 · Real-time sched."), ("n1", "1 · Guaranteed sched.")]
        for (pid, pl), y in zip(left, ys):
            els.append({"id": pid, "type": "box", "x": pad, "y": y, "w": lw, "h": 52, "label": pl, "size": 12 if wide else 11, "tone": "subject", "fill": "subject"})
        for (nid, nl), y in zip(right, ys):
            els.append({"id": nid, "type": "box", "x": rx, "y": y, "w": lw, "h": 52, "label": nl, "size": 12 if wide else 11})
        els.append({"id": "aP", "type": "arrow", "from": "p", "to": "n3", "label": "3", "tone": "accent", "hidden": True, "curve": 0.12 if wide else 0})
        els.append({"id": "aQ", "type": "arrow", "from": "q", "to": "n2", "label": "2", "tone": "accent", "hidden": True, "curve": 0.12 if wide else 0})
        els.append({"id": "aR", "type": "arrow", "from": "r", "to": "n1", "label": "1", "tone": "accent", "hidden": True, "curve": 0.12 if wide else 0})
        els.append({"id": "key", "type": "text", "x": W / 2, "y": 290, "text": "", "anchor": "middle", "size": 14 if wide else 12, "weight": "bold"})
        return {"title": "GATE 2007 walkthrough: match each scheduler to its purpose", "height": 320,
                "intro": "GATE CSE 2007 Q16 (1 mark): match Group 1 (P gang scheduling, Q rate-monotonic, R fair share) to Group 2 (1 guaranteed scheduling, 2 real-time scheduling, 3 thread scheduling).",
                "elements": els, "steps": [
                    {"caption": cap("Read the two groups. The question tests the PURPOSE of each named policy, not its mechanics — match what each one is FOR."),
                     "patches": []},
                    {"caption": cap("Group 2 recap: guaranteed scheduling promises each user a fixed CPU share; real-time scheduling meets deadlines (fixed priorities by period); thread scheduling runs the threads of one parallel job together."),
                     "patches": []},
                    {"caption": cap("P — gang scheduling runs ALL threads of one parallel job at the same time on different CPUs and switches whole gangs together. That is scheduling of THREADS: P → 3."),
                     "patches": [{"id": "aP", "set": {"hidden": False}}, {"id": "p", "set": {"tone": "accent"}}, {"id": "n3", "set": {"tone": "accent", "fill": "accent"}}]},
                    {"caption": cap("Q — rate-monotonic assigns each periodic task a FIXED priority from its period (shorter period, higher priority), for tasks with deadlines. That is REAL-TIME scheduling: Q → 2."),
                     "patches": [{"id": "aQ", "set": {"hidden": False}}, {"id": "q", "set": {"tone": "accent"}}, {"id": "n2", "set": {"tone": "accent", "fill": "accent"}}]},
                    {"caption": cap("R — fair-share divides the CPU among USERS or groups by agreed shares, so one user's many processes cannot grab more. That is GUARANTEED scheduling: R → 1."),
                     "patches": [{"id": "aR", "set": {"hidden": False}}, {"id": "r", "set": {"tone": "accent"}}, {"id": "n1", "set": {"tone": "accent", "fill": "accent"}}]},
                    {"caption": cap("Check the reverse: no other pairing makes sense — gang scheduling promises no shares and no deadlines; rate-monotonic says nothing about threads of one job; fair share is not a real-time policy."),
                     "patches": [{"id": "aP", "set": {"tone": "success"}}, {"id": "aQ", "set": {"tone": "success"}}, {"id": "aR", "set": {"tone": "success"}}]},
                    {"caption": cap("Eliminate the options: B swaps P and R, C makes gang real-time, D makes rate-monotonic a thread policy. Only A has all three pairs right."),
                     "patches": []},
                    {"caption": cap("The matches are P-3, Q-2, R-1, which is option A — the official key."),
                     "patches": [{"id": "key", "set": {"text": "P-3; Q-2; R-1  →  option A"}}]},
                ]}

    return responsive(build)


SCENES = {
    "os-mp-global-queue": global_queue,
    "os-mp-global-sjf": global_sjf,
    "os-mp-amp": amp_scene,
    "os-mp-lock": lock_scene,
    "os-mp-pull-migration": pull_migration,
    "os-mp-pull-cold": pull_cold,
    "os-mp-push-migration": push_migration,
    "os-mp-affinity": affinity,
    "os-mp-smt": smt_scene,
    "os-mp-numa": numa,
    "os-mp-gang-matrix": gang_matrix,
    "os-mp-gang-spin": gang_spin,
    "os-mp-cfs": cfs_scene,
    "os-mp-cfs-nice": cfs_nice,
    "os-mp-lpt": lpt_scene,
    "os-mp-lpt-tight": lpt_tight,
    "os-mp-spt": spt_scene,
    "os-mp-pyq-2007": pyq_2007,
}

if __name__ == "__main__":
    for name, fn in SCENES.items():
        print(save_viz(name, fn()))
