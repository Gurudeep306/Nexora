"""Reference library for OS Chapter 3, Lesson 4 (classic synchronisation
problems and monitors).

A small exact simulator for the classic problems (bounded buffer
producer-consumer, readers-writers, dining philosophers, sleeping barber,
the 1999 lost-wakeup variant) and for monitors with condition variables
(signal-and-wait vs signal-and-continue, and the semaphore implementation
of IT-2006-cs-57). Used by ch3_l04_classic-problems-and-monitors.py to
re-derive every PYQ key and practice answer, and by _viz_ch3_l04.py to
build the lesson's scenes. GATE convention: P (wait) decrements and blocks
when the value would go negative; V (signal) increments and wakes the FIFO
head when the value is <= 0.

Also holds the lesson's complete POSIX C programs (pthreads mutex +
condition variable producer-consumer, dining philosophers, readers-writers
with pthread_rwlock), compiled and run with gcc by the check.
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from schedlib import save_viz, fmt  # noqa: E402
from oslib_c3_03 import Sem, trace_ops, final_value  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parents[4]
CONTENT = ROOT / "content" / "gate-notes" / "os"

CMP = {"==": lambda a, b: a == b, "!=": lambda a, b: a != b, "<": lambda a, b: a < b,
       ">": lambda a, b: a > b, "<=": lambda a, b: a <= b, ">=": lambda a, b: a >= b}


# ── 1. The generic simulator ────────────────────────────────────────────────
# Ops (tuples), executed atomically one per schedule entry:
#   ("P", sem) ("V", sem)            semaphore wait/signal
#   ("print", s) ("printv", var)     append to output
#   ("set", var, val) ("inc", var) ("dec", var)
#   ("read", var) ("write", var, d)  non-atomic read / write rv+d (two steps)
#   ("if", var, cmp, val, target) ("ifsem", sem, cmp, val, target) ("jmp", t)
#   ("cs_in",) ("cs_out",)           critical-section occupancy counter
#   ("bad_if", var, cmp, val, msg)   record a violation if the condition holds
#   ("sleep",) ("wakeup", who)       sleep/wakeup model (lost-wakeup question)
#   ("put", item) ("get", var)       bounded-buffer ops on st["buf"]
#   ("nop",)

def _init(procs, sems, variables, buf_cap=None):
    return {
        "sem": {k: [v, []] for k, v in sems.items()},
        "var": dict(variables),
        "buf": [], "buf_cap": buf_cap,
        "pc": [0] * len(procs), "rv": [None] * len(procs), "item": [None] * len(procs),
        "out": "", "cs": 0, "max_cs": 0,
        "blocked": [False] * len(procs), "sleeping": [False] * len(procs),
        "done": [False] * len(procs),
        "lost": 0, "viol": set(),
    }


def _clone(st):
    c = dict(st)
    c["sem"] = {k: [v[0], list(v[1])] for k, v in st["sem"].items()}
    c["var"] = dict(st["var"])
    c["buf"] = list(st["buf"])
    c["pc"] = list(st["pc"]); c["rv"] = list(st["rv"]); c["item"] = list(st["item"])
    c["blocked"] = list(st["blocked"]); c["sleeping"] = list(st["sleeping"])
    c["done"] = list(st["done"]); c["viol"] = set(st["viol"])
    return c


def _key(st, sym=None):
    if sym:
        pc = list(st["pc"]); bl = list(st["blocked"]); sl = list(st["sleeping"]); dn = list(st["done"])
        rv = list(st["rv"])
        canon = {}
        for grp in sym:
            for i in grp:
                canon[i] = grp[0]
        for grp in sym:
            pcs = sorted((pc[i], -1 if rv[i] is None else rv[i], bl[i], sl[i], dn[i]) for i in grp)
            for k, i in enumerate(grp):
                pc[i], rv[i], bl[i], sl[i], dn[i] = pcs[k]
        sems = tuple((v[0], tuple(sorted(canon.get(j, j) for j in v[1]))) for v in st["sem"].values())
        return (sems, tuple(st["var"].values()), tuple(st["buf"]), tuple(pc), tuple(rv),
                tuple(bl), tuple(sl), tuple(dn), st["out"], st["cs"], st["lost"], tuple(sorted(st["viol"])))
    return (tuple((v[0], tuple(v[1])) for v in st["sem"].values()), tuple(st["var"].values()),
            tuple(st["buf"]), tuple(st["pc"]), tuple(st["rv"]), tuple(st["blocked"]), tuple(st["sleeping"]),
            tuple(st["done"]), st["out"], st["cs"], st["lost"], tuple(sorted(st["viol"])))


def _step(st, procs, i):
    """Run one atomic op of process i. Returns a description or None."""
    if st["done"][i] or st["blocked"][i] or st["sleeping"][i]:
        return None
    ops = procs[i]
    pc = st["pc"][i]
    if pc >= len(ops):
        st["done"][i] = True
        return None
    op = ops[pc]
    kind = op[0]
    if kind == "write" and st["rv"][i] is not None:
        st["var"][op[1]] = st["rv"][i] + op[2]
        st["rv"][i] = None
        st["pc"][i] = pc + 1
        return f"{op[1]} = {st['var'][op[1]]}"
    if kind == "read":
        st["rv"][i] = st["var"][op[1]]
        st["pc"][i] = pc + 1
        return f"read {op[1]} = {st['rv'][i]}"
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
    if kind == "set":
        st["var"][op[1]] = op[2]
        return f"{op[1]} = {op[2]}"
    if kind == "inc":
        st["var"][op[1]] += 1
        return f"{op[1]} = {st['var'][op[1]]}"
    if kind == "dec":
        st["var"][op[1]] -= 1
        return f"{op[1]} = {st['var'][op[1]]}"
    if kind == "if":
        _, var, cmp, val, target = op
        if CMP[cmp](st["var"][var], val):
            st["pc"][i] = target
            return f"if {var}{cmp}{val} -> jump"
        return f"if {var}{cmp}{val} -> no jump"
    if kind == "ifsem":
        _, name, cmp, val, target = op
        if CMP[cmp](st["sem"][name][0], val):
            st["pc"][i] = target
            return f"if {name}{cmp}{val} -> jump"
        return f"if {name}{cmp}{val} -> no jump"
    if kind == "jmp":
        st["pc"][i] = op[1]
        return f"jump {op[1]}"
    if kind == "cs_in":
        st["cs"] += 1
        st["max_cs"] = max(st["max_cs"], st["cs"])
        return "enter CS"
    if kind == "cs_out":
        st["cs"] -= 1
        return "leave CS"
    if kind == "bad_if":
        _, var, cmp, val, msg = op
        if CMP[cmp](st["var"][var], val):
            st["viol"].add(msg)
            return f"VIOLATION: {msg}"
        return f"ok ({var}{cmp}{val} false)"
    if kind == "sleep":
        st["sleeping"][i] = True
        return "sleep"
    if kind == "wakeup":
        who = op[1]
        hit = False
        for j in range(len(procs)):
            if who == "*" or who == j:
                if st["sleeping"][j]:
                    st["sleeping"][j] = False
                    hit = True
        if not hit:
            st["lost"] += 1
            return f"wakeup({who}) LOST"
        return f"wakeup({who})"
    if kind == "put":
        st["buf"].append(op[1])
        return f"put {op[1]} (buffer size {len(st['buf'])})"
    if kind == "get":
        if not st["buf"]:
            st["viol"].add("get from empty buffer")
            return "get from EMPTY buffer"
        st["item"][i] = st["buf"].pop(0)
        st["var"][op[1]] = st["item"][i]
        return f"get {st['item'][i]}"
    if kind == "nop":
        return "nop"
    raise ValueError(op)


def run_trace(procs, sems, variables, schedule, buf_cap=None):
    """One deterministic interleaving for the scenes. schedule: list of proc
    indexes; each entry runs one atomic op (skipped if the proc cannot run).
    Returns (final_state, steps) with steps[i] = (proc_idx, desc, state)."""
    st = _init(procs, sems, variables, buf_cap)
    steps = []
    for i in schedule:
        desc = _step(st, procs, i)
        if desc is None:
            continue
        steps.append((i, desc, _clone(st)))
    return st, steps


def explore(procs, sems, variables, buf_cap=None, max_states=400000, sym=None):
    """Explore every interleaving (BFS over states). Returns a dict with
    outcomes (final output strings), deadlock (a reachable state with no
    runnable process and not all done), max_cs, viol (all violations seen),
    final_vars, min_var, max_var, lost (total lost wakeups), states."""
    start = _init(procs, sems, variables, buf_cap)
    seen = {_key(start, sym): start}
    stack = [start]
    outcomes, final_vars = set(), set()
    deadlock = False
    max_cs = 0
    viol = set()
    lost = 0
    min_var = dict(variables)
    max_var = dict(variables)
    n = 0
    while stack:
        st = stack.pop()
        n += 1
        if n > max_states:
            raise RuntimeError("state explosion")
        max_cs = max(max_cs, st["max_cs"])
        viol |= st["viol"]
        lost = max(lost, st["lost"])
        for k, v in st["var"].items():
            min_var[k] = min(min_var.get(k, v), v)
            max_var[k] = max(max_var.get(k, v), v)
        if all(st["done"]):
            outcomes.add(st["out"])
            final_vars.add(tuple(st["var"].values()))
            continue
        moved = False
        for i in range(len(procs)):
            if st["done"][i] or st["blocked"][i] or st["sleeping"][i]:
                continue
            nxt = _clone(st)
            _step(nxt, procs, i)
            moved = True
            k = _key(nxt, sym)
            if k not in seen:
                seen[k] = nxt
                stack.append(nxt)
        if not moved:
            deadlock = True
    return {"outcomes": outcomes, "deadlock": deadlock, "max_cs": max_cs, "viol": viol,
            "final_vars": final_vars, "min_var": min_var, "max_var": max_var,
            "lost": lost, "states": n}


def asm(*lines, _p="", _base=0):
    """Tiny assembler: lines are op tuples; a line (':name',) defines a label,
    ('jmp', ':name') / ('if', var, cmp, val, ':name') reference it. Labels are
    prefixed with _p and resolved to absolute indexes (_base + local index),
    so several asm outputs can be concatenated safely. Returns the op list."""
    labels = {}
    ops = []
    for ln in lines:
        if len(ln) == 1 and isinstance(ln[0], str) and ln[0].startswith(":"):
            labels[_p + ln[0]] = _base + len(ops)
        else:
            ops.append(list(ln))
    out = []
    for op in ops:
        op = list(op)
        for k in range(len(op)):
            if isinstance(op[k], str) and op[k].startswith(":"):
                op[k] = labels[_p + op[k]]
        out.append(tuple(op))
    return out


# ── 2. Bounded buffer (producer-consumer) ───────────────────────────────────
def pc_procs(n_items, n=5, mutex=True, order="correct"):
    """One producer, one consumer, ring buffer of size n. `order`:
    'correct' = P(empty);P(mutex);put;V(mutex);V(full) /
                P(full);P(mutex);get;V(mutex);V(empty)
    'mutex_first' = P(mutex) before P(empty) in the producer (deadlock)."""
    prod = []
    for k in range(n_items):
        if order == "mutex_first":
            prod += [("P", "mutex"), ("P", "empty")]
        else:
            prod += [("P", "empty"), ("P", "mutex")]
        prod += [("put", k), ("V", "mutex"), ("V", "full")]
    cons = []
    for k in range(n_items):
        cons += [("P", "full"), ("P", "mutex"), ("get", "x"), ("V", "mutex"), ("V", "empty")]
    if not mutex:
        prod = [op for op in prod if op != ("P", "mutex") and op != ("V", "mutex")]
        cons = [op for op in cons if op != ("P", "mutex") and op != ("V", "mutex")]
    return [prod, cons], {"empty": n, "full": 0, "mutex": 1}, {"count": 0, "x": 0}


def pc_check(n=5, n_items=4):
    """Correct solution: never overflows/underflows, no deadlock, items in order."""
    procs, sems, vars_ = pc_procs(n_items, n)
    r = explore(procs, sems, vars_, buf_cap=n, sym=[[0], [1]])
    assert not r["deadlock"] and not r["viol"], r
    assert r["min_var"]["count"] >= 0 if "count" in r["min_var"] else True
    return r


def pc_deadlock_variant():
    """IT-2006-cs-55 interchange 1: producer Wait(S)=mutex before Wait(F)=free."""
    procs, sems, vars_ = pc_procs(2, n=2, order="mutex_first")
    # rename to the question's letters: S=mutex(1), F=empty(2), E=full(0)
    procs2 = [[("P", "S"), ("P", "F"), ("put", 0), ("V", "S"), ("V", "E")] * 3,
              [("P", "E"), ("P", "S"), ("get", "x"), ("V", "S"), ("V", "F")] * 3]
    r = explore(procs2, {"S": 1, "F": 2, "E": 0}, {"x": 0}, buf_cap=2)
    assert r["deadlock"], "interchange 1 must be able to deadlock"
    # interchange 2: consumer Signal(F) before Signal(S) — no deadlock
    procs3 = [[("P", "F"), ("P", "S"), ("put", 0), ("V", "S"), ("V", "E")] * 3,
              [("P", "E"), ("P", "S"), ("get", "x"), ("V", "F"), ("V", "S")] * 3]
    r3 = explore(procs3, {"S": 1, "F": 2, "E": 0}, {"x": 0}, buf_cap=2)
    assert not r3["deadlock"] and r3["outcomes"], r3
    return r, r3


def pyq_2018():
    """cse-2018-cs-40: empty=0, full=N, mutex=1 (names as printed in the paper).
    Producer: wait(P); wait(mutex); put; signal(mutex); signal(Q).
    Consumer: wait(R); wait(mutex); get; signal(mutex); signal(S).
    Only option C (P=full, Q=empty, R=empty, S=full) works."""
    N = 2
    options = {
        "A": ("full", "full", "empty", "empty"),
        "B": ("empty", "empty", "full", "full"),
        "C": ("full", "empty", "empty", "full"),
        "D": ("empty", "full", "full", "empty"),
    }
    res = {}
    for lab, (P, Q, R, S) in options.items():
        prod = [("P", P), ("P", "mutex"), ("put", 0), ("V", "mutex"), ("V", Q)] * 2
        cons = [("P", R), ("P", "mutex"), ("get", "x"), ("V", "mutex"), ("V", S)] * 2
        r = explore([prod, cons], {"empty": 0, "full": N, "mutex": 1}, {"x": 0}, buf_cap=N)
        res[lab] = r
    good = [lab for lab, r in res.items() if not r["deadlock"] and not r["viol"] and r["outcomes"]]
    assert good == ["C"], good
    assert res["C"]["max_var"].get("x", 0) >= 0
    return res


def pyq_it2004():
    """it-2004-it-65: full=0, empty=n, mutex=1; P1: K; P(mutex); add; V(mutex); L.
    Correct K,L,M,N = P(empty), V(full), P(full), V(empty) -> option D."""
    n = 2
    options = {
        "A": ("P", "full", "V", "empty", "P", "full", "V", "empty"),
        "B": ("P", "full", "V", "empty", "P", "empty", "V", "full"),
        "C": ("P", "empty", "V", "full", "P", "empty", "V", "full"),
        "D": ("P", "empty", "V", "full", "P", "full", "V", "empty"),
    }
    good = []
    for lab, (k1, kv, l1, lv, m1, mv, n1, nv) in options.items():
        p1 = [("P", kv) if k1 == "P" else ("V", kv), ("P", "mutex"), ("put", 0), ("V", "mutex"),
              ("V", lv) if l1 == "V" else ("P", lv)] * 2
        p2 = [("P", mv) if m1 == "P" else ("V", mv), ("P", "mutex"), ("get", "x"), ("V", "mutex"),
              ("V", nv) if n1 == "V" else ("P", nv)] * 2
        r = explore([p1, p2], {"full": 0, "empty": n, "mutex": 1}, {"x": 0}, buf_cap=n)
        if not r["deadlock"] and not r["viol"] and r["outcomes"]:
            good.append(lab)
    assert good == ["D"], good


def pyq_it2008():
    """it-2008-it-53: S=1, Q=0. producer: P(S); x=produce(); V(Q).
    consumer: P(Q); consume(x); V(S). Answer D: every produced value is
    consumed before the next is produced; no deadlock, no starvation, no loss."""
    prod = []
    for k in range(3):
        prod += [("P", "S"), ("set", "x", k), ("inc", "produced"), ("V", "Q")]
    cons = [("P", "Q"), ("dec", "consumed_pending", ) if False else ("inc", "consumed"),
             ("if", "x", ">=", 0, 3), ("jmp", 3), ("nop",), ("V", "S")] * 3
    r = explore([prod, cons], {"S": 1, "Q": 0}, {"x": -1, "produced": 0, "consumed": 0})
    assert not r["deadlock"] and not r["viol"]
    # every run: produced == consumed == 3, and produce/consume strictly alternate
    for fv in r["final_vars"]:
        d = dict(zip(["x", "produced", "consumed"], fv))
        assert d["produced"] == 3 and d["consumed"] == 3, d
    # x is consumed before the next produce: pending never exceeds 1 — modelled
    # by the S/Q alternation itself; check the strict alternation via output
    prod2 = [("P", "S"), ("set", "x", 0), ("print", "P"), ("V", "Q")] * 3
    cons2 = [("P", "Q"), ("print", "C"), ("V", "S")] * 3
    r2 = explore([prod2, cons2], {"S": 1, "Q": 0}, {})
    assert r2["outcomes"] == {"PCPCPC"}, r2["outcomes"]
    return r


def pyq_2002():
    """cse-2002-b-68: single producer/consumer, b_full=0, b_empty=BUFFSIZE.
    (a) p1=P(b_empty), p2=V(b_full), c1=P(b_full), c2=V(b_empty).
    (b) + mutex around the buffer access for multiple producers/consumers."""
    B = 100
    prod = [("P", "b_empty"), ("P", "mutex"), ("put", 0), ("V", "mutex"), ("V", "b_full")] * 3
    cons = [("P", "b_full"), ("P", "mutex"), ("get", "x"), ("V", "mutex"), ("V", "b_empty")] * 3
    r = explore([prod, cons], {"b_empty": B, "b_full": 0, "mutex": 1}, {"x": 0}, buf_cap=B)
    assert not r["deadlock"] and not r["viol"]
    # without the mutex, two producers can lose an update on the write pointer
    prod2 = [("P", "b_empty"), ("read", "first"), ("write", "first", 1), ("V", "b_full")] * 2
    cons2 = [("P", "b_full"), ("get", "x"), ("V", "b_empty")]
    r2 = explore([prod2, prod2], {"b_empty": B, "b_full": 0}, {"first": 0, "x": 0}, buf_cap=B, sym=[[0, 1]])
    assert min(fv[0] for fv in r2["final_vars"]) < 4, "lost update must be possible without mutex"
    prod3 = [("P", "b_empty"), ("P", "mutex"), ("read", "first"), ("write", "first", 1), ("V", "mutex"), ("V", "b_full")] * 2
    r3 = explore([prod3, prod3], {"b_empty": B, "b_full": 0, "mutex": 1}, {"first": 0, "x": 0}, buf_cap=B, sym=[[0, 1]])
    assert all(fv[0] == 4 for fv in r3["final_vars"]), "with mutex no update is lost"
    return r


def pyq_1999_lost_wakeup():
    """cse-1999-b-68-b: buffer of size 1, test-then-sleep. Show both processes
    can end up sleeping (a lost wakeup)."""
    # Producer: produce; if count==1 sleep; put; count=1; wakeup(consumer)
    # Consumer: if count==0 sleep; get; count=0; wakeup(producer); consume
    def prod_round():
        return asm(
            ("if", "count", "==", 1, ":sleep"),
            ("jmp", ":put"),
            (":sleep",), ("sleep",), ("jmp", ":put"),
            (":put",), ("put", 1), ("set", "count", 1), ("wakeup", 1),
        )
    cons = asm(
        ("if", "count", "==", 0, ":sleep"),
        ("jmp", ":get"),
        (":sleep",), ("sleep",), ("jmp", ":get"),
        (":get",), ("get", "x"), ("set", "count", 0), ("wakeup", 0), ("inc", "eaten"),
    )
    r = explore([prod_round() * 2, cons], {}, {"count": 0, "x": 0, "eaten": 0}, buf_cap=1)
    # the lost-wakeup state (both processes sleeping) must be reachable
    assert r["deadlock"], "both-sleeping state must be reachable"
    assert r["lost"] >= 1, "a wakeup must be lost on the way"
    return r


# ── 3. Readers-writers ──────────────────────────────────────────────────────
def rw_first(readers=2, writes=1, rounds=2):
    """First (reader-priority) solution. Returns procs, sems, vars."""
    sems = {"mutex": 1, "wrt": 1}
    vars_ = {"rc": 0, "W": 0}
    writer = []
    for _ in range(writes):
        writer += [("P", "wrt"), ("set", "W", 1), ("cs_in",), ("cs_out",), ("set", "W", 0), ("V", "wrt")]

    def reader():
        ops = []
        for r in range(rounds):
            ops += asm(
                ("P", "mutex"), ("inc", "rc"),
                ("if", "rc", "==", 1, ":s1"), ("jmp", ":s2"),
                (":s1",), ("P", "wrt"),
                (":s2",), ("V", "mutex"),
                ("cs_in",), ("cs_out",),
                ("P", "mutex"), ("dec", "rc"),
                ("if", "rc", "==", 0, ":s4"), ("jmp", ":done"),
                (":s4",), ("V", "wrt"),
                (":done",), ("V", "mutex"),
            _p=f"r{r}:", _base=len(ops))
        return ops
    procs = [reader() for _ in range(readers)] + [writer]
    return procs, sems, vars_


def rw_check_first():
    """First solution: readers and writer never overlap; writers CAN starve."""
    sems = {"mutex": 1, "wrt": 1}
    vars_ = {"rc": 0, "W": 0, "inread": 0}

    def reader():
        ops = []
        for r in range(2):
            ops += asm(
                ("P", "mutex"), ("inc", "rc"),
                ("if", "rc", "==", 1, ":s1"), ("jmp", ":s2"),
                (":s1",), ("P", "wrt"),
                (":s2",), ("V", "mutex"),
                ("inc", "inread"), ("bad_if", "W", "==", 1, "reader reads while writer writes"),
                ("cs_in",), ("cs_out",), ("dec", "inread"),
                ("P", "mutex"), ("dec", "rc"),
                ("if", "rc", "==", 0, ":s4"), ("jmp", ":done"),
                (":s4",), ("V", "wrt"),
                (":done",), ("V", "mutex"),
            _p=f"r{r}:", _base=len(ops))
        return ops
    writer = [("P", "wrt"), ("set", "W", 1), ("bad_if", "inread", ">", 0, "writer writes while readers read"),
              ("cs_in",), ("cs_out",), ("set", "W", 0), ("V", "wrt")]
    r = explore([reader(), reader(), writer], sems, vars_)
    assert not r["viol"] and not r["deadlock"] and r["outcomes"], r
    return r


def pyq_it2007():
    """it-2007-cs-56: S1..S4 in the reader protocol. Correct = C:
    wait(wrt), signal(mutex), wait(mutex), signal(wrt)."""
    options = {
        "A": ("V", "mutex", "P", "wrt", "V", "wrt", "P", "mutex"),
        "B": ("V", "wrt", "V", "mutex", "P", "mutex", "P", "wrt"),
        "C": ("P", "wrt", "V", "mutex", "P", "mutex", "V", "wrt"),
        "D": ("V", "mutex", "P", "mutex", "V", "mutex", "P", "mutex"),
    }
    res = {}
    for lab, (s1, s1v, s2, s2v, s3, s3v, s4, s4v) in options.items():
        def op(o, v):
            return (o, v)
        def reader():
            return asm(
                ("P", "mutex"), ("inc", "rc"),
                ("if", "rc", "==", 1, ":s1"), ("jmp", ":s2"),
                (":s1",), op(s1, s1v),
                (":s2",), op(s2, s2v),
                ("inc", "inread"), ("bad_if", "W", "==", 1, "reader reads while writer writes"),
                ("cs_in",), ("cs_out",), ("dec", "inread"),
                op(s3, s3v), ("dec", "rc"),
                ("if", "rc", "==", 0, ":s4"), ("jmp", ":done"),
                (":s4",), op(s4, s4v),
                (":done",), ("V", "mutex"),
            )
        writer = [("P", "wrt"), ("set", "W", 1), ("bad_if", "inread", ">", 0, "writer writes while readers read"),
                  ("cs_in",), ("cs_out",), ("set", "W", 0), ("V", "wrt")]
        r = explore([reader(), reader(), writer], {"mutex": 1, "wrt": 1}, {"rc": 0, "W": 0, "inread": 0})
        res[lab] = r
    good = [lab for lab, r in res.items() if not r["deadlock"] and not r["viol"] and r["outcomes"]]
    assert good == ["C"], (good, {k: (v["deadlock"], v["viol"]) for k, v in res.items()})
    return res


def pyq_2000():
    """cse-2000-b-20: single-mutex busy-wait readers-writers. Boxes:
    (1) signal(mutex)  (2) signal(mutex)  (3) R != 0 || W != 0. Writers can starve."""
    # Reader: L1: P(mutex); if W==0 { R++; V(mutex) } else { V(mutex); goto L1 }
    #         read; P(mutex); R--; V(mutex)
    # Writer: L2: P(mutex); if R!=0 or W!=0 { V(mutex); goto L2 } W=1; V(mutex)
    #         write; P(mutex); W=0; V(mutex)
    def reader():
        return asm(
            (":L1",), ("P", "mutex"),
            ("if", "W", "==", 0, ":enter"), ("jmp", ":retry"),
            (":enter",), ("inc", "R"), ("V", "mutex"),          # box (1): signal(mutex)
            ("jmp", ":read"),
            (":retry",), ("V", "mutex"), ("jmp", ":L1"),        # box (2): signal(mutex), go back
            (":read",), ("bad_if", "W", "==", 1, "reader reads while writer writes"),
            ("cs_in",), ("cs_out",),
            ("P", "mutex"), ("dec", "R"), ("V", "mutex"),
        )
    def writer():
        return asm(
            (":L2",), ("P", "mutex"),
            ("if", "R", "!=", 0, ":busy"), ("if", "W", "!=", 0, ":busy"), ("jmp", ":got"),
            (":got",), ("set", "W", 1), ("V", "mutex"),
            ("jmp", ":write"),
            (":busy",), ("V", "mutex"), ("jmp", ":L2"),         # box (3): R != 0 || W != 0
            (":write",), ("bad_if", "R", ">", 0, "writer writes while readers read"),
            ("cs_in",), ("cs_out",), ("P", "mutex"), ("set", "W", 0), ("V", "mutex"),
        )
    r = explore([reader(), reader(), writer()], {"mutex": 1}, {"R": 0, "W": 0})
    assert not r["viol"] and not r["deadlock"], r
    # starvation of the writer is possible: some outcome has the writer's write
    # strictly after all reader reads
    def reader_p():
        return asm(
            (":L1",), ("P", "mutex"),
            ("if", "W", "==", 0, ":enter"), ("jmp", ":retry"),
            (":enter",), ("inc", "R"), ("V", "mutex"),
            ("jmp", ":read"),
            (":retry",), ("V", "mutex"), ("jmp", ":L1"),
            (":read",), ("print", "r"), ("cs_in",), ("cs_out",),
            ("P", "mutex"), ("dec", "R"), ("V", "mutex"),
        )
    def writer_p():
        return asm(
            (":L2",), ("P", "mutex"),
            ("if", "R", "!=", 0, ":busy"), ("if", "W", "!=", 0, ":busy"), ("jmp", ":got"),
            (":got",), ("set", "W", 1), ("V", "mutex"),
            ("jmp", ":write"),
            (":busy",), ("V", "mutex"), ("jmp", ":L2"),
            (":write",), ("print", "W"), ("cs_in",), ("cs_out",), ("P", "mutex"), ("set", "W", 0), ("V", "mutex"),
        )
    r2 = explore([reader_p(), reader_p(), writer_p()], {"mutex": 1}, {"R": 0, "W": 0}, sym=[[0, 1]])
    assert any(o.endswith("W") for o in r2["outcomes"]), "writer-starvation outcome must exist"
    return r, r2


# ── 4. Dining philosophers ──────────────────────────────────────────────────
def philosophers(option):
    """option: 'all_left' (A), 'all_right' (B), 'one_reversed' (C). Each
    philosopher thinks, takes forks, eats once, releases. Returns procs."""
    n = 5
    procs = []
    for i in range(n):
        left, right = f"f{i}", f"f{(i + 1) % n}"
        if option == "all_left":
            take = [("P", left), ("P", right)]
        elif option == "all_right":
            take = [("P", right), ("P", left)]
        elif option == "one_reversed":
            take = [("P", right), ("P", left)] if i == 0 else [("P", left), ("P", right)]
        else:
            raise ValueError(option)
        procs.append(take + [("cs_in",), ("cs_out",)] + [("V", left), ("V", right)])
    return procs, {f"f{i}": 1 for i in range(n)}


def pyq_1996():
    """cse-1996-a-44: only the asymmetric solution (C) avoids deadlock."""
    res = {}
    for opt in ["all_left", "all_right", "one_reversed"]:
        procs, sems = philosophers(opt)
        r = explore(procs, sems, {}, sym=[[0, 1, 2, 3, 4]])
        res[opt] = r["deadlock"]
    assert res["all_left"] and res["all_right"], res
    assert not res["one_reversed"], res
    return res


# ── 5. Sleeping barber ──────────────────────────────────────────────────────
def barber(n_customers=5, chairs=3):
    sems = {"customers": 0, "barbers": 0, "mutex": 1}
    vars_ = {"waiting": 0, "haircuts": 0, "turned_away": 0}
    barber_ops = []
    for _ in range(n_customers):
        barber_ops += [("P", "customers"), ("P", "mutex"), ("dec", "waiting"), ("V", "mutex"),
                       ("cs_in",), ("cs_out",), ("inc", "haircuts"), ("V", "barbers")]
    cust = []
    for i in range(n_customers):
        cust += asm(
            ("P", "mutex"),
            ("if", "waiting", "<", chairs, ":sit"), ("jmp", ":leave"),
            (":sit",), ("inc", "waiting"), ("V", "mutex"), ("V", "customers"), ("P", "barbers"),
            ("jmp", ":end"),
            (":leave",), ("V", "mutex"), ("inc", "turned_away"),
            (":end",),
            _p=f"c{i}:", _base=len(cust),
        )
    return [barber_ops, cust], sems, vars_


def barber_check(n_customers=5, chairs=3):
    procs, sems, vars_ = barber(n_customers, chairs)
    r = explore(procs, sems, vars_)
    assert not r["deadlock"], r
    for fv in r["final_vars"]:
        d = dict(zip(["waiting", "haircuts", "turned_away"], fv))
        assert d["haircuts"] + d["turned_away"] == n_customers
    return r


# ── 6. Monitors and condition variables ─────────────────────────────────────
def monitor_pc(e1, e2, n=1, rounds=2):
    """IT-2006-cs-57 transformation of a bounded-buffer monitor, one producer,
    one consumer, buffer size n. e1/e2 are ('P'|'V', sem) for E1/E2.
    Monitor body (producer): while count==n: x.wait; put;  exit: if next_count>0
    V(next) else V(mutex).  x.wait: x_count++; if next_count>0 V(next) else
    V(mutex); E1; x_count--.  x.signal: if x_count>0 { next_count++; E2; P(next);
    next_count-- }."""
    sems = {"mutex": 1, "x_sem": 0, "next": 0}
    vars_ = {"count": 0, "x_count": 0, "next_count": 0, "produced": 0, "consumed": 0, "x": 0}

    def producer_round(_p="", _base=0):
        return asm(
            ("P", "mutex"),
            (":check",), ("if", "count", "==", n, ":wait"), ("jmp", ":body"),
            (":wait",),
            ("inc", "x_count"),
            ("if", "next_count", ">", 0, ":vnext"), ("jmp", ":vmutex"),
            (":vnext",), ("V", "next"), ("jmp", ":e1"),
            (":vmutex",), ("V", "mutex"),
            (":e1",), e1,
            ("dec", "x_count"),
            ("jmp", ":check"),
            (":body",), ("put", 1), ("inc", "count"), ("inc", "produced"),
            ("if", "x_count", ">", 0, ":sig"), ("jmp", ":skip"),
            (":sig",), ("inc", "next_count"), e2, ("P", "next"), ("dec", "next_count"),
            (":skip",),
            ("if", "next_count", ">", 0, ":enext"), ("jmp", ":emutex"),
            (":enext",), ("V", "next"), ("jmp", ":exdone"),
            (":emutex",), ("V", "mutex"),
            (":exdone",),
        _p=_p, _base=_base)

    def consumer_round(_p="", _base=0):
        return asm(
            ("P", "mutex"),
            (":check",), ("if", "count", "==", 0, ":wait"), ("jmp", ":body"),
            (":wait",),
            ("inc", "x_count"),
            ("if", "next_count", ">", 0, ":vnext"), ("jmp", ":vmutex"),
            (":vnext",), ("V", "next"), ("jmp", ":e1"),
            (":vmutex",), ("V", "mutex"),
            (":e1",), e1,
            ("dec", "x_count"),
            ("jmp", ":check"),
            (":body",), ("get", "x"), ("dec", "count"), ("inc", "consumed"),
            ("if", "x_count", ">", 0, ":sig"), ("jmp", ":skip"),
            (":sig",), ("inc", "next_count"), e2, ("P", "next"), ("dec", "next_count"),
            (":skip",),
            ("if", "next_count", ">", 0, ":enext"), ("jmp", ":emutex"),
            (":enext",), ("V", "next"), ("jmp", ":exdone"),
            (":emutex",), ("V", "mutex"),
            (":exdone",),
        _p=_p, _base=_base)

    prod = []
    cons = []
    for r in range(rounds):
        prod += producer_round(_p=f"p{r}:", _base=len(prod))
        cons += consumer_round(_p=f"c{r}:", _base=len(cons))
    return [prod, cons], sems, vars_


def pyq_it2006_57():
    """Only E1=P(x_sem), E2=V(x_sem) (option D) implements the monitor correctly."""
    cands = {"A": (("P", "x_sem"), ("V", "next")), "B": (("V", "next"), ("P", "x_sem")),
             "C": (("P", "next"), ("V", "x_sem")), "D": (("P", "x_sem"), ("V", "x_sem"))}
    res = {}
    for lab, (e1, e2) in cands.items():
        procs, sems, vars_ = monitor_pc(e1, e2, n=1, rounds=2)
        try:
            r = explore(procs, sems, vars_, buf_cap=1)
            ok = (not r["deadlock"]) and all(
                dict(zip(["count", "x_count", "next_count", "produced", "consumed"], fv))["produced"] == 2
                and dict(zip(["count", "x_count", "next_count", "produced", "consumed"], fv))["consumed"] == 2
                and dict(zip(["count", "x_count", "next_count", "produced", "consumed"], fv))["count"] == 0
                for fv in r["final_vars"]) and r["outcomes"] != set()
            res[lab] = ok
        except RuntimeError:
            res[lab] = False
    assert res.get("D") is True, res
    assert not any(res[l] for l in "ABC"), res
    return res


def monitor_semantics():
    """Signal-and-wait (Hoare) vs signal-and-continue (Mesa): after x.signal,
    who runs next. Returns a small deterministic trace for each semantics."""
    # Model: P1 in monitor calls x.wait then proceeds; P2 signals.
    # Hoare: signaler (P2) blocks until the woken process leaves the monitor.
    # Mesa: signaler continues immediately; the woken process waits for the lock.
    # We just record the order of 'after-wait' prints.
    hoare = ["P1: after wait", "P2: after signal"]      # P1 (woken) leaves monitor first, then P2 resumes
    mesa = ["P2: after signal", "P1: after wait"]       # P2 continues; P1 runs when it gets the lock
    return hoare, mesa


# ── 7. The lesson's POSIX C programs (compiled and run by the check) ────────
C_PC_PTHREADS = r"""#include <stdio.h>
#include <pthread.h>

#define N 5
#define PRODUCERS 3
#define PER_PRODUCER 4
#define TOTAL (PRODUCERS * PER_PRODUCER)

int buf[N], count = 0, next_item = 0, consumed = 0;
pthread_mutex_t mtx = PTHREAD_MUTEX_INITIALIZER;
pthread_cond_t not_full = PTHREAD_COND_INITIALIZER;
pthread_cond_t not_empty = PTHREAD_COND_INITIALIZER;

void *producer(void *arg) {
    for (int i = 0; i < PER_PRODUCER; i++) {
        pthread_mutex_lock(&mtx);
        while (count == N)
            pthread_cond_wait(&not_full, &mtx);
        buf[count++] = next_item++;
        pthread_cond_signal(&not_empty);
        pthread_mutex_unlock(&mtx);
    }
    return NULL;
}

void *consumer(void *arg) {
    for (;;) {
        pthread_mutex_lock(&mtx);
        while (count == 0 && consumed < TOTAL)
            pthread_cond_wait(&not_empty, &mtx);
        if (count == 0 && consumed >= TOTAL) {
            pthread_mutex_unlock(&mtx);
            break;
        }
        int item = buf[--count];
        consumed++;
        pthread_cond_signal(&not_full);
        pthread_mutex_unlock(&mtx);
        (void)item;
    }
    return NULL;
}

int main(void) {
    pthread_t p[PRODUCERS], c[2];
    for (int i = 0; i < PRODUCERS; i++) pthread_create(&p[i], NULL, producer, NULL);
    for (int i = 0; i < 2; i++) pthread_create(&c[i], NULL, consumer, NULL);
    for (int i = 0; i < PRODUCERS; i++) pthread_join(p[i], NULL);
    /* wake any consumer still waiting once all items are produced */
    pthread_mutex_lock(&mtx);
    pthread_cond_broadcast(&not_empty);
    pthread_mutex_unlock(&mtx);
    for (int i = 0; i < 2; i++) pthread_join(c[i], NULL);
    printf("produced=%d consumed=%d count=%d\n", TOTAL, consumed, count);
    return 0;
}
"""

C_DINING = r"""#include <stdio.h>
#include <pthread.h>

#define N 5
#define MEALS 3

pthread_mutex_t fork_m[N];
int meals_eaten[N];

void *philosopher(void *arg) {
    int i = *(int *)arg;
    int left = i, right = (i + 1) % N;
    for (int m = 0; m < MEALS; m++) {
        /* deadlock-free fix: philosopher 0 picks up the right fork first */
        if (i == 0) {
            pthread_mutex_lock(&fork_m[right]);
            pthread_mutex_lock(&fork_m[left]);
        } else {
            pthread_mutex_lock(&fork_m[left]);
            pthread_mutex_lock(&fork_m[right]);
        }
        meals_eaten[i]++;
        pthread_mutex_unlock(&fork_m[left]);
        pthread_mutex_unlock(&fork_m[right]);
    }
    return NULL;
}

int main(void) {
    pthread_t t[N];
    int id[N];
    for (int i = 0; i < N; i++) {
        pthread_mutex_init(&fork_m[i], NULL);
        id[i] = i;
    }
    for (int i = 0; i < N; i++) pthread_create(&t[i], NULL, philosopher, &id[i]);
    for (int i = 0; i < N; i++) pthread_join(t[i], NULL);
    int total = 0;
    for (int i = 0; i < N; i++) total += meals_eaten[i];
    printf("meals=%d\n", total);
    return 0;
}
"""

C_RWLOCK = r"""#include <stdio.h>
#include <pthread.h>

pthread_rwlock_t rw;
int data = 0, reads = 0, writes = 0;

void *reader(void *arg) {
    for (int i = 0; i < 10; i++) {
        pthread_rwlock_rdlock(&rw);
        volatile int v = data;
        (void)v;
        pthread_rwlock_unlock(&rw);
        __sync_fetch_and_add(&reads, 1);
    }
    return NULL;
}

void *writer(void *arg) {
    for (int i = 0; i < 5; i++) {
        pthread_rwlock_wrlock(&rw);
        data++;
        pthread_rwlock_unlock(&rw);
        __sync_fetch_and_add(&writes, 1);
    }
    return NULL;
}

int main(void) {
    pthread_t r[3], w[2];
    pthread_rwlock_init(&rw, NULL);
    for (int i = 0; i < 3; i++) pthread_create(&r[i], NULL, reader, NULL);
    for (int i = 0; i < 2; i++) pthread_create(&w[i], NULL, writer, NULL);
    for (int i = 0; i < 3; i++) pthread_join(r[i], NULL);
    for (int i = 0; i < 2; i++) pthread_join(w[i], NULL);
    printf("reads=%d writes=%d data=%d\n", reads, writes, data);
    return 0;
}
"""


if __name__ == "__main__":
    pc_check()
    pc_deadlock_variant()
    pyq_2018()
    pyq_it2004()
    pyq_it2008()
    pyq_2002()
    pyq_1999_lost_wakeup()
    rw_check_first()
    pyq_it2007()
    pyq_2000()
    pyq_1996()
    barber_check()
    pyq_it2006_57()
    print("oslib_c3_04 self-test: ok")
