"""Scenes for OS Chapter 2, Lesson 6 (real-time scheduling), generated from rtlib
(and schedlib for the SCHED_FIFO / SCHED_RR scene).

    python3 content/gate-notes/_checks/os/_viz_ch2_l06.py --write   # regenerate
    python3 content/gate-notes/_checks/os/_viz_ch2_l06.py           # check they are current

Every scene has 8–25 steps (asserted below) and is built for both the wide (640)
and the narrow (≤ 340) canvas via _vizkit.responsive.
"""
import sys
import pathlib
from fractions import Fraction as F

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from rtlib import tasks, simulate, utilisation, hyperperiod, ll_bound, LN2, rta, fmt  # noqa: E402
from schedlib import make, run, save_viz  # noqa: E402
from _vizkit import responsive, num  # noqa: E402

# The lesson's task sets (our own numbers).
SET_A = [("T1", 4, 1), ("T2", 6, 2), ("T3", 12, 3)]      # U = 0.833 > 0.780, RMS still meets every deadline
SET_B = [("T1", 5, 2), ("T2", 7, 4)]                      # U = 0.971: RMS misses at 7, EDF does not
PYQ15 = [("T1", 3, 1), ("T2", 7, 2), ("T3", 20, 4)]       # cse-2015-1-cs-46
RMS_EX = [("T1", 4, 1), ("T2", 5, 2), ("T3", 20, 5)]      # lesson worked example: T3.1 finishes at 15
HARMONIC = [("T1", 5, 2), ("T2", 10, 3), ("T3", 20, 5)]   # U = 0.95, harmonic, RMS-schedulable
OVERLOAD = [("A", 2, 1), ("B", 3, 2)]                     # U = 7/6 > 1
ONE = [("T", 5, 2)]
HYPER = [("A", 4, 1), ("B", 6, 1), ("C", 10, 1)]          # hyperperiod example: H = 60, 31 jobs
# Admission: tasks ask to join one by one.
ADMIT = [("T1", 4, 1), ("T2", 6, 2), ("T3", 12, 3), ("T4", 24, 3), ("T5", 8, 1)]
# Latency budget (microseconds): interrupt latency, ISR, conflict phase, dispatch phase, then the task runs.
LATENCY = [("int", 4, "warning"), ("ISR", 3, "info"), ("con", 6, "warning"), ("sw", 2, "warning")]
LATENCY_PREEMPTIBLE_CONFLICT = 1
TASK_RUN = 5
# Latency budget example: deadline 40 µs, old kernel conflict 30, preemptible 5.
BUDGET = [("int", 8), ("ISR", 6), ("con", 30), ("sw", 4)]
BUDGET_FAST_CONFLICT = 5
BUDGET_DEADLINE = 40
# SCHED_FIFO vs SCHED_RR: two threads of equal real-time priority.
FIFO_RR = [("X", 0, 6), ("Y", 0, 4)]
RR_Q = 2
# Priority inversion: L (lock, 3 ms) from 0; H at 1 needs the lock then 2 ms; M at 2 needs 5 ms.
INV = {"L": {"total": 3, "lock_from": 1, "lock_to": 3}, "H": {"arrive": 1, "lock_need": True, "total": 2}, "M": {"arrive": 2, "total": 5}}
# Stride scheduling: tickets and stride = 600 / tickets.
TICKETS = {"A": 60, "B": 30, "C": 10}
STRIDE_DRAWS = 10


def r3(x):
    return round(float(x), 3)


def s3(x):
    """Three decimals as text (0.780, not 0.78)."""
    return f"{float(x):.3f}"


def stride_seq(draws):
    """Deterministic stride scheduling: stride = 600/tickets; smallest pass runs;
    ties go to the task listed first. Returns (strides, [(draw, winner, passes)])."""
    strides = {k: 600 // v for k, v in TICKETS.items()}
    order = list(TICKETS)
    pas = {k: 0 for k in order}
    seq = []
    for d in range(1, draws + 1):
        w = min(order, key=lambda k: (pas[k], order.index(k)))
        seq.append((d, w, dict(pas)))
        pas[w] += strides[w]
    return strides, seq


# ── Generic per-task lanes scene ──────────────────────────────────────────────
def lanes_scene(table, policy, title, intro, until=None, final=None, on_miss="abort"):
    ts = tasks(table)
    r = simulate(ts, policy, until=until, on_miss=on_miss)
    T = num(r.until)
    names = [t.name for t in ts]
    rel = r.releases()
    miss_ids = {j.name: f"x-{j.name.replace('.', '-')}" for _, j in r.misses}

    def build(W):
        wide = W > 400
        pad = 20 if wide else 10
        x0 = pad + (44 if wide else 30)
        w = W - x0 - pad
        X = lambda t: x0 + float(t) / float(T) * w  # noqa: E731
        y0 = 140
        pitch = 76
        els = [
            {"id": "rq", "type": "queue", "x": x0, "y": 40, "cell": 46 if wide else 42, "items": [], "cap": 4,
             "label": "ready jobs, highest priority first", "mono": True},
            {"id": "now", "type": "text", "x": W - pad, "y": 62, "text": "", "anchor": "end", "mono": True, "size": 14 if wide else 12},
        ]
        for i, n in enumerate(names):
            y = y0 + i * pitch
            els.append({"id": f"l{n}", "type": "text", "x": pad, "y": y + 13, "text": n, "anchor": "start", "weight": "bold", "mono": True, "size": 14 if wide else 12})
            els.append({"id": f"g{n}", "type": "gantt", "x": x0, "y": y, "w": w, "h": 26, "t0": 0, "t1": T, "bars": [],
                        "ticks": [num(t) for t, m in rel if m == n], "size": 12 if wide else 11})
            for t, m in rel:
                if m == n:
                    els.append({"id": f"r-{n}-{num(t)}", "type": "text", "x": X(t), "y": y - 9, "text": "↓", "anchor": "middle",
                                "tone": "info", "size": 14 if wide else 12, "hidden": True})
        for t, j in r.misses:
            i = names.index(j.task.name)
            els.append({"id": miss_ids[j.name], "type": "text", "x": X(t), "y": y0 + i * pitch + 13, "text": "✗", "anchor": "middle",
                        "tone": "danger", "weight": "bold", "size": 20 if wide else 16, "hidden": True})
        return {"title": title, "height": y0 + len(names) * pitch + 10, "intro": intro, "elements": els,
                "steps": lanes_steps(r, ts, policy, names, miss_ids, final)}

    return responsive(build), r


def lanes_steps(r, ts, policy, names, miss_ids, final):
    out = []
    log = r.log
    times = [t for t, _, _ in log] + [r.until]
    segs = r.gantt()
    shown_rel = set()
    prev_job = None
    jobs = {j.name: j for j in r.jobs}
    period = {t.name: t.period for t in ts}
    for i, (t, jn, ready) in enumerate(log):
        t_next = times[i + 1]
        patches = []
        # Bars: everything up to the next decision, the newest piece in accent.
        for n in names:
            bs = []
            for s, e, lab in segs:
                if lab == n and s < t_next:
                    k = job_at(r, n, s)
                    bar = {"from": num(s), "to": num(e), "label": str(k.k + 1)}
                    if k.missed:
                        bar["tone"], bar["fill"] = "danger", "danger"
                    elif s == t and jn and jn.startswith(n + "."):
                        bar["tone"], bar["fill"] = "accent", "accent"
                    bs.append(bar)
            patches.append({"id": f"g{n}", "set": {"bars": bs, "cursor": num(t_next)}})
        new_rel = [(rt, m) for rt, m in r.releases() if rt <= t and (rt, m) not in shown_rel]
        for rt, m in new_rel:
            shown_rel.add((rt, m))
            patches.append({"id": f"r-{m}-{num(rt)}", "set": {"hidden": False}})
        released_now = [f"{m}.{int(rt / period[m]) + 1}" for rt, m in new_rel if rt == t]
        patches.append({"id": "rq", "set": {"items": ([jn] if jn else []) + list(ready), "highlight": [0] if jn else []}})
        patches.append({"id": "now", "set": {"text": f"t = {fmt(t)}"}})
        missed_here = [j for m, j in r.misses if t <= m < t_next or (i == len(log) - 1 and m == t_next)]
        for j in missed_here:
            patches.append({"id": miss_ids[j.name], "set": {"hidden": False}})
        cap = f"t = {fmt(t)}: "
        if released_now:
            cap += ("release " if len(released_now) == 1 else "releases ") + ", ".join(released_now) + ". "
        for j in [j for m, j in r.misses if m == t]:
            cap += f"{j.name} still needs {fmt(j.task.wcet - done_by(r, j, t))} but its deadline {fmt(j.deadline)} has come: MISSED (it is dropped). "
        if jn is None:
            cap += f"Nothing is ready, so the CPU idles until {fmt(t_next)}."
        else:
            job = jobs[jn]
            if not ready:
                why = "it is the only job ready"
            else:
                why = (f"its period {fmt(job.task.period)} is the shortest among ready jobs" if policy == "rms"
                       else f"its absolute deadline {fmt(job.deadline)} is the earliest" if policy == "edf"
                       else "it has the highest priority")
            pre = ""
            if prev_job and prev_job != jn and jobs[prev_job].finish != t and prev_job in ready:
                pre = f" It preempts {prev_job}."
            if policy == "edf" and ready and len(ready) <= 2:
                why += " (" + ", ".join(f"{x} has {fmt(jobs[x].deadline)}" for x in ready) + ")"
            end = jobs[jn].finish
            fin = f" and finishes at {fmt(end)}" if end is not None and end <= t_next else f" until {fmt(t_next)}"
            cap += f"{jn} runs because {why}.{pre} It runs{fin}."
            for rt, m in r.releases():
                if t < rt < t_next:
                    nj = f"{m}.{int(rt / period[m]) + 1}"
                    later = ((("its deadline " + fmt(jobs[nj].deadline) + (" ties with the running job's, and on a tie the running job keeps the CPU" if jobs[nj].deadline == job.deadline else f" is later than {fmt(job.deadline)}")) if policy == "edf"
                             else f"its period {fmt(period[m])} is longer"))
                    cap += f" {nj} is released at {fmt(rt)} but does not preempt: {later}."
            for j in missed_here:
                if j.deadline != t:
                    cap += f" At {fmt(j.deadline)}, {j.name} misses its deadline."
        prev_job = jn
        assert len(cap) <= 400, (len(cap), cap)
        out.append({"caption": cap, "patches": patches})
    if final:
        out.append({"caption": final, "patches": [{"id": "rq", "set": {"items": [], "highlight": []}}] +
                    [{"id": f"g{n}", "set": {"cursor": num(r.until)}} for n in names]})
    return out


def job_at(r, name, s):
    """The job of task `name` that runs in the segment starting at s."""
    cands = [j for j in r.jobs if j.task.name == name and j.release <= s and (j.finish is None or j.finish > s)]
    cands = [j for j in cands if not (j.missed and j.deadline <= s)]
    return min(cands, key=lambda j: j.k)


def done_by(r, j, t):
    tot = F(0)
    for s, e, lab in r.segments:
        if lab == j.task.name and s >= j.release and e <= t and job_at(r, lab, s) is j:
            tot += e - s
    return tot


# ── 1. Latency ───────────────────────────────────────────────────────────────
def latency():
    def segs(conflict):
        out, t = [], 0
        for lab, d, tone in LATENCY:
            d = conflict if lab == "con" else d
            out.append({"from": t, "to": t + d, "label": lab, "tone": tone, "fill": tone})
            t += d
        out.append({"from": t, "to": t + TASK_RUN, "label": "task", "tone": "success", "fill": "success"})
        return out, t

    full, ev = segs(LATENCY[2][1])
    fast, ev2 = segs(LATENCY_PREEMPTIBLE_CONFLICT)
    T = ev + TASK_RUN

    def build(W):
        wide = W > 400
        pad = 20 if wide else 10
        return {"title": "Event latency, piece by piece", "height": 300,
                "intro": "A sensor raises an interrupt at time 0 µs. Before the real-time task that handles it can run, the system goes through four delays. The top timeline is a kernel that cannot be preempted during a long system call; the bottom one is a preemptible kernel.",
                "elements": [
                    {"id": "g", "type": "gantt", "x": pad, "y": 50, "w": W - 2 * pad, "h": 36, "t0": 0, "t1": T, "bars": [], "cursor": 0, "label": "non-preemptible kernel (µs)", "size": 12},
                    {"id": "g2", "type": "gantt", "x": pad, "y": 160, "w": W - 2 * pad, "h": 36, "t0": 0, "t1": T, "bars": [], "label": "preemptible kernel (µs)", "size": 12},
                    {"id": "sum", "type": "text", "x": W / 2, "y": 262, "text": "", "anchor": "middle", "mono": True, "size": 14 if wide else 11},
                ],
                "steps": [
                    {"caption": f"Interrupt latency ({LATENCY[0][1]} µs): the CPU finishes the current instruction, notices the interrupt, saves the state of whatever was running and jumps to the handler.",
                     "patches": [{"id": "g", "set": {"bars": full[:1], "cursor": full[0]["to"]}}]},
                    {"caption": f"The interrupt service routine ({LATENCY[1][1]} µs) reads the device and marks the waiting real-time task ready. The task still is not running.",
                     "patches": [{"id": "g", "set": {"bars": full[:2], "cursor": full[1]["to"]}}]},
                    {"caption": f"Dispatch latency, conflict phase ({LATENCY[2][1]} µs): a low-priority process is inside a kernel call that cannot be preempted, and it holds a resource the task needs. The scheduler must wait for both to be released.",
                     "patches": [{"id": "g", "set": {"bars": full[:3], "cursor": full[2]["to"]}}]},
                    {"caption": f"Dispatch phase ({LATENCY[3][1]} µs): the context switch to the real-time task. At {ev} µs the task can finally be switched in.",
                     "patches": [{"id": "g", "set": {"bars": full[:4], "cursor": full[3]["to"]}}]},
                    {"caption": f"Event latency = {' + '.join(str(d) for _, d, _ in LATENCY)} = {ev} µs. The task then does its {TASK_RUN} µs of work, finishing at {T} µs.",
                     "patches": [{"id": "g", "set": {"bars": full, "cursor": T}}, {"id": "sum", "set": {"text": f"event latency {ev} µs"}}]},
                    {"caption": f"In a preemptible kernel the long system call can be interrupted, so the conflict phase shrinks to {LATENCY_PREEMPTIBLE_CONFLICT} µs.",
                     "patches": [{"id": "g2", "set": {"bars": fast[:3], "cursor": fast[2]["to"]}}]},
                    {"caption": f"The rest is the same, so the event latency drops to {ev2} µs. Hard real-time systems need a preemptible kernel for exactly this reason.",
                     "patches": [{"id": "g2", "set": {"bars": fast, "cursor": T}}, {"id": "sum", "set": {"text": f"event latency {ev} µs → {ev2} µs"}}]},
                    {"caption": f"Summary: event latency = interrupt latency + ISR + conflict phase + dispatch phase. Every one of the four must be bounded in a hard real-time kernel; here {ev} µs became {ev2} µs only by making the kernel preemptible.",
                     "patches": []},
                ]}

    return responsive(build)


# ── 2. Latency budget (worked example) ───────────────────────────────────────
def latency_budget():
    def segs(conflict):
        out, t = [], 0
        for lab, d in BUDGET:
            d = conflict if lab == "con" else d
            out.append({"from": t, "to": t + d, "label": lab})
            t += d
        return out, t

    old, tot_old = segs(BUDGET[2][1])
    new, tot_new = segs(BUDGET_FAST_CONFLICT)
    assert tot_old == 48 and tot_new == 23 and BUDGET_DEADLINE == 40
    T = tot_old

    def build(W):
        wide = W > 400
        pad = 20 if wide else 10
        return {"title": "Latency budget: does the deadline hold?", "height": 420 if wide else 440,
                "intro": "A motor controller must start reacting within 40 µs of a sensor interrupt. Interrupt latency 8 µs, ISR 6 µs, context switch 4 µs. The old kernel can be stuck in non-preemptible code for 30 µs; a preemptible kernel for only 5 µs. We add up the worst case for each.",
                "elements": [
                    {"id": "go", "type": "gantt", "x": pad, "y": 46, "w": W - 2 * pad, "h": 32, "t0": 0, "t1": T, "bars": [], "cursor": 0, "label": "old kernel (µs)", "size": 12},
                    {"id": "gn", "type": "gantt", "x": pad, "y": 136, "w": W - 2 * pad, "h": 32, "t0": 0, "t1": T, "bars": [], "cursor": 0, "label": "preemptible kernel (µs)", "size": 12},
                    {"id": "ch", "type": "chart", "x": pad + (110 if wide else 0), "y": 226, "w": W - 2 * pad - (220 if wide else 0), "h": 170 if wide else 190,
                     "bars": [{"label": "old", "value": 0}, {"label": "new", "value": 0}, {"label": "deadline", "value": 0}], "max": 50, "label": "worst-case event latency (µs)"},
                ],
                "steps": [
                    {"caption": f"Old kernel: interrupt latency {BUDGET[0][1]} µs — the CPU finishes the current instruction and saves state.",
                     "patches": [{"id": "go", "set": {"bars": old[:1], "cursor": old[0]["to"]}}]},
                    {"caption": f"ISR {BUDGET[1][1]} µs: the handler reads the sensor and wakes the task. Running total {BUDGET[0][1] + BUDGET[1][1]} µs.",
                     "patches": [{"id": "go", "set": {"bars": old[:2], "cursor": old[1]["to"]}}]},
                    {"caption": f"Conflict phase: the task is ready but a low-priority process sits in a 30 µs non-preemptible kernel call holding a needed resource. Running total {BUDGET[0][1] + BUDGET[1][1] + BUDGET[2][1]} µs.",
                     "patches": [{"id": "go", "set": {"bars": old[:3], "cursor": old[2]["to"]}}]},
                    {"caption": f"Context switch {BUDGET[3][1]} µs. Worst-case event latency {tot_old} µs — past the {BUDGET_DEADLINE} µs deadline by {tot_old - BUDGET_DEADLINE} µs. The old kernel can miss it.",
                     "patches": [{"id": "go", "set": {"bars": old, "cursor": T}},
                                 {"id": "ch", "set": {"bars": [{"label": "old", "value": tot_old, "tone": "danger"}, {"label": "new", "value": 0}, {"label": "deadline", "value": BUDGET_DEADLINE, "tone": "warning"}]}}]},
                    {"caption": "Preemptible kernel: the same interrupt latency and ISR, 14 µs.",
                     "patches": [{"id": "gn", "set": {"bars": new[:2], "cursor": new[1]["to"]}}]},
                    {"caption": f"The kernel call can now be interrupted, so the conflict phase is at most {BUDGET_FAST_CONFLICT} µs.",
                     "patches": [{"id": "gn", "set": {"bars": new[:3], "cursor": new[2]["to"]}}]},
                    {"caption": f"Plus the {BUDGET[3][1]} µs switch: event latency {tot_new} µs, inside the {BUDGET_DEADLINE} µs deadline with {BUDGET_DEADLINE - tot_new} µs to spare.",
                     "patches": [{"id": "gn", "set": {"bars": new, "cursor": tot_new}},
                                 {"id": "ch", "set": {"bars": [{"label": "old", "value": tot_old, "tone": "danger"}, {"label": "new", "value": tot_new, "tone": "success"}, {"label": "deadline", "value": BUDGET_DEADLINE, "tone": "warning"}]}}]},
                    {"caption": f"Summary: {BUDGET[0][1]}+{BUDGET[1][1]}+{BUDGET[2][1]}+{BUDGET[3][1]} = {tot_old} > {BUDGET_DEADLINE} (miss); {BUDGET[0][1]}+{BUDGET[1][1]}+{BUDGET_FAST_CONFLICT}+{BUDGET[3][1]} = {tot_new} ≤ {BUDGET_DEADLINE} (safe). For hard real time we always plan with worst-case values, never averages.",
                     "patches": []},
                ]}

    return responsive(build)


# ── 3. One periodic task ─────────────────────────────────────────────────────
def periodic():
    ts = tasks(ONE)
    t0 = ts[0]
    until = 3 * t0.period
    r = simulate(ts, "rms", until=until)
    T = num(until)

    def build(W):
        wide = W > 400
        pad = 20 if wide else 10
        x0 = pad + (30 if wide else 24)
        w = W - x0 - pad
        X = lambda t: x0 + float(t) / float(T) * w  # noqa: E731
        els = [
            {"id": "lT", "type": "text", "x": pad, "y": 83, "text": "T", "anchor": "start", "weight": "bold", "mono": True, "size": 14 if wide else 12},
            {"id": "g", "type": "gantt", "x": x0, "y": 70, "w": w, "h": 28, "t0": 0, "t1": T, "bars": [], "ticks": [num(k * t0.period) for k in range(4)], "size": 12 if wide else 11},
        ]
        for k in range(3):
            els.append({"id": f"r{k}", "type": "text", "x": X(k * t0.period), "y": 58, "text": "↓ release", "anchor": "start" if k == 0 else "middle", "tone": "info", "size": 12 if wide else 11, "hidden": True})
            els.append({"id": f"w{k}", "type": "box", "x": X(k * t0.period), "y": 122, "w": X((k + 1) * t0.period) - X(k * t0.period), "h": 26,
                        "label": f"job {k + 1}", "tone": "muted", "fill": "none", "dashed": True, "size": 12 if wide else 11, "hidden": True})
        els.append({"id": "u", "type": "text", "x": W / 2, "y": 190, "text": "", "anchor": "middle", "mono": True, "size": 14 if wide else 12})
        els.append({"id": "u2", "type": "text", "x": W / 2, "y": 216, "text": "", "anchor": "middle", "size": 13 if wide else 11})
        steps = [{"caption": f"Task T is released every p = {fmt(t0.period)} ms; the arrows mark the releases at 0, {fmt(t0.period)} and {fmt(2 * t0.period)}. Each job must finish before the next release: the deadline d equals the period.",
                  "patches": [{"id": "r0", "set": {"hidden": False}}]}]
        for k, j in enumerate(r.jobs):
            if k > 0:
                steps.append({"caption": f"At {fmt(j.release)} ms the next job is released. Its deadline is {fmt(j.deadline)}: the moment the following job appears.",
                              "patches": [{"id": f"r{k}", "set": {"hidden": False}}]})
            patches = [
                {"id": f"w{k}", "set": {"hidden": False}},
                {"id": "g", "set": {"bars": [{"from": num(x.release), "to": num(x.finish), "label": str(x.k + 1)} for x in r.jobs[:k + 1]], "cursor": num(j.finish)}}]
            steps.append({"caption": f"Job {k + 1} runs {fmt(j.release)}–{fmt(j.finish)}: it needs {fmt(j.task.wcet)} ms of CPU and finishes {fmt(j.deadline - j.finish)} ms before its deadline {fmt(j.deadline)}.",
                          "patches": patches})
        steps.append({"caption": f"Every window of {fmt(t0.period)} ms holds {fmt(t0.wcet)} ms of work, so T uses {fmt(t0.wcet)}/{fmt(t0.period)} = {r3(t0.u)} of the CPU. That fraction is its utilisation, U = t/p.",
                      "patches": [{"id": "u", "set": {"text": f"U = t / p = {fmt(t0.wcet)}/{fmt(t0.period)} = {r3(t0.u)}"}}]})
        steps.append({"caption": f"The pattern repeats exactly every {fmt(t0.period)} ms — for one task the hyperperiod is just its period, so three windows tell the whole story.",
                      "patches": [{"id": "u2", "set": {"text": f"repeats every H = {fmt(t0.period)} ms"}}]})
        return {"title": "A periodic task: period, execution time, deadline", "height": 240,
                "intro": f"Task T is released every p = {fmt(t0.period)} ms and needs t = {fmt(t0.wcet)} ms of CPU each time. Each job must finish before the next release: the deadline d equals the period.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 4. Hyperperiod ───────────────────────────────────────────────────────────
def hyper():
    ts = tasks(HYPER)
    H = hyperperiod(ts)
    jobs = {t.name: int(H / t.period) for t in ts}
    total = sum(jobs.values())
    assert H == 60 and jobs == {"A": 15, "B": 10, "C": 6} and total == 31

    def build(W):
        wide = W > 400
        pad = 20 if wide else 10
        return {"title": "The hyperperiod: where the schedule repeats", "height": 330,
                "intro": "Periods 4, 6 and 10. The hyperperiod H is their least common multiple: at time H every task releases a job together again, exactly as at time 0, so the schedule repeats.",
                "elements": [
                    {"id": "f1", "type": "text", "x": pad, "y": 36, "text": "4 = 2²,   6 = 2·3,   10 = 2·5", "mono": True, "size": 14 if wide else 12},
                    {"id": "f2", "type": "text", "x": pad, "y": 62, "text": "", "mono": True, "size": 14 if wide else 12},
                    {"id": "ch", "type": "chart", "x": pad, "y": 84, "w": W - 2 * pad, "h": 180, "bars": [{"label": l, "value": 0} for l in ("A p4", "B p6", "C p10", "total")], "max": total, "label": "jobs released in [0, H)"},
                    {"id": "sum", "type": "text", "x": W / 2, "y": 306, "text": "", "anchor": "middle", "size": 13 if wide else 11},
                ],
                "steps": [
                    {"caption": "To find H, factor each period: 4 = 2², 6 = 2·3, 10 = 2·5.",
                     "patches": []},
                    {"caption": f"H = 2²·3·5 = {fmt(H)}. At t = {fmt(H)} all three tasks release together, exactly as at t = 0.",
                     "patches": [{"id": "f2", "set": {"text": f"H = 2²·3·5 = {fmt(H)}"}}]},
                    {"caption": f"Task A (period 4) releases H/4 = {jobs['A']} jobs in [0, {fmt(H)}).",
                     "patches": [{"id": "ch", "set": {"bars": [{"label": "A p4", "value": jobs["A"], "tone": "info"}, {"label": "B p6", "value": 0}, {"label": "C p10", "value": 0}, {"label": "total", "value": 0}]}}]},
                    {"caption": f"Task B (period 6) releases H/6 = {jobs['B']} jobs.",
                     "patches": [{"id": "ch", "set": {"bars": [{"label": "A p4", "value": jobs["A"], "tone": "info"}, {"label": "B p6", "value": jobs["B"], "tone": "info"}, {"label": "C p10", "value": 0}, {"label": "total", "value": 0}]}}]},
                    {"caption": f"Task C (period 10) releases H/10 = {jobs['C']} jobs.",
                     "patches": [{"id": "ch", "set": {"bars": [{"label": "A p4", "value": jobs["A"], "tone": "info"}, {"label": "B p6", "value": jobs["B"], "tone": "info"}, {"label": "C p10", "value": jobs["C"], "tone": "info"}, {"label": "total", "value": 0}]}}]},
                    {"caption": f"In total {jobs['A']} + {jobs['B']} + {jobs['C']} = {total} jobs must be scheduled inside {fmt(H)} ms.",
                     "patches": [{"id": "ch", "set": {"bars": [{"label": "A p4", "value": jobs["A"], "tone": "info"}, {"label": "B p6", "value": jobs["B"], "tone": "info"}, {"label": "C p10", "value": jobs["C"], "tone": "info"}, {"label": "total", "value": total, "tone": "accent"}]}}]},
                    {"caption": f"Because the pattern at {fmt(H)} is identical to t = 0, simulating [0, {fmt(H)}) shows everything that will ever happen — a set with no missed deadline there never misses one.",
                     "patches": [{"id": "sum", "set": {"text": f"simulate [0, {fmt(H)}) only"}}]},
                    {"caption": "Hyperperiods grow fast when periods share few factors. That is why designers prefer harmonic sets such as 5, 10, 20, 40, where each period divides the next.",
                     "patches": []},
                ]}

    return responsive(build)


# ── 5–9. The timeline lanes ──────────────────────────────────────────────────
def rms_set_a():
    ts = tasks(SET_A)
    U = utilisation(ts)
    R, _ = rta(ts)
    spec, r = lanes_scene(
        SET_A, "rms", "Rate-monotonic scheduling over one hyperperiod",
        f"Set A: T1 (p 4, t 1), T2 (p 6, t 2), T3 (p 12, t 3). RMS gives the shortest period the highest priority: T1 > T2 > T3. Arrows mark releases; each job's deadline is its task's next release. We run to the hyperperiod, lcm(4, 6, 12) = {fmt(hyperperiod(ts))}.",
        final=f"No deadline is missed up to {fmt(r_until(SET_A))}, the hyperperiod, so none ever will be. Yet U = {s3(U)} is above the Liu–Layland bound for 3 tasks, {s3(ll_bound(3))}. The bound is only sufficient. T3's first job (the worst case) ends at {fmt(R[2])}, before its deadline 12.")
    assert r.ok
    return spec


def rms_ex():
    fin = simulate(tasks(RMS_EX), "rms").job("T3.1").finish
    spec, r = lanes_scene(
        RMS_EX, "rms", "Worked example: when does the slowest task finish?",
        "T1 (p 4, t 1), T2 (p 5, t 2), T3 (p 20, t 5), all released at 0, preemptive RMS. Priorities by period: T1 > T2 > T3. We stop as soon as T3's first job completes.",
        until=15,
        final=f"T3's first job collects its 5 ms in the gaps 3–4, 7–8, 9–10 and 13–15 and completes at {fmt(fin)}. Count the work: T1's 4 jobs (4 ms) + T2's 3 jobs (6 ms) + T3's 5 ms = 15 ms, no idle time.")
    assert fin == 15 and r.ok
    return spec


def pyq2015():
    fin = simulate(tasks(PYQ15), "rms").job("T3.1").finish
    spec, r = lanes_scene(
        PYQ15, "rms", "GATE 2015: when does T3's first job finish?",
        "T1 (period 3, 1 ms), T2 (period 7, 2 ms), T3 (period 20, 4 ms), all released at 0. The priority is the inverse of the period: this is rate-monotonic scheduling, with preemption.",
        until=13,
        final=f"T3 received its 4 ms in the pieces 4–6 and 10–12, so its first job completes at the end of {fmt(fin)} ms. The CPU was busy every millisecond until then: 4 jobs of T1, 2 of T2 and T3's 4 ms add up to 12.")
    assert fin == 12 and r.job("T3.1").finish == 12
    return spec


def harmonic():
    ts = tasks(HARMONIC)
    U = utilisation(ts)
    spec, r = lanes_scene(
        HARMONIC, "rms", "Harmonic periods: RMS at 95 % utilisation",
        f"T1 (p 5, t 2), T2 (p 10, t 3), T3 (p 20, t 5): each period divides the next, so the set is harmonic. U = {s3(U)}, above the 3-task bound {s3(ll_bound(3))}, so the quick test is silent. Simulate to the hyperperiod lcm(5, 10, 20) = 20.",
        final=f"Every job finishes on time even at U = {s3(U)}: T1 at 2, 7, 12, 17; T2 at 5, 15; T3 at 19. With harmonic periods RMS can use the CPU up to 100 %.")
    assert r.ok and utilisation(ts) == F(19, 20)
    return spec


def r_until(table):
    return hyperperiod(tasks(table))


def rms_miss():
    spec, r = lanes_scene(
        SET_B, "rms", "RMS misses a deadline that EDF would meet",
        "Set B: T1 (p 5, t 2) and T2 (p 7, t 4), U = 2/5 + 4/7 = 0.971. RMS makes T1 the higher priority because its period is shorter.",
        until=14,
        final="T2's first job needed 4 ms by time 7, but T1 took 4 of the first 7 ms, leaving only 3. RMS gave priority by rate, not by urgency: at time 5, T2's deadline (7) was nearer than T1's new deadline (10), yet T1 won. EDF fixes exactly this.")
    assert r.misses and r.misses[0][0] == 7
    return spec


def edf_set_b():
    spec, r = lanes_scene(
        SET_B, "edf", "EDF on the same set: no deadline missed",
        "The same Set B under earliest deadline first. At every decision the job whose absolute deadline is nearest runs. On a tie the running job continues. We simulate the whole hyperperiod, lcm(5, 7) = 35.",
        final=f"All {len(r_jobs(SET_B, 'edf'))} jobs of the hyperperiod meet their deadlines, and the CPU idles only from 34 to 35: U = 34/35. EDF can use the CPU up to 100 % because it always serves the most urgent job.")
    assert r.ok
    return spec


def r_jobs(table, policy):
    return simulate(tasks(table), policy).jobs


# ── 10. The Liu–Layland bound ────────────────────────────────────────────────
def bound_chart():
    vals = [(f"n={n}", r3(ll_bound(n))) for n in range(1, 7)]
    ua = r3(utilisation(tasks(SET_A)))

    def bars_upto(k, ln2=False, seta=False):
        out = [{"label": l, "value": v if i < k else 0, "tone": "info"} for i, (l, v) in enumerate(vals)]
        out.append({"label": "ln 2", "value": r3(LN2) if ln2 else 0, "tone": "muted"})
        out.append({"label": "Set A", "value": ua if seta else 0, "tone": "warning"})
        return out

    def build(W):
        wide = W > 400
        pad = 20 if wide else 6
        steps = [{"caption": "n = 1: a single task is schedulable as long as it fits, U ≤ 1.",
                  "patches": [{"id": "ch", "set": {"bars": bars_upto(1)}}]}]
        caps = {2: f"n = 2: 2(√2 − 1) = {s3(vals[1][1])}. Two tasks can lose about 17 % of the CPU in the worst case of periods.",
                3: f"n = 3: 3(2^(1/3) − 1) = {s3(vals[2][1])}.",
                4: f"n = 4: {s3(vals[3][1])}.",
                5: f"n = 5: {s3(vals[4][1])}.",
                6: f"n = 6: {s3(vals[5][1])}. Each extra task lowers the bound a little less."}
        for k in range(2, 7):
            steps.append({"caption": caps[k], "patches": [{"id": "ch", "set": {"bars": bars_upto(k)}}]})
        steps.append({"caption": f"As n grows the bound approaches ln 2 = {s3(LN2)}. So any set with U ≤ 0.693 is RMS-schedulable, however many tasks it has.",
                      "patches": [{"id": "ch", "set": {"bars": bars_upto(6, ln2=True)}}]})
        steps.append({"caption": f"Set A has U = {s3(ua)}, above its bound {s3(vals[2][1])} (n = 3), so the test says nothing. The simulation showed it is schedulable anyway: the bound is sufficient, not necessary.",
                      "patches": [{"id": "ch", "set": {"bars": bars_upto(6, ln2=True, seta=True)}}]})
        return {"title": "The Liu–Layland bound falls towards ln 2", "height": 300,
                "intro": "RMS is guaranteed to meet every deadline when the total utilisation is at most n(2^(1/n) − 1), where n is the number of tasks. We plot the bound for n = 1 to 6.",
                "elements": [
                    {"id": "ch", "type": "chart", "x": pad, "y": 20, "w": W - 2 * pad, "h": 260, "bars": [{"label": l, "value": 0} for l, _ in vals] + [{"label": "ln 2", "value": 0}, {"label": "Set A", "value": 0}], "max": 1, "label": "utilisation bound"},
                ],
                "steps": steps}

    return responsive(build)


# ── 11. Response-time analysis ───────────────────────────────────────────────
def rta_scene():
    ts = tasks(SET_A)
    R, its = rta(ts)
    assert R == [1, 3, 10] and its[2] == [6, 7, 9, 10]
    header = ["task", "R", "⌈R/4⌉", "⌈R/6⌉", "new R", "dl", "ok?"]

    def build(W):
        wide = W > 400
        pad = 20 if wide else 6
        cw = 88 if wide else 46
        rows0 = [header] + [[""] * 7 for _ in range(6)]
        steps = [
            {"caption": "The recurrence: R_i = t_i + Σ_{j<i} ⌈R_i/p_j⌉·t_j, iterated from R = t_i + Σ t_j until it stops changing. In a window of length R, each higher-priority task releases ⌈R/p⌉ jobs.",
             "patches": [{"id": "tb", "set": {"rows": [header] + [[""] * 7 for _ in range(6)], "highlight": []}}]},
            {"caption": "Response-time analysis computes the worst-case response time of each task without drawing a timeline. T1 has no higher-priority task: R = its own time 1 ≤ deadline 4.",
             "patches": [{"id": "tb", "set": {"rows": [header, ["T1", "1", "—", "—", "1", "4", "yes"], ["", "", "", "", "", "", ""], ["", "", "", "", "", "", ""], ["", "", "", "", "", "", ""], ["", "", "", "", "", "", ""], ["", "", "", "", "", "", ""]], "highlight": [[1, 6]]}}]},
            {"caption": "T2: start R = 2 + 1 = 3. In a window of 3, T1 releases ⌈3/4⌉ = 1 job: R = 2 + 1 = 3, unchanged. So R2 = 3 ≤ 6.",
             "patches": [{"id": "tb", "set": {"rows": [header, ["T1", "1", "—", "—", "1", "4", "yes"], ["T2", "3", "1", "—", "3", "6", "yes"], ["", "", "", "", "", "", ""], ["", "", "", "", "", "", ""], ["", "", "", "", "", "", ""], ["", "", "", "", "", "", ""]], "highlight": [[2, 6]]}}]},
        ]
        from math import ceil
        for k in range(len(its[2]) - 1):
            r = its[2][k]
            nr = its[2][k + 1]
            cap = (f"T3 iteration {k + 1}: with R = {fmt(r)}, T1 releases ⌈{fmt(r)}/4⌉ = {ceil(r / 4)} jobs and T2 ⌈{fmt(r)}/6⌉ = {ceil(r / 6)}, "
                   f"so R = 3 + {ceil(r / 4)}·1 + {ceil(r / 6)}·2 = {fmt(nr)}.")
            rows = [header, ["T1", "1", "—", "—", "1", "4", "yes"], ["T2", "3", "1", "—", "3", "6", "yes"],
                    ["T3", fmt(its[2][0]), str(ceil(its[2][0] / 4)), str(2 * ceil(its[2][0] / 6)), fmt(its[2][1]), "12", "…"]]
            for j in range(1, k + 1):
                rr, nn = its[2][j], its[2][j + 1] if j + 1 < len(its[2]) else its[2][j]
                rows.append(["T3", fmt(rr), str(ceil(rr / 4)), str(2 * ceil(rr / 6)), fmt(nn), "12", "…"])
            rows += [[""] * 7 for _ in range(6 - 3 - k)]
            steps.append({"caption": cap, "patches": [{"id": "tb", "set": {"rows": rows, "highlight": [[3 + k, 4]]}}]})
        steps.append({"caption": f"R has stopped changing at {fmt(its[2][-1])}: ⌈10/4⌉ = 3, ⌈10/6⌉ = 2 give 10 again. R3 = 10 ≤ deadline 12, so T3 is safe — the same finish time the timeline showed.",
                      "patches": [{"id": "tb", "set": {"rows": [header, ["T1", "1", "—", "—", "1", "4", "yes"], ["T2", "3", "1", "—", "3", "6", "yes"],
                                                                            ["T3", "6", "2", "2", "7", "12", "…"], ["T3", "7", "2", "4", "9", "12", "…"],
                                                                            ["T3", "9", "3", "4", "10", "12", "…"], ["T3", "10", "3", "4", "10 =", "12", "yes"]], "highlight": [[6, 6]]}}]})
        steps.append({"caption": "Summary: R = 1, 3, 10 for T1, T2, T3, each within its period — the exact test passes, so Set A is RMS-schedulable, no timeline needed.",
                      "patches": []})
        return {"title": "Response-time analysis on Set A", "height": 300,
                "intro": "For fixed priorities, the worst case for a task is a release together with all higher-priority tasks (the critical instant). Iterate R = t_i + Σ ⌈R/p_j⌉·t_j until it stops changing; safe if R ≤ deadline.",
                "elements": [{"id": "tb", "type": "table", "x": pad, "y": 20, "cellW": cw, "cellH": 34, "rows": rows0, "header": True, "mono": True}],
                "steps": steps}

    return responsive(build)


# ── 12. Overload: U > 1 ──────────────────────────────────────────────────────
def overload():
    ts = tasks(OVERLOAD)
    U = utilisation(ts)
    H = hyperperiod(ts)
    demand = int(H * U)
    assert U == F(7, 6) and H == 6 and demand == 7
    ro = simulate(ts, "rms", until=H)
    eo = simulate(ts, "edf", until=H)
    assert [(str(t), j.name) for t, j in ro.misses] == [("3", "B.1")]
    assert [(str(t), j.name) for t, j in eo.misses] == [("6", "B.2")]

    def bars_(r):
        out = []
        for s, e, l in r.gantt():
            b = {"from": num(s), "to": num(e), "label": l}
            out.append(b)
        return out

    def build(W):
        wide = W > 400
        pad = 20 if wide else 10
        x0 = pad
        w = W - 2 * pad
        segs_r = ro.gantt()
        segs_e = eo.gantt()
        steps = [
            {"caption": f"Set A (p 2, t 1) and B (p 3, t 2): U = 1/2 + 2/3 = 7/6 > 1. In one hyperperiod H = lcm(2, 3) = {fmt(H)} the CPU can supply {fmt(H)} ms.",
             "patches": [{"id": "ch", "set": {"bars": [{"label": "CPU in H", "value": 6, "tone": "info"}, {"label": "demand", "value": 0}]}}]},
            {"caption": f"The demand is 3 jobs of A (3 ms) + 2 jobs of B (4 ms) = {demand} ms, all due by {fmt(H)}. {demand} > {fmt(H)}: no scheduler can fit it — someone must miss.",
             "patches": [{"id": "ch", "set": {"bars": [{"label": "CPU in H", "value": 6, "tone": "info"}, {"label": "demand", "value": demand, "tone": "danger"}]}}]},
        ]
        for i, (s, e, l) in enumerate(segs_r):
            bs = [{"from": num(a), "to": num(b), "label": c} for a, b, c in segs_r[:i + 1]]
            cap = f"RMS (A has priority, shorter period): {l} runs {fmt(s)}–{fmt(e)}."
            if i == 2:
                cap += " At t = 3, B's first job still needs 1 ms and its deadline 3 has come: B.1 misses."
            steps.append({"caption": cap, "patches": [{"id": "gr", "set": {"bars": bs, "cursor": num(e)}},
                                                       {"id": "xr", "set": {"hidden": i < 2}}]})
        for i, (s, e, l) in enumerate(segs_e):
            bs = [{"from": num(a), "to": num(b), "label": c} for a, b, c in segs_e[:i + 1]]
            cap = f"EDF (nearest deadline first): {l} runs {fmt(s)}–{fmt(e)}."
            if i == 1:
                cap += " B.1 (deadline 3) beats A.2 (deadline 4): B finishes on time at 3."
            if i == len(segs_e) - 1:
                cap += " B.2 (released 3, deadline 6) ties with A.3 (deadline 6); A.3 runs first and B.2 misses at 6."
            steps.append({"caption": cap, "patches": [{"id": "ge", "set": {"bars": bs, "cursor": num(e)}},
                                                       {"id": "xe", "set": {"hidden": i < len(segs_e) - 1}}]})
        steps.append({"caption": f"Both schedulers miss, as they must at U = 7/6. Under RMS the victim is always the lowest-priority task (here B.1 at 3); under EDF the miss can fall on any task and can cascade (here B.2 at 6).",
                      "patches": []})
        return {"title": "Overload (U > 1): someone must miss", "height": 460 if wide else 500,
                "intro": "Tasks A (period 2, 1 ms) and B (period 3, 2 ms) have U = 7/6 > 1. Compare the two schedulers on the hyperperiod H = 6.",
                "elements": [
                    {"id": "ch", "type": "chart", "x": x0, "y": 16, "w": w, "h": 110, "bars": [{"label": "CPU in H", "value": 0}, {"label": "demand", "value": 0}], "max": 8, "label": "ms in one hyperperiod"},
                    {"id": "gr", "type": "gantt", "x": x0, "y": 160, "w": w, "h": 30, "t0": 0, "t1": 6, "bars": [], "label": "RMS", "size": 12},
                    {"id": "xr", "type": "text", "x": x0 + w * 3 / 6, "y": 178, "text": "✗ 3", "anchor": "middle", "tone": "danger", "weight": "bold", "size": 14, "hidden": True},
                    {"id": "ge", "type": "gantt", "x": x0, "y": 250, "w": w, "h": 30, "t0": 0, "t1": 6, "bars": [], "label": "EDF", "size": 12},
                    {"id": "xe", "type": "text", "x": x0 + w * 6 / 6, "y": 268, "text": "✗ 6", "anchor": "middle", "tone": "danger", "weight": "bold", "size": 14, "hidden": True},
                ],
                "steps": steps}

    return responsive(build)


# ── 13. Admission control ─────────────────────────────────────────────────────
def admission():
    rows = [["task", "p", "t", "ΣU", "bound", "test"]]
    steps = [{"caption": "Five tasks want to join an RMS system that promises every deadline. The scheduler checks each newcomer: first U ≤ 1, then the Liu–Layland bound, then the exact response-time test.",
              "patches": [{"id": "tb", "set": {"rows": [rows[0]] + [[""] * 6 for _ in ADMIT], "highlight": []}},
                          {"id": "ch", "set": {"bars": [{"label": "ΣU", "value": 0}, {"label": "LL bound", "value": 0}, {"label": "EDF limit", "value": 0}]}}]}]
    admitted = []
    for name, p, t in ADMIT:
        cand = admitted + [(name, p, t)]
        ts = tasks(cand)
        U = utilisation(ts)
        n = len(cand)
        b = ll_bound(n)
        if U > 1:
            verdict, tone, why = "U>1 ✗", "danger", f"ΣU = {s3(U)} > 1: no scheduler can fit it, so it is refused and the admitted tasks keep their guarantees."
        elif U <= b:
            verdict, tone, why = "LL ✓", "success", f"ΣU = {s3(U)} ≤ {s3(b)}, the bound for n = {n}: admitted at once."
        else:
            R, _ = rta(sorted(ts, key=lambda x: (x.period, x.order)))
            sim_ok = simulate(ts, "rms").ok
            assert (None not in R) == sim_ok
            if sim_ok:
                verdict, tone, why = "RTA ✓", "success", f"ΣU = {s3(U)} > {s3(b)}, so the quick test fails. The exact test (response times {', '.join(fmt(x) for x in R)}, each within its period) passes: admitted."
            else:
                verdict, tone, why = "RTA ✗", "danger", f"ΣU = {s3(U)} fails the bound and the exact test: refused."
        if not verdict.endswith("✗"):
            admitted = cand
        rows.append([name, fmt(p), fmt(t), s3(U), f"{r3(b):.3f}", verdict])
        k = len(rows) - 1
        steps.append({"caption": f"{name} (p {fmt(p)}, t {fmt(t)}) asks to join. {why}",
                      "patches": [{"id": "tb", "set": {"rows": [list(x) for x in rows] + [[""] * 6] * (len(ADMIT) + 1 - len(rows)), "highlight": [[k, 5]]}},
                                  {"id": "ch", "set": {"bars": [{"label": "ΣU", "value": r3(U), "tone": tone}, {"label": "LL bound", "value": r3(b), "tone": "info"}, {"label": "EDF limit", "value": 1, "tone": "muted"}]}}]})
    final_u = r3(utilisation(tasks(admitted)))
    steps.append({"caption": f"Admitted: {', '.join(n for n, _, _ in admitted)} with ΣU = {final_u}. The rejected task can be offered a longer period or a smaller budget. Under EDF the test would be just ΣU ≤ 1, with the same answers here.",
                  "patches": [{"id": "ch", "set": {"bars": [{"label": "ΣU", "value": final_u, "tone": "success"}, {"label": "LL bound", "value": r3(ll_bound(len(admitted))), "tone": "info"}, {"label": "EDF limit", "value": 1, "tone": "muted"}]}}]})
    steps.append({"caption": f"Summary: the bound alone would have turned away T3 and T4; the exact response-time test admits them, and only T5 (ΣU = 1.083 > 1) is refused. Admission control is the scheduler's right to say no.",
                  "patches": []})

    def build(W):
        wide = W > 400
        pad = 20 if wide else 8
        empty = [rows[0]] + [[""] * 6 for _ in ADMIT]
        return {"title": "Admission control: accept a task only if every deadline is still safe", "height": 420 if wide else 430,
                "intro": "Tasks ask to join an RMS system one at a time. The scheduler first tries the quick Liu–Layland test, then the exact response-time test, and refuses a task that would break any guarantee.",
                "elements": [
                    {"id": "tb", "type": "table", "x": pad, "y": 20, "cellW": 96 if wide else 54, "cellH": 28, "rows": empty, "header": True, "mono": True},
                    {"id": "ch", "type": "chart", "x": pad + (90 if wide else 0), "y": 210, "w": W - 2 * pad - (180 if wide else 0), "h": 200 if wide else 210,
                     "bars": [{"label": "ΣU", "value": 0}, {"label": "LL bound", "value": 0}, {"label": "EDF limit", "value": 0}], "max": 1.2, "label": "utilisation if admitted"},
                ],
                "steps": steps}

    return responsive(build)


# ── 14. SCHED_FIFO vs SCHED_RR ───────────────────────────────────────────────
def fifo_rr():
    a = run(make(FIFO_RR), "fcfs")
    b = run(make(FIFO_RR), "rr", quantum=RR_Q)
    T = num(max(a.makespan, b.makespan))

    def build(W):
        wide = W > 400
        pad = 20 if wide else 10
        ga, gb = a.gantt(), b.gantt()
        steps = []
        for i, (s, e, l) in enumerate(ga):
            cap = (f"SCHED_FIFO: X runs 0–6 without yielding — equal-priority Y just waits." if i == 0
                   else f"Only now does Y run: 6–10. FIFO finishes X at {fmt(a.completion['X'])} and Y at {fmt(a.completion['Y'])}.")
            steps.append({"caption": cap, "patches": [{"id": "ga", "set": {"bars": [{"from": num(x), "to": num(y), "label": z} for x, y, z in ga[:i + 1]], "cursor": num(e)}}]})
        for i, (s, e, l) in enumerate(gb):
            cap = (f"SCHED_RR with a {RR_Q} ms slice: {l} runs {fmt(s)}–{fmt(e)}." +
                   (" After its slice it goes to the back of its priority's queue." if e - s == RR_Q and i < len(gb) - 1 else "") +
                   (f" Y finishes at {fmt(b.completion['Y'])}, X at {fmt(b.completion['X'])}." if i == len(gb) - 1 else ""))
            steps.append({"caption": cap, "patches": [{"id": "gb", "set": {"bars": [{"from": num(x), "to": num(y), "label": z} for x, y, z in gb[:i + 1]], "cursor": num(e)}}]})
        steps.append({"caption": f"Both finish all work at {T} ms; the slice only changes who waits. In both classes a higher-priority thread preempts at once, and a lower-priority thread never runs while one of these is ready.",
                      "patches": []})
        return {"title": "SCHED_FIFO and SCHED_RR at the same priority", "height": 250,
                "intro": f"Two real-time threads with the same priority are ready at time 0: X needs {FIFO_RR[0][2]} ms, Y needs {FIFO_RR[1][2]} ms. Nothing of higher priority is running.",
                "elements": [
                    {"id": "ga", "type": "gantt", "x": pad, "y": 50, "w": W - 2 * pad, "h": 34, "t0": 0, "t1": T, "bars": [], "label": "SCHED_FIFO"},
                    {"id": "gb", "type": "gantt", "x": pad, "y": 150, "w": W - 2 * pad, "h": 34, "t0": 0, "t1": T, "bars": [], "label": f"SCHED_RR, time slice {RR_Q} ms"},
                ],
                "steps": steps}

    return responsive(build)


# ── 15. Priority inversion ───────────────────────────────────────────────────
def inversion():
    # Without inheritance: L 0–2, M 2–7, L 7–8, H 8–10. With: L 0–3, H 3–5, M 5–10.
    no = [("L", 0, 2), ("M", 2, 7), ("L", 7, 8), ("H", 8, 10)]
    yes = [("L", 0, 3), ("H", 3, 5), ("M", 5, 10)]

    def build(W):
        wide = W > 400
        pad = 20 if wide else 10
        w = W - 2 * pad
        steps = []
        for i, (l, s, e) in enumerate(no):
            cap = [
                "L (low) starts at 0 and takes the lock at t = 1; it needs 3 ms inside it.",
                "H (high) arrives at 1 and immediately needs the lock — it blocks. L resumes.",
                "M (medium) arrives at 2, needs no lock, and has higher priority than L: it preempts L and runs 5 ms.",
                "Only at 7 does L finish and release the lock; H finally runs 8–10.",
            ][i]
            if i == 3:
                cap += " H is finished at 10, blocked for 7 ms — 5 of them by the unrelated M. That is priority inversion."
            tone = "danger" if l == "H" else None
            bs = [{"from": num(a), "to": num(b), "label": c} for c, a, b in no[:i + 1]]
            steps.append({"caption": cap, "patches": [{"id": "gn", "set": {"bars": bs, "cursor": num(e)}}]})
        for i, (l, s, e) in enumerate(yes):
            cap = [
                "With priority inheritance, from t = 1 L runs at H's priority, so M cannot preempt it: L finishes at 3.",
                "H gets the lock at 3 and runs its 2 ms, finishing at 5.",
                "M runs last, 5–10.",
            ][i]
            if i == 1:
                cap += " H was blocked only 2 ms — exactly the time L really needed the lock."
            bs = [{"from": num(a), "to": num(b), "label": c} for c, a, b in yes[:i + 1]]
            steps.append({"caption": cap, "patches": [{"id": "gy", "set": {"bars": bs, "cursor": num(e)}}]})
        steps.append({"caption": "Summary: without inheritance H finishes at 10 (blocked 7 ms); with inheritance at 5 (blocked 2 ms). This bug stopped the Mars Pathfinder lander in 1997 until priority inheritance was switched on.",
                      "patches": []})
        return {"title": "Priority inversion, with and without inheritance", "height": 400 if wide else 430,
                "intro": "L (low) holds a lock from t = 1 for 3 ms. H (high) arrives at 1 and needs the lock, then 2 ms of CPU. M (medium) arrives at 2 and needs 5 ms, no lock. Compare the two schedules.",
                "elements": [
                    {"id": "gn", "type": "gantt", "x": pad, "y": 46, "w": w, "h": 34, "t0": 0, "t1": 10, "bars": [], "label": "without inheritance", "size": 12},
                    {"id": "gy", "type": "gantt", "x": pad, "y": 150, "w": w, "h": 34, "t0": 0, "t1": 10, "bars": [], "label": "with priority inheritance", "size": 12},
                ],
                "steps": steps}

    return responsive(build)


# ── 16. Stride scheduling ────────────────────────────────────────────────────
def stride():
    strides, seq = stride_seq(STRIDE_DRAWS)
    from collections import Counter
    _, seq60 = stride_seq(60)
    counts = Counter(w for _, w, _ in seq60)
    assert counts == {"A": 36, "B": 18, "C": 6}
    header = ["draw", "runs", "A pass", "B pass", "C pass"]

    def build(W):
        wide = W > 400
        pad = 20 if wide else 8
        cw = 104 if wide else 60
        steps = [{"caption": f"Lottery scheduling would draw randomly; stride scheduling is its deterministic version. Tickets A = 60, B = 30, C = 10; stride = 600/tickets: A {strides['A']}, B {strides['B']}, C {strides['C']}. Each process has a pass counter, starting at 0.",
                  "patches": [{"id": "tb", "set": {"rows": [header] + [[""] * 5 for _ in range(STRIDE_DRAWS)], "highlight": []}}]}]
        for d, w, pas in seq:
            rows = [header] + [[str(dd), ww] + [str(pas[k]) for k in ("A", "B", "C")] for dd, ww, pas in seq[:d]]
            rows += [[""] * 5 for _ in range(STRIDE_DRAWS - d)]
            n = {k: sum(1 for dd, ww, _ in seq[:d] if ww == k) for k in ("A", "B", "C")}
            cap = (f"Draw {d}: smallest pass is {w}'s ({pas[w]}), so {w} runs and its pass becomes {pas[w] + strides[w]}. "
                   f"So far A {n['A']}, B {n['B']}, C {n['C']} of {d}.")
            steps.append({"caption": cap, "patches": [{"id": "tb", "set": {"rows": rows, "highlight": [[d, 1]]}}]})
        steps.append({"caption": f"Over 60 draws the counts are exactly A 36, B 18, C 6 — 60 %, 30 %, 10 %, the ticket shares, with no randomness. (Lottery gives the same shares only on average: B's win probability is 30/100 = 0.3, about 15 of 50 slices.)",
                      "patches": []})
        return {"title": "Stride scheduling: exact shares, no lottery", "height": 440 if wide else 460,
                "intro": "Three processes hold 60, 30 and 10 tickets. Each draw, the process with the smallest pass counter runs and adds its stride to its pass. Watch the counters.",
                "elements": [{"id": "tb", "type": "table", "x": pad, "y": 20, "cellW": cw, "cellH": 30, "rows": [header] + [[""] * 5 for _ in range(STRIDE_DRAWS)], "header": True, "mono": True}],
                "steps": steps}

    return responsive(build)


# ── 17. GATE 2007 matching ───────────────────────────────────────────────────
def pyq2007():
    left = [("P", "gang scheduling"), ("Q", "rate monotonic"), ("R", "fair share")]
    right = [("1", "guaranteed share"), ("2", "real-time tasks"), ("3", "threads of a job")]
    match = [("P", "3"), ("Q", "2"), ("R", "1")]

    def build(W):
        wide = W > 400
        pad = 20 if wide else 10
        lx, rx = pad + 10, W - pad - 110
        ys = [60, 140, 220] if wide else [56, 150, 244]
        els = []
        for (l, lab), y in zip(left, ys):
            els.append({"id": f"n{l}", "type": "node", "cx": lx + 55, "cy": y, "r": 30 if wide else 24, "label": l, "mono": True, "size": 14, "hidden": True})
            if wide:
                els.append({"id": f"t{l}", "type": "text", "x": lx + 95, "y": y + 5, "text": lab, "size": 13, "hidden": True})
            else:
                els.append({"id": f"t{l}", "type": "text", "x": lx + 55, "y": y + 42, "text": lab, "anchor": "middle", "size": 11, "hidden": True})
        for (r_, lab), y in zip(right, ys):
            els.append({"id": f"m{r_}", "type": "node", "cx": rx + 45, "cy": y, "r": 26 if wide else 22, "label": r_, "mono": True, "size": 14, "hidden": True})
            if wide:
                els.append({"id": f"u{r_}", "type": "text", "x": rx - 40, "y": y - 12, "text": lab, "anchor": "end", "size": 13, "hidden": True})
            else:
                els.append({"id": f"u{r_}", "type": "text", "x": rx + 45, "y": y + 40, "text": lab, "anchor": "middle", "size": 11, "hidden": True})
        for a, b in match:
            els.append({"id": f"a{a}{b}", "type": "arrow", "from": f"n{a}", "to": f"m{b}", "head": "end", "hidden": True})
        steps = [
            {"caption": "GATE 2007 asked to match three algorithms with what they schedule. P is gang scheduling.",
             "patches": [{"id": "nP", "set": {"hidden": False}}, {"id": "tP", "set": {"hidden": False}}]},
            {"caption": "Q is rate-monotonic scheduling: fixed priorities by period, for periodic tasks with deadlines.",
             "patches": [{"id": "nQ", "set": {"hidden": False}}, {"id": "tQ", "set": {"hidden": False}}]},
            {"caption": "R is fair-share scheduling: the CPU is shared among users or groups, not processes.",
             "patches": [{"id": "nR", "set": {"hidden": False}}, {"id": "tR", "set": {"hidden": False}}]},
            {"caption": "On the right: 1 promises each user a guaranteed share of the CPU.",
             "patches": [{"id": "m1", "set": {"hidden": False}}, {"id": "u1", "set": {"hidden": False}}]},
            {"caption": "2 is real-time scheduling: deadlines that must be met.",
             "patches": [{"id": "m2", "set": {"hidden": False}}, {"id": "u2", "set": {"hidden": False}}]},
            {"caption": "3 is thread scheduling: the threads of one parallel job run together.",
             "patches": [{"id": "m3", "set": {"hidden": False}}, {"id": "u3", "set": {"hidden": False}}]},
            {"caption": "Gang scheduling co-schedules the threads of one program, so P → 3.",
             "patches": [{"id": "aP3", "set": {"hidden": False}}]},
            {"caption": "Rate-monotonic is the classic real-time scheduler, so Q → 2.",
             "patches": [{"id": "aQ2", "set": {"hidden": False}}]},
            {"caption": "Fair-share guarantees each user a share, so R → 1. Matching: P-3, Q-2, R-1.",
             "patches": [{"id": "aR1", "set": {"hidden": False}}]},
            {"caption": "Summary: P-3, Q-2, R-1 — the 2007 answer. Read each algorithm's purpose, then match; no computation needed.",
             "patches": []},
        ]
        return {"title": "GATE 2007: match the scheduler to its purpose", "height": 280 if wide else 320,
                "intro": "Match P, Q, R on the left with 1, 2, 3 on the right by drawing the correct arrows.",
                "elements": els, "steps": steps}

    return responsive(build)


SCENES = {
    "os-rt-latency": latency,
    "os-rt-latency-budget": latency_budget,
    "os-rt-periodic": periodic,
    "os-rt-hyper": hyper,
    "os-rt-rms": rms_set_a,
    "os-rt-rms-ex": rms_ex,
    "os-rt-pyq2015": pyq2015,
    "os-rt-harmonic": harmonic,
    "os-rt-bound": bound_chart,
    "os-rt-rta": rta_scene,
    "os-rt-rms-miss": rms_miss,
    "os-rt-edf": edf_set_b,
    "os-rt-overload": overload,
    "os-rt-admission": admission,
    "os-rt-fifo-rr": fifo_rr,
    "os-rt-inversion": inversion,
    "os-rt-stride": stride,
    "os-rt-pyq2007": pyq2007,
}

if __name__ == "__main__":
    for name, fn in SCENES.items():
        spec = fn()
        n = len(spec["steps"])
        assert 8 <= n <= 25, f"{name}: {n} steps"
        for st in spec["steps"]:
            assert len(st["caption"]) <= 400, (name, len(st["caption"]))
        print(save_viz(name, spec), n, "steps")
