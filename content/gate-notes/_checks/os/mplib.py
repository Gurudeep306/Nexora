"""Reference multiprocessor scheduler for OS Chapter 2, Lesson 5 (multiprocessor scheduling).

Every multi-CPU Gantt chart, migration, gang matrix, vruntime trace and makespan of the
lesson, its practice answers and its scenes is computed here, never by hand. Run
directly, it self-tests against cases small enough to check by hand.

Model (stated in the lesson):

- m identical CPUs numbered 0 … m−1. Jobs are (name, arrival, burst); a job runs in one
  piece on one CPU (non-preemptive), unless a migration penalty is added.
- Ties: when several CPUs are free at the same moment, the lowest-numbered CPU chooses
  first; among equal jobs, the one listed (queued) first wins.
- Global queue (one shared ready queue): a free CPU takes the head (FCFS / list order),
  the shortest job (SJF/SPT) or the longest job (LPT) of the shared queue.
- Per-CPU queues: each job joins the queue of its home CPU; each CPU runs its own queue
  FCFS. With PULL migration a CPU whose queue is empty steals the job at the BACK of the
  queue with the most waiting work (ties: lower CPU number). With PUSH migration a
  balancer runs every ``push_every`` time units (first at time 0, before dispatch) and,
  while the longest and shortest waiting queues differ by 2 or more jobs, moves the back
  job of the longest queue (ties: lower number) to the back of the shortest.
- A migrated job pays ``mig_cost`` extra time on its new CPU (its cache is cold there):
  drawn as a segment labelled "cold" just before it runs.
- Waiting time = start − arrival (time spent in a ready queue; the cold refill is not
  waiting, it is extra running time).
"""
from dataclasses import dataclass, field
from fractions import Fraction as F


@dataclass
class MPResult:
    m: int
    segments: list            # per CPU: list of (start, end, label); labels: job, "idle", "cold"
    start: dict
    completion: dict
    cpu_of: dict
    arrival: dict
    burst: dict
    order: list               # job names in input order
    log: list = field(default_factory=list)   # (time, cpu, job, how) how in run | pull | push
    migrated: list = field(default_factory=list)

    @property
    def makespan(self):
        return max(self.completion.values())

    @property
    def waiting(self):
        return {n: self.start[n] - self.arrival[n] for n in self.order}

    @property
    def turnaround(self):
        return {n: self.completion[n] - self.arrival[n] for n in self.order}

    @property
    def avg_waiting(self):
        w = self.waiting
        return F(sum(w.values())) / len(w)

    @property
    def avg_turnaround(self):
        t = self.turnaround
        return F(sum(t.values())) / len(t)

    def cpu_end(self, c):
        segs = [s for s in self.segments[c] if s[2] != "idle"]
        return max((e for _, e, _ in segs), default=0)

    def loads(self):
        return [sum(e - s for s, e, l in self.segments[c] if l not in ("idle",)) for c in range(self.m)]


def _jobs(jobs):
    return [(n, F(a), F(b)) for n, a, b in jobs]


def global_queue(jobs, m, policy="fcfs"):
    """One shared ready queue. policy: fcfs (= list order) | sjf | lpt."""
    jobs = _jobs(jobs)
    order = [n for n, _, _ in jobs]
    arr = {n: a for n, a, _ in jobs}
    bur = {n: b for n, _, b in jobs}
    pending = sorted(jobs, key=lambda j: (j[1], order.index(j[0])))
    free_at = [F(0)] * m
    ready = []
    segs = [[] for _ in range(m)]
    start, comp, cpu_of, log = {}, {}, {}, []

    def admit(t):
        while pending and pending[0][1] <= t:
            ready.append(pending.pop(0)[0])

    while len(comp) < len(jobs):
        t = min(free_at)
        admit(t)
        if not ready:
            t = pending[0][1]
            admit(t)
        c = min(i for i in range(m) if free_at[i] <= t)
        if policy == "fcfs":
            n = ready[0]
        elif policy == "sjf":
            n = min(ready, key=lambda x: (bur[x], ready.index(x)))
        elif policy == "lpt":
            n = min(ready, key=lambda x: (-bur[x], ready.index(x)))
        else:
            raise ValueError(policy)
        ready.remove(n)
        last = segs[c][-1][1] if segs[c] else F(0)
        if t > last:
            segs[c].append((last, t, "idle"))
        segs[c].append((t, t + bur[n], n))
        start[n], comp[n], cpu_of[n] = t, t + bur[n], c
        log.append((t, c, n, "run", list(ready)))
        free_at[c] = t + bur[n]
    return MPResult(m, segs, start, comp, cpu_of, arr, bur, order, log)


def list_schedule(lengths, m, rule="list"):
    """Independent jobs all present at time 0. lengths: list of (name, p).
    rule: list (given order) | lpt (longest first) | spt (shortest first). Each job goes
    to the CPU that becomes free first (lowest number on ties)."""
    if rule == "lpt":
        lengths = sorted(lengths, key=lambda j: -j[1])
    elif rule == "spt":
        lengths = sorted(lengths, key=lambda j: j[1])
    return global_queue([(n, 0, p) for n, p in lengths], m, "fcfs")


def lower_bound(lengths, m):
    """No schedule can finish before the average load or the longest job."""
    ps = [F(p) for _, p in lengths]
    return max(sum(ps) / m, max(ps))


def brute_opt(lengths, m):
    """Optimal makespan by trying every assignment (small inputs only)."""
    import itertools
    ps = [F(p) for _, p in lengths]
    best = None
    for a in itertools.product(range(m), repeat=len(ps)):
        if a and a[0] != 0:
            continue  # symmetry: job 1 on CPU 0
        load = [F(0)] * m
        for p, c in zip(ps, a):
            load[c] += p
        mk = max(load)
        best = mk if best is None or mk < best else best
    return best


def lpt_bound(m):
    return F(4, 3) - F(1, 3 * m)


def graham_bound(m):
    return 2 - F(1, m)


def per_cpu(jobs, m, home, balance=None, mig_cost=0, push_every=None):
    """Per-CPU ready queues. home: name -> CPU. balance: None | 'pull' | 'push'."""
    jobs = _jobs(jobs)
    mig_cost = F(mig_cost)
    order = [n for n, _, _ in jobs]
    arr = {n: a for n, a, _ in jobs}
    bur = {n: b for n, _, b in jobs}
    pending = sorted(jobs, key=lambda j: (j[1], order.index(j[0])))
    queues = [[] for _ in range(m)]
    busy_until = [F(0)] * m
    running = [None] * m
    segs = [[] for _ in range(m)]
    start, comp, cpu_of, log, migrated = {}, {}, {}, [], []
    moved = set()
    next_push = F(0) if balance == "push" else None
    t = F(0)
    while len(comp) < len(jobs):
        for c in range(m):
            if running[c] is not None and busy_until[c] == t:
                comp[running[c]] = t
                running[c] = None
        while pending and pending[0][1] <= t:
            n = pending.pop(0)[0]
            queues[home[n]].append(n)
        if next_push is not None and t == next_push:
            while True:
                lens = [len(q) for q in queues]
                hi = min(range(m), key=lambda i: (-lens[i], i))
                lo = min(range(m), key=lambda i: (lens[i], i))
                if lens[hi] - lens[lo] < 2:
                    break
                n = queues[hi].pop()
                queues[lo].append(n)
                moved.add(n)
                migrated.append((t, n, hi, lo, "push"))
            next_push += F(push_every)
        for c in range(m):
            if running[c] is not None:
                continue
            how = "run"
            if queues[c]:
                n = queues[c].pop(0)
            elif balance == "pull":
                work = [sum(bur[x] for x in q) if i != c else -1 for i, q in enumerate(queues)]
                src = min(range(m), key=lambda i: (-work[i], i))
                if work[src] <= 0:
                    continue
                n = queues[src].pop()
                moved.add(n)
                migrated.append((t, n, src, c, "pull"))
                how = "pull"
            else:
                continue
            last = segs[c][-1][1] if segs[c] else F(0)
            if t > last:
                segs[c].append((last, t, "idle"))
            s = t
            if n in moved and mig_cost:
                segs[c].append((s, s + mig_cost, "cold"))
                s += mig_cost
            segs[c].append((s, s + bur[n], n))
            start[n], cpu_of[n] = t, c
            running[c], busy_until[c] = n, s + bur[n]
            log.append((t, c, n, how, [list(q) for q in queues]))
        cands = [busy_until[c] for c in range(m) if running[c] is not None]
        if pending:
            cands.append(pending[0][1])
        if next_push is not None and len(comp) + sum(r is not None for r in running) < len(jobs):
            cands.append(next_push)
        if not cands:
            break
        t = min(cands)
    return MPResult(m, segs, start, comp, cpu_of, arr, bur, order, log, migrated)


# ── Hardware threads (coarse-grained multithreading) ───────────────────────────

def smt(k, c, s, horizon, sw=0):
    """k hardware threads on one core. Each thread computes c cycles then stalls s cycles
    on memory, forever. The core runs one ready thread at a time and switches (round robin)
    only when it stalls; switching to another thread costs sw cycles (not the first start).
    Returns (core segments, per-thread segments, compute cycles done in [0, horizon))."""
    c, s, sw = F(c), F(s), F(sw)
    ready_at = [F(0)] * k
    t, last, nxt = F(0), None, 0
    core = []
    th = [[] for _ in range(k)]
    work = F(0)
    while t < horizon:
        cand = [i for i in range(k) if ready_at[i] <= t]
        if not cand:
            t2 = min(ready_at)
            core.append((t, t2, "idle"))
            t = t2
            continue
        i = min(cand, key=lambda x: ((x - nxt) % k))
        if last is not None and last != i and sw:
            core.append((t, t + sw, "switch"))
            t += sw
        core.append((t, t + c, f"T{i}"))
        th[i].append((t, t + c, "run"))
        th[i].append((t + c, t + c + s, "stall"))
        work += max(F(0), min(t + c, F(horizon)) - t)
        ready_at[i] = t + c + s
        t += c
        last, nxt = i, (i + 1) % k
    return core, th, work


def smt_util(k, c, s, sw=0):
    """Long-run share of cycles the core computes."""
    c, s, sw = F(c), F(s), F(sw)
    if k == 1:
        return c / (c + s)
    return min(k * c / (c + s + sw), c / (c + sw))


# ── NUMA and a shared-queue lock ────────────────────────────────────────────────

def numa_avg(local, remote, frac_remote):
    """Average memory access time when a fraction of accesses go to a remote node."""
    f = F(frac_remote)
    return (1 - f) * F(local) + f * F(remote)


def lock_busy(m, hold, every):
    """Share of time a single run-queue lock is held when each of m CPUs takes it for
    `hold` once every `every` (same units). Above 1 the lock cannot keep up."""
    return m * F(hold) / F(every)


# ── Gang scheduling ─────────────────────────────────────────────────────────────

def ousterhout(jobs, m):
    """Pack gangs into time slots (rows) of m CPUs, first fit, each gang in one row.
    jobs: list of (name, threads). Returns rows: list of lists of length m ("" = empty)."""
    rows = []
    for name, k in jobs:
        assert k <= m
        for r in rows:
            if r.count("") >= k:
                break
        else:
            r = [""] * m
            rows.append(r)
        free = [i for i, x in enumerate(r) if x == ""][:k]
        for j, i in enumerate(free):
            r[i] = f"{name}{j + 1}"
    return rows


def gang_progress(slots, jobs):
    """slots: list of time slots, each a list of thread names running on the CPUs.
    A job makes one round of progress in a slot only when ALL its threads run in it
    (its threads exchange data every round); a thread running without its whole gang
    spins. Returns (rounds per job, spinning thread-slots)."""
    rounds = {n: 0 for n, _ in jobs}
    spin = 0
    for slot in slots:
        for n, k in jobs:
            mine = [x for x in slot if x and x[:len(n)] == n and x[len(n):].isdigit()]
            if len(mine) == k:
                rounds[n] += 1
            else:
                spin += len(mine)
    return rounds, spin


# ── Proportional share: CFS virtual runtime ─────────────────────────────────────

NICE_WEIGHT = {-5: 3121, -1: 1277, 0: 1024, 1: 820, 5: 335, 10: 110, 19: 15}


def cfs(tasks, tick, until):
    """Simplified CFS. tasks: (name, weight, arrival) with weight in units of a nice-0 task.
    Every tick the runnable task with the smallest vruntime runs (ties: listed first), and
    its vruntime grows by tick / weight. A task that arrives starts at the current
    min_vruntime (the smallest vruntime among runnable tasks), never at 0.
    Returns (who ran each tick, vruntime after each tick, cpu time per task)."""
    tick = F(tick)
    vr, cpu = {}, {}
    names = [n for n, _, _ in tasks]
    wt = {n: F(w) for n, w, _ in tasks}
    arr = {n: F(a) for n, _, a in tasks}
    t = F(0)
    ran, hist = [], []
    min_vr = F(0)
    while t < until:
        for n in names:
            if n not in vr and arr[n] <= t:
                vr[n] = min_vr
                cpu[n] = F(0)
        n = min(vr, key=lambda x: (vr[x], names.index(x)))
        vr[n] += tick / wt[n]
        cpu[n] += tick
        min_vr = max(min_vr, min(vr.values()))
        ran.append(n)
        hist.append(dict(vr))
        t += tick
    return ran, hist, cpu


def share(weights):
    tot = sum(F(w) for w in weights)
    return [F(w) / tot for w in weights]


# ── Self-test ───────────────────────────────────────────────────────────────────

def _self_test():
    r = list_schedule([("a", 3), ("b", 3), ("c", 2), ("d", 2), ("e", 2)], 2, "lpt")
    assert r.makespan == 7 and brute_opt([("a", 3), ("b", 3), ("c", 2), ("d", 2), ("e", 2)], 2) == 6
    assert F(7, 6) == lpt_bound(2)  # LPT's bound is tight for m = 2
    r = global_queue([("A", 0, 4), ("B", 0, 2), ("C", 1, 1)], 2)
    assert r.start == {"A": 0, "B": 0, "C": 2} and r.cpu_of["C"] == 1
    r = per_cpu([("A", 0, 3), ("B", 0, 10)], 2, {"A": 0, "B": 0})
    assert r.completion["B"] == 13
    r = per_cpu([("A", 0, 3), ("B", 0, 10)], 2, {"A": 0, "B": 0}, "pull", mig_cost=4)
    assert r.completion["B"] == 14 and r.cpu_of["B"] == 1
    _, _, w = smt(2, 2, 6, 16)
    assert w == 8
    assert smt_util(4, 2, 6) == 1 and smt_util(4, 2, 6, 1) == F(2, 3) and smt_util(2, 2, 6, 1) == F(4, 9)
    _, _, w = smt(2, 2, 6, 9000, sw=1)
    assert abs(w / 9000 - F(4, 9)) < F(1, 100)
    assert ousterhout([("A", 2), ("B", 2)], 2) == [["A1", "A2"], ["B1", "B2"]]
    assert gang_progress([["A1", "B2"], ["B1", "A2"]], [("A", 2), ("B", 2)]) == ({"A": 0, "B": 0}, 4)
    ran, hist, cpu = cfs([("A", 1, 0), ("B", 1, 0), ("C", 2, 0)], 1, 8)
    assert cpu == {"A": 2, "B": 2, "C": 4}
    print("mplib self-test: ok")


if __name__ == "__main__":
    _self_test()
