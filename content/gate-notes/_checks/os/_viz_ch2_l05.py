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


# ── 1. One shared ready queue, two CPUs ───────────────────────────────────────
def global_queue():
    r = mp.global_queue(GLOBAL_JOBS, 2, "fcfs")
    T = num(r.makespan)
    names = [n for n, _, _ in GLOBAL_JOBS]
    arr = {n: a for n, a, _ in GLOBAL_JOBS}

    def build(W):
        wide = W > 400
        pad = 20 if wide else 10
        rows = [["", "AT", "BT", "CPU", "start", "wait"]] + [[n, str(a), str(b), "", "", ""] for n, a, b in GLOBAL_JOBS]
        els = [{"id": "rq", "type": "queue", "x": pad, "y": 40, "cell": 46 if wide else 42, "items": [], "cap": 5, "label": "one shared ready queue (FCFS)", "mono": True}]
        els += cpu_rows(2, T, W, 126, 66, pad)
        els.append({"id": "tb", "type": "table", "x": pad if wide else 10, "y": 266, "cellW": 92 if wide else 53, "cellH": 26, "rows": rows, "header": True, "mono": True})
        return {"title": "Two CPUs share one ready queue", "height": 440,
                "intro": "Five processes arrive at times 0, 1, 2, 3 and 5. Both CPUs take work from the same FCFS queue: whichever CPU is free takes the process at the front. CPU 0 chooses first when both are free.",
                "elements": els, "steps": global_steps(r, names, arr, rows)}

    return responsive(build)


def global_steps(r, names, arr, rows):
    out, shown = [], {0: [], 1: []}
    rows = [list(x) for x in rows]
    for t, c, n, _, left in r.log:
        segs = [s for s in r.segments[c] if s[1] <= r.completion[n]]
        shown[c] = bars_of(segs)
        i = names.index(n) + 1
        rows[i][3], rows[i][4], rows[i][5] = str(c), fmt(t), fmt(r.waiting[n])
        why = f"it arrived at {fmt(arr[n])}, so it waited {fmt(r.waiting[n])}" if r.waiting[n] else f"it arrived at {fmt(arr[n])} and starts at once"
        q = ", ".join(left) if left else "nobody"
        out.append({"caption": cap(f"t = {fmt(t)}: CPU {c} is free and takes {n} from the front of the shared queue ({why}). {n} runs to {fmt(r.completion[n])}. Still waiting: {q}."),
                    "patches": [{"id": "rq", "set": {"items": list(left)}}, {"id": f"g{c}", "set": {"bars": shown[c], "cursor": num(t)}},
                                {"id": f"l{c}", "set": {"tone": "accent"}}, {"id": f"l{1 - c}", "set": {"tone": "ink"}},
                                {"id": "tb", "set": {"rows": [list(x) for x in rows], "highlight": [[i, 3], [i, 4], [i, 5]]}}]})
    w = r.waiting
    out.append({"caption": cap(f"All done at t = {fmt(r.makespan)}. Average waiting = ({' + '.join(fmt(w[n]) for n in names)}) / {len(names)} = {fmt(r.avg_waiting)}. No CPU sat idle while a process waited: that is the strength of one shared queue. Its cost is the lock every CPU must take to use it."),
                "patches": [{"id": "l0", "set": {"tone": "ink"}}, {"id": "l1", "set": {"tone": "ink"}}, {"id": "g0", "set": {"cursor": num(r.makespan)}},
                            {"id": "tb", "set": {"highlight": [[i, 5] for i in range(1, len(names) + 1)]}}]})
    return out


# ── 2. Per-CPU queues and pull migration ─────────────────────────────────────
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


# ── 3. Push migration ────────────────────────────────────────────────────────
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
    for t, n, hi, lo, _ in push.migrated:
        qs[hi].remove(n)
        qs[lo].append(n)
        lens = [len(q) for q in qs]
        out.append({"caption": cap(f"t = {fmt(t)}: the balancer sees queue lengths that differ by 2 or more, so it pushes {n} from the back of CPU {hi}'s queue to CPU {lo}'s queue. Lengths are now {lens[0]}, {lens[1]}, {lens[2]}."),
                    "patches": [{"id": f"q{k}", "set": {"items": list(qs[k]), "highlight": [qs[k].index(n)] if n in qs[k] else []}} for k in range(3)]})
    out.append({"caption": cap("Every queue now holds two jobs, so the balancer stops. Each CPU runs its own queue in order."),
                "patches": [{"id": f"q{k}", "set": {"items": [], "highlight": []}} for k in range(3)] + [{"id": f"g{c}", "set": {"bars": bars_of(push.segments[c], {"C": "info", "D": "info"}), "cursor": num(push.cpu_end(c))}} for c in range(3)]})
    out.append({"caption": cap(f"Push ends at {fmt(push.makespan)}, pull at {fmt(pull.makespan)}. Counting jobs is a rough measure of load: CPU 0 kept A and B (9 units) while the others got 5 each. Real balancers weigh the work, and Linux uses both push and pull."),
                "patches": [{"id": "ch", "set": {"bars": [{"label": "none", "value": 14, "tone": "danger"}, {"label": "push", "value": num(push.makespan), "tone": "warning"}, {"label": "pull", "value": num(pull.makespan), "tone": "success"}]}}]})
    return out


# ── 4. Processor affinity: wait for the warm CPU or move and refill? ────────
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
                    {"caption": cap(f"Stay (affinity kept): A waits for CPU 0. B runs 0–3, then A runs 3–{fmt(stay.completion['A'])} with a warm cache. CPU 1 idles the whole time."),
                     "patches": [{"id": "g0", "set": {"bars": bars_of(stay.segments[0], {"A": "success"})}}, {"id": "g1", "set": {"bars": []}},
                                 {"id": "ch", "set": {"bars": [{"label": "stay", "value": num(stay.completion["A"]), "tone": "success"}, {"label": "move, refill 4", "value": 0}, {"label": "move, refill 2", "value": 0}]}}]},
                    {"caption": cap(f"Move: CPU 1 pulls A at once. A's data must first be fetched into CPU 1's cache, which slows A by 4 units (orange). A finishes at {fmt(mv4.completion['A'])}: one unit LATER than waiting 3 units for the warm CPU."),
                     "patches": [{"id": "g0", "set": {"bars": bars_of(mv4.segments[0])}}, {"id": "g1", "set": {"bars": bars_of(mv4.segments[1], {"A": "info"})}},
                                 {"id": "c1", "set": {"label": "CPU 1 cache: refilling", "tone": "warning", "fill": "warning"}},
                                 {"id": "ch", "set": {"bars": [{"label": "stay", "value": num(stay.completion["A"]), "tone": "success"}, {"label": "move, refill 4", "value": num(mv4.completion["A"]), "tone": "danger"}, {"label": "move, refill 2", "value": 0}]}}]},
                    {"caption": cap(f"If the refill cost only 2 units (a smaller working set), moving wins: A finishes at {fmt(mv2.completion['A'])}. Rule: move a process away from its warm CPU only when it would wait there longer than the refill costs."),
                     "patches": [{"id": "g1", "set": {"bars": bars_of(mv2.segments[1], {"A": "info"})}},
                                 {"id": "ch", "set": {"bars": [{"label": "stay", "value": num(stay.completion["A"]), "tone": "success"}, {"label": "move, refill 4", "value": num(mv4.completion["A"]), "tone": "danger"}, {"label": "move, refill 2", "value": num(mv2.completion["A"]), "tone": "success"}]}}]},
                ]}

    return responsive(build)


# ── 5. Hardware threads hide memory stalls ───────────────────────────────────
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

    for k, text in [(1, "One thread: it computes 2 cycles, then the core sits idle for 6 cycles while the cache miss is served. The core computes only 2 of every 8 cycles: 25 %."),
                    (2, "Two hardware threads: when T0 stalls, the core runs T1. Now 4 of every 8 cycles are used: 50 %. The operating system sees each hardware thread as a separate logical CPU."),
                    (4, "Four hardware threads: by the time T3 stalls, T0's memory access has completed, so the core never idles: 100 %. This is why chips run 2 (or more) threads per core.")]:
        core, th, work = runs[k]
        vals.append(num(F(100) * mp.smt_util(k, SMT_C, SMT_S)))
        assert work == mp.smt_util(k, SMT_C, SMT_S) * SMT_T
        core_b = [b for b in bars_of([(s, min(e, SMT_T), l) for s, e, l in core if s < SMT_T])]
        p = [{"id": "core", "set": {"bars": core_b}}]
        p += [{"id": f"t{i}", "set": {"bars": thread_bars(th, i) if i < k else []}} for i in range(4)]
        p += [{"id": f"lt{i}", "set": {"tone": "ink" if i < k else "muted"}} for i in range(4)]
        out.append({"caption": cap(text), "patches": p + [chart()]})
    core, th, work = runs_sw
    vals.append(num(round(100 * float(mp.smt_util(4, SMT_C, SMT_S, 1)), 1)))
    core_b = bars_of([(s, min(e, SMT_T), "sw" if l == "switch" else l) for s, e, l in core if s < SMT_T], {"sw": "warning"})
    out.append({"caption": cap("A real core pays for each switch (here 1 cycle to swap thread state, orange). With 4 threads the core now computes 2 of every 3 cycles, about 66.7 %. Fine-grained designs switch every cycle with no such cost; coarse-grained ones switch only on a long stall."),
                "patches": [{"id": "core", "set": {"bars": core_b}}] + [{"id": f"t{i}", "set": {"bars": thread_bars(th, i)}} for i in range(4)] + [chart()]})
    out.append({"caption": cap("So there are two levels of scheduling: the operating system picks which software thread runs on each hardware thread (logical CPU), and the core itself picks which hardware thread uses the pipeline in each cycle."),
                "patches": [{"id": "lcore", "set": {"tone": "accent"}}]})
    return out


# ── 6. NUMA: the cost of running far from your memory ────────────────────────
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
            n0, n1 = (pad, 30), (pad, 200)
            nw, nh = W - 2 * pad, 150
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
        els.append({"id": "note", "type": "text", "x": W / 2, "y": 270 if wide else 392, "text": "", "size": 13 if wide else 11})
        return {"title": "NUMA: a thread should run near its memory", "height": 300 if wide else 410,
                "intro": f"Two NUMA nodes, each with its own CPUs and its own memory. A CPU reaches its own node's memory in {L} ns and the other node's in {R} ns. Thread X's pages live in memory 0.",
                "elements": els, "steps": [
                    {"caption": cap(f"X runs on node 0. All its memory accesses are local: {N:,} accesses × {L} ns = {fmt(t_local)} ms of memory time."),
                     "patches": [{"id": "loc0", "set": {"tone": "success"}}, {"id": "note", "set": {"text": f"all local: {fmt(t_local)} ms"}}]},
                    {"caption": cap(f"A load balancer that ignores NUMA moves X to node 1. Its pages stay in memory 0, so every access crosses the interconnect: {N:,} × {R} ns = {fmt(t_remote)} ms, {fmt(F(R, L))} times slower."),
                     "patches": [{"id": "loc0", "set": {"tone": "muted"}}, {"id": "far", "set": {"hidden": False, "tone": "danger"}}, {"id": "x", "set": {"hidden": True}}, {"id": "x1", "set": {"hidden": False}},
                      {"id": "note", "set": {"text": f"all remote: {fmt(t_remote)} ms"}}]},
                    {"caption": cap(f"Even a quarter of remote accesses hurts: 0.75 × {L} + 0.25 × {R} = {fmt(mp.numa_avg(L, R, F(1, 4)))} ns on average, {fmt(t_mix)} ms in all. NUMA-aware schedulers keep a thread on its home node and balance first within a node."),
                     "patches": [{"id": "far", "set": {"tone": "warning"}}, {"id": "x1", "set": {"tone": "warning", "fill": "warning"}}, {"id": "note", "set": {"text": f"¼ remote: {fmt(t_mix)} ms"}}]},
                ]}

    spec = responsive(build)
    # X moves to node 1 in step 2 and stays there (patched geometry is per layout, so move it with the layout's numbers).
    return spec


# ── 7. Gang scheduling: the Ousterhout matrix ────────────────────────────────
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
                             {"id": "note", "type": "text", "x": W / 2, "y": 260, "text": "", "size": 13 if wide else 11}],
                "steps": gang_steps(table, filled, total)}

    return responsive(build)


def gang_steps(table, filled, total):
    out = []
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
        why = "No existing slot has enough free CPUs, so a new slot is opened" if fresh and r > 0 else ("It fills slot 0" if r == 0 else f"Slot {r} still has {GANG_M - sum(1 for x in rows[r] if x) + k} free CPUs, so it goes there")
        out.append({"caption": cap(f"Job {name} has {k} thread{'s' if k > 1 else ''}. {why}: all of {name}'s threads will run together in slot {r}."),
                    "patches": [{"id": "tb", "set": {"rows": table(padded), "highlight": [[r + 1, c + 1] for c in cols]}}]})
    out.append({"caption": cap(f"The CPUs cycle through the {len(rows)} slots, one quantum each. {filled} of the {total} cells are used ({fmt(F(100 * filled, total))} %): the empty cells are CPU time lost to keeping gangs together. Idle cells can be lent to single-thread jobs that fit."),
                "patches": [{"id": "tb", "set": {"highlight": []}}, {"id": "note", "set": {"text": f"{filled} of {total} cells busy = {fmt(F(100 * filled, total))} %"}}]})
    return out


# ── 8. Why gangs: spinning threads ───────────────────────────────────────────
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
                             {"id": "tg", "type": "table", "x": (W - pad - 3 * cw) if wide else (W - pad - 3 * cw), "y": 40, "cellW": cw, "cellH": 30, "rows": table(SPIN_GANG, 0), "header": True, "mono": True},
                             {"id": "lg", "type": "text", "x": (W - pad - 3 * cw), "y": 24, "text": "gang", "anchor": "start", "size": 13},
                             {"id": "ch", "type": "chart", "x": pad + (90 if wide else 0), "y": 220, "w": W - 2 * pad - (180 if wide else 0), "h": 180, "bars": [{"label": "independent", "value": 0}, {"label": "gang", "value": 0}], "max": 4, "label": "rounds of useful work in 4 slots"}],
                "steps": [
                    {"caption": cap("Independent scheduling: each CPU time-slices its own queue (CPU 0: A1, B1; CPU 1: B2, A2). In slot 0, A1 runs with B2: neither partner is running, so both spin."),
                     "patches": [{"id": "ta", "set": {"rows": table(SPIN_LOOSE, 1), "highlight": [[1, 1], [1, 2]]}}]},
                    {"caption": cap(f"The CPUs stay out of step: A1 never runs at the same time as A2, nor B1 with B2. All {spin_l} thread-slots are spent spinning, and the jobs make {loose['A'] + loose['B']} rounds of progress."),
                     "patches": [{"id": "ta", "set": {"rows": table(SPIN_LOOSE, 4), "highlight": [[i, j] for i in range(1, 5) for j in (1, 2)]}},
                                 {"id": "ch", "set": {"bars": [{"label": "independent", "value": loose["A"] + loose["B"], "tone": "danger"}, {"label": "gang", "value": 0}]}}]},
                    {"caption": cap(f"Gang scheduling: in each slot both CPUs run threads of the SAME job. A's threads meet in slots 0 and 2, B's in slots 1 and 3. {gang['A'] + gang['B']} rounds of progress, {spin_g} slots spinning. Same CPUs, same quanta: only the coordination changed."),
                     "patches": [{"id": "tg", "set": {"rows": table(SPIN_GANG, 4), "highlight": []}},
                                 {"id": "ch", "set": {"bars": [{"label": "independent", "value": loose["A"] + loose["B"], "tone": "danger"}, {"label": "gang", "value": gang["A"] + gang["B"], "tone": "success"}]}}]},
                ]}

    return responsive(build)


# ── 9. CFS: virtual runtime picks the next task ───────────────────────────────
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
    out.append({"caption": cap(f"In the first 8 ticks A and B got 2 ms each and C got 4 ms: CPU time in proportion to weight 1 : 1 : 2, with all vruntimes equal at 2. From t = 8, D shares the CPU on equal terms. A heavier task's virtual clock runs slower. The kernel keeps tasks in a red-black tree ordered by vruntime and runs the leftmost."),
                "patches": [{"id": "rq", "set": {"highlight": []}}, {"id": "tb", "set": {"highlight": []}}]})
    return out


# ── 10. List scheduling and LPT on three CPUs ────────────────────────────────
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


SCENES = {
    "os-mp-global-queue": global_queue,
    "os-mp-pull-migration": pull_migration,
    "os-mp-push-migration": push_migration,
    "os-mp-affinity": affinity,
    "os-mp-smt": smt_scene,
    "os-mp-numa": numa,
    "os-mp-gang-matrix": gang_matrix,
    "os-mp-gang-spin": gang_spin,
    "os-mp-cfs": cfs_scene,
    "os-mp-lpt": lpt_scene,
}

if __name__ == "__main__":
    for name, fn in SCENES.items():
        print(save_viz(name, fn()))
