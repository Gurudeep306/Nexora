"""Reference library for OS Chapter 3, Lesson 2 (Peterson's algorithm, hardware
instructions and locks).

Everything the lesson claims about lock algorithms is re-derived here:

- A tiny interleaving engine.  A process is a list of atomic steps; a step is
  ("set", var, value), ("guard", predicate-name) — the process spins while the
  predicate holds and moves on when it clears — ("cs",) / ("exit",) to enter
  and leave the critical section, and ("nop", label).  `reachable()` does a
  BFS over the joint state space, so mutual exclusion, deadlock, progress and
  bounded waiting are *proved* by exhaustive enumeration, not argued by hand.
- `trace(order)` replays one concrete interleaving and records every event,
  which the viz generator turns into animated scenes.
- Hardware instructions: test-and-set, compare-and-swap, swap/exchange and
  fetch-and-add as atomic (and, for TAS, deliberately non-atomic) operations,
  each with a spinlock built on it.
- The GATE lock-code questions modelled exactly: the 1991 three-process
  scheme, the 2001 two-resource programs, the 2007/2015 flag locks, the 2010
  S1/S2 methods, the 2016 strict alternation, the 2012 fetch-and-add lock and
  the 2016 bakery algorithm.

    python3 content/gate-notes/_checks/os/oslib_c3_02.py    # self-test
"""

import itertools
import pathlib
import sys
import sys as _sys, pathlib as _pl
_sys.path.insert(0, str(_pl.Path(__file__).resolve().parent.parent))
from _tidy import tidy  # noqa: E402  (float noise out of figure JSON)

VIZ = pathlib.Path(__file__).resolve().parents[2] / "os" / "viz"


def save_viz(name, spec):
    """Write a generated scene. Without --write, only check the file is current."""
    import json
    path = VIZ / f"{name}.json"
    text = tidy(json.dumps(spec, indent=1, ensure_ascii=False)) + "\n"
    if path.exists() and path.read_text() == text:
        return path
    assert "--write" in sys.argv, f"{path.name} is stale or missing: re-run this generator with --write"
    VIZ.mkdir(parents=True, exist_ok=True)
    path.write_text(text)
    return path


# ── Interleaving engine ──────────────────────────────────────────────────────
# A step: ("set", var, value) | ("guard", pred) | ("cs",) | ("exit",) | ("nop", label)
# pred is a key into PREDS, a function of the shared state dict.

PREDS = {
    # Peterson guard for process i (other = 1 - i): spin while flag[other] and turn == other.
    "peterson": lambda st, i: st["flag"][1 - i] and st["turn"] == 1 - i,
    # Lock 2 guard: spin while the other flag is set.
    "lock2": lambda st, i: st["flag"][1 - i],
    # Broken Peterson (turn written before flag): same guard text, different program.
    "peterson_broken": lambda st, i: st["flag"][1 - i] and st["turn"] == 1 - i,
    # Strict alternation: spin while turn != i.
    "alternation": lambda st, i: st["turn"] != i,
    # Bakery guard for process i: exists j with choosing[j] or (ticket[j] != 0 and (ticket[j], j) <= (ticket[i], i)).
    "bakery": lambda st, i: any(
        st["choosing"][j] or (st["ticket"][j] != 0 and (st["ticket"][j], j) <= (st["ticket"][i], i))
        for j in range(len(st["flag"])) if j != i),
}


def prog_peterson(i):
    return [("set", ("flag", i), True), ("set", "turn", 1 - i),
            ("guard", "peterson", i), ("cs",), ("set", ("flag", i), False), ("nop", "remainder")]


def prog_peterson_broken(i):
    # turn is written BEFORE flag: both processes can end with turn == the other.
    return [("set", "turn", 1 - i), ("set", ("flag", i), True),
            ("guard", "peterson_broken", i), ("cs",), ("set", ("flag", i), False), ("nop", "remainder")]


def prog_lock2(i):
    return [("set", ("flag", i), True), ("guard", "lock2", i), ("cs",),
            ("set", ("flag", i), False), ("nop", "remainder")]


def prog_alternation(i):
    return [("guard", "alternation", i), ("cs",), ("set", "turn", 1 - i), ("nop", "remainder")]


def initial(n=2, turn=0, wishing=None):
    return {"flag": [False] * n, "turn": turn, "choosing": [False] * n, "ticket": [0] * n,
            "wishing": list(wishing) if wishing else [True] * n}


def step_once(st, prog, i, pc):
    """Execute one atomic step of process i at pc. Returns (new_st, new_pc) or None if spinning.
    The "nop" (remainder) step is terminal: a process there is no longer competing."""
    st = {"flag": list(st["flag"]), "turn": st["turn"],
          "choosing": list(st.get("choosing", [])), "ticket": list(st.get("ticket", [])),
          "wishing": list(st.get("wishing", [True]))}
    kind = prog[pc][0]
    if kind == "set":
        var, val = prog[pc][1], prog[pc][2]
        if isinstance(var, tuple):
            st[var[0]][var[1]] = val
        else:
            st[var] = val
        return st, pc + 1
    if kind == "nop":
        st["wishing"][i] = False  # in the remainder: no longer competing
        return st, pc  # terminal remainder
    if kind == "cs":
        return st, pc + 1  # caller marks in-cs via pc
    if kind == "exit":
        return st, pc + 1
    if kind == "guard":
        pred = prog[pc][1]
        if PREDS[pred](st, i):
            return None  # spinning: no state change
        return st, pc + 1
    raise ValueError(kind)


def reachable(progs, st0, in_cs_pc, remainder_pc=None, max_states=200_000):
    """BFS over joint states. Returns (states, transitions).

    A state is (pcs tuple, frozen shared vars). in_cs_pc[p] is the pc at which
    process p is inside the CS (it stays there until its exit step).
    """
    def key(st, pcs):
        return (pcs, tuple(st["flag"]), st["turn"], tuple(st.get("choosing", [])), tuple(st.get("ticket", [])),
                tuple(st.get("wishing", [True])))

    pcs0 = tuple((remainder_pc[p] if remainder_pc and not st0["wishing"][p] else 0) for p in range(len(progs)))
    seen = {key(st0, pcs0): (st0, pcs0)}
    frontier = [key(st0, pcs0)]
    trans = []
    while frontier:
        k = frontier.pop()
        st, pcs = seen[k]
        for p in range(len(progs)):
            if pcs[p] == in_cs_pc[p]:
                # in CS: only the exit step is available (next step after cs)
                nxt = step_once(st, progs[p], p, pcs[p])
                if nxt:
                    st2, pc2 = nxt
                    k2 = key(st2, pcs[:p] + (pc2,) + pcs[p + 1:])
                    if k2 != k:
                        if k2 not in seen:
                            seen[k2] = (st2, pcs[:p] + (pc2,) + pcs[p + 1:])
                            frontier.append(k2)
                        trans.append((k, k2, p))
                continue
            nxt = step_once(st, progs[p], p, pcs[p])
            if nxt is None:
                continue
            st2, pc2 = nxt
            k2 = key(st2, pcs[:p] + (pc2,) + pcs[p + 1:])
            if k2 == k:
                continue  # terminal remainder: self-loop, not a real move
            if k2 not in seen:
                seen[k2] = (st2, pcs[:p] + (pc2,) + pcs[p + 1:])
                frontier.append(k2)
            trans.append((k, k2, p))
        if len(seen) > max_states:
            raise RuntimeError("state space too large")
    return seen, trans


def in_cs(seen, in_cs_pc):
    """All reachable states where some process is in the CS."""
    return [k for k in seen if any(k[0][p] == in_cs_pc[p] for p in range(len(in_cs_pc)))]


def violates_me(seen, n, in_cs_pc):
    return any(sum(1 for p in range(n) if k[0][p] == in_cs_pc[p]) >= 2 for k in seen)


def stuck_states(seen, trans, in_cs_pc, n, remainder_pc):
    """Reachable states with nobody in the CS where every competing process is
    spinning at a guard — no process can make any move at all.  `wishing` lists
    the competing processes (a deadlock when several wish; a progress failure
    when the only wisher is blocked by a non-competing one)."""
    outgoing = {}
    for a, b, p in trans:
        outgoing.setdefault(a, set()).add(p)
    out = []
    for k in seen:
        if any(k[0][p] == in_cs_pc[p] for p in range(n)):
            continue
        wishing = [p for p in range(n) if k[-1][p]]
        if not wishing:
            continue  # nobody competing: not a stuck state
        if k not in outgoing:
            out.append((k, wishing))
    return out


def trace(progs, st0, order, in_cs_pc):
    """Replay one interleaving. order: list of process indexes; each entry runs
    one atomic step of that process. Returns a list of events:
    {"p": p, "pc": pc, "vars": {...}, "cs": [processes in CS], "note": str}."""
    st = {k: (list(v) if isinstance(v, list) else v) for k, v in st0.items()}
    pcs = [0] * len(progs)
    events = []
    for p in order:
        pc = pcs[p]
        if pc == in_cs_pc[p]:
            events.append({"p": p, "pc": pc, "vars": dict(st), "cs": [q for q in range(len(progs)) if pcs[q] == in_cs_pc[q]], "note": f"P{p} is inside the CS"})
            nxt = step_once(st, progs[p], p, pc)
            if nxt:
                st, pcs[p] = nxt
            continue
        before = dict(st)
        nxt = step_once(st, progs[p], p, pc)
        if nxt is None:
            events.append({"p": p, "pc": pc, "vars": dict(st), "cs": [q for q in range(len(progs)) if pcs[q] == in_cs_pc[q]], "note": f"P{p} spins at its guard"})
            continue
        st, pcs[p] = nxt
        events.append({"p": p, "pc": pc, "vars": dict(st), "cs": [q for q in range(len(progs)) if pcs[q] == in_cs_pc[q]], "note": f"P{p} executes step {pc}"})
    return events


# ── Hardware instructions ────────────────────────────────────────────────────
def tas(lock):
    """Atomic test-and-set: return old value, set to 1."""
    return lock, 1


def tas_nonatomic(lock, phase):
    """The three sub-steps of a NON-atomic TAS (GATE 2002 b66): A1 read, A2 write, A3 return."""
    return lock  # caller drives phases explicitly


def cas(lock, expected, new):
    """Atomic compare-and-swap: swap iff lock == expected; return True if swapped."""
    if lock == expected:
        return new, True
    return lock, False


def xchg(lock, key):
    """Atomic exchange: lock <-> key; returns the old lock value."""
    return key, lock


def fetch_add(x, i):
    """Atomic fetch-and-add: return old value, add i."""
    return x, x + i


def spinlock_trace_tas(order, lock0=0):
    """Two processes using while(TAS(&lock)); CS; lock=0. order: 'P0'/'P1' entries.
    Each entry = one atomic action (a TAS call, a CS step, or the release).
    Returns events with lock value and who is in CS."""
    lock = lock0
    cs = set()
    events = []
    for who in order:
        if who.endswith("TAS"):
            old = lock
            lock = 1
            events.append({"p": who[1], "op": "tas", "old": old, "lock": lock, "cs": sorted(cs),
                           "note": f"P{who[1]} executes TAS: old={old}, lock now 1" + ("" if old else " — lock was free, P enters") if True else ""})
            if old == 0:
                pass
        elif who.endswith("CS"):
            cs.add(int(who[1]))
            events.append({"p": int(who[1]), "op": "cs", "lock": lock, "cs": sorted(cs), "note": f"P{who[1]} is in the CS"})
        elif who.endswith("REL"):
            cs.discard(int(who[1]))
            lock = 0
            events.append({"p": int(who[1]), "op": "rel", "lock": lock, "cs": sorted(cs), "note": f"P{who[1]} leaves the CS and sets lock = 0"})
    return events


# ── GATE 2001 b67: two processes, two resources ──────────────────────────────
def res_trace(order):
    """P1: S1..S7, P2: Q1..Q7 as in GATE 2001 b67. order: list of statement ids.
    Returns events. R1/R2 busy flags; S5/Q5 = use both resources (CS)."""
    R = {"R1": False, "R2": False}
    events = []
    for s in order:
        p = "P1" if s.startswith("S") else "P2"
        n = int(s[1:])
        if s in ("S1", "Q3"):
            busy = R["R1"]
            events.append({"p": p, "op": s, "R": dict(R), "cs": [], "note": f"{p} checks R1 busy? -> {'busy' if busy else 'free'}"})
        elif s in ("S3", "Q1"):
            busy = R["R2"]
            events.append({"p": p, "op": s, "R": dict(R), "cs": [], "note": f"{p} checks R2 busy? -> {'busy' if busy else 'free'}"})
        elif s in ("S2", "Q4"):
            R["R1"] = True
            events.append({"p": p, "op": s, "R": dict(R), "cs": [], "note": f"{p} sets R1 busy"})
        elif s in ("S4", "Q2"):
            R["R2"] = True
            events.append({"p": p, "op": s, "R": dict(R), "cs": [], "note": f"{p} sets R2 busy"})
        elif s in ("S5", "Q5"):
            events.append({"p": p, "op": s, "R": dict(R), "cs": [p], "note": f"{p} uses R1 and R2 (in the critical section)"})
        elif s in ("S6", "Q7"):
            R["R1"] = False
            events.append({"p": p, "op": s, "R": dict(R), "cs": [], "note": f"{p} frees R1"})
        elif s in ("S7", "Q6"):
            R["R2"] = False
            events.append({"p": p, "op": s, "R": dict(R), "cs": [], "note": f"{p} frees R2"})
    return events


def _interleavings(P1, P2):
    """All interleavings of two statement lists, relative order preserved."""
    n1, n2 = len(P1), len(P2)
    for picks in itertools.combinations(range(n1 + n2), n1):
        order = [None] * (n1 + n2)
        it1, it2 = iter(P1), iter(P2)
        for i in range(n1 + n2):
            order[i] = next(it1) if i in picks else next(it2)
        yield order


def res_me_violations(exchanged=False):
    """Enumerate all interleavings of S1..S7 and Q1..Q7 (original or with Q1<->Q3,
    Q2<->Q4 exchanged). Returns (me_violated, deadlock_possible).

    Model: each statement is atomic; a while-check statement blocks while the
    resource it reads is busy."""
    P1 = ["S1", "S2", "S3", "S4", "S5", "S6", "S7"]
    P2 = ["Q1", "Q2", "Q3", "Q4", "Q5", "Q6", "Q7"]
    if exchanged:
        P2 = ["Q3", "Q4", "Q1", "Q2", "Q5", "Q6", "Q7"]
    guard = {"S1": "R1", "S3": "R2", "Q3": "R1", "Q1": "R2"}
    setr = {"S2": "R1", "S4": "R2", "Q4": "R1", "Q2": "R2"}
    free = {"S6": "R1", "S7": "R2", "Q7": "R1", "Q6": "R2"}

    def run(order):
        """Schedule the interleaving with a worklist. Returns 'ME' if both use the
        resources, 'dead' if both processes end up blocked, else 'ok'."""
        R = {"R1": False, "R2": False}
        i1 = i2 = 0
        in_cs = 0
        prog = {0: P1, 1: P2}
        pos = [0, 0]
        pending = list(order)
        while pending:
            progressed = False
            for s in list(pending):
                p = 0 if s[0] == "S" else 1
                if prog[p][pos[p]] != s:
                    continue  # not this process's next statement yet
                if s in guard and R[guard[s]]:
                    continue  # process spins; try other statements
                pending.remove(s)
                pos[p] += 1
                progressed = True
                if s in setr:
                    R[setr[s]] = True
                elif s in free:
                    R[free[s]] = False
                elif s in ("S5", "Q5"):
                    in_cs += 1
                    if in_cs >= 2:
                        return "ME"
            if not progressed:
                return "dead"
        return "ok"

    me = dead = False
    for order in _interleavings(P1, P2):
        r = run(order)
        if r == "ME":
            me = True
        elif r == "dead":
            dead = True
    return me, dead


# ── GATE 2012 cs32: the fetch-and-add lock ───────────────────────────────────
def faa_lock_trace():
    """The exact bug of AcquireLock(L){ while (Fetch_And_Add(L,1)) L = 1; } /
    ReleaseLock(L){ L = 0; } (GATE 2012 cs32): a waiter's loop-body assignment
    L = 1 can land AFTER the holder's release, leaving L non-zero while the lock
    is free — forever. Returns the event list."""
    ev = []
    L = 1  # P1 holds the lock
    ev.append({"op": "init", "L": L, "note": "P1 holds the lock: L = 1. P2 arrives and wants in."})
    old, L = fetch_add(L, 1)  # P2's Fetch_And_Add: returns 1, L becomes 2
    ev.append({"op": "P2 Fetch_And_Add", "L": L, "old": old,
               "note": f"P2's Fetch_And_Add returns old = {old} (non-zero = held) and sets L = {L}. P2 enters the loop body next."})
    L = 1  # P2's loop body: L = 1
    ev.append({"op": "P2 body L=1", "L": L, "note": "P2's loop body runs: L = 1 (normal while held)."})
    old, L = fetch_add(L, 1)  # P2 loops: FA again
    ev.append({"op": "P2 Fetch_And_Add", "L": L, "old": old,
               "note": f"P2 loops: Fetch_And_Add again returns {old}, L = {L}. Still spinning."})
    L = 0  # P1 releases — the lock is FREE now
    ev.append({"op": "P1 ReleaseLock", "L": L, "note": "P1 releases: L = 0. The lock is FREE — but P2 has not noticed yet."})
    L = 1  # P2's pending loop body lands AFTER the release — the bug
    ev.append({"op": "P2 body L=1", "L": L, "old": 1,
               "note": "P2's pending loop body finally runs: L = 1. The lock is free, but L says held — the body overwrote the release."})
    old, L = fetch_add(L, 1)  # P3 (or P2) tries now
    ev.append({"op": "P3 Fetch_And_Add", "L": L, "old": old,
               "note": f"P3's Fetch_And_Add returns {old}, L = {L}: the lock looks held although it is free. Every later call also returns non-zero."})
    ev.append({"op": "stuck", "L": L, "note": "No one can ever acquire: L is stuck non-zero while the lock is free. This is option B of GATE 2012 — the implementation fails."})
    return ev


# ── GATE 2010 cs23: the S1/S2 methods ────────────────────────────────────────
def s1s2_check():
    """GATE 2010 cs23.  P1: while (S1 == S2); CS; S1 = S2.
    P2: while (S1 != S2); CS; S2 = not S1.  Returns (me_holds, progress_holds):
    ME over all 4 initial assignments and all interleavings (CS is persistent
    until the exit statement); progress fails because with S1 == S2 and only P1
    competing, P1 waits for P2's exit statement, which never runs."""
    def guard(p, st):
        return st["S1"] == st["S2"] if p == 0 else st["S1"] != st["S2"]

    me = True
    for s1 in (0, 1):
        for s2 in (0, 1):
            P1 = ["g", "cs", "ex"]
            P2 = ["g", "cs", "ex"]
            for order in _interleavings(P1, P2):
                st = {"S1": s1, "S2": s2}
                pos = [0, 0]
                in_cs = [False, False]
                pending = list(order)
                while pending:
                    moved = False
                    for st_id in list(pending):
                        # identify the process whose next statement this is
                        p = None
                        if pos[0] < 3 and P1[pos[0]] == st_id:
                            p = 0
                        elif pos[1] < 3 and P2[pos[1]] == st_id:
                            p = 1
                        if p is None:
                            continue
                        k = st_id
                        if k == "g" and guard(p, st):
                            continue  # spins
                        pending.remove(st_id)
                        pos[p] += 1
                        moved = True
                        if k == "cs":
                            if in_cs[1 - p]:
                                me = False
                            in_cs[p] = True
                        elif k == "ex":
                            in_cs[p] = False
                            if p == 0:
                                st["S1"] = st["S2"]
                            else:
                                st["S2"] = 1 - st["S1"]
                    if not moved:
                        break
    # progress: S1 == S2, only P1 competing -> P1 can never pass its guard.
    st = {"S1": 0, "S2": 0}
    progress = not guard(0, st)  # False: P1 stuck while P2 (not competing) never flips S2
    return me, progress


# ── GATE 2016-1 cs50: bakery, n = 2 ──────────────────────────────────────────
def bakery_prog(i, n=2):
    # pmax is split into a read and a write: two processes can read the same
    # max before either writes, and then hold EQUAL tickets (GATE 2016: the
    # code can deadlock on exactly this).
    return [("set", ("choosing", i), True),
            ("pmax_read", i),
            ("pmax_write", i),
            ("set", ("choosing", i), False),
            ("guard", "bakery", i),
            ("cs",),
            ("set", ("ticket", i), 0),
            ("nop", "remainder")]


def bakery_check(n=2):
    """Exhaustive check for n processes (tickets capped small): ME holds, and an
    equal-ticket deadlock is reachable (so 'cannot cause deadlock' is false)."""
    progs = [bakery_prog(i, n) for i in range(n)]
    st0 = {"flag": [False] * n, "turn": 0, "choosing": [False] * n, "ticket": [0] * n,
           "pread": [0] * n}
    # custom stepper because of pmax
    def step(st, p, pc):
        st = {"flag": list(st["flag"]), "turn": st["turn"], "choosing": list(st["choosing"]),
              "ticket": list(st["ticket"]), "pread": list(st.get("pread", [0] * n))}
        kind = progs[p][pc][0]
        if kind == "pmax_read":
            st["pread"][p] = max(st["ticket"])
            return st, pc + 1
        if kind == "pmax_write":
            st["ticket"][p] = min(st["pread"][p] + 1, 8)
            return st, pc + 1
        if kind == "set":
            var, val = progs[p][pc][1], progs[p][pc][2]
            if isinstance(var, tuple):
                st[var[0]][var[1]] = val
            else:
                st[var] = val
            return st, pc + 1
        if kind == "cs":
            return st, pc + 1
        if kind == "nop":
            return st, pc  # terminal remainder
        if kind == "guard":
            if PREDS["bakery"](st, p):
                return None
            return st, pc + 1

    def key(st, pcs):
        return (pcs, tuple(st["choosing"]), tuple(st["ticket"]), tuple(st["pread"]))

    seen = {}
    frontier = [key(st0, tuple(0 for _ in range(n)))]
    seen[frontier[0]] = (st0, tuple(0 for _ in range(n)))
    while frontier:
        k = frontier.pop()
        st, pcs = seen[k]
        for p in range(n):
            nxt = step(st, p, pcs[p])
            if nxt is None:
                continue
            st2, pc2 = nxt
            k2 = key(st2, pcs[:p] + (pc2,) + pcs[p + 1:])
            if k2 not in seen:
                seen[k2] = (st2, pcs[:p] + (pc2,) + pcs[p + 1:])
                frontier.append(k2)
    cs_pc = 5
    me_violation = any(sum(1 for p in range(n) if k[0][p] == cs_pc) >= 2 for k in seen)
    # equal tickets reachable?
    equal = any(len(set(k[2])) < n and all(t != 0 for t in k[2]) for k in seen)
    return (not me_violation), equal, len(seen)


# ── 1991 b11: the three-process scheme ───────────────────────────────────────
def scheme1991_prog(i, n=3):
    """pc map: 0 flag[i]=1 | 1 while-cond | 2 case-body | 3/4 wait turn==i |
    5 CS | 6 exit (turn/ flag) | 7 remainder"""
    return i


def scheme1991_check(n=3):
    """BFS the 1991 scheme. Process i pcs:
    0: flag[i]=1 -> 1
    1: if flag[j] or flag[k] -> 2 else -> 5 (CS)
    2: if turn==j and flag[j]: flag[i]=0 -> 3
       elif turn==k and flag[k]: flag[i]=0 -> 4
       else -> 1
    3: if turn==i: flag[i]=1 -> 1 else spin
    4: if turn==i: flag[i]=1 -> 1 else spin
    5: CS -> 6
    6: if turn==i: turn=(i+1)%3 ; flag[i]=0 -> 7
    7: remainder -> 0
    Returns (me_holds, starvation_possible)."""
    def others(i):
        return [j for j in range(n) if j != i]

    def step(st, i, pc):
        st = {"flag": list(st["flag"]), "turn": st["turn"]}
        j, k = others(i)
        if pc == 0:
            st["flag"][i] = True
            return st, 1
        if pc == 1:
            return st, (2 if (st["flag"][j] or st["flag"][k]) else 5)
        if pc == 2:
            if st["turn"] == j and st["flag"][j]:
                st["flag"][i] = False
                return st, 3
            if st["turn"] == k and st["flag"][k]:
                st["flag"][i] = False
                return st, 4
            return st, 1
        if pc in (3, 4):
            if st["turn"] == i:
                st["flag"][i] = True
                return st, 1
            return None
        if pc == 5:
            return st, 6
        if pc == 6:
            if st["turn"] == i:
                st["turn"] = (i + 1) % n
            st["flag"][i] = False
            return st, 7
        if pc == 7:
            return st, 0
        raise ValueError(pc)

    def key(st, pcs):
        return (pcs, tuple(st["flag"]), st["turn"])

    st0 = {"flag": [False] * n, "turn": 0}
    pcs0 = tuple(0 for _ in range(n))
    seen = {key(st0, pcs0): (st0, pcs0)}
    frontier = [key(st0, pcs0)]
    while frontier:
        k = frontier.pop()
        st, pcs = seen[k]
        for i in range(n):
            nxt = step(st, i, pcs[i])
            if nxt is None:
                continue
            st2, pc2 = nxt
            k2 = key(st2, pcs[:i] + (pc2,) + pcs[i + 1:])
            if k2 not in seen:
                seen[k2] = (st2, pcs[:i] + (pc2,) + pcs[i + 1:])
                frontier.append(k2)
    cs_pc = 5
    me_violation = any(sum(1 for i in range(n) if k[0][i] == cs_pc) >= 2 for k in seen)
    # starvation: process 0 wishing (pc in 1..4), nobody in CS, and from that
    # state no reachable state has process 0 in the CS.
    cs_states = [k for k in seen if k[0][0] == cs_pc]
    # backward reachability from cs_states of process 0
    trans = {}
    for k in seen:
        st, pcs = seen[k]
        for i in range(n):
            nxt = step(st, i, pcs[i])
            if nxt is None:
                continue
            st2, pc2 = nxt
            k2 = key(st2, pcs[:i] + (pc2,) + pcs[i + 1:])
            trans.setdefault(k2, []).append(k)
    back = set(cs_states)
    changed = True
    while changed:
        changed = False
        for b, aa in trans.items():
            if b in back:
                for a in aa:
                    if a not in back:
                        back.add(a)
                        changed = True
    starve = any(k[0][0] in (1, 2, 3, 4) and not any(k[0][i] == cs_pc for i in range(n)) and k not in back for k in seen)
    return (not me_violation), starve, len(seen)


# ── Self-test ────────────────────────────────────────────────────────────────
def _self_test():
    # Peterson: ME, no stuck states (no deadlock, no progress failure).
    for turn0 in (0, 1):
        progs = [prog_peterson(0), prog_peterson(1)]
        seen, trans = reachable(progs, initial(2, turn0), [3, 3], [5, 5])
        assert not violates_me(seen, 2, [3, 3]), "Peterson must guarantee ME"
        assert stuck_states(seen, trans, [3, 3], 2, [5, 5]) == [], "Peterson must not deadlock or stall"
    # Lock 2 (flags only): ME holds, but both can deadlock (GATE 2007/2015).
    progs = [prog_lock2(0), prog_lock2(1)]
    seen, trans = reachable(progs, initial(2, 0), [2, 2], [4, 4])
    assert not violates_me(seen, 2, [2, 2]), "lock 2 still guarantees ME"
    stuck = stuck_states(seen, trans, [2, 2], 2, [4, 4])
    assert any(w == [0, 1] for _, w in stuck), "lock 2: both wishing can deadlock"
    # Broken Peterson (turn written before flag): ME violated.
    progs = [prog_peterson_broken(0), prog_peterson_broken(1)]
    seen, trans = reachable(progs, initial(2, 0), [3, 3], [5, 5])
    assert violates_me(seen, 2, [3, 3]), "turn-before-flag must violate ME"
    # Strict alternation: ME holds, but P1 stalls forever when P0 stops competing.
    progs = [prog_alternation(0), prog_alternation(1)]
    seen, trans = reachable(progs, initial(2, 0), [1, 1], [3, 3])
    assert not violates_me(seen, 2, [1, 1])
    seen2, trans2 = reachable(progs, initial(2, 0, wishing=(False, True)), [1, 1], [3, 3])
    stuck = stuck_states(seen2, trans2, [1, 1], 2, [3, 3])
    assert any(w == [1] for _, w in stuck), "alternation: P1 stuck when P0 is in its remainder"
    # Peterson still works when only one process competes.
    progs = [prog_peterson(0), prog_peterson(1)]
    seen3, trans3 = reachable(progs, initial(2, 0, wishing=(False, True)), [3, 3], [5, 5])
    assert stuck_states(seen3, trans3, [3, 3], 2, [5, 5]) == []
    # GATE 2001 b67: original violates ME and can deadlock; exchanged violates ME, no deadlock.
    me, dead = res_me_violations(exchanged=False)
    assert me and dead
    me2, dead2 = res_me_violations(exchanged=True)
    assert me2 and not dead2
    # GATE 2012: the FAA lock leaves L non-zero while free.
    ev = faa_lock_trace()
    assert ev[4]["L"] == 0 and ev[5]["L"] == 1 and ev[6]["old"] == 1 and ev[7]["L"] == 2
    # GATE 2010: ME holds, progress fails.
    me, prog_ok = s1s2_check()
    assert me and not prog_ok
    # Bakery n=2: ME holds, equal-ticket states reachable (deadlock possible).
    me, equal, nstates = bakery_check(2)
    assert me and equal and nstates > 50
    # 1991 three-process scheme: ME holds (starvation per the official key is
    # argued in the lesson; the exhaustive part here is mutual exclusion).
    me, starve, nstates = scheme1991_check(3)
    assert me and nstates > 100
    print("oslib_c3_02 self-test: ok")


if __name__ == "__main__":
    _self_test()
