"""Scenes for OS Chapter 2, Lesson 3 (round robin), generated from schedlib and _rrlib.

    python3 content/gate-notes/_checks/os/_viz_ch2_l03.py --write   # regenerate
    python3 content/gate-notes/_checks/os/_viz_ch2_l03.py           # check they are current
"""
import sys
import pathlib
from fractions import Fraction

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from schedlib import make, run, save_viz, fmt  # noqa: E402
from _vizkit import responsive, num, bars  # noqa: E402
from _rrlib import rr, switches, pairs  # noqa: E402

# Lesson 1's running example, now under round robin.
JOBS = [("P1", 0, 5), ("P2", 1, 3), ("P3", 2, 8), ("P4", 4, 2)]
Q = 2


def pct(x):
    return num(round(100 * x, 1))


def seq(names):
    return ", ".join(names) if names else "nobody"


# ── 1. The RR Gantt chart, quantum by quantum ───────────────────────────────
def rr_gantt():
    r = rr(JOBS, Q)
    assert r.gantt() == run(make(JOBS), "rr", quantum=Q).gantt()
    T = num(max(r.completion.values()))
    names = [n for n, _, _ in JOBS]
    arr = {n: a for n, a, _ in JOBS}
    bt = {n: b for n, _, b in JOBS}

    def build(W):
        wide = W > 400
        pad = 20 if wide else 14
        rows = [["", "AT", "BT", "left", "CT"]] + [[n, str(arr[n]), str(bt[n]), str(bt[n]), ""] for n in names]
        els = [
            {"id": "cpu", "type": "box", "x": pad, "y": 34, "w": 104 if wide else 96, "h": 46, "label": "CPU idle", "tone": "muted", "size": 14},
            {"id": "timer", "type": "box", "x": pad + (120 if wide else 106), "y": 34, "w": 130 if wide else 120, "h": 46, "label": f"timer: q = {Q}", "tone": "muted", "size": 13},
            {"id": "rq", "type": "queue", "x": 320 if wide else pad, "y": 46 if wide else 124, "cell": 46 if wide else 44, "items": [], "cap": 5, "label": "ready queue (front on the left)", "mono": True},
            {"id": "g", "type": "gantt", "x": pad, "y": 150 if wide else 214, "w": W - 2 * pad, "h": 40, "t0": 0, "t1": T, "bars": [], "cursor": 0, "label": f"Gantt chart (q = {Q})"},
            {"id": "tb", "type": "table", "x": pad if wide else 20, "y": 240 if wide else 298, "cellW": 92 if wide else 60, "cellH": 26, "rows": rows, "header": True, "mono": True},
        ]
        return {"title": "Round robin: the queue turns once per quantum", "height": 400 if wide else 450,
                "intro": f"Lesson 1's four processes again: P1 at 0 (burst 5), P2 at 1 (3), P3 at 2 (8), P4 at 4 (2). Round robin with quantum q = {Q}: take the front of the queue, run it for at most {Q}, and if it is not finished, send it to the back.",
                "elements": els, "steps": gantt_steps(r, rows, names)}

    return responsive(build)


def gantt_steps(r, rows, names):
    out, shown = [], []
    rows = [list(x) for x in rows]
    for s in r.slices:
        i = names.index(s.name) + 1
        took = s.end - s.start
        out.append({
            "caption": f"t = {fmt(s.start)}: the dispatcher takes the front of the queue, {s.name}, and sets the timer to {Q}. {s.name} has {fmt(s.left + took)} left. Still waiting: {seq(s.before)}.",
            "patches": [
                {"id": "cpu", "set": {"label": f"CPU: {s.name}", "tone": "accent", "fill": "accent"}},
                {"id": "timer", "set": {"label": f"timer: {Q} left", "tone": "accent", "fill": "none"}},
                {"id": "rq", "set": {"items": list(s.before), "highlight": []}},
                {"id": "g", "set": {"cursor": num(s.start)}},
                {"id": "tb", "set": {"highlight": [[i, 0], [i, 3]]}},
            ],
        })
        shown.append({"from": num(s.start), "to": num(s.end), "label": s.name})
        rows[i][3] = fmt(s.left)
        if s.why == "done":
            rows[i][4] = fmt(s.end)
        came = [m for m in s.arrived]
        tie = [m for m in came if r.arrival[m] == s.end]
        if s.why == "done":
            what = f"{s.name} finishes its burst at {fmt(s.end)} after only {fmt(took)} of its quantum" if took < Q else f"{s.name} finishes exactly as the quantum ends, at {fmt(s.end)}"
            what += ": it leaves the system and the unused time is not carried over."
            timer = "burst done" if took < Q else "done at 0"
            tone = "success"
        else:
            what = f"The timer reaches 0 at {fmt(s.end)}: {s.name} is preempted with {fmt(s.left)} left and goes to the back of the queue."
            if tie:
                what += f" {seq(tie)} arrived at this same instant and joins first, so {s.name} queues behind {'it' if len(tie) == 1 else 'them'}."
            timer = "expired"
            tone = "warning"
        if came and not tie:
            what += f" Meanwhile {seq(came)} arrived and joined the back."
        elif came and len(came) > len(tie):
            what += f" Earlier in the slice {seq([m for m in came if m not in tie])} arrived."
        hi = [len(s.after) - 1] if s.why == "expire" else []
        out.append({
            "caption": what + f" Queue now: {seq(s.after)}.",
            "patches": [
                {"id": "timer", "set": {"label": f"timer: {timer}", "tone": tone}},
                {"id": "cpu", "set": {"label": "CPU: switching", "tone": "muted", "fill": "none"}},
                {"id": "rq", "set": {"items": list(s.after), "highlight": hi}},
                {"id": "g", "set": {"bars": [dict(b) for b in shown], "cursor": num(s.end)}},
                {"id": "tb", "set": {"rows": [list(x) for x in rows], "highlight": [[i, 3]] + ([[i, 4]] if s.why == "done" else [])}},
            ],
        })
    tat = r.avg("turnaround")
    out.append({
        "caption": f"All done at {fmt(max(r.completion.values()))}. Turnaround times {', '.join(fmt(r.turnaround(n)) for n in names)}: average {fmt(tat)}. Average waiting {fmt(r.avg('waiting'))}, average response {fmt(r.avg('response'))}. FCFS on the same jobs gave turnaround 10 and response 5.5: round robin answers much sooner but finishes later on average.",
        "patches": [
            {"id": "cpu", "set": {"label": "CPU idle", "tone": "muted", "fill": "none"}},
            {"id": "timer", "set": {"label": f"timer: q = {Q}", "tone": "muted"}},
            {"id": "tb", "set": {"highlight": [[i, 4] for i in range(1, len(names) + 1)]}},
        ],
    })
    return out


# ── 2. The same-instant rule: two conventions ───────────────────────────────
def state_at(r, t):
    """(running or None, ready queue) at checkpoint t, read from the recorded slices."""
    for s in r.slices:
        if s.end == t:
            return None, list(s.after)
        if s.start < t < s.end:
            return s.name, list(s.before) + [m for m in s.arrived if r.arrival[m] <= t]
    return None, []


def events_between(r, lo, hi, name_new):
    out = []
    for s in r.slices:
        if lo < s.end <= hi:
            tie = [m for m in s.arrived if r.arrival[m] == s.end]
            if s.why == "done":
                out.append(f"{s.name} finishes at {fmt(s.end)}")
            elif tie:
                out.append(f"at {fmt(s.end)} {s.name} expires as {seq(tie)} arrives: {name_new(s.name, tie)}")
            else:
                out.append(f"{s.name} expires at {fmt(s.end)}")
    return "; ".join(out) if out else "no event"


def tie_rule():
    a = rr(JOBS, Q, "arrival-first")
    b = rr(JOBS, Q, "preempted-first")
    T = num(max(a.completion.values()))
    checkpoints = [Fraction(x) for x in (2, 4, 6, 8, 10, 12, 14, 18)]

    def clip(r, t):
        out = []
        for g0, g1, l in r.gantt():
            if g0 < t:
                out.append({"from": num(g0), "to": num(min(g1, t)), "label": l})
        return out

    def build(W):
        wide = W > 400
        pad = 20 if wide else 14
        els = [
            {"id": "ga", "type": "gantt", "x": pad, "y": 40, "w": W - 2 * pad, "h": 34, "t0": 0, "t1": T, "bars": [], "cursor": 0, "label": "newcomer first (GATE's usual rule)"},
            {"id": "qa", "type": "queue", "x": pad, "y": 124, "cell": 40 if wide else 38, "items": [], "cap": 4, "label": "queue", "mono": True},
            {"id": "gb", "type": "gantt", "x": pad, "y": 226, "w": W - 2 * pad, "h": 34, "t0": 0, "t1": T, "bars": [], "cursor": 0, "label": "preempted process first"},
            {"id": "qb", "type": "queue", "x": pad, "y": 310, "cell": 40 if wide else 38, "items": [], "cap": 4, "label": "queue", "mono": True},
            {"id": "note", "type": "text", "x": W - pad if wide else pad, "y": 150 if wide else 392, "text": "", "anchor": "end" if wide else "start", "size": 13 if wide else 12},
            {"id": "dtx", "type": "text", "x": 490, "y": 352, "text": "both events fire at the same instant t", "anchor": "middle", "size": 12, "only": "wide"},
            {"id": "n1", "type": "node", "cx": 405, "cy": 392, "r": 24, "label": "timer fires", "size": 11, "only": "wide"},
            {"id": "n2", "type": "node", "cx": 575, "cy": 392, "r": 24, "label": "arrival", "size": 11, "only": "wide"},
            {"id": "n3", "type": "node", "cx": 490, "cy": 444, "r": 24, "label": "join tail", "size": 11, "only": "wide"},
            {"id": "a1", "type": "arrow", "from": "n2", "to": "n3", "label": "first (GATE)", "tone": "accent", "only": "wide"},
            {"id": "a2", "type": "arrow", "from": "n1", "to": "n3", "label": "second", "tone": "muted", "only": "wide"},
        ]
        return {"title": "Two processes reach the queue at the same instant", "height": 490 if wide else 410,
                "intro": f"Same jobs, q = {Q}. At t = 2 P1's quantum expires at the very instant P3 arrives; at t = 4 P2's expires as P4 arrives. Top: the newcomer joins first. Bottom: the preempted process goes back first.",
                "elements": els, "steps": tie_steps(a, b, checkpoints, clip)}

    return responsive(build)


def tie_steps(a, b, checkpoints, clip):
    out, prev = [], Fraction(-1)
    for t in checkpoints:
        ra, qa = state_at(a, t)
        rb, qb = state_at(b, t)
        ea = events_between(a, prev, t, lambda n, tie: f"{seq(tie)} joins ahead of {n}")
        eb = events_between(b, prev, t, lambda n, tie: f"{n} goes back ahead of {seq(tie)}")
        patches = [
            {"id": "ga", "set": {"bars": clip(a, t), "cursor": num(t)}},
            {"id": "gb", "set": {"bars": clip(b, t), "cursor": num(t)}},
            {"id": "qa", "set": {"items": qa}},
            {"id": "qb", "set": {"items": qb}},
        ]
        if t == 2:
            patches += [
                {"id": "a1", "set": {"tone": "accent", "label": "first (GATE)"}},
                {"id": "a2", "set": {"tone": "muted", "label": "second"}},
                {"id": "n2", "set": {"tone": "accent", "fill": "accent"}},
                {"id": "n1", "set": {"tone": "warning"}},
            ]
        out.append({
            "caption": f"Up to t = {fmt(t)}. Top: {ea}. Bottom: {eb}." + (" At this instant both events fire: the diagram shows who joins the tail first." if t == 2 else ""),
            "patches": patches,
        })
        prev = t
    out.append({
        "caption": f"Both finish at 18, but the order differs. Average turnaround: top {fmt(a.avg('turnaround'))}, bottom {fmt(b.avg('turnaround'))}; average waiting {fmt(a.avg('waiting'))} against {fmt(b.avg('waiting'))}. The convention changes the answer, so read the question: GATE normally means the top one.",
        "patches": [{"id": "note", "set": {"text": f"avg TAT {fmt(a.avg('turnaround'))} vs {fmt(b.avg('turnaround'))}"}}],
    })
    return out


# ── 3. Response-time bound with switching cost ──────────────────────────────
BOUND = [("P1", 0, 6), ("P2", 0, 6), ("P3", 0, 6), ("P4", 0, 6)]
BQ, BS = 3, 1


def response_bound():
    r = run(make(BOUND), "rr", quantum=BQ, cs=BS)
    g = r.gantt()
    T = num(r.makespan)
    p1 = [(s, e) for s, e, l in g if l == "P1"]
    gap0, gap1 = p1[0][1], p1[1][0]
    n = len(BOUND)
    assert gap1 - gap0 == (n - 1) * BQ + n * BS
    first_round = [x for x in g if x[0] < gap1 + BQ]  # through P1's second turn

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        return {"title": "How long until a process runs again?", "height": 350 if wide else 360,
                "intro": f"Four CPU-bound processes, each needing 6, all ready at 0. Quantum q = {BQ}, and every switch between processes costs s = {BS} (orange). Follow P1: how long is it away from the CPU?",
                "elements": [
                    {"id": "rq", "type": "queue", "x": pad, "y": 30, "cell": 38, "items": ["P1", "P2", "P3", "P4"], "cap": 4, "label": "ready queue", "mono": True},
                    {"id": "g", "type": "gantt", "x": pad, "y": 96, "w": W - 2 * pad, "h": 36, "t0": 0, "t1": T, "bars": [], "cursor": 0, "label": "CPU"},
                    {"id": "gap", "type": "gantt", "x": pad, "y": 176, "w": W - 2 * pad, "h": 26, "t0": 0, "t1": T, "bars": [], "label": "P1 is away from the CPU"},
                    {"id": "f1", "type": "text", "x": W / 2, "y": 244, "text": "", "anchor": "middle", "size": 13 if wide else 11},
                    {"id": "f2", "type": "text", "x": W / 2, "y": 272, "text": "", "anchor": "middle", "size": 13 if wide else 11},
                    {"id": "f3", "type": "text", "x": W / 2, "y": 300 if wide else 306, "text": "", "anchor": "middle", "size": 13 if wide else 11},
                ],
                "steps": bound_steps(r, g, first_round, n, gap0, gap1, T)}

    return responsive(build)


def bound_steps(r, g, first_round, n, gap0, gap1, T):
    out, shown = [], []
    names = ["P1", "P2", "P3", "P4"]
    out.append({
        "caption": f"All four processes are ready at t = 0. The dispatcher takes P1 from the front and sets the timer to q = {BQ}.",
        "patches": [{"id": "rq", "set": {"items": ["P2", "P3", "P4"], "highlight": []}}],
    })
    done = set()
    for i, (s, e, l) in enumerate(first_round):
        shown.append({"from": num(s), "to": num(e), "label": l})
        if l == "P1" and i > 0:
            cap = f"P1 is dispatched again at {fmt(s)}: after its turn ended at {fmt(gap0)}, it waited exactly {fmt(gap1 - gap0)} — the whole gap is now visible."
        elif l == "cs":
            cap = f"A context switch {fmt(s)}–{fmt(e)}: the CPU changes process, costing s = {BS} of pure overhead."
        else:
            cap = f"{l} runs {fmt(s)}–{fmt(e)} (one quantum) and goes to the back of the queue."
            done.add(l)
        waiting = [x for x in names if x != l and x not in done]
        out.append({
            "caption": cap,
            "patches": [{"id": "g", "set": {"bars": [dict(b) for b in shown], "cursor": num(e)}},
                        {"id": "rq", "set": {"items": waiting}}],
        })
    out.append({
        "caption": f"Count what fits in P1's gap: the other {n - 1} processes each run at most one quantum ({n - 1}·{BQ} = {(n - 1) * BQ}) plus one switch into each of them and back into P1 (n·s = {n * BS}). Total: (n − 1)q + ns = {fmt(gap1 - gap0)}. With s = 0 this is the textbook bound (n − 1)q.",
        "patches": [{"id": "gap", "set": {"bars": [{"from": num(gap0), "to": num(gap1), "label": f"away {fmt(gap1 - gap0)}", "tone": "warning", "fill": "none"}]}},
                    {"id": "f1", "set": {"text": f"gap = (n−1)q + ns = {n - 1}·{BQ} + {n}·{BS} = {fmt(gap1 - gap0)}"}}],
    })
    out.append({
        "caption": f"Measured from the start of one P1 turn to the start of the next, the cycle is n(q + s) = {n}·({BQ} + {BS}) = {n * (BQ + BS)}. GATE 1998 counts the gap after a turn ends, giving (n − 1)q + ns ≤ t.",
        "patches": [{"id": "f2", "set": {"text": f"start to start = n(q + s) = {n * (BQ + BS)}"}}],
    })
    out.append({
        "caption": f"The rest of the schedule repeats the same pattern. Everything ends at {fmt(r.makespan)}: {fmt(r.busy())} units of useful work and {fmt(r.makespan - r.busy())} of switching, so the useful utilisation is {pct(r.utilisation())} %.",
        "patches": [{"id": "g", "set": {"bars": bars(g), "cursor": T}},
                    {"id": "f3", "set": {"text": f"utilisation {pct(r.utilisation())}% = q/(q+s) here"}}],
    })
    return out


# ── 4. Overhead as the quantum shrinks ──────────────────────────────────────
OVER = [("A", 0, 4), ("B", 0, 4), ("C", 0, 4)]
OVER_S = 1
UTIL_Q = [1, 2, 4, 8, 16]


def overhead():
    r2 = run(make(OVER), "rr", quantum=2, cs=OVER_S)
    r4 = run(make(OVER), "rr", quantum=4, cs=OVER_S)
    T = num(r2.makespan)

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        return {"title": "A small quantum spends the CPU on switching", "height": 450,
                "intro": f"Three jobs of 4 units each, all ready at 0. Every switch between processes costs {OVER_S} unit (orange). Top: q = 2. Bottom: q = 4.",
                "elements": [
                    {"id": "g2", "type": "gantt", "x": pad, "y": 40, "w": W - 2 * pad, "h": 32, "t0": 0, "t1": T, "bars": [], "cursor": 0, "label": "q = 2"},
                    {"id": "g4", "type": "gantt", "x": pad, "y": 124, "w": W - 2 * pad, "h": 32, "t0": 0, "t1": T, "bars": [], "label": "q = 4"},
                    {"id": "ch", "type": "chart", "x": pad + (60 if wide else 0), "y": 200, "w": W - 2 * pad - (120 if wide else 0), "h": 200,
                     "bars": [{"label": f"q={q}", "value": 0} for q in UTIL_Q], "max": 100, "unit": "%", "label": f"useful share q/(q+s), s = {OVER_S}"},
                    {"id": "know", "type": "text", "x": pad, "y": 416, "text": "", "size": 13 if wide else 12, "weight": "bold"},
                ],
                "steps": overhead_steps(r2, r4)}

    return responsive(build)


def overhead_steps(r2, r4):
    out, g2, g4 = [], [], []
    for s, e, l in r2.gantt():
        g2.append({"from": num(s), "to": num(e), "label": l})
        out.append({
            "caption": (f"q = 2: {l} runs {fmt(s)}–{fmt(e)}." if l != "cs" else f"…and a context switch {fmt(s)}–{fmt(e)} costs {OVER_S} unit of pure overhead (orange).")
            + (" Each job needs two slices, so the CPU changes process often." if s == 0 else ""),
            "patches": [{"id": "g2", "set": {"bars": [dict(b) for b in g2], "cursor": num(e)}}],
        })
    out.append({
        "caption": f"q = 2 in full: work 12, switching {fmt(r2.makespan - 12)}, everything ends at {fmt(r2.makespan)} — useful utilisation only {pct(r2.utilisation())} %. Now q = 4: each job finishes in one slice, only {switches(r4.gantt())} switches, ends at {fmt(r4.makespan)}, utilisation {pct(r4.utilisation())} %.",
        "patches": [{"id": "g4", "set": {"bars": bars(r4.gantt())}},
                    {"id": "know", "set": {"text": f"q=2: {pct(r2.utilisation())}%   q=4: {pct(r4.utilisation())}%"}}],
    })
    for i, q in enumerate(UTIL_Q):
        v = pct(Fraction(q, q + OVER_S))
        tone = "danger" if q <= 2 else ("warning" if q < 8 else "success")
        out.append({
            "caption": f"In the long run, when every quantum is used in full, each q units of work are followed by one switch of s = {OVER_S}: the useful share is q/(q + s). For q = {q}: {v} %.",
            "patches": [{"id": "ch", "set": {"bars": [{"label": f"q={p}", "value": pct(Fraction(p, p + OVER_S)) if p in UTIL_Q[: i + 1] else 0, "tone": tone if p == q else "info"} for p in UTIL_Q]}}],
        })
    out.append({
        "caption": "Doubling q roughly halves the waste (q = 1: 50 %, q = 16: 94.1 %), but every extra unit of q also delays everyone else's next turn by up to (n − 1)q. That is why the quantum is chosen against the response target, not made as large as possible.",
        "patches": [{"id": "ch", "set": {"bars": [{"label": f"q={p}", "value": pct(Fraction(p, p + OVER_S)), "tone": "danger" if p <= 2 else ("warning" if p < 8 else "success")} for p in UTIL_Q]}}],
    })
    return out


# ── 5. Turnaround against the quantum ───────────────────────────────────────
SWEEP = list(range(1, 9))


def quantum_sweep():
    res = {q: rr(JOBS, q) for q in SWEEP}
    fc = run(make(JOBS), "fcfs")
    assert res[8].gantt() == fc.gantt()
    T = num(fc.makespan)

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        rows = [["q", "avg TAT", "switches"]] + [[str(q), "", ""] for q in SWEEP]
        return {"title": "Average turnaround does not fall steadily with the quantum", "height": 400 if wide else 420,
                "intro": "The running example (P1 0/5, P2 1/3, P3 2/8, P4 4/2) under round robin with every quantum from 1 to 8. The chart and the table fill in one quantum at a time.",
                "elements": [
                    {"id": "g", "type": "gantt", "x": pad, "y": 40, "w": W - 2 * pad, "h": 32, "t0": 0, "t1": T, "bars": [], "label": "schedule for this q"},
                    {"id": "tb", "type": "table", "x": pad if wide else 50, "y": 120, "cellW": 76 if wide else 80, "cellH": 26 if wide else 30, "rows": rows, "header": True, "mono": True},
                    {"id": "ch", "type": "chart", "x": 262, "y": 110, "w": 358, "h": 260, "only": "wide",
                     "bars": [{"label": str(q), "value": 0} for q in SWEEP], "max": 12, "label": "average turnaround for q = 1 … 8"},
                ],
                "steps": sweep_steps(res, rows)}

    return responsive(build)


def sweep_steps(res, rows):
    out, vals = [], {}
    rows = [list(x) for x in rows]
    best = min(res[q].avg("turnaround") for q in SWEEP)
    for i, q in enumerate(SWEEP):
        r = res[q]
        tat = r.avg("turnaround")
        vals[q] = tat
        rows[i + 1][1], rows[i + 1][2] = fmt(tat), str(switches(r.gantt()))
        prev = vals.get(q - 1)
        trend = "." if prev is None else (" — worse than q = %d!" % (q - 1) if tat > prev else (" — better than q = %d." % (q - 1) if tat < prev else " — same as q = %d." % (q - 1)))
        extra = " Every burst fits in one quantum now, so this is exactly the FCFS chart." if q == SWEEP[-1] else ""
        out.append({
            "caption": f"q = {q}: completion order {', '.join(r.order())}, average turnaround {fmt(tat)}, {switches(r.gantt())} switches{trend}{extra}",
            "patches": [
                {"id": "g", "set": {"bars": bars(r.gantt())}},
                {"id": "tb", "set": {"rows": [list(x) for x in rows], "highlight": [[i + 1, 1]]}},
                {"id": "ch", "set": {"bars": [{"label": str(p), "value": num(vals[p]) if p in vals else 0, "tone": "accent" if p == q else "info"} for p in SWEEP]}},
            ],
        })
    out.append({
        "caption": f"The curve goes up and down: 2 is worse than 1, 4 worse than 3, 6 and 7 worse than 5. The best here is q = 5 ({fmt(best)}), where P1 and P2 finish in their first slice. Switches, by contrast, only fall as q grows.",
        "patches": [{"id": "ch", "set": {"bars": [{"label": str(p), "value": num(vals[p]), "tone": "success" if vals[p] == best else "info"} for p in SWEEP]}},
                    {"id": "tb", "set": {"highlight": [[SWEEP.index(q) + 1, 1] for q in SWEEP if vals[q] == best]}}],
    })
    return out


# ── 6. Counting context switches ────────────────────────────────────────────
CS_JOBS = [("P", 0, 4), ("Q", 0, 7), ("R", 0, 3), ("S", 0, 5)]
CS_Q = 3


def cs_count():
    r = rr(CS_JOBS, CS_Q)
    g = r.gantt()
    T = num(max(r.completion.values()))
    names = [n for n, _, _ in CS_JOBS]

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        rows = [["from \\ to"] + names] + [[a] + ["" for _ in names] for a in names]
        return {"title": "Counting context switches from the chart", "height": 360 if wide else 380,
                "intro": f"P, Q, R, S arrive at 0 in that order with bursts 4, 7, 3, 5; q = {CS_Q}. We count each change of process, and record who switched to whom.",
                "elements": [
                    {"id": "g", "type": "gantt", "x": pad, "y": 40, "w": W - 2 * pad, "h": 36, "t0": 0, "t1": T, "bars": [], "cursor": 0, "label": "CPU"},
                    {"id": "tb", "type": "table", "x": pad if wide else 20, "y": 130, "cellW": 70 if wide else 60, "cellH": 30, "rows": rows, "header": True, "mono": True},
                    {"id": "cnt", "type": "text", "x": (pad + 380) if wide else 20, "y": 200 if wide else 300, "text": "switches: 0", "anchor": "start", "weight": "bold", "size": 15},
                ],
                "steps": cs_steps(g, rows, names)}

    return responsive(build)


def times(k):
    return {0: "never", 1: "once", 2: "twice"}.get(k, f"{k} times")


def cs_steps(g, rows, names):
    out, shown, k = [], [], 0
    rows = [list(x) for x in rows]
    prev = None
    for s, e, l in g:
        shown.append({"from": num(s), "to": num(e), "label": l})
        patches = [{"id": "g", "set": {"bars": [dict(b) for b in shown], "cursor": num(e)}}]
        if prev is None:
            cap = f"{l} runs first, {fmt(s)} to {fmt(e)}. Whether this first dispatch counts as a switch is a convention; here it does not."
        else:
            k += 1
            i, j = names.index(prev) + 1, names.index(l) + 1
            rows[i][j] = str(int(rows[i][j] or 0) + 1)
            cap = f"Switch {k}: {prev} → {l} at {fmt(s)} ({'the quantum of ' + prev + ' expired' if prev in [x for _, _, x in g[g.index((s, e, l)):]] else prev + ' had finished'}). {l} runs {fmt(s)} to {fmt(e)}."
            patches += [{"id": "tb", "set": {"rows": [list(x) for x in rows], "highlight": [[i, j]]}},
                        {"id": "cnt", "set": {"text": f"switches: {k}"}}]
        out.append({"caption": cap, "patches": patches})
        prev = l
    p = pairs(g)
    out.append({"caption": f"Total: {k} switches (one fewer than the {len(g)} pieces of the chart). The table answers questions like GATE 2022's: Q → R happened {times(p.get(('Q', 'R'), 0))}, S → Q {times(p.get(('S', 'Q'), 0))}, S → P {times(p.get(('S', 'P'), 0))}. Counting the first dispatch too would give {k + 1}.",
                "patches": [{"id": "tb", "set": {"highlight": []}}]})
    return out


# ── 7. Round robin with I/O ─────────────────────────────────────────────────
IO_JOBS = [("A", 0, [2, 6, 2]), ("B", 1, [5, 2, 4]), ("C", 2, [4, 4, 2])]
IO_Q = 2


def io_lanes(r, procs):
    """Each process's I/O intervals, from the end of each CPU burst."""
    out = {}
    for name, _, bursts in procs:
        cpu, done, k, ios = 0, 0, 0, []
        need = bursts[0]
        for s, e, l in r.segments:
            if l != name:
                continue
            cpu += e - s
            if cpu == need and k + 1 < len(bursts):
                ios.append((e, e + bursts[k + 1]))
                k += 2
                need = bursts[k]
                cpu = 0
        out[name] = ios
    return out


def rr_io():
    r = run(make(IO_JOBS), "rr", quantum=IO_Q)
    io = io_lanes(r, IO_JOBS)
    T = num(r.makespan)
    segs = [(s, e, l) for s, e, l in r.segments]
    log = {num(t): (n, q) for t, n, q in r.log}

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        x0 = pad + (64 if wide else 46)
        w = W - x0 - pad
        els = []
        for i, (key, lab, y) in enumerate([("cpu", "CPU", 50), ("ioA", "A I/O", 116), ("ioB", "B I/O", 170), ("ioC", "C I/O", 224)]):
            els.append({"id": "l" + key, "type": "text", "x": pad, "y": y + 14, "text": lab, "anchor": "start", "weight": "bold", "size": 13 if wide else 12})
            e = {"id": key, "type": "gantt", "x": x0, "y": y, "w": w, "h": 28 if key == "cpu" else 24, "t0": 0, "t1": T, "bars": [], "size": 12}
            if key == "cpu":
                e["cursor"] = 0
            else:
                e["tone"], e["fill"] = "info", "info"
            els.append(e)
        els.append({"id": "rq", "type": "queue", "x": pad, "y": 300, "cell": 42, "items": [], "cap": 3, "label": "ready queue", "mono": True})
        return {"title": "Round robin with processes that do I/O", "height": 370,
                "intro": f"A (arrives 0): CPU 2, I/O 6, CPU 2. B (arrives 1): CPU 5, I/O 2, CPU 4. C (arrives 2): CPU 4, I/O 4, CPU 2. q = {IO_Q}; each process has its own device, so I/O runs in parallel.",
                "elements": els, "steps": io_steps(r, segs, io, log)}

    return responsive(build)


def io_steps(r, segs, io, log):
    out, shown = [], []
    lane = {"A": "ioA", "B": "ioB", "C": "ioC"}
    started = {k: [] for k in lane}
    for s, e, l in segs:
        if l == "idle":
            shown.append({"from": num(s), "to": num(e), "label": "idle"})
            out.append({"caption": f"{fmt(s)} to {fmt(e)}: everyone left is doing I/O, so the CPU idles. Round robin cannot help here; only more ready work could.",
                        "patches": [{"id": "cpu", "set": {"bars": [dict(b) for b in shown], "cursor": num(e)}}, {"id": "rq", "set": {"items": []}}]})
            continue
        shown.append({"from": num(s), "to": num(e), "label": l})
        patches = [{"id": "cpu", "set": {"bars": [dict(b) for b in shown], "cursor": num(e)}}]
        q = log.get(num(s), (None, []))[1]
        patches.append({"id": "rq", "set": {"items": list(q)}})
        new_io = [(a, b) for a, b in io[l] if a == e]
        if new_io:
            started[l].append(new_io[0])
            patches.append({"id": lane[l], "set": {"bars": [{"from": num(a), "to": num(b), "label": "I/O"} for a, b in started[l]]}})
            what = f"{l}'s CPU burst ends at {fmt(e)}: it starts I/O until {fmt(new_io[0][1])} and leaves the ready queue, so it gives up the rest of its quantum."
        elif e == r.completion.get(l):
            what = f"{l} finishes its last burst at {fmt(e)} and completes."
        else:
            what = f"The quantum ends at {fmt(e)}; {l} still has CPU work left and goes to the back."
        back = sorted(n for n in io for _, b in io[n] if s < b <= e)
        if back:
            tie = [n for n in back if any(b == e for _, b in io[n])]
            what += f" Meanwhile {seq(back)} finished I/O and rejoined the queue"
            if tie and not new_io and e != r.completion.get(l):
                what += f"; {seq(tie)} did so at {fmt(e)}, the same instant the quantum expired, so {'it goes' if len(tie) == 1 else 'they go'} ahead of {l}"
            what += "."
        out.append({"caption": f"{l} runs {fmt(s)}–{fmt(e)}. " + what, "patches": patches})
    out.append({"caption": f"Completions: A {fmt(r.completion['A'])}, B {fmt(r.completion['B'])}, C {fmt(r.completion['C'])}. The CPU was busy {fmt(r.busy())} of {fmt(r.makespan)} units ({pct(r.utilisation())} %). A process back from I/O is treated exactly like a new arrival: it joins the tail, and on a tie with an expiring quantum it goes first.",
                "patches": [{"id": "rq", "set": {"items": []}}]})
    return out


# ── 8. RR against FCFS, SJF and SRTF ────────────────────────────────────────
def short(n):
    return "RR" if n.startswith("RR") else n


def compare():
    algos = [("FCFS", run(make(JOBS), "fcfs")), ("SJF", run(make(JOBS), "sjf")), ("SRTF", run(make(JOBS), "srtf")), ("RR q=2", run(make(JOBS), "rr", quantum=Q))]
    T = num(max(r.makespan for _, r in algos))

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        els = []
        for i, (name, _) in enumerate(algos):
            els.append({"id": f"g{i}", "type": "gantt", "x": pad, "y": 36 + i * 72, "w": W - 2 * pad, "h": 24, "t0": 0, "t1": T, "bars": [], "label": name, "size": 12})
        rows = [["policy", "preempt?", "bursts?"]] + [[short(n), "", ""] for n, _ in algos]
        els.append({"id": "tb", "type": "table", "x": pad if wide else 20, "y": 330 if wide else 322, "cellW": 108 if wide else 100, "cellH": 24, "rows": rows, "header": True, "mono": True})
        cw = (W - 2 * pad - (30 if wide else 10)) / 2
        els.append({"id": "cw", "type": "chart", "x": pad, "y": 462 if wide else 444, "w": cw, "h": 150, "bars": [{"label": short(n), "value": 0} for n, _ in algos], "max": 8, "label": "average waiting"})
        els.append({"id": "cr", "type": "chart", "x": pad + cw + (30 if wide else 10), "y": 462 if wide else 444, "w": cw, "h": 150, "bars": [{"label": short(n), "value": 0} for n, _ in algos], "max": 8, "label": "average response"})
        return {"title": "Round robin against FCFS, SJF and SRTF", "height": 632 if wide else 614,
                "intro": "The running example under four policies, one Gantt chart each. The table records whether a policy preempts and whether it needs to know burst lengths; the charts compare average waiting and response.",
                "elements": els, "steps": cmp_steps(algos)}

    return responsive(build)


def cmp_steps(algos):
    out, rows = [], [["policy", "preempt?", "bursts?"]] + [[short(n), "", ""] for n, _ in algos]
    rows = [list(x) for x in rows]
    meta = {"FCFS": ("no", "no"), "SJF": ("no", "yes"), "SRTF": ("yes", "yes"), "RR q=2": ("yes (timer)", "no")}
    for i, (name, r) in enumerate(algos):
        rows[i + 1][1], rows[i + 1][2] = meta[name]
        out.append({"caption": f"{name}: the chart is drawn. Average waiting {fmt(r.avg_waiting)}, average turnaround {fmt(r.avg_turnaround)}, average response {fmt(r.avg_response)}. Preemptive: {meta[name][0]}; needs burst lengths in advance: {meta[name][1]}.",
                    "patches": [{"id": f"g{i}", "set": {"bars": bars(r.gantt())}},
                                {"id": "tb", "set": {"rows": [list(x) for x in rows], "highlight": [[i + 1, 1], [i + 1, 2]]}}]})
    for i, (name, r) in enumerate(algos):
        out.append({"caption": f"{name} on the charts: waiting {fmt(r.avg_waiting)}, response {fmt(r.avg_response)}." + (" Round robin already has the best response of the four." if name.startswith("RR") else ""),
                    "patches": [{"id": "cw", "set": {"bars": [{"label": short(n), "value": num(x.avg_waiting) if k <= i else 0, "tone": "accent" if k == i else "info"} for k, (n, x) in enumerate(algos)]}},
                                {"id": "cr", "set": {"bars": [{"label": short(n), "value": num(x.avg_response) if k <= i else 0, "tone": "accent" if k == i else "info"} for k, (n, x) in enumerate(algos)]}}]})
    rr_ = algos[-1][1]
    best_rt = min(x.avg_response for _, x in algos)
    out.append({"caption": f"Round robin has the worst average waiting ({fmt(rr_.avg_waiting)}) but the best average response ({fmt(rr_.avg_response)}). SRTF minimises waiting but must know every burst. That trade is the whole story of round robin: quick first answers, later finishes — and it needs no burst lengths, which is why time-sharing systems use it.",
                "patches": [{"id": "cw", "set": {"bars": [{"label": short(n), "value": num(x.avg_waiting), "tone": "danger" if n.startswith("RR") else ("success" if n == "SRTF" else "info")} for n, x in algos]}},
                            {"id": "cr", "set": {"bars": [{"label": short(n), "value": num(x.avg_response), "tone": "success" if x.avg_response == best_rt else "info"} for n, x in algos]}}]})
    return out


# ── Generic RR walkthrough used by the PYQ scenes ───────────────────────────
def rr_walk(table, q, title, intro, final_caption, tie="arrival-first", t1=None):
    """One scene walking a round-robin schedule slice by slice: CPU box, timer,
    ready queue, Gantt chart, remaining-time table and a running "now" line."""
    r = rr(table, q, tie)
    T = num(t1 if t1 is not None else max(r.completion.values()))
    names = [n for n, _, _ in table]
    arr = {n: a for n, a, _ in table}
    bt = {n: b for n, _, b in table}

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        rows = [["", "AT", "BT", "left", "CT"]] + [[n, fmt(arr[n]), fmt(bt[n]), fmt(bt[n]), ""] for n in names]
        els = [
            {"id": "cpu", "type": "box", "x": pad, "y": 30, "w": 104 if wide else 96, "h": 44, "label": "CPU idle", "tone": "muted", "size": 13},
            {"id": "timer", "type": "box", "x": pad + (120 if wide else 108), "y": 30, "w": 132 if wide else 126, "h": 44, "label": f"timer: q={q}", "tone": "muted", "size": 12},
            {"id": "know", "type": "text", "x": pad, "y": 16 if wide else 14, "text": "all arrive at t=0", "size": 13 if wide else 12, "mono": True},
            {"id": "rq", "type": "queue", "x": pad, "y": 114 if wide else 102, "cell": 42 if wide else 38, "items": [], "cap": len(names) + 1, "label": "ready queue (front left)", "mono": True},
            {"id": "g", "type": "gantt", "x": pad, "y": 180 if wide else 156, "w": W - 2 * pad, "h": 34, "t0": 0, "t1": T, "bars": [], "cursor": 0, "label": f"Gantt chart (q = {q})"},
            {"id": "tb", "type": "table", "x": pad, "y": 238 if wide else 210, "cellW": 88 if wide else 60, "cellH": 25, "rows": rows, "header": True, "mono": True},
        ]
        return {"title": title, "height": 400 if wide else 380, "intro": intro,
                "elements": els, "steps": walk_steps(r, rows, names, q, final_caption)}

    return responsive(build)


def walk_steps(r, rows, names, q, final_caption):
    out, shown = [], []
    rows = [list(x) for x in rows]
    for s in r.slices:
        i = names.index(s.name) + 1
        took = s.end - s.start
        shown.append({"from": num(s.start), "to": num(s.end), "label": s.name})
        rows[i][3] = fmt(s.left)
        if s.why == "done":
            rows[i][4] = fmt(s.end)
        if s.why == "done":
            why = f"{s.name} finishes its burst at {fmt(s.end)}"
            if took < q:
                why += f" after only {fmt(took)} of the quantum: the leftover is lost, not carried over"
            tone, tlabel = "success", "burst done"
        else:
            why = f"the quantum expires at {fmt(s.end)}: {s.name} still has {fmt(s.left)} and goes to the tail"
            tie = [m for m in s.arrived if r.arrival[m] == s.end]
            if tie:
                why += f"; {seq(tie)} arrived at this same instant and joins first"
            tone, tlabel = "warning", "expired"
        out.append({
            "caption": f"t = {fmt(s.start)}–{fmt(s.end)}: {s.name} runs {fmt(took)} of at most q = {q}. {why}. Queue now: {seq(s.after)}.",
            "patches": [
                {"id": "cpu", "set": {"label": f"CPU: {s.name}", "tone": "accent", "fill": "accent"}},
                {"id": "timer", "set": {"label": f"timer: {tlabel}", "tone": tone}},
                {"id": "know", "set": {"text": f"{s.name} {fmt(s.start)}–{fmt(s.end)}, left {fmt(s.left)}"}},
                {"id": "rq", "set": {"items": list(s.after)}},
                {"id": "g", "set": {"bars": [dict(b) for b in shown], "cursor": num(s.end)}},
                {"id": "tb", "set": {"rows": [list(x) for x in rows], "highlight": [[i, 3]] + ([[i, 4]] if s.why == "done" else [])}},
            ],
        })
    out.append({
        "caption": final_caption,
        "patches": [
            {"id": "cpu", "set": {"label": "CPU idle", "tone": "muted", "fill": "none"}},
            {"id": "know", "set": {"text": "see the CT column"}},
            {"id": "tb", "set": {"highlight": [[i, 4] for i in range(1, len(names) + 1)]}},
        ],
    })
    return out


# ── 9. PYQ 1993: departure time of job p, five jobs, q = 1 ──────────────────
P93 = [("p", 0, 4), ("q", 0, 1), ("r", 0, 8), ("s", 0, 1), ("t", 0, 2)]


def pyq_1993():
    r = rr(P93, 1)
    assert r.completion["p"] == 11
    return rr_walk(P93, 1, "GATE 1993: when does job p depart? (time slice 1)",
                   "Five jobs arrive at time 0+ in the order p, q, r, s, t with CPU bursts 4, 1, 8, 1, 2. Round robin with time slice 1: every turn is exactly 1 unit, so the chart is a round-by-round rotation. Watch p's 'left' column.",
                   f"p receives its 4th unit in round 4 and departs at {fmt(r.completion['p'])} — option C. Cross-check with the quantum-1 shortcut: 4 + min(1,3) + min(8,3) + min(1,3) + min(2,3) = 11.")


# ── 10. PYQ 1996: completion time of A, four jobs, q = 1 ────────────────────
P96 = [("A", 0, 4), ("B", 0, 1), ("C", 0, 8), ("D", 0, 1)]


def pyq_1996():
    r = rr(P96, 1)
    assert r.completion["A"] == 9
    return rr_walk(P96, 1, "GATE 1996: completion time of A (time slice 1)",
                   "Four jobs A, B, C, D arrive at 0+ with bursts 4, 1, 8, 1 under round robin with time slice 1. Short jobs B and D leave after a single unit, so they stop taking turns early — watch A's remaining time shrink one per round.",
                   f"A completes at {fmt(r.completion['A'])} — option D. Shortcut: 4 + min(1,3) + min(8,3) + min(1,3) = 9.")


# ── 11. PYQ 2012: completion order under FCFS and RR2 ──────────────────────
P12 = [("P1", 0, 5), ("P2", 1, 7), ("P3", 3, 4)]


def pyq_2012():
    r = rr(P12, 2)
    fc = run(make(P12), "fcfs")
    assert r.order() == ["P1", "P3", "P2"] and sorted(fc.completion, key=fc.completion.get) == ["P1", "P2", "P3"]
    return rr_walk(P12, 2, "GATE 2012: completion order under FCFS and RR2",
                   "P1 arrives at 0 (burst 5), P2 at 1 (7), P3 at 3 (4); round robin with quantum 2. P2 arrives during P1's first slice and P3 during P2's, so the queue order changes mid-chart. No arrival coincides with an expiry, so both same-instant conventions agree here.",
                   f"RR2 completion order: {', '.join(r.order())} (P1 {fmt(r.completion['P1'])}, P3 {fmt(r.completion['P3'])}, P2 {fmt(r.completion['P2'])}); FCFS order: P1, P2, P3 — option C. The short P3 overtakes the long P2 under round robin.")


# ── 12. PYQ 2020: |avg TAT of SJF − avg TAT of RR|, q = 4 ──────────────────
P20 = [("P1", 0, 8), ("P2", 0, 7), ("P3", 0, 2), ("P4", 0, 4)]


def pyq_2020():
    sjf = run(make(P20), "sjf")
    r = rr(P20, 4)
    diff = abs(sjf.avg_turnaround - r.avg("turnaround"))
    assert diff == Fraction(21, 4)

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        T = num(max(sjf.makespan, max(r.completion.values())))
        return {"title": "GATE 2020: SJF against round robin (q = 4)", "height": 460 if wide else 470,
                "intro": "P1, P2, P3, P4 all arrive at 0 with bursts 8, 7, 2, 4. Top: SJF (shortest first). Bottom: round robin with quantum 4, queued P1, P2, P3, P4. The chart compares the average turnaround times.",
                "elements": [
                    {"id": "gs", "type": "gantt", "x": pad, "y": 36, "w": W - 2 * pad, "h": 30, "t0": 0, "t1": T, "bars": [], "label": "SJF (P3, P4, P2, P1)"},
                    {"id": "gr", "type": "gantt", "x": pad, "y": 106, "w": W - 2 * pad, "h": 30, "t0": 0, "t1": T, "bars": [], "cursor": 0, "label": "RR q = 4"},
                    {"id": "ch", "type": "chart", "x": pad, "y": 190, "w": W - 2 * pad - (140 if wide else 0), "h": 170, "bars": [{"label": "SJF", "value": 0}, {"label": "RR", "value": 0}], "max": 14, "unit": " ms", "label": "average turnaround"},
                    {"id": "know", "type": "text", "x": (pad + W - 2 * pad - 130) if wide else pad, "y": 210 if wide else 380, "text": "", "size": 13 if wide else 12, "weight": "bold"},
                ],
                "steps": p20_steps(sjf, r, diff)}

    return responsive(build)


def p20_steps(sjf, r, diff):
    out, gs, gr = [], [], []
    for s, e, l in sjf.gantt():
        gs.append({"from": num(s), "to": num(e), "label": l})
        out.append({"caption": f"SJF runs {l} from {fmt(s)} to {fmt(e)}: shortest burst first, so short jobs finish early.",
                    "patches": [{"id": "gs", "set": {"bars": [dict(b) for b in gs]}}]})
    for s in r.slices:
        gr.append({"from": num(s.start), "to": num(s.end), "label": s.name})
        out.append({"caption": f"RR q = 4: {s.name} runs {fmt(s.start)}–{fmt(s.end)}" + (" and finishes." if s.why == "done" else f" with {fmt(s.left)} left; back to the tail."),
                    "patches": [{"id": "gr", "set": {"bars": [dict(b) for b in gr], "cursor": num(s.end)}}]})
    out.append({
        "caption": f"Average turnaround: SJF {fmt(sjf.avg_turnaround)} ms, RR {fmt(r.avg('turnaround'))} ms. The absolute difference is |{fmt(sjf.avg_turnaround)} − {fmt(r.avg('turnaround'))}| = {fmt(diff)} = 5.25 ms — the answer.",
        "patches": [{"id": "ch", "set": {"bars": [{"label": "SJF", "value": num(sjf.avg_turnaround), "tone": "success"}, {"label": "RR", "value": num(r.avg("turnaround")), "tone": "danger"}]}},
                    {"id": "know", "set": {"text": f"|diff| = {fmt(diff)} ms"}}],
    })
    return out


# ── 13. PYQ 2022: which burst set is NOT possible (context-switch counts) ───
P22_OPTS = [("A", 4, 10, 6, 2), ("B", 2, 9, 5, 1), ("C", 4, 12, 5, 4), ("D", 3, 7, 7, 3)]
P22_Q = 4


def pyq_2022():
    results = {}
    for lab, p, q_, r_, s_ in P22_OPTS:
        pr = pairs(rr([("P", 0, p), ("Q", 0, q_), ("R", 0, r_), ("S", 0, s_)], P22_Q).gantt())
        results[lab] = (pr.get(("S", "Q"), 0) == 1 and pr.get(("R", "Q"), 0) == 1
                        and pr.get(("Q", "R"), 0) == 2 and pr.get(("S", "P"), 0) == 0)
    assert results == {"A": True, "B": True, "C": True, "D": False}
    d = rr([("P", 0, 3), ("Q", 0, 7), ("R", 0, 7), ("S", 0, 3)], P22_Q)
    T = num(max(d.completion.values()))
    names = ["P", "Q", "R", "S"]

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        rows = [["from\\to"] + names] + [[a] + ["" for _ in names] for a in names]
        orows = [["opt", "S→Q=1", "R→Q=1", "Q→R=2", "S→P=0", "ok?"]] + [[lab, "", "", "", "", ""] for lab, *_ in P22_OPTS]
        return {"title": "GATE 2022: which burst set contradicts the switch counts?", "height": 510 if wide else 530,
                "intro": f"P, Q, R, S arrive at 0 in that order, round robin with quantum {P22_Q}. The question fixes the switch counts: S→Q once, R→Q once, Q→R twice, S→P never. We walk option D and then test all four options.",
                "elements": [
                    {"id": "g", "type": "gantt", "x": pad, "y": 36, "w": W - 2 * pad, "h": 32, "t0": 0, "t1": T, "bars": [], "cursor": 0, "label": "option D: P=3, Q=7, R=7, S=3, q=4"},
                    {"id": "rq", "type": "queue", "x": pad, "y": 116, "cell": 40, "items": [], "cap": 4, "label": "ready queue", "mono": True},
                    {"id": "tb", "type": "table", "x": pad, "y": 180, "cellW": 64 if wide else 56, "cellH": 26, "rows": rows, "header": True, "mono": True},
                    {"id": "ot", "type": "table", "x": pad if wide else 20, "y": 340 if wide else 330, "cellW": 74 if wide else 50, "cellH": 24, "rows": orows, "header": True, "mono": True},
                ],
                "steps": p22_steps(d, names, orows, results)}

    return responsive(build)


def p22_steps(d, names, orows, results):
    out, shown, rows = [], [], [list(x) for x in orows]
    prows = [["from\\to"] + names] + [[a] + ["" for _ in names] for a in names]
    prows = [list(x) for x in prows]
    for s in d.slices:
        shown.append({"from": num(s.start), "to": num(s.end), "label": s.name})
        cap = f"{s.name} runs {fmt(s.start)}–{fmt(s.end)}" + (" and finishes." if s.why == "done" else f"; {fmt(s.left)} left, back to the tail.")
        patches = [{"id": "g", "set": {"bars": [dict(b) for b in shown], "cursor": num(s.end)}},
                   {"id": "rq", "set": {"items": list(s.after)}}]
        out.append({"caption": cap + f" Queue now: {seq(s.after)}.", "patches": patches})
    p = pairs(d.gantt())
    for a in names:
        for b in names:
            if p.get((a, b)):
                prows[names.index(a) + 1][names.index(b) + 1] = str(p[(a, b)])
    out.append({"caption": f"Option D's switch counts: " + ", ".join(f"{a}→{b} {v}x" for (a, b), v in sorted(p.items())) + f". Required: S→Q 1, R→Q 1, Q→R 2, S→P 0. D gives Q→R {p.get(('Q','R'),0)} and R→Q {p.get(('R','Q'),0)} — it does not match.",
                "patches": [{"id": "tb", "set": {"rows": prows, "highlight": [[names.index(a) + 1, names.index(b) + 1] for (a, b) in p]}}]})
    for i, (lab, *_rest) in enumerate(P22_OPTS):
        ok = results[lab]
        for j in range(1, 5):
            rows[i + 1][j] = "yes"
        rows[i + 1][5] = "yes" if ok else "NO"
        out.append({
            "caption": f"Option {lab} ({', '.join(n + '=' + str(v) for n, v in zip('PQRS', P22_OPTS[i][1:]))}): switch counts match the requirement" + (" — possible." if ok else " — contradiction: this one is NOT possible, so the answer is option D."),
            "patches": [{"id": "ot", "set": {"rows": [list(x) for x in rows], "highlight": [[i + 1, 5]]}}],
        })
    return out


# ── 14. PYQ 2014: when does C complete its first I/O? ──────────────────────
P14 = [("A", 0, [100, 500, 1]), ("B", 5, [350, 500, 1]), ("C", 10, [200, 500, 1])]  # trailing 1 ms CPU so the burst list ends on CPU
P14_Q = 50
P14_TIO = 500


def pyq_2014():
    r = run(make(P14), "rr", quantum=P14_Q)

    def burst_end(name, need):
        got = 0
        for s, t, l in r.segments:
            if l == name:
                got += t - s
                if got == need:
                    return t
    ends = {n: burst_end(n, b[0]) for n, _, b in P14}
    assert ends["C"] + P14_TIO == 1000
    # The first-iteration simulation agrees with the 100-iteration one in the check.
    full = run(make([("A", 0, [100, 500] * 99 + [100]), ("B", 5, [350, 500] * 99 + [350]), ("C", 10, [200, 500] * 99 + [200])]), "rr", quantum=P14_Q)
    got = 0
    for s, t, l in full.segments:
        if l == "C":
            got += t - s
            if got == 200:
                assert t == ends["C"]
                break
    T = 1000
    cend = ends["C"]
    segs = [(s, e, l) for s, e, l in r.segments if s < cend]

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        x0 = pad + (56 if wide else 44)
        w = W - x0 - pad
        els = []
        for key, lab, y in [("cpu", "CPU", 40), ("ioA", "A I/O", 100), ("ioB", "B I/O", 148), ("ioC", "C I/O", 196)]:
            els.append({"id": "l" + key, "type": "text", "x": pad, "y": y + 14, "text": lab, "anchor": "start", "weight": "bold", "size": 12})
            e = {"id": key, "type": "gantt", "x": x0, "y": y, "w": w, "h": 26, "t0": 0, "t1": T, "bars": [], "size": 11}
            if key == "cpu":
                e["cursor"] = 0
            else:
                e["tone"], e["fill"] = "info", "info"
            els.append(e)
        els.append({"id": "rq", "type": "queue", "x": pad, "y": 252, "cell": 40, "items": [], "cap": 3, "label": "ready queue", "mono": True})
        els.append({"id": "know", "type": "text", "x": pad, "y": 316 if wide else 320, "text": "", "size": 12, "mono": True})
        return {"title": "GATE 2014: when does C complete its first I/O?", "height": 350 if wide else 360,
                "intro": f"A (t=0), B (t=5), C (t=10) each compute t_c then do 500 ms of I/O on their own device: A 100 ms, B 350 ms, C 200 ms per computation. Round robin, time slice {P14_Q} ms, negligible overhead. Only the first loop iteration is drawn; the cycle then repeats.",
                "elements": els, "steps": p14_steps(r, segs, ends)}

    return responsive(build)


def p14_steps(r, segs, ends):
    out, shown, io_shown = [], [], {"A": [], "B": [], "C": []}
    lane = {"A": "ioA", "B": "ioB", "C": "ioC"}
    tc = {n: b[0] for n, _, b in P14}
    log = {num(t): qq for t, _, qq in r.log}
    for s, e, l in segs:
        shown.append({"from": num(s), "to": num(e), "label": l})
        patches = [{"id": "cpu", "set": {"bars": [dict(b) for b in shown], "cursor": num(e)}},
                   {"id": "rq", "set": {"items": list(log.get(num(s), []))}}]
        what = f"{l} runs {fmt(s)}–{fmt(e)}."
        if l in ends and ends[l] == e:
            io_shown[l].append({"from": num(e), "to": num(e + P14_TIO), "label": "I/O"})
            patches.append({"id": lane[l], "set": {"bars": [dict(b) for b in io_shown[l]]}})
            what += f" {l}'s first computation ({fmt(tc[l])} ms) is done: it starts {P14_TIO} ms of I/O and leaves the ready queue, giving up the rest of its slice."
        patches.append({"id": "know", "set": {"text": f"{l} {fmt(s)}–{fmt(e)}"}})
        out.append({"caption": what, "patches": patches})
    out.append({
        "caption": f"C's first computation ends at {fmt(ends['C'])}; its I/O runs {fmt(ends['C'])}–{fmt(ends['C'] + P14_TIO)}, so C completes its first I/O at {fmt(ends['C'] + P14_TIO)} ms — the answer (1000). A process in I/O takes no turns, which is why B and C get their slices sooner.",
        "patches": [{"id": "ioC", "set": {"bars": [{"from": num(ends["C"]), "to": num(ends["C"] + P14_TIO), "label": "I/O", "tone": "accent", "fill": "accent"}]}},
                    {"id": "cpu", "set": {"cursor": num(ends["C"] + P14_TIO)}},
                    {"id": "know", "set": {"text": f"C first I/O done: {fmt(ends['C'] + P14_TIO)} ms"}}],
    })
    return out


# ── 15. PYQ 1998: choosing q from the response promise ─────────────────────
def pyq_1998():
    lines = [
        "next turn within (n-1)q + ns",
        "guarantee: that gap <= t",
        "(n-1)q + ns <= t",
        "(n-1)q <= t - ns",
        "q <= (t - ns)/(n-1)   <- option A",
    ]
    rows = [["n", "max q"]] + [[str(n), ""] for n in (4, 6, 8, 10, 12)]

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        return {"title": "GATE 1998: the quantum that minimises switching overhead", "height": 430 if wide else 450,
                "intro": "n processes share the CPU round-robin, each switch costs s seconds, and every process must get its turn at least every t seconds. Overhead is minimised by the LARGEST allowed q, so we solve the guarantee for q. Here t = 100 s, s = 1 s.",
                "elements": [
                    {"id": "cd", "type": "code", "x": pad, "y": 40, "w": W - 2 * pad, "lineH": 30, "lines": lines, "size": 13 if wide else 11},
                    {"id": "tb", "type": "table", "x": pad if wide else 40, "y": 220, "cellW": 130 if wide else 110, "cellH": 26, "rows": rows, "header": True, "mono": True},
                    {"id": "know", "type": "text", "x": pad, "y": 400 if wide else 420, "text": "", "size": 13 if wide else 12, "weight": "bold"},
                ],
                "steps": p98_steps(rows)}

    return responsive(build)


def p98_steps(rows):
    out = []
    rows = [list(x) for x in rows]
    for i, line in enumerate([
        "next turn within (n-1)q + ns",
        "guarantee: that gap <= t",
        "(n-1)q + ns <= t",
        "(n-1)q <= t - ns",
        "q <= (t - ns)/(n-1)   <- option A",
    ]):
        out.append({
            "caption": ["After a process's turn ends, the other n − 1 processes each run at most one quantum and there are n switches, so the gap is at most (n − 1)q + ns.",
                        "The promise 'a turn at least every t seconds' means this gap must not exceed t.",
                        "Setting the worst-case gap against the promise: (n − 1)q + ns ≤ t.",
                        "Isolating q: (n − 1)q ≤ t − ns.",
                        "So q ≤ (t − ns)/(n − 1) — option A. Minimising overhead means making q as LARGE as this allows, so the inequality direction matters: q must be ≤, not ≥."][i],
            "patches": [{"id": "cd", "set": {"current": i, "marks": [4] if i == 4 else []}}],
        })
    t, s = 100, 1
    for i, n in enumerate((4, 6, 8, 10, 12)):
        mq = Fraction(t - n * s, n - 1)
        rows[i + 1][1] = ("%g" % round(float(mq), 2))
        out.append({
            "caption": f"With t = {t} s and s = {s} s, n = {n} processes allow at most q = ({t} − {n}·{s})/({n} − 1) = {fmt(mq)} s. More processes means a smaller allowed quantum — the same t must be shared among more turns and more switches.",
            "patches": [{"id": "tb", "set": {"rows": [list(x) for x in rows], "highlight": [[i + 1, 1]]}}],
        })
    out.append({
        "caption": f"The answer is q ≤ (t − ns)/(n − 1) (option A). Options B and D have the inequality backwards, and C divides by n + 1: none of them comes from the gap count (n − 1)q + ns.",
        "patches": [{"id": "know", "set": {"text": "q ≤ (t − ns)/(n − 1): option A"}}],
    })
    return out


# ── 16. PYQ 2008 (IT): a huge quantum degenerates to FCFS ──────────────────
def pyq_2008():
    small = rr(JOBS, Q)
    big = rr(JOBS, 10)
    fc = run(make(JOBS), "fcfs")
    assert big.gantt() == fc.gantt()
    T = num(fc.makespan)

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        return {"title": "IT 2008: a time slice longer than every burst", "height": 300 if wide else 320,
                "intro": f"The running example (P1 0/5, P2 1/3, P3 2/8, P4 4/2). Top: round robin with q = {Q} — processes are preempted. Bottom: q = 10, which exceeds the longest burst (8).",
                "elements": [
                    {"id": "g2", "type": "gantt", "x": pad, "y": 40, "w": W - 2 * pad, "h": 32, "t0": 0, "t1": T, "bars": [], "cursor": 0, "label": f"RR q = {Q} (preemptions)"},
                    {"id": "g10", "type": "gantt", "x": pad, "y": 130, "w": W - 2 * pad, "h": 32, "t0": 0, "t1": T, "bars": [], "label": "RR q = 10 (never expires)"},
                    {"id": "know", "type": "text", "x": pad, "y": 210 if wide else 226, "text": "", "size": 13 if wide else 12, "weight": "bold"},
                ],
                "steps": p08_steps(small, big)}

    return responsive(build)


def p08_steps(small, big):
    out, shown = [], []
    for s in small.slices:
        shown.append({"from": num(s.start), "to": num(s.end), "label": s.name})
        out.append({
            "caption": f"q = {Q}: {s.name} runs {fmt(s.start)}–{fmt(s.end)}" + (" and finishes." if s.why == "done" else f"; the timer fires with {fmt(s.left)} left and {s.name} goes to the back."),
            "patches": [{"id": "g2", "set": {"bars": [dict(b) for b in shown], "cursor": num(s.end)}}],
        })
    out.append({
        "caption": f"q = 10: the quantum is longer than every burst (longest is 8), so the timer never fires. Each process runs its whole burst in one turn, in arrival order — the bottom chart is exactly FCFS. The policy degenerates to first come first serve (option C).",
        "patches": [{"id": "g10", "set": {"bars": bars(big.gantt())}},
                    {"id": "know", "set": {"text": "q > max burst => FCFS (option C)"}}],
    })
    return out


SCENES = {
    "os-rr-gantt": rr_gantt,
    "os-rr-tie-rule": tie_rule,
    "os-rr-response-bound": response_bound,
    "os-rr-overhead": overhead,
    "os-rr-quantum-sweep": quantum_sweep,
    "os-rr-cs-count": cs_count,
    "os-rr-io": rr_io,
    "os-rr-compare": compare,
    "os-rr-pyq-1993": pyq_1993,
    "os-rr-pyq-1996": pyq_1996,
    "os-rr-pyq-2012": pyq_2012,
    "os-rr-pyq-2020": pyq_2020,
    "os-rr-pyq-2022": pyq_2022,
    "os-rr-pyq-2014": pyq_2014,
    "os-rr-pyq-1998": pyq_1998,
    "os-rr-pyq-2008": pyq_2008,
}

if __name__ == "__main__":
    for name, fn in SCENES.items():
        print(save_viz(name, fn()))
