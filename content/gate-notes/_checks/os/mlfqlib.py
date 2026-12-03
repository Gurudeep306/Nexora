"""Reference simulators for OS Chapter 2, Lesson 4 (priority, aging, multilevel queues).

schedlib.py already does plain priority scheduling (preemptive or not, with I/O).
This file adds what schedlib does not model, with the same conventions:

- ``mlq``: queues of different priority (level 0 is the highest), each with its
  own policy (a quantum for round robin, or None for FCFS), with optional
  feedback (multilevel feedback queue: demotion after a full allotment), a
  periodic priority boost, the old "reset on I/O" accounting, and time slicing
  between the queues. Priority with round robin among equals is an ``mlq`` with
  one queue per priority value.
- ``aging``: preemptive priority where the priority NUMBER of a process drops by
  one for every ``every`` units it has spent waiting in the ready queue.
- ``wait_priority``: priority = time waited so far, re-evaluated every T (GATE 2013).
- ``multi_cpu``: non-preemptive priority on several processors, each with its own
  priority order (GATE 2025).

Shared conventions (stated in the lesson):
- Times are integers; ``mlq`` and ``aging`` advance one time unit per tick.
- A smaller priority number or level is a higher priority.
- Arrivals (and I/O completions) at time t join the tail of their queue before a
  process whose quantum expired at t (the round-robin convention of schedlib).
- A process preempted by a higher queue goes back to the FRONT of its own queue and keeps
  the time it has already used of its allotment at that level.
- Waiting time = time in the ready queue = completion − arrival − CPU − I/O.
"""
from dataclasses import dataclass, field
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from schedlib import make, run  # noqa: E402


@dataclass
class Sim:
    segments: list            # (start, end, label), merged; label = name or "idle"
    completion: dict
    first_run: dict
    waiting: dict
    turnaround: dict
    response: dict
    names: list
    # one snapshot per tick: (t, running, {level: [names]}, {name: level}, extra)
    trace: list = field(default_factory=list)
    io: dict = field(default_factory=dict)   # name -> [(start, end)] of I/O bursts

    @property
    def avg_waiting(self):
        from fractions import Fraction
        return Fraction(sum(self.waiting.values()), len(self.waiting))

    @property
    def avg_turnaround(self):
        from fractions import Fraction
        return Fraction(sum(self.turnaround.values()), len(self.turnaround))

    @property
    def makespan(self):
        return max(self.completion.values())


def _merge(ticks):
    out = []
    for t, label in ticks:
        if out and out[-1][2] == label and out[-1][1] == t:
            out[-1] = (out[-1][0], t + 1, label)
        else:
            out.append((t, t + 1, label))
    return out


def _norm(table):
    """(name, arrival, bursts[, extra]) -> dicts; bursts alternate CPU, I/O, CPU…"""
    procs = []
    for i, row in enumerate(table):
        name, arr, bursts = row[0], row[1], row[2]
        if not isinstance(bursts, (list, tuple)):
            bursts = [bursts]
        procs.append({"name": name, "arrival": int(arr), "bursts": [int(b) for b in bursts],
                      "extra": row[3] if len(row) > 3 else 0, "order": i})
    return procs


def mlq(table, quanta, level_of=None, feedback=False, boost=None, preempt=True, reset_on_io=False, pattern=None):
    """Multilevel queue (feedback=False) or multilevel feedback queue (feedback=True).

    table: (name, arrival, bursts[, start level]); quanta[k] = quantum (allotment) of
    level k, None = FCFS. level_of overrides start levels (default: the row's 4th
    field, else 0). boost = S moves every process to level 0 at S, 2S, …
    reset_on_io: the old rule (a process that blocks before its allotment is used
    keeps its level AND gets a fresh allotment). Default is the better accounting:
    time used at a level adds up across bursts. pattern: time slicing between the
    queues: at tick t the queue pattern[t % len(pattern)] is served first (if it is
    empty, the highest non-empty queue is served); None = fixed priority.
    """
    procs = _norm(table)
    by = {p["name"]: p for p in procs}
    L = len(quanta)
    level = {p["name"]: (level_of or {}).get(p["name"], p["extra"]) for p in procs}
    queues = [[] for _ in range(L)]
    used = {p["name"]: 0 for p in procs}
    burst_i = {p["name"]: 0 for p in procs}
    left = {p["name"]: p["bursts"][0] for p in procs}
    io_until, io_log = {}, {p["name"]: [] for p in procs}
    completion, first_run, waiting = {}, {}, {p["name"]: 0 for p in procs}
    running, requeue = None, None
    ticks, trace = [], []
    t = 0
    total = len(procs)
    while len(completion) < total:
        # 1. arrivals and I/O completions at t, in (time, listed order).
        events = sorted([(p["order"], p["name"]) for p in procs if p["arrival"] == t] +
                        [(by[n]["order"], n) for n, u in io_until.items() if u == t])
        for _, n in events:
            io_until.pop(n, None)
            queues[level[n]].append(n)
        if requeue is not None:
            queues[level[requeue]].append(requeue)
            requeue = None
        # 2. priority boost.
        if boost and t > 0 and t % boost == 0:
            everyone = [n for q in queues for n in q]
            if running is not None:
                everyone = [running] + everyone
                running = None
            for q in queues:
                q.clear()
            for n in everyone:
                level[n], used[n] = 0, 0
            queues[0].extend(everyone)
        # 3. who should be served now?
        want = None
        if pattern is not None:
            k = pattern[t % len(pattern)]
            if queues[k] or (running is not None and level[running] == k):
                want = k
        if running is not None and preempt:
            top = min([k for k in range(L) if queues[k]], default=None)
            if want is not None and level[running] != want and queues[want]:
                queues[level[running]].insert(0, running)
                running = None
            elif want is None and top is not None and top < level[running]:
                queues[level[running]].insert(0, running)
                running = None
        if running is None:
            order = ([want] if want is not None else []) + list(range(L))
            for k in order:
                if queues[k]:
                    running = queues[k].pop(0)
                    break
        snap_q = {k: list(q) for k, q in enumerate(queues)}
        trace.append((t, running, snap_q, dict(level)))
        if running is None:
            ticks.append((t, "idle"))
            t += 1
            continue
        n = running
        first_run.setdefault(n, t)
        ticks.append((t, n))
        for q in queues:
            for m in q:
                waiting[m] += 1
        left[n] -= 1
        used[n] += 1
        t += 1
        if left[n] == 0:
            burst_i[n] += 1
            p = by[n]
            if burst_i[n] >= len(p["bursts"]):
                completion[n] = t
            else:
                io = p["bursts"][burst_i[n]]
                io_log[n].append((t, t + io))
                io_until[n] = t + io
                burst_i[n] += 1
                left[n] = p["bursts"][burst_i[n]]
                if feedback and quanta[level[n]] is not None and used[n] >= quanta[level[n]]:
                    level[n], used[n] = min(level[n] + 1, L - 1), 0
                elif reset_on_io:
                    used[n] = 0
            running = None
            continue
        q = quanta[level[n]]
        if q is not None and used[n] >= q:
            if feedback:
                level[n] = min(level[n] + 1, L - 1)
            used[n] = 0
            requeue = n
            running = None
    turnaround = {p["name"]: completion[p["name"]] - p["arrival"] for p in procs}
    for p in procs:
        n = p["name"]
        assert waiting[n] == turnaround[n] - sum(p["bursts"]), (n, "WT = TAT − CPU − I/O")
    response = {n: first_run[n] - by[n]["arrival"] for n in by}
    return Sim(_merge(ticks), completion, first_run, waiting, turnaround, response,
               [p["name"] for p in procs], trace, io_log)


def prio_rr(table, quantum):
    """Preemptive priority, round robin (quantum) among equal priorities.
    table: (name, arrival, burst, priority) with smaller = higher."""
    levels = sorted({row[3] for row in table})
    return mlq([(r[0], r[1], r[2], levels.index(r[3])) for r in table], [quantum] * len(levels))


def aging(table, every=None, preemptive=True, horizon=None):
    """Priority scheduling with aging. table: (name, arrival, burst, priority).
    A waiting process's priority number drops by 1 (not below 0) for every `every`
    units it has spent in the ready queue; it keeps the improved value until it ends.
    every=None: no aging. horizon: stop the simulation at this time (for starvation)."""
    procs = _norm(table)
    by = {p["name"]: p for p in procs}
    left = {p["name"]: p["bursts"][0] for p in procs}
    waited = {p["name"]: 0 for p in procs}
    ready, running = [], None
    completion, first_run, ticks, trace = {}, {}, [], []

    def eff(n):
        base = by[n]["extra"]
        return max(0, base - waited[n] // every) if every else base

    t = 0
    while len(completion) < len(procs) and (horizon is None or t < horizon):
        for p in procs:
            if p["arrival"] == t:
                ready.append(p["name"])
        if ready:
            best = min(ready, key=lambda n: (eff(n), by[n]["arrival"], by[n]["order"]))
            if running is None:
                running = best
                ready.remove(best)
            elif preemptive and eff(best) < eff(running):
                ready.append(running)
                running = best
                ready.remove(best)
        trace.append((t, running, list(ready), {n: eff(n) for n in by if n not in completion and by[n]["arrival"] <= t}))
        if running is None:
            ticks.append((t, "idle"))
            t += 1
            continue
        first_run.setdefault(running, t)
        ticks.append((t, running))
        for n in ready:
            waited[n] += 1
        left[running] -= 1
        t += 1
        if left[running] == 0:
            completion[running] = t
            running = None
    return {"segments": _merge(ticks), "completion": completion, "first_run": first_run,
            "waited": waited, "trace": trace, "eff": {n: eff(n) for n in by}}


def wait_priority(table, T):
    """GATE 2013: priority = time waited so far (bigger = higher), re-evaluated every
    T units (and when the running process ends). Ties: listed order. No I/O."""
    procs = _norm(table)
    left = {p["name"]: p["bursts"][0] for p in procs}
    waited = {p["name"]: 0 for p in procs}
    t, segs = 0, []
    alive = [p["name"] for p in procs]
    while alive:
        ready = [n for n in alive if next(p for p in procs if p["name"] == n)["arrival"] <= t]
        assert ready, "all arrive at 0 in this model"
        n = max(ready, key=lambda m: (waited[m], -[p["name"] for p in procs].index(m)))
        run_for = min(T, left[n])
        for m in ready:
            if m != n:
                waited[m] += run_for
        segs.append((t, t + run_for, n))
        left[n] -= run_for
        t += run_for
        if left[n] == 0:
            alive.remove(n)
    out = []
    for s, e, l in segs:
        if out and out[-1][2] == l and out[-1][1] == s:
            out[-1] = (out[-1][0], e, l)
        else:
            out.append((s, e, l))
    return out


def multi_cpu(table, ranks, cpus=("M1", "M2")):
    """Non-preemptive priority on several processors.

    table: (name, arrival, burst). ranks: one dict per processor, name -> rank
    (1 = highest), or one dict shared by all. Whenever processors are free, each
    free processor (in the listed order) takes the waiting process that is highest
    in ITS order. If two free processors want the same process at the same instant
    and their orders differ, the rule is ambiguous and we raise ValueError.
    Returns {cpu: [(start, end, name)]}, start times and waiting times."""
    if isinstance(ranks, dict):
        ranks, shared = [ranks] * len(cpus), True
    else:
        shared = len({tuple(sorted(r.items())) for r in ranks}) == 1
    procs = _norm(table)
    free_at = {c: 0 for c in cpus}
    lanes = {c: [] for c in cpus}
    start, waiting = {}, {}
    todo = list(procs)
    t = 0
    while todo:
        waiting_now = [p for p in todo if p["arrival"] <= t]
        free = [c for c in cpus if free_at[c] <= t]
        wants = {}
        for i, c in enumerate(cpus):
            if c in free and waiting_now:
                wants[c] = min(waiting_now, key=lambda p: (ranks[i][p["name"]], p["order"]))
        if not shared and len({id(p) for p in wants.values()}) < len(wants):
            raise ValueError(f"ambiguous at t={t}: {', '.join(c for c in wants)} all want the same process")
        for i, c in enumerate(cpus):
            if c in free and waiting_now:
                p = min(waiting_now, key=lambda p: (ranks[i][p["name"]], p["order"]))
                waiting_now.remove(p)
                todo.remove(p)
                start[p["name"]] = t
                waiting[p["name"]] = t - p["arrival"]
                end = t + p["bursts"][0]
                lanes[c].append((t, end, p["name"]))
                free_at[c] = end
        times = [free_at[c] for c in cpus if free_at[c] > t] + [p["arrival"] for p in todo if p["arrival"] > t]
        if not todo:
            break
        t = min(times)
    return {"lanes": lanes, "start": start, "waiting": waiting,
            "completion": {n: s + next(p["bursts"][0] for p in procs if p["name"] == n) for n, s in start.items()}}


# ── Self-test ────────────────────────────────────────────────────────────────

def _self_test():
    # One queue with a quantum is plain round robin: agree with schedlib on random cases.
    import random
    rnd = random.Random(4)
    for _ in range(200):
        n = rnd.randint(1, 5)
        tab = sorted([(f"P{i}", rnd.randint(0, 8), rnd.randint(1, 7)) for i in range(n)], key=lambda r: r[1])
        q = rnd.randint(1, 4)
        a = mlq(tab, [q])
        b = run(make(tab), "rr", quantum=q)
        assert [(int(s), int(e), l) for s, e, l in b.gantt()] == a.segments, (tab, q)
        # One FCFS queue is FCFS.
        assert [(int(s), int(e), l) for s, e, l in run(make(tab), "fcfs").gantt()] == mlq(tab, [None]).segments
        # Distinct priorities, huge quantum: preemptive priority.
        tp = [(r[0], r[1], r[2], i) for i, r in enumerate(rnd.sample(tab, len(tab)))]
        tp.sort(key=lambda r: r[1])
        c = prio_rr(tp, 10 ** 6)
        d = run(make(tp), "prio", preemptive=True)
        assert [(int(s), int(e), l) for s, e, l in d.gantt()] == c.segments, tp
        # Aging switched off is preemptive priority too.
        e = aging(tp)
        assert [(int(s), int(e_), l) for s, e_, l in d.gantt()] == e["segments"], tp
        # GATE 2013: waiting-time priority with all arrivals at 0 is round robin with quantum T.
        t0 = [(r[0], 0, r[2]) for r in tab]
        assert wait_priority(t0, q) == [(int(s), int(e_), l) for s, e_, l in run(make(t0), "rr", quantum=q).gantt()], (t0, q)
    # MLFQ: a 1-unit job stays at the top; a long job sinks.
    s = mlq([("A", 0, 9), ("B", 2, 1)], [2, 4, None], feedback=True)
    assert s.segments == [(0, 2, "A"), (2, 3, "B"), (3, 10, "A")], s.segments
    assert s.trace[-1][3]["A"] == 2
    # Two CPUs, GATE 2025: waits 0, 0, 16, 20.
    m = multi_cpu([("P1", 0, 20), ("P2", 0, 16), ("P3", 0, 25), ("P4", 0, 10)],
                  [{"P1": 1, "P3": 2, "P2": 3, "P4": 4}, {"P2": 1, "P3": 2, "P4": 3, "P1": 4}])
    assert m["waiting"] == {"P1": 0, "P2": 0, "P3": 16, "P4": 20}, m
    print("mlfqlib self-test: ok")


if __name__ == "__main__":
    _self_test()
