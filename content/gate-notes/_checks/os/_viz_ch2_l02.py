"""Scenes for OS Chapter 2, Lesson 2 (SJF, SRTF, LJF, LRTF, HRRN), generated from schedlib and _sjflib.

    python3 content/gate-notes/_checks/os/_viz_ch2_l02.py --write   # regenerate
    python3 content/gate-notes/_checks/os/_viz_ch2_l02.py           # check they are current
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
ARR = {n: a for n, a, _ in JOBS}
BT = {n: b for n, _, b in JOBS}


def pad_of(wide):
    return 20 if wide else 12


# ── 1. SJF: the ready queue kept sorted by burst ─────────────────────────────
def qitem(n, left=None):
    return f"{n}:{fmt(BT[n] if left is None else left)}"


def sjf_gantt():
    r = run(make(JOBS), "sjf")
    T = num(r.makespan)

    def build(W):
        wide = W > 400
        pad = pad_of(wide)
        rows = [["", "AT", "BT", "start", "end", "wait"]] + [[n, str(ARR[n]), str(BT[n]), "", "", ""] for n in NAMES]
        els = [
            {"id": "cpu", "type": "box", "x": pad, "y": 34, "w": 96 if wide else 84, "h": 48, "label": "CPU idle", "tone": "muted", "size": 14},
            {"id": "rq", "type": "queue", "x": (pad + 140) if wide else pad, "y": 46 if wide else 120, "cell": 58 if wide else 52, "items": [], "cap": 5 if wide else 5, "label": "ready queue, shortest burst first", "mono": True},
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
SWAP_JOBS = [("A", 0, 7), ("B", 0, 3), ("C", 0, 5), ("D", 0, 1)]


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
        out.append({"caption": f"Swap {L[0]} ({L[2]}) and {S[0]} ({S[2]}). Only these two change: {S[0]} no longer waits for {L[0]}, and {L[0]} now waits for {S[0]}. The total drops by {L[2]} − {S[2]} = {d}, to {total_wait(order)}.",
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


# ── 3. SRTF step by step with the remaining-time table ──────────────────────
def srtf_steps_scene():
    r = srtf(JOBS)
    T = num(r.makespan)

    def build(W):
        wide = W > 400
        pad = pad_of(wide)
        rows = [["", "AT", "BT", "left", "done"]] + [[n, str(ARR[n]), str(BT[n]), "–", ""] for n in NAMES]
        els = [
            {"id": "cpu", "type": "box", "x": pad, "y": 34, "w": 120 if wide else 100, "h": 48, "label": "CPU idle", "tone": "muted", "size": 14},
            {"id": "g", "type": "gantt", "x": pad, "y": 130, "w": W - 2 * pad, "h": 40, "t0": 0, "t1": T, "bars": [], "cursor": 0, "label": "Gantt chart"},
            {"id": "tb", "type": "table", "x": pad if wide else 20, "y": 220, "cellW": 100 if wide else 60, "cellH": 26, "rows": rows, "header": True, "mono": True},
        ]
        return {"title": "SRTF: re-decide at every arrival and completion", "height": 400,
                "intro": "The same five processes, now with shortest remaining time first. The table's 'left' column is each process's remaining CPU time. A newcomer takes the CPU only if its burst is strictly less than what the running process has left.",
                "elements": els, "steps": srtf_events(r)}

    return responsive(build)


def srtf_events(r):
    out = []
    left = {n: F(BT[n]) for n in NAMES}
    done = {}
    shown = []
    segs = [s for s in r.segments if s[1] > s[0]]
    prev = None
    for s, e, n in segs:
        arrivals = [m for m in NAMES if ARR[m] == s and m != n]
        present = [m for m in NAMES if ARR[m] <= s and m not in done]
        tone = "accent"
        if prev is None:
            why = f"t = {fmt(s)}: only {n} is here, so it runs."
        elif prev == n:
            why = (f"t = {fmt(s)}: arrive {', '.join(f'{m} ({fmt(BT[m])})' for m in arrivals)}. {n} has {fmt(left[n])} left, and "
                   f"{'no newcomer is' if len(arrivals) != 1 else 'the newcomer is not'} strictly shorter, so {n} keeps the CPU.")
        elif prev in done:
            cands = ", ".join(f"{m} {fmt(left[m])}" for m in present)
            why = f"t = {fmt(s)}: {prev} finished. Remaining times: {cands}. Pick the least: {n}."
        else:
            tone = "danger"
            why = f"t = {fmt(s)}: preempt! {n} arrives needing {fmt(BT[n])}, strictly less than the {fmt(left[prev])} that {prev} still needs. {prev} goes back to the ready queue."
        if shown and shown[-1]["label"] == n and shown[-1]["to"] == num(s):
            shown[-1] = dict(shown[-1], to=num(e))
        else:
            shown.append({"from": num(s), "to": num(e), "label": n})
        left[n] -= e - s
        if left[n] == 0:
            done[n] = e
        rows = [["", "AT", "BT", "left", "done"]] + [[m, str(ARR[m]), str(BT[m]), fmt(left[m]) if ARR[m] <= e else "–", fmt(done[m]) if m in done else ""] for m in NAMES]
        i = NAMES.index(n) + 1
        out.append({
            "caption": why + f" It runs to {fmt(e)}" + (", and finishes." if left[n] == 0 else f" (next event), leaving {fmt(left[n])}."),
            "patches": [
                {"id": "cpu", "set": {"label": f"CPU: {n}", "tone": tone, "fill": tone}},
                {"id": "g", "set": {"bars": [dict(b) for b in shown], "cursor": num(e)}},
                {"id": "tb", "set": {"rows": rows, "highlight": [[i, 3]] + ([[i, 4]] if n in done else [])}},
            ],
        })
        prev = n
    out.append({
        "caption": f"All done at {fmt(r.makespan)}. Waiting = done − AT − BT: {', '.join(f'{n} {fmt(r.waiting[n])}' for n in NAMES)}; average {fmt(r.avg_waiting)}, below SJF's {fmt(run(make(JOBS), 'sjf').avg_waiting)}. Context switches after the first dispatch: {switches(r.gantt())}.",
        "patches": [{"id": "cpu", "set": {"label": "CPU idle", "tone": "muted", "fill": "none"}}, {"id": "tb", "set": {"highlight": [[i, 4] for i in range(1, 6)]}}],
    })
    return out


# ── 4. FCFS, SJF, SRTF and HRRN on the same jobs ────────────────────────────
ALGOS = [("fcfs", "FCFS"), ("sjf", "SJF"), ("srtf", "SRTF"), ("hrrn", "HRRN")]


def compare():
    rs = {a: (srtf(JOBS) if a == "srtf" else run(make(JOBS), a)) for a, _ in ALGOS}
    T = num(max(r.makespan for r in rs.values()))

    def build(W):
        wide = W > 400
        pad = pad_of(wide)
        x0 = pad + (54 if wide else 44)
        els = []
        for k, (a, lab) in enumerate(ALGOS):
            y = 30 + k * 62
            els.append({"id": f"l{a}", "type": "text", "x": pad, "y": y + 16, "text": lab, "anchor": "start", "weight": "bold", "size": 13 if wide else 11})
            els.append({"id": f"g{a}", "type": "gantt", "x": x0, "y": y, "w": W - x0 - pad, "h": 30, "t0": 0, "t1": T, "bars": [], "size": 12 if wide else 10})
        els.append({"id": "ch", "type": "chart", "x": pad + (60 if wide else 0), "y": 290, "w": W - 2 * pad - (120 if wide else 0), "h": 180,
                    "bars": [{"label": lab, "value": 0} for _, lab in ALGOS], "max": 10, "label": "average waiting time"})
        return {"title": "Same five jobs, four policies", "height": 490,
                "intro": "The running example under FCFS, SJF, SRTF and HRRN. Every chart ends at the same time (the work is the same); only the order changes, and with it the waiting.",
                "elements": els, "steps": compare_steps(rs)}

    return responsive(build)


def compare_steps(rs):
    out, vals = [], {}
    notes = {
        "fcfs": "FCFS serves in arrival order, so long P2 (8) runs early and everyone behind it waits.",
        "sjf": "SJF cannot stop P1, but from then on it always picks the shortest waiting burst.",
        "srtf": "SRTF also stops P1 at t = 2 for the shorter P3, so short jobs barely wait.",
        "hrrn": "HRRN lets long P2 go before P5 because P2 has waited longer: a little worse on average, but fairer.",
    }
    tone = {"fcfs": "danger", "sjf": "info", "srtf": "success", "hrrn": "warning"}
    for a, lab in ALGOS:
        r = rs[a]
        vals[a] = r.avg_waiting
        out.append({"caption": f"{lab}: average waiting {fmt(r.avg_waiting)}. {notes[a]}",
                    "patches": [{"id": f"g{a}", "set": {"bars": bars(r.gantt())}}, {"id": f"l{a}", "set": {"tone": "accent"}},
                                {"id": "ch", "set": {"bars": [{"label": l, "value": num(vals[x]) if x in vals else 0, **({"tone": tone[x]} if x in vals else {})} for x, l in ALGOS]}}]
                    + ([{"id": f"l{ALGOS[ALGOS.index((a, lab)) - 1][0]}", "set": {"tone": "ink"}}] if a != "fcfs" else [])})
    out.append({"caption": f"Ranking: SRTF {fmt(vals['srtf'])} < SJF {fmt(vals['sjf'])} < HRRN {fmt(vals['hrrn'])} < FCFS {fmt(vals['fcfs'])}. Preempting for shorter work gives the least waiting; HRRN trades a little of it for fairness to long jobs.",
                "patches": [{"id": "lhrrn", "set": {"tone": "ink"}}]})
    return out


# ── 5. Exponential averaging ────────────────────────────────────────────────
TAU0, ALPHA, ACTUAL = 8, F(1, 2), [4, 6, 10, 10, 3, 5]


def exp_avg_scene2():
    """Exponential averaging with every polyline segment as its own element (layout-free steps)."""
    taus = exp_avg(TAU0, ALPHA, ACTUAL)
    n = len(ACTUAL)
    YMAX = 12

    def build(W):
        wide = W > 400
        pad = pad_of(wide)
        ox, oy, ph = pad + 26, 200, 160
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
        els.append({"id": "kt", "type": "text", "x": W - pad, "y": 18, "text": "orange: predicted τ · blue rings: actual t", "anchor": "end", "size": 11, "tone": "muted"})
        rows = [["n"] + [str(i) for i in range(n + 1)], ["t"] + [""] * (n + 1), ["τ"] + [fmt(taus[0])] + [""] * n]
        els.append({"id": "tb", "type": "table", "x": pad if wide else 6, "y": 236, "cellW": 70 if wide else 40, "cellH": 26, "rows": rows, "header": True, "mono": True})
        return {"title": "Predicting the next burst: exponential averaging", "height": 330,
                "intro": "A burst's length is unknown until it has run, so the scheduler predicts it: τ(n+1) = α·t(n) + (1 − α)·τ(n), here with α = 0.5 and a first guess τ(0) = 8. Blue rings are the bursts that really happened; the orange line is the prediction.",
                "elements": els, "steps": exp_steps(taus)}

    return responsive(build)


def exp_steps(taus):
    out = []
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
                "patches": [{"id": "tb", "set": {"highlight": []}}]})
    return out


# ── 6. Starvation under SRTF ────────────────────────────────────────────────
STARVE = [("L", 0, 10)] + [(f"S{i}", 2 * i - 1, 2) for i in range(1, 7)]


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


# ── 7. LRTF unit by unit ────────────────────────────────────────────────────
LRTF = [("P0", 0, 2), ("P1", 0, 5), ("P2", 0, 6)]


def lrtf_scene():
    g, comp = tick_run(LRTF, "lrtf", keep_on_tie=False)
    T = num(max(comp.values()))

    def build(W):
        wide = W > 400
        pad = pad_of(wide)
        rows = [["", "left", "done"]] + [[n, str(b), ""] for n, _, b in LRTF]
        return {"title": "LRTF: the job with the MOST time left runs", "height": 300,
                "intro": "Three processes arrive at 0 with bursts 2, 5 and 6. Longest remaining time first re-decides after every unit; ties go to the lower process id.",
                "elements": [
                    {"id": "g", "type": "gantt", "x": pad, "y": 40, "w": W - 2 * pad, "h": 40, "t0": 0, "t1": T, "bars": [], "cursor": 0, "size": 12 if wide else 10},
                    {"id": "tb", "type": "table", "x": (W - 3 * (90 if wide else 70)) / 2, "y": 140, "cellW": 90 if wide else 70, "cellH": 28, "rows": rows, "header": True, "mono": True},
                ],
                "steps": lrtf_steps(g, comp)}

    return responsive(build)


def lrtf_steps(g, comp):
    left = {n: F(b) for n, _, b in LRTF}
    shown, out = [], []
    for s, e, n in g:
        before = {m: left[m] for m in left}
        left[n] -= e - s
        top = max(before.values())
        tied = [m for m in before if before[m] == top]
        why = (f"Most left: {n} with {fmt(before[n])}." if len(tied) == 1
               else f"Tie at {fmt(top)} between {', '.join(tied)}: the lower id, {n}, runs.")
        shown.append({"from": num(s), "to": num(e), "label": n})
        rows = [["", "left", "done"]] + [[m, fmt(left[m]), fmt(comp[m]) if left[m] == 0 else ""] for m, _, _ in LRTF]
        i = [m for m, _, _ in LRTF].index(n) + 1
        out.append({"caption": f"t = {fmt(s)}: {why} It runs one unit." + (f" {n} finishes at {fmt(e)}." if left[n] == 0 else ""),
                    "patches": [{"id": "g", "set": {"bars": [dict(b) for b in shown], "cursor": num(e)}}, {"id": "tb", "set": {"rows": rows, "highlight": [[i, 1]]}}]})
    avg_tat = F(sum(comp.values()), len(comp))
    out.append({"caption": f"Completions {', '.join(f'{m} {fmt(comp[m])}' for m, _, _ in LRTF)}. All arrived at 0, so turnaround = completion, average {fmt(avg_tat)}. LRTF drags every job to the very end: all finish within one unit of each other.",
                "patches": [{"id": "tb", "set": {"highlight": [[k, 2] for k in range(1, 4)]}}]})
    return out


# ── 8. HRRN: the response ratios ────────────────────────────────────────────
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
        shown.append({"from": num(t), "to": num(e), "label": n})
        if len(rows_) == 1:
            cap = f"t = {fmt(t)}: only {n} is waiting, so it runs, {fmt(t)} to {fmt(e)}."
        else:
            cap = f"t = {fmt(t)}: ratios {', '.join(f'{m} {ratio_txt(q)}' for m, _, _, q in rows_)}. Highest: {n}, which runs {fmt(t)}–{fmt(e)}."
        if n == "P2":
            cap += " P2 is the longest job, but it has waited 10 units, so its ratio now beats P5's: waiting is how HRRN stops starvation."
        out.append({"caption": cap, "patches": [{"id": "g", "set": {"bars": [dict(b) for b in shown], "cursor": num(e)}}, {"id": "tb", "set": {"rows": rows, "highlight": hi}}]})
    out.append({"caption": f"Average waiting {fmt(r.avg_waiting)}: between SJF ({fmt(run(make(JOBS), 'sjf').avg_waiting)}) and FCFS ({fmt(run(make(JOBS), 'fcfs').avg_waiting)}). Short jobs still go early, but no job can be passed over for ever.",
                "patches": [{"id": "tb", "set": {"highlight": []}}]})
    return out


# ── 9. Inserted idle time ───────────────────────────────────────────────────
IDLE = [("J1", 0, 6), ("J2", F(1, 2), 4), ("J3", 1, 1)]


def idle_scene():
    greedy = run(make(IDLE), "sjf")
    best = best_nonpreemptive(IDLE)[0]
    pre = srtf(IDLE)
    T = num(max(best[2][-1][1], greedy.makespan))
    g_tat = greedy.avg_turnaround
    b_tat = best[0] / 3

    def build(W):
        wide = W > 400
        pad = pad_of(wide)
        return {"title": "Sometimes the best non-preemptive schedule waits on purpose", "height": 470,
                "intro": "J1 (6 units) arrives at 0, J2 (4) at 0.5 and J3 (1) at 1. No preemption is allowed. Is it right to start J1 at once?",
                "elements": [
                    {"id": "ga", "type": "gantt", "x": pad, "y": 40, "w": W - 2 * pad, "h": 34, "t0": 0, "t1": T, "bars": [], "label": "start at once (SJF)", "size": 12 if wide else 10},
                    {"id": "gb", "type": "gantt", "x": pad, "y": 124, "w": W - 2 * pad, "h": 34, "t0": 0, "t1": T, "bars": [], "label": "idle 1 unit, then shortest first", "size": 12 if wide else 10},
                    {"id": "gc", "type": "gantt", "x": pad, "y": 208, "w": W - 2 * pad, "h": 34, "t0": 0, "t1": T, "bars": [], "label": "SRTF (if preemption were allowed)", "size": 12 if wide else 10},
                    {"id": "ch", "type": "chart", "x": pad + (80 if wide else 0), "y": 280, "w": W - 2 * pad - (160 if wide else 0), "h": 170,
                     "bars": [{"label": "at once", "value": 0}, {"label": "idle first", "value": 0}, {"label": "SRTF", "value": 0}], "max": 8, "label": "average turnaround"},
                ],
                "steps": [
                    {"caption": f"Start J1 at 0: it holds the CPU until 6. J3 then runs 6–7 and J2 7–11. Turnarounds {', '.join(fmt(greedy.turnaround[n]) for n, _, _ in IDLE)}: average {fmt(g_tat)}.",
                     "patches": [{"id": "ga", "set": {"bars": bars(greedy.gantt(), {"J1": "danger"})}}, {"id": "ch", "set": {"bars": [{"label": "at once", "value": num(g_tat), "tone": "danger"}, {"label": "idle first", "value": 0}, {"label": "SRTF", "value": 0}]}}]},
                    {"caption": f"Idle: keep the CPU free until J3 arrives at 1, then run J3, J2, J1. Waiting 1 unit on purpose saves J3 and J2 from sitting behind J1. Average turnaround {b_tat.numerator}/{b_tat.denominator}, about {float(b_tat):.2f}.",
                     "patches": [{"id": "gb", "set": {"bars": bars(best[2], {"J1": "danger"})}}, {"id": "ch", "set": {"bars": [{"label": "at once", "value": num(g_tat), "tone": "danger"}, {"label": "idle first", "value": num(round(b_tat, 2)), "tone": "success"}, {"label": "SRTF", "value": 0}]}}]},
                    {"caption": f"With preemption the CPU need not idle: SRTF starts J1, switches to the shorter jobs as they arrive, and gets about {float(pre.avg_turnaround):.2f}. Inserted idle time is the non-preemptive way to wait for a short job that is about to arrive.",
                     "patches": [{"id": "gc", "set": {"bars": bars(pre.gantt(), {"J1": "danger"})}}, {"id": "ch", "set": {"bars": [{"label": "at once", "value": num(g_tat), "tone": "danger"}, {"label": "idle first", "value": num(round(b_tat, 2)), "tone": "success"}, {"label": "SRTF", "value": num(round(pre.avg_turnaround, 2)), "tone": "info"}]}}]},
                ]}

    return responsive(build)


# ── 10. SRTF with I/O bursts ────────────────────────────────────────────────
IOJOBS = [("A", 0, [2, 3, 2]), ("B", 0, [7]), ("C", 1, [1, 4, 1])]


def io_scene():
    r = run(make(IOJOBS), "srtf")
    T = num(r.makespan)
    io = {}
    for name, _, b in IOJOBS:
        mine = []
        k = 0
        runs = [(s, e) for s, e, l in r.gantt() if l == name]
        # the end of each CPU burst: accumulate run time until it reaches the burst length
        acc, ends = F(0), []
        need = b[0::2]
        for s, e in runs:
            acc += e - s
            if acc == need[k]:
                ends.append(e)
                acc, k = F(0), k + 1
        io[name] = [(e, e + x) for e, x in zip(ends, b[1::2])]

    def build(W):
        wide = W > 400
        pad = pad_of(wide)
        x0 = pad + (64 if wide else 48)
        w = W - x0 - pad
        rowsdef = [("cpu", "CPU", 40), ("ioA", "A I/O", 110), ("ioC", "C I/O", 170)]
        els = []
        for i, l, y in rowsdef:
            els.append({"id": "l" + i, "type": "text", "x": pad, "y": y + 15, "text": l, "anchor": "start", "weight": "bold", "size": 13 if wide else 11})
            el = {"id": i, "type": "gantt", "x": x0, "y": y, "w": w, "h": 30, "t0": 0, "t1": T, "bars": [], "size": 12 if wide else 10}
            if i != "cpu":
                el["tone"] = "info"
                el["fill"] = "info"
            else:
                el["cursor"] = 0
            els.append(el)
        return {"title": "SRTF when processes do I/O", "height": 240,
                "intro": "A: CPU 2, I/O 3, CPU 2. B: CPU 7. C arrives at 1: CPU 1, I/O 4, CPU 1. Each CPU burst is a new job for SRTF; a process coming back from I/O competes with its new burst, just like an arrival.",
                "elements": els, "steps": io_steps(r, io)}

    return responsive(build)


def io_steps(r, io):
    caps = {
        0: "t = 0: A (2) and B (7) are ready. A is shorter and runs. At 1, C arrives needing 1, which is not strictly less than A's 1 left, so A continues.",
        2: "t = 2: A leaves for 3 units of I/O. Ready: B 7, C 1. C runs and finishes its first burst at 3, then starts 4 units of I/O.",
        3: "t = 3: only B is ready, so B runs.",
        5: "t = 5: A comes back from I/O with a 2-unit burst. B still has 5 left, and 2 < 5: preempt! A runs 5–7 and finishes.",
        7: "t = 7: C is back with 1 unit, B has 5: C runs 7–8 and finishes.",
        8: "t = 8: only B is left; it finishes at 13. The CPU never idled: I/O of one process always overlapped another's computing.",
    }
    out, shown = [], []
    for s, e, n in r.gantt():
        shown.append({"from": num(s), "to": num(e), "label": n})
        patches = [{"id": "cpu", "set": {"bars": [dict(b) for b in shown], "cursor": num(e)}}]
        for name, key in (("A", "ioA"), ("C", "ioC")):
            patches.append({"id": key, "set": {"bars": [{"from": num(a), "to": num(b), "label": "I/O"} for a, b in io[name] if a <= s]}})
        out.append({"caption": caps[int(s)], "patches": patches})
    return out


SCENES = {
    "os-sjf-gantt": sjf_gantt,
    "os-sjf-exchange": sjf_exchange,
    "os-srtf-steps": srtf_steps_scene,
    "os-sjf-compare": compare,
    "os-exp-avg": exp_avg_scene2,
    "os-starvation": starvation,
    "os-lrtf-trace": lrtf_scene,
    "os-hrrn-ratios": hrrn_scene,
    "os-inserted-idle": idle_scene,
    "os-srtf-io": io_scene,
}

if __name__ == "__main__":
    for name, fn in SCENES.items():
        print(save_viz(name, fn()))
