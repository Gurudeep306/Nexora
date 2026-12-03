"""Reference library for OS Chapter 3, Lesson 3 (semaphores).

A small, exact model of counting and binary semaphores with the standard
blocking semantics, a generic interleaving explorer used to re-derive every
PYQ key in ch3_l03_semaphores.py, and a deterministic trace walker used by
_viz_ch3_l03.py to build the lesson's scenes. GATE convention: P (wait)
decrements and blocks when the value would go negative; V (signal) increments
and wakes one waiter when the value is <= 0.
"""
import pathlib
import sys
from fractions import Fraction

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from schedlib import save_viz, fmt  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parents[4]
CONTENT = ROOT / "content" / "gate-notes" / "os"


# ── 1. A single semaphore with blocking semantics ───────────────────────────
class Sem:
    """One semaphore: an integer value and a FIFO queue of blocked processes."""

    def __init__(self, name, value):
        self.name = name
        self.value = value
        self.queue = []          # FIFO of process names
        self.log = []            # (proc, op, value_after, blocked?)

    def P(self, proc):
        self.value -= 1
        blocked = self.value < 0
        if blocked:
            self.queue.append(proc)
        self.log.append((proc, "P", self.value, blocked))
        return blocked

    def V(self, proc):
        self.value += 1
        woke = None
        if self.value <= 0 and self.queue:
            woke = self.queue.pop(0)
        self.log.append((proc, "V", self.value, woke))
        return woke

    def state(self):
        return (self.value, tuple(self.queue))


def trace_ops(name, init, ops):
    """ops: list of (proc, 'P'|'V'). Returns (sem, events) where each event is a
    dict with the full state after the op — used by the value-trace scenes."""
    s = Sem(name, init)
    events = []
    for proc, op in ops:
        if op == "P":
            blocked = s.P(proc)
            events.append({"proc": proc, "op": "P", "value": s.value,
                           "queue": list(s.queue), "blocked": blocked, "woke": None})
        else:
            woke = s.V(proc)
            events.append({"proc": proc, "op": "V", "value": s.value,
                           "queue": list(s.queue), "blocked": False, "woke": woke})
    return s, events


def final_value(init, n_p, n_v):
    """The value after n_p P operations and n_v V operations, in any order."""
    return init - n_p + n_v


def min_value_worst_order(init, n_p, n_v):
    """The smallest value the semaphore reaches if the adversary orders the ops
    (all V first is best for the waiter): init + n_v - n_p."""
    return init + n_v - n_p


def largest_init_with_blocked_p(n_p, n_v):
    """GATE 2016-2-49: largest initial value for which at least one P remains
    blocked in EVERY order — i.e. even when all V operations run first."""
    # even with all V first: init + n_v - n_p < 0  =>  init < n_p - n_v
    return n_p - n_v - 1


# ── 2. Generic concurrent-program engine ────────────────────────────────────
# A program is a list of processes; each process is a list of ops:
#   ("P", sem) ("V", sem) ("print", text) ("read", var) ("write", var, delta)
#   ("rmw", var, delta)  = read+write as two atomic steps (lost updates possible)
#   ("inc", var) / ("dec", var)  atomic increment/decrement (barrier counters)
#   ("if", var, cmp, val, pc)  conditional jump: if var cmp val then pc = jump
#   ("cs_in",) / ("cs_out",)  track how many processes are inside a critical section
#   ("nop",)
# P semantics: value -= 1; if value < 0 the process blocks (joins the queue).
# V semantics: value += 1; if value <= 0 one waiter (FIFO head) is woken.

def _init_state(procs, sems, variables):
    return {
        "sem": {k: [v, []] for k, v in sems.items()},
        "var": dict(variables),
        "pc": [0] * len(procs),
        "rv": [None] * len(procs),
        "out": "",
        "cs": 0,
        "max_cs": 0,
        "blocked": [False] * len(procs),
        "done": [False] * len(procs),
    }


def _clone(st):
    c = dict(st)
    c["sem"] = {k: [v[0], list(v[1])] for k, v in st["sem"].items()}
    c["var"] = dict(st["var"])
    c["pc"] = list(st["pc"])
    c["rv"] = list(st["rv"])
    c["blocked"] = list(st["blocked"])
    c["done"] = list(st["done"])
    return c


def _key(st, procs, sym=None):
    if sym:
        pc = list(st["pc"]); rv = list(st["rv"]); bl = list(st["blocked"]); dn = list(st["done"])
        canon = {}
        for grp in sym:
            for i in grp:
                canon[i] = grp[0]
        for grp in sym:
            pcs = sorted((pc[i], -1 if rv[i] is None else rv[i], bl[i], dn[i]) for i in grp)
            for k, i in enumerate(grp):
                pc[i], rv[i], bl[i], dn[i] = pcs[k]
        sems = tuple((v[0], tuple(sorted(canon.get(j, j) for j in v[1]))) for v in st["sem"].values())
        pc, rv, bl, dn = tuple(pc), tuple(rv), tuple(bl), tuple(dn)
    else:
        pc, rv, bl, dn = tuple(st["pc"]), tuple(st["rv"]), tuple(st["blocked"]), tuple(st["done"])
        sems = tuple((v[0], tuple(v[1])) for v in st["sem"].values())
    return (sems, tuple(st["var"].values()), pc, rv,
            st["out"], st["cs"], bl, dn)


def _step(st, procs, i):
    """Execute one atomic op of process i. Returns a short description, or None
    if the process cannot run (blocked or done)."""
    if st["done"][i] or st["blocked"][i]:
        return None
    ops = procs[i]
    pc = st["pc"][i]
    if pc >= len(ops):
        st["done"][i] = True
        return None
    op = ops[pc]
    kind = op[0]
    if kind == "rmw" and st["rv"][i] is not None:
        # second micro-step of a read-modify-write: write rv + delta
        st["var"][op[1]] = st["rv"][i] + op[2]
        st["rv"][i] = None
        st["pc"][i] = pc + 1
        return f"write {op[1]} = {st['var'][op[1]]}"
    st["pc"][i] = pc + 1
    if kind == "P":
        name = op[1]
        st["sem"][name][0] -= 1
        if st["sem"][name][0] < 0:
            st["sem"][name][1].append(i)
            st["blocked"][i] = True
            return f"P({name}) -> blocks"
        return f"P({name}) ok"
    if kind == "V":
        name = op[1]
        st["sem"][name][0] += 1
        if st["sem"][name][0] <= 0 and st["sem"][name][1]:
            j = st["sem"][name][1].pop(0)
            st["blocked"][j] = False
            return f"V({name}) -> wakes P{j + 1}"
        return f"V({name})"
    if kind == "print":
        st["out"] += op[1]
        return f"print {op[1]!r}"
    if kind == "printv":
        st["out"] += str(st["var"][op[1]])
        return f"print {op[1]}={st['var'][op[1]]}"
    if kind == "read":
        st["rv"][i] = st["var"][op[1]]
        return f"read {op[1]} = {st['rv'][i]}"
    if kind == "write":
        st["var"][op[1]] = st["rv"][i] + op[2]
        return f"write {op[1]} = {st['var'][op[1]]}"
    if kind == "rmw":
        # first micro-step: read (pc advances only after the write)
        st["rv"][i] = st["var"][op[1]]
        st["pc"][i] = pc  # stay on this op until the write micro-step
        return f"read {op[1]} = {st['rv'][i]}"
    if kind == "inc":
        st["var"][op[1]] += 1
        return f"{op[1]} = {st['var'][op[1]]}"
    if kind == "dec":
        st["var"][op[1]] -= 1
        return f"{op[1]} = {st['var'][op[1]]}"
    if kind == "if":
        _, var, cmp, val, target = op
        v = st["var"][var]
        ok = {"==": v == val, "!=": v != val, "<": v < val, ">": v > val, "<=": v <= val, ">=": v >= val}[cmp]
        if ok:
            st["pc"][i] = target
            return f"if {var}{cmp}{val} -> jump"
        return f"if {var}{cmp}{val} -> no jump"
    if kind == "cs_in":
        st["cs"] += 1
        st["max_cs"] = max(st["max_cs"], st["cs"])
        return "enter CS"
    if kind == "cs_out":
        st["cs"] -= 1
        return "leave CS"
    if kind == "set0":
        st["var"][op[1]] = 0
        return f"{op[1]} = 0"
    if kind == "set":
        st["var"][op[1]] = op[2]
        return f"{op[1]} = {op[2]}"
    if kind == "ifsem":
        _, name, cmp, val, target = op
        v = st["sem"][name][0]
        ok = {"==": v == val, "!=": v != val, "<": v < val, ">": v > val, "<=": v <= val, ">=": v >= val}[cmp]
        if ok:
            st["pc"][i] = target
            return f"if sem {name}{cmp}{val} -> jump"
        return f"if sem {name}{cmp}{val} -> no jump"
    if kind == "jmp":
        st["pc"][i] = op[1]
        return f"jump {op[1]}"
    if kind == "nop" or op == "nop":
        return "nop"
    raise ValueError(op)


def run_schedule(procs, sems, variables, schedule):
    """Run one deterministic interleaving. schedule: list of process indexes;
    each entry runs one atomic op of that process (skipped if it cannot run).
    Returns (final_state, steps) where steps[i] = (proc, description, state)."""
    st = _init_state(procs, sems, variables)
    steps = []
    for i in schedule:
        before = _clone(st)
        desc = _step(st, procs, i)
        if desc is None:
            continue
        steps.append((i, desc, _clone(st)))
    return st, steps


def explore(procs, sems, variables, max_states=600000, sym=None):
    """Explore every interleaving. Returns a dict with:
    outcomes: set of final output strings (all processes done),
    final_vars: set of final variable tuples,
    deadlock: True if some reachable state has no runnable process and not all done,
    max_cs: largest number of processes simultaneously inside CS over all runs,
    min_var: smallest value each variable ever reaches (over all runs, all times).
    sym: optional list of index groups of interchangeable processes (speeds up BFS)."""
    start = _init_state(procs, sems, variables)
    seen = {_key(start, procs, sym): start}
    stack = [start]
    outcomes = set()
    final_vars = set()
    deadlock = False
    max_cs = 0
    min_var = {k: v for k, v in variables.items()}
    while stack:
        st = stack.pop()
        max_cs = max(max_cs, st["max_cs"])
        for k, v in st["var"].items():
            min_var[k] = min(min_var[k], v)
        pkey = _key(st, procs, sym)
        moved = False
        for i in range(len(procs)):
            if st["done"][i] or st["blocked"][i]:
                continue
            nxt = _clone(st)
            _step(nxt, procs, i)
            k = _key(nxt, procs, sym)
            if k != pkey:
                moved = True
            if k not in seen:
                seen[k] = nxt
                stack.append(nxt)
                if len(seen) > max_states:
                    raise RuntimeError("state space too large")
        if all(st["done"][i] for i in range(len(procs))):
            outcomes.add(st["out"])
            final_vars.add(tuple(st["var"].values()))
        if not moved and not all(st["done"][i] for i in range(len(procs))):
            deadlock = True
    return {"outcomes": outcomes, "final_vars": final_vars, "deadlock": deadlock,
            "max_cs": max_cs, "min_var": min_var}


# ── 2b. Compact explorers for thread-heavy PYQs ────────────────────────────
# Each thread: wait(s); read X; write X+d; signal(s).  pcs: 0 pre-wait,
# 1 pre-read, 2 pre-write (rv stored), 3 pre-signal, 4 done.
def explore_rmw(init_s, deltas, x0, max_states=2000000):
    n = len(deltas)
    start = (init_s, x0, tuple([(0, 0)] * n))
    seen = {start}
    stack = [start]
    finals = set()
    dead = False
    groups = {}
    for i, d in enumerate(deltas):
        groups.setdefault(d, []).append(i)
    sym = list(groups.values())
    while stack:
        s, x, th = stack.pop()
        moved = False
        for i in range(n):
            pc, rv = th[i]
            if pc == 4:
                continue
            l = list(th)
            ns = None
            if pc == 0:
                if s > 0:
                    l[i] = (1, 0)
                    ns = (s - 1, x, tuple(l))
            elif pc == 1:
                l[i] = (2, x)
                ns = (s, x, tuple(l))
            elif pc == 2:
                l[i] = (3, 0)
                ns = (s, rv + deltas[i], tuple(l))
            elif pc == 3:
                l[i] = (4, 0)
                ns = (s + 1, x, tuple(l))
            if ns is not None:
                moved = True
                # canonical key under symmetry
                key = list(ns[2])
                for grp in sym:
                    vals = sorted(key[i] for i in grp)
                    for k, i in enumerate(grp):
                        key[i] = vals[k]
                k = (ns[0], ns[1], tuple(key))
                if k not in seen:
                    seen.add(k)
                    stack.append(ns)
                    if len(seen) > max_states:
                        raise RuntimeError("state space too large")
        if all(pc == 4 for pc, _ in th):
            finals.add(x)
        if not moved:
            dead = True
    return finals, dead


# GATE 2021-1-46: n threads each run wait(S); wait(S); counter++; signal(S); signal(S)
def explore_parop(n, init_s):
    # pcs: 0 pre-w1, 1 pre-w2, 2 pre-read, 3 pre-write, 4 pre-s1, 5 pre-s2, 6 done
    start = (init_s, 0, tuple([(0, 0)] * n))
    seen = {start}
    stack = [start]
    finals = set()
    dead = False
    while stack:
        s, c, th = stack.pop()
        moved = False
        for i in range(n):
            pc, rv = th[i]
            if pc == 6:
                continue
            l = list(th)
            ns = None
            if pc in (0, 1):
                if s > 0:
                    l[i] = (pc + 1, 0)
                    ns = (s - 1, c, tuple(l))
            elif pc in (4, 5):
                l[i] = (pc + 1, 0)
                ns = (s + 1, c, tuple(l))
            elif pc == 2:
                l[i] = (3, c)
                ns = (s, c, tuple(l))
            elif pc == 3:
                l[i] = (4, 0)
                ns = (s, rv + 1, tuple(l))
            if ns is not None:
                moved = True
                key = sorted(ns[2])
                k = (ns[0], ns[1], tuple(key))
                if k not in seen:
                    seen.add(k)
                    stack.append(ns)
        if all(pc == 6 for pc, _ in th):
            finals.add(c)
        if not moved:
            dead = True
    return finals, dead


# ── 3. Small helpers for the lesson's numbers ───────────────────────────────
def fmt01(x):
    return fmt(Fraction(x))


# The two POSIX programs shown in the lesson (compiled and run in the check).
C_MUTEX_COUNTER = r"""#include <stdio.h>
#include <pthread.h>
#include <semaphore.h>

sem_t mutex;
long counter = 0;
#define N 100000

void *work(void *arg) {
    for (int i = 0; i < N; i++) {
        sem_wait(&mutex);      /* P(mutex) */
        counter = counter + 1; /* critical section */
        sem_post(&mutex);      /* V(mutex) */
    }
    return NULL;
}

int main(void) {
    pthread_t a, b;
    sem_init(&mutex, 0, 1);
    pthread_create(&a, NULL, work, NULL);
    pthread_create(&b, NULL, work, NULL);
    pthread_join(a, NULL);
    pthread_join(b, NULL);
    printf("%ld\n", counter);
    sem_destroy(&mutex);
    return 0;
}
"""

C_ORDERING = r"""#include <stdio.h>
#include <pthread.h>
#include <semaphore.h>

sem_t a, b;

void *print0(void *arg) {
    for (int i = 0; i < 3; i++) {
        sem_wait(&a);   /* wait for the other thread's signal */
        printf("0");
        sem_post(&b);
    }
    return NULL;
}

void *print1(void *arg) {
    for (int i = 0; i < 3; i++) {
        sem_wait(&b);
        printf("1");
        sem_post(&a);
    }
    return NULL;
}

int main(void) {
    pthread_t t0, t1;
    sem_init(&a, 0, 1);
    sem_init(&b, 0, 0);
    pthread_create(&t0, NULL, print0, NULL);
    pthread_create(&t1, NULL, print1, NULL);
    pthread_join(t0, NULL);
    pthread_join(t1, NULL);
    printf("\n");
    return 0;
}
"""
