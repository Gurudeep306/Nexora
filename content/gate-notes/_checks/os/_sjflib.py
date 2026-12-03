"""Helpers for OS Chapter 2, Lesson 2 (SJF, SRTF, LJF, LRTF, HRRN, exponential averaging).

schedlib.py stays the reference scheduler. This file adds what Lesson 2 needs on top of it:

- ``tick_run``: a unit-step simulator that re-decides at EVERY time unit. It is the
  GATE reading of LRTF (a running process is overtaken the moment another one has
  as much or more remaining time, ties by the lowest id) and an independent second
  implementation of SRTF, used to cross-check schedlib on every SRTF example.
- ``best_nonpreemptive``: brute force over every order, each job started as early as
  possible, to find the schedule with the least total turnaround (it may idle on purpose).
- ``exp_avg``: exponential averaging of burst lengths.
- ``hrrn_trace``: the response ratios at each HRRN decision.
- ``switches``: context switches in a Gantt chart.
"""
from fractions import Fraction
from itertools import permutations

from schedlib import make, run


def tick_run(table, rule, keep_on_tie=True, step=1):
    """Unit-step simulation. rule: 'srtf' (least remaining) or 'lrtf' (most remaining).

    Ties between WAITING processes go to the earlier arrival, then the earlier listed one
    (the lower id). With keep_on_tie the running process keeps the CPU on a tie; without it
    the tie-break decides even against the running process (GATE 2006's LRTF rule).
    Returns (gantt, completion) with gantt merged into (start, end, name) runs.
    """
    step = Fraction(step)
    procs = [(n, Fraction(a), Fraction(b), i) for i, (n, a, b) in enumerate(table)]
    left = {n: b for n, _, b, _ in procs}
    arr = {n: a for n, a, _, _ in procs}
    order = {n: i for n, _, _, i in procs}
    t = Fraction(0)
    cur = None
    segs, completion = [], {}
    sign = 1 if rule == "srtf" else -1
    while len(completion) < len(procs):
        ready = [n for n in left if arr[n] <= t and n not in completion]
        if not ready:
            segs.append((t, t + step, "idle"))
            t += step
            continue
        best = min(ready, key=lambda n: (sign * left[n], arr[n], order[n]))
        if keep_on_tie and cur in ready and left[cur] == left[best]:
            best = cur
        if rule == "lrtf" and not keep_on_tie:
            best = min(ready, key=lambda n: (-left[n], order[n]))
        cur = best
        segs.append((t, t + step, cur))
        left[cur] -= step
        t += step
        if left[cur] == 0:
            completion[cur] = t
            cur = None
    g = []
    for s, e, l in segs:
        if g and g[-1][2] == l and g[-1][1] == s:
            g[-1] = (g[-1][0], e, l)
        else:
            g.append((s, e, l))
    return g, completion


def metrics(table, completion):
    tat = {n: completion[n] - Fraction(a) for n, a, _ in table}
    wt = {n: tat[n] - Fraction(b) for n, a, b in table}
    return tat, wt


def avg(d):
    return sum(d.values()) / len(d)


def best_nonpreemptive(table):
    """Every order, each job started as early as possible. Returns a list of
    (total turnaround, order, gantt, idle) sorted best first."""
    out = []
    for perm in permutations(range(len(table))):
        t = Fraction(0)
        g, idle, total = [], Fraction(0), Fraction(0)
        for i in perm:
            n, a, b = table[i][0], Fraction(table[i][1]), Fraction(table[i][2])
            if a > t:
                g.append((t, a, "idle"))
                idle += a - t
                t = a
            g.append((t, t + b, n))
            t += b
            total += t - a
        out.append((total, [table[i][0] for i in perm], g, idle))
    out.sort(key=lambda x: (x[0], x[1]))
    return out


def exp_avg(tau0, alpha, actual):
    """tau[0] = tau0; tau[n+1] = alpha * t[n] + (1 - alpha) * tau[n]."""
    alpha = Fraction(alpha)
    taus = [Fraction(tau0)]
    for t in actual:
        taus.append(alpha * Fraction(t) + (1 - alpha) * taus[-1])
    return taus


def hrrn_trace(table):
    """Run HRRN (non-preemptive) with schedlib and list each decision:
    (time, [(name, waited, burst, ratio)], chosen)."""
    r = run(make(table), "hrrn")
    arr = {n: Fraction(a) for n, a, _ in table}
    burst = {n: Fraction(b) for n, _, b in table}
    out = []
    for t, n, queue in r.log:
        if n is None:
            continue
        cands = [n] + list(queue)
        rows = [(m, t - arr[m], burst[m], (t - arr[m] + burst[m]) / burst[m]) for m in sorted(cands, key=lambda m: (arr[m], m))]
        out.append((t, rows, n))
    return r, out


def switches(gantt):
    """Context switches: each time the CPU starts a process other than the last one it ran
    (idle gaps are skipped over; the first dispatch is not counted)."""
    names = [l for _, _, l in gantt if l not in ("idle", "cs")]
    return sum(1 for a, b in zip(names, names[1:]) if a != b)


def srtf(table):
    """schedlib's SRTF, cross-checked against the unit-step simulator."""
    r = run(make(table), "srtf")
    from math import lcm
    den = lcm(*[Fraction(x).denominator for _, a, b in table for x in (a, b)])
    g, comp = tick_run(table, "srtf", step=Fraction(1, den))
    assert comp == r.completion, ("SRTF implementations disagree", comp, r.completion)
    assert [x for x in g if x[2] != "idle"] == [x for x in r.gantt() if x[2] != "idle"], (g, r.gantt())
    return r
