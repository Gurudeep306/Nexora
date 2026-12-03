"""Reference deadlock library for OS Chapter 4, Lesson 1 (conditions and
resource-allocation graphs).

Every graph, cycle, deadlock verdict, safe sequence, minimum-resource number
and PYQ key of the lesson is computed here, never by hand. Run directly it
self-tests against hand-checkable cases.

Model (the conventions GATE uses; the lesson states them):

- A resource type R has `count` identical instances. An **assignment edge**
  R -> P means one instance of R is held by P. A **request (claim) edge**
  P -> R means P is waiting for one more instance of R (multiplicity counts).
- The **resource-allocation graph (RAG)** is the bipartite digraph of these
  edges. A **cycle** is a directed cycle in it.
- Single-instance rule: if every resource type has exactly one instance, the
  system is deadlocked **iff** the RAG has a cycle.
- Multi-instance rule: the system is deadlocked iff the **reduction**
  algorithm stops with processes left: repeatedly let any process whose
  outstanding requests can ALL be satisfied from the free instances finish
  (grant its requests, then release every instance it holds); if no process
  can finish and some remain, those are deadlocked. A cycle in the RAG is
  then necessary but NOT sufficient for deadlock.
- The **wait-for graph (WFG)** collapses resource nodes: P_i -> P_j when P_i
  requests a resource an instance of which is held by P_j. With all
  single-instance resources, cycle in the WFG <=> cycle in the RAG <=>
  deadlock; with multi-instance resources a WFG cycle is only necessary.
- Minimum resources of one type: n processes each needing at most k instances
  are guaranteed deadlock-free iff m >= n*(k-1) + 1; deadlock is possible iff
  n*(k-1) >= m. With declared peak demands s_i, m >= sum(s_i - 1) + 1.
"""
from fractions import Fraction
import itertools
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from schedlib import save_viz, fmt  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parents[4]
CONTENT = ROOT / "content" / "gate-notes" / "os"


# ── The resource-allocation graph ────────────────────────────────────────────

class RAG:
    """resources: {name: instance count}; assignments: [(res, proc)];
    requests: [(proc, res)] with multiplicity (one entry per awaited instance)."""

    def __init__(self, resources, assignments, requests):
        self.resources = dict(resources)
        self.assignments = list(assignments)
        self.requests = list(requests)
        self.procs = sorted({p for _, p in self.assignments} | {p for p, _ in self.requests})
        self.held = {p: [] for p in self.procs}
        for r, p in self.assignments:
            self.held[p].append(r)
        self.wants = {p: [] for p in self.procs}
        for p, r in self.requests:
            self.wants[p].append(r)

    def free(self, res):
        return self.resources[res] - sum(1 for r, _ in self.assignments if r == res)

    def holders(self, res):
        return [p for r, p in self.assignments if r == res]

    def need(self, proc, res):
        return sum(1 for p, r in self.requests if p == proc and r == res)

    # directed edges of the bipartite graph: proc -> res (request), res -> proc (assignment)
    def edges(self):
        return [(p, r) for p, r in self.requests] + [(r, p) for r, p in self.assignments]

    def cycles(self):
        """All simple directed cycles, each as a list of nodes starting/ending at
        the smallest node. Nodes are ('p', name) / ('r', name) tagged tuples internally."""
        tag = lambda n: ("p", n) if n in self.procs else ("r", n)
        adj = {}
        for a, b in self.edges():
            adj.setdefault(tag(a), []).append(tag(b))
        out = []

        def dfs(start, node, path, seen):
            for nxt in adj.get(node, []):
                if nxt == start and len(path) >= 2:
                    out.append(list(path))
                elif nxt not in seen and nxt > start:
                    dfs(start, nxt, path + [nxt], seen | {nxt})

        for s in sorted(adj):
            dfs(s, s, [s], {s})
        uniq = {tuple(c) for c in out}
        return [list(c) for c in sorted(uniq)]

    def has_cycle(self):
        return bool(self.cycles())

    def single_instance(self):
        return all(c == 1 for c in self.resources.values())

    def blocked(self, proc, free_counts=None):
        free_counts = free_counts or {r: self.free(r) for r in self.resources}
        return any(free_counts[r] < self.need(proc, r) for r in {r for p, r in self.requests if p == proc})

    def reduction(self):
        """Grant-then-release loop. Returns (order, deadlocked_set): `order` lists
        processes that can finish, in the order the algorithm frees them; the rest
        are deadlocked."""
        free = {r: self.free(r) for r in self.resources}
        held = {p: list(rs) for p, rs in self.held.items()}
        wants = {p: list(rs) for p, rs in self.wants.items()}
        alive = set(self.procs)
        order = []
        while True:
            progress = False
            for p in sorted(alive):
                if all(free[r] >= wants[p].count(r) for r in set(wants[p])):
                    order.append(p)
                    alive.discard(p)
                    for r in held[p]:
                        free[r] += 1
                    progress = True
                    break
            if not progress:
                break
        return order, sorted(alive)

    def deadlocked(self):
        order, rest = self.reduction()
        return bool(rest)

    def safe_sequence(self):
        order, rest = self.reduction()
        return None if rest else order

    def wait_for(self):
        """P_i -> P_j iff P_i requests a resource type an instance of which P_j holds."""
        wfg = {p: set() for p in self.procs}
        for p, r in self.requests:
            for q in self.holders(r):
                if q != p:
                    wfg[p].add(q)
        return wfg

    def wfg_cycles(self):
        wfg = self.wait_for()
        out = []

        def dfs(start, node, path):
            for nxt in sorted(wfg.get(node, ())):
                if nxt == start and len(path) >= 1:
                    out.append(path + [start])
                elif nxt not in path:
                    dfs(start, nxt, path + [nxt])

        for s in sorted(wfg):
            dfs(s, s, [s])
        return sorted({tuple(c) for c in out})


# ── Minimum resources (one resource type, identical instances) ──────────────

def min_resources(n, k):
    """Smallest m such that n processes each needing at most k instances of one
    type are guaranteed deadlock-free: m >= n*(k-1) + 1."""
    return n * (k - 1) + 1


def max_processes(m, k):
    """Largest n for which m instances guarantee deadlock-freedom."""
    return (m - 1) // (k - 1)


def deadlock_possible(m, n, k):
    """A deadlocked allocation exists iff n*(k-1) >= m (each process can hold
    k-1 and still wait for one more, leaving none free)."""
    return n * (k - 1) >= m


def worst_case_holding(n, k):
    """The deadlocked allocation: every process holds k-1, one more each, none free."""
    return [k - 1] * n


def min_resources_peaks(peaks):
    """Declared peak demands s_i: m >= sum(s_i - 1) + 1 guarantees deadlock-freedom."""
    return sum(p - 1 for p in peaks) + 1


def sum_condition(s, m, n):
    """GATE 2005: sum(s_i) < m + n is sufficient (same inequality rearranged)."""
    return sum(s) < m + n


def largest_k(m, n):
    """GATE 2018: largest per-process maximum K with n processes and m instances
    always deadlock-free: n*(K-1) + 1 <= m."""
    return (m - 1) // n + 1


def releases_satisfy_max(xp, xq, ys):
    """GATE 2006 lemma: with exactly two processes p, q having y = 0, the released
    x_p + x_q covers the largest remaining need iff x_p + x_q >= max(ys)."""
    return not ys or xp + xq >= max(ys)


# ── GATE 2009: event-driven simulation of requests/releases ─────────────────

def simulate_2009():
    """R1=3, R2=2, R3=3, R4=2; non-preemptive; a request is entertained only if it
    can be completely satisfied, else the process holds what it has and waits.
    Returns (finished_order, deadlocked_at_end)."""
    avail = {"R1": 3, "R2": 2, "R3": 3, "R4": 2}
    held = {p: {r: 0 for r in avail} for p in ("P1", "P2", "P3")}
    events = {
        "P1": [(0, "req", "R2", 2), (1, "req", "R3", 1), (3, "req", "R1", 2),
               (5, "rel", "R2", 1), (5, "rel", "R1", 1), (7, "rel", "R3", 1),
               (8, "req", "R4", 2), (10, "fin", None, 0)],
        "P2": [(0, "req", "R3", 2), (2, "req", "R4", 1), (4, "req", "R1", 1),
               (6, "rel", "R3", 1), (7, "req", "R2", 1), (8, "fin", None, 0)],
        "P3": [(0, "req", "R4", 1), (2, "req", "R1", 2), (5, "rel", "R1", 2),
               (8, "req", "R3", 1), (9, "fin", None, 0)],
    }
    idx = {p: 0 for p in events}
    blocked = []  # processes waiting on a request, in the order they blocked
    finished = []
    t = 0
    guard = 0
    log = []

    def record(ev):
        log.append((t, ev, (avail["R1"], avail["R2"], avail["R3"], avail["R4"])))

    while len(finished) < 3 and guard < 10000:
        guard += 1
        # advance every unblocked process's next event if its time has come
        progress = False
        for p in ("P1", "P2", "P3"):
            if p in finished or p in blocked:
                continue
            if idx[p] >= len(events[p]):
                continue
            te, kind, r, n = events[p][idx[p]]
            if te > t:
                continue
            if kind == "req":
                if avail[r] >= n:
                    avail[r] -= n
                    held[p][r] += n
                    idx[p] += 1
                    record(f"{p} req {r}x{n} ok")
                else:
                    blocked.append(p)
                    record(f"{p} req {r}x{n} WAITS")
            elif kind == "rel":
                avail[r] += n
                held[p][r] -= n
                idx[p] += 1
                record(f"{p} rel {r}x{n}")
            else:
                finished.append(p)
                for rr, c in held[p].items():
                    avail[rr] += c
                held[p] = {rr: 0 for rr in avail}
                idx[p] += 1
                record(f"{p} finishes")
            progress = True
        # releases may unblock waiting processes (earliest blocked first)
        for p in list(blocked):
            te, kind, r, n = events[p][idx[p]]
            if kind == "req" and avail[r] >= n:
                avail[r] -= n
                held[p][r] += n
                idx[p] += 1
                blocked.remove(p)
                record(f"{p} req {r}x{n} granted now")
                progress = True
        if not progress:
            t += 1
    return finished, [p for p in ("P1", "P2", "P3") if p not in finished], log


# ── GATE 2010: request patterns and the wait-for cycle ──────────────────────

def requests_2010(i, n):
    """The C fragment of GATE 2010, transcribed exactly."""
    out = []
    if i % 2 == 0:
        if i < n:
            out.append(f"R{i}")
        if i + 2 < n:
            out.append(f"R{i + 2}")
    else:
        if i < n:
            out.append(f"R{n - i}")
        if i + 2 < n:
            out.append(f"R{n - i - 2}")
    return out


def deadlock_possible_2010(n, k):
    """Each process takes its first requested resource, then waits for the rest;
    resources are single-instance. Deadlock possible iff the wait-for graph of
    (first held -> rest awaited) has a cycle."""
    holds, wants = {}, {}
    for i in range(k):
        rs = requests_2010(i, n)
        if rs:
            holds[f"P{i}"] = rs[0]
            wants[f"P{i}"] = rs[1:]
    owner = {r: p for p, r in holds.items()}
    wfg = {p: set() for p in holds}
    for p, rs in wants.items():
        for r in rs:
            if r in owner and owner[r] != p:
                wfg[p].add(owner[r])
    # cycle?
    for s in wfg:
        seen, stack = set(), [s]
        while stack:
            x = stack.pop()
            for y in wfg[x]:
                if y == s:
                    return True
                if y not in seen:
                    seen.add(y)
                    stack.append(y)
    return False


# ── The GATE 1994 figure (transcribed from the question's figure alt text) ──

def rag_1994():
    resources = {"T1": 2, "T2": 3, "T3": 2}
    assignments = [("T1", "p1"), ("T1", "p0"), ("T2", "p1"), ("T2", "p2"), ("T2", "p3"), ("T3", "p0")]
    requests = [("p1", "T1"), ("p3", "T1"), ("p0", "T2"), ("p3", "T2"), ("p3", "T2"), ("p0", "T3"), ("p2", "T3")]
    return RAG(resources, assignments, requests)


# ── GATE 2025-2 RAG ─────────────────────────────────────────────────────────

def rag_2025():
    resources = {"R1": 1, "R2": 1, "R3": 1, "R4": 1}
    assignments = [("R1", "P1"), ("R2", "P2"), ("R3", "P3"), ("R4", "P4")]
    requests = [("P1", "R2"), ("P2", "R3"), ("P3", "R1"), ("P2", "R4"), ("P4", "R2")]
    return RAG(resources, assignments, requests)


def abort_frees(rag, victims):
    """Remove the victim processes (and their edges) and report whether the rest
    is deadlock-free."""
    res = dict(rag.resources)
    assignments = [(r, p) for r, p in rag.assignments if p not in victims]
    requests = [(p, r) for p, r in rag.requests if p not in victims]
    return RAG(res, assignments, requests)


# ── Self-test ────────────────────────────────────────────────────────────────

def _self_test():
    # Single instance: cycle <=> deadlock.
    g = RAG({"R1": 1, "R2": 1}, [("R1", "P1"), ("R2", "P2")], [("P1", "R2"), ("P2", "R1")])
    assert g.deadlocked() and g.has_cycle() and g.safe_sequence() is None
    assert g.wfg_cycles() == [("P1", "P2", "P1")] or ("P1", "P2", "P1") in [tuple(c) for c in g.wfg_cycles()]
    g2 = RAG({"R1": 1, "R2": 1}, [("R1", "P1")], [("P2", "R1"), ("P1", "R2")])
    assert not g2.deadlocked() and g2.safe_sequence() == ["P1", "P2"]
    # Multi-instance: cycle but no deadlock (the 1994 figure).
    g94 = rag_1994()
    assert g94.has_cycle() and not g94.deadlocked()
    assert g94.safe_sequence() == ["p2", "p0", "p1", "p3"]
    assert {r: g94.free(r) for r in g94.resources} == {"T1": 0, "T2": 0, "T3": 1}
    # Multi-instance deadlock: cycle and no reduction.
    gm = RAG({"R1": 2}, [("R1", "P1"), ("R1", "P2")], [("P1", "R1"), ("P2", "R1")])
    assert gm.deadlocked() and gm.has_cycle()
    # Minimum resources.
    assert min_resources(3, 2) == 4 and max_processes(6, 3) == 2 and max_processes(6, 2) == 5
    assert min_resources(3, 3) == 7 and min_resources(5, 2) == 6 and largest_k(4, 3) == 2
    assert deadlock_possible(6, 6, 2) and not deadlock_possible(6, 4, 2)
    assert min_resources_peaks([3, 4, 6]) == 11 and sum_condition([3, 4, 6], 13, 3)
    assert not sum_condition([3, 4, 6], 10, 3)
    # 2009: all finish.
    fin, rest, log = simulate_2009()
    assert rest == [] and sorted(fin) == ["P1", "P2", "P3"] and len(log) > 10
    # 2010: only option B deadlocks.
    assert [deadlock_possible_2010(n, k) for n, k in [(40, 26), (21, 12), (20, 10), (41, 19)]] == [False, True, False, False]
    # 2025: aborting P2 alone, or P1+P4, frees the system.
    g25 = rag_2025()
    assert g25.deadlocked()
    assert not abort_frees(g25, {"P2"}).deadlocked()
    assert not abort_frees(g25, {"P1", "P4"}).deadlocked()
    assert abort_frees(g25, {"P1"}).deadlocked() and abort_frees(g25, {"P3"}).deadlocked()
    # 2006 lemma: brute force small states — B implies safe, not-B allows deadlock.
    for m in range(2, 9):
        for n in range(2, 5):
            for xs in itertools.product(range(1, m), repeat=n):
                if sum(xs) != m:
                    continue
                for ys in itertools.product(range(0, 3), repeat=n):
                    if sum(1 for y in ys if y == 0) != 2:
                        continue
                    p = min(i for i, y in enumerate(ys) if y == 0)
                    q = max(i for i, y in enumerate(ys) if y == 0)
                    others = [y for i, y in enumerate(ys) if i not in (p, q)]
                    res = RAG({"R": m}, [("R", f"P{i}") for i in range(n) for _ in range(xs[i])],
                              [(f"P{i}", "R") for i in range(n) for _ in range(ys[i])])
                    safe = not res.deadlocked()
                    cond = releases_satisfy_max(xs[p], xs[q], others)
                    assert cond or not safe  # if safe, the released pool must cover the max need
                    if cond:
                        assert safe, (m, n, xs, ys)


if __name__ == "__main__":
    _self_test()
    print("oslib_c4_01: ok")
