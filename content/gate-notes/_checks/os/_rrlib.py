"""Round-robin helpers for OS Chapter 2, Lesson 3 (round robin).

An independent round-robin simulator, written separately from schedlib so the
two can check each other. It records every slice (who ran, why the slice
ended, the ready queue before and after), supports both conventions for a
process that arrives at the very instant a quantum expires, and counts context
switches. CPU bursts only (no I/O): lessons use schedlib for RR with I/O.

    tie="arrival-first"    the newcomer joins the queue before the preempted
                           process (schedlib's rule, and GATE's usual one)
    tie="preempted-first"  the preempted process goes back first
"""
from fractions import Fraction
from dataclasses import dataclass, field


@dataclass
class Slice:
    start: Fraction
    end: Fraction
    name: str
    why: str                      # "expire" (quantum used up) or "done" (burst finished)
    left: Fraction                # this process's remaining burst after the slice
    before: list                  # ready queue just after this process was taken off the front
    after: list                   # ready queue after the slice's events (arrivals, requeue)
    arrived: list = field(default_factory=list)  # processes that arrived during (start, end]


@dataclass
class RR:
    slices: list
    completion: dict
    first_run: dict
    arrival: dict
    burst: dict
    idle: list

    def turnaround(self, n):
        return self.completion[n] - self.arrival[n]

    def waiting(self, n):
        return self.turnaround(n) - self.burst[n]

    def response(self, n):
        return self.first_run[n] - self.arrival[n]

    def avg(self, what):
        f = getattr(self, what)
        return sum(f(n) for n in self.arrival) / len(self.arrival)

    def order(self):
        """Names in the order they complete."""
        return sorted(self.completion, key=lambda n: (self.completion[n], n))

    def gantt(self):
        out = []
        for s in self.slices:
            if out and out[-1][2] == s.name and out[-1][1] == s.start:
                out[-1] = (out[-1][0], s.end, s.name)
            else:
                out.append((s.start, s.end, s.name))
        return sorted(out + [(a, b, "idle") for a, b in self.idle])


def rr(table, q, tie="arrival-first"):
    """table: list of (name, arrival, burst), listed order breaks arrival ties."""
    assert tie in ("arrival-first", "preempted-first")
    q = Fraction(q)
    arrival = {n: Fraction(a) for n, a, _ in table}
    burst = {n: Fraction(b) for n, _, b in table}
    left = dict(burst)
    pending = sorted(range(len(table)), key=lambda i: (arrival[table[i][0]], i))
    pending = [table[i][0] for i in pending]
    ready, slices, idle = [], [], []
    completion, first_run = {}, {}
    t = Fraction(0)

    def arrivals_upto(now):
        got = []
        while pending and arrival[pending[0]] <= now:
            got.append(pending.pop(0))
        return got

    ready += arrivals_upto(t)
    while len(completion) < len(table):
        if not ready:
            nxt = arrival[pending[0]]
            idle.append((t, nxt))
            t = nxt
            ready += arrivals_upto(t)
            continue
        n = ready.pop(0)
        before = list(ready)
        first_run.setdefault(n, t)
        run = min(q, left[n])
        end = t + run
        left[n] -= run
        came = arrivals_upto(end)
        if left[n] == 0:
            completion[n] = end
            ready += came
            why = "done"
        elif tie == "arrival-first":
            ready += came + [n]
            why = "expire"
        else:
            # Newcomers that arrived strictly before the expiry are already queued;
            # only those arriving exactly at `end` go behind the preempted process.
            early = [m for m in came if arrival[m] < end]
            late = [m for m in came if arrival[m] == end]
            ready += early + [n] + late
            why = "expire"
        slices.append(Slice(t, end, n, why, left[n], before, list(ready), came))
        t = end
    return RR(slices, completion, first_run, arrival, burst, idle)


def switches(gantt, count_first=False):
    """Context switches in a Gantt chart: every change from one process to a different one
    (idle gaps do not reset the count of the process that ran last)."""
    seq = [l for _, _, l in gantt if l not in ("idle", "cs")]
    k = sum(1 for a, b in zip(seq, seq[1:]) if a != b)
    return k + (1 if count_first and seq else 0)


def pairs(gantt):
    """How many times the CPU switched from X to Y, as {(X, Y): count}."""
    seq = [l for _, _, l in gantt if l not in ("idle", "cs")]
    out = {}
    for a, b in zip(seq, seq[1:]):
        if a != b:
            out[(a, b)] = out.get((a, b), 0) + 1
    return out


def processor_sharing(bursts):
    """Completion times when all jobs start at 0 and the CPU is shared equally (the q -> 0 limit
    of round robin with free switches). Returns completions in the given order."""
    order = sorted(range(len(bursts)), key=lambda i: bursts[i])
    out, t, prev, alive = [None] * len(bursts), Fraction(0), Fraction(0), len(bursts)
    for i in order:
        t += alive * (Fraction(bursts[i]) - prev)
        prev = Fraction(bursts[i])
        out[i] = t
        alive -= 1
    return out
