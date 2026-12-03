"""Scenes for OS Chapter 2, Lesson 2 (SJF, SRTF, LJF, LRTF, HRRN), generated from schedlib and _sjflib.

    python3 content/gate-notes/_checks/os/_viz_ch2_l02.py --write   # regenerate
    python3 content/gate-notes/_checks/os/_viz_ch2_l02.py           # check they are current

Every numeric PYQ of the lesson gets its own walkthrough scene (os-sjf-srtf-pyq-<paper>);
each scene has 8-25 steps and is built for the wide (640) and narrow (<= 340) canvases.
"""
import sys
import pathlib
from fractions import Fraction as F

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from schedlib import make, run, save_viz, fmt  # noqa: E402
from _vizkit import responsive, num, bars  # noqa: E402
from _sjflib import tick_run, best_nonpreemptive, exp_avg, hrrn_trace, srtf, switches, metrics, avg  # noqa: E402

# The lesson's running example (our own numbers).
JOBS = [("P1", 0, 6), ("P2", 1, 8), ("P3", 2, 3), ("P4", 4, 2), ("P5", 6, 5)]
NAMES = [n for n, _, _ in JOBS]
ARR = {n: F(a) for n, a, _ in JOBS}
BT = {n: F(b) for n, _, b in JOBS}

SWAP_JOBS = [("A", 0, 7), ("B", 0, 3), ("C", 0, 5), ("D", 0, 1)]
STARVE = [("L", 0, 10)] + [(f"S{i}", 2 * i - 1, 2) for i in range(1, 7)]
LRTF = [("P0", 0, 2), ("P1", 0, 5), ("P2", 0, 6)]
IDLE = [("J1", 0, 6), ("J2", F(1, 2), 4), ("J3", 1, 1)]
IOJOBS = [("A", 0, [2, 3, 2]), ("B", 0, [7]), ("C", 1, [1, 4, 1])]


def pad_of(wide):
    return 20 if wide else 12


def qitem(n, left=None):
    return f"{n}:{fmt(BT[n] if left is None else left)}"


# ── Generic SRTF/SJF walkthrough: status line + CPU box + ready queue + Gantt + table ──
def wrows(names, arr, bt, left, done, t):
    out = [["", "AT", "BT", "left", "CT", "WT"]]
    for m in names:
        out.append([m, fmt(arr[m]), fmt(bt[m]),
                    fmt(left[m]) if arr[m] <= t else "–",
                    fmt(done[m]) if m in done else "",
                    fmt(done[m] - arr[m] - bt[m]) if m in done else ""])
    return out


def walk_steps(r, names, arr, bt, final_cap, final_status):
    left = {n: bt[n] for n in names}
    done = {}
    shown = []
    out = []
    segs = [s for s in r.segments if s[1] > s[0]]
    prev = None
    for s, e, n in segs:
        ready = [m for m in names if arr[m] <= s and m not in done]
        if n == "idle":
            dcap = f"t = {fmt(s)}: the ready queue is empty, so the CPU idles until {fmt(e)}. Nobody's remaining time changes."
            status, tone = f"t={fmt(s)}: idle", "muted"
            qitems, qhi = [], []
        else:
            arrivals = [m for m in names if arr[m] == s and m != n]
            if prev is None and not shown:
                dcap = f"t = {fmt(s)}: only {n} has arrived, so it starts on the CPU."
            elif prev is None:
                rest = ", ".join(f"{m} {fmt(left[m])}" for m in ready)
                dcap = f"t = {fmt(s)}: after the idle gap the remaining times are {rest}; the least is {n}."
            elif prev == n:
                why = "; ".join(f"{m} needs {fmt(bt[m])}, not < {fmt(left[n])}" for m in arrivals) or "no new arrival"
                dcap = f"t = {fmt(s)}: {why}, so {n} keeps the CPU."
            elif prev in done:
                rest = ", ".join(f"{m} {fmt(left[m])}" for m in ready if m != n)
                dcap = f"t = {fmt(s)}: {prev} just finished. Remaining: {rest}{', ' if rest else ''}{n} {fmt(left[n])}. Least: {n}."
            else:
                dcap = f"t = {fmt(s)}: preempt! {n} needs {fmt(bt[n])} < the {fmt(left[prev])} that {prev} has left. {prev} goes back to the queue with {fmt(left[prev])}."
            status = f"t={fmt(s)}: pick {n}"
            tone = "danger" if (prev is not None and prev != n and prev not in done) else "accent"
            qitems = [f"{m}:{fmt(left[m])}" for m in sorted(ready, key=lambda m: (left[m], arr[m]))]
            qhi = [qitems.index(f"{n}:{fmt(left[n])}")] if n in ready else []
        hi = [[i + 1, 3] for i, m in enumerate(names) if arr[m] <= s]
        out.append({"caption": dcap, "patches": [
            {"id": "status", "set": {"text": status, "tone": tone}},
            {"id": "cpu", "set": {"label": f"CPU: {n}" if n != "idle" else "CPU idle", "tone": tone, "fill": tone if n != "idle" else "none"}},
            {"id": "rq", "set": {"items": qitems, "highlight": qhi}},
            {"id": "g", "set": {"cursor": num(s)}},
            {"id": "tb", "set": {"rows": wrows(names, arr, bt, left, done, s), "highlight": hi}},
        ]})
        if n == "idle":
            shown.append({"from": num(s), "to": num(e), "label": "idle"})
            rcap = f"The CPU idles from {fmt(s)} to {fmt(e)}: no process is ready."
            prev = None
            rhi = []
        else:
            if shown and shown[-1]["label"] == n and shown[-1]["to"] == num(s):
                shown[-1] = dict(shown[-1], to=num(e))
            else:
                shown.append({"from": num(s), "to": num(e), "label": n})
            left[n] -= e - s
            fin = left[n] == 0
            if fin:
                done[n] = e
            rcap = f"{n} runs {fmt(s)}–{fmt(e)}" + (f" and finishes (CT = {fmt(e)})." if fin else f", leaving {fmt(left[n])}.")
            prev = n
            rhi = [[names.index(n) + 1, 4]] + ([[names.index(n) + 1, 5]] if fin else [])
        out.append({"caption": rcap, "patches": [
            {"id": "status", "set": {"text": f"t={fmt(s)}–{fmt(e)}: {n}", "tone": "accent" if n != "idle" else "muted"}},
            {"id": "g", "set": {"bars": [dict(b) for b in shown], "cursor": num(e)}},
            {"id": "tb", "set": {"rows": wrows(names, arr, bt, left, done, e), "highlight": rhi}},
        ]})
    out.append({"caption": final_cap, "patches": [
        {"id": "status", "set": {"text": final_status, "tone": "success"}},
        {"id": "cpu", "set": {"label": "CPU idle", "tone": "muted", "fill": "none"}},
        {"id": "rq", "set": {"items": [], "highlight": []}},
        {"id": "tb", "set": {"highlight": [[i + 1, 5] for i in range(len(names))]}},
    ]})
    return out


def walk(title, intro, jobs, algo, final_cap, final_status, pre=(), extra=None):
    r = srtf(jobs) if algo == "srtf" else run(make(jobs), algo)
    names = [n for n, _, _ in jobs]
    arr = {n: F(a) for n, a, _ in jobs}
    bt = {n: F(b) for n, _, b in jobs}
    T = num(r.makespan)
    n = len(names)

    def build(W):
        wide = W > 400
        pad = pad_of(wide)
        qy, gy, ty = (40, 128, 200) if wide else (152, 76, 226)
        ch = 24 if wide else 20
        els = [
            {"id": "status", "type": "text", "x": (W - pad) if wide else pad, "y": 16 if wide else 13,
             "text": "start", "anchor": "end" if wide else "start", "size": 13 if wide else 11, "tone": "accent", "weight": "bold"},
            {"id": "cpu", "type": "box", "x": pad, "y": 34 if wide else 26, "w": 104 if wide else 88, "h": 42 if wide else 34,
             "label": "CPU idle", "tone": "muted", "size": 13 if wide else 11},
            {"id": "rq", "type": "queue", "x": (pad + 120) if wide else pad, "y": qy, "cell": 50 if wide else 56,
             "cap": 5, "items": [], "label": "ready queue", "mono": True},
            {"id": "g", "type": "gantt", "x": pad, "y": gy, "w": W - 2 * pad, "h": 38 if wide else 28,
             "t0": 0, "t1": T, "bars": [], "cursor": 0, "label": "Gantt chart", "size": 12 if wide else 10},
            {"id": "tb", "type": "table", "x": pad, "y": ty, "cellW": (W - 2 * pad) // 6, "cellH": ch,
             "rows": wrows(names, arr, bt, dict(bt), {}, 0), "header": True, "mono": True},
        ]
        h = ty + (n + 1) * ch + 16
        if extra:
            eels, eh = extra(W, pad, ty + (n + 1) * ch + 12)
            els.extend(eels)
            h += eh + 12
        return {"title": title, "height": h, "intro": intro, "elements": els,
                "steps": list(pre) + walk_steps(r, names, arr, bt, final_cap, final_status)}
    return responsive(build)


# ── 1. SJF: the ready queue kept sorted by burst ─────────────────────────────
def sjf_gantt():
    r = run(make(JOBS), "sjf")
    T = num(r.makespan)

    def build(W):
        wide = W > 400
        pad = pad_of(wide)
        rows = [["", "AT", "BT", "start", "end", "wait"]] + [[n, str(ARR[n]), str(BT[n]), "", "", ""] for n in NAMES]
        els = [
            {"id": "cpu", "type": "box", "x": pad, "y": 34, "w": 96 if wide else 84, "h": 48, "label": "CPU idle", "tone": "muted", "size": 14},
            {"id": "rq", "type": "queue", "x": (pad + 140) if wide else pad, "y": 46 if wide else 120, "cell": 58 if wide else 52, "items": [], "cap": 5, "label": "ready queue, shortest burst first", "mono": True},
            {"id": "g", "type": "gantt", "x": pad, "y": 150 if wide else 214, "w": W - 2 * pad, "h": 40, "t0": 0, "t1": T, "bars": [], "cursor": 0, "label": "Gantt chart"},
            {"id": "tb", "type": "table", "x": pad if wide else 10, "y": 240 if wide else 300, "cellW": 92 if wide else 53, "cellH": 26, "rows": rows, "header": True, "mono": True},
        ]
        return {"title": "SJF: the shortest waiting burst goes next", "height": 420 if wide else 480,
                "intro": "Five processes arrive at times 0, 1, 2, 4 and 6 with bursts 6, 8, 3, 2 and 5. Each queue cell shows a process and its burst. SJF is non-preemptive: whoever is on the CPU finishes its burst first.",
                "elements": els, "steps": sjf_steps(r, rows)}

    return responsive(build)


def sjf_steps(r, rows):
    out, shown = [], []
    rows = [list(x) for x in rows]
    for (t, n, queue), (s, e, label) in zip(r.log, r.gantt()):
        assert label == n
        waiting = sorted(queue + [n], key=lambda m: (BT[m], ARR[m]))
        shown.append({"from": num(s), "to": num(e), "label": n})
        i = NAMES.index(n) + 1
        rows[i][3], rows[i][4], rows[i][5] = fmt(s), fmt(e), fmt(r.waiting[n])
        if len(waiting) > 1:
            why = f"Waiting: {', '.join(f'{m} ({fmt(BT[m])})' for m in waiting)}. The shortest is {n}."
        else:
            why = f"{n} is the only process waiting."
        out.append({
            "caption": f"t = {fmt(s)}: the CPU is free. {why} It runs to the end of its burst, {fmt(s)} to {fmt(e)}, and nobody can take the CPU from it. It waited {fmt(r.waiting[n])}.",
            "patches": [
                {"id": "rq", "set": {"items": [qitem(m) for m in waiting], "highlight": [waiting.index(n)]}},
                {"id": "cpu", "set": {"label": f"CPU: {n}", "tone": "accent", "fill": "accent"}},
                {"id": "g", "set": {"bars": [dict(b) for b in shown], "cursor": num(e)}},
                {"id": "tb", "set": {"rows": [list(x) for x in rows], "highlight": [[i, 3], [i, 4], [i, 5]]}},
            ],
        })
        if queue:
            out.append({
            "caption": f"Dispatch: {n} leaves the queue. While it runs, new arrivals join the queue in burst order, not arrival order.",
            "patches": [{"id": "rq", "set": {"items": [qitem(m) for m in sorted(queue, key=lambda m: (BT[m], ARR[m]))], "highlight": []}}],
            })
    out.append({
        "caption": f"All done at {fmt(r.makespan)}. Average waiting time = ({' + '.join(fmt(r.waiting[n]) for n in NAMES)}) / 5 = {fmt(r.avg_waiting)}. FCFS on the same jobs gives {fmt(run(make(JOBS), 'fcfs').avg_waiting)}.",
        "patches": [{"id": "cpu", "set": {"label": "CPU idle", "tone": "muted", "fill": "none"}}, {"id": "rq", "set": {"items": [], "highlight": []}},
                    {"id": "tb", "set": {"highlight": [[i, 5] for i in range(1, 6)]}}],
    })
    return out


# ── 2. The exchange argument: swapping a long job behind a short one ────────
def total_wait(order):
    t, tot = 0, 0
    for _, _, b in order:
        tot += t
        t += b
    return tot


def sjf_exchange():
    order = list(SWAP_JOBS)
    states = [(list(order), None)]
    changed = True
    while changed:  # bubble sort: every swap is of adjacent jobs, longer one first
        changed = False
        for k in range(len(order) - 1):
            if order[k][2] > order[k + 1][2]:
                order[k], order[k + 1] = order[k + 1], order[k]
                states.append((list(order), k))
                changed = True
    T = sum(b for _, _, b in SWAP_JOBS)

    def build(W):
        wide = W > 400
        pad = pad_of(wide)
        return {"title": "Why shortest-first is optimal: the swap argument", "height": 330,
                "intro": "Four jobs are all present at time 0 with bursts 7, 3, 5 and 1, in that order. A job waits for every job before it. We keep swapping a longer job with the shorter one right behind it and watch the total waiting time.",
                "elements": [
                    {"id": "g", "type": "gantt", "x": pad, "y": 40, "w": W - 2 * pad, "h": 40, "t0": 0, "t1": T, "bars": gbars(states[0][0]), "label": "order on the CPU"},
                    {"id": "ch", "type": "chart", "x": pad + (90 if wide else 0), "y": 120, "w": W - 2 * pad - (180 if wide else 0), "h": 190,
                     "bars": [{"label": "total waiting", "value": total_wait(states[0][0]), "tone": "danger"}], "max": 40, "label": "total waiting time"},
                ],
                "steps": swap_steps(states)}

    return responsive(build)


def gbars(order, hi=()):
    t, out = 0, []
    for n, _, b in order:
        bar = {"from": t, "to": t + b, "label": n}
        if n in hi:
            bar["tone"] = "accent"
            bar["fill"] = "accent"
        out.append(bar)
        t += b
    return out


def swap_steps(states):
    out = []
    first = states[0][0]
    out.append({"caption": f"Start: order {', '.join(n for n, _, _ in first)}. Waits are {waits_text(first)}, total {total_wait(first)}. Job k's burst is added to the wait of every job behind it, so a long job near the front is expensive.",
                "patches": [{"id": "g", "set": {"bars": gbars(first)}}]})
    prev = first
    for order, k in states[1:]:
        L, S = prev[k], prev[k + 1]
        d = total_wait(prev) - total_wait(order)
        assert d == L[2] - S[2]
        out.append({"caption": f"Positions {k + 1} and {k + 2} hold {L[0]} ({L[2]}) then {S[0]} ({S[2]}): a longer job before a shorter one. Swap them.",
                    "patches": [{"id": "g", "set": {"bars": gbars(prev, (L[0], S[0]))}}]})
        out.append({"caption": f"After the swap: {S[0]} no longer waits for {L[0]}, and {L[0]} now waits for {S[0]}. Only these two change; the total drops by {L[2]} − {S[2]} = {d}, to {total_wait(order)}.",
                    "patches": [{"id": "g", "set": {"bars": gbars(order, (L[0], S[0]))}},
                                {"id": "ch", "set": {"bars": [{"label": "total waiting", "value": total_wait(order), "tone": "warning"}]}}]})
        prev = order
    out.append({"caption": f"No longer job stands before a shorter one: this is shortest-first, total {total_wait(prev)} (average {fmt(F(total_wait(prev), 4))}). Every swap helped, so no other order can beat it.",
                "patches": [{"id": "g", "set": {"bars": gbars(prev)}}, {"id": "ch", "set": {"bars": [{"label": "total waiting", "value": total_wait(prev), "tone": "success"}]}}]})
    return out


def waits_text(order):
    t, w = 0, []
    for _, _, b in order:
        w.append(t)
        t += b
    return ", ".join(map(str, w))


# ── 3. SRTF step by step on the running example ─────────────────────────────
def srtf_steps_scene():
    r = srtf(JOBS)
    assert r.avg_waiting == F(26, 5) and switches(r.gantt()) == 5
    return walk("SRTF: re-decide at every arrival and completion",
                "The running example (P1 0/6, P2 1/8, P3 2/3, P4 4/2, P5 6/5; arrival/burst) under shortest remaining time first. The table's 'left' column is each process's remaining CPU time. A newcomer takes the CPU only if its burst is strictly less than what the running process has left.",
                JOBS, "srtf",
                f"All done at {fmt(r.makespan)}. Waiting = CT − AT − BT: {', '.join(f'{n} {fmt(r.waiting[n])}' for n in NAMES)}; average {fmt(r.avg_waiting)}, below SJF's {fmt(run(make(JOBS), 'sjf').avg_waiting)}. Context switches after the first dispatch: {switches(r.gantt())}.",
                "avg WT 5.2")


# ── 4. The SRTF decision rule as a flowchart, walked through the example ────
def srtf_decision():
    r = srtf(JOBS)
    segs = [s for s in r.segments if s[1] > s[0]]
    left = {n: BT[n] for n in NAMES}
    done = {}
    events = []  # (t, path, status, note)
    prev = None
    for s, e, n in segs:
        arrivals = [m for m in NAMES if ARR[m] == s and m != n]
        if n == "idle":
            events.append((s, "no", f"t={fmt(s)}: idle", "queue empty: CPU waits"))
        elif prev is None and not events:
            events.append((s, "no", f"t={fmt(s)}: start {n}", f"only {n} present"))
        elif prev == n:
            why = "; ".join(f"{m} {fmt(BT[m])} ≥ {fmt(left[n])}" for m in arrivals) or "no arrival"
            events.append((s, "no", f"t={fmt(s)}: keep {n}", f"{why}: no preempt"))
        elif prev in done:
            rest = ", ".join(f"{m} {fmt(left[m])}" for m in NAMES if ARR[m] <= s and m not in done and m != n)
            events.append((s, "no", f"t={fmt(s)}: pick {n}", f"{prev} done; least of {{{rest}}}" if rest else f"{prev} done; {n} last standing"))
        else:
            events.append((s, "yes", f"t={fmt(s)}: PREEMPT", f"{n} {fmt(BT[n])} < {prev} {fmt(left[prev])}"))
        left[n] -= e - s
        if left[n] == 0:
            done[n] = e
        prev = n

    def build(W):
        wide = W > 400
        pad = pad_of(wide)
        if wide:
            els = [
                {"id": "ev", "type": "node", "cx": 90, "cy": 70, "r": 30, "label": "event", "tone": "muted"},
                {"id": "cmp", "type": "box", "x": 280, "y": 45, "w": 130, "h": 50, "label": "b < r ?", "tone": "muted", "size": 15},
                {"id": "yes", "type": "box", "x": 280, "y": 160, "w": 170, "h": 44, "label": "preempt: N runs", "tone": "muted", "size": 13},
                {"id": "no", "type": "box", "x": 60, "y": 160, "w": 170, "h": 44, "label": "R keeps the CPU", "tone": "muted", "size": 13},
                {"id": "a1", "type": "arrow", "from": "ev", "to": "cmp", "tone": "muted"},
                {"id": "a2", "type": "arrow", "from": "cmp", "to": "yes", "curve": 0.25, "label": "yes", "tone": "muted"},
                {"id": "a3", "type": "arrow", "from": "cmp", "to": "no", "curve": -0.25, "label": "no", "tone": "muted"},
                {"id": "status", "type": "text", "x": W - pad, "y": 30, "text": "start", "anchor": "end", "size": 14, "tone": "accent", "weight": "bold"},
                {"id": "note", "type": "text", "x": pad, "y": 240, "text": "", "size": 13, "tone": "info"},
            ]
            h = 260
        else:
            els = [
                {"id": "ev", "type": "node", "cx": 60, "cy": 50, "r": 24, "label": "event", "tone": "muted", "size": 11},
                {"id": "cmp", "type": "box", "x": 180, "y": 30, "w": 110, "h": 40, "label": "b < r ?", "tone": "muted", "size": 13},
                {"id": "yes", "type": "box", "x": 180, "y": 120, "w": 140, "h": 38, "label": "preempt: N runs", "tone": "muted", "size": 11},
                {"id": "no", "type": "box", "x": 20, "y": 120, "w": 140, "h": 38, "label": "R keeps the CPU", "tone": "muted", "size": 11},
                {"id": "a1", "type": "arrow", "from": "ev", "to": "cmp", "tone": "muted"},
                {"id": "a2", "type": "arrow", "from": "cmp", "to": "yes", "curve": 0.25, "label": "yes", "tone": "muted"},
                {"id": "a3", "type": "arrow", "from": "cmp", "to": "no", "curve": -0.25, "label": "no", "tone": "muted"},
                {"id": "status", "type": "text", "x": pad, "y": 16, "text": "start", "anchor": "start", "size": 12, "tone": "accent", "weight": "bold"},
                {"id": "note", "type": "text", "x": pad, "y": 190, "text": "", "size": 11, "tone": "info"},
            ]
            h = 210
        return {"title": "The SRTF decision rule, event by event", "height": h,
                "intro": "At every arrival or completion, compare the newcomer's burst b with the running process's remaining time r. Only b < r preempts; on a tie the running process keeps the CPU. We walk the running example through this chart.",
                "elements": els, "steps": decision_steps(events)}

    return responsive(build)


def decision_steps(events):
    ids = ["ev", "cmp", "yes", "no", "a1", "a2", "a3"]
    out = []
    for t, path, status, note in events:
        on = {"ev", "cmp", "a1"} | ({"yes", "a2"} if path == "yes" else {"no", "a3"})
        patches = [{"id": i, "set": {"tone": "accent", **({"fill": "accent"} if i in ("ev", "cmp", "yes", "no") else {})}} for i in ids if i in on]
        patches += [{"id": i, "set": {"tone": "muted", "fill": "none"}} for i in ids if i not in on]
        patches += [{"id": "status", "set": {"text": status, "tone": "danger" if path == "yes" else "accent"}},
                    {"id": "note", "set": {"text": note[:95]}}]
        cap = f"t = {fmt(t)}: {'PREEMPT — ' if path == 'yes' else ''}{note}. The path through the chart is highlighted."
        out.append({"caption": cap, "patches": patches})
    out.append({"caption": "Every decision in the example followed this one rule: preempt only when the newcomer is strictly shorter than the remaining time. Ties and longer arrivals never preempt.",
                "patches": [{"id": i, "set": {"tone": "muted", "fill": "none"}} for i in ids] + [{"id": "status", "set": {"text": "rule learned", "tone": "success"}}]})
    return out


# ── 5. The hand method as code, current line moving ─────────────────────────
def srtf_code():
    r = srtf(JOBS)
    lines = ["events = arrivals + completions", "write each remaining time", "least remaining runs next", "preempt only if strictly less", "WT = CT - AT - BT"]
    segs = [s for s in r.segments if s[1] > s[0]]
    left = {n: BT[n] for n in NAMES}
    done = {}
    prev = None
    out = [{"caption": "The five-line hand method for SRTF. Watch the highlighted line while the running example executes beside it.",
            "patches": [{"id": "cd", "set": {"current": 0}}, {"id": "status", "set": {"text": "line 1: events"}}]}]
    shown = []
    for s, e, n in segs:
        cur = 3 if (prev is not None and prev != n and prev not in done) else (1 if prev == n else 2)
        if shown and shown[-1]["label"] == n and shown[-1]["to"] == num(s):
            shown[-1] = dict(shown[-1], to=num(e))
        else:
            shown.append({"from": num(s), "to": num(e), "label": n})
        left[n] -= e - s
        if left[n] == 0:
            done[n] = e
        prev = n
        why = "preempt: strictly less" if cur == 3 else ("keeps CPU: not strictly less" if cur == 1 else "pick least remaining")
        out.append({"caption": f"t = {fmt(s)}–{fmt(e)}: {n} runs. {why}.",
                    "patches": [{"id": "cd", "set": {"current": cur}},
                                {"id": "g", "set": {"bars": [dict(b) for b in shown], "cursor": num(e)}},
                                {"id": "status", "set": {"text": f"line {cur + 1}: {n} {fmt(s)}–{fmt(e)}"}}]})
    out.append({"caption": f"All done at {fmt(r.makespan)}. Line 5: waiting = CT − AT − BT gives {', '.join(f'{n} {fmt(r.waiting[n])}' for n in NAMES)}, average {fmt(r.avg_waiting)}.",
                "patches": [{"id": "cd", "set": {"current": 4, "marks": [4]}}, {"id": "status", "set": {"text": f"avg WT {fmt(r.avg_waiting)}", "tone": "success"}}]})

    def build(W):
        wide = W > 400
        pad = pad_of(wide)
        if wide:
            els = [
                {"id": "status", "type": "text", "x": W - pad, "y": 20, "text": "start", "anchor": "end", "size": 13, "tone": "accent", "weight": "bold"},
                {"id": "cd", "type": "code", "x": pad, "y": 40, "w": 300, "lineH": 30, "lines": lines, "current": 0, "size": 13},
                {"id": "g", "type": "gantt", "x": pad + 320, "y": 60, "w": W - pad - (pad + 320), "h": 38, "t0": 0, "t1": num(r.makespan), "bars": [], "cursor": 0, "label": "Gantt", "size": 11},
            ]
            h = 210
        else:
            els = [
                {"id": "status", "type": "text", "x": pad, "y": 14, "text": "start", "anchor": "start", "size": 11, "tone": "accent", "weight": "bold"},
                {"id": "cd", "type": "code", "x": pad, "y": 26, "w": W - 2 * pad, "lineH": 24, "lines": lines, "current": 0, "size": 11},
                {"id": "g", "type": "gantt", "x": pad, "y": 180, "w": W - 2 * pad, "h": 30, "t0": 0, "t1": num(r.makespan), "bars": [], "cursor": 0, "label": "Gantt", "size": 10},
            ]
            h = 240
        return {"title": "Running SRTF by hand: the five-line method", "height": h,
                "intro": "List the event times, write every remaining time at each event, let the least remaining run, preempt only when strictly less, and only at the end compute WT = CT − AT − BT. The highlighted code line is the step being used.",
                "elements": els, "steps": out}

    return responsive(build)


# ── 6. Several policies on the same jobs ────────────────────────────────────
def compare(title, intro, jobs, algos, notes, final_cap, quantum=None, metric="avg_waiting"):
    rs = {}
    for a, lab in algos:
        rs[a] = srtf(jobs) if a == "srtf" else run(make(jobs), a, quantum=quantum)
    T = num(max(r.makespan for r in rs.values()))
    mval = (lambda r: r.avg_turnaround) if metric == "avg_turnaround" else (lambda r: r.avg_waiting)
    mlabel = "average turnaround" if metric == "avg_turnaround" else "average waiting time"

    def build(W):
        wide = W > 400
        pad = pad_of(wide)
        x0 = pad + (54 if wide else 46)
        els = []
        for k, (a, lab) in enumerate(algos):
            y = 34 + k * 56
            els.append({"id": f"l{a}", "type": "text", "x": pad, "y": y + 16, "text": lab, "anchor": "start", "weight": "bold", "size": 13 if wide else 11})
            els.append({"id": f"g{a}", "type": "gantt", "x": x0, "y": y, "w": W - x0 - pad, "h": 28, "t0": 0, "t1": T, "bars": [], "size": 12 if wide else 10})
        els.append({"id": "ch", "type": "chart", "x": pad + (60 if wide else 0), "y": 34 + len(algos) * 56 + 8, "w": W - 2 * pad - (120 if wide else 0), "h": 150,
                    "bars": [{"label": lab, "value": 0} for _, lab in algos], "max": 10, "label": mlabel})
        return {"title": title, "height": 34 + len(algos) * 56 + 8 + 150 + 20,
                "intro": intro, "elements": els, "steps": compare_steps(rs, algos, notes, final_cap, mval)}

    return responsive(build)


def compare_steps(rs, algos, notes, final_cap, mval):
    out, vals = [], {}
    tone = {"fcfs": "danger", "sjf": "info", "srtf": "success", "hrrn": "warning", "rr": "info"}
    for k, (a, lab) in enumerate(algos):
        r = rs[a]
        vals[a] = mval(r)
        out.append({"caption": f"{lab} on the same jobs: {notes[a]}",
                    "patches": [{"id": f"g{a}", "set": {"bars": bars(r.gantt())}}, {"id": f"l{a}", "set": {"tone": "accent"}}]
                    + ([{"id": f"l{algos[k - 1][0]}", "set": {"tone": "ink"}}] if k else [])})
        out.append({"caption": f"{lab}: average {'turnaround' if mval(r) == r.avg_turnaround else 'waiting time'} {fmt(mval(r))} — the bar on the chart.",
                    "patches": [{"id": "ch", "set": {"bars": [{"label": l, "value": num(vals[x]) if x in vals else 0, **({"tone": tone[x]} if x in vals else {})} for x, l in algos]}}]})
    out.append({"caption": final_cap,
                "patches": [{"id": f"l{algos[-1][0]}", "set": {"tone": "ink"}}]})
    return out


def sjf_compare():
    algos = [("fcfs", "FCFS"), ("sjf", "SJF"), ("srtf", "SRTF"), ("hrrn", "HRRN")]
    notes = {
        "fcfs": "FCFS serves in arrival order, so long P2 (8) runs early and everyone behind it waits.",
        "sjf": "SJF cannot stop P1, but from then on it always picks the shortest waiting burst.",
        "srtf": "SRTF also stops P1 at t = 2 for the shorter P3, so short jobs barely wait.",
        "hrrn": "HRRN lets long P2 go before P5 because P2 has waited longer: a little worse on average, but fairer.",
    }
    rs = {a: (srtf(JOBS) if a == "srtf" else run(make(JOBS), a)) for a, _ in algos}
    final = (f"Ranking: SRTF {fmt(rs['srtf'].avg_waiting)} < SJF {fmt(rs['sjf'].avg_waiting)} < HRRN {fmt(rs['hrrn'].avg_waiting)} < FCFS {fmt(rs['fcfs'].avg_waiting)}. "
             "Preempting for shorter work gives the least waiting; HRRN trades a little of it for fairness to long jobs.")
    return compare("Same five jobs, four policies",
                   "The running example under FCFS, SJF, SRTF and HRRN. Every chart ends at the same time (the work is the same); only the order changes, and with it the waiting.",
                   JOBS, algos, notes, final)


def pyq_2015():
    jobs = [("A", 0, 3), ("B", 1, 6), ("C", 4, 4), ("D", 6, 2)]
    algos = [("fcfs", "FCFS"), ("sjf", "SJF"), ("srtf", "SRTF"), ("rr", "RR q=2")]
    tats = {a: (srtf(jobs) if a == "srtf" else run(make(jobs), a, quantum=2)).avg_turnaround for a, _ in algos}
    assert tats == {"fcfs": F(29, 4), "sjf": F(27, 4), "srtf": F(25, 4), "rr": F(33, 4)}
    notes = {
        "fcfs": "in arrival order A, B, C, D.",
        "sjf": "shortest waiting burst each time the CPU frees.",
        "srtf": "preempts B at t = 4 for the shorter C.",
        "rr": "round robin with quantum 2.",
    }
    final = (f"Average turnaround: FCFS {fmt(tats['fcfs'])}, SJF {fmt(tats['sjf'])}, SRTF {fmt(tats['srtf'])}, RR {fmt(tats['rr'])}. "
             "SRTF is the smallest: with these arrivals only the preemptive shortest-remaining policy wins (GATE 2015, option C).")
    return compare("GATE 2015: which policy minimises average turnaround?",
                   "A 0/3, B 1/6, C 4/4, D 6/2 (arrival/burst). Run all four policies on the same jobs and compare the average turnaround time.",
                   jobs, algos, notes, final, quantum=2, metric="avg_turnaround")


# ── 7. Exponential averaging ────────────────────────────────────────────────
TAU0, ALPHA, ACTUAL = 8, F(1, 2), [4, 6, 10, 10, 3, 5]


def exp_avg_scene2():
    taus = exp_avg(TAU0, ALPHA, ACTUAL)
    n = len(ACTUAL)
    YMAX = 12

    def build(W):
        wide = W > 400
        pad = pad_of(wide)
        oy = (220 if wide else 168)
        ph = (140 if wide else 118)
        ox = pad + 26
        pw = W - ox - pad
        X = lambda i: round(ox + 18 + i * (pw - 36) / n, 1)  # noqa: E731
        Y = lambda v: round(oy - float(v) / YMAX * ph, 1)  # noqa: E731
        els = [{"id": "ax", "type": "line", "points": [[ox, oy - ph - 10], [ox, oy], [ox + pw, oy]], "tone": "muted"}]
        for v in (0, 4, 8, 12):
            els.append({"id": f"y{v}", "type": "text", "x": ox - 6, "y": Y(v) + 4, "text": str(v), "anchor": "end", "size": 11, "tone": "muted"})
        for i in range(n + 1):
            els.append({"id": f"x{i}", "type": "text", "x": X(i), "y": oy + 16, "text": str(i), "size": 11, "tone": "muted"})
        for i in range(n):
            els.append({"id": f"sp{i}", "type": "line", "points": [[X(i), Y(taus[i])], [X(i + 1), Y(taus[i + 1])]], "tone": "accent", "hidden": True})
        for i in range(n + 1):
            els.append({"id": f"p{i}", "type": "circle", "cx": X(i), "cy": Y(taus[i]), "r": 5, "tone": "accent", "fill": "accent", "hidden": i > 0})
        for i in range(n):
            els.append({"id": f"a{i}", "type": "circle", "cx": X(i), "cy": Y(ACTUAL[i]), "r": 5, "tone": "info", "fill": "none", "hidden": True})
        els.append({"id": "kt", "type": "text", "x": W - pad, "y": 18 if wide else 14, "text": "accent: predicted τ · info rings: actual t", "anchor": "end", "size": 11, "tone": "muted"})
        els.append({"id": "cd", "type": "code", "x": (W - pad - 176) if wide else pad, "y": (20 if wide else oy + 30),
                    "w": 176 if wide else W - 2 * pad, "lineH": 22 if wide else 20,
                    "lines": ["τ(n+1) = α·t(n)", "  + (1−α)·τ(n)", "α = 0.5, τ(0) = 8"], "current": 0, "size": 11})
        ty = (oy + 34 if wide else oy + 108)
        rows = [["n"] + [str(i) for i in range(n + 1)], ["t"] + [""] * (n + 1), ["τ"] + [fmt(taus[0])] + [""] * n]
        els.append({"id": "tb", "type": "table", "x": pad, "y": ty, "cellW": (70 if wide else 40), "cellH": (22 if wide else 19), "rows": rows, "header": True, "mono": True})
        return {"title": "Predicting the next burst: exponential averaging", "height": ty + 3 * (22 if wide else 19) + 14,
                "intro": "A burst's length is unknown until it has run, so the scheduler predicts it: τ(n+1) = α·t(n) + (1 − α)·τ(n), here with α = 0.5 and a first guess τ(0) = 8. Info rings are the bursts that really happened; the accent line is the prediction.",
                "elements": els, "steps": exp_steps(taus)}

    return responsive(build)


def exp_steps(taus):
    out = [{"caption": "Start: the first guess is τ(0) = 8, before any burst has run. The formula (code block) is all the scheduler ever uses.",
            "patches": [{"id": "p0", "set": {"hidden": False}}, {"id": "cd", "set": {"current": 0}}]}]
    n = len(ACTUAL)
    rows = [["n"] + [str(i) for i in range(n + 1)], ["t"] + [""] * (n + 1), ["τ"] + [fmt(taus[0])] + [""] * n]
    for i, t in enumerate(ACTUAL):
        rows = [list(x) for x in rows]
        rows[1][i + 1] = str(t)
        rows[2][i + 2] = fmt(taus[i + 1])
        out.append({"caption": f"Burst {i} really takes t = {t} (the prediction was {fmt(taus[i])}). New prediction τ({i + 1}) = 0.5 × {t} + 0.5 × {fmt(taus[i])} = {fmt(taus[i + 1])}."
                    + (" The prediction moves halfway towards what just happened." if i == 0 else "")
                    + (" A sudden short burst pulls the prediction down, but only halfway: one odd burst does not erase the history." if t == 3 else ""),
                    "patches": [{"id": f"a{i}", "set": {"hidden": False}}, {"id": f"p{i + 1}", "set": {"hidden": False}}, {"id": f"sp{i}", "set": {"hidden": False}},
                                {"id": "tb", "set": {"rows": rows, "highlight": [[1, i + 1], [2, i + 2]]}}]})
    out.append({"caption": "Unrolled, τ(n+1) = α·t(n) + α(1−α)·t(n−1) + α(1−α)²·t(n−2) + … : with α = 0.5 the last burst counts 1/2, the one before 1/4, then 1/8. Old history fades geometrically, which is why it is called an exponential average.",
                "patches": [{"id": "tb", "set": {"highlight": []}}, {"id": "cd", "set": {"current": 1, "marks": [0, 1]}}]})
    return out


# ── 8. Starvation under SRTF ────────────────────────────────────────────────
def starvation():
    r = srtf(STARVE)
    T = num(r.makespan)

    def build(W):
        wide = W > 400
        pad = pad_of(wide)
        return {"title": "Starvation: a long job behind a stream of short ones", "height": 230,
                "intro": "Long job L (10 units) starts at 0. A short job of 2 units arrives at t = 1, 3, 5, 7, 9 and 11. The scheduler is SRTF.",
                "elements": [
                    {"id": "g", "type": "gantt", "x": pad, "y": 50, "w": W - 2 * pad, "h": 40, "t0": 0, "t1": T, "bars": [], "cursor": 0, "label": "SRTF", "size": 12 if wide else 9},
                    {"id": "box", "type": "box", "x": pad, "y": 140, "w": W - 2 * pad, "h": 44, "label": "L has run 0 of 10", "tone": "muted", "size": 13 if wide else 11},
                ],
                "steps": starve_steps(r)}

    return responsive(build)


def starve_steps(r):
    out, shown = [], []
    ran = F(0)
    g = r.gantt()
    for s, e, n in g:
        shown.append({"from": num(s), "to": num(e), "label": n, **({"tone": "danger", "fill": "danger"} if n == "L" else {})})
        if n == "L":
            ran += e - s
        if n == "L" and ran < 10:
            cap = f"L runs {fmt(s)}–{fmt(e)}. At {fmt(e)} a short job arrives needing 2, less than L's {fmt(10 - ran)}: preempt."
        elif n == "L":
            cap = f"The stream has stopped. Only now does L get the CPU long enough to finish, at {fmt(e)}: it waited {fmt(r.waiting['L'])} units for 10 units of work."
        else:
            cap = f"{n} runs {fmt(s)}–{fmt(e)}. The next short job arrives before it ends, so the queue is never without someone shorter than L."
        out.append({"caption": cap, "patches": [{"id": "g", "set": {"bars": [dict(b) for b in shown], "cursor": num(e)}},
                                                 {"id": "box", "set": {"label": f"L has run {fmt(ran)} of 10", "tone": "success" if ran == 10 else "danger"}}]})
    out[-1]["caption"] += " If short jobs never stopped coming, L would wait for ever: that is starvation."
    return out


# ── 9. LRTF unit by unit ────────────────────────────────────────────────────
def lrtf_scene(jobs, title, intro, final_assert):
    g, comp = tick_run(jobs, "lrtf", keep_on_tie=False)
    final_assert(g, comp)
    T = num(max(comp.values()))
    names = [n for n, _, _ in jobs]
    bt = {n: F(b) for n, _, b in jobs}

    def build(W):
        wide = W > 400
        pad = pad_of(wide)
        rows = [["", "left", "done"]] + [[n, str(bt[n]), ""] for n in names]
        return {"title": title, "height": 300,
                "intro": intro,
                "elements": [
                    {"id": "g", "type": "gantt", "x": pad, "y": 40, "w": W - 2 * pad, "h": 40, "t0": 0, "t1": T, "bars": [], "cursor": 0, "size": 12 if wide else 10},
                    {"id": "tb", "type": "table", "x": (W - 3 * (90 if wide else 70)) / 2, "y": 140, "cellW": 90 if wide else 70, "cellH": 28, "rows": rows, "header": True, "mono": True},
                ],
                "steps": lrtf_steps(g, comp, jobs)}

    return responsive(build)


def lrtf_steps(g, comp, jobs):
    names = [n for n, _, _ in jobs]
    left = {n: F(b) for n, _, b in jobs}
    shown, out = [], []
    for s, e, n in g:
        before = {m: left[m] for m in left}
        left[n] -= e - s
        top = max(before.values())
        tied = [m for m in before if before[m] == top]
        why = (f"Most left: {n} with {fmt(before[n])}." if len(tied) == 1
               else f"Tie at {fmt(top)} between {', '.join(tied)}: the lower id, {n}, runs.")
        shown.append({"from": num(s), "to": num(e), "label": n})
        rows = [["", "left", "done"]] + [[m, fmt(left[m]), fmt(comp[m]) if left[m] == 0 else ""] for m in names]
        i = names.index(n) + 1
        out.append({"caption": f"t = {fmt(s)}: {why} It runs one unit." + (f" {n} finishes at {fmt(e)}." if left[n] == 0 else ""),
                    "patches": [{"id": "g", "set": {"bars": [dict(b) for b in shown], "cursor": num(e)}}, {"id": "tb", "set": {"rows": rows, "highlight": [[i, 1]]}}]})
    avg_tat = F(sum(comp.values()), len(comp))
    out.append({"caption": f"Completions {', '.join(f'{m} {fmt(comp[m])}' for m in names)}. All arrived at 0, so turnaround = completion, average {fmt(avg_tat)}. LRTF drags every job to the very end: all finish within one unit of each other.",
                "patches": [{"id": "tb", "set": {"highlight": [[k, 2] for k in range(1, len(names) + 1)]}}]})
    return out


def lrtf_trace():
    def check(g, comp):
        assert comp == {"P0": 11, "P1": 12, "P2": 13}
    return lrtf_scene(LRTF, "LRTF: the job with the MOST time left runs",
                      "Three processes arrive at 0 with bursts 2, 5 and 6. Longest remaining time first re-decides after every unit; ties go to the lower process id.", check)


def pyq_2006_cs64():
    jobs = [("P0", 0, 2), ("P1", 0, 4), ("P2", 0, 8)]

    def check(g, comp):
        at = F(sum(comp[n] - F(a) for n, a, _ in jobs), len(jobs))
        assert at == 13
    return lrtf_scene(jobs, "GATE 2006: LRTF, average turnaround 13",
                      "P0, P1, P2 arrive at 0 with bursts 2, 4 and 8. LRTF re-decides every unit, ties to the lowest id. The average turnaround comes out 13 (option A).", check)


# ── 10. HRRN: the response ratios ───────────────────────────────────────────
def hrrn_scene():
    r, trace = hrrn_trace(JOBS)
    T = num(r.makespan)

    def build(W):
        wide = W > 400
        pad = pad_of(wide)
        rows = [["", "waited W", "burst S", "(W+S)/S"]] + [[n, "", str(BT[n]), ""] for n in NAMES]
        return {"title": "HRRN: waiting raises a job's ratio", "height": 380,
                "intro": "The running example under highest response ratio next. At each completion every waiting job gets the ratio (W + S) / S, where W is how long it has waited and S its burst. The highest ratio runs, without preemption.",
                "elements": [
                    {"id": "g", "type": "gantt", "x": pad, "y": 40, "w": W - 2 * pad, "h": 40, "t0": 0, "t1": T, "bars": [], "cursor": 0},
                    {"id": "tb", "type": "table", "x": pad if wide else 8, "y": 140, "cellW": 120 if wide else 81, "cellH": 30, "rows": rows, "header": True, "mono": True},
                ],
                "steps": hrrn_steps(r, trace)}

    return responsive(build)


def ratio_txt(q):
    return fmt(q) if q.denominator in (1, 2, 4, 5) else f"{float(q):.2f}"


def hrrn_steps(r, trace):
    out, shown = [], []
    g = dict((s, (e, l)) for s, e, l in r.gantt())
    for t, rows_, n in trace:
        e, _ = g[t]
        rows = [["", "waited W", "burst S", "(W+S)/S"]]
        hi = []
        for m in NAMES:
            hit = [x for x in rows_ if x[0] == m]
            if hit:
                _, w, b, q = hit[0]
                rows.append([m, fmt(w), fmt(b), ratio_txt(q)])
                if m == n:
                    hi = [[len(rows) - 1, 3]]
            else:
                rows.append([m, "done" if m in [b_["label"] for b_ in shown] else "–", str(BT[m]), ""])
        if len(rows_) == 1:
            capA = f"t = {fmt(t)}: only {n} is waiting, so it runs, {fmt(t)} to {fmt(e)}."
        else:
            capA = f"t = {fmt(t)}: compute every ratio (W+S)/S: {', '.join(f'{m} {ratio_txt(q)}' for m, _, _, q in rows_)}."
        out.append({"caption": capA, "patches": [{"id": "tb", "set": {"rows": rows, "highlight": []}}]})
        shown.append({"from": num(t), "to": num(e), "label": n})
        capB = f"Highest ratio: {n}, which runs {fmt(t)}–{fmt(e)}."
        if n == "P2":
            capB += " P2 is the longest job, but it has waited 10 units, so its ratio now beats P5's: waiting is how HRRN stops starvation."
        out.append({"caption": capB, "patches": [{"id": "g", "set": {"bars": [dict(b) for b in shown], "cursor": num(e)}}, {"id": "tb", "set": {"highlight": hi}}]})
    out.append({"caption": f"Average waiting {fmt(r.avg_waiting)}: between SJF ({fmt(run(make(JOBS), 'sjf').avg_waiting)}) and FCFS ({fmt(run(make(JOBS), 'fcfs').avg_waiting)}). Short jobs still go early, but no job can be passed over for ever.",
                "patches": [{"id": "tb", "set": {"highlight": []}}]})
    return out


# ── 11. Inserted idle time (lesson example and GATE 1995) ───────────────────
def idle_compare(title, intro, jobs, schedules, final_cap, max_tat=8):
    T = num(max(max((e for _, e, _ in g), default=0) for _, g, _, _ in schedules))

    def build(W):
        wide = W > 400
        pad = pad_of(wide)
        els = []
        for k, (lab, g, tat, tone) in enumerate(schedules):
            y = 40 + k * 66
            els.append({"id": f"l{k}", "type": "text", "x": pad, "y": y + 20, "text": lab, "anchor": "start", "weight": "bold", "size": 12 if wide else 10})
            els.append({"id": f"g{k}", "type": "gantt", "x": pad + (150 if wide else 96), "y": y, "w": W - pad - (150 if wide else 96) - pad, "h": 30, "t0": 0, "t1": T, "bars": [], "size": 11 if wide else 9})
        els.append({"id": "ch", "type": "chart", "x": pad + (80 if wide else 0), "y": 40 + len(schedules) * 66 + 6, "w": W - 2 * pad - (160 if wide else 0), "h": 150,
                    "bars": [{"label": lab, "value": 0} for lab, _, _, _ in schedules], "max": max_tat, "label": "average turnaround"})
        return {"title": title, "height": 40 + len(schedules) * 66 + 6 + 150 + 20,
                "intro": intro, "elements": els, "steps": idle_steps(schedules, final_cap)}

    return responsive(build)


def idle_steps(schedules, final_cap):
    out = [{"caption": "Compare the schedules bar by bar; the chart collects the average turnaround of each.",
            "patches": []}]
    for k, (lab, g, tat, tone) in enumerate(schedules):
        shown = []
        for s, e, n in g:
            shown.append({"from": num(s), "to": num(e), "label": n})
            note = " (inserted idle: waiting on purpose)" if n == "idle" else ""
            out.append({"caption": f"{lab}: {n} runs {fmt(s)}–{fmt(e)}{note}.",
                        "patches": [{"id": f"g{k}", "set": {"bars": [dict(b) for b in shown]}}]})
        out.append({"caption": f"{lab}: average turnaround {fmt(tat)}.",
                    "patches": [{"id": "ch", "set": {"bars": [{"label": schedules[j][0], "value": num(schedules[j][2]) if j <= k else 0, "tone": schedules[j][3]} for j in range(len(schedules))]}}]})
    out.append({"caption": final_cap, "patches": []})
    return out


def inserted_idle():
    greedy = run(make(IDLE), "sjf")
    best = best_nonpreemptive(IDLE)[0]
    pre = srtf(IDLE)
    schedules = [
        ("SJF at once", greedy.gantt(), greedy.avg_turnaround, "danger"),
        ("idle first", best[2], best[0] / 3, "success"),
        ("SRTF", pre.gantt(), pre.avg_turnaround, "info"),
    ]
    final = (f"Starting at once gives average turnaround {fmt(greedy.avg_turnaround)}; waiting 1 unit on purpose gives {fmt(best[0] / 3)} "
             f"(about {float(best[0] / 3):.2f}); SRTF needs no idle time at all and reaches {fmt(pre.avg_turnaround)}.")
    return idle_compare("Sometimes the best non-preemptive schedule waits on purpose",
                        "J1 (6 units) arrives at 0, J2 (4) at 0.5 and J3 (1) at 1. No preemption is allowed. Is it right to start J1 at once?",
                        IDLE, schedules, final)


def pyq_1995():
    jobs = [("1", 0, 9), ("2", F(3, 5), 5), ("3", 1, 1)]
    greedy = run(make(jobs), "sjf")
    best = best_nonpreemptive(jobs)[0]
    assert best[1] == ["3", "2", "1"] and best[3] == 1 and best[0] == F(117, 5)
    schedules = [
        ("SJF at once", greedy.gantt(), greedy.avg_turnaround, "danger"),
        ("idle first", best[2], best[0] / 3, "success"),
    ]
    final = (f"GATE 1995: the best non-preemptive schedule idles 1 unit and runs 3, 2, 1, with total turnaround {fmt(best[0])} "
             f"(average {fmt(best[0] / 3)}), beating SJF's {fmt(greedy.avg_turnaround)}. Answer: order 3, 2, 1 with 1 unit of idle (option A).")
    return idle_compare("GATE 1995: the optimal non-preemptive schedule idles on purpose",
                        "Job 1 arrives at 0 with burst 9, job 2 at 0.6 with 5, job 3 at 1 with 1. No preemption. The optimal schedule waits 1 unit before starting.",
                        jobs, schedules, final, max_tat=12)


# ── 12. Scheduling with I/O bursts ──────────────────────────────────────────
def io_intervals(r, jobs):
    bursts = {n: ([F(x) for x in b] if isinstance(b, list) else [F(b)]) for n, _, b in jobs}
    io = {}
    for n, _, _ in jobs:
        runs = [(s, e) for s, e, l in r.segments if l == n]
        need = bursts[n][0::2]
        acc, k, ends = F(0), 0, []
        for s, e in runs:
            acc += e - s
            if k < len(need) and acc == need[k]:
                ends.append(e)
                acc, k = F(0), k + 1
        io[n] = [(e, e + x) for e, x in zip(ends, bursts[n][1::2])]
    return io, bursts


def cpu_left_at(r, bursts, n, t):
    runs = [(s, e) for s, e, l in r.segments if l == n]
    need = bursts[n][0::2]
    acc, k = F(0), 0
    for s, e in runs:
        if e <= t:
            acc += e - s
            if k < len(need) and acc == need[k]:
                acc, k = F(0), k + 1
        elif s < t:
            acc += t - s
    return need[k] - acc if k < len(need) else F(0)


def io_walk(title, intro, jobs, algo, final_cap, final_status):
    r = run(make(jobs), algo)
    names = [n for n, _, _ in jobs]
    arr = {n: F(a) for n, a, _ in jobs}
    io, bursts = io_intervals(r, jobs)
    T = num(r.makespan)

    def in_io(n, t):
        return any(a <= t < b for a, b in io[n])

    def build(W):
        wide = W > 400
        pad = pad_of(wide)
        x0 = pad + (64 if wide else 46)
        w = W - x0 - pad
        els = [{"id": "status", "type": "text", "x": (W - pad) if wide else pad, "y": 16 if wide else 13, "text": "start",
                "anchor": "end" if wide else "start", "size": 13 if wide else 11, "tone": "accent", "weight": "bold"}]
        rowsdef = [("cpu", "CPU")] + [(n, f"{n} I/O") for n in names]
        for i, (key, l) in enumerate(rowsdef):
            y = (40 if wide else 34) + i * (38 if wide else 34)
            els.append({"id": "l" + key, "type": "text", "x": pad, "y": y + 15, "text": l, "anchor": "start", "weight": "bold", "size": 13 if wide else 10})
            el = {"id": key, "type": "gantt", "x": x0, "y": y, "w": w, "h": 26 if wide else 22, "t0": 0, "t1": T, "bars": [], "size": 12 if wide else 9}
            if key != "cpu":
                el["tone"] = "info"
                el["fill"] = "info"
            else:
                el["cursor"] = 0
            els.append(el)
        yb = (40 if wide else 34) + len(rowsdef) * (38 if wide else 34) + 8
        els.append({"id": "idle", "type": "box", "x": pad, "y": yb, "w": 210 if wide else 170, "h": 36, "label": "idle: 0", "tone": "muted", "size": 13 if wide else 11})
        return {"title": title, "height": yb + 52, "intro": intro, "elements": els,
                "steps": io_steps(r, jobs, names, arr, io, bursts, in_io, final_cap, final_status)}

    return responsive(build)


def io_steps(r, jobs, names, arr, io, bursts, in_io, final_cap, final_status):
    out, shown = [], []
    idle_time = F(0)
    prev = None
    for s, e, n in [x for x in r.segments if x[1] > x[0]]:
        if n == "idle":
            dcap = f"t = {fmt(s)}: every process is in I/O or done, so the CPU idles until {fmt(e)}."
            status, tone = f"t={fmt(s)}: idle", "muted"
        else:
            ready = [m for m in names if arr[m] <= s and m not in r.completion and not in_io(m, s)]
            rest = ", ".join(f"{m} {fmt(cpu_left_at(r, bursts, m, s))}" for m in ready if m != n)
            if prev is None:
                dcap = f"t = {fmt(s)}: {n} is the only ready process, so it runs."
            elif prev == n:
                dcap = f"t = {fmt(s)}: nobody is back from I/O yet, so {n} keeps the CPU."
            elif prev in r.completion:
                dcap = f"t = {fmt(s)}: {prev} finished. Ready: {rest}{', ' if rest else ''}{n} {fmt(cpu_left_at(r, bursts, n, s))}. Least remaining: {n}."
            else:
                dcap = f"t = {fmt(s)}: {n} is back from I/O needing {fmt(cpu_left_at(r, bursts, n, s))}, less than the {fmt(cpu_left_at(r, bursts, prev, s))} that {prev} has left: preempt!"
            status = f"t={fmt(s)}: pick {n}"
            tone = "danger" if (prev is not None and prev != n and prev not in r.completion) else "accent"
        out.append({"caption": dcap, "patches": [
            {"id": "status", "set": {"text": status, "tone": tone}},
            {"id": "cpu", "set": {"bars": [dict(b) for b in shown], "cursor": num(s)}}]})
        if n == "idle":
            shown.append({"from": num(s), "to": num(e), "label": "idle"})
            idle_time += e - s
            rcap = f"The CPU idles {fmt(s)}–{fmt(e)}."
            prev = None
        else:
            if shown and shown[-1]["label"] == n and shown[-1]["to"] == num(s):
                shown[-1] = dict(shown[-1], to=num(e))
            else:
                shown.append({"from": num(s), "to": num(e), "label": n})
            rcap = f"{n} computes {fmt(s)}–{fmt(e)}."
            prev = n
        patches = [
            {"id": "cpu", "set": {"bars": [dict(b) for b in shown], "cursor": num(e)}},
            {"id": "idle", "set": {"label": f"idle so far: {fmt(idle_time + (e - s if n == 'idle' else 0))}", "tone": "warning" if n == "idle" else "muted"}},
        ]
        for m in names:
            patches.append({"id": m, "set": {"bars": [{"from": num(a), "to": num(b), "label": "I/O"} for a, b in io[m] if a < e]}})
        out.append({"caption": rcap, "patches": patches})
    out.append({"caption": final_cap, "patches": [
        {"id": "status", "set": {"text": final_status, "tone": "success"}},
        {"id": "idle", "set": {"label": f"idle total: {fmt(idle_time)} / {fmt(r.makespan)}", "tone": "warning"}}]})
    return out


def srtf_io():
    r = run(make(IOJOBS), "srtf")
    assert r.completion == {"A": 7, "C": 8, "B": 13}
    return io_walk("SRTF when processes do I/O",
                   "A: CPU 2, I/O 3, CPU 2. B: CPU 7. C arrives at 1: CPU 1, I/O 4, CPU 1. Each CPU burst is a new job for SRTF; a process coming back from I/O competes with its new burst, just like an arrival.",
                   IOJOBS, "srtf",
                   f"Completions: A {fmt(r.completion['A'])}, C {fmt(r.completion['C'])}, B {fmt(r.completion['B'])}. The CPU never idled: whenever someone was in I/O, someone else was computing.",
                   "no idle time")


def pyq_2006_cs65():
    jobs = [("P1", 2, [7, 1, 0]), ("P2", 4, [14, 2, 0]), ("P3", 6, [21, 3, 0])]
    r = run(make(jobs), "sjf")
    assert r.makespan == 47 and r.makespan - r.busy() == 5 and round(100 * 5 / 47, 1) == 10.6
    return io_walk("GATE 2006: CPU idle percentage with I/O — 10.6%",
                   "P1, P2, P3 finish their first I/O at 2, 4, 6 and then need CPU bursts 7, 14, 21, followed by final I/O of 1, 2, 3. The scheduler switches only when the running process blocks or finishes. What percentage of the time is the CPU idle?",
                   jobs, "sjf",
                   f"Total time runs to {fmt(r.makespan)} (the last final I/O ends there). Idle = {fmt(r.makespan - r.busy())} units: 0–2 at the start and 44–47 at the end. 5/47 ≈ 10.6% idle (option B).",
                   "idle 5/47 ≈ 10.6%")


# ── 13. GATE 2024: SRTF against non-preemptive SJF ──────────────────────────
def pyq_2024():
    jobs = [("A", 0, 10), ("B", 2, 6), ("C", 4, 3), ("D", 6, 7)]
    rs = srtf(jobs)
    rn = run(make(jobs), "sjf")
    assert rs.avg_waiting == 6 and rn.avg_waiting == F(15, 2)
    T = num(rs.makespan)

    def build(W):
        wide = W > 400
        pad = pad_of(wide)
        gx = pad + (56 if wide else 48)
        els = [
            {"id": "status", "type": "text", "x": (W - pad) if wide else pad, "y": 16 if wide else 13, "text": "start", "anchor": "end" if wide else "start", "size": 13 if wide else 11, "tone": "accent", "weight": "bold"},
            {"id": "la", "type": "text", "x": pad, "y": 62 if wide else 56, "text": "SRTF", "weight": "bold", "size": 13 if wide else 11},
            {"id": "ga", "type": "gantt", "x": gx, "y": 48 if wide else 40, "w": W - gx - pad, "h": 32, "t0": 0, "t1": T, "bars": [], "cursor": 0, "size": 11 if wide else 9},
            {"id": "lb", "type": "text", "x": pad, "y": 126 if wide else 112, "text": "NP-SJF", "weight": "bold", "size": 13 if wide else 11},
            {"id": "gb", "type": "gantt", "x": gx, "y": 112 if wide else 98, "w": W - gx - pad, "h": 32, "t0": 0, "t1": T, "bars": [], "size": 11 if wide else 9},
            {"id": "ch", "type": "chart", "x": pad + (70 if wide else 0), "y": 170 if wide else 152, "w": W - 2 * pad - (140 if wide else 0), "h": 140,
             "bars": [{"label": "SRTF", "value": 0}, {"label": "NP-SJF", "value": 0}], "max": 8, "label": "average waiting time"},
        ]
        return {"title": "GATE 2024: SRTF 6 against non-preemptive SJF 7.5", "height": 330 if wide else 312,
                "intro": "A 0/10, B 2/6, C 4/3, D 6/7 (arrival/burst). The same jobs under SRTF and under non-preemptive SJF; compare the average waiting times.",
                "elements": els, "steps": pyq2024_steps(jobs, rs, rn)}

    return responsive(build)


def pyq2024_steps(jobs, rs, rn):
    out, shown = [], []
    left = {n: F(b) for n, _, b in jobs}
    prev = None
    for s, e, n in [x for x in rs.segments if x[1] > x[0]]:
        if prev is not None and prev != n and prev not in rs.completion:
            out.append({"caption": f"t = {fmt(s)}: preempt — {n} needs {fmt(left[n])}, strictly less than the {fmt(left[prev])} that {prev} has left.",
                        "patches": [{"id": "status", "set": {"text": f"t={fmt(s)}: preempt", "tone": "danger"}}]})
        if shown and shown[-1]["label"] == n and shown[-1]["to"] == num(s):
            shown[-1] = dict(shown[-1], to=num(e))
        else:
            shown.append({"from": num(s), "to": num(e), "label": n})
        left[n] -= e - s
        prev = n
        out.append({"caption": f"SRTF: {n} runs {fmt(s)}–{fmt(e)}.",
                    "patches": [{"id": "ga", "set": {"bars": [dict(b) for b in shown], "cursor": num(e)}},
                                {"id": "status", "set": {"text": f"SRTF {n} {fmt(s)}–{fmt(e)}"}}]})
    shown2 = []
    for s, e, n in [x for x in rn.segments if x[1] > x[0]]:
        shown2.append({"from": num(s), "to": num(e), "label": n})
        out.append({"caption": f"NP-SJF: {n} runs {fmt(s)}–{fmt(e)} (SJF cannot preempt, so the shorter B and C wait behind A's full 10 units).",
                    "patches": [{"id": "gb", "set": {"bars": [dict(b) for b in shown2]}},
                                {"id": "status", "set": {"text": f"SJF {n} {fmt(s)}–{fmt(e)}"}}]})
    out.append({"caption": f"Average waiting: SRTF {fmt(rs.avg_waiting)}, NP-SJF {fmt(rn.avg_waiting)}. GATE 2024's answer (option B): SRTF = 6, NP-SJF = 7.5.",
                "patches": [{"id": "ch", "set": {"bars": [{"label": "SRTF", "value": num(rs.avg_waiting), "tone": "success"}, {"label": "NP-SJF", "value": num(rn.avg_waiting), "tone": "warning"}]}},
                            {"id": "status", "set": {"text": "SRTF 6 < SJF 7.5", "tone": "success"}}]})
    return out


# ── 14. GATE 2006 (CS-6): counting context switches ────────────────────────
def pyq_2006_cs6():
    jobs = [("P1", 0, 10), ("P2", 2, 20), ("P3", 6, 30)]
    r = srtf(jobs)
    assert switches(r.gantt()) == 2
    names = ["P1", "P2", "P3"]
    arr = {"P1": 0, "P2": 2, "P3": 6}
    bt = {"P1": 10, "P2": 20, "P3": 30}
    T = num(r.makespan)

    def build(W):
        wide = W > 400
        pad = pad_of(wide)
        rows = [["", "AT", "BT", "left", "CT"]] + [[n, str(arr[n]), str(bt[n]), "–", ""] for n in names]
        els = [
            {"id": "status", "type": "text", "x": (W - pad) if wide else pad, "y": 16 if wide else 13, "text": "start", "anchor": "end" if wide else "start", "size": 13 if wide else 11, "tone": "accent", "weight": "bold"},
            {"id": "cpu", "type": "box", "x": pad, "y": 32 if wide else 26, "w": 104 if wide else 88, "h": 40 if wide else 34, "label": "CPU: P1", "tone": "accent", "fill": "accent", "size": 13 if wide else 11},
            {"id": "g", "type": "gantt", "x": pad, "y": 84 if wide else 78, "w": W - 2 * pad, "h": 32 if wide else 26, "t0": 0, "t1": T, "bars": [], "cursor": 0, "label": "Gantt chart", "size": 11 if wide else 9},
            {"id": "sw", "type": "box", "x": (pad + 120) if wide else pad, "y": 142 if wide else 130, "w": 170 if wide else 150, "h": 38, "label": "switches: 0", "tone": "muted", "size": 13 if wide else 11},
            {"id": "tb", "type": "table", "x": pad, "y": 196 if wide else 184, "cellW": (W - 2 * pad) // 5, "cellH": 24 if wide else 20, "rows": rows, "header": True, "mono": True},
        ]
        return {"title": "GATE 2006: how many context switches? 2", "height": 332 if wide else 304,
                "intro": "P1 0/10, P2 2/20, P3 6/30 under SRTF. Count the boundaries where the name on the Gantt bar changes; the first dispatch at t = 0 is not counted.",
                "elements": els, "steps": cs6_steps(names, arr, bt)}

    return responsive(build)


def cs6_steps(names, arr, bt):
    out = []
    shown = [{"from": 0, "to": 0, "label": "P1"}]
    left = {n: F(bt[n]) for n in names}
    done = {}
    sw = 0

    def rows_at(t):
        return [["", "AT", "BT", "left", "CT"]] + [[m, str(arr[m]), str(bt[m]), fmt(left[m]) if arr[m] <= t else "–", fmt(done[m]) if m in done else ""] for m in names]

    out.append({"caption": "t = 0: only P1 has arrived, so it starts. The dispatch at t = 0 is not counted as a switch.",
                "patches": [{"id": "g", "set": {"bars": [], "cursor": 0}}, {"id": "tb", "set": {"rows": rows_at(0), "highlight": [[1, 3]]}}]})
    for cut, cap in [(2, "t = 2: P2 arrives needing 20. P1 has 8 left; 20 < 8 is false, so no preemption and no switch."),
                     (6, "t = 6: P3 arrives needing 30. P1 has 4 left; 30 < 4 is false, so again nothing.")]:
        left["P1"] -= cut - (2 if cut == 6 else 0)
        shown[-1] = dict(shown[-1], to=cut)
        out.append({"caption": cap,
                    "patches": [{"id": "g", "set": {"bars": [dict(b) for b in shown], "cursor": cut}}, {"id": "tb", "set": {"rows": rows_at(cut), "highlight": [[1, 3]]}},
                                {"id": "status", "set": {"text": f"t={cut}: no switch"}}]})
    shown[-1] = dict(shown[-1], to=10)
    left["P1"] = 0
    done["P1"] = 10
    out.append({"caption": "P1 runs to 10 and finishes.",
                "patches": [{"id": "g", "set": {"bars": [dict(b) for b in shown], "cursor": 10}}, {"id": "tb", "set": {"rows": rows_at(10), "highlight": [[1, 3], [1, 4]]}}]})
    for n, s, e in [("P2", 10, 30), ("P3", 30, 60)]:
        prev = "P1" if n == "P2" else "P2"
        rest = ", ".join(f"{m} {fmt(left[m])}" for m in names if m in left and m != n and arr[m] <= s)
        out.append({"caption": f"t = {s}: {prev} just finished. Ready: {rest}, {n} {fmt(left[n])}. Least: {n}.",
                    "patches": [{"id": "tb", "set": {"rows": rows_at(s), "highlight": [[names.index(n) + 1, 3]]}},
                                {"id": "status", "set": {"text": f"t={s}: pick {n}"}}]})
        sw += 1
        left[n] -= e - s
        done[n] = e
        shown.append({"from": num(s), "to": num(e), "label": n})
        out.append({"caption": f"{n} runs {s}–{e}; the bar changes {prev} → {n}: that is 1 context switch (now {sw}).",
                    "patches": [{"id": "g", "set": {"bars": [dict(b) for b in shown], "cursor": num(e)}},
                                {"id": "sw", "set": {"label": f"switches: {sw}", "tone": "warning", "fill": "warning"}},
                                {"id": "cpu", "set": {"label": f"CPU: {n}", "tone": "accent", "fill": "accent"}},
                                {"id": "tb", "set": {"rows": rows_at(e), "highlight": [[names.index(n) + 1, 4]]}},
                                {"id": "status", "set": {"text": f"switch {sw}"}}]})
    out.append({"caption": "Two name changes on the bars, so 2 context switches (option B). Counting one per arrival would wrongly give 4.",
                "patches": [{"id": "status", "set": {"text": "answer: 2", "tone": "success"}}, {"id": "sw", "set": {"tone": "success"}}]})
    return out


# ── 15. GATE 1998: where does the unknown x sit in the sorted order? ────────
def pyq_1998():
    base = [("a", 0, 6), ("b", 0, 3), ("c", 0, 5)]
    ranges = [("x ≤ 3", ["x", "b", "c", "a"], 2), ("3 < x ≤ 5", ["b", "x", "c", "a"], 4),
              ("5 < x ≤ 6", ["b", "c", "x", "a"], F(11, 2)), ("x > 6", ["b", "c", "a", "x"], 7)]
    lens = {"a": 6, "b": 3, "c": 5}
    for lo_hi, order, rep in ranges:
        jobs = base + [("x", 0, rep)]
        best = min(best_nonpreemptive(jobs), key=lambda c: c[0])
        assert best[1] == order, (lo_hi, best[1])
    T = 17

    def build(W):
        wide = W > 400
        pad = pad_of(wide)
        rows = [["if", "SJF order", "total WT"]] + [[r[0], ", ".join(r[1]), ""] for r in ranges]
        els = [
            {"id": "tb", "type": "table", "x": pad, "y": 44, "cellW": (150 if wide else 104), "cellH": 26, "rows": rows, "header": True, "mono": True},
            {"id": "g", "type": "gantt", "x": pad, "y": 190 if wide else 200, "w": W - 2 * pad, "h": 36, "t0": 0, "t1": T, "bars": [], "label": "the sorted order for that range"},
        ]
        return {"title": "GATE 1998: where does the unknown burst x go?", "height": 260 if wide else 270,
                "intro": "Four jobs are all ready at 0 with bursts 6, 3, 5 and x. SJF sorts them by burst, so the position of x depends on its size. Work through the four possible ranges.",
                "elements": els, "steps": pyq1998_steps(ranges, lens)}

    return responsive(build)


def pyq1998_steps(ranges, lens):
    out = [{"caption": "All four jobs are present at 0, so SJF simply sorts by burst. Where x lands depends on its value: four ranges.",
            "patches": []}]
    rows = [["if", "SJF order", "total WT"]]
    for lo_hi, order, rep in ranges:
        t, tot = 0, 0
        g = []
        for n in order:
            b = lens.get(n, 3)
            g.append({"from": t, "to": t + b, "label": n, **({"tone": "accent", "fill": "accent"} if n == "x" else {})})
            tot += t
            t += b
        rows.append([lo_hi, ", ".join(order), fmt(tot)])
        out.append({"caption": f"If {lo_hi}: the sorted order is {', '.join(order)}. Each job waits for the bursts before it, so the total waiting is {fmt(tot)}.",
                    "patches": [{"id": "tb", "set": {"rows": [list(r) for r in rows], "highlight": [[len(rows) - 1, 0], [len(rows) - 1, 1], [len(rows) - 1, 2]]}}]})
        out.append({"caption": f"Chart for {lo_hi}: bars in sorted order; x's bar is highlighted wherever it sits.",
                    "patches": [{"id": "g", "set": {"bars": g}}]})
    out.append({"caption": "The four cases: x ≤ 3 puts x first; 3 < x ≤ 5 puts it after b; 5 < x ≤ 6 after c; x > 6 last. GATE 1998 asks exactly for these ranges.",
                "patches": [{"id": "tb", "set": {"highlight": []}}]})
    return out


# ── 16. GATE 2021: minimum average waiting time, all at 0 ───────────────────
def pyq_2021():
    jobs = [("a", 0, 16), ("b", 0, 20), ("c", 0, 10)]
    best = min(best_nonpreemptive(jobs), key=lambda c: c[0])
    assert best[1] == ["c", "a", "b"] and best[0] - 46 == 36
    listed = run(make(jobs), "fcfs")
    assert listed.avg_waiting == F(52, 3)
    T = 46

    def build(W):
        wide = W > 400
        pad = pad_of(wide)
        els = [
            {"id": "status", "type": "text", "x": (W - pad) if wide else pad, "y": 16 if wide else 13, "text": "start", "anchor": "end" if wide else "start", "size": 13 if wide else 11, "tone": "accent", "weight": "bold"},
            {"id": "rq", "type": "queue", "x": pad, "y": 36 if wide else 48, "cell": 56 if wide else 60, "cap": 3, "items": ["c:10", "a:16", "b:20"], "label": "ready queue, shortest first", "mono": True},
            {"id": "g", "type": "gantt", "x": pad, "y": 110 if wide else 150, "w": W - 2 * pad, "h": 34, "t0": 0, "t1": T, "bars": [], "cursor": 0, "label": "Gantt chart", "size": 12 if wide else 10},
            {"id": "ch", "type": "chart", "x": pad + (90 if wide else 0), "y": 170 if wide else 212, "w": W - 2 * pad - (180 if wide else 0), "h": 130,
             "bars": [{"label": "listed a,b,c", "value": 0}, {"label": "sorted c,a,b", "value": 0}], "max": 18, "label": "average waiting"},
        ]
        return {"title": "GATE 2021: the minimum average waiting time is 12", "height": 320 if wide else 350,
                "intro": "Three jobs arrive together at 0 with bursts 16, 20 and 10 (listed as a, b, c). All are present, so SJF's sorted order is optimal. Find the minimum average waiting time.",
                "elements": els, "steps": pyq2021_steps()}

    return responsive(build)


def pyq2021_steps():
    out, shown = [], []
    jobs = [("c", 10), ("a", 16), ("b", 20)]
    t = 0
    q = ["c:10", "a:16", "b:20"]
    out.append({"caption": "As listed (a 16, b 20, c 10), the waits are 0, 16, 36: average 52/3 ≈ 17.3. SJF sorts the queue, so watch the order change.",
                "patches": [{"id": "ch", "set": {"bars": [{"label": "listed a,b,c", "value": num(F(52, 3)), "tone": "danger"}, {"label": "sorted c,a,b", "value": 0}]}},
                            {"id": "rq", "set": {"items": ["a:16", "b:20", "c:10"], "highlight": []}}]})
    for i, (n, b) in enumerate(jobs):
        out.append({"caption": f"t = {t}: the shortest burst in the queue is {n} ({b}), so it goes next.",
                    "patches": [{"id": "rq", "set": {"items": q, "highlight": [0]}}, {"id": "status", "set": {"text": f"t={t}: pick {n}"}}]})
        q = q[1:]
        shown.append({"from": t, "to": t + b, "label": n})
        t += b
        out.append({"caption": f"{n} runs {t - b}–{t}.",
                    "patches": [{"id": "g", "set": {"bars": [dict(x) for x in shown], "cursor": t}}, {"id": "rq", "set": {"items": q, "highlight": []}}]})
    out.append({"caption": "Waits in sorted order: 0, 10, 26; total 36, average 36/3 = 12. The listed order a, b, c gives 0, 16, 36: average 52/3 ≈ 17.3. The minimum is 12 (GATE 2021).",
                "patches": [{"id": "ch", "set": {"bars": [{"label": "listed a,b,c", "value": num(F(52, 3)), "tone": "danger"}, {"label": "sorted c,a,b", "value": 12, "tone": "success"}]}},
                            {"id": "status", "set": {"text": "min avg WT = 12", "tone": "success"}}]})
    return out


# ── 17. GATE 2019: the unknown burst x = 2 ─────────────────────────────────
def pyq_2019():
    def jobs_x(x):
        return [("P1", 0, 3), ("P2", 1, 1), ("P3", 3, 3), ("P4", 4, x)]
    cand = [(x, srtf(jobs_x(x)).avg_waiting) for x in (1, 2, 3, 4)]
    assert [x for x, v in cand if v == 1] == [2]
    jobs = jobs_x(2)
    r = srtf(jobs)
    assert r.avg_waiting == 1

    pre = []
    rows = [["x", "avg WT"]]
    for x, v in cand:
        rows.append([str(x), fmt(v)])
        pre.append({"caption": f"Try x = {x}: run SRTF and compute the average waiting time: {fmt(v)}. Only x = 2 gives the stated average of 1.",
                    "patches": [{"id": "cand", "set": {"rows": [list(r_) for r_ in rows], "highlight": [[len(rows) - 1, 0], [len(rows) - 1, 1]]}}]})

    def extra(W, pad, y):
        wide = W > 400
        return ([{"id": "cand", "type": "table", "x": pad, "y": y, "cellW": 80 if wide else 60, "cellH": 22 if wide else 19,
                  "rows": [["x", "avg WT"]], "header": True, "mono": True}], 5 * (22 if wide else 19))

    return walk("GATE 2019: find the burst x that gives average waiting 1",
                "P1 0/3, P2 1/1, P3 3/3, P4 4/x under SRTF. The average waiting time is 1; find the positive whole number x. First try the candidate values, then run the winner step by step.",
                jobs, "srtf",
                f"With x = 2: waiting times {', '.join(f'{n} {fmt(r.waiting[n])}' for n, _, _ in jobs)}, average {fmt(r.avg_waiting)} = 1. Answer: x = 2.",
                "x = 2, avg WT 1", pre=pre, extra=extra)


# ── 18. Numeric PYQ walkthroughs on the generic stepper ────────────────────
def pyq_2004():
    jobs = [("P1", 0, 5), ("P2", 1, 3), ("P3", 2, 3), ("P4", 4, 1)]
    r = srtf(jobs)
    assert r.avg_turnaround == F(11, 2)
    return walk("GATE 2004: SRTF, average turnaround 5.5",
                "P1 0/5, P2 1/3, P3 2/3, P4 4/1 (arrival/burst) under SRTF. At each arrival the newcomer's burst is compared with the running process's remaining time, not its original burst.",
                jobs, "srtf",
                f"Turnarounds {', '.join(f'{n} {fmt(r.turnaround[n])}' for n, _, _ in jobs)}: average {fmt(r.avg_turnaround)} (option A, 5.50).",
                "avg TAT 5.5")


def pyq_2011():
    jobs = [("P0", 0, 9), ("P1", 1, 4), ("P2", 2, 9)]
    r = srtf(jobs)
    assert r.avg_waiting == 5
    return walk("GATE 2011: SRTF average waiting 5.0 ms",
                "P0 0/9, P1 1/4, P2 2/9 under SRTF, decisions only at arrivals and completions. Watch P1 preempt P0 at t = 1.",
                jobs, "srtf",
                f"Waits {', '.join(f'{n} {fmt(r.waiting[n])}' for n, _, _ in jobs)}: average {fmt(r.avg_waiting)} ms (option A, 5.0).",
                "avg WT 5.0")


def pyq_2014_1():
    jobs = [("A", 0, 6), ("B", 3, 2), ("C", 5, 4), ("D", 7, 6), ("E", 10, 3)]
    r = srtf(jobs)
    assert r.avg_turnaround == F(36, 5)
    return walk("GATE 2014-1: SRTF average turnaround 7.2",
                "A 0/6, B 3/2, C 5/4, D 7/6, E 10/3 under SRTF. Five processes, four preemption checks.",
                jobs, "srtf",
                f"Turnarounds {', '.join(f'{n} {fmt(r.turnaround[n])}' for n, _, _ in jobs)}: average {fmt(r.avg_turnaround)}.",
                "avg TAT 7.2")


def pyq_2014_3():
    jobs = [("P1", 0, 12), ("P2", 2, 4), ("P3", 3, 6), ("P4", 8, 5)]
    r = srtf(jobs)
    assert r.avg_waiting == F(11, 2)
    return walk("GATE 2014-3: SRTF average waiting 5.5",
                "P1 0/12, P2 2/4, P3 3/6, P4 8/5 under SRTF. Note WT = CT − AT − BT, not start − arrival: P1 is preempted and waits more than once.",
                jobs, "srtf",
                f"Waits {', '.join(f'{n} {fmt(r.waiting[n])}' for n, _, _ in jobs)}: average {fmt(r.avg_waiting)}.",
                "avg WT 5.5")


def pyq_2016_2():
    jobs = [("P1", 0, 10), ("P2", 3, 6), ("P3", 7, 1), ("P4", 8, 3)]
    r = srtf(jobs)
    assert r.avg_turnaround == F(33, 4)
    return walk("GATE 2016-2: SRTF average turnaround 8.25",
                "P1 0/10, P2 3/6, P3 7/1, P4 8/3 under SRTF. P3's burst of 1 preempts P2 at t = 7.",
                jobs, "srtf",
                f"Turnarounds {', '.join(f'{n} {fmt(r.turnaround[n])}' for n, _, _ in jobs)}: average {fmt(r.avg_turnaround)}.",
                "avg TAT 8.25")


def pyq_2017():
    jobs = [("P1", 0, 7), ("P2", 3, 3), ("P3", 5, 5), ("P4", 6, 2)]
    r = srtf(jobs)
    assert r.avg_waiting == 3
    return walk("GATE 2017: SRTF average waiting 3",
                "P1 0/7, P2 3/3, P3 5/5, P4 6/2 under SRTF. At t = 6, P4 (2) is not strictly less than P2's remaining 1, so no preemption there.",
                jobs, "srtf",
                f"Waits {', '.join(f'{n} {fmt(r.waiting[n])}' for n, _, _ in jobs)}: average {fmt(r.avg_waiting)}.",
                "avg WT 3")


def pyq_2025():
    jobs = [("P1", 0, 10), ("P2", 1, 13), ("P3", 2, 6), ("P4", 8, 9)]
    r = srtf(jobs)
    assert r.avg_turnaround == 19
    return walk("GATE 2025: SRTF average turnaround 19",
                "P1 0/10, P2 1/13, P3 2/6, P4 8/9 under SRTF. P3 preempts P1 at t = 2; P2, the longest, runs last.",
                jobs, "srtf",
                f"Turnarounds {', '.join(f'{n} {fmt(r.turnaround[n])}' for n, _, _ in jobs)}: average {fmt(r.avg_turnaround)} (option D, 19).",
                "avg TAT 19")


def pyq_2007():
    jobs = [("P1", 0, 20), ("P2", 15, 25), ("P3", 30, 10), ("P4", 45, 15)]
    r = srtf(jobs)
    assert r.waiting["P2"] == 15
    return walk("GATE 2007: P2's waiting time is 15",
                "P1 0/20, P2 15/25, P3 30/10, P4 45/15 under SRTF. At t = 30, P3 (10) is strictly less than P2's remaining 15, so P3 preempts; at t = 45, P4 (15) is not less than P2's remaining 10, so P2 keeps the CPU.",
                jobs, "srtf",
                f"P2 waits {fmt(r.waiting['P2'])} (option B, 15). Both arrivals after t = 0 are checked against remaining time, never the original burst.",
                "P2 waits 15")


SCENES = {
    "os-sjf-gantt": sjf_gantt,
    "os-sjf-exchange": sjf_exchange,
    "os-srtf-steps": srtf_steps_scene,
    "os-srtf-decision": srtf_decision,
    "os-srtf-code": srtf_code,
    "os-sjf-compare": sjf_compare,
    "os-exp-avg": exp_avg_scene2,
    "os-starvation": starvation,
    "os-lrtf-trace": lrtf_trace,
    "os-hrrn-ratios": hrrn_scene,
    "os-inserted-idle": inserted_idle,
    "os-srtf-io": srtf_io,
    "os-sjf-srtf-pyq-1995": pyq_1995,
    "os-sjf-srtf-pyq-1998": pyq_1998,
    "os-sjf-srtf-pyq-2004": pyq_2004,
    "os-sjf-srtf-pyq-2006-cs6": pyq_2006_cs6,
    "os-sjf-srtf-pyq-2006-cs64": pyq_2006_cs64,
    "os-sjf-srtf-pyq-2006-cs65": pyq_2006_cs65,
    "os-sjf-srtf-pyq-2007": pyq_2007,
    "os-sjf-srtf-pyq-2011": pyq_2011,
    "os-sjf-srtf-pyq-2014-1": pyq_2014_1,
    "os-sjf-srtf-pyq-2014-3": pyq_2014_3,
    "os-sjf-srtf-pyq-2015": pyq_2015,
    "os-sjf-srtf-pyq-2016-2": pyq_2016_2,
    "os-sjf-srtf-pyq-2017": pyq_2017,
    "os-sjf-srtf-pyq-2019": pyq_2019,
    "os-sjf-srtf-pyq-2021": pyq_2021,
    "os-sjf-srtf-pyq-2024-2": pyq_2024,
    "os-sjf-srtf-pyq-2025": pyq_2025,
}

if __name__ == "__main__":
    for name, fn in SCENES.items():
        spec = fn()
        assert 8 <= len(spec["steps"]) <= 25, (name, len(spec["steps"]))
        assert spec.get("intro")
        for st in spec["steps"]:
            assert len(st["caption"]) <= 400, (name, len(st["caption"]))
        print(save_viz(name, spec))
