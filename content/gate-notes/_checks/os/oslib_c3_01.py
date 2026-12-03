"""Reference library for OS Chapter 3, Lesson 1 (race conditions and the
critical-section problem).

Two models live here:

1. Instruction-level interleaving. A shared variable is a cell in ``mem``;
   each process runs a list of *statements*, and a statement is a list of
   primitive instructions (load / const / add / mul / store) that execute
   atomically. ``interleavings`` yields every order of statements that
   preserves each process's own order; ``outcomes`` runs them all and returns
   the set of final memory states. Every "lost update" number, worked example
   and numeric PYQ (2015, 2019, 2024) in the lesson is computed here.

2. Algorithm-level checking. A two-process (or n-process) entry protocol is a
   list of ops per process: ("wait", cond) blocks until cond is false,
   ("set", var, expr) assigns, ("cs_enter",) / ("cs_exit",) mark the critical
   section, ("rem",) is the remainder section (a self-loop). ``reachable``
   explores the full state space; ``me_holds``, ``progress_witness`` and
   ``bw_witness`` decide the three critical-section requirements and return a
   concrete witness trace when one fails. Used for strict alternation, the two
   flag orders, the check-then-set flag, and the S1/S2 method (GATE 2010).

Run directly, it self-tests against hand-checkable cases.
"""
import itertools
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parents[4]
CONTENT = ROOT / "content" / "gate-notes" / "os"
VIZ = CONTENT / "viz"


# ── 1. Instruction-level interleaving ────────────────────────────────────────
# Primitive instructions (executed atomically inside one statement):
#   ("load", dst, var)        regs[dst] = mem[var]
#   ("const", dst, k)         regs[dst] = k
#   ("add", dst, src, k)      regs[dst] = regs[src] + k
#   ("mul", dst, src, k)      regs[dst] = regs[src] * k
#   ("mov", dst, src)         regs[dst] = regs[src]
#   ("store", var, src)       mem[var] = regs[src]
# A process program is a list of statements; a statement is a list of primitives.


def run_order(progs, mem0, order):
    """Run the given statement order; return the final mem (a dict copy)."""
    mem = dict(mem0)
    regs = {pid: {} for pid in progs}
    for pid, si in order:
        for ins in progs[pid][si]:
            op = ins[0]
            if op == "load":
                _, dst, var = ins
                regs[pid][dst] = mem[var]
            elif op == "const":
                _, dst, k = ins
                regs[pid][dst] = k
            elif op == "add":
                _, dst, src, k = ins
                regs[pid][dst] = regs[pid][src] + k
            elif op == "mul":
                _, dst, src, k = ins
                regs[pid][dst] = regs[pid][src] * k
            elif op == "mov":
                regs[pid][ins[1]] = regs[pid][ins[2]]
            elif op == "store":
                _, var, src = ins
                mem[var] = regs[pid][src]
            else:
                raise ValueError(op)
    return mem


def interleavings(progs):
    """Yield every statement order that preserves each process's own order."""
    pids = list(progs)

    def rec(remaining, order):
        if not any(remaining.values()):
            yield list(order)
            return
        for pid in pids:
            if remaining[pid]:
                order.append((pid, len(progs[pid]) - remaining[pid]))
                remaining[pid] -= 1
                yield from rec(remaining, order)
                remaining[pid] += 1
                order.pop()

    yield from rec({pid: len(progs[pid]) for pid in pids}, [])


def outcomes(progs, mem0, key=None):
    """Set of final values (of `key` in mem, or the whole mem) over all orders."""
    out = set()
    for order in interleavings(progs):
        mem = run_order(progs, mem0, order)
        out.add(mem[key] if key else tuple(sorted(mem.items())))
    return out


def trace(progs, mem0, order):
    """Step-by-step: list of (label, mem snapshot) after each statement."""
    mem = dict(mem0)
    regs = {pid: {} for pid in progs}
    steps = [("start", dict(mem))]
    for pid, si in order:
        for ins in progs[pid][si]:
            op = ins[0]
            if op == "load":
                regs[pid][ins[1]] = mem[ins[2]]
            elif op == "const":
                regs[pid][ins[1]] = ins[2]
            elif op == "add":
                regs[pid][ins[1]] = regs[pid][ins[2]] + ins[3]
            elif op == "mul":
                regs[pid][ins[1]] = regs[pid][ins[2]] * ins[3]
            elif op == "mov":
                regs[pid][ins[1]] = regs[pid][ins[2]]
            elif op == "store":
                mem[ins[1]] = regs[pid][ins[2]]
        steps.append((f"{pid}.{si}", dict(mem)))
    return steps


# ── 2. Algorithm-level checking of entry protocols ───────────────────────────
# Ops per process:
#   ("wait", cond)        block while cond(vars) is true (no progress this step)
#   ("set", var, expr)    vars[var] = eval(expr, vars)
#   ("cs_enter",)         enter the critical section
#   ("cs_exit",)          leave it
#   ("rem",)              the remainder section: a self-loop, never blocks others
#   ("loop",)             jump back to the first op (the process tries again)
# expr: ("var", name) | ("const", k) | ("not", e) | ("eq", a, b) | ("ne", a, b)


def _ev(e, v):
    op = e[0]
    if op == "var":
        return v[e[1]]
    if op == "const":
        return e[1]
    if op == "not":
        return 0 if _ev(e[1], v) else 1
    if op == "eq":
        return 1 if _ev(e[1], v) == _ev(e[2], v) else 0
    if op == "ne":
        return 1 if _ev(e[1], v) != _ev(e[2], v) else 0
    raise ValueError(op)


def _state_key(state):
    pc, v, cs = state
    return (tuple(pc), tuple(sorted(v.items())), tuple(cs))


def _step(progs, state, pid):
    """One atomic step of `pid`; returns the new state (may equal the old one)."""
    pc, v, cs = list(state[0]), dict(state[1]), list(state[2])
    i = pc[pid]
    if i >= len(progs[pid]):
        return None
    op = progs[pid][i]
    if op[0] == "rem":
        pc[pid] += 1  # step through the remainder section
    elif op[0] == "loop":
        pc[pid] = 0
    elif op[0] == "wait":
        if _ev(op[1], v):
            return None  # blocked: no transition
        pc[pid] += 1
    elif op[0] == "set":
        v[op[1]] = _ev(op[2], v)
        pc[pid] += 1
    elif op[0] == "cs_enter":
        cs[pid] = 1
        pc[pid] += 1
    elif op[0] == "cs_exit":
        cs[pid] = 0
        pc[pid] += 1
    else:
        raise ValueError(op)
    return (tuple(pc), tuple(sorted(v.items())), tuple(cs))


def _decode(state):
    pc, v, cs = state
    return list(pc), dict(v), list(cs)


def reachable(progs, init_vars):
    """All states reachable by any interleaving of atomic steps."""
    start = (tuple([0] * len(progs)), tuple(sorted(init_vars.items())), tuple([0] * len(progs)))
    seen = {start}
    frontier = [start]
    while frontier:
        st = frontier.pop()
        for pid in range(len(progs)):
            nxt = _step(progs, st, pid)
            if nxt is None or nxt in seen:
                continue
            seen.add(nxt)
            frontier.append(nxt)
    return seen


def me_holds(progs, init_vars):
    """Mutual exclusion: no reachable state has two processes in the CS at once."""
    return all(sum(cs) <= 1 for *_x, cs in [(_s[0], _s[1], _s[2]) for _s in reachable(progs, init_vars)])


def _trying(progs, state, pid):
    """pid is trying to enter if its pc sits before its cs_enter op."""
    pc = state[0][pid]
    return any(op[0] == "cs_enter" for op in progs[pid][pc:])


def _parked(progs, state, pid):
    """pid sits in its remainder section (out of the race for now)."""
    i = state[0][pid]
    return i < len(progs[pid]) and progs[pid][i][0] == "rem"


def progress_witness(progs, init_vars):
    """Progress: in a reachable state with nobody in the CS, where every process
    that is not trying is parked in its remainder, some trying process must be
    able to enter. Returns a violating state (nobody can ever enter), or None."""
    for st in reachable(progs, init_vars):
        if any(st[2]):
            continue
        trying = [p for p in range(len(progs)) if _trying(progs, st, p)]
        if not trying:
            continue
        if not all(_parked(progs, st, q) for q in range(len(progs)) if q not in trying):
            continue
        seen = {st}
        frontier = [st]
        entered = False
        while frontier and not entered:
            cur = frontier.pop()
            for p in trying:
                nxt = _step(progs, cur, p)
                if nxt is None or nxt in seen:
                    continue
                if any(nxt[2]):
                    entered = True
                    break
                seen.add(nxt)
                frontier.append(nxt)
        if not entered:
            return st
    return None


def bw_witness(progs, init_vars, max_len=60):
    """Bounded waiting: no process may be overtaken more than n-1 times.
    Returns (waiter, overtaker, state) if a waiter can be overtaken twice
    (n=3 case: more than 2 entries of another while it waits), else None."""
    n = len(progs)
    limit = n - 1
    start = (tuple([0] * n), tuple(sorted(init_vars.items())), tuple([0] * n))
    # BFS over (state, entries-count-per-pid) up to a bound.
    from collections import deque
    seen = {(start, tuple([0] * n))}
    q = deque([(start, [0] * n, [])])
    while q:
        st, entries, path = q.popleft()
        if len(path) > max_len:
            continue
        for pid in range(n):
            nxt = _step(progs, st, pid)
            if nxt is None:
                continue
            ne = list(entries)
            if nxt[2][pid] == 1 and st[2][pid] == 0:
                ne[pid] += 1
            npath = path + [(pid, nxt)]
            for w in range(n):
                if w == pid or not _trying(progs, st, w) or st[2][w] == 1:
                    continue
                if ne[pid] >= ne[w] + limit + 1 and entries[w] < ne[w]:
                    return (w, pid, st)
            key = (nxt, tuple(ne))
            if key not in seen:
                seen.add(key)
                q.append((nxt, ne, npath))
    return None


# ── The concrete protocols of the lesson ─────────────────────────────────────
T = ("const", 1)
F = ("const", 0)


def strict_alternation():
    """The `turn` variable: Process 0 and Process 1 take turns strictly."""
    p0 = [("wait", ("eq", ("var", "turn"), T)), ("cs_enter",), ("cs_exit",), ("set", "turn", T), ("rem",), ("loop",)]
    p1 = [("wait", ("eq", ("var", "turn"), F)), ("cs_enter",), ("cs_exit",), ("set", "turn", F), ("rem",), ("loop",)]
    return [p0, p1], {"turn": 0}


def flag_set_then_check():
    """wants[me] = true; while (wants[other]); CS — GATE 2007's construct."""
    p0 = [("set", "w0", T), ("wait", ("eq", ("var", "w1"), T)), ("cs_enter",), ("cs_exit",), ("set", "w0", F), ("rem",), ("loop",)]
    p1 = [("set", "w1", T), ("wait", ("eq", ("var", "w0"), T)), ("cs_enter",), ("cs_exit",), ("set", "w1", F), ("rem",), ("loop",)]
    return [p0, p1], {"w0": 0, "w1": 0}


def flag_check_then_set():
    """while (wants[other]); wants[me] = true; CS — mutual exclusion fails."""
    p0 = [("wait", ("eq", ("var", "w1"), T)), ("set", "w0", T), ("cs_enter",), ("cs_exit",), ("set", "w0", F), ("rem",), ("loop",)]
    p1 = [("wait", ("eq", ("var", "w0"), T)), ("set", "w1", T), ("cs_enter",), ("cs_exit",), ("set", "w1", F), ("rem",), ("loop",)]
    return [p0, p1], {"w0": 0, "w1": 0}


def check_then_set_single_flag():
    """if (flag == FALSE) { flag = TRUE; CS; flag = FALSE; } — IT 2007."""
    p0 = [("wait", ("ne", ("var", "flag"), F)), ("set", "flag", T), ("cs_enter",), ("cs_exit",), ("set", "flag", F), ("rem",), ("loop",)]
    p1 = [("wait", ("ne", ("var", "flag"), F)), ("set", "flag", T), ("cs_enter",), ("cs_exit",), ("set", "flag", F), ("rem",), ("loop",)]
    return [p0, p1], {"flag": 0}


def s1s2_method():
    """GATE 2010: P1 waits while S1==S2 then sets S1=S2; P2 waits while S1!=S2
    then sets S2=not(S1). Initial values are random."""
    p0 = [("wait", ("eq", ("var", "S1"), ("var", "S2"))), ("cs_enter",), ("cs_exit",), ("set", "S1", ("var", "S2")), ("rem",), ("loop",)]
    p1 = [("wait", ("ne", ("var", "S1"), ("var", "S2"))), ("cs_enter",), ("cs_exit",), ("set", "S2", ("not", ("var", "S1"))), ("rem",), ("loop",)]
    return [p0, p1]


# ── Self-test ────────────────────────────────────────────────────────────────
if __name__ == "__main__":
    # Lost update: two processes each run load / add / store as separate
    # statements on counter = 0: the store of one overwrites the other.
    inc = [[("load", "r", "counter")], [("add", "r", "r", 1)], [("store", "counter", "r")]]
    progs = {"P": inc, "Q": inc}
    assert outcomes(progs, {"counter": 0}, "counter") == {1, 2}
    # If the whole load/add/store is one atomic statement, no update is lost.
    atomic = [[("load", "r", "counter"), ("add", "r", "r", 1), ("store", "counter", "r")]]
    assert outcomes({"P": atomic, "Q": atomic}, {"counter": 0}, "counter") == {2}
    # Three increments at instruction level: final values 1, 2, 3 possible.
    progs3 = {p: inc for p in "PQR"}
    assert outcomes(progs3, {"counter": 0}, "counter") == {1, 2, 3}
    # GATE 2015: P1: C=B-1; B=2*C. P2: D=2*B; B=D-1. B starts at 2.
    p2015 = {
        "P1": [[("load", "C", "B"), ("add", "C", "C", -1)], [("mov", "t", "C"), ("mul", "t", "t", 2), ("store", "B", "t")]],
        "P2": [[("load", "D", "B"), ("mul", "D", "D", 2)], [("mov", "t", "D"), ("add", "t", "t", -1), ("store", "B", "t")]],
    }
    assert outcomes(p2015, {"B": 2}, "B") == {2, 3, 4}
    # GATE 2019: D = 100; P1 D=D+20, P2 D=D-50, P3 D=D+10 (load/add/store each).
    def rmw(delta):
        return [[("load", "r", "D")], [("add", "r", "r", delta)], [("store", "D", "r")]]
    p2019 = {"P1": rmw(20), "P2": rmw(-50), "P3": rmw(10)}
    vals = outcomes(p2019, {"D": 100}, "D")
    assert min(vals) == 50 and max(vals) == 130 and max(vals) - min(vals) == 80
    # GATE 2024: a=b=1; T1: a=a+1; b=b+1. T2: b=2*b; a=2*a.
    p2024 = {
        "T1": [[("load", "r", "a"), ("add", "r", "r", 1), ("store", "a", "r")],
               [("load", "r", "b"), ("add", "r", "r", 1), ("store", "b", "r")]],
        "T2": [[("load", "r", "b"), ("mul", "r", "r", 2), ("store", "b", "r")],
               [("load", "r", "a"), ("mul", "r", "r", 2), ("store", "a", "r")]],
    }
    combos = {(dict(c)["a"], dict(c)["b"]) for c in outcomes(p2024, {"a": 1, "b": 1})}
    assert combos == {(4, 4), (4, 3), (3, 3)}, combos
    # Strict alternation: ME holds, progress fails (P0 alone at entry, turn=1).
    progs, init = strict_alternation()
    assert me_holds(progs, init)
    assert progress_witness(progs, {"turn": 0}) is not None
    assert progress_witness(progs, {"turn": 1}) is not None
    # Set-then-check flags (GATE 2007): ME holds, progress fails (both set, both wait).
    progs, init = flag_set_then_check()
    assert me_holds(progs, init)
    assert progress_witness(progs, init) is not None
    # Check-then-set flags: ME fails.
    progs, init = flag_check_then_set()
    assert not me_holds(progs, init)
    # Single flag check-then-set (IT 2007): ME fails.
    progs, init = check_then_set_single_flag()
    assert not me_holds(progs, init)
    # S1/S2 method (GATE 2010): for every initial assignment ME holds; progress fails for S1==S2.
    for s1 in (0, 1):
        for s2 in (0, 1):
            progs = s1s2_method()
            assert me_holds(progs, {"S1": s1, "S2": s2}), (s1, s2)
    assert progress_witness(s1s2_method(), {"S1": 0, "S2": 0}) is not None
    assert progress_witness(s1s2_method(), {"S1": 1, "S2": 1}) is not None
    print("oslib_c3_01: ok")
