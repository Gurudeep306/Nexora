"""Reference CPU scheduler for Operating Systems Chapter 2 (CPU scheduling).

Every Gantt chart, metric table, worked-example answer, PYQ key, practice answer,
animation and Live Lab vector of the chapter is computed here, never by hand.
Run directly, it self-tests against hand-checkable cases.

Model (the conventions GATE uses; every lesson states them):

- A process has a name, an arrival time, a list of bursts that alternate CPU, I/O,
  CPU, … (a single number means one CPU burst and no I/O), and an optional priority
  (a SMALLER number is a HIGHER priority unless ``high_is_big=True``).
- One CPU. I/O runs in parallel with the CPU and with other processes' I/O (each
  process has its own device) unless ``shared_io=True`` (one device, FCFS).
- Waiting time = time spent in the READY queue (not in I/O), plus any context switch
  made to dispatch it, so that with no I/O, waiting = turnaround − burst (GATE's WT = TAT − BT). Turnaround time =
  completion − arrival. Response time = first time on the CPU − arrival.
- Ties are broken by arrival time, then by the order the processes were listed.
- Round robin: a process whose quantum expires at time t goes to the tail of the
  ready queue AFTER any process that arrives (or finishes I/O) at time t.
- SRTF: an arrival preempts the running process only if its burst is STRICTLY
  shorter than the running process's remaining time. Preemptive priority likewise
  needs a STRICTLY higher priority.
- ``cs`` is the context-switch time, charged every time the CPU starts a process
  other than the one it ran last (including the very first dispatch only when
  ``cs_first=True``). The CPU is busy but does no useful work during a switch.

segments: list of (start, end, label) with label a process name, "idle" or "cs".
"""
from dataclasses import dataclass, field
from fractions import Fraction
import json
import pathlib
import sys as _sys, pathlib as _pl
_sys.path.insert(0, str(_pl.Path(__file__).resolve().parent.parent))
from _tidy import tidy  # noqa: E402  (float noise out of figure JSON)

ROOT = pathlib.Path(__file__).resolve().parents[4]
CONTENT = ROOT / "content" / "gate-notes" / "os"
VIZ = CONTENT / "viz"


@dataclass
class Proc:
    name: str
    arrival: Fraction
    bursts: list
    priority: int = 0
    order: int = 0

    @staticmethod
    def of(name, arrival, bursts, priority=0, order=0):
        if not isinstance(bursts, (list, tuple)):
            bursts = [bursts]
        return Proc(name, Fraction(arrival), [Fraction(b) for b in bursts], priority, order)


@dataclass
class Result:
    segments: list
    completion: dict
    first_run: dict
    waiting: dict
    turnaround: dict
    response: dict
    procs: list = field(default_factory=list)
    # (time, process put on the CPU or None for idle, ready queue left behind)
    log: list = field(default_factory=list)

    @property
    def avg_waiting(self):
        return sum(self.waiting.values()) / len(self.waiting)

    @property
    def avg_turnaround(self):
        return sum(self.turnaround.values()) / len(self.turnaround)

    @property
    def avg_response(self):
        return sum(self.response.values()) / len(self.response)

    @property
    def makespan(self):
        return max(e for _, e, _ in self.segments)

    def busy(self, useful_only=True):
        return sum(e - s for s, e, l in self.segments if l != "idle" and (not useful_only or l != "cs"))

    def utilisation(self, until=None, useful_only=True):
        end = self.makespan if until is None else until
        start = min(p.arrival for p in self.procs)
        return self.busy(useful_only) / (end - start)

    def gantt(self):
        """Merged consecutive segments with the same label."""
        out = []
        for s, e, l in self.segments:
            if out and out[-1][2] == l and out[-1][1] == s:
                out[-1] = (out[-1][0], e, l)
            elif e > s:
                out.append((s, e, l))
        return out


def make(table, **kw):
    """table: list of (name, arrival, bursts[, priority])."""
    return [Proc.of(*row, order=i) if len(row) == 4 else Proc.of(*row, order=i) for i, row in enumerate(table)]


def run(procs, algo, quantum=None, cs=0, cs_first=False, preemptive=None, shared_io=False, high_is_big=False):
    """Simulate. algo in fcfs | sjf | srtf | rr | prio | ljf | lrtf | hrrn."""
    procs = [p for p in procs]
    cs = Fraction(cs)
    quantum = Fraction(quantum) if quantum is not None else None
    if algo == "srtf":
        algo, preemptive = "sjf", True
    if algo == "lrtf":
        algo, preemptive = "ljf", True
    if preemptive is None:
        preemptive = False
    state = {p.name: {"burst": 0, "left": p.bursts[0], "ready_at": p.arrival} for p in procs}
    by = {p.name: p for p in procs}
    t = Fraction(0)
    ready = []  # names, in queue order
    pending = sorted(procs, key=lambda p: (p.arrival, p.order))  # not yet arrived
    io_queue = []  # (ready_time, order, name) for processes in I/O
    io_free = Fraction(0)
    segments = []
    completion, first_run, waiting = {}, {}, {p.name: Fraction(0) for p in procs}
    last = None
    running = None
    run_start = None
    slice_left = None
    done = set()
    log = []

    def prio_key(n):
        p = by[n]
        return (-p.priority if high_is_big else p.priority)

    def admit(now):
        """Move arrivals and I/O completions at or before `now` into the ready queue, in time order."""
        events = []
        while pending and pending[0].arrival <= now:
            p = pending.pop(0)
            events.append((p.arrival, 0, p.order, p.name))
        keep = []
        for rt, order, n in io_queue:
            if rt <= now:
                events.append((rt, 1, order, n))
            else:
                keep.append((rt, order, n))
        io_queue[:] = keep
        events.sort()
        for when, _, _, n in events:
            state[n]["ready_at"] = when
            ready.append(n)
        return bool(events)

    def pick():
        if not ready:
            return None
        if algo in ("fcfs", "rr"):
            return ready[0]
        if algo == "sjf":
            return min(ready, key=lambda n: (state[n]["left"], ready.index(n)))
        if algo == "ljf":
            return min(ready, key=lambda n: (-state[n]["left"], ready.index(n)))
        if algo == "prio":
            return min(ready, key=lambda n: (prio_key(n), ready.index(n)))
        if algo == "hrrn":
            def ratio(n):
                w = t - state[n]["ready_at"]
                return (w + state[n]["left"]) / state[n]["left"]
            return min(ready, key=lambda n: (-ratio(n), ready.index(n)))
        raise ValueError(algo)

    def next_event_time():
        cands = []
        if pending:
            cands.append(pending[0].arrival)
        cands += [rt for rt, _, _ in io_queue]
        return min(cands) if cands else None

    while len(done) < len(procs):
        admit(t)
        if running is None:
            n = pick()
            if n is None:
                nxt = next_event_time()
                log.append((t, None, []))
                segments.append((t, nxt, "idle"))
                t = nxt
                continue
            ready.remove(n)
            log.append((t, n, list(ready)))
            waiting[n] += t - state[n]["ready_at"]
            if cs and (last != n) and (last is not None or cs_first):
                segments.append((t, t + cs, "cs"))
                waiting[n] += cs  # the switch is time the process is not running: GATE's WT = TAT − BT
                t += cs
                admit(t)
            running, run_start = n, t
            first_run.setdefault(n, t)
            slice_left = quantum if algo == "rr" else None
        # Run until: the burst ends, the slice ends, or (preemptive) an event that may preempt.
        left = state[running]["left"]
        horizon = t + left
        if slice_left is not None:
            horizon = min(horizon, t + slice_left)
        nxt = next_event_time()
        if preemptive and nxt is not None and nxt < horizon:
            horizon = nxt
        segments.append((t, horizon, running))
        ran = horizon - t
        state[running]["left"] -= ran
        if slice_left is not None:
            slice_left -= ran
        t = horizon
        last = running
        if state[running]["left"] == 0:
            p = by[running]
            st = state[running]
            st["burst"] += 1
            if st["burst"] >= len(p.bursts):
                completion[running] = t
                done.add(running)
            else:
                io_len = p.bursts[st["burst"]]
                st["burst"] += 1
                if shared_io:
                    start = max(t, io_free)
                    io_free = start + io_len
                    io_queue.append((io_free, p.order, running))
                else:
                    io_queue.append((t + io_len, p.order, running))
                st["left"] = p.bursts[st["burst"]]
            running = None
            continue
        if slice_left is not None and slice_left == 0:
            admit(t)  # arrivals at the expiry instant queue first
            state[running]["ready_at"] = t
            ready.append(running)
            running = None
            continue
        if preemptive:
            admit(t)
            cand = pick()
            if cand is not None:
                better = (
                    state[cand]["left"] < state[running]["left"] if algo == "sjf"
                    else state[cand]["left"] > state[running]["left"] if algo == "ljf"
                    else prio_key(cand) < prio_key(running) if algo == "prio"
                    else False
                )
                if better:
                    state[running]["ready_at"] = t
                    ready.append(running)
                    running = None
    turnaround = {p.name: completion[p.name] - p.arrival for p in procs}
    if not shared_io:
        for p in procs:
            assert waiting[p.name] == turnaround[p.name] - sum(p.bursts), (p.name, "WT must equal TAT − CPU − I/O")
    response = {p.name: first_run[p.name] - p.arrival for p in procs}
    return Result(segments, completion, first_run, waiting, turnaround, response, procs, log)


def fmt(x):
    x = Fraction(x)
    return str(x.numerator) if x.denominator == 1 else f"{float(x):g}"


def save_viz(name, spec):
    """Write a generated scene. Without --write, only check that the file on disk is current."""
    import sys
    path = VIZ / f"{name}.json"
    text = tidy(json.dumps(spec, indent=1, ensure_ascii=False)) + "\n"
    if path.exists() and path.read_text() == text:
        return path
    assert "--write" in sys.argv, f"{path.name} is stale or missing: re-run this generator with --write"
    VIZ.mkdir(parents=True, exist_ok=True)
    path.write_text(text)
    return path


# ── Self-test on cases small enough to check by hand ─────────────────────────

def _self_test():
    # FCFS, all at 0: waits 0, 24, 27 (the classic convoy).
    r = run(make([("P1", 0, 24), ("P2", 0, 3), ("P3", 0, 3)]), "fcfs")
    assert r.waiting == {"P1": 0, "P2": 24, "P3": 27}, r.waiting
    assert r.avg_waiting == 17
    # Same jobs, short first: waits 0, 3, 6.
    r = run(make([("P2", 0, 3), ("P3", 0, 3), ("P1", 0, 24)]), "fcfs")
    assert r.avg_waiting == 3
    # SJF non-preemptive with arrivals.
    r = run(make([("A", 0, 7), ("B", 2, 4), ("C", 4, 1), ("D", 5, 4)]), "sjf")
    assert r.completion == {"A": 7, "C": 8, "B": 12, "D": 16}, r.completion
    # SRTF with arrivals.
    r = run(make([("A", 0, 7), ("B", 2, 4), ("C", 4, 1), ("D", 5, 4)]), "srtf")
    assert r.completion == {"B": 7, "C": 5, "D": 11, "A": 16}, r.completion
    assert r.avg_waiting == Fraction(3)
    # RR q=2: arrival at the expiry instant queues before the preempted process.
    r = run(make([("A", 0, 3), ("B", 2, 2)]), "rr", quantum=2)
    assert r.gantt() == [(0, 2, "A"), (2, 4, "B"), (4, 5, "A")], r.gantt()
    # Context switch of 1 between different processes only.
    r = run(make([("A", 0, 2), ("B", 0, 2)]), "fcfs", cs=1)
    assert r.gantt() == [(0, 2, "A"), (2, 3, "cs"), (3, 5, "B")], r.gantt()
    # I/O in parallel: one process, CPU 2, I/O 3, CPU 1 -> idle 2..5.
    r = run(make([("A", 0, [2, 3, 1])]), "fcfs")
    assert r.gantt() == [(0, 2, "A"), (2, 5, "idle"), (5, 6, "A")], r.gantt()
    assert r.utilisation() == Fraction(1, 2)
    # Preemptive priority (smaller number = higher priority).
    r = run(make([("A", 0, 4, 3), ("B", 1, 2, 1)]), "prio", preemptive=True)
    assert r.gantt() == [(0, 1, "A"), (1, 3, "B"), (3, 6, "A")], r.gantt()
    print("schedlib self-test: ok")


if __name__ == "__main__":
    _self_test()
