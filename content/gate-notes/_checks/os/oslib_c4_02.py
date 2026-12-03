"""Reference library for OS Chapter 4, Lesson 2 (the Banker's algorithm and deadlock detection).

Everything numeric in content/gate-notes/os/04-deadlock/02-bankers-algorithm.md is
computed here and re-asserted in ch4_l02_bankers-algorithm.py:

- need()         Need = Max - Allocation
- safety()       the safety algorithm, returning the safe sequence and a row-by-row
                 trace (which process was picked, the work vector, why a pass failed)
- request()      the resource-request algorithm: the three checks, the pretend
                 allocation, the safety re-run, and the trace
- detection()    the deadlock-detection algorithm for multiple instances
                 (wait-for reduction), with its trace
- rag_*()        resource-allocation graphs (single and multiple instances) with
                 deadlock detection and safe sequences, used by the 1994 and 2025 PYQs
- min_units()    the single-resource deadlock-freedom formulas
                 (sum s_i < m + n, max n = (m-1)//(k-1), min m = sum(k_i-1)+1)
- vrr-free helpers for the x_p + x_q conditions (GATE 2006 / 2019)

Conventions (GATE's): a resource request must satisfy request <= Need and
request <= Available before the state is even tentatively changed; a state is
SAFE iff some sequence of all processes can finish; Banker's grants a request only
if the resulting state is safe. Detection does not know Max and uses the current
requests only.

Run directly, it self-tests against hand-checkable cases.
"""
from fractions import Fraction as F


# ── The state ────────────────────────────────────────────────────────────────
# A state is a dict:
#   procs:  ["P0", ...]                     process names
#   res:    ["A", "B", ...]                 resource type names
#   alloc:  {proc: [..]}                    held instances per resource
#   maxd:   {proc: [..]}                    declared maximum
#   total:  [..]                            total instances of each type
# available = total - sum(alloc)  (asserted)

def make_state(procs, res, total, alloc, maxd):
    st = {"procs": list(procs), "res": list(res), "total": list(total),
          "alloc": {p: list(alloc[p]) for p in procs},
          "maxd": {p: list(maxd[p]) for p in procs}}
    st["available"] = available(st)
    return st


def available(st):
    return [st["total"][j] - sum(st["alloc"][p][j] for p in st["procs"]) for j in range(len(st["res"]))]


def need(st, p=None):
    if p is not None:
        return [st["maxd"][p][j] - st["alloc"][p][j] for j in range(len(st["res"]))]
    return {p: [st["maxd"][p][j] - st["alloc"][p][j] for j in range(len(st["res"]))] for p in st["procs"]}


def leq(a, b):
    return all(x <= y for x, y in zip(a, b))


def add(a, b):
    return [x + y for x, y in zip(a, b)]


# ── Safety algorithm ─────────────────────────────────────────────────────────
def safety(st, order=None):
    """Return (safe, sequence, trace).

    trace: one entry per pass: {"pass": k, "candidates": [...], "picked": p or None,
    "work": [...], "note": str}. The last entry is the verdict.
    """
    n, m = len(st["procs"]), len(st["res"])
    nd = need(st)
    work = list(st["available"])
    finish = {p: False for p in st["procs"]}
    seq, trace = [], []
    cand_order = order or st["procs"]
    for k in range(n):
        cands = [p for p in cand_order if not finish[p] and leq(nd[p], work)]
        if not cands:
            stuck = [p for p in cand_order if not finish[p]]
            trace.append({"pass": k, "candidates": cands, "picked": None, "work": list(work),
                          "note": "stuck: " + ", ".join(f"{p} needs {nd[p]}" for p in stuck)})
            return False, seq, trace
        p = cands[0]
        trace.append({"pass": k, "candidates": cands, "picked": p, "work": list(work),
                      "note": f"{p} needs {nd[p]} <= work {work}"})
        work = add(work, st["alloc"][p])
        finish[p] = True
        seq.append(p)
    trace.append({"pass": n, "candidates": [], "picked": None, "work": list(work), "note": "all finished"})
    return True, seq, trace


def all_safe_sequences(st, limit=100):
    """Enumerate safe sequences (for checking 'a safe sequence exists' vs 'which one')."""
    nd = need(st)
    work = list(st["available"])
    finish = {p: False for p in st["procs"]}
    out = []

    def rec(work, finish, seq):
        if len(out) >= limit:
            return
        if all(finish.values()):
            out.append(list(seq))
            return
        for p in st["procs"]:
            if not finish[p] and leq(nd[p], work):
                rec(add(work, st["alloc"][p]), {**finish, p: True}, seq + [p])

    rec(work, finish, [])
    return out


# ── Resource-request algorithm ───────────────────────────────────────────────
def request(st, p, req):
    """Banker's resource-request algorithm. Returns a trace dict:
    {"ok": bool, "stage": "need"|"available"|"unsafe"|"granted", "new_state": ...}."""
    nd = need(st, p)
    if not leq(req, nd):
        return {"ok": False, "stage": "need", "why": f"request {req} exceeds Need {nd}"}
    if not leq(req, st["available"]):
        return {"ok": False, "stage": "available", "why": f"request {req} exceeds Available {st['available']}"}
    trial = make_state(st["procs"], st["res"], st["total"],
                       {q: list(st["alloc"][q]) for q in st["procs"]}, st["maxd"])
    trial["alloc"][p] = add(trial["alloc"][p], req)
    trial["available"] = [a - r for a, r in zip(trial["available"], req)]
    safe, seq, trace = safety(trial)
    if not safe:
        return {"ok": False, "stage": "unsafe", "trial": trial, "trace": trace,
                "why": "resulting state is unsafe"}
    return {"ok": True, "stage": "granted", "trial": trial, "trace": trace, "safe_seq": seq}


# ── Detection algorithm (multiple instances, no Max known) ──────────────────
def detection(st, req=None):
    """Silberschatz's detection algorithm. A process can finish if its current
    outstanding request fits in Work; finishing releases its allocation.
    `req` optionally overrides the outstanding requests (default: Need).
    Returns (deadlocked_list, trace)."""
    nd = req if req is not None else need(st)
    work = list(st["available"])
    finish = {p: False for p in st["procs"]}
    trace = []
    for k in range(len(st["procs"])):
        cands = [p for p in st["procs"] if not finish[p] and leq(nd[p], work)]
        if not cands:
            break
        p = cands[0]
        trace.append({"pass": k, "picked": p, "work": list(work), "note": f"{p} can finish"})
        work = add(work, st["alloc"][p])
        finish[p] = True
    dead = [p for p in st["procs"] if not finish[p]]
    trace.append({"pass": len(trace), "picked": None, "work": list(work),
                  "note": "deadlocked: " + (", ".join(dead) if dead else "none")})
    return dead, trace


# ── Resource-allocation graphs ───────────────────────────────────────────────
# rag = {"res": {name: instances}, "assign": [(res, proc)], "claim": [(proc, res, k)]}
def rag_state(rag):
    """Convert a RAG to a Banker state (max = alloc + claims)."""
    procs = sorted({p for _, p in rag["assign"]} | {p for p, _, _ in rag["claim"]})
    res = list(rag["res"])
    total = [rag["res"][r] for r in res]
    alloc = {p: [0] * len(res) for p in procs}
    for r, p in rag["assign"]:
        alloc[p][res.index(r)] += 1
    maxd = {p: list(alloc[p]) for p in procs}
    for p, r, k in rag["claim"]:
        maxd[p][res.index(r)] += k
    return make_state(procs, res, total, alloc, maxd)


def rag_deadlocked(rag):
    """Deadlocked processes of a RAG, via the detection reduction (the safe
    way for multiple instances; a wait-for cycle alone is NOT sufficient)."""
    st = rag_state(rag)
    dead, _ = detection(st)
    return dead, wait_for(rag)


def wait_for(rag):
    """Wait-for graph: P -> Q iff P claims a resource all of whose instances
    are held by Q (single-instance resources: the holder)."""
    holders = {}
    for r, p in rag["assign"]:
        holders.setdefault(r, []).append(p)
    wf = {}
    for p, r, k in rag["claim"]:
        for q in holders.get(r, []):
            if q != p:
                wf.setdefault(p, set()).add(q)
    return {p: sorted(v) for p, v in wf.items()}


def rag_safe_sequence(rag):
    st = rag_state(rag)
    safe, seq, _ = safety(st)
    return safe, seq


def rag_abort_frees(rag, abort):
    """After aborting the given processes (their resources are released and
    their claims vanish), is the remaining wait-for graph cycle-free?"""
    r2 = {"res": dict(rag["res"]),
          "assign": [(r, p) for r, p in rag["assign"] if p not in abort],
          "claim": [(p, r, k) for p, r, k in rag["claim"] if p not in abort]}
    wf = wait_for(r2)
    procs = sorted({p for _, p in r2["assign"]} | {p for p, _, _ in r2["claim"]})
    for s in procs:
        seen, stack = set(), [s]
        while stack:
            u = stack.pop()
            for v in wf.get(u, []):
                if v == s:
                    return False
                if v not in seen:
                    seen.add(v)
                    stack.append(v)
    return True


# ── Single-resource formulas ─────────────────────────────────────────────────
def min_units_single(peaks):
    """Minimum total units m so that n processes with peak demands peaks[] can
    never deadlock (each may hold peak-1 and ask for the last one): m = sum(peak-1)+1."""
    return sum(p - 1 for p in peaks) + 1


def max_procs_single(m, k):
    """Maximum number n of processes, each needing at most k of m units, that is
    guaranteed deadlock-free: n = (m - 1) // (k - 1)  (k > 1)."""
    assert k > 1
    return (m - 1) // (k - 1)


def deadlock_possible_single(m, n, k):
    """Can n processes each needing at most k of m units deadlock? Yes iff they
    can all hold k-1 and still want one more with nothing free: n*(k-1) >= m."""
    return n * (k - 1) >= m


def sufficient_sum(si, m, n):
    """GATE 2005: sum s_i < m + n is a sufficient condition for deadlock freedom."""
    return sum(si) < m + n


def xp_xq_safety(xp, xq, ys):
    """All units of one resource are held; processes p, q need nothing more (y=0)
    and hold xp, xq. The system is safe iff after p and q finish the free
    xp+xq covers at least one other process's remaining need:
    safe  <=>  xp + xq >= min(ys)."""
    return xp + xq >= min(ys)


def xp_xq_none_can_finish(xp, xq, ys):
    """GATE 2019: no process other than p, q can complete iff the free xp+xq
    after they finish is below every remaining need: xp+xq < min(ys)."""
    return xp + xq < min(ys)


# ── Self-test ────────────────────────────────────────────────────────────────
def _self_test():
    # Textbook-style hand-checkable state (our own numbers).
    st = make_state(["P0", "P1", "P2"], ["A", "B"], [7, 5],
                    {"P0": [0, 1], "P1": [2, 0], "P2": [3, 0]},
                    {"P0": [7, 5], "P1": [3, 2], "P2": [6, 4]})
    assert st["available"] == [2, 4]
    assert need(st, "P1") == [1, 2]
    safe, seq, tr = safety(st)
    assert safe and seq[0] in ("P1",) and set(seq) == {"P0", "P1", "P2"}
    # A request P1 asks (1,0): need (1,2) ok, available ok, trial safe -> granted.
    r = request(st, "P1", [1, 0])
    assert r["ok"] and r["stage"] == "granted"
    # A request P0 asks (3,3): need (7,4) ok but available (2,4) fails at B? 3<=4 ok; trial:
    r = request(st, "P0", [3, 3])
    assert (r["ok"] is False) and r["stage"] in ("unsafe", "available")
    # request exceeding Need is an error, not a wait.
    r = request(st, "P1", [2, 0])
    assert not r["ok"] and r["stage"] == "need"
    # Detection on a deadlocked state: two processes, one resource type, both hold 1 of 2.
    st2 = make_state(["X", "Y"], ["R"], [2],
                     {"X": [1], "Y": [1]},
                     {"X": [2], "Y": [2]})
    dead, _ = detection(st2)
    assert dead == ["X", "Y"]
    # Single-resource formulas.
    assert min_units_single([3, 4, 6]) == 11          # GATE 1993-style peaks
    assert min_units_single([2, 2, 2]) == 4           # three processes, two each
    assert min_units_single([3, 3, 3]) == 7           # GATE 2014-3: 7 tapes
    assert max_procs_single(6, 2) == 5                # GATE 1998: 5 drives pairs
    assert max_procs_single(6, 3) == 2                # GATE 1992: 2 processes
    assert deadlock_possible_single(6, 6, 2) and not deadlock_possible_single(6, 5, 2)
    assert sufficient_sum([4, 3, 5], m=10, n=3)      # 12 < 13
    assert not sufficient_sum([4, 3, 5], m=9, n=3)   # 12 >= 12
    assert xp_xq_safety(3, 2, [4, 5, 2]) is True      # 5 >= min 2
    assert xp_xq_none_can_finish(1, 2, [4, 5]) is True  # 3 < 4


if __name__ == "__main__":
    _self_test()
    print("oslib_c4_02 self-test OK")
