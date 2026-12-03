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
        ]
        return {"title": "Two processes reach the queue at the same instant", "height": 380 if wide else 410,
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
        out.append({
            "caption": f"Up to t = {fmt(t)}. Top: {ea}. Bottom: {eb}.",
            "patches": [
                {"id": "ga", "set": {"bars": clip(a, t), "cursor": num(t)}},
                {"id": "gb", "set": {"bars": clip(b, t), "cursor": num(t)}},
                {"id": "qa", "set": {"items": qa}},
                {"id": "qb", "set": {"items": qb}},
            ],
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
    first_round = [x for x in g if x[1] <= gap1]

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        return {"title": "How long until a process runs again?", "height": 300,
                "intro": f"Four CPU-bound processes, each needing 6, all ready at 0. Quantum q = {BQ}, and every switch between processes costs s = {BS} (orange).",
                "elements": [
                    {"id": "g", "type": "gantt", "x": pad, "y": 40, "w": W - 2 * pad, "h": 36, "t0": 0, "t1": T, "bars": [], "cursor": 0, "label": "CPU"},
                    {"id": "gap", "type": "gantt", "x": pad, "y": 130, "w": W - 2 * pad, "h": 28, "t0": 0, "t1": T, "bars": [], "label": "P1 is away from the CPU"},
                    {"id": "f1", "type": "text", "x": W / 2, "y": 222, "text": "", "anchor": "middle", "size": 14 if wide else 12},
                    {"id": "f2", "type": "text", "x": W / 2, "y": 252, "text": "", "anchor": "middle", "size": 14 if wide else 12},
                ],
                "steps": [
                    {"caption": f"P1 runs its first quantum, 0 to {fmt(gap0)}, and goes to the back of the queue.",
                     "patches": [{"id": "g", "set": {"bars": bars(first_round[:1]), "cursor": num(gap0)}}]},
                    {"caption": f"Now each of the other {n - 1} processes gets one quantum, and every change of process costs a switch. P1 gets the CPU again at {fmt(gap1)}.",
                     "patches": [{"id": "g", "set": {"bars": bars(first_round), "cursor": num(gap1)}},
                                 {"id": "gap", "set": {"bars": [{"from": num(gap0), "to": num(gap1), "label": f"away {fmt(gap1 - gap0)}", "tone": "warning", "fill": "none"}]}}]},
                    {"caption": f"Count what fits in the gap: (n − 1) quanta of the others and n switches (into each of them, and back into P1): (n − 1)q + ns = {n - 1}·{BQ} + {n}·{BS} = {fmt(gap1 - gap0)}. With s = 0 this is the textbook bound (n − 1)q.",
                     "patches": [{"id": "f1", "set": {"text": f"gap = (n−1)q + ns = {n - 1}·{BQ} + {n}·{BS} = {fmt(gap1 - gap0)}"}}]},
                    {"caption": f"Measured from start to start instead, the cycle is n(q + s) = {n}·{BQ + BS} = {n * (BQ + BS)}. GATE 1998 counts the gap after a turn ends, giving (n − 1)q + ns ≤ t.",
                     "patches": [{"id": "f2", "set": {"text": f"start to start = n(q + s) = {n * (BQ + BS)}"}}]},
                    {"caption": f"The rest of the schedule repeats the pattern. Everything ends at {fmt(r.makespan)}: {fmt(r.busy())} units of work and {fmt(r.makespan - r.busy())} of switching, so useful utilisation is {pct(r.utilisation())} %.",
                     "patches": [{"id": "g", "set": {"bars": bars(g), "cursor": T}}]},
                ]}

    return responsive(build)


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
        return {"title": "A small quantum spends the CPU on switching", "height": 430,
                "intro": f"Three jobs of 4 units each, all ready at 0. Every switch between processes costs {OVER_S} unit (orange). Top: q = 2. Bottom: q = 4.",
                "elements": [
                    {"id": "g2", "type": "gantt", "x": pad, "y": 40, "w": W - 2 * pad, "h": 32, "t0": 0, "t1": T, "bars": [], "label": "q = 2"},
                    {"id": "g4", "type": "gantt", "x": pad, "y": 124, "w": W - 2 * pad, "h": 32, "t0": 0, "t1": T, "bars": [], "label": "q = 4"},
                    {"id": "ch", "type": "chart", "x": pad + (60 if wide else 0), "y": 200, "w": W - 2 * pad - (120 if wide else 0), "h": 215,
                     "bars": [{"label": f"q={q}", "value": 0} for q in UTIL_Q], "max": 100, "unit": "%", "label": f"useful share q/(q+s), s = {OVER_S}"},
                ],
                "steps": [
                    {"caption": f"q = 2: each job needs two slices, so the CPU changes process {switches(r2.gantt())} times. Work 12, switching {fmt(r2.makespan - 12)}: everything ends at {fmt(r2.makespan)}, useful utilisation {pct(r2.utilisation())} %.",
                     "patches": [{"id": "g2", "set": {"bars": bars(r2.gantt())}}]},
                    {"caption": f"q = 4: each job finishes in one slice. Only {switches(r4.gantt())} switches; everything ends at {fmt(r4.makespan)}, utilisation {pct(r4.utilisation())} %. With q at least the longest burst, round robin is just FCFS.",
                     "patches": [{"id": "g4", "set": {"bars": bars(r4.gantt())}}]},
                    {"caption": "In the long run, when every quantum is used in full, each q units of work cost one switch: the useful share is q/(q + s). Small quanta first: " + ", ".join(f"q = {q}: {pct(Fraction(q, q + OVER_S))} %" for q in UTIL_Q[:2]) + ".",
                     "patches": [{"id": "ch", "set": {"bars": [{"label": f"q={q}", "value": pct(Fraction(q, q + OVER_S)) if q <= 2 else 0, "tone": "danger"} for q in UTIL_Q]}}]},
                    {"caption": "Then larger ones: " + ", ".join(f"q = {q}: {pct(Fraction(q, q + OVER_S))} %" for q in UTIL_Q[2:]) + ". Doubling q roughly halves the waste, but every extra unit of q also delays everyone else's next turn.",
                     "patches": [{"id": "ch", "set": {"bars": [{"label": f"q={q}", "value": pct(Fraction(q, q + OVER_S)), "tone": "danger" if q <= 2 else ("warning" if q < 8 else "success")} for q in UTIL_Q]}}]},
                ]}

    return responsive(build)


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
            els.append({"id": f"g{i}", "type": "gantt", "x": pad, "y": 36 + i * 76, "w": W - 2 * pad, "h": 26, "t0": 0, "t1": T, "bars": [], "label": name, "size": 12})
        cw = (W - 2 * pad - (30 if wide else 10)) / 2
        els.append({"id": "cw", "type": "chart", "x": pad, "y": 340, "w": cw, "h": 180, "bars": [{"label": short(n), "value": 0} for n, _ in algos], "max": 8, "label": "average waiting"})
        els.append({"id": "cr", "type": "chart", "x": pad + cw + (30 if wide else 10), "y": 340, "w": cw, "h": 180, "bars": [{"label": short(n), "value": 0} for n, _ in algos], "max": 8, "label": "average response"})
        return {"title": "Round robin against FCFS, SJF and SRTF", "height": 540,
                "intro": "The running example under four policies. Round robin needs no burst lengths; SJF and SRTF need to know them in advance.",
                "elements": els, "steps": cmp_steps(algos)}

    return responsive(build)


def cmp_steps(algos):
    out = []
    for i, (name, r) in enumerate(algos):
        out.append({"caption": f"{name}: average waiting {fmt(r.avg_waiting)}, average turnaround {fmt(r.avg_turnaround)}, average response {fmt(r.avg_response)}.",
                    "patches": [{"id": f"g{i}", "set": {"bars": bars(r.gantt())}},
                                {"id": "cw", "set": {"bars": [{"label": short(n), "value": num(x.avg_waiting) if k <= i else 0, "tone": "accent" if k == i else "info"} for k, (n, x) in enumerate(algos)]}},
                                {"id": "cr", "set": {"bars": [{"label": short(n), "value": num(x.avg_response) if k <= i else 0, "tone": "accent" if k == i else "info"} for k, (n, x) in enumerate(algos)]}}]})
    rr_ = algos[-1][1]
    best_rt = min(x.avg_response for _, x in algos)
    out.append({"caption": f"Round robin has the worst average waiting ({fmt(rr_.avg_waiting)}) but the best average response ({fmt(rr_.avg_response)}). SRTF minimises waiting but must know every burst. That trade is the whole story of round robin: quick first answers, later finishes.",
                "patches": [{"id": "cw", "set": {"bars": [{"label": short(n), "value": num(x.avg_waiting), "tone": "danger" if n.startswith("RR") else ("success" if n == "SRTF" else "info")} for n, x in algos]}},
                            {"id": "cr", "set": {"bars": [{"label": short(n), "value": num(x.avg_response), "tone": "success" if x.avg_response == best_rt else "info"} for n, x in algos]}}]})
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
}

if __name__ == "__main__":
    for name, fn in SCENES.items():
        print(save_viz(name, fn()))
