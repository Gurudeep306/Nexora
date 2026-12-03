"""Scenes for OS Chapter 2, Lesson 4 (priority scheduling, aging, multilevel queues),
generated from schedlib and mlfqlib.

    python3 content/gate-notes/_checks/os/_viz_ch2_l04.py --write   # regenerate
    python3 content/gate-notes/_checks/os/_viz_ch2_l04.py           # check they are current

Phone-width rule: at the narrow canvas (340 px) every gantt bar must be at least
18 px wide so the renderer still draws its label, and bar labels stay ≤ 2 chars.
Long PYQ timelines (GATE 2017, IT 2005) are therefore split into two scenes.
"""
import sys
import pathlib

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from schedlib import make, run, save_viz, fmt  # noqa: E402
from mlfqlib import mlq, aging as aging_sim, wait_priority, multi_cpu  # noqa: E402
from _vizkit import responsive, num, bars as _bars  # noqa: E402

# The audit renders the wide canvas at 487 px, so the wide canvas is 500 units
# (scale ≈ 0.97): every drawn text then measures ≥ 12 px. "idle" bars are dashed
# and explained in the captions; their short labels are blanked so no bar label
# can fall under the text floor on a narrow bar.
WIDE = 500


def bars(gantt, tones=None):
    return [{**b, "label": ""} if b["label"] == "idle" else b for b in _bars(gantt, tones)]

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
BOOST_JOBS = [("A", 0, 12)] + [(f"S{i}", 2 * i, 2) for i in range(1, 10)] + [("SA", 20, 2), ("SB", 22, 2)]
BOOST_S = 10

# Two processors, each with its own priority order (1 = highest), all at time 0.
TWO_JOBS = [("P1", 0, 12), ("P2", 0, 9), ("P3", 0, 15), ("P4", 0, 7), ("P5", 0, 8)]
TWO_RANKS = [{"P3": 1, "P1": 2, "P5": 3, "P2": 4, "P4": 5}, {"P2": 1, "P4": 2, "P1": 3, "P3": 4, "P5": 5}]

# ── PYQ walkthrough inputs ───────────────────────────────────────────────────
# GATE 2017 (cse-2017-2-cs-51): preemptive priority, smaller = higher, avg WT = 29.
PYQ17 = [("P1", 0, 11, 2), ("P2", 5, 28, 0), ("P3", 12, 2, 3), ("P4", 2, 10, 1), ("P5", 9, 16, 4)]
# IT 2005 (it-2005-cs-60): LARGER = higher; P2's TAT 30 preemptive, 42 non-preemptive.
PYQ05 = [("P3", 0, 15, 8), ("P2", 3, 10, 9), ("P1", 5, 20, 10)]
# IT 2006 (it-2006-cs-54): preemptive priority with I/O; finishes P1 10, P2 15, P3 9.
PYQ06 = [("P1", 0, [1, 5, 3], 2), ("P2", 2, [3, 3, 1], 3), ("P3", 3, [2, 3, 1], 1)]
# GATE 2013 (cse-2013-cs-10): priority = time waited, re-evaluated every T = 2.
PYQ13 = [("P1", 0, 3), ("P2", 0, 5), ("P3", 0, 2)]
PYQ13_T = 2
# GATE 2025 (cse-2025-1-cs-28): two processors, own orders, avg WT = 9.
PYQ25 = [("P1", 0, 20), ("P2", 0, 16), ("P3", 0, 25), ("P4", 0, 10)]
PYQ25_RANKS = [{"P1": 1, "P3": 2, "P2": 3, "P4": 4}, {"P2": 1, "P3": 2, "P4": 3, "P1": 4}]
# GATE 2023 (cse-2023-cs-17): a stream of short jobs; L's waiting time per policy.
STREAM23 = sorted([("L", 0, 8)] + [("S0", 0, 2)] + [(f"S{i}", 2 * i - 1, 2) for i in range(1, 31)], key=lambda r: r[1])
STREAM23_PRIO = sorted([("L", 0, 8, 5)] + [("S0", 0, 2, 1)] + [(f"S{i}", 2 * i - 1, 2, 1) for i in range(1, 31)], key=lambda r: r[1])
# Priority inversion example: L holds a lock 0..3, H wants it at 1, M (burst 10) arrives at 1.
INV_NO = [(0, 1, "L"), (1, 11, "M"), (11, 13, "L"), (13, 15, "H")]
INV_YES = [(0, 3, "L"), (3, 5, "H"), (5, 15, "M")]


def prio_of(jobs):
    return {r[0]: r[3] for r in jobs}


def runs_from_log(r):
    """[(start, end, name)] for every dispatch: from one log entry to the next."""
    entries = [(t, n, q) for t, n, q in r.log if n is not None]
    ends = []
    for i, (t, n, q) in enumerate(entries):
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


def clip_from(gantt, t0, upto):
    out = []
    for s, e, l in gantt:
        a, b = max(s, t0), min(e, upto)
        if a < b and e > t0 and s < upto:
            out.append((a, b, l))
    return out


def waited_at(segs, t, names):
    """Time each process has spent waiting (in the ready queue) before time t."""
    w = {n: 0 for n in names}
    for s, e, l in segs:
        if e <= t:
            for n in names:
                if n != l:
                    w[n] += e - s
    return w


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
            {"id": "cpu", "type": "box", "x": pad, "y": 34, "w": 110 if wide else 96, "h": 48, "label": "CPU idle", "tone": "muted", "size": 16},
            {"id": "rq", "type": "queue", "x": pad + 150 if wide else pad, "y": 46 if wide else 124, "cell": 54 if wide else 50, "items": [], "cap": 5 if wide else 6, "label": "ready queue, best priority first", "mono": True},
            {"id": "g", "type": "gantt", "x": pad, "y": 150 if wide else 214, "w": W - 2 * pad, "h": 40, "t0": 0, "t1": T, "bars": [], "cursor": 0, "label": "Gantt chart (name·priority, 1 = best)"},
            {"id": "tb", "type": "table", "x": pad if wide else 10, "y": 240 if wide else 300, "cellW": 76 if wide else 50, "cellH": 26, "rows": rows, "header": True, "mono": True},
        ]
        return {"title": "Preemptive priority: the best ready process always runs", "height": 420 if wide else 470,
                "intro": "Five processes with priorities (a smaller number is a higher priority). The ready queue is kept in priority order. Whenever a process arrives, the scheduler compares it with the running one and preempts only if the newcomer is strictly better.",
                "elements": els, "steps": prio_steps(r, rows, pr, arr, names, label)}

    return responsive(build, wide=WIDE)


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


# ── 2. Preemptive against non-preemptive, event by event ────────────────────
def prio_modes():
    a = run(make(JOBS), "prio", preemptive=True)
    b = run(make(JOBS), "prio")
    T = num(max(a.makespan, b.makespan))
    ga, gb = a.gantt(), b.gantt()
    caps = {
        0: "t = 0: only P1 has arrived. Both modes start it: no preemption decision to make yet.",
        1: "t = 1: P2 (priority 2) arrives. Preemptive: strictly better than running P1 (3), so P1 is preempted with 4 left. Non-preemptive: P1 keeps the CPU to 5.",
        3: "t = 3: P4 (priority 1) arrives. Preemptive: P4 takes the CPU from P2. Non-preemptive: nothing changes, P1 still runs.",
        5: "t = 5: P1's burst ends in the non-preemptive run, and P4 finishes in the preemptive one. Non-preemptive picks P4 next; preemptive resumes P2 (1 unit left).",
        6: "t = 6: P5 (priority 2) arrives exactly as P2 finishes. Preemptive: P5 beats P1 (3) and P3 (4), runs 6–9. Non-preemptive: P2 runs 7–10, P5 waits.",
        7: "t = 7: non-preemptive starts P2 (P4 finished at 7). Preemptive: P5 is still running.",
        9: "t = 9: preemptive: P5 finishes, P1 (3) beats P3 (4), P1 runs 9–13. Non-preemptive: P2 runs until 10.",
        10: "t = 10: non-preemptive: P2 finishes; P5 (2) beats P3 (4), so P5 runs 10–13. Preemptive: P1 still running.",
        13: "t = 13: both modes finish P1 and start P3, the last process, which runs to 17. The tail is identical: after the last arrival nothing can preempt.",
        17: "t = 17: both schedules end. The difference is only in who ran when: preemption let P4 and P5 through early and made P1 pay for it.",
    }
    times = [0, 1, 3, 5, 6, 7, 9, 10, 13, 17]

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        steps = []
        for t in times:
            patches = [
                {"id": "gn", "set": {"bars": bars(clip(gb, t)), "cursor": t}},
                {"id": "gp", "set": {"bars": bars(clip(ga, t)), "cursor": t}},
            ]
            if t == 17:
                patches.append({"id": "ch", "set": {"bars": [{"label": "non-pre.", "value": num(b.avg_waiting), "tone": "warning"}, {"label": "preempt.", "value": num(a.avg_waiting), "tone": "success"}]}})
            steps.append({"caption": caps[t], "patches": patches})
        steps.append({"caption": f"Average waiting time: non-preemptive ({' + '.join(fmt(b.waiting[n]) for n, *_ in JOBS)}) / 5 = {fmt(b.avg_waiting)}; preemptive {fmt(a.avg_waiting)}. Preemption helped the important jobs (P4, P5 wait 0) and hurt P1 (waits {fmt(a.waiting['P1'])} instead of 0). Which mode is better depends on the jobs; the question always says which to use.",
                      "patches": [{"id": "ch", "set": {"bars": [{"label": "non-pre.", "value": num(b.avg_waiting), "tone": "warning"}, {"label": "preempt.", "value": num(a.avg_waiting), "tone": "success"}]}}]})
        return {"title": "The same jobs, with and without preemption", "height": 470 if wide else 520,
                "intro": "The running example again. Top: non-preemptive priority (a process keeps the CPU until its burst ends). Bottom: preemptive priority (a strictly better arrival takes the CPU at once). Step through every event time.",
                "elements": [
                    {"id": "gn", "type": "gantt", "x": pad, "y": 40, "w": W - 2 * pad, "h": 36, "t0": 0, "t1": T, "bars": [], "label": "non-preemptive"},
                    {"id": "gp", "type": "gantt", "x": pad, "y": 140, "w": W - 2 * pad, "h": 36, "t0": 0, "t1": T, "bars": [], "label": "preemptive"},
                    {"id": "ch", "type": "chart", "x": pad + (80 if wide else 0), "y": 240 if wide else 260, "w": W - 2 * pad - (160 if wide else 0), "h": 180, "bars": [{"label": "non-pre.", "value": 0}, {"label": "preempt.", "value": 0}], "max": 6, "unit": "", "label": "average waiting time"},
                ],
                "steps": steps}

    return responsive(build, wide=WIDE)


# ── 3. Preemptive priority with I/O ─────────────────────────────────────────
def io_intervals(r, jobs):
    out = {}
    for name, _, bursts, _ in jobs:
        mine = []
        for s, e, l in r.gantt():
            if l == name:
                mine.append((s, e))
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
        pad = 20 if wide else 8
        x0 = pad + (70 if wide else 46)
        w = W - x0 - pad
        rows = [("cpu", "CPU", 50), ("ioA", "A I/O", 116), ("ioB", "B I/O", 172), ("ioC", "C I/O", 228)]
        els = []
        for i, l, y in rows:
            els.append({"id": "l" + i, "type": "text", "x": pad, "y": y + 15, "text": l, "anchor": "start", "weight": "bold", "size": 15 if wide else 13})
            e = {"id": i, "type": "gantt", "x": x0, "y": y, "w": w, "h": 30, "t0": 0, "t1": T, "bars": [], "size": 15}
            if i != "cpu":
                e["tone"], e["fill"] = "info", "info"
            else:
                e["cursor"] = 0
            els.append(e)
        els.append({"id": "note", "type": "text", "x": W / 2, "y": 300, "anchor": "middle", "text": "priorities: C = 1 (best), A = 2, B = 3", "size": 15 if wide else 13})
        return {"title": "Preemptive priority with I/O: a return from I/O can preempt", "height": 330,
                "intro": "Each process computes, does I/O on its own device, and computes again: A (2, 3, 2) arrives at 0, B (4, 2, 2) at 1, C (1, 2, 2) at 2. C has the best priority, B the worst.",
                "elements": els, "steps": io_steps(r, g, io)}

    return responsive(build, wide=WIDE)


def io_steps(r, g, io):
    caps = [
        "t = 0: only A has arrived, so A runs its first burst (2 units). At 2 it leaves for I/O until 5.",
        "t = 2: C arrives with priority 1 and the CPU is free; C runs its 1-unit burst and leaves for I/O until 5.",
        "t = 3: only B (priority 3) is ready, so B runs, although it is the least important process.",
        "t = 5: A and C both come back from I/O. C (priority 1) is strictly better than B (3), so B is preempted with 2 units left. C runs its last burst and finishes at 7.",
        "t = 7: A (2) beats B (3). A runs its last 2 units and finishes at 9.",
        "t = 9: B finally gets its remaining 2 units, then does its I/O from 11 to 13.",
        "t = 11: nobody is ready, so the CPU idles while B is in I/O. Idle time is not waiting time for anybody.",
        "t = 13: B returns and runs its last burst; it finishes at 15.",
    ]
    marks = [2, 3, 5, 7, 9, 11, 13, 15]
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
    times = [0, 2, 4, 6, 8, 10, 14, 18]

    def prio_cell(t):
        v = yes["trace"][t][3].get("L")
        return "ran" if v is None else str(v)

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        rows = [["t"] + [str(t) for t in times], ["L"] + [prio_cell(t) for t in times]]
        return {"title": "Starvation, and how aging ends it", "height": 400 if wide else 430,
                "intro": f"A low-priority job L (priority 5) arrives at 0. High-priority jobs (priority 1, 2 units each) arrive at 0, 2, 4, … so a better job is always ready. Top: plain priority. Bottom: aging, where a waiting job's priority number drops by 1 every {AGING_EVERY} units it waits.",
                "elements": [
                    {"id": "gn", "type": "gantt", "x": pad, "y": 40, "w": W - 2 * pad, "h": 34, "t0": 0, "t1": T, "bars": [], "cursor": 0, "label": "no aging", "size": 15},
                    {"id": "ga", "type": "gantt", "x": pad, "y": 140, "w": W - 2 * pad, "h": 34, "t0": 0, "t1": T, "bars": [], "cursor": 0, "label": f"aging: −1 per {AGING_EVERY} units waited", "size": 15},
                    {"id": "tb", "type": "table", "x": pad if wide else 8, "y": 236, "cellW": 52 if wide else 34, "cellH": 28, "rows": rows, "header": True, "mono": True},
                    {"id": "note", "type": "text", "x": W / 2, "y": 340, "anchor": "middle", "text": "L's priority number under aging", "size": 13 if wide else 12},
                ],
                "steps": aging_steps(no, yes, times, start)}

    return responsive(build, wide=WIDE)


def aging_steps(no, yes, times, start):
    out = []
    for k, t in enumerate(times):
        upto = t + AGING_EVERY
        cell = yes["trace"][t][3].get("L")
        cell = "ran" if cell is None else str(cell)
        bn = bars(clip(no["segments"], upto))
        ba = bars(clip(yes["segments"], upto), {"L": "success"})
        if t == start:
            cap = (f"t = {t}: L's number has fallen to {cell}, as good as the newcomer's 1, and L arrived earlier, so L wins the tie and runs from {t} to {yes['completion']['L']}. "
                   "Without aging, L is still waiting, and as long as high-priority jobs keep coming it waits for ever: starvation.")
        elif t == 0:
            cap = f"t = 0: H0 (priority 1) beats L (priority 5). In both runs L waits. Under aging, L's priority number will drop by 1 for every {AGING_EVERY} units it spends waiting."
        elif cell == "ran":
            cap = f"t = {t}: L has already run and finished at {yes['completion']['L']} (green bar). Without aging the high-priority stream keeps the CPU and L never runs."
        else:
            cap = f"t = {t}: a new priority-1 job takes the CPU in both runs. L has waited {t} units, so under aging its number is 5 − {t}/{AGING_EVERY} = {cell}; without aging it is still 5."
        out.append({"caption": cap, "patches": [
            {"id": "gn", "set": {"bars": bn, "cursor": upto}},
            {"id": "ga", "set": {"bars": ba, "cursor": upto}},
            {"id": "tb", "set": {"highlight": [[1, k + 1]]}},
        ]})
    out.append({"caption": f"By {AGING_WINDOW}, plain priority has run ten high-priority jobs and L not at all. With aging L waited only {start} units. Aging bounds the wait: a job's number reaches the stream's value after (5 − 1) × {AGING_EVERY} = {(5 - 1) * AGING_EVERY} units at most, so it cannot be passed over for ever.",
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


def mlq_scene(title, intro, s, qlabels, T, caps, final):
    times = sorted(caps)

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        els = [{"id": "cpu", "type": "box", "x": pad, "y": 30, "w": 104 if wide else 96, "h": 44, "label": "CPU idle", "tone": "muted", "size": 16}]
        for k, lab in enumerate(qlabels):
            if wide:
                x, y = pad + 150, 40 + k * 70
            else:
                x, y = pad, 110 + k * 64
            els.append({"id": f"q{k}", "type": "queue", "x": x, "y": y, "cell": 48 if wide else 44, "items": [], "cap": 5, "label": lab, "mono": True})
        gy = (40 + len(qlabels) * 70 + 20) if wide else (110 + len(qlabels) * 64 + 20)
        els.append({"id": "g", "type": "gantt", "x": pad, "y": gy, "w": W - 2 * pad, "h": 38, "t0": 0, "t1": T, "bars": [], "cursor": 0, "label": "Gantt chart"})
        return {"title": title, "height": gy + 90, "intro": intro, "elements": els, "steps": mlq_steps(s, times, caps, final, len(qlabels))}

    return responsive(build, wide=WIDE)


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
    caps = {
        0: "t = 0: only B1 exists and Q0 is empty, so Q1 is served in both modes: B1 runs.",
        2: "t = 2: I1 arrives in Q0. Fixed priority: Q0 preempts B1 at once (B1 waits at the front of Q1). Time slicing: t = 2 belongs to Q0, so I1 runs anyway.",
        3: "t = 3: time slicing: t = 3 is Q1's turn (every 4th unit), so B1 runs one unit even though Q0 has work. Fixed priority: I1 continues.",
        4: "t = 4: both modes run I1 (fixed: Q0 round robin; sliced: t = 4 is Q0's turn). I2 arrived at 3 and waits in Q0.",
        5: "t = 5: sliced: t = 5 is Q0's turn, so I2 runs 5–7. Fixed: I2 finished at 6, I1 runs its last unit to 7.",
        6: "t = 6: fixed priority: I2 finishes at 6, then I1 runs its last unit to 7. Sliced: I2 runs 5–7.",
        7: "t = 7: fixed: Q0 is empty at 7, so B1 resumes and runs to 11. Sliced: t = 7 is Q1's turn, B1 runs.",
        8: "t = 8: sliced: t = 8 is Q0's turn, I1 runs its last unit (8–9). Fixed: B1 still running.",
        9: "t = 9: sliced: t = 9 is Q1's turn, B1 runs 9–11. Fixed: B1 runs to 11, then B2 11–15.",
        11: "t = 11: fixed: B1 finishes at 11; B2 runs 11–15. Sliced: B1 finishes at 11 too, B2 runs 11–15.",
        15: "t = 15: both end. Fixed priority starves Q1 while Q0 has work; time slicing gives Q1 a guaranteed share (here 1 unit in 4).",
    }
    times = [0, 2, 3, 4, 5, 6, 7, 8, 9, 11, 15]

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        qx = pad + 130 if wide else pad
        els = [
            {"id": "q0", "type": "box", "x": qx, "y": 30, "w": W - qx - pad, "h": 40, "label": "Q0 interactive: I1, I2 (RR, q = 2)", "tone": "accent", "size": 15 if wide else 13},
            {"id": "q1", "type": "box", "x": qx, "y": 84, "w": W - qx - pad, "h": 40, "label": "Q1 batch: B1, B2 (FCFS)", "tone": "muted", "size": 15 if wide else 13},
            {"id": "ga", "type": "gantt", "x": pad, "y": 170, "w": W - 2 * pad, "h": 34, "t0": 0, "t1": T, "bars": [], "label": "fixed priority: Q0 always first", "size": 15},
            {"id": "gb", "type": "gantt", "x": pad, "y": 262, "w": W - 2 * pad, "h": 34, "t0": 0, "t1": T, "bars": [], "label": "time slicing: every 4th unit to Q1", "size": 15},
            {"id": "ch", "type": "chart", "x": pad + (90 if wide else 0), "y": 356, "w": W - 2 * pad - (180 if wide else 0), "h": 150, "bars": [{"label": "I1 fix", "value": 0}, {"label": "I1 slice", "value": 0}, {"label": "B1 fix", "value": 0}, {"label": "B1 slice", "value": 0}], "max": 16, "label": "completion time"},
        ]
        steps = []
        for t in times:
            tone0 = "accent" if any(l in ("I1", "I2") for s, e, l in clip(a.segments, t)) else "muted"
            tone1 = "accent" if any(l in ("B1", "B2") for s, e, l in clip(a.segments, t)) else "muted"
            steps.append({"caption": caps[t], "patches": [
                {"id": "ga", "set": {"bars": bars(clip(a.segments, t), {"B1": "warning", "B2": "warning"})}},
                {"id": "gb", "set": {"bars": bars(clip(b.segments, t), {"B1": "warning", "B2": "warning"})}},
                {"id": "q0", "set": {"tone": tone0}}, {"id": "q1", "set": {"tone": tone1}},
            ]})
        steps.append({"caption": f"Completion times — fixed priority: I1 {a.completion['I1']}, I2 {a.completion['I2']}, B1 {a.completion['B1']}, B2 {a.completion['B2']}; time slicing: I1 {b.completion['I1']}, B1 {b.completion['B1']}. The batch queue can no longer starve under slicing, at a small cost to the interactive jobs.",
                      "patches": [{"id": "ch", "set": {"bars": [{"label": "I1 fix", "value": a.completion["I1"], "tone": "success"}, {"label": "I1 slice", "value": b.completion["I1"], "tone": "warning"}, {"label": "B1 fix", "value": a.completion["B1"], "tone": "warning"}, {"label": "B1 slice", "value": b.completion["B1"], "tone": "success"}]}}]})
        return {"title": "Multilevel queue: fixed priority or time slicing", "height": 530 if wide else 560,
                "intro": "Two permanent queues. Interactive jobs I1 (arrives 2, burst 3) and I2 (3, 2) live in Q0; batch jobs B1 (0, 6) and B2 (1, 4) live in Q1. A job never changes queue. Top row: fixed priority. Bottom row: time slicing (every 4th unit to Q1).",
                "elements": els, "steps": steps}

    return responsive(build, wide=WIDE)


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
    caps = {
        0: "t = 0: A (burst 12) is alone in Q0 and gets its quantum of 2.",
        2: "t = 2: A used its whole quantum and drops to Q1. S1 arrives in Q0, which now always has work.",
        10: "t = 10: boost! Every job, A included, is put back in Q0. A queues behind the short jobs there.",
        12: "t = 12: with the boost, A runs its quantum of 2 (12–14) and sinks again. Without it, A is still waiting in Q1.",
        14: "t = 14: A is demoted again. Without boost, A has waited 12 units and counting — the stream never stops, so A would starve.",
        20: "t = 20: second boost: A returns to Q0 once more.",
        24: "t = 24: the stream has ended (SB finished at 24). Both runs: A gets the CPU at 24 and runs 24–26.",
        26: "t = 26: A uses its quantum of 2 at Q0 and drops to Q1; then 28–34 in the bottom queues.",
        34: "t = 34: A finishes. Both modes finish at 34 (same total work), but with the boost A got 2 units in every 10.",
    }
    times = [0, 2, 10, 12, 14, 20, 24, 26, 34]

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        steps = []
        for t in times:
            note = ""
            if t in (10, 14, 20):
                note = "no boost: A waits since t = 2"
            elif t >= 12:
                note = "boost: A ran at 12–14"
            steps.append({"caption": caps[t], "patches": [
                {"id": "ga", "set": {"bars": bars(clip(a.segments, t), tones)}},
                {"id": "gb", "set": {"bars": bars(clip(b.segments, t), tones), "cursor": t}},
                {"id": "note", "set": {"text": note}},
            ]})
        return {"title": "Priority boost: no job is left at the bottom for ever", "height": 320 if wide else 350,
                "intro": f"A long job A (burst 12) and a stream of short jobs S1…SB (2 units each, one every 2 units from t = 2). Queues: q = 2, q = 4, FCFS. Bottom row: every {BOOST_S} units all jobs are moved back to the top queue.",
                "elements": [
                    {"id": "ga", "type": "gantt", "x": pad, "y": 40, "w": W - 2 * pad, "h": 36, "t0": 0, "t1": T, "bars": [], "label": "no boost", "size": 15},
                    {"id": "gb", "type": "gantt", "x": pad, "y": 150, "w": W - 2 * pad, "h": 36, "t0": 0, "t1": T, "bars": [], "cursor": 0, "label": f"boost every {BOOST_S}", "ticks": [BOOST_S * k for k in range(1, int(T // BOOST_S) + 1)], "size": 15},
                    {"id": "note", "type": "text", "x": W / 2, "y": 250, "anchor": "middle", "text": "", "size": 15 if wide else 13},
                ],
                "steps": steps}

    return responsive(build, wide=WIDE)


# ── 9. Two processors, each with its own priority order ─────────────────────
def two_cpu():
    m = multi_cpu(TWO_JOBS, TWO_RANKS)
    burst = {n: b for n, _, b in TWO_JOBS}
    lanes = m["lanes"]
    T = max(e for c in lanes for _, e, _ in lanes[c])
    names = [n for n, *_ in TWO_JOBS]
    order1 = " > ".join(sorted(TWO_RANKS[0], key=TWO_RANKS[0].get))
    order2 = " > ".join(sorted(TWO_RANKS[1], key=TWO_RANKS[1].get))

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        x0 = pad + (44 if wide else 36)
        w = W - x0 - pad
        els = [
            {"id": "o1", "type": "text", "x": pad, "y": 24, "text": f"M1: {order1}", "anchor": "start", "mono": True, "size": 15 if wide else 13},
            {"id": "o2", "type": "text", "x": pad, "y": 46, "text": f"M2: {order2}", "anchor": "start", "mono": True, "size": 15 if wide else 13},
            {"id": "wq", "type": "queue", "x": pad, "y": 90, "cell": 50 if wide else 46, "items": list(names), "cap": 5, "label": "waiting", "mono": True},
            {"id": "l1", "type": "text", "x": pad, "y": 185, "text": "M1", "anchor": "start", "weight": "bold", "size": 16},
            {"id": "m1", "type": "gantt", "x": x0, "y": 168, "w": w, "h": 34, "t0": 0, "t1": T, "bars": [], "cursor": 0},
            {"id": "l2", "type": "text", "x": pad, "y": 265, "text": "M2", "anchor": "start", "weight": "bold", "size": 16},
            {"id": "m2", "type": "gantt", "x": x0, "y": 248, "w": w, "h": 34, "t0": 0, "t1": T, "bars": [], "cursor": 0},
        ]
        return {"title": "Two processors, two priority orders", "height": 330,
                "intro": f"Five processes arrive at 0 with bursts {', '.join(f'{n} {burst[n]}' for n in names)}. Scheduling is non-preemptive. Each processor, when free, takes the waiting process that is highest in its own order.",
                "elements": els, "steps": two_steps(m, names)}

    return responsive(build, wide=WIDE)


def two_steps(m, names):
    lanes = m["lanes"]
    start = m["start"]
    plan = [
        (0, "t = 0: both processors are free and all five processes are waiting. The rules point to different processes, so there is no conflict."),
        (0, "t = 0: M1's highest waiting process is P3, so M1 runs P3 for 15 units (0–15)."),
        (0, "t = 0: M2's highest is P2, so M2 runs P2 for 9 units (0–9). Waiting: P1, P4, P5."),
        (9, "t = 9: M2 frees. Waiting: P1, P4, P5. In M2's order P4 comes first, so M2 runs P4 9–16."),
        (15, "t = 15: M1 frees. Waiting: P1, P5. In M1's order P1 comes before P5, so M1 runs P1 15–27."),
        (16, "t = 16: M2 frees and takes the last waiting process, P5: 16–24."),
        (24, "t = 24: M2 is done. M1 still runs P1 until 27 — non-preemptive scheduling cannot move work across."),
        (27, "t = 27: M1 is done. The processors finish at different times (24 and 27)."),
    ]
    out = []
    for t, cap in plan:
        waiting = [n for n in names if start[n] > t]
        patches = [{"id": "wq", "set": {"items": waiting}}]
        for c in lanes:
            patches.append({"id": c.lower(), "set": {"bars": [{"from": s, "to": e, "label": n} for s, e, n in lanes[c] if s <= t], "cursor": t}})
        out.append({"caption": cap, "patches": patches})
    w = m["waiting"]
    total = sum(w.values())
    out.append({"caption": f"All arrive at 0, so each waiting time is the start time: {', '.join(f'{n} {w[n]}' for n in names)}. Average = {total}/{len(names)} = {fmt(total / len(names))}.",
                "patches": [{"id": c.lower(), "set": {"cursor": max(e for _, e, _ in lanes[c])}} for c in lanes]})
    return out


# ── 10. The decision procedure as code ──────────────────────────────────────
PROC_LINES = [
    "on arrival of X at t:",
    "  if X.prio < run.prio:",
    "    # strictly higher",
    "    preempt run",
    "    run X",
    "  else:",
    "    ready.push(X)",
    "on burst end:",
    "  run best ready # first",
]


def prio_code():
    r = run(make(JOBS), "prio", preemptive=True)
    pr = prio_of(JOBS)
    arr = {n: a for n, a, _, _ in JOBS}
    names = [n for n, *_ in JOBS]
    g = r.gantt()
    T = num(r.makespan)
    plan = [
        (0, 8, "t = 0: P1 arrives into an empty system. There is no running process, so the 'on burst end' rule applies: run the best of the ready queue, which is P1 alone."),
        (1, 1, "t = 1: P2 arrives while P1 runs. Line 2 compares priorities: P2 (2) < P1 (3), strictly higher — the condition is true."),
        (1, 3, "t = 1: P1 is preempted and goes back to the ready queue with its remaining 4 units; P2 runs (line 4)."),
        (2, 6, "t = 2: P3 (4) arrives. P3 (4) < P2 (2) is false, so P3 just joins the ready queue (line 7). No preemption on equal-or-worse priority."),
        (3, 1, "t = 3: P4 (1) arrives. P4 (1) < P2 (2): true again, P2 is preempted with 1 unit left."),
        (3, 4, "t = 3: P4 runs 3–5 and finishes. A finish is also a burst end, so line 9 picks the best of the ready queue: P2 (2), 1 unit left."),
        (6, 8, "t = 5–6: P2 finishes at 6, exactly when P5 (2) arrives. The CPU is free, so the best ready process runs: P5 (2) beats P1 (3) and P3 (4), and runs 6–9."),
        (9, 8, "t = 9: P5 finishes. No more arrivals, so the tail is just 'run best of ready' repeatedly: P1 (3) 9–13, then P3 (4) 13–17."),
        (17, 8, "t = 17: everything finished. The same nine lines produced the whole schedule: compare on arrival (strictly better only), pick the best ready on burst end."),
    ]

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        els = [
            {"id": "code", "type": "code", "x": pad, "y": 40, "w": 260 if wide else W - 2 * pad, "lineH": 28 if wide else 26, "lines": PROC_LINES, "current": 0, "size": 15 if wide else 13},
            {"id": "rq", "type": "queue", "x": pad + 280 if wide else pad, "y": 60 if wide else 300, "cell": 48, "items": [], "cap": 4, "label": "ready queue", "mono": True},
            {"id": "g", "type": "gantt", "x": pad, "y": 316 if wide else 396, "w": W - 2 * pad, "h": 38, "t0": 0, "t1": T, "bars": [], "cursor": 0, "label": "running example", "size": 15},
        ]
        return {"title": "The preemptive-priority decision procedure", "height": 410 if wide else 480,
                "intro": "Every preemptive-priority schedule is produced by these nine lines: on an arrival, preempt only if the newcomer's priority is strictly higher; on a burst end, run the best process in the ready queue. The current line is highlighted as the running example unfolds.",
                "elements": els, "steps": code_steps(r, plan, pr, arr, names, g)}

    return responsive(build, wide=WIDE)


def code_steps(r, plan, pr, arr, names, g):
    out = []
    for t, line, cap in plan:
        running = [l for s, e, l in g if s <= t < e]
        q = [n for n in names if arr[n] <= t and r.completion.get(n, 10 ** 9) > t and r.first_run.get(n, -1) <= t]
        q = [m for m in q if m != (running[0] if running else None)]
        q = sorted(q, key=lambda m: (pr[m], arr[m]))
        out.append({"caption": cap, "patches": [
            {"id": "code", "set": {"current": line}},
            {"id": "rq", "set": {"items": [f"{m}·{pr[m]}" for m in q]}},
            {"id": "g", "set": {"bars": bars(clip(g, t + (1 if t < r.makespan else 0))), "cursor": num(t)}},
        ]})
    return out


# ── 11. Priority inversion: node diagram + two timelines ────────────────────
def inversion():
    T = 15

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        ny = 96
        els = [
            {"id": "nh", "type": "node", "cx": pad + 60 if wide else pad + 40, "cy": ny, "r": 22, "label": "H", "size": 16},
            {"id": "nm", "type": "node", "cx": pad + 190 if wide else pad + 130, "cy": ny, "r": 22, "label": "M", "size": 16},
            {"id": "nl", "type": "node", "cx": pad + 320 if wide else pad + 220, "cy": ny, "r": 22, "label": "L", "size": 16},
            {"id": "lock", "type": "box", "x": (pad + 300 if wide else pad + 200), "y": 16, "w": 80, "h": 34, "label": "lock", "tone": "warning", "size": 15},
            {"id": "a1", "type": "arrow", "from": "nh", "to": "lock", "label": "H wants lock", "curve": -0.25, "tone": "danger", "hidden": True},
            {"id": "a2", "type": "arrow", "from": "nl", "to": "lock", "label": "L holds lock", "curve": -0.3, "tone": "info"},
            {"id": "gno", "type": "gantt", "x": pad, "y": 150, "w": W - 2 * pad, "h": 34, "t0": 0, "t1": T, "bars": [], "cursor": 0, "label": "no priority inheritance", "size": 15},
            {"id": "gyes", "type": "gantt", "x": pad, "y": 244, "w": W - 2 * pad, "h": 34, "t0": 0, "t1": T, "bars": [], "cursor": 0, "label": "with priority inheritance", "size": 15},
            {"id": "ch", "type": "chart", "x": pad + (110 if wide else 0), "y": 330 if wide else 330, "w": W - 2 * pad - (220 if wide else 0), "h": 120, "bars": [{"label": "no inherit", "value": 0}, {"label": "inherit", "value": 0}], "max": 14, "unit": "", "label": "H waits for the lock (units)"},
            {"id": "note", "type": "text", "x": W / 2, "y": 490, "anchor": "middle", "text": "", "size": 13 if wide else 12},
        ]
        return {"title": "Priority inversion: H waits for M because L cannot finish", "height": 520 if wide else 520,
                "intro": "L (lowest priority) takes a lock at 0 and needs 3 units of CPU to release it. At 1, H (highest, burst 2) arrives and asks for the lock, and M (middle, burst 10) also arrives at 1. Preemptive priority. Top timeline: no inheritance. Bottom: L inherits H's priority while holding the lock.",
                "elements": els, "steps": inv_steps()}

    return responsive(build, wide=WIDE)


def inv_steps():
    plan = [
        ("t = 0: L starts (the only process ready) and takes the lock. L needs 3 units of CPU in all before it releases the lock.", {"nl": {"tone": "accent", "fill": "accent"}, "a2": {"hidden": False}, "gno": bars(clip(INV_NO, 1)), "gyes": bars(clip(INV_YES, 1))}, ""),
        ("t = 1: H (priority 1, highest) arrives and asks for the lock — it blocks (red arrow). M (priority 2) also arrives and is ready. L has run 1 of its 3 units.", {"nh": {"tone": "danger"}, "a1": {"hidden": False}, "gno": bars(clip(INV_NO, 2)), "gyes": bars(clip(INV_YES, 2))}, ""),
        ("Without inheritance: among the READY processes M (2) beats L (3), so M preempts L. L cannot finish, cannot release the lock, and H waits for M — the inversion.", {"nm": {"tone": "warning", "fill": "warning"}, "gno": bars(clip(INV_NO, 11)), "gyes": bars(clip(INV_YES, 3))}, "M runs 1–11; L stuck with the lock"),
        ("With inheritance: as soon as H blocks on the lock, L runs at H's priority 1, which beats M's 2. L finishes its 3 units uninterrupted (0–3).", {"nl": {"tone": "success", "fill": "success"}, "a2": {"label": "at H's prio", "tone": "success"}, "gyes": bars(clip(INV_YES, 3))}, ""),
        ("t = 3: L releases the lock and drops back to its own priority. H takes the lock and runs 3–5. With inheritance H waited only 2 units for the lock (it arrived at 1).", {"nh": {"tone": "success", "fill": "success"}, "lock": {"tone": "success", "label": "lock free"}, "gyes": bars(clip(INV_YES, 5))}, ""),
        ("t = 5: H is done. M finally runs, 5–15, in the inheritance timeline.", {"nm": {"tone": "accent", "fill": "accent"}, "gyes": bars(clip(INV_YES, 15))}, ""),
        ("Back to the no-inheritance timeline: M ran 1–11; only at 11 does L get the CPU again and finish at 13.", {"gno": bars(clip(INV_NO, 13)), "nl": {"tone": "accent", "fill": "accent"}}, ""),
        ("t = 13: L releases the lock. H, which arrived at 1, finally gets it and runs 13–15 — H waited 12 units, and a less important process (M) decided that.", {"nh": {"tone": "success", "fill": "success"}, "lock": {"tone": "success", "label": "lock free"}, "gno": bars(clip(INV_NO, 15))}, "H gets the lock: 13 vs 3"),
    ]
    out = []
    for cap, sets, note in plan:
        patches = []
        for eid, v in sets.items():
            if eid in ("gno", "gyes"):
                patches.append({"id": eid, "set": {"bars": v, "cursor": max((b["to"] for b in v), default=0)}})
            else:
                patches.append({"id": eid, "set": v})
        if note:
            patches.append({"id": "note", "set": {"text": note}})
        out.append({"caption": cap, "patches": patches})
    out.append({"caption": "H waits 12 units for the lock without inheritance and 2 with it: the difference of 10 is exactly M's burst. Priority inheritance stops a medium process from deciding how long the highest one waits. (Mars Pathfinder, 1997, was fixed this way.)",
                "patches": [{"id": "ch", "set": {"bars": [{"label": "no inherit", "value": 12, "tone": "danger"}, {"label": "inherit", "value": 2, "tone": "success"}]}}]})
    return out


# ── 12. GATE 2023: which policies can starve (chart) ────────────────────────
def starve_2023():
    vals = {}
    vals["FCFS"] = run(make(STREAM23), "fcfs").waiting["L"]
    vals["RR q=2"] = run(make(STREAM23), "rr", quantum=2).waiting["L"]
    vals["SJF"] = run(make(STREAM23), "sjf").waiting["L"]
    vals["SRTF"] = run(make(STREAM23), "srtf").waiting["L"]
    vals["priority"] = run(make(STREAM23_PRIO), "prio", preemptive=True).waiting["L"]
    order = ["FCFS", "RR q=2", "SJF", "SRTF", "priority"]
    mx = max(vals.values())
    assert int(vals["FCFS"]) == 0 and int(vals["RR q=2"]) == 18 and int(vals["SJF"]) == 62 and int(vals["SRTF"]) == 62 and int(vals["priority"]) == 62
    notes = {
        "FCFS": "FCFS: L is in the queue once and new arrivals join behind it, so L waits 0 here — FIFO cannot starve (finite bursts).",
        "RR q=2": "Round robin: L gets a quantum every time around, so its wait stays small (18) — bounded by the other jobs' quanta.",
        "SJF": "SJF: every arriving short job (2 units) beats L (8), so L runs only when the stream ends: it waits 62 units. A longer stream would make it wait longer, without limit — SJF can starve.",
        "SRTF": "SRTF: the same, and L can even be preempted mid-run; it also waits 62 here. SRTF can starve.",
        "priority": "Preemptive priority with L at priority 5 and the stream at 1: L never runs while the stream lasts (62). Priority can starve.",
    }

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        return {"title": "GATE 2023 walkthrough: can a process starve?", "height": 330 if wide else 360,
                "intro": "L (burst 8) and a stream of short jobs (burst 2 each, one every 2 units) compete. The chart shows how long L waits in total under each policy. A policy can starve L if such a stream can make its wait unbounded.",
                "elements": [
                    {"id": "ch", "type": "chart", "x": pad, "y": 50, "w": W - 2 * pad, "h": 200, "bars": [{"label": k, "value": 0} for k in order], "max": num(mx + 2), "unit": "", "label": "L's total waiting time (units)"},
                    {"id": "note", "type": "text", "x": W / 2, "y": 300, "anchor": "middle", "text": "", "size": 16 if wide else 13},
                ],
                "steps": starve_steps(order, vals, notes)}

    return responsive(build, wide=WIDE)


def starve_steps(order, vals, notes):
    out = [{"caption": "The workload: L (burst 8) at time 0, then a short job (burst 2) every 2 units, 31 short jobs in all. Each bar below will show how long L waits in total under one policy.",
             "patches": [{"id": "ch", "set": {"bars": [{"label": o, "value": 0} for o in order]}}, {"id": "note", "set": {"text": "L (burst 8) vs a stream of 2-unit jobs"}}]}]
    for k in order:
        v = vals[k]
        out.append({"caption": f"{k}: L waits {fmt(v)} units in this workload. " + notes[k],
                    "patches": [
                        {"id": "ch", "set": {"bars": [{"label": o, "value": num(vals[o]) if o == k else 0, "tone": "danger" if o in ("SJF", "SRTF", "priority") else "success"} for o in order]}},
                        {"id": "note", "set": {"text": f"{k}: L waits {fmt(v)}"}},
                    ]})
    out.append({"caption": "All five bars together: FCFS 0 and RR 18 are small and bounded; SJF, SRTF and priority push L to 62 — and a longer stream would push it further, without limit.",
                "patches": [{"id": "ch", "set": {"bars": [{"label": o, "value": num(vals[o]), "tone": "danger" if o in ("SJF", "SRTF", "priority") else "success"} for o in order]}}]})
    out.append({"caption": "FCFS and round robin bound the wait (new arrivals go behind). SJF, SRTF and priority let later arrivals overtake L without limit, so they can starve a process — the GATE 2023 answer: priority and SJF/SRTF starve; FIFO and RR do not.",
                "patches": [{"id": "ch", "set": {"bars": [{"label": o, "value": num(vals[o]), "tone": "danger" if o in ("SJF", "SRTF", "priority") else "success"} for o in order]}}]})
    return out


# ── 13. GATE 2013: waiting time as priority ─────────────────────────────────
def pyq_2013():
    segs = wait_priority(PYQ13, PYQ13_T)
    assert segs == [(0, 2, "P1"), (2, 4, "P2"), (4, 6, "P3"), (6, 7, "P1"), (7, 10, "P2")], segs
    names = [n for n, _, _ in PYQ13]
    T = 10
    times = [0, 1, 2, 3, 4, 5, 6, 7, 8, 10]

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        rows0 = [["t", "P1 wait", "P2 wait", "P3 wait", "runs"]]
        els = [
            {"id": "g", "type": "gantt", "x": pad, "y": 40, "w": W - 2 * pad, "h": 38, "t0": 0, "t1": T, "bars": [], "cursor": 0, "label": "schedule (T = 2)"},
            {"id": "tb", "type": "table", "x": pad if wide else 8, "y": 140 if wide else 130, "cellW": 76 if wide else 60, "cellH": 26, "rows": rows0, "header": True, "mono": True},
            {"id": "note", "type": "text", "x": W / 2, "y": 330, "anchor": "middle", "text": "", "size": 13 if wide else 12},
        ]
        return {"title": "GATE 2013 walkthrough: priority = time waited so far", "height": 380 if wide else 420,
                "intro": "All three processes arrive at 0. Priority = waiting time so far (larger is higher), re-evaluated every T = 2 units. The table shows each process's waited time as it grows; the schedule follows the table.",
                "elements": els, "steps": wp_steps(segs, names, times)}

    return responsive(build, wide=WIDE)


def wp_steps(segs, names, times):
    out = []
    for t in times:
        w = waited_at(segs, t, names)
        rows = [["t", "P1 wait", "P2 wait", "P3 wait", "runs"]]
        for tt in times:
            if tt > t:
                break
            wt = waited_at(segs, tt, names)
            running = [l for s, e, l in segs if s <= tt < e]
            rows.append([str(tt), str(wt["P1"]), str(wt["P2"]), str(wt["P3"]), running[0] if running else ""])
        if t in (0, 2, 4, 6):
            cap = f"t = {t}: decision time. Waited so far: " + ", ".join(f"{n} {w[n]}" for n in names) + ". The largest waited time runs next for up to T = 2 units (ties to the lower process number)."
        elif t == 10:
            cap = "t = 10: all done. The schedule P1, P2, P3, P1, P2 with quantum 2 is exactly round robin: the process that just ran has waited least, so it goes to the back."
        else:
            cap = f"t = {t}: mid-quantum, nothing is re-evaluated. Waited: " + ", ".join(f"{n} {w[n]}" for n in names) + ". Only at multiples of T (and at burst ends) does the priority change."
        out.append({"caption": cap, "patches": [
            {"id": "g", "set": {"bars": bars(clip(segs, t + (1 if t < 10 else 0))), "cursor": num(t)}},
            {"id": "tb", "set": {"rows": rows, "highlight": [[len(rows) - 1, 0]]}},
        ]})
    return out


# ── 14. IT 2006: PYQ with I/O ───────────────────────────────────────────────
def pyq_2006():
    r = run(make(PYQ06), "prio", preemptive=True)
    io = io_intervals(r, PYQ06)
    T = num(r.makespan)
    g = r.gantt()
    assert [(int(s), int(e), l) for s, e, l in g] == [(0, 1, "P1"), (1, 2, "idle"), (2, 3, "P2"), (3, 5, "P3"), (5, 6, "P2"), (6, 8, "P1"), (8, 9, "P3"), (9, 10, "P1"), (10, 11, "P2"), (11, 14, "idle"), (14, 15, "P2")], g
    assert {k: int(v) for k, v in r.completion.items()} == {"P1": 10, "P2": 15, "P3": 9}

    def build(W):
        wide = W > 400
        pad = 20 if wide else 8
        x0 = pad + (66 if wide else 46)
        w = W - x0 - pad
        rows = [("cpu", "CPU", 50), ("ioP1", "P1 I/O", 116), ("ioP2", "P2 I/O", 172), ("ioP3", "P3 I/O", 228)]
        els = []
        for i, l, y in rows:
            els.append({"id": "l" + i, "type": "text", "x": pad, "y": y + 15, "text": l, "anchor": "start", "weight": "bold", "size": 15 if wide else 13})
            e = {"id": i, "type": "gantt", "x": x0, "y": y, "w": w, "h": 30, "t0": 0, "t1": T, "bars": [], "size": 15}
            if i != "cpu":
                e["tone"], e["fill"] = "info", "info"
            else:
                e["cursor"] = 0
            els.append(e)
        els.append({"id": "note", "type": "text", "x": W / 2, "y": 300, "anchor": "middle", "text": "priorities: P3 = 1 (best), P1 = 2, P2 = 3", "size": 15 if wide else 13})
        return {"title": "IT 2006 walkthrough: finish times with CPU and I/O bursts", "height": 330,
                "intro": "P1 (0; CPU 1, I/O 5, CPU 3; priority 2), P2 (2; 3, 3, 1; priority 3), P3 (3; 2, 3, 1; priority 1). Preemptive priority, smaller is higher. Arrivals and I/O returns are the decision points.",
                "elements": els, "steps": pyq06_steps(r, g, io)}

    return responsive(build, wide=WIDE)


def pyq06_steps(r, g, io):
    caps = [
        (1, "t = 0–1: only P1 has arrived; it runs its 1-unit CPU burst and leaves for I/O until 6."),
        (2, "t = 1–2: nobody is ready, the CPU idles. P2 arrives at 2."),
        (3, "t = 2–3: P2 (priority 3) is alone and runs 1 unit of its 3. P3 arrives at 3 with priority 1, strictly better than P2 (3): P2 is preempted with 2 left, P3 runs 3–5."),
        (5, "t = 3–5: P3 does its whole first burst (2 units). At 5 only P2 is ready, so it resumes for 1 unit (5–6)."),
        (6, "t = 5–6: at 6 P1 returns from I/O (priority 2), strictly better than P2 (3): P2 is preempted with 1 left. P1 runs 6–8."),
        (8, "t = 6–8: P1 in its last CPU burst. At 8 P3 returns from I/O (priority 1) and preempts P1 (1 unit left): P3 runs 8–9 and finishes at 9."),
        (9, "t = 8–9: P3 done. P1 (2) beats P2 (3): P1 runs 9–10 and finishes at 10."),
        (10, "t = 9–11: only P2 is left; it runs its last unit 10–11, then does I/O 11–14 and the CPU idles."),
        (14, "t = 11–14: idle while P2 is in I/O. At 14 P2 returns and runs its final burst 14–15."),
        (15, "t = 15: all done. Finish times: P1 10, P2 15, P3 9."),
    ]
    out = []
    shown_io = {k: [] for k in io}
    for end, cap in caps:
        for k, iv in io.items():
            shown_io[k] = [(s, e) for s, e in iv if s < end]
        patches = [{"id": "cpu", "set": {"bars": bars(clip(g, end)), "cursor": num(end)}}]
        for k in io:
            patches.append({"id": "io" + k, "set": {"bars": [{"from": num(s), "to": num(e), "label": "I/O"} for s, e in shown_io[k]]}})
        out.append({"caption": cap, "patches": patches})
    out.append({"caption": f"Finish times: P1 {int(r.completion['P1'])}, P2 {int(r.completion['P2'])}, P3 {int(r.completion['P3'])} — the IT 2006 answer. The I/O returns at 6 and 8 are what a preemptive scheduler re-checks; forgetting them gives wrong finish times.",
                "patches": [{"id": "cpu", "set": {"cursor": num(r.makespan)}}]})
    return out


# ── 15. GATE 2025: two processors ───────────────────────────────────────────
def pyq_2025():
    m = multi_cpu(PYQ25, PYQ25_RANKS)
    lanes = m["lanes"]
    T = max(e for c in lanes for _, e, _ in lanes[c])
    names = [n for n, _, _ in PYQ25]
    order1 = " > ".join(sorted(PYQ25_RANKS[0], key=PYQ25_RANKS[0].get))
    order2 = " > ".join(sorted(PYQ25_RANKS[1], key=PYQ25_RANKS[1].get))
    assert m["waiting"] == {"P1": 0, "P2": 0, "P3": 16, "P4": 20}

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        x0 = pad + (44 if wide else 36)
        w = W - x0 - pad
        rows = [["", "burst", "start", "wait"]] + [[n, str(b), "", ""] for n, _, b in PYQ25]
        els = [
            {"id": "o1", "type": "text", "x": pad, "y": 24, "text": f"M1: {order1}", "anchor": "start", "mono": True, "size": 15 if wide else 13},
            {"id": "o2", "type": "text", "x": pad, "y": 46, "text": f"M2: {order2}", "anchor": "start", "mono": True, "size": 15 if wide else 13},
            {"id": "wq", "type": "queue", "x": pad, "y": 90, "cell": 50 if wide else 46, "items": list(names), "cap": 4, "label": "waiting", "mono": True},
            {"id": "l1", "type": "text", "x": pad, "y": 185, "text": "M1", "anchor": "start", "weight": "bold", "size": 16},
            {"id": "m1", "type": "gantt", "x": x0, "y": 168, "w": w, "h": 34, "t0": 0, "t1": T, "bars": [], "cursor": 0},
            {"id": "l2", "type": "text", "x": pad, "y": 265, "text": "M2", "anchor": "start", "weight": "bold", "size": 16},
            {"id": "m2", "type": "gantt", "x": x0, "y": 248, "w": w, "h": 34, "t0": 0, "t1": T, "bars": [], "cursor": 0},
            {"id": "tb", "type": "table", "x": pad if wide else 8, "y": 330 if wide else 340, "cellW": 80 if wide else 70, "cellH": 26, "rows": rows, "header": True, "mono": True},
        ]
        return {"title": "GATE 2025 walkthrough: two processors, each with its own order", "height": 470 if wide else 470,
                "intro": "P1 (20), P2 (16), P3 (25), P4 (10) all arrive at 0, non-preemptive. M1's order and M2's order are printed above; each free processor takes the waiting process highest in its own order.",
                "elements": els, "steps": pyq25_steps(m, names, rows)}

    return responsive(build, wide=WIDE)


def pyq25_steps(m, names, rows):
    lanes = m["lanes"]
    start = m["start"]
    rows = [list(x) for x in rows]
    for n in names:
        rows[names.index(n) + 1][2] = str(start[n])
        rows[names.index(n) + 1][3] = str(m["waiting"][n])
    plan = [
        (0, "t = 0: both free, all four waiting. M1's top is P1, M2's top is P2 — different processes, no conflict."),
        (0, "t = 0: M1 takes P1 (0–20)."),
        (0, "t = 0: M2 takes P2 (0–16). Waiting: P3, P4."),
        (16, "t = 16: M2 frees. Waiting P3, P4; in M2's order P3 > P4, so M2 runs P3 (16–41)."),
        (20, "t = 20: M1 frees; only P4 waits, so M1 runs P4 (20–30)."),
        (30, "t = 30: M1 is idle from now on; P3 still runs on M2 until 41."),
        (41, "t = 41: P3 finishes. All start times are in the table: waiting time = start − arrival, and all arrivals are 0."),
    ]
    out = []
    for t, cap in plan:
        waiting = [n for n in names if start[n] > t]
        patches = [{"id": "wq", "set": {"items": waiting}},
                   {"id": "tb", "set": {"rows": [list(x) for x in rows], "highlight": [[names.index(n) + 1, 3] for n in names if start[n] <= t]}}]
        for c in lanes:
            patches.append({"id": c.lower(), "set": {"bars": [{"from": s, "to": e, "label": n} for s, e, n in lanes[c] if s <= t], "cursor": t}})
        out.append({"caption": cap, "patches": patches})
    w = m["waiting"]
    out.append({"caption": f"Waiting times {', '.join(f'{n} {w[n]}' for n in names)}; average = {sum(w.values())}/{len(names)} = 9.00 — the GATE 2025 answer. Each processor applied its own order exactly as written.",
                "patches": [{"id": "tb", "set": {"highlight": [[i, 3] for i in range(1, len(names) + 1)]}}]})
    return out


# ── 16/17. GATE 2017 walkthrough (split: 0–33 and 33–67) ────────────────────
def pyq_2017_part(t0, t1, part):
    r = run(make(PYQ17), "prio", preemptive=True)
    g = r.gantt()
    pr = prio_of(PYQ17)
    arr = {n: a for n, a, _, _ in PYQ17}
    names = [n for n, *_ in PYQ17]
    assert [(int(s), int(e), l) for s, e, l in g] == [(0, 2, "P1"), (2, 5, "P4"), (5, 33, "P2"), (33, 40, "P4"), (40, 49, "P1"), (49, 51, "P3"), (51, 67, "P5")]
    assert r.avg_waiting == 29
    rows = [["", "AT", "BT", "pri", "CT", "WT"]] + [[n, str(a), str(b), str(p), "", ""] for n, a, b, p in PYQ17]

    def label(n):
        return f"{n}·{pr[n]}"

    if part == 1:
        times = [0, 2, 5, 9, 12, 20, 33]
        caps = {
            0: "t = 0: only P1 (priority 2) has arrived; it runs.",
            2: "t = 2: P4 (priority 1) arrives, strictly better than P1 (2): P1 is preempted with 9 left; P4 runs 2–5.",
            5: "t = 5: P2 (priority 0, the best possible) arrives and preempts P4 (7 left). Once P2 is running nothing can ever preempt it: priority 0 cannot be beaten strictly.",
            9: "t = 9: P5 (priority 4) arrives. 4 is not strictly better than 0, so P2 continues; P5 joins the ready queue.",
            12: "t = 12: P3 (priority 3) arrives; also no preemption. The queue is now P1 (2), P3 (3), P5 (4) behind the running P2.",
            20: "t = 20: nothing has changed since 5 — P2 simply runs. Between events the running process always continues.",
            33: "t = 33: P2 finishes (28 units, 5–33). The ready queue is P4 (1, 7 left), P1 (2, 9 left), P3 (3), P5 (4): the best is P4.",
        }
        title = "GATE 2017 walkthrough, part 1: arrivals and the untouchable P2 (0–33)"
        intro = "P1 (0, 11, 2), P4 (2, 10, 1), P2 (5, 28, 0), P5 (9, 16, 4), P3 (12, 2, 3) — arrival, burst, priority; smaller is higher. Preemptive priority. This part covers t = 0 to 33."
    else:
        times = [33, 40, 44, 49, 51, 58, 67]
        caps = {
            33: "t = 33: P2 is done. Ready: P4 (1, 7 left), P1 (2, 9 left), P3 (3), P5 (4). P4 is best and runs 33–40, finishing.",
            40: "t = 40: P4 finished (CT 40, WT 40 − 2 − 10 = 28). Next best: P1 (2), runs 40–49, finishing (CT 49, WT 49 − 0 − 11 = 38).",
            44: "t = 44: mid-run of P1; the cursor just advances. Nothing can preempt: no more arrivals exist.",
            49: "t = 49: P1 finished. Ready: P3 (3), P5 (4). P3 runs 49–51 and finishes (CT 51, WT 51 − 12 − 2 = 37).",
            51: "t = 51: only P5 (4) is left: it runs 51–67 and finishes (CT 67, WT 67 − 9 − 16 = 42).",
            58: "t = 58: P5 still running; the tail after the last arrival is plain priority order.",
            67: "t = 67: all done.",
        }
        title = "GATE 2017 walkthrough, part 2: the tail in priority order (33–67)"
        intro = "Same question as part 1, now from t = 33: after the last arrival the schedule is just 'best ready first', like non-preemptive priority. The table fills in each process's CT and WT."

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        els = [
            {"id": "rq", "type": "queue", "x": pad, "y": 34, "cell": 54 if wide else 50, "items": [], "cap": 5, "label": "ready queue, best priority first", "mono": True},
            {"id": "g", "type": "gantt", "x": pad, "y": 124 if wide else 134, "w": W - 2 * pad, "h": 40, "t0": t0, "t1": t1, "bars": [], "cursor": t0, "label": "Gantt chart (name·priority)"},
            {"id": "tb", "type": "table", "x": pad if wide else 8, "y": 224 if wide else 234, "cellW": 76 if wide else 50, "cellH": 26, "rows": rows, "header": True, "mono": True},
        ]
        return {"title": title, "height": 434 if wide else 464, "intro": intro, "elements": els,
                "steps": pyq17_steps(r, g, rows, pr, arr, names, label, times, caps, t0, t1)}

    return responsive(build, wide=WIDE)


def pyq17_steps(r, g, rows, pr, arr, names, label, times, caps, t0, t1):
    rows = [list(x) for x in rows]
    out = []
    for t in times:
        running = [l for s, e, l in g if s <= t < e]
        q = [n for n in names if arr[n] <= t and r.completion.get(n, 10 ** 9) > t]
        q = [m for m in q if m != (running[0] if running else None)]
        q = sorted(q, key=lambda m: (pr[m], arr[m]))
        hl = []
        for n in names:
            if r.completion.get(n) == t:
                i = names.index(n) + 1
                rows[i][4], rows[i][5] = fmt(t), fmt(r.waiting[n])
                hl += [[i, 4], [i, 5]]
        out.append({"caption": caps[t], "patches": [
            {"id": "rq", "set": {"items": [label(m) for m in q]}},
            {"id": "g", "set": {"bars": bars(clip_from(g, t0, t)), "cursor": num(t)}},
            {"id": "tb", "set": {"rows": [list(x) for x in rows], "highlight": hl}},
        ]})
    if t1 == 67:
        out.append({"caption": f"Waiting times: P1 {fmt(r.waiting['P1'])}, P2 0, P3 {fmt(r.waiting['P3'])}, P4 {fmt(r.waiting['P4'])}, P5 {fmt(r.waiting['P5'])}; average = ({' + '.join(fmt(r.waiting[n]) for n in names)}) / 5 = 29 — the GATE 2017 answer.",
                    "patches": [{"id": "tb", "set": {"highlight": [[i, 5] for i in range(1, 6)]}}]})
    else:
        out.append({"caption": "Part 1 ends at t = 33 with P2 finished. Continue in part 2 for the tail 33–67.",
                    "patches": [{"id": "g", "set": {"bars": bars(clip_from(g, t0, t1)), "cursor": t1}}]})
    return out


# ── 18/19. IT 2005 walkthrough (split: 0–25 and 25–45) ─────────────────────
def pyq_2005_part(t0, t1, part):
    a = run(make(PYQ05), "prio", preemptive=True, high_is_big=True)
    b = run(make(PYQ05), "prio", high_is_big=True)
    assert [(int(s), int(e), l) for s, e, l in a.gantt()] == [(0, 3, "P3"), (3, 5, "P2"), (5, 25, "P1"), (25, 33, "P2"), (33, 45, "P3")]
    assert [(int(s), int(e), l) for s, e, l in b.gantt()] == [(0, 15, "P3"), (15, 35, "P1"), (35, 45, "P2")]
    assert a.turnaround["P2"] == 30 and b.turnaround["P2"] == 42
    ga, gb = a.gantt(), b.gantt()

    if part == 1:
        times = [0, 3, 5, 10, 15, 20, 25]
        caps = {
            0: "t = 0: P3 (priority 8) is alone and runs. Remember: a LARGER number is the higher priority here.",
            3: "t = 3: P2 (9) arrives, better than P3 (8). Preemptive: P2 takes the CPU; non-preemptive: P3 continues to 15.",
            5: "t = 5: P1 (10, the best) arrives. Preemptive: P1 preempts P2 (2 left) and runs to 25. Non-preemptive: still P3.",
            10: "t = 10: preemptive: P1 mid-run, untouchable (10 is the maximum). Non-preemptive: P3 still running.",
            15: "t = 15: non-preemptive: P3's burst ends. Ready: P2 (9), P1 (10) — P1 is better, so P1 runs 15–35. Preemptive: P1 already running.",
            20: "t = 20: preemptive: P1 finishes at 25. Non-preemptive: P1 runs 15–35.",
            25: "t = 25: preemptive: P1 done. Ready: P3 (8), P2 (9) — P2 runs 25–33. Non-preemptive: P1 continues.",
        }
        title = "IT 2005 walkthrough, part 1: preemptive vs non-preemptive (0–25)"
        intro = "P3 (0, 15, 8), P2 (3, 10, 9), P1 (5, 20, 10); a LARGER priority number is higher. Top row: preemptive. Bottom row: non-preemptive. Watch P2's turnaround time in both."
    else:
        times = [25, 28, 33, 35, 38, 42, 45]
        caps = {
            25: "t = 25: preemptive: P2 (9) beats P3 (8), runs 25–33. Non-preemptive: P1 still running (to 35).",
            28: "t = 28: preemptive: P2 mid-run. P2's completion will be 33, turnaround 33 − 3 = 30.",
            33: "t = 33: preemptive: P2 finished at 33. Only P3 (8) is left: it runs 33–45. Non-preemptive: P1 still running.",
            35: "t = 35: non-preemptive: P1 finishes at 35. Only P2 (9) is left: P2 runs 35–45, turnaround 45 − 3 = 42.",
            38: "t = 38: non-preemptive: P2 mid-run; preemptive: P3 mid-run.",
            42: "t = 42: both modes are in their last stretch; the chart compares P2's turnaround in each.",
            45: "t = 45: both end. Same total work, very different P2: preempted early and finished at 33 (TAT 30) vs stuck behind P3 and P1 (TAT 42).",
        }
        title = "IT 2005 walkthrough, part 2: the tails and P2's turnaround (25–45)"
        intro = "Same question, t = 25 to 45. Top: preemptive (P2 25–33, P3 33–45). Bottom: non-preemptive (P1 25–35, P2 35–45). The chart compares P2's turnaround time."

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        els = [
            {"id": "gp", "type": "gantt", "x": pad, "y": 40, "w": W - 2 * pad, "h": 36, "t0": t0, "t1": t1, "bars": [], "cursor": t0, "label": "preemptive"},
            {"id": "gn", "type": "gantt", "x": pad, "y": 130, "w": W - 2 * pad, "h": 36, "t0": t0, "t1": t1, "bars": [], "cursor": t0, "label": "non-preemptive"},
            {"id": "ch", "type": "chart", "x": pad + (90 if wide else 0), "y": 220 if wide else 230, "w": W - 2 * pad - (180 if wide else 0), "h": 150, "bars": [{"label": "preemptive", "value": 0}, {"label": "non-preempt.", "value": 0}], "max": 45, "unit": "", "label": "P2 turnaround time"},
        ]
        steps = []
        for t in times:
            steps.append({"caption": caps[t], "patches": [
                {"id": "gp", "set": {"bars": bars(clip_from(ga, t0, t)), "cursor": num(t)}},
                {"id": "gn", "set": {"bars": bars(clip_from(gb, t0, t)), "cursor": num(t)}},
            ]})
        steps.append({"caption": f"P2's turnaround: preemptive {fmt(a.turnaround['P2'])} (finishes 33, arrived 3), non-preemptive {fmt(b.turnaround['P2'])} (finishes 45). The IT 2005 answer: 30 with preemption, 42 without.",
                      "patches": [{"id": "ch", "set": {"bars": [{"label": "preemptive", "value": num(a.turnaround["P2"]), "tone": "success"}, {"label": "non-preempt.", "value": num(b.turnaround["P2"]), "tone": "warning"}]}}]})
        return {"title": title, "height": 410 if wide else 440, "intro": intro, "elements": els, "steps": steps}

    return responsive(build, wide=WIDE)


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
    "os-prio-code": prio_code,
    "os-inversion": inversion,
    "os-starve-pyq-2023": starve_2023,
    "os-prio-pyq-2013": pyq_2013,
    "os-prio-pyq-2006": pyq_2006,
    "os-prio-pyq-2025": pyq_2025,
    "os-prio-pyq-2017": lambda: pyq_2017_part(0, 33, 1),
    "os-prio-pyq-2017b": lambda: pyq_2017_part(33, 67, 2),
    "os-prio-pyq-2005": lambda: pyq_2005_part(0, 25, 1),
    "os-prio-pyq-2005b": lambda: pyq_2005_part(25, 45, 2),
}

if __name__ == "__main__":
    for name, fn in SCENES.items():
        print(save_viz(name, fn()))
