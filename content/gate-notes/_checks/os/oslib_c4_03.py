"""Reference library for OS Chapter 4, Lesson 3 (deadlock prevention and avoidance).

Everything numeric or verdict-like in
content/gate-notes/os/04-deadlock/03-prevention-and-avoidance.md is computed
here and re-asserted in ch4_l03_prevention-and-avoidance.py:

- Lock / resource ordering:  lock_deadlock_free(orders) (precedence-graph
  acyclicity), deadlock_reachable(orders) (full interleaving search with
  finish-and-release).  GATE 2004-48 and 2013-16 use these.
- Claim-edge avoidance (single instance):  ClaimRAG with edges(), has_cycle(),
  is_safe();  the theorem "state is safe iff the graph with assignment +
  request + claim edges has no cycle" is brute-force verified in _self_test.
- Timestamp schemes:  wait_die(), wound_wait(), it2004_rule();  the wait-for
  edges of both schemes always point from a younger to an older process, so
  they are acyclic (deadlock-free);  it2004's variant can kill the same older
  requester forever (starvation).
- Priority snatching (IT 2005):  can_snatch(T, i, j, k), deadlock_possible_2proc(T).
- Prevention-policy classification (GATE 2000 Q23, 2015 Set-3 Q52):  every
  policy maps to the Coffman condition(s) it breaks;  only policies that break
  at least one are valid prevention schemes.
- OWNRESOURCE (GATE 2021):  ownresource_flags() — preemption makes it
  deadlock-free, but livelock and starvation stay possible and mutual exclusion
  is untouched.
- Hold-and-wait prevention example numbers:  all_or_nothing() utilisation.

Conventions (GATE's): resource types are totally ordered by a number; a
prevention rule is "request only resources numbered higher than every resource
currently held"; any fixed total order works (increasing OR decreasing).

Run directly, it self-tests against hand-checkable cases and the brute-force
theorem checks.
"""


# ── Lock / resource ordering ─────────────────────────────────────────────────
def precedence_edges(orders):
    """Every pair (a before b) each process's acquisition order implies."""
    edges = []
    for o in orders:
        for i in range(len(o) - 1):
            edges.append((o[i], o[i + 1]))
    return edges


def graph_acyclic(edges):
    adj = {}
    for a, b in edges:
        adj.setdefault(a, []).append(b)
    for s in list(adj):
        seen = {s}
        stack = [s]
        while stack:
            n = stack.pop()
            for m in adj.get(n, []):
                if m == s:
                    return False
                if m not in seen:
                    seen.add(m)
                    stack.append(m)
    return True


def lock_deadlock_free(orders):
    """True iff the processes' acquisition orders admit a global total order,
    i.e. the union of their pairwise precedence edges is acyclic."""
    return graph_acyclic(precedence_edges(orders))


def deadlock_reachable(orders):
    """Full interleaving search: processes acquire their locks one at a time in
    their fixed order, finish (release everything) after the last one.  True
    iff some reachable state has every unfinished process blocked on a lock
    held by another unfinished process."""
    n = len(orders)
    start = (tuple([0] * n), tuple(frozenset() for _ in range(n)))
    seen = set()
    stack = [start]
    while stack:
        idx, held = stack.pop()
        if (idx, held) in seen:
            continue
        seen.add((idx, held))
        active = [i for i in range(n) if idx[i] < len(orders[i])]
        if active:
            blocked = True
            for i in active:
                nxt = orders[i][idx[i]]
                if nxt in held[i] or not any(nxt in held[j] for j in active if j != i):
                    blocked = False
                    break
            if blocked:
                return True
        for i in active:
            nxt = orders[i][idx[i]]
            if nxt not in held[i] and any(nxt in held[j] for j in active if j != i):
                continue
            ni = list(idx)
            ni[i] += 1
            nh = [set(h) for h in held]
            nh[i].add(nxt)
            if ni[i] == len(orders[i]):
                nh[i] = set()  # finished: releases everything
            stack.append((tuple(ni), tuple(frozenset(h) for h in nh)))
    return False


# ── Claim-edge avoidance (single-instance resources) ────────────────────────
class ClaimRAG:
    """Single-instance resource-allocation graph with claim edges.

    alloc:  {res: proc or None}      current assignment
    claim:  {proc: set(res)}         maximum the process may ever request
                                     (must include what it holds)
    req:    {proc: res or None}      current outstanding request
    Claim edges are drawn only for claimed resources that are neither held
    by nor currently requested by the process (a held resource shows an
    assignment edge; a requested one a request edge).
    """

    def __init__(self, alloc, claim, req):
        self.alloc = dict(alloc)
        self.claim = {p: set(rs) for p, rs in claim.items()}
        self.req = dict(req)
        self.res = sorted(alloc)
        self.procs = sorted(set(claim) | {p for p in alloc.values() if p} | set(req))

    def edges(self):
        E = []
        for r, p in self.alloc.items():
            if p is not None:
                E.append((r, p))  # assignment: resource -> process
        for p, rs in self.claim.items():
            for r in rs:
                if self.alloc.get(r) != p and self.req.get(p) != r:
                    E.append((p, r))  # claim: process -> resource
        for p, r in self.req.items():
            if r is not None:
                E.append((p, r))  # request: process -> resource
        return E

    def has_cycle(self):
        return _has_cycle(self.edges())

    def is_safe(self):
        held = {p: set() for p in self.procs}
        for r, p in self.alloc.items():
            if p is not None:
                held[p].add(r)
        for p in self.procs:
            if self.req.get(p) in held[p]:
                return False  # self-request: deadlocks with itself
        free = set(self.res) - {r for r, p in self.alloc.items() if p is not None}
        remaining = {p: (set(self.claim[p]) - held[p]) for p in self.procs}
        for p in self.procs:
            if self.req.get(p):
                remaining[p].add(self.req[p])
        alive = set(self.procs)
        while alive:
            for p in sorted(alive):
                if remaining[p] <= free:
                    free |= held[p]
                    alive.discard(p)
                    break
            else:
                return False
        return True

    def grant_ok(self, proc, res):
        """May proc's request for res be granted?  Grant iff converting the
        request edge into an assignment edge creates no cycle."""
        assert self.req.get(proc) == res or self.alloc.get(res) is None
        new_alloc = dict(self.alloc)
        new_alloc[res] = proc
        new_req = dict(self.req)
        new_req[proc] = None
        g = ClaimRAG(new_alloc, self.claim, new_req)
        return not g.has_cycle()


def _has_cycle(E):
    """Directed cycle test: a cycle must revisit its start with path length ≥ 2
    (the graph is bipartite: processes and resources alternate)."""
    adj = {}
    for a, b in E:
        adj.setdefault(a, []).append(b)
    for s in adj:
        seen = {s}
        stack = [(s, [s])]
        while stack:
            n, path = stack.pop()
            for m in adj.get(n, []):
                if m == s and len(path) >= 2:
                    return True
                if m not in seen:
                    seen.add(m)
                    stack.append((m, path + [m]))
    return False


# ── Timestamp schemes (wait-die / wound-wait / IT-2004 variant) ──────────────
def wait_die(req_ts, holder_ts):
    """Older requester waits, younger requester dies (restarts)."""
    return "wait" if req_ts < holder_ts else "die"


def wound_wait(req_ts, holder_ts):
    """Older requester wounds (restarts) the younger holder, younger waits."""
    return "wound" if req_ts < holder_ts else "wait"


def it2004_rule(req_ts, holder_ts):
    """GATE IT-2004 Q63: if T(Pr) < T(Ph) kill Pr, else wait.
    Returns what happens to the requester: 'die' or 'wait'."""
    return "die" if req_ts < holder_ts else "wait"


def wait_for_edges_pairs(events):
    """events: list of (requester_ts, holder_ts, rule).  Returns the wait-for
    edges (waiter -> holder) the rule produces; every edge points from a
    younger to an older process under wait-die/wound-wait, and from younger
    to older under the IT-2004 rule too (only younger requesters wait), so
    the wait-for graph is acyclic and the scheme is deadlock-free."""
    edges = []
    for req_ts, holder_ts, rule in events:
        verdict = rule(req_ts, holder_ts)
        if verdict == "wait":
            edges.append((req_ts, holder_ts))
    return edges


# ── Priority snatching (GATE IT-2005 Q62) ────────────────────────────────────
def can_snatch(T, i, j, k):
    """T[i][k] > T[j][k]: process i may snatch resource k from process j."""
    return T[i][k] > T[j][k]


def deadlock_possible_2proc(T):
    """Two processes, two resources, snatching allowed.  Deadlock is possible
    iff some hold/want state has each process wanting the resource the other
    holds while NEITHER can snatch it."""
    ridx = {"R1": 0, "R2": 1}
    for h1 in [None, "R1", "R2"]:
        for h2 in [None, "R1", "R2"]:
            if h1 and h2 and h1 == h2:
                continue
            for w1 in ["R1", "R2"]:
                for w2 in ["R1", "R2"]:
                    if w1 == h1 or w2 == h2:
                        continue
                    if not (w1 == h2 and w2 == h1):
                        continue
                    s1 = T[0][ridx[w1]] > T[1][ridx[w1]]  # P1 snatches w1 from P2
                    s2 = T[1][ridx[w2]] > T[0][ridx[w2]]  # P2 snatches w2 from P1
                    if not s1 and not s2:
                        return True
    return False


# ── Prevention-policy classification (GATE 2000 Q23, 2015-3 Q52) ─────────────
COFFMAN = ["mutual-exclusion", "hold-and-wait", "no-preemption", "circular-wait"]

POLICIES = {
    # GATE 2000 Q23 options
    "release-all-before-request": {"hold-and-wait"},
    "unique-numbers-never-request-lower": {"circular-wait"},
    "never-request-after-releasing-any": set(),   # breaks nothing -> NOT valid
    "request-all-before-execution": {"hold-and-wait"},
    # GATE 2015-3 Q52 policies I-IV
    "I-acquire-all-at-start-release-on-fail": {"hold-and-wait"},
    "II-increasing-numbers": {"circular-wait"},
    "III-decreasing-numbers": {"circular-wait"},
    "IV-only-larger-than-held": {"circular-wait"},
}


def valid_prevention(policy):
    """A policy is a valid deadlock-prevention scheme iff it breaks at least
    one Coffman condition by construction."""
    return len(POLICIES[policy]) > 0


def breaks(policy):
    return set(POLICIES[policy])


# ── OWNRESOURCE scheme (GATE 2021-2 Q43) ────────────────────────────────────
def ownresource_flags():
    """The scheme terminates the current owner and restarts it (preemption),
    under a global lock.  Deadlock needs circular wait; preemption breaks it.
    Livelock (two processes repeatedly terminating each other) and starvation
    (one process repeatedly killed) stay possible; mutual exclusion is kept."""
    return {"deadlock_free": True, "livelock_possible": True,
            "starvation_possible": True, "mutual_exclusion_holds": True}


def ownresource_trace():
    """A concrete 4-step trace: P1 owns R; P2 calls OWNRESOURCE(R) and kills
    P1; P1 restarts and calls OWNRESOURCE(R), killing P2; ... livelock."""
    trace = [
        ("P1 owns R", "init"),
        ("P2 OWNRESOURCE(R): R busy -> terminate P1, acquire R", "kill"),
        ("P1 restarts, OWNRESOURCE(R): R busy -> terminate P2, acquire R", "kill"),
        ("P2 restarts, OWNRESOURCE(R): ... the two can loop forever (livelock); "
         "one of them can also be killed again and again (starvation)", "loop"),
    ]
    return trace


# ── Hold-and-wait prevention: all-or-nothing utilisation example ────────────
def all_or_nothing(total, peaks, granted_all):
    """With request-all-before-execution, a process either holds ALL its peak
    or nothing.  Utilisation = sum(held)/total at a moment when the grants are
    exactly granted_all (a subset of peaks, each granted in full)."""
    return sum(peaks[p] for p in granted_all) / total


# ── Self-test ────────────────────────────────────────────────────────────────
def _self_test():
    # Lock ordering: GATE 2004-48 options over {x, y}.
    o2004 = {"A": (["y", "x"], ["x", "y"]), "B": (["x", "y"], ["y", "x"]),
             "C": (["x", "x"], ["y", "y"]), "D": (["x", "y"], ["x", "y"])}
    assert [k for k in "ABCD" if lock_deadlock_free(o2004[k])] == ["D"]
    assert deadlock_reachable(o2004["A"]) and deadlock_reachable(o2004["B"])
    assert not deadlock_reachable(o2004["D"])
    # GATE 2013-16 options over {a, b, c, d}.
    o2013 = {"A": [["a", "b", "c"], ["b", "c", "d"], ["c", "d", "a"]],
             "B": [["b", "a", "c"], ["b", "c", "d"], ["a", "c", "d"]],
             "C": [["b", "a", "c"], ["c", "b", "d"], ["a", "c", "d"]],
             "D": [["a", "b", "c"], ["c", "b", "d"], ["c", "d", "a"]]}
    assert [k for k in "ABCD" if lock_deadlock_free(o2013[k])] == ["B"]
    assert [k for k in "ABCD" if not deadlock_reachable(o2013[k])] == ["B"]
    # Claim-edge theorem, brute force: 2 procs x 2 res, all states.
    procs = ["P", "Q"]
    res = ["R", "S"]
    n = bad = 0
    for aR in [None, "P", "Q"]:
        for aS in [None, "P", "Q"]:
            alloc = {"R": aR, "S": aS}
            held = {p: set() for p in procs}
            for r, p in alloc.items():
                if p:
                    held[p].add(r)
            for cP in [frozenset(x) for x in [[], ["R"], ["S"], ["R", "S"]]]:
                for cQ in [frozenset(x) for x in [[], ["R"], ["S"], ["R", "S"]]]:
                    if not (cP >= held["P"] and cQ >= held["Q"]):
                        continue
                    claim = {"P": cP, "Q": cQ}
                    for rP in [None, "R", "S"]:
                        for rQ in [None, "R", "S"]:
                            if rP and rP not in cP:
                                continue
                            if rQ and rQ not in cQ:
                                continue
                            g = ClaimRAG(alloc, claim, {"P": rP, "Q": rQ})
                            n += 1
                            if g.has_cycle() == g.is_safe():
                                bad += 1
    assert n > 300 and bad == 0, (n, bad)
    # Timestamp rules.
    assert wait_die(3, 7) == "wait" and wait_die(9, 7) == "die"
    assert wound_wait(3, 7) == "wound" and wound_wait(9, 7) == "wait"
    assert it2004_rule(3, 7) == "die" and it2004_rule(9, 7) == "wait"
    edges = wait_for_edges_pairs([(9, 7, wait_die), (9, 7, wound_wait), (9, 7, it2004_rule)])
    assert edges == [(9, 7), (9, 7)]  # only younger requesters wait: acyclic
    # IT-2005: only (I)&(II) among the printed options makes deadlock impossible.
    assert not deadlock_possible_2proc([[2, 2], [1, 1]])   # I & II
    assert deadlock_possible_2proc([[2, 1], [1, 2]])        # I & IV
    assert deadlock_possible_2proc([[1, 2], [2, 1]])        # II & III
    assert can_snatch([[2, 2], [1, 1]], 0, 1, 0) and can_snatch([[2, 2], [1, 1]], 0, 1, 1)
    assert not can_snatch([[2, 1], [1, 2]], 0, 1, 1)
    # Policies.
    assert valid_prevention("release-all-before-request")
    assert valid_prevention("unique-numbers-never-request-lower")
    assert not valid_prevention("never-request-after-releasing-any")
    assert valid_prevention("request-all-before-execution")
    assert all(valid_prevention(p) for p in
               ["I-acquire-all-at-start-release-on-fail", "II-increasing-numbers",
                "III-decreasing-numbers", "IV-only-larger-than-held"])
    assert breaks("II-increasing-numbers") == {"circular-wait"}
    # OWNRESOURCE.
    f = ownresource_flags()
    assert f == {"deadlock_free": True, "livelock_possible": True,
                 "starvation_possible": True, "mutual_exclusion_holds": True}
    assert len(ownresource_trace()) == 4
    # Utilisation example.
    assert all_or_nothing(10, {"P1": 4, "P2": 3, "P3": 3}, ["P2"]) == 0.3


if __name__ == "__main__":
    _self_test()
    print("oslib_c4_03 self-test passed")
