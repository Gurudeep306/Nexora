"""Scenes for OS Chapter 2, Lesson 4 (priority scheduling, aging, multilevel queues),
generated from schedlib and mlfqlib.

    python3 content/gate-notes/_checks/os/_viz_ch2_l04.py --write   # regenerate
    python3 content/gate-notes/_checks/os/_viz_ch2_l04.py           # check they are current
"""
import sys
import pathlib

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from schedlib import make, run, save_viz, fmt  # noqa: E402
from mlfqlib import mlq, aging as aging_sim, multi_cpu  # noqa: E402
from _vizkit import responsive, num, bars  # noqa: E402

# The lesson's running example: (name, arrival, burst, priority); smaller = higher.
JOBS = [("P1", 0, 5, 3), ("P2", 1, 3, 2), ("P3", 2, 4, 4), ("P4", 3, 2, 1), ("P5", 6, 3, 2)]

# Preemptive priority with I/O (each process: CPU, I/O, CPU).
IO_JOBS = [("A", 0, [2, 3, 2], 2), ("B", 1, [4, 2, 2], 3), ("C", 2, [1, 2, 2], 1)]

# Aging: one low-priority job L and a stream of high-priority jobs, one every 2 units.
AGING_JOBS = sorted([("L", 0, 2, 5)] + [(f"H{i}", 2 * i, 2, 1) for i in range(10)], key=lambda r: r[1])
AGING_EVERY = 2
AGING_WINDOW = 20

# Priority with round robin among equal priorities (quantum 2).
PRR_JOBS = [("A", 0, 5, 1), ("B", 0, 3, 2), ("C", 1, 4, 1), ("D", 2, 2, 2)]
PRR_Q = 2

# Multilevel queue: Q0 interactive (RR, q = 2), Q1 batch (FCFS). Last field = queue.
MLQ_JOBS = [("B1", 0, 6, 1), ("B2", 1, 4, 1), ("I1", 2, 3, 0), ("I2", 3, 2, 0)]
MLQ_QUANTA = [2, None]
MLQ_PATTERN = [0, 0, 0, 1]   # time slicing: every 4th unit belongs to Q1

# Multilevel feedback queue: Q0 q = 2, Q1 q = 4, Q2 FCFS.
MLFQ_JOBS = [("A", 0, 9), ("B", 1, 3), ("C", 4, 2), ("D", 7, 1)]
MLFQ_QUANTA = [2, 4, None]

# Boost: a long job and a stream of 2-unit jobs, one every 2 units.
BOOST_JOBS = [("A", 0, 12)] + [(f"S{i}", 2 * i, 2) for i in range(1, 12)]
BOOST_S = 10

# Two processors, each with its own priority order (1 = highest), all at time 0.
TWO_JOBS = [("P1", 0, 12), ("P2", 0, 9), ("P3", 0, 15), ("P4", 0, 7), ("P5", 0, 8)]
TWO_RANKS = [{"P3": 1, "P1": 2, "P5": 3, "P2": 4, "P4": 5}, {"P2": 1, "P4": 2, "P1": 3, "P3": 4, "P5": 5}]


def prio_of(jobs):
    return {r[0]: r[3] for r in jobs}


def runs_from_log(r):
    """[(start, end, name)] for every dispatch: from one log entry to the next."""
    entries = [(t, n, q) for t, n, q in r.log if n is not None]
    ends = []
    for i, (t, n, q) in enumerate(entries):
        # the run ends at the next dispatch, or at the process's completion, or I/O start
        nxt = entries[i + 1][0] if i + 1 < len(entries) else r.makespan
        segs = [(s, e) for s, e, l in r.segments if l == n and s >= t and e <= nxt]
        end = max(e for s, e in segs)
        ends.append((t, end, n, q))
    return ends


def clip(gantt, upto):
    out = []
    for s, e, l in gantt:
        if s >= upto:
            break
        out.append((s, min(e, upto), l))
    return out


# ── 1. Preemptive priority on the running example ───────────────────────────
def prio_preemptive():
    r = run(make(JOBS), "prio", preemptive=True)
    pr = prio_of(JOBS)
    arr = {n: a for n, a, _, _ in JOBS}
    names = [n for n, *_ in JOBS]
    T = num(r.makespan)
    rows = [["", "AT", "BT", "pri", "CT", "WT"]] + [[n, str(a), str(b), str(p), "", ""] for n, a, b, p in JOBS]

    def label(n):
        return f"{n}·{pr[n]}"

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        els = [
            {"id": "cpu", "type": "box", "x": pad, "y": 34, "w": 110 if wide else 96, "h": 48, "label": "CPU idle", "tone": "muted", "size": 14},
            {"id": "rq", "type": "queue", "x": pad + 150 if wide else pad, "y": 46 if wide else 124, "cell": 54 if wide else 50, "items": [], "cap": 5 if wide else 6, "label": "ready queue, best priority first", "mono": True},
            {"id": "g", "type": "gantt", "x": pad, "y": 150 if wide else 214, "w": W - 2 * pad, "h": 40, "t0": 0, "t1": T, "bars": [], "cursor": 0, "label": "Gantt chart (name·priority, 1 = best)"},
            {"id": "tb", "type": "table", "x": pad if wide else 10, "y": 240 if wide else 300, "cellW": 92 if wide else 53, "cellH": 26, "rows": rows, "header": True, "mono": True},
        ]
        return {"title": "Preemptive priority: the best ready process always runs", "height": 420 if wide else 470,
                "intro": "Five processes with priorities (a smaller number is a higher priority). The ready queue is kept in priority order. Whenever a process arrives, the scheduler compares it with the running one and preempts only if the newcomer is strictly better.",
                "elements": els, "steps": prio_steps(r, rows, pr, arr, names, label)}

    return responsive(build)


def prio_steps(r, rows, pr, arr, names, label):
    rows = [list(x) for x in rows]
    out = []
    g = r.gantt()
    for t, end, n, queue in runs_from_log(r):
        q = sorted(queue, key=lambda m: (pr[m], arr[m]))
        others = ", ".join(f"{m} ({pr[m]})" for m in q)
        why = f"{n} has priority {pr[n]}, the best of the ready processes" + (f" (also waiting: {others})" if q else " (nobody else is ready)")
        if r.completion.get(n) == end:
            i = names.index(n) + 1
            rows[i][4], rows[i][5] = fmt(end), fmt(r.waiting[n])
            what = f"It runs to {fmt(end)} and finishes: CT {fmt(end)}, WT = {fmt(end)} − {fmt(arr[n])} − burst = {fmt(r.waiting[n])}."
            hl = [[i, 4], [i, 5]]
        else:
            newcomer = [m for m in names if arr[m] == end][0]
            what = f"At {fmt(end)}, {newcomer} arrives with priority {pr[newcomer]}, strictly better than {pr[n]}, so {n} is preempted and goes back to the queue."
            hl = []
        out.append({
            "caption": f"t = {fmt(t)}: {why}. {what}",
            "patches": [
                {"id": "cpu", "set": {"label": f"CPU: {label(n)}", "tone": "accent", "fill": "accent"}},
                {"id": "rq", "set": {"items": [label(m) for m in q]}},
                {"id": "g", "set": {"bars": bars(clip(g, end)), "cursor": num(end)}},
                {"id": "tb", "set": {"rows": [list(x) for x in rows], "highlight": hl}},
            ],
        })
    out.append({
        "caption": f"All done at {fmt(r.makespan)}. Average waiting time = ({' + '.join(fmt(r.waiting[n]) for n in names)}) / {len(names)} = {fmt(r.avg_waiting)}. P3, the lowest priority, waited longest even though it arrived early.",
        "patches": [
            {"id": "cpu", "set": {"label": "CPU idle", "tone": "muted", "fill": "none"}},
            {"id": "rq", "set": {"items": []}},
            {"id": "tb", "set": {"highlight": [[i, 5] for i in range(1, len(names) + 1)]}},
        ],
    })
    return out


# ── 2. Preemptive against non-preemptive ────────────────────────────────────
def prio_modes():
    a = run(make(JOBS), "prio", preemptive=True)
    b = run(make(JOBS), "prio")
    T = num(max(a.makespan, b.makespan))

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        return {"title": "The same jobs, with and without preemption", "height": 430,
                "intro": "The running example again. Top: non-preemptive priority (a process keeps the CPU until its burst ends). Bottom: preemptive priority (a strictly better arrival takes the CPU at once).",
                "elements": [
                    {"id": "gn", "type": "gantt", "x": pad, "y": 40, "w": W - 2 * pad, "h": 36, "t0": 0, "t1": T, "bars": [], "label": "non-preemptive"},
                    {"id": "gp", "type": "gantt", "x": pad, "y": 134, "w": W - 2 * pad, "h": 36, "t0": 0, "t1": T, "bars": [], "label": "preemptive"},
                    {"id": "ch", "type": "chart", "x": pad + (80 if wide else 0), "y": 220, "w": W - 2 * pad - (160 if wide else 0), "h": 190, "bars": [{"label": "non-preemptive", "value": 0}, {"label": "preemptive", "value": 0}], "max": 6, "unit": "", "label": "average waiting time"},
                ],
                "steps": [
                    {"caption": f"Non-preemptive: P1 starts alone at 0 and keeps the CPU to {fmt(b.completion['P1'])} although P4 (priority 1) arrives at 3. Then P4, P2, P5 and P3 run in priority order.",
                     "patches": [{"id": "gn", "set": {"bars": bars(b.gantt(), {"P4": "accent"})}}]},
                    {"caption": f"Average waiting time without preemption: ({' + '.join(fmt(b.waiting[n]) for n, *_ in JOBS)}) / 5 = {fmt(b.avg_waiting)}.",
                     "patches": [{"id": "ch", "set": {"bars": [{"label": "non-preemptive", "value": num(b.avg_waiting), "tone": "warning"}, {"label": "preemptive", "value": 0}]}}]},
                    {"caption": "Preemptive: P2 (2) takes over from P1 (3) at 1, P4 (1) takes over from P2 at 3. P5 (2) arrives at 6 just as P2 ends; P1 must wait for P5 too.",
                     "patches": [{"id": "gp", "set": {"bars": bars(a.gantt(), {"P4": "accent"})}}]},
                    {"caption": f"Average waiting time with preemption: {fmt(a.avg_waiting)}. Preemption helped the important jobs (P4 and P5 wait 0) and hurt P1 (it waits {fmt(a.waiting['P1'])} instead of 0). Which mode is better depends on the jobs; the question always says which one to use.",
                     "patches": [{"id": "ch", "set": {"bars": [{"label": "non-preemptive", "value": num(b.avg_waiting), "tone": "warning"}, {"label": "preemptive", "value": num(a.avg_waiting), "tone": "success"}]}}]},
                ]}

    return responsive(build)


# ── 3. Preemptive priority with I/O ─────────────────────────────────────────
def io_intervals(r, jobs):
    out = {}
    for name, _, bursts, _ in jobs:
        mine = []
        for s, e, l in r.gantt():
            if l == name:
                mine.append((s, e))
        # CPU bursts may be split by preemption: walk the bursts.
        cpu = bursts[0::2]
        io = bursts[1::2]
        ends, acc, k = [], 0, 0
        for s, e in mine:
            acc += e - s
            if k < len(cpu) and acc == cpu[k]:
                ends.append(e)
                acc, k = 0, k + 1
        out[name] = [(ends[i], ends[i] + io[i]) for i in range(len(io))]
    return out


def prio_io():
    r = run(make(IO_JOBS), "prio", preemptive=True)
    io = io_intervals(r, IO_JOBS)
    T = num(r.makespan)
    g = r.gantt()
    pr = prio_of(IO_JOBS)
    expect = [(0, 2, "A"), (2, 3, "C"), (3, 5, "B"), (5, 7, "C"), (7, 9, "A"), (9, 11, "B"), (11, 13, "idle"), (13, 15, "B")]
    assert [(int(s), int(e), l) for s, e, l in g] == expect, g

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        x0 = pad + (70 if wide else 52)
        w = W - x0 - pad
        rows = [("cpu", "CPU", 50), ("ioA", "A I/O", 116), ("ioB", "B I/O", 172), ("ioC", "C I/O", 228)]
        els = []
        for i, l, y in rows:
            els.append({"id": "l" + i, "type": "text", "x": pad, "y": y + 15, "text": l, "anchor": "start", "weight": "bold", "size": 13})
            e = {"id": i, "type": "gantt", "x": x0, "y": y, "w": w, "h": 30, "t0": 0, "t1": T, "bars": [], "size": 12}
            if i != "cpu":
                e["tone"], e["fill"] = "info", "info"
            else:
                e["cursor"] = 0
            els.append(e)
        els.append({"id": "note", "type": "text", "x": W / 2, "y": 300, "text": "priorities: C = 1 (best), A = 2, B = 3", "size": 13 if wide else 12})
        return {"title": "Preemptive priority with I/O: a return from I/O can preempt", "height": 330,
                "intro": "Each process computes, does I/O on its own device, and computes again: A (2, 3, 2) arrives at 0, B (4, 2, 2) at 1, C (1, 2, 2) at 2. C has the best priority, B the worst.",
                "elements": els, "steps": io_steps(r, g, io, pr)}

    return responsive(build)


def io_steps(r, g, io, pr):
    caps = [
        "t = 0: only A has arrived, so A runs its first burst (2 units). At 2 it leaves for I/O until 5.",
        "t = 2: C arrives with priority 1 and the CPU is free; C runs its 1-unit burst and leaves for I/O until 5.",
        "t = 3: only B (priority 3) is ready, so B runs, although it is the least important process.",
        "t = 5: A and C both come back from I/O. C (priority 1) is strictly better than B (3), so B is preempted with 2 units left. C runs its last burst and finishes at 7.",
        "t = 7: A (2) beats B (3). A runs its last 2 units and finishes at 9.",
        "t = 9: B finally gets its remaining 2 units, then does its I/O from 11 to 13. Nobody else is ready, so the CPU is idle.",
        "t = 13: B returns and runs its last burst; it finishes at 15.",
    ]
    marks = [2, 3, 5, 7, 9, 13, 15]
    out = []
    shown_io = {k: [] for k in io}
    for cap, end in zip(caps, marks):
        for k, iv in io.items():
            shown_io[k] = [(s, e) for s, e in iv if s < end]
        patches = [{"id": "cpu", "set": {"bars": bars(clip(g, end)), "cursor": num(end)}}]
        for k in io:
            patches.append({"id": "io" + k, "set": {"bars": [{"from": num(s), "to": num(e), "label": "I/O"} for s, e in shown_io[k]]}})
        out.append({"caption": cap, "patches": patches})
    c = r.completion
    out.append({"caption": f"Finish times: A {fmt(c['A'])}, B {fmt(c['B'])}, C {fmt(c['C'])}. Every arrival and every return from I/O is a moment when a preemptive scheduler compares priorities again.",
                "patches": [{"id": "cpu", "set": {"cursor": num(r.makespan)}}]})
    return out


# ── 4. Starvation against aging ─────────────────────────────────────────────
def aging():
    no = aging_sim(AGING_JOBS, horizon=AGING_WINDOW)
    yes = aging_sim(AGING_JOBS, every=AGING_EVERY, horizon=AGING_WINDOW)
    assert "L" not in no["first_run"]
    start = yes["first_run"]["L"]
    T = AGING_WINDOW
    times = list(range(0, int(start) + 1, AGING_EVERY))
    prio_at = {t: yes["trace"][t][3]["L"] for t in times}

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        rows = [["t"] + [str(t) for t in times], ["L"] + ["" for _ in times]]
        return {"title": "Starvation, and how aging ends it", "height": 380,
                "intro": f"A low-priority job L (priority 5) arrives at 0. High-priority jobs (priority 1, 2 units each) arrive at 0, 2, 4, … so a better job is always ready. Top: plain priority. Bottom: aging, where a waiting job's priority number drops by 1 every {AGING_EVERY} units it waits.",
                "elements": [
                    {"id": "gn", "type": "gantt", "x": pad, "y": 40, "w": W - 2 * pad, "h": 34, "t0": 0, "t1": T, "bars": [], "cursor": 0, "label": "no aging", "size": 11},
                    {"id": "ga", "type": "gantt", "x": pad, "y": 134, "w": W - 2 * pad, "h": 34, "t0": 0, "t1": T, "bars": [], "cursor": 0, "label": f"aging: −1 per {AGING_EVERY} units waited", "size": 11},
                    {"id": "tb", "type": "table", "x": pad if wide else 8, "y": 230, "cellW": 70 if wide else 46, "cellH": 28, "rows": rows, "header": True, "mono": True},
                    {"id": "note", "type": "text", "x": W / 2, "y": 330, "text": "L's priority number under aging", "size": 13 if wide else 12},
                ],
                "steps": aging_steps(no, yes, times, prio_at, start, rows)}

    return responsive(build)


def aging_steps(no, yes, times, prio_at, start, rows):
    rows = [list(x) for x in rows]
    out = []
    for k, t in enumerate(times):
        rows[1][k + 1] = str(prio_at[t])
        upto = t + AGING_EVERY
        last = t == start
        tone_n = {"L": "success"}
        bn = bars(clip(no["segments"], upto))
        ba = bars(clip(yes["segments"], upto), {"L": "success"})
        if last:
            cap = (f"t = {t}: L's number has fallen to {prio_at[t]}, as good as the newcomer's 1, and L arrived earlier, so L wins the tie and runs from {t} to {yes['completion']['L']}. "
                   "Without aging, L is still waiting, and as long as high-priority jobs keep coming it waits for ever: starvation.")
        elif k == 0:
            cap = f"t = 0: H0 (priority 1) beats L (priority 5). In both runs L waits. Under aging, L's priority number will drop by 1 for every {AGING_EVERY} units it spends waiting."
        else:
            cap = f"t = {t}: a new priority-1 job takes the CPU in both runs. L has waited {t} units, so under aging its number is 5 − {t}/{AGING_EVERY} = {prio_at[t]}; without aging it is still 5."
        out.append({"caption": cap, "patches": [
            {"id": "gn", "set": {"bars": bn, "cursor": upto}},
            {"id": "ga", "set": {"bars": ba, "cursor": upto}},
            {"id": "tb", "set": {"rows": [list(x) for x in rows], "highlight": [[1, k + 1]]}},
        ]})
        del tone_n
    out.append({"caption": f"By {AGING_WINDOW}, plain priority has run ten high-priority jobs and L not at all. With aging L waited only {start} units. Aging bounds the wait: a job's number reaches the best value after (5 − 1) × {AGING_EVERY} = {(5 - 1) * AGING_EVERY} units at most, so it cannot be passed over for ever.",
                "patches": [{"id": "gn", "set": {"bars": bars(no["segments"]), "cursor": AGING_WINDOW}}, {"id": "ga", "set": {"bars": bars(yes["segments"], {"L": "success"}), "cursor": AGING_WINDOW}}]})
    return out


# ── 5. Priority with round robin among equals ──────────────────────────────
def prio_rr_scene():
    levels = sorted({r[3] for r in PRR_JOBS})
    s = mlq([(r[0], r[1], r[2], levels.index(r[3])) for r in PRR_JOBS], [PRR_Q] * len(levels))
    expect = [(0, 2, "A"), (2, 4, "C"), (4, 6, "A"), (6, 8, "C"), (8, 9, "A"), (9, 11, "B"), (11, 13, "D"), (13, 14, "B")]
    assert s.segments == expect, s.segments
    T = s.makespan
    return mlq_scene(
        "Priority with round robin among equal priorities",
        f"A and C have priority 1; B and D have priority 2. Each priority has its own queue. The best non-empty queue is served, and inside it the processes take turns with a quantum of {PRR_Q}.",
        s, ["priority 1 queue", "priority 2 queue"], T,
        {0: "t = 0: A and B arrive. The priority-1 queue is served first, so A runs for one quantum (2 units). C arrives at 1 and joins the priority-1 queue.",
         2: "t = 2: A's quantum ends. A goes to the back of its queue, behind C, so C runs. D arrives at 2 and joins the priority-2 queue.",
         4: "t = 4: C's quantum ends; A and C alternate. The priority-2 processes cannot run while any priority-1 process is ready.",
         6: "t = 6: C runs its last 2 units and finishes at 8.",
         8: "t = 8: A runs its last unit and finishes at 9. The priority-1 queue is now empty.",
         9: "t = 9: now the priority-2 queue is served, again in round robin: B for 2 units…",
         11: "t = 11: …then D for its 2 units (D finishes at 13)…",
         13: "t = 13: …then B's last unit. B finishes at 14."},
        f"Waiting times: A {s.waiting['A']}, B {s.waiting['B']}, C {s.waiting['C']}, D {s.waiting['D']}; average {fmt(s.avg_waiting)}. Equal priorities share the CPU fairly; different priorities do not share at all.")


def mlq_scene(title, intro, s, qlabels, T, caps, final, extra_rows=None):
    times = sorted(caps)

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        els = [{"id": "cpu", "type": "box", "x": pad, "y": 30, "w": 104 if wide else 96, "h": 44, "label": "CPU idle", "tone": "muted", "size": 14}]
        for k, lab in enumerate(qlabels):
            if wide:
                x, y = pad + 150 + (0 if len(qlabels) < 3 else 0), 40 + k * 70
            else:
                x, y = pad, 110 + k * 64
            els.append({"id": f"q{k}", "type": "queue", "x": x, "y": y, "cell": 48 if wide else 44, "items": [], "cap": 5, "label": lab, "mono": True})
        gy = (40 + len(qlabels) * 70 + 20) if wide else (110 + len(qlabels) * 64 + 20)
        els.append({"id": "g", "type": "gantt", "x": pad, "y": gy, "w": W - 2 * pad, "h": 38, "t0": 0, "t1": T, "bars": [], "cursor": 0, "label": "Gantt chart"})
        return {"title": title, "height": gy + 90, "intro": intro, "elements": els, "steps": mlq_steps(s, times, caps, final, len(qlabels))}

    return responsive(build)


def mlq_steps(s, times, caps, final, nq):
    out = []
    for i, t in enumerate(times):
        _, running, qs, _ = s.trace[t]
        end = times[i + 1] if i + 1 < len(times) else s.makespan
        patches = [{"id": "cpu", "set": {"label": f"CPU: {running}" if running else "CPU idle", "tone": "accent" if running else "muted", "fill": "accent" if running else "none"}}]
        for k in range(nq):
            patches.append({"id": f"q{k}", "set": {"items": list(qs[k])}})
        patches.append({"id": "g", "set": {"bars": bars(clip(s.segments, end)), "cursor": end}})
        out.append({"caption": caps[t], "patches": patches})
    out.append({"caption": final, "patches": [{"id": "cpu", "set": {"label": "CPU idle", "tone": "muted", "fill": "none"}}] + [{"id": f"q{k}", "set": {"items": []}} for k in range(nq)]})
    return out


# ── 6. Multilevel queue: fixed priority against time slicing ────────────────
def mlq_fixed_slice():
    a = mlq(MLQ_JOBS, MLQ_QUANTA)
    b = mlq(MLQ_JOBS, MLQ_QUANTA, pattern=MLQ_PATTERN)
    assert a.segments == [(0, 2, "B1"), (2, 4, "I1"), (4, 6, "I2"), (6, 7, "I1"), (7, 11, "B1"), (11, 15, "B2")], a.segments
    assert b.segments == [(0, 2, "B1"), (2, 3, "I1"), (3, 4, "B1"), (4, 5, "I1"), (5, 7, "I2"), (7, 8, "B1"), (8, 9, "I1"), (9, 11, "B1"), (11, 15, "B2")], b.segments
    T = max(a.makespan, b.makespan)

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        qx = pad + 130 if wide else pad
        els = [
            {"id": "q0", "type": "box", "x": qx, "y": 30, "w": W - qx - pad, "h": 40, "label": "Q0 interactive: I1, I2 (RR, q = 2)", "tone": "accent", "size": 13 if wide else 11},
            {"id": "q1", "type": "box", "x": qx, "y": 84, "w": W - qx - pad, "h": 40, "label": "Q1 batch: B1, B2 (FCFS)", "tone": "muted", "size": 13 if wide else 11},
            {"id": "ga", "type": "gantt", "x": pad, "y": 170, "w": W - 2 * pad, "h": 34, "t0": 0, "t1": T, "bars": [], "label": "fixed priority: Q0 always first", "size": 11},
            {"id": "gb", "type": "gantt", "x": pad, "y": 262, "w": W - 2 * pad, "h": 34, "t0": 0, "t1": T, "bars": [], "label": "time slicing: 3 of every 4 units to Q0", "size": 11},
            {"id": "ch", "type": "chart", "x": pad + (90 if wide else 0), "y": 340, "w": W - 2 * pad - (180 if wide else 0), "h": 160, "bars": [{"label": "I1 fixed", "value": 0}, {"label": "I1 sliced", "value": 0}, {"label": "B1 fixed", "value": 0}, {"label": "B1 sliced", "value": 0}], "max": 12, "label": "completion time"},
        ]
        return {"title": "Multilevel queue: fixed priority or time slicing", "height": 520,
                "intro": "Two permanent queues. Interactive jobs I1 (arrives 2, burst 3) and I2 (3, 2) live in Q0; batch jobs B1 (0, 6) and B2 (1, 4) live in Q1. A job never changes queue.",
                "elements": els, "steps": [
                    {"caption": "Fixed priority: B1 runs from 0 because Q0 is empty. At 2, I1 arrives in Q0 and preempts B1 at once; B1 waits at the front of Q1.",
                     "patches": [{"id": "ga", "set": {"bars": bars(clip(a.segments, 7))}}]},
                    {"caption": f"Q0 runs I1 and I2 in round robin until it is empty at 7. Only then does Q1 get the CPU: B1 finishes at {a.completion['B1']} and B2 at {a.completion['B2']}. With a steady flow of interactive jobs, the batch queue would starve.",
                     "patches": [{"id": "ga", "set": {"bars": bars(a.segments, {"B1": "warning", "B2": "warning"})}}]},
                    {"caption": "Time slicing: the CPU's time is divided between the queues. Here every 4th time unit (3, 7, 11, …) belongs to Q1, so Q0 gets 75 % and Q1 at least 25 % whenever both have work.",
                     "patches": [{"id": "gb", "set": {"bars": bars(clip(b.segments, 9))}}]},
                    {"caption": f"B1 now runs at 3 and at 7 even though Q0 has work, and finishes at {b.completion['B1']}; I1 finishes at {b.completion['I1']} instead of {a.completion['I1']}. The batch queue can no longer starve, at a small cost to the interactive jobs.",
                     "patches": [{"id": "gb", "set": {"bars": bars(b.segments, {"B1": "warning", "B2": "warning"})}},
                                 {"id": "ch", "set": {"bars": [{"label": "I1 fixed", "value": a.completion["I1"], "tone": "success"}, {"label": "I1 sliced", "value": b.completion["I1"], "tone": "warning"},
                                                               {"label": "B1 fixed", "value": a.completion["B1"], "tone": "warning"}, {"label": "B1 sliced", "value": b.completion["B1"], "tone": "success"}]}}]},
                ]}

    return responsive(build)


# ── 7. Multilevel feedback queue ────────────────────────────────────────────
def mlfq_scene():
    s = mlq(MLFQ_JOBS, MLFQ_QUANTA, feedback=True)
    assert s.segments == [(0, 2, "A"), (2, 4, "B"), (4, 6, "C"), (6, 7, "A"), (7, 8, "D"), (8, 11, "A"), (11, 12, "B"), (12, 15, "A")], s.segments
    return mlq_scene(
        "Multilevel feedback queue: a long job sinks",
        "Three queues: Q0 (quantum 2), Q1 (quantum 4), Q2 (FCFS). Every new job enters Q0. A job that uses up its whole quantum moves one queue down. A (burst 9) arrives at 0, B (3) at 1, C (2) at 4, D (1) at 7.",
        s, ["Q0: quantum 2", "Q1: quantum 4", "Q2: FCFS"], s.makespan,
        {0: "t = 0: A is the only job, in Q0. It gets one quantum of 2. B arrives at 1 and waits in Q0.",
         2: "t = 2: A used its whole quantum, so it is demoted to Q1. Q0 is served first, so B runs.",
         4: "t = 4: B also used its full quantum and sinks to Q1 (1 unit left). C has just arrived in Q0 and runs; it needs only 2, so it finishes at 6 without being demoted.",
         6: "t = 6: Q0 is empty, so Q1 is served: A, at its front, starts a quantum of 4.",
         7: "t = 7: D arrives in Q0. A higher queue has work, so A (Q1) is preempted after 1 unit and waits at the front of Q1, keeping the 1 unit it has used. D runs and finishes at 8.",
         8: "t = 8: back to Q1. A uses the other 3 units of its quantum of 4 and, having used all 4, is demoted to Q2.",
         11: "t = 11: B runs its last unit in Q1 and finishes at 12.",
         12: "t = 12: only A is left, in Q2 (FCFS). It runs its last 3 units and finishes at 15."},
        f"Short jobs finished fast (C at {s.completion['C']}, D at {s.completion['D']}, both with zero wait) and the long job sank to the bottom. MLFQ behaved like shortest-job-first without being told any burst length: it learnt them from how long each job ran.")


# ── 8. Priority boost ───────────────────────────────────────────────────────
def boost():
    a = mlq(BOOST_JOBS, MLFQ_QUANTA, feedback=True)
    b = mlq(BOOST_JOBS, MLFQ_QUANTA, feedback=True, boost=BOOST_S)
    T = a.makespan
    runs_a = [(s, e) for s, e, l in a.segments if l == "A"]
    runs_b = [(s, e) for s, e, l in b.segments if l == "A"]
    assert runs_a == [(0, 2), (24, 34)] and runs_b == [(0, 2), (12, 14), (24, 26), (28, 34)], (runs_a, runs_b)
    tones = {"A": "danger"}

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        return {"title": "Priority boost: no job is left at the bottom for ever", "height": 300,
                "intro": f"A long job A (burst 12) and a stream of short jobs S1, S2, … (2 units each, one every 2 units from t = 2). Queues: q = 2, q = 4, FCFS. Bottom row: every {BOOST_S} units all jobs are moved back to the top queue.",
                "elements": [
                    {"id": "ga", "type": "gantt", "x": pad, "y": 40, "w": W - 2 * pad, "h": 36, "t0": 0, "t1": T, "bars": [], "label": "no boost", "size": 11},
                    {"id": "gb", "type": "gantt", "x": pad, "y": 150, "w": W - 2 * pad, "h": 36, "t0": 0, "t1": T, "bars": [], "label": f"boost every {BOOST_S}", "ticks": [BOOST_S * k for k in range(1, int(T // BOOST_S) + 1)], "size": 11},
                    {"id": "note", "type": "text", "x": W / 2, "y": 250, "text": "", "size": 13 if wide else 11},
                ],
                "steps": [
                    {"caption": "Without a boost: A uses its quantum of 2 and drops to Q1. From then on a new short job is always waiting in Q0, so A never runs while the stream lasts.",
                     "patches": [{"id": "ga", "set": {"bars": bars(clip(a.segments, 24), tones)}}]},
                    {"caption": "A gets the CPU again only at 24, because the stream happened to stop. If the short jobs kept coming, A would starve for ever.",
                     "patches": [{"id": "ga", "set": {"bars": bars(a.segments, tones)}}, {"id": "note", "set": {"text": "no boost: A waits from 2 to 24"}}]},
                    {"caption": f"With a boost every {BOOST_S}: at 10 every job, A included, is put back in Q0. A is behind S5 there; when S5 finishes at 12, A runs its quantum of 2 and sinks again.",
                     "patches": [{"id": "gb", "set": {"bars": bars(clip(b.segments, 14), tones)}}]},
                    {"caption": "The same happens after the boost at 20. A now gets 2 units in every 10 however many short jobs arrive: its wait is bounded. The boost also lets a job that has become interactive climb back up.",
                     "patches": [{"id": "gb", "set": {"bars": bars(b.segments, tones)}}, {"id": "note", "set": {"text": "boost: A runs at 12–14 and 24–26 too"}}]},
                ]}

    return responsive(build)


# ── 9. Two processors, each with its own priority order ─────────────────────
def two_cpu():
    m = multi_cpu(TWO_JOBS, TWO_RANKS)
    burst = {n: b for n, _, b in TWO_JOBS}
    lanes = m["lanes"]
    T = max(e for c in lanes for _, e, _ in lanes[c])
    names = [n for n, *_ in TWO_JOBS]
    order1 = " > ".join(sorted(TWO_RANKS[0], key=TWO_RANKS[0].get))
    order2 = " > ".join(sorted(TWO_RANKS[1], key=TWO_RANKS[1].get))
    events = sorted({s for c in lanes for s, _, _ in lanes[c]})

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        x0 = pad + (44 if wide else 36)
        w = W - x0 - pad
        els = [
            {"id": "o1", "type": "text", "x": pad, "y": 24, "text": f"M1: {order1}", "anchor": "start", "mono": True, "size": 13 if wide else 11},
            {"id": "o2", "type": "text", "x": pad, "y": 46, "text": f"M2: {order2}", "anchor": "start", "mono": True, "size": 13 if wide else 11},
            {"id": "wq", "type": "queue", "x": pad, "y": 90, "cell": 50 if wide else 46, "items": list(names), "cap": 5, "label": "waiting", "mono": True},
            {"id": "l1", "type": "text", "x": pad, "y": 185, "text": "M1", "anchor": "start", "weight": "bold", "size": 14},
            {"id": "m1", "type": "gantt", "x": x0, "y": 168, "w": w, "h": 34, "t0": 0, "t1": T, "bars": [], "cursor": 0},
            {"id": "l2", "type": "text", "x": pad, "y": 265, "text": "M2", "anchor": "start", "weight": "bold", "size": 14},
            {"id": "m2", "type": "gantt", "x": x0, "y": 248, "w": w, "h": 34, "t0": 0, "t1": T, "bars": [], "cursor": 0},
        ]
        return {"title": "Two processors, two priority orders", "height": 330,
                "intro": f"Five processes arrive at 0 with bursts {', '.join(f'{n} {burst[n]}' for n in names)}. Scheduling is non-preemptive. Each processor, when free, takes the waiting process that is highest in its own order.",
                "elements": els, "steps": two_steps(m, events, names)}

    return responsive(build)


def two_steps(m, events, names):
    lanes = m["lanes"]
    out = []
    start = m["start"]
    for t in events:
        taken = [n for n in names if start[n] <= t]
        waiting = [n for n in names if start[n] > t]
        new = [(c, n) for c in lanes for s, _, n in lanes[c] if s == t]
        parts = []
        for c, n in new:
            k = 0 if c == "M1" else 1
            ahead = sorted([x for x in names if start[x] >= t], key=TWO_RANKS[k].get)
            parts.append(f"{c} takes {n}, the highest waiting process in {c}'s order ({' > '.join(ahead)})")
        cap = f"t = {t}: " + "; ".join(parts) + ". " + (f"Still waiting: {', '.join(waiting)}." if waiting else "Nobody is left waiting.")
        patches = [{"id": "wq", "set": {"items": waiting}}]
        for c in lanes:
            patches.append({"id": c.lower(), "set": {"bars": [{"from": s, "to": e, "label": n} for s, e, n in lanes[c] if s <= t], "cursor": t}})
        del taken
        out.append({"caption": cap, "patches": patches})
    w = m["waiting"]
    total = sum(w.values())
    out.append({"caption": f"All arrive at 0, so each waiting time is the start time: {', '.join(f'{n} {w[n]}' for n in names)}. Average = {total}/{len(names)} = {fmt(total / len(names))}.",
                "patches": [{"id": c.lower(), "set": {"cursor": max(e for _, e, _ in lanes[c])}} for c in lanes]})
    return out


SCENES = {
    "os-prio-preemptive": prio_preemptive,
    "os-prio-modes": prio_modes,
    "os-prio-io": prio_io,
    "os-aging": aging,
    "os-prio-rr": prio_rr_scene,
    "os-mlq": mlq_fixed_slice,
    "os-mlfq": mlfq_scene,
    "os-mlfq-boost": boost,
    "os-two-cpu": two_cpu,
}

if __name__ == "__main__":
    for name, fn in SCENES.items():
        print(save_viz(name, fn()))
