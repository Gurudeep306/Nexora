"""Scenes for OS Chapter 2, Lesson 6 (real-time scheduling), generated from rtlib
(and schedlib for the SCHED_FIFO / SCHED_RR scene).

    python3 content/gate-notes/_checks/os/_viz_ch2_l06.py --write   # regenerate
    python3 content/gate-notes/_checks/os/_viz_ch2_l06.py           # check they are current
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
ONE = [("T", 5, 2)]
# Admission: tasks ask to join one by one.
ADMIT = [("T1", 4, 1), ("T2", 6, 2), ("T3", 12, 3), ("T4", 24, 3), ("T5", 8, 1)]
# Latency budget (microseconds): interrupt latency, ISR, conflict phase, dispatch phase, then the task runs.
LATENCY = [("int", 4, "warning"), ("ISR", 3, "info"), ("conflict", 6, "warning"), ("disp", 2, "warning")]
LATENCY_PREEMPTIBLE_CONFLICT = 1
TASK_RUN = 5
# SCHED_FIFO vs SCHED_RR: two threads of equal real-time priority.
FIFO_RR = [("X", 0, 6), ("Y", 0, 4)]
RR_Q = 2


def r3(x):
    return round(float(x), 3)


def s3(x):
    """Three decimals as text (0.780, not 0.78)."""
    return f"{float(x):.3f}"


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
                    later = (("its deadline " + fmt(jobs[nj].deadline) + (" ties with the running job's, and on a tie the running job keeps the CPU" if jobs[nj].deadline == job.deadline else f" is later than {fmt(job.deadline)}")) if policy == "edf"
                             else f"its period {fmt(period[m])} is longer")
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
            d = conflict if lab == "conflict" else d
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
                    {"caption": f"Dispatch phase ({LATENCY[3][1]} µs): the context switch to the real-time task. At {ev} µs the task finally starts to respond.",
                     "patches": [{"id": "g", "set": {"bars": full[:4], "cursor": full[3]["to"]}}]},
                    {"caption": f"Event latency = {' + '.join(str(d) for _, d, _ in LATENCY)} = {ev} µs. The task then does its {TASK_RUN} µs of work.",
                     "patches": [{"id": "g", "set": {"bars": full, "cursor": T}}, {"id": "sum", "set": {"text": f"event latency {ev} µs"}}]},
                    {"caption": f"With a preemptible kernel the long system call can be interrupted, so the conflict phase shrinks to {LATENCY_PREEMPTIBLE_CONFLICT} µs and the event latency to {ev2} µs. Hard real-time systems need a preemptible kernel for exactly this reason.",
                     "patches": [{"id": "g2", "set": {"bars": fast}}, {"id": "sum", "set": {"text": f"event latency {ev} µs → {ev2} µs"}}]},
                ]}

    return responsive(build)


# ── 2. One periodic task ─────────────────────────────────────────────────────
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
            {"id": "lT", "type": "text", "x": pad, "y": 83, "text": "T", "anchor": "start", "weight": "bold", "mono": True, "size": 14},
            {"id": "g", "type": "gantt", "x": x0, "y": 70, "w": w, "h": 28, "t0": 0, "t1": T, "bars": [], "ticks": [num(k * t0.period) for k in range(4)], "size": 12},
        ]
        for k in range(3):
            els.append({"id": f"r{k}", "type": "text", "x": X(k * t0.period), "y": 58, "text": "↓ release", "anchor": "start" if k == 0 else "middle", "tone": "info", "size": 12, "hidden": True})
            els.append({"id": f"w{k}", "type": "box", "x": X(k * t0.period), "y": 128, "w": X((k + 1) * t0.period) - X(k * t0.period), "h": 26,
                        "label": f"job {k + 1}: {fmt(k * t0.period)}–{fmt((k + 1) * t0.period)}", "tone": "muted", "fill": "none", "dashed": True, "size": 12, "hidden": True})
        els.append({"id": "u", "type": "text", "x": W / 2, "y": 196, "text": "", "anchor": "middle", "mono": True, "size": 14 if wide else 12})
        return {"title": "A periodic task: period, execution time, deadline", "height": 230,
                "intro": f"Task T is released every p = {fmt(t0.period)} ms and needs t = {fmt(t0.wcet)} ms of CPU each time. Each job must finish before the next release: the deadline d equals the period.",
                "elements": els, "steps": [
                    *[{"caption": f"Job {k + 1} is released at {fmt(j.release)} ms. It must finish by {fmt(j.deadline)} ms. It runs {fmt(j.release)}–{fmt(j.finish)} and finishes {fmt(j.deadline - j.finish)} ms early.",
                       "patches": [{"id": f"r{k}", "set": {"hidden": False}}, {"id": f"w{k}", "set": {"hidden": False}},
                                   {"id": "g", "set": {"bars": [{"from": num(x.release), "to": num(x.finish), "label": str(x.k + 1)} for x in r.jobs[:k + 1]], "cursor": num(j.finish)}}]}
                      for k, j in enumerate(r.jobs)],
                    {"caption": f"Every window of {fmt(t0.period)} ms holds {fmt(t0.wcet)} ms of work, so T uses {fmt(t0.wcet)}/{fmt(t0.period)} = {fmt(100 * t0.u)} % of the CPU. That fraction is its utilisation, U = t/p.",
                     "patches": [{"id": "u", "set": {"text": f"U = t / p = {fmt(t0.wcet)}/{fmt(t0.period)} = {r3(t0.u)}"}}]},
                ]}

    return responsive(build)


# ── 3–6. The four timelines ──────────────────────────────────────────────────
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


def pyq2015():
    fin = simulate(tasks(PYQ15), "rms").job("T3.1").finish
    spec, r = lanes_scene(
        PYQ15, "rms", "GATE 2015: when does T3's first job finish?",
        "T1 (period 3, 1 ms), T2 (period 7, 2 ms), T3 (period 20, 4 ms), all released at 0. The priority is the inverse of the period: this is rate-monotonic scheduling, with preemption.",
        until=13,
        final=f"T3 received its 4 ms in the pieces 4–6 and 10–12, so its first job completes at the end of {fmt(fin)} ms. The CPU was busy every millisecond until then: 4 jobs of T1, 2 of T2 and T3's 4 ms add up to 12.")
    assert fin == 12 and r.job("T3.1").finish == 12
    return spec


# ── 7. The Liu–Layland bound ─────────────────────────────────────────────────
def bound_chart():
    vals = [(f"n={n}", r3(ll_bound(n))) for n in range(1, 7)]
    ua = r3(utilisation(tasks(SET_A)))

    def build(W):
        wide = W > 400
        pad = 20 if wide else 6
        return {"title": "The Liu–Layland bound falls towards ln 2", "height": 300,
                "intro": "RMS is guaranteed to meet every deadline when the total utilisation is at most n(2^(1/n) − 1), where n is the number of tasks. We plot the bound for n = 1 to 6.",
                "elements": [
                    {"id": "ch", "type": "chart", "x": pad, "y": 20, "w": W - 2 * pad, "h": 260, "bars": [{"label": l, "value": 0} for l, _ in vals] + [{"label": "ln 2", "value": 0}, {"label": "Set A", "value": 0}], "max": 1, "label": "utilisation bound"},
                ],
                "steps": [
                    {"caption": "n = 1: a single task is schedulable as long as it fits, U ≤ 1.",
                     "patches": [{"id": "ch", "set": {"bars": bars_upto(vals, 1, ua)}}]},
                    {"caption": f"n = 2: 2(√2 − 1) = {s3(vals[1][1])}. Two tasks can lose about 17 % of the CPU in the worst case of periods.",
                     "patches": [{"id": "ch", "set": {"bars": bars_upto(vals, 2, ua)}}]},
                    {"caption": f"n = 3 to 6: {', '.join(s3(v) for _, v in vals[2:])}. Each extra task lowers the bound a little less.",
                     "patches": [{"id": "ch", "set": {"bars": bars_upto(vals, 6, ua)}}]},
                    {"caption": f"As n grows the bound approaches ln 2 = {s3(LN2)}. So any set with U ≤ 0.693 is RMS-schedulable, however many tasks it has.",
                     "patches": [{"id": "ch", "set": {"bars": bars_upto(vals, 6, ua, ln2=True)}}]},
                    {"caption": f"Set A has U = {s3(ua)}, above its bound {s3(vals[2][1])} (n = 3), so the test says nothing. The simulation showed it is schedulable anyway: the bound is sufficient, not necessary.",
                     "patches": [{"id": "ch", "set": {"bars": bars_upto(vals, 6, ua, ln2=True, seta=True)}}]},
                ]}

    return responsive(build)


def bars_upto(vals, k, ua, ln2=False, seta=False):
    out = [{"label": l, "value": v if i < k else 0, "tone": "info"} for i, (l, v) in enumerate(vals)]
    out.append({"label": "ln 2", "value": r3(LN2) if ln2 else 0, "tone": "muted"})
    out.append({"label": "Set A", "value": ua if seta else 0, "tone": "warning"})
    return out


# ── 8. Admission control ─────────────────────────────────────────────────────
def admission():
    rows = [["task", "p", "t", "ΣU", "bound", "test"]]
    steps = []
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


# ── 9. SCHED_FIFO vs SCHED_RR ────────────────────────────────────────────────
def fifo_rr():
    a = run(make(FIFO_RR), "fcfs")
    b = run(make(FIFO_RR), "rr", quantum=RR_Q)
    T = num(max(a.makespan, b.makespan))

    def bars_(g):
        return [{"from": num(s), "to": num(e), "label": l} for s, e, l in g]

    def build(W):
        wide = W > 400
        pad = 20 if wide else 10
        return {"title": "SCHED_FIFO and SCHED_RR at the same priority", "height": 250,
                "intro": f"Two real-time threads with the same priority are ready at time 0: X needs {FIFO_RR[0][2]} ms, Y needs {FIFO_RR[1][2]} ms. Nothing of higher priority is running.",
                "elements": [
                    {"id": "ga", "type": "gantt", "x": pad, "y": 50, "w": W - 2 * pad, "h": 34, "t0": 0, "t1": T, "bars": [], "label": "SCHED_FIFO"},
                    {"id": "gb", "type": "gantt", "x": pad, "y": 150, "w": W - 2 * pad, "h": 34, "t0": 0, "t1": T, "bars": [], "label": f"SCHED_RR, time slice {RR_Q} ms"},
                ],
                "steps": [
                    {"caption": f"SCHED_FIFO: X runs until it blocks, yields or ends; equal-priority Y just waits. X ends at {fmt(a.completion['X'])}, Y at {fmt(a.completion['Y'])}.",
                     "patches": [{"id": "ga", "set": {"bars": bars_(a.gantt())}}]},
                    {"caption": f"SCHED_RR: the same, except a thread that uses up its {RR_Q} ms slice goes to the back of its priority's queue. X and Y alternate; Y ends at {fmt(b.completion['Y'])}, X at {fmt(b.completion['X'])}.",
                     "patches": [{"id": "gb", "set": {"bars": bars_(b.gantt())}}]},
                    {"caption": "In both policies a thread of higher priority preempts at once, and a lower-priority thread never runs while one of these is ready. The time slice only matters among threads of equal priority.",
                     "patches": []},
                ]}

    return responsive(build)


SCENES = {
    "os-rt-latency": latency,
    "os-rt-periodic": periodic,
    "os-rt-rms": rms_set_a,
    "os-rt-pyq2015": pyq2015,
    "os-rt-bound": bound_chart,
    "os-rt-rms-miss": rms_miss,
    "os-rt-edf": edf_set_b,
    "os-rt-admission": admission,
    "os-rt-fifo-rr": fifo_rr,
}

if __name__ == "__main__":
    for name, fn in SCENES.items():
        print(save_viz(name, fn()))
