"""Reference real-time scheduler for OS Chapter 2, Lesson 6 (real-time scheduling).

Every real-time timeline, response time, deadline miss, utilisation bound and
admission decision in the lesson, its scenes and its practice answers comes from
here. Run directly, it self-tests on cases small enough to check by hand.

Model (stated in the lesson):

- A periodic task has a name, a period p, an execution time t (worst case, the
  same for every job), a relative deadline d (default d = p, an "implicit"
  deadline) and a phase (first release, default 0). Job k (k = 0, 1, …) is
  released at phase + k·p and must finish by its release + d.
- One CPU, fully preemptive, zero context-switch cost.
- Policies:
    rms   fixed priority, shorter period = higher priority (rate monotonic);
    dm    fixed priority, shorter relative deadline = higher priority;
    fixed fixed priority in the order the tasks are listed (first = highest);
    edf   dynamic priority, earlier absolute deadline = higher priority.
  Ties: RMS/DM ties go to the task listed first. EDF ties go to the job already
  running (no needless preemption), then to the task listed first.
- A job still unfinished at its absolute deadline has MISSED it. With
  on_miss="abort" (default) it is dropped at that instant; with "continue" it
  keeps running late at its old priority.
- The simulation runs from 0 to `until` (default: the hyperperiod, the LCM of the
  periods, plus the largest phase). For synchronous tasks (all phases 0) with
  d ≤ p this window is enough: a set with no miss in [0, H) never misses.

segments: (start, end, label) with label a task name or "idle"; consecutive
pieces of the same job are merged.
"""
from dataclasses import dataclass, field
from fractions import Fraction
from math import lcm, ceil, log
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[4]


@dataclass
class Task:
    name: str
    period: Fraction
    wcet: Fraction
    deadline: Fraction = None
    phase: Fraction = Fraction(0)
    order: int = 0

    def __post_init__(self):
        self.period = Fraction(self.period)
        self.wcet = Fraction(self.wcet)
        self.deadline = Fraction(self.period if self.deadline is None else self.deadline)
        self.phase = Fraction(self.phase)

    @property
    def u(self):
        return self.wcet / self.period


def tasks(table):
    """table: list of (name, period, wcet[, deadline])."""
    return [Task(*row, order=i) for i, row in enumerate(table)]


def utilisation(ts):
    return sum(t.u for t in ts)


def hyperperiod(ts):
    """LCM of the periods (integer or rational periods)."""
    den = lcm(*[t.period.denominator for t in ts])
    return Fraction(lcm(*[int(t.period * den) for t in ts]), den)


def ll_bound(n):
    """Liu–Layland utilisation bound n(2^(1/n) − 1) as a float."""
    return n * (2 ** (1 / n) - 1)


LN2 = log(2)


@dataclass
class Job:
    task: Task
    k: int
    release: Fraction
    deadline: Fraction
    left: Fraction
    finish: Fraction = None
    missed: bool = False

    @property
    def name(self):
        return f"{self.task.name}.{self.k + 1}"


@dataclass
class RTResult:
    tasks: list
    policy: str
    until: Fraction
    segments: list
    jobs: list
    misses: list  # (time, job)
    log: list = field(default_factory=list)  # (time, chosen job name or None, [ready job names])

    def gantt(self):
        out = []
        for s, e, l in self.segments:
            if out and out[-1][2] == l and out[-1][1] == s:
                out[-1] = (out[-1][0], e, l)
            elif e > s:
                out.append((s, e, l))
        return out

    @property
    def ok(self):
        return not self.misses

    def first_miss(self):
        return self.misses[0] if self.misses else None

    def job(self, name):
        return next(j for j in self.jobs if j.name == name)

    def response(self, task_name):
        """Worst response time (finish − release) over the finished jobs of a task."""
        return max(j.finish - j.release for j in self.jobs if j.task.name == task_name and j.finish is not None)

    def busy(self):
        return sum(e - s for s, e, l in self.segments if l != "idle")

    def releases(self):
        return sorted({(j.release, j.task.name) for j in self.jobs})


def simulate(ts, policy="rms", until=None, on_miss="abort"):
    ts = list(ts)
    if until is None:
        until = hyperperiod(ts) + max(t.phase for t in ts)
    until = Fraction(until)
    rank = {t.name: i for i, t in enumerate(ts)}
    if policy == "rms":
        prio = {t.name: (t.period, t.order) for t in ts}
    elif policy == "dm":
        prio = {t.name: (t.deadline, t.order) for t in ts}
    elif policy == "fixed":
        prio = {t.name: (rank[t.name],) for t in ts}
    elif policy == "edf":
        prio = None
    else:
        raise ValueError(policy)

    def key(j, running):
        if prio is None:
            return (j.deadline, 0 if j is running else 1, j.task.order, j.k)
        return (prio[j.task.name], j.k)

    jobs, active, misses, segments, log = [], [], [], [], []
    nxt = {t.name: 0 for t in ts}

    def release(now):
        for t in ts:
            while t.phase + nxt[t.name] * t.period <= now and t.phase + nxt[t.name] * t.period < until:
                k = nxt[t.name]
                r = t.phase + k * t.period
                j = Job(t, k, r, r + t.deadline, t.wcet)
                jobs.append(j)
                active.append(j)
                nxt[t.name] += 1

    def check_misses(now):
        for j in list(active):
            if j.deadline <= now and j.left > 0 and not j.missed:
                j.missed = True
                misses.append((j.deadline, j))
                if on_miss == "abort":
                    active.remove(j)

    def next_release():
        c = [t.phase + nxt[t.name] * t.period for t in ts]
        c = [x for x in c if x < until]
        return min(c) if c else None

    now = Fraction(0)
    running = None
    while now < until:
        release(now)
        check_misses(now)
        if running is not None and running not in active:
            running = None
        if not active:
            nr = next_release()
            end = until if nr is None else min(nr, until)
            log.append((now, None, []))
            segments.append((now, end, "idle"))
            now = end
            continue
        j = min(active, key=lambda x: key(x, running))
        ready = [x.name for x in sorted(active, key=lambda x: key(x, j)) if x is not j]
        if j is not running:
            log.append((now, j.name, ready))
        running = j
        # Run until: the job ends, the next release (may preempt), or a pending deadline (miss check).
        horizon = min(now + j.left, until)
        nr = next_release()
        if nr is not None:
            horizon = min(horizon, nr)
        dls = [x.deadline for x in active if x.deadline > now and not x.missed]
        if dls:
            horizon = min(horizon, min(dls))
        segments.append((now, horizon, j.task.name))
        j.left -= horizon - now
        now = horizon
        if j.left == 0:
            j.finish = now
            active.remove(j)
            running = None
    check_misses(now)
    return RTResult(ts, policy, until, segments, jobs, misses, log)


def rta(ts):
    """Exact response-time analysis for fixed priorities in the listed order
    (first = highest), d ≤ p, synchronous release. Returns the list of worst-case
    response times (None if the iteration passes the deadline) and the
    iterations for each task."""
    out, its = [], []
    for i, t in enumerate(ts):
        hp = ts[:i]
        r = t.wcet + sum(h.wcet for h in hp)
        seq = [r]
        while True:
            nr = t.wcet + sum(ceil(r / h.period) * h.wcet for h in hp)
            if nr == r:
                break
            r = nr
            seq.append(r)
            if r > t.deadline:
                break
        out.append(r if r <= t.deadline else None)
        its.append(seq)
    return out, its


def by_rate(ts):
    """Tasks sorted into rate-monotonic priority order (stable)."""
    return sorted(ts, key=lambda t: (t.period, t.order))


def fmt(x):
    x = Fraction(x)
    return str(x.numerator) if x.denominator == 1 else f"{float(x):g}"


def _self_test():
    # One task: runs at each release.
    r = simulate(tasks([("A", 5, 2)]))
    assert r.gantt() == [(0, 2, "A"), (2, 5, "idle")] and r.ok
    # Harmonic periods at U = 1 are RMS-schedulable.
    r = simulate(tasks([("A", 4, 2), ("B", 8, 4)]), "rms")
    assert r.ok and r.busy() == 8
    # RMS misses at U = 2/5 + 4/7 = 0.97; EDF does not.
    s = tasks([("A", 5, 2), ("B", 7, 4)])
    r = simulate(s, "rms")
    assert r.first_miss()[0] == 7 and r.first_miss()[1].name == "B.1"
    assert simulate(s, "edf").ok
    # U > 1 misses under any policy.
    assert not simulate(tasks([("A", 2, 1), ("B", 3, 2)]), "edf").ok
    # Response-time analysis agrees with simulation on the critical instant.
    s = tasks([("A", 4, 1), ("B", 6, 2), ("C", 12, 3)])
    R, _ = rta(s)
    sim = simulate(s, "rms")
    assert R == [1, 3, 10] and [sim.job(n).finish for n in ("A.1", "B.1", "C.1")] == [1, 3, 10]
    # The bound.
    assert abs(ll_bound(2) - 0.8284) < 1e-4 and abs(ll_bound(1000) - LN2) < 1e-3
    # Hyperperiod of rational periods.
    assert hyperperiod(tasks([("A", Fraction(3, 2), 1), ("B", 2, 1)])) == 6


if __name__ == "__main__":
    _self_test()
    print("rtlib self-test: ok")
