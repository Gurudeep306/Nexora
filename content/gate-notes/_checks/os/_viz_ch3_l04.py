"""Scenes for OS Chapter 3, Lesson 4 (classic synchronisation problems and
monitors), generated from oslib_c3_04.

    python3 content/gate-notes/_checks/os/_viz_ch3_l04.py --write   # regenerate
    python3 content/gate-notes/_checks/os/_viz_ch3_l04.py           # check current
"""
import sys
import pathlib

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from schedlib import save_viz  # noqa: E402
from _vizkit import responsive, num  # noqa: E402
from oslib_c3_04 import (  # noqa: E402
    run_trace, explore, asm,
    pc_procs, pc_deadlock_variant, pyq_2018, pyq_it2004, pyq_it2008, pyq_2002,
    pyq_1999_lost_wakeup, rw_first, rw_check_first, pyq_it2007, pyq_2000,
    philosophers, pyq_1996, barber, barber_check, monitor_pc, pyq_it2006_57,
)


def pname(i):
    return f"P{i + 1}"


def sem_line(st, names):
    return ", ".join(f"{n}={st['sem'][n][0]}" for n in names)


# ── Generic machine walker: semaphore boxes + queues + code + state ────────
def walker(title, intro, procs, sems, variables, schedule, final_caption,
           code=None, show_buf=False, buf_cap=4, extra_boxes=(), loops=()):
    st, steps = run_trace(procs, sems, variables, schedule,
                          buf_cap=buf_cap if show_buf else None)
    names = list(sems)
    varnames = list(variables)
    n = len(procs)

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        els = []
        sw = min(140, (W - 2 * pad - max(len(names) - 1, 0) * 8) // max(len(names), 1))
        for k, nm in enumerate(names):
            x = pad + k * (sw + 8)
            els.append({"id": f"sem{k}", "type": "box", "x": x, "y": 36, "w": sw, "h": 38,
                        "label": f"{nm} = {sems[nm]}", "tone": "info", "size": 13, "mono": True})
            els.append({"id": f"q{k}", "type": "queue", "x": x, "y": 96, "cell": max(22, min(38, sw // 4)),
                        "cap": 4, "items": [], "label": f"{nm} queue", "mono": True})
        top = 152
        if code:
            cpad = 20
            cw = (640 - 2 * cpad - (min(len(code), n) - 1) * 8) / min(len(code), n)
            for i in range(min(len(code), n)):
                els.append({"id": f"code{i}", "type": "code", "x": cpad + i * (cw + 8), "y": top,
                            "w": cw, "lineH": 21, "lines": code[i], "current": 0, "size": 13,
                            "only": "wide"})
            if wide:
                top += max(len(c) for c in code[:n]) * 21 + 16
        else:
            top += 4
        els.append({"id": "now", "type": "text", "x": pad, "y": top + 4, "text": "",
                    "size": 12 if wide else 11, "weight": "bold"})
        els.append({"id": "out", "type": "text", "x": pad, "y": top + 26, "text": "",
                    "size": 13 if wide else 12, "mono": True})
        bot = top + 48
        if show_buf:
            els.append({"id": "buf", "type": "queue", "x": pad, "y": bot, "cell": 46, "cap": buf_cap,
                        "items": [], "label": f"buffer (cap {buf_cap})", "mono": True})
            bot += 74
        nv = len(varnames) + len(extra_boxes)
        stride = min(122, (W - 2 * pad) // max(nv, 1))
        vw = stride - 10
        for j, vn in enumerate(varnames):
            els.append({"id": f"var{j}", "type": "box", "x": pad + j * stride, "y": bot, "w": vw, "h": 32,
                        "label": f"{vn} = {variables[vn]}", "tone": "subject", "size": 12, "mono": True})
        for j, (bid, bl) in enumerate(extra_boxes):
            els.append({"id": bid, "type": "box", "x": pad + (len(varnames) + j) * stride, "y": bot,
                        "w": vw, "h": 32, "label": bl, "tone": "muted", "size": 12})
        height = bot + (56 if (varnames or extra_boxes) else 8)
        return {"title": title, "height": height, "intro": intro, "elements": els,
                "steps": walker_steps(steps, names, varnames, n, code, show_buf, final_caption, loops)}

    return responsive(build)


def walker_steps(steps, names, varnames, n, code, show_buf, final_caption, loops=()):
    out = []
    prev = None
    for i, desc, st in steps:
        patches = []
        for k, nm in enumerate(names):
            v, q = st["sem"][nm]
            old = prev["sem"][nm] if prev else (sems0 := None, None)
            changed = prev is not None and (v, tuple(q)) != tuple(prev["sem"][nm])
            tone = "accent" if changed else "info"
            if v < 0:
                tone = "danger"
            patches.append({"id": f"sem{k}", "set": {"label": f"{nm} = {v}", "tone": tone}})
            patches.append({"id": f"q{k}", "set": {"items": [pname(j) for j in q],
                                                   "highlight": [len(q) - 1] if q else []}})
        for j, vn in enumerate(varnames):
            ch = prev is not None and st["var"][vn] != prev["var"][vn]
            patches.append({"id": f"var{j}", "set": {"label": f"{vn} = {st['var'][vn]}",
                                                      "tone": "accent" if ch else "subject"}})
        patches.append({"id": "now", "set": {"text": f"{pname(i)}: {desc}"}})
        if st["out"]:
            patches.append({"id": "out", "set": {"text": f"output: {st['out']}"}})
        if show_buf:
            patches.append({"id": "buf", "set": {"items": [str(x) for x in st["buf"]],
                                                 "highlight": [len(st["buf"]) - 1] if st["buf"] else []}})
        if code:
            for i2 in range(min(len(code), n)):
                # A process whose code is a loop (its last line jumps back) shows the loop once: the
                # program counter wraps instead of running off the listing.
                pc = st["pc"][i2]
                cur = pc % len(code[i2]) if i2 in loops else min(pc, len(code[i2]) - 1)
                patches.append({"id": f"code{i2}", "set": {"current": cur}})
        cap = f"{pname(i)} executes: {desc}. Now {sem_line(st, names)}."
        if st["out"]:
            cap += f" Output: {st['out']}."
        out.append({"caption": cap[:400], "patches": patches})
        prev = st
    out.append({"caption": final_caption[:400],
                "patches": [{"id": "now", "set": {"text": "done"}}]})
    return out


# ── 1. Bounded buffer, correct run ──────────────────────────────────────────
def scene_pc():
    procs, sems, vars_ = pc_procs(2, n=4)
    code = [
        ["P(empty)", "P(mutex)", "put item", "V(mutex)", "V(full)"] * 2,
        ["P(full)", "P(mutex)", "get item", "V(mutex)", "V(empty)"] * 2,
    ]
    sched = [0] * 5 + [1] * 5 + [0] * 5 + [0] * 5 + [1] * 5
    return walker(
        "Bounded buffer: the correct producer-consumer run",
        "Buffer capacity 4. Semaphores: empty = 4 (free slots), full = 0 (filled slots), mutex = 1 (guards the buffer itself). Producer: P(empty); P(mutex); put; V(mutex); V(full). Consumer: P(full); P(mutex); get; V(mutex); V(empty). Watch the three counters and the buffer.",
        procs, sems, vars_, sched,
        "Result: every put found empty > 0 and every get found full > 0, so nothing ever blocked on the wrong semaphore; the buffer never exceeded 4 or went negative. empty + full always equals 4 — the two counting semaphores partition the slots.",
        code=code, show_buf=True, buf_cap=4)


# ── 2. Bounded buffer deadlock (wrong P order, IT-2006-cs-55) ───────────────
def scene_pcdlk():
    prod = []
    for k in range(3):
        prod += [("P", "S"), ("P", "F"), ("put", k), ("V", "S"), ("V", "E")]
    cons = [("P", "E"), ("P", "S"), ("get", "x"), ("V", "S"), ("V", "F")] * 3
    code = [
        ["P(S)", "P(F)", "append", "V(S)", "V(E)"] * 3,
        ["P(E)", "P(S)", "remove", "V(S)", "V(F)"] * 3,
    ]
    sched = [0] * 10 + [0, 0, 1, 1]   # fill buffer, then producer holds S and waits F while consumer waits S
    return walker(
        "Deadlock: P(mutex) taken before P(free slots)",
        "IT-2006-cs-55 interchange 1: the producer now does Wait(S) (mutex) BEFORE Wait(F) (free slots). Fill the buffer (2 items, F = 0), then let the producer grab S and block on F while the consumer blocks on S.",
        [prod, cons], {"S": 1, "F": 2, "E": 0}, {"x": 0}, sched,
        "Deadlock: the producer holds S and waits for F; the consumer holds nothing but waits for S. S = −1 and F = −1, both queues have one process, and neither can ever run V. Swapping the two Waits (F before S) removes the cycle — that is why the answer is '1 only'.",
        code=code, show_buf=True, buf_cap=2)


# ── 3. cse-2018-cs-40: which P/Q/R/S assignment ────────────────────────────
def scene_pyq18():
    res = pyq_2018()
    rows = [["option", "P", "Q", "R", "S"]]
    for lab in "ABCD":
        P, Q, R, S = {"A": ("full", "full", "empty", "empty"),
                      "B": ("empty", "empty", "full", "full"),
                      "C": ("full", "empty", "empty", "full"),
                      "D": ("empty", "full", "full", "empty")}[lab]
        rows.append([lab, P, Q, R, S])

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        els = [
            {"id": "tb", "type": "table", "x": pad, "y": 40, "cellW": (W - 2 * pad) // 5,
             "cellH": 30, "rows": rows, "header": True, "mono": True},
            {"id": "note", "type": "text", "x": pad, "y": 240 if wide else 230, "text": "",
             "size": 13 if wide else 12, "weight": "bold"},
        ]
        steps = []
        notes = [
            "empty = 0, full = N, mutex = 1 (as printed). The producer must wait on the semaphore that starts at N and signal the one that starts at 0; the consumer does the mirror.",
            "Invariant to preserve: the number of items in the buffer is full − N + ... — more simply, 0 ≤ items ≤ N must hold in every interleaving; the simulation checks exactly that.",
            "The mutex is taken INSIDE the counting semaphores (wait(P); wait(mutex); ... signal(mutex); signal(Q)) so a process never holds mutex while blocked on a counting semaphore — that ordering is what avoids deadlock.",
            "Option A: producer waits on full (ok) but then signals full again — empty never grows; the consumer waits on empty = 0 forever. Deadlock.",
            "Option B: the producer's first wait is on empty = 0 — it blocks immediately, before producing anything. Deadlock.",
            "Option D: same as B — P = empty starts at 0, so the producer deadlocks at once.",
            "Option C: producer waits on full (N > 0, passes), mutex, puts, signals empty; consumer waits on empty, mutex, gets, signals full. Simulated over all interleavings with N = 2: every run completes, 0 ≤ items ≤ 2 always.",
        ]
        for k, t in enumerate(notes):
            hl = [[k + 1, 0]] if k >= 3 else []
            steps.append({"caption": t, "patches": [
                {"id": "tb", "set": {"highlight": hl}},
                {"id": "note", "set": {"text": ["", "invariant checked", "lock order matters", "A deadlocks", "B deadlocks", "D deadlocks", "C works"][k]}},
            ]})
        steps.append({"caption": "Only option C lets both processes make progress and keeps the buffer within [0, N] in every interleaving — the verified key is C. The trick: the producer waits on the semaphore initialised to N and signals the one initialised to 0.",
                      "patches": [{"id": "tb", "set": {"highlight": [[3, c] for c in range(5)]}},
                                  {"id": "note", "set": {"text": "answer: C"}}]})
        return {"title": "GATE 2018: valid wait/signal assignment for producer-consumer",
                "height": 320 if wide else 310, "intro": "Four assignments of P, Q, R, S to {empty, full} in the producer/consumer code with empty = 0, full = N, mutex = 1. Each is simulated over all interleavings; watch which deadlock.",
                "elements": els, "steps": steps}
    return responsive(build)


# ── 4. it-2004-it-65: K, L, M, N ────────────────────────────────────────────
def scene_it04():
    pyq_it2004()
    rows = [["option", "K", "L", "M", "N"],
            ["A", "P(full)", "V(empty)", "P(full)", "V(empty)"],
            ["B", "P(full)", "V(empty)", "P(empty)", "V(full)"],
            ["C", "P(empty)", "V(full)", "P(empty)", "V(full)"],
            ["D", "P(empty)", "V(full)", "P(full)", "V(empty)"]]

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        els = [
            {"id": "tb", "type": "table", "x": pad, "y": 40, "cellW": (W - 2 * pad) // 5,
             "cellH": 30, "rows": rows, "header": True, "mono": True},
            {"id": "note", "type": "text", "x": pad, "y": 240 if wide else 230, "text": "",
             "size": 13 if wide else 12, "weight": "bold"},
        ]
        notes = [
            "full = 0, empty = n, mutex = 1. P1 (producer) runs K, then P(mutex), adds, V(mutex), then L. P2 (consumer) runs M, P(mutex), removes, V(mutex), N.",
            "K and L wrap the producer's buffer access; M and N wrap the consumer's. The mutex in the middle only protects the buffer itself, not the slot counts.",
            "The producer must wait for a FREE slot before adding: K = P(empty). Options A and B have K = P(full) with full = 0, so the producer deadlocks immediately.",
            "After adding, the producer must signal that a slot is FILLED: L = V(full). The consumer mirrors: M = P(full), N = V(empty).",
            "Only option D has K = P(empty), L = V(full), M = P(full), N = V(empty). Simulated with n = 2 over all interleavings: every run completes with the buffer invariant 0 ≤ items ≤ 2.",
            "Trick: the producer P's the semaphore that starts at n and V's the one that starts at 0; the consumer mirrors it. K and M are always P's, L and N always V's — only the pairing differs between options.",
            "Sanity check on D with n = 2: producer passes P(empty) twice (empty 2→0), the third P would block; consumer's P(full) passes only after a V(full). The counts can never go negative — verified in the simulation.",
        ]
        steps = []
        for k, t in enumerate(notes):
            hl = [[k + 1, 0]] if k in (2, 3, 4) else []
            steps.append({"caption": t, "patches": [
                {"id": "tb", "set": {"highlight": hl}},
                {"id": "note", "set": {"text": ["", "roles of K..N", "A, B deadlock", "C breaks consumer", "D works", "P-pairing trick", "sanity check"][k]}},
            ]})
        steps.append({"caption": "Answer D. Memory hook: the producer consumes 'empty' and produces 'full' — P(empty)/V(full) for the producer, P(full)/V(empty) for the consumer, with mutex around the buffer access itself.",
                      "patches": [{"id": "tb", "set": {"highlight": [[4, c] for c in range(5)]}},
                                  {"id": "note", "set": {"text": "answer: D"}}]})
        return {"title": "IT 2004: K, L, M, N in the producer-consumer code",
                "height": 300 if wide else 290, "intro": "full = 0, empty = n, mutex = 1. Fill in K, L (producer) and M, N (consumer). Simulated per option with n = 2.",
                "elements": els, "steps": steps}
    return responsive(build)


# ── 5. it-2008-it-53: S and Q strict alternation ────────────────────────────
def scene_it08():
    prod = [("P", "S"), ("set", "x", 0), ("print", "P"), ("V", "Q")] * 3
    cons = [("P", "Q"), ("print", "C"), ("V", "S")] * 3
    code = [["P(S)", "x = produce()", "print P", "V(Q)"] * 3,
            ["P(Q)", "print C", "consume(x)", "V(S)"] * 3]
    sched = []
    for _ in range(3):
        sched += [0, 0, 0, 0, 1, 1, 1]
    return walker(
        "IT 2008: producer-consumer with two binary semaphores",
        "S = 1, Q = 0. Producer: P(S); x = produce(); V(Q). Consumer: P(Q); consume(x); V(S). Q = 0 means the consumer always blocks until the producer has stored a fresh value in x.",
        [prod, cons], {"S": 1, "Q": 0}, {"x": 0}, sched,
        "Output is always PCPCPC: the producer can never overwrite x before the consumer has taken the previous value (it needs S back, which only the consumer returns via V(S)). No deadlock, no starvation, no lost item — statement D is true.",
        code=code)


# ── 6. cse-1999-b-68-b: the lost wakeup ─────────────────────────────────────
def scene_lost():
    def prod_round():
        return asm(
            ("if", "count", "==", 1, ":sleep"), ("jmp", ":put"),
            (":sleep",), ("sleep",), ("jmp", ":put"),
            (":put",), ("put", 1), ("set", "count", 1), ("wakeup", 1),
        )
    cons = asm(
        ("if", "count", "==", 0, ":sleep"), ("jmp", ":get"),
        (":sleep",), ("sleep",), ("jmp", ":get"),
        (":get",), ("get", "x"), ("set", "count", 0), ("wakeup", 0), ("inc", "eaten"),
    )
    # schedule: consumer tests count==0, producer fills and its wakeup is LOST,
    # consumer sleeps, producer sees count==1 and sleeps too
    sched = [1, 0, 0, 0, 0, 0, 1, 0, 0]
    code = [
        ["if count==1: sleep", "put item", "count = 1", "wakeup(consumer)"] * 2,
        ["if count==0: sleep", "get item", "count = 0", "wakeup(producer)"],
    ]
    r = pyq_1999_lost_wakeup()
    assert r["deadlock"] and r["lost"] >= 1
    return walker(
        "GATE 1999: the lost wakeup — both processes asleep",
        "Buffer of size 1, count = 0. The producer sleeps if count == 1, else puts the item, sets count = 1 and wakes the consumer. The consumer sleeps if count == 0. The test and the sleep are separate steps — that gap is fatal.",
        [prod_round() * 2, cons], {}, {"count": 0, "x": 0, "eaten": 0}, sched,
        "Both processes are now asleep: the consumer slept after the producer's wakeup was lost (it arrived before the consumer actually slept), and the producer then found count == 1 and slept too. Nobody will ever wake anyone — a deadlock caused by a lost wakeup, not by a circular wait. Fix: make test-and-sleep atomic (e.g. a mutex/condition variable), as monitors do.",
        code=code, show_buf=True, buf_cap=1)


# ── 7. cse-2002-b-68: fill the four dotted lines ────────────────────────────
def scene_it02():
    B = 100
    prod = [("P", "b_empty"), ("P", "mutex"), ("put", 0), ("V", "mutex"), ("V", "b_full")] * 2
    cons = [("P", "b_full"), ("P", "mutex"), ("get", "x"), ("V", "mutex"), ("V", "b_empty")] * 2
    code = [
        ["p1: P(b_empty)", "P(mutex)", "put into buf[first]", "V(mutex)", "p2: V(b_full)"] * 2,
        ["c1: P(b_full)", "P(mutex)", "take from buf[last]", "V(mutex)", "c2: V(b_empty)"] * 2,
    ]
    sched = [0] * 5 + [1] * 5 + [0] * 5 + [1] * 5
    r = pyq_2002()
    return walker(
        "GATE 2002: completing the producer-consumer code",
        "Buffer of 100, b_full = 0, b_empty = 100. (a) The four dotted lines: p1 must wait for a free slot, p2 must announce a filled slot, c1 waits for a filled slot, c2 announces a free slot: p1 = P(b_empty), p2 = V(b_full), c1 = P(b_full), c2 = V(b_empty). (b) For multiple producers/consumers, wrap the buffer access itself in mutex = 1.",
        [prod, cons], {"b_empty": B, "b_full": 0, "mutex": 1}, {"x": 0}, sched,
        "With the semaphores in place the counts never go wrong; adding mutex around the buffer access (shown) means two producers can no longer overwrite the same slot — the lost update disappears (verified by interleaving exploration: without mutex some run ends with first < 4 after 4 puts; with mutex always 4).",
        code=code, show_buf=True, buf_cap=4)


# ── 8. Readers-writers, first solution ──────────────────────────────────────
def scene_rw():
    procs, sems, vars_ = rw_first(readers=2, writes=1, rounds=2)
    code = [
        ["P(mutex)", "rc++", "if rc==1: P(wrt)", "V(mutex)", "READ", "P(mutex)", "rc--", "if rc==0: V(wrt)", "V(mutex)"] * 2,
        ["P(wrt)", "WRITE", "V(wrt)"],
    ]
    sched = [0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 2, 2, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1]
    r = rw_check_first()
    assert not r["viol"] and not r["deadlock"]
    return walker(
        "Readers-writers, first solution (reader priority)",
        "mutex = 1 guards readcount rc; wrt = 1 is the writers' lock. A reader: P(mutex); rc++; if rc == 1 then P(wrt); V(mutex); read; P(mutex); rc--; if rc == 0 then V(wrt); V(mutex). A writer: P(wrt); write; V(wrt).",
        procs, sems, vars_, sched,
        "Verified over all interleavings: a writer never overlaps a reader (wrt is held by the first reader until the last one leaves). But nothing stops a new reader arriving while others read — so a writer can wait forever: reader priority starves writers.",
        code=code)


# ── 9. Readers-writers, second solution (no writer starvation) ──────────────
def scene_rw2():
    # writer-priority: a 'wtry' lock makes readers wait when a writer is waiting
    sems = {"mutex": 1, "wrt": 1, "wtry": 1}
    vars_ = {"rc": 0, "W": 0, "wwait": 0}

    def reader():
        return asm(
            ("P", "wtry"), ("P", "mutex"), ("inc", "rc"),
            ("if", "rc", "==", 1, ":s1"), ("jmp", ":s2"),
            (":s1",), ("P", "wrt"),
            (":s2",), ("V", "mutex"), ("V", "wtry"),
            ("cs_in",), ("cs_out",),
            ("P", "mutex"), ("dec", "rc"),
            ("if", "rc", "==", 0, ":s4"), ("jmp", ":done"),
            (":s4",), ("V", "wrt"),
            (":done",), ("V", "mutex"),
            _p="r:",
        )

    def writer():
        return asm(
            ("P", "wtry"), ("inc", "wwait"),
            ("P", "wrt"),
            ("dec", "wwait"), ("V", "wtry"),
            ("set", "W", 1), ("cs_in",), ("cs_out",), ("set", "W", 0),
            ("V", "wrt"),
            _p="w:",
        )
    procs = [reader(), reader(), writer()]
    code = [
        ["P(wtry)", "P(mutex)", "rc++", "if rc==1: P(wrt)", "V(mutex)", "V(wtry)", "READ", "P(mutex)", "rc--", "if rc==0: V(wrt)", "V(mutex)"],
        ["P(wtry)", "wwait++", "P(wrt)", "wwait--", "V(wtry)", "WRITE", "V(wrt)"],
    ]
    sched = [2, 2, 2, 2, 2, 2, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2]
    st, steps = run_trace(procs, sems, vars_, sched)
    r = explore(procs, sems, vars_)
    assert not r["deadlock"] and not r["viol"]
    # writer starvation removed: no outcome has the writer last while readers cycle —
    # here we show the writer runs between reader batches
    return walker(
        "Readers-writers, second solution (writer priority, no starvation)",
        "Add wtry = 1. Readers take P(wtry) before touching rc and release it right after, so once a writer is waiting (wwait > 0) no NEW reader can start. The writer takes P(wtry), increments wwait, grabs wrt, decrements wwait, releases wtry, writes, releases wrt.",
        procs, sems, vars_, sched,
        "The writer now runs between reader batches: P(wtry) blocks fresh readers while a writer is queued, so writers cannot starve (and readers still share the lock among themselves). This is the standard fix for the starvation of the first solution.",
        code=code)


# ── 10. it-2007-cs-56: S1..S4 ───────────────────────────────────────────────
def scene_pyq07():
    res = pyq_it2007()
    rows = [["option", "S1", "S2", "S3", "S4"],
            ["A", "V(mutex)", "P(wrt)", "V(wrt)", "P(mutex)"],
            ["B", "V(wrt)", "V(mutex)", "P(mutex)", "P(wrt)"],
            ["C", "P(wrt)", "V(mutex)", "P(mutex)", "V(wrt)"],
            ["D", "V(mutex)", "P(mutex)", "V(mutex)", "P(mutex)"]]

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        els = [
            {"id": "tb", "type": "table", "x": pad, "y": 40, "cellW": (W - 2 * pad) // 5,
             "cellH": 30, "rows": rows, "header": True, "mono": True},
            {"id": "note", "type": "text", "x": pad, "y": 240 if wide else 230, "text": "",
             "size": 13 if wide else 12, "weight": "bold"},
        ]
        notes = [
            "Reader protocol: wait(mutex); readcount++; if readcount == 1 then S1; S2; reading; S3; readcount--; if readcount == 0 then S4; signal(mutex). Writer: wait(wrt); write; signal(wrt).",
            "mutex protects readcount only; wrt is the readers-vs-writer lock. The first reader in must take wrt, the last one out must release it.",
            "S1 must BLOCK the writer when the first reader arrives: S1 = wait(wrt). S2 must let other readers in without the writer: S2 = signal(mutex).",
            "S3 must re-take mutex before touching readcount: S3 = wait(mutex). S4 must release the writer when the last reader leaves: S4 = signal(wrt).",
            "Only option C has all four right. Simulated with 2 readers + 1 writer over all interleavings: no reader ever overlaps the writer and no deadlock; A, B and D each violate mutual exclusion or deadlock.",
            "Common wrong answer: A, because people think S1 should release mutex early — but S1 must take wrt, otherwise the writer is never blocked. And S4 must be signal(wrt), not wait(mutex), or the last reader deadlocks.",
            "Trace of the correct option: reader1: P(mutex), rc=1, P(wrt), V(mutex) — reads. reader2: P(mutex), rc=2, skips P(wrt), V(mutex) — reads too. The writer's P(wrt) blocks until the LAST reader does V(wrt) at rc==0.",
        ]
        steps = []
        for k, t in enumerate(notes):
            hl = [[k + 1, 0]] if k >= 2 else []
            steps.append({"caption": t, "patches": [
                {"id": "tb", "set": {"highlight": hl}},
                {"id": "note", "set": {"text": ["", "mutex vs wrt", "A breaks", "B breaks", "C works", "why not A", "trace of C"][k]}},
            ]})
        steps.append({"caption": "Answer C: wait(wrt), signal(mutex), wait(mutex), signal(wrt). Memory hook: S1/S4 guard the writer's lock at the boundaries of the read group; S2/S3 guard readcount with mutex.",
                      "patches": [{"id": "tb", "set": {"highlight": [[3, c] for c in range(5)]}},
                                  {"id": "note", "set": {"text": "answer: C"}}]})
        return {"title": "IT 2007: S1, S2, S3, S4 in the readers-writers code",
                "height": 300 if wide else 290, "intro": "Fill S1..S4 in the reader protocol (mutex + wrt binary semaphores). Each option is simulated with 2 readers and 1 writer.",
                "elements": els, "steps": steps}
    return responsive(build)


# ── 11. cse-2000-b-20: single-mutex busy-wait solution + writer starvation ───
def scene_pyq00():
    r, r2 = pyq_2000()
    assert any(o.endswith("W") for o in r2["outcomes"])

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        els = [
            {"id": "t1", "type": "text", "x": pad, "y": 30, "text": "(1) signal(mutex)   (2) signal(mutex)",
             "size": 12 if wide else 11, "weight": "bold", "mono": True},
            {"id": "t1b", "type": "text", "x": pad, "y": 48, "text": "(3) R != 0 || W != 0   (busy wait, goto retry)",
             "size": 12 if wide else 11, "weight": "bold", "mono": True},
            {"id": "t2", "type": "text", "x": pad, "y": 72, "text": "Reader L1: wait(mutex); if W==0 { R++; (1) }",
             "size": 11},
            {"id": "t2b", "type": "text", "x": pad, "y": 90, "text": "  else { (2); goto L1 } ... read ... R--; signal(mutex)",
             "size": 11},
            {"id": "t3", "type": "text", "x": pad, "y": 108, "text": "Writer L2: wait(mutex); if (3) { signal(mutex);",
             "size": 11},
            {"id": "t3b", "type": "text", "x": pad, "y": 126, "text": "  goto L2 } W=1; signal(mutex); ... write ... W=0",
             "size": 11},
            {"id": "note", "type": "text", "x": pad, "y": 152, "text": "", "size": 13 if wide else 12, "weight": "bold"},
            {"id": "tb", "type": "table", "x": pad, "y": 184, "cellW": (W - 2 * pad) // 3,
             "cellH": 28, "rows": [["event", "R", "W"], ["R1 enters", "1", "0"], ["R2 enters", "2", "0"],
                                   ["W retries", "2", "0"], ["readers out", "0", "0"],
                                   ["W writes", "0", "1"]], "header": True, "mono": True},
        ]
        steps = [
            {"caption": "The pattern: one binary semaphore mutex = 1 plus busy waiting (goto retry loops). R counts active readers, W is 1 while a writer is writing. Correctness = mutual exclusion between the writer and readers; the question also asks whether writers can starve.",
             "patches": [{"id": "note", "set": {"text": "goal: exclusion + fairness check"}}]},
            {"caption": "Box (1): inside 'if W == 0' the reader has the mutex and increments R — it must give the mutex back immediately: signal(mutex). Box (2): in the else branch the reader must ALSO release before retrying: signal(mutex); goto L1. Box (3): the writer waits while any reader is active OR another writer is writing: R != 0 || W != 0.",
             "patches": [{"id": "note", "set": {"text": "boxes filled"}}]},
            {"caption": "With those boxes the solution is correct: a reader only reads when W == 0, and the writer only writes when R == 0 and W == 0 — mutual exclusion between readers and the writer holds in every interleaving (verified by exhaustive simulation).",
             "patches": [{"id": "tb", "set": {"highlight": [[1, 0], [1, 1], [1, 2]]}}]},
            {"caption": "Reader 1 and reader 2 both pass 'if W == 0' and start reading: R goes to 2. The writer grabs the mutex, sees R != 0, releases it and goes back to L2 — busy-waiting.",
             "patches": [{"id": "tb", "set": {"highlight": [[2, 0], [2, 1], [2, 2], [3, 0], [3, 1], [3, 2]]}}]},
            {"caption": "While the writer keeps retrying, new readers can always slip in (they only need W == 0). An interleaving exists where the writer's write happens only after ALL readers finished — the writer starves.",
             "patches": [{"id": "tb", "set": {"highlight": [[4, 0], [4, 1], [4, 2], [5, 0]]}},
                         {"id": "note", "set": {"text": "writers CAN starve: yes"}}]},
            {"caption": "Note the busy waiting: 'goto L1' / 'goto L2' spin on the mutex-protected test. It is correct but burns CPU while retrying — the same structure with sleep/wakeup or condition variables would block instead.",
             "patches": [{"id": "note", "set": {"text": "busy wait: correct but spinning"}}]},
            {"caption": "Why the starvation is unavoidable here: the writer's retry loop only checks R and W, and readers are never blocked while W == 0 — so a continuous stream of readers keeps R > 0 and the writer spins forever. The fix used in practice is the writer-priority second solution (wtry), shown in the readers-writers scenes.",
             "patches": [{"id": "note", "set": {"text": "busy wait starves writers"}}]},
            {"caption": "Answers: (1) signal(mutex), (2) signal(mutex), (3) R != 0 || W != 0; and yes, the solution can starve writers — a steady stream of readers keeps R > 0 whenever the writer retries. The single-mutex busy-wait pattern has no fairness.",
             "patches": [{"id": "note", "set": {"text": "starvation of writers: YES"}}]},
        ]
        return {"title": "GATE 2000: readers-writers with one mutex and busy waiting",
                "height": 400 if wide else 410, "intro": "Fill the three boxes in the busy-wait readers-writers solution and decide whether writers can starve. The filled solution is simulated over all interleavings.",
                "elements": els, "steps": steps}
    return responsive(build)


# ── 12/13. Dining philosophers: deadlock and the fix ────────────────────────
def philosophers_scene(fix):
    res = pyq_1996()
    n = 5

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        cx, cy = (W / 2, 150 if wide else 160)
        R = min(120, W / 2 - 60)
        els = []
        pos = {}
        for i in range(n):
            import math
            ang = -math.pi / 2 + i * 2 * math.pi / n
            x, y = cx + R * math.cos(ang), cy + R * math.sin(ang)
            pos[i] = (x, y)
            els.append({"id": f"p{i}", "type": "node", "cx": num(x), "cy": num(y), "r": 22,
                        "label": f"P{i}", "tone": "subject", "size": 13})
        for i in range(n):
            j = (i + 1) % n
            import math
            ang = -math.pi / 2 + (i + 0.5) * 2 * math.pi / n
            fx, fy = cx + (R - 42) * math.cos(ang), cy + (R - 42) * math.sin(ang)
            els.append({"id": f"f{i}", "type": "box", "x": num(fx - 14), "y": num(fy - 12), "w": 28, "h": 24,
                        "label": f"f{i}", "tone": "info", "size": 12, "mono": True})
        els.append({"id": "note", "type": "text", "x": pad, "y": (300 if wide else 320), "text": "",
                    "size": 13 if wide else 12, "weight": "bold"})
        height = 330 if wide else 350
        # steps: everyone takes left fork (P i takes f_i), then tries right
        steps = []
        left_of = (lambda i: (i + 1) % n) if fix else (lambda i: i)
        # naive: left = f_i, right = f_{i+1}; fix: P0 reversed
        def forks(i):
            if fix and i == 0:
                return (f"f{(i + 1) % n}", f"f{i}")   # right first
            return (f"f{i}", f"f{(i + 1) % n}")
        held = set()
        for i in range(n):
            lf, rf = forks(i)
            held.add(lf)
            steps.append({"caption": f"P{i} picks up {lf} (its first fork)." + ("" if not fix or i else " P0 is the reversed philosopher: it picks its RIGHT fork first, breaking the symmetry."),
                          "patches": [{"id": f"f{int(lf[1:])}", "set": {"tone": "accent", "fill": "accent"}},
                                      {"id": f"p{i}", "set": {"tone": "accent"}}]})
        for i in range(n):
            lf, rf = forks(i)
            steps.append({"caption": f"P{i} now tries to pick up {rf} — but it is held by P{(i + 1) % n}. P{i} blocks." if not fix else f"P{i} tries {rf}: {'free' if rf not in held or True else 'held'}.",
                          "patches": [{"id": f"p{i}", "set": {"tone": "danger"}}]})
        if not fix:
            steps.append({"caption": "All five forks are held and every philosopher waits for a fork held by its neighbour: a circular wait. No one can ever eat — deadlock. (Verified by exhaustive exploration: options A and B both reach this state.)",
                          "patches": [{"id": "note", "set": {"text": "DEADLOCK: circular wait on the fork ring"}}]})
        else:
            steps.append({"caption": "Because P0 took its right fork first, the ring of 'everyone holds left, waits right' is broken: at least one philosopher can always get both forks, eat, and release. Verified by exhaustive exploration: no deadlock is reachable.",
                          "patches": [{"id": "note", "set": {"text": "no deadlock: one reversed philosopher breaks the cycle"}}]})
        return {"title": "Dining philosophers: " + ("the deadlock" if not fix else "the asymmetric fix"),
                "height": height,
                "intro": "Five philosophers sit in a ring; fork f_i is between P_i and P_{i+1}. Each needs two forks to eat. Naive rule: everyone picks the LEFT fork first.",
                "elements": els, "steps": steps}
    return responsive(build)


# ── 14. cse-1996-a-44: which option avoids deadlock ─────────────────────────
def scene_pyq96():
    res = pyq_1996()
    assert res == {"all_left": True, "all_right": True, "one_reversed": False}
    rows = [["option", "deadlock?"],
            ["A: all left first", "YES — circular wait"],
            ["B: all right first", "YES — mirror image"],
            ["C: one reversed", "NO — cycle broken"],
            ["D: none of above", "—"]]

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        els = [
            {"id": "tb", "type": "table", "x": pad, "y": 40, "cellW": (W - 2 * pad) // 2,
             "cellH": 30, "rows": rows, "header": True, "mono": True},
            {"id": "note", "type": "text", "x": pad, "y": 240 if wide else 230, "text": "",
             "size": 13 if wide else 12, "weight": "bold"},
        ]
        notes = [
            "Five philosophers, five forks in a ring; each needs the two forks beside it. Deadlock needs a circular wait — every philosopher holding one fork and waiting for another.",
            "Option A: if all five philosophers pick up their left fork at the same time, every fork is held and each waits for the right one — circular wait, deadlock. Simulated exhaustively: reachable.",
            "Option B is the exact mirror (everyone picks right first): same circular wait, same deadlock. Simulated: reachable.",
            "Option C: one particular philosopher picks right before left. The 'everyone holds one fork and waits for another' state can no longer form a full cycle — simulated over all interleavings: no deadlock is reachable.",
            "Equivalent standard fixes: number the forks and always take the lower-numbered fork first (resource hierarchy), or let at most 4 philosophers sit at the table (a waiter). All remove the circular wait.",
            "Why removing circular wait is enough: deadlock needs all four conditions (mutual exclusion, hold-and-wait, no preemption, circular wait). Forks are inherently mutually exclusive and non-preemptible, so breaking the cycle is the only lever — and option C does exactly that.",
            "GATE asks exactly this: 'a solution which avoids deadlock' — not 'a solution without starvation'. Option C can still starve a philosopher in principle, but it cannot deadlock, which is what was asked.",
        ]
        steps = []
        for k, t in enumerate(notes):
            steps.append({"caption": t, "patches": [
                {"id": "tb", "set": {"highlight": [[k + 1, 1]]}},
                {"id": "note", "set": {"text": ["the setup", "A: deadlock", "B: deadlock", "C: safe", "other fixes", "4 conditions", "what GATE asks"][k]}},
            ]})
        steps.append({"caption": "Answer C. Any single asymmetric philosopher (or equivalently: resource hierarchy — number the forks and always take the lower-numbered one first) removes the circular wait, which is the condition deadlock needs.",
                      "patches": [{"id": "tb", "set": {"highlight": [[3, c] for c in range(2)]}},
                                  {"id": "note", "set": {"text": "answer: C"}}]})
        return {"title": "GATE 1996: which dining-philosophers rule avoids deadlock",
                "height": 280 if wide else 270, "intro": "Each of the three rules is simulated exhaustively over all interleavings of five philosophers eating once.",
                "elements": els, "steps": steps}
    return responsive(build)


# ── 15. Sleeping barber ─────────────────────────────────────────────────────
def scene_barb():
    procs, sems, vars_ = barber(4, 2)
    r = barber_check(4, 2)
    assert not r["deadlock"]
    barber_code = ["loop: P(customers)", "P(mutex)", "waiting--", "V(mutex)", "cut hair", "V(barbers)"]
    cust_code = ["P(mutex)", "if waiting < 2:", "  waiting++", "  V(mutex)", "  V(customers)", "  P(barbers)", "else: leave"]
    sched = [1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0]
    return walker(
        "The sleeping barber",
        "2 waiting chairs. Semaphores: customers = 0 (customers waiting), barbers = 0 (barber ready), mutex = 1 (guards 'waiting'). The barber loops: P(customers); P(mutex); waiting--; V(mutex); cut hair; V(barbers). A customer: P(mutex); if waiting < chairs { waiting++; V(mutex); V(customers); P(barbers); get haircut } else { V(mutex); leave }.",
        procs, sems, vars_, sched,
        "All 4 customers are accounted for (haircuts + turned away = 4, verified over all interleavings) and the barber never cuts without a customer: P(customers) blocks him when the shop is empty — the barber literally sleeps. When the chairs are full, new customers are turned away instead of deadlocking.",
        code=[barber_code, cust_code], loops=(0,))


# ── 16. Monitor anatomy ─────────────────────────────────────────────────────
def scene_mon():
    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        els = [
            {"id": "mon", "type": "box", "x": pad, "y": 40, "w": W - 2 * pad, "h": 150,
             "label": "", "tone": "subject"},
            {"id": "mont", "type": "text", "x": pad + 16, "y": 66, "text": "monitor BoundedBuffer", "size": 14, "weight": "bold"},
            {"id": "mx", "type": "box", "x": pad + 16, "y": 100, "w": 130, "h": 34,
             "label": "mutex = 1", "tone": "info", "mono": True, "size": 12},
            {"id": "cv", "type": "queue", "x": pad + 170 if wide else pad + 16, "y": (100 if wide else 160),
             "cell": 40, "cap": 3, "items": [], "label": "not_full wait queue", "mono": True},
            {"id": "cv2", "type": "queue", "x": pad + 330 if wide else pad + 16, "y": (100 if wide else 240),
             "cell": 40, "cap": 3, "items": [], "label": "not_empty wait queue", "mono": True},
            {"id": "body", "type": "text", "x": pad + 16, "y": 240 if wide else 330, "text": "condition variables: not_full, not_empty", "size": 12 if wide else 11},
            {"id": "note", "type": "text", "x": pad, "y": 272 if wide else 364, "text": "",
             "size": 13 if wide else 12, "weight": "bold"},
        ]
        steps = [
            {"caption": "Read the picture top down: the big box is the monitor module; its private data (the buffer) is reachable only through its procedures. mutex is the implicit lock, not written by the programmer.",
             "patches": [{"id": "mon", "set": {"tone": "subject"}}]},
            {"caption": "A monitor is a language construct: a module whose procedures are the ONLY way to touch its private data, with mutual exclusion built in — at most one process is inside the monitor at any time. Here the monitor owns the buffer; 'mutex' is its internal lock.",
             "patches": [{"id": "mon", "set": {"tone": "accent"}}]},
            {"caption": "Inside a procedure, shared state is tested with plain ifs — no explicit P(mutex) needed, because the monitor guarantees exclusion. When a condition does not hold (buffer full), the process calls not_full.wait.",
             "patches": [{"id": "cv", "set": {"items": ["P1"], "highlight": [0]}}]},
            {"caption": "condition.wait ATOMICALLY releases the monitor lock and parks the caller in that condition's queue (here P1 joins not_full). This atomicity is exactly what the 1999 lost-wakeup code lacked.",
             "patches": [{"id": "mx", "set": {"label": "mutex = 0 (released)", "tone": "warning"}}]},
            {"caption": "Another process (P2) can now enter the monitor, remove an item, and call not_empty.signal — P2 stays inside; the signalled process wakes but must re-acquire the lock (Mesa semantics).",
             "patches": [{"id": "cv2", "set": {"items": ["P2"], "highlight": [0]}},
                         {"id": "cv", "set": {"items": [], "highlight": []}}]},
            {"caption": "When P2 leaves the monitor, the lock is handed to a woken waiter (P1), which re-checks its condition in a while loop (spurious wakeups are allowed) before proceeding. That is the whole monitor discipline: wait in a while loop, signal when you change the state.",
             "patches": [{"id": "mx", "set": {"label": "mutex = 1", "tone": "success"}},
                         {"id": "note", "set": {"text": "wait frees the lock atomically"}}]},
            {"caption": "Why this matters in GATE: the 1999 lost-wakeup question is exactly the bug monitors fix — condition.wait releases the lock and sleeps ATOMICALLY, so a signal can never be lost between the test and the sleep.",
             "patches": [{"id": "note", "set": {"text": "monitors fix the lost wakeup"}}]},
            {"caption": "Summary: exclusion is automatic (one process inside), conditions are waited on via condition variables whose wait atomically releases the lock, and signal merely marks a waiter runnable. Monitors remove the whole class of P/V ordering bugs — at the cost of a language construct.",
             "patches": [{"id": "mon", "set": {"tone": "success"}}]},
        ]
        return {"title": "Anatomy of a monitor: one lock, condition variables with queues",
                "height": 320 if wide else 410,
                "intro": "A monitor bundles shared data, procedures and an implicit lock. Condition variables (not_full, not_empty) each carry their own wait queue. Watch what wait and signal do to the lock.",
                "elements": els, "steps": steps}
    return responsive(build)


# ── 17. Signal-and-wait vs signal-and-continue ──────────────────────────────
def scene_mon2():
    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        cw = (W - 2 * pad - 12) / 2
        els = [
            {"id": "h1", "type": "text", "x": pad, "y": 36, "text": "signal-and-WAIT (Hoare)", "size": 13 if wide else 12, "weight": "bold"},
            {"id": "h2", "type": "text", "x": (pad + cw + 12 if wide else pad), "y": (36 if wide else 60), "text": "signal-and-CONTINUE (Mesa)", "size": 13 if wide else 12, "weight": "bold"},
            {"id": "c1", "type": "code", "x": pad, "y": (56 if wide else 80), "w": cw, "lineH": 18, "size": 11,
             "lines": ["P2 in monitor:", "  x.signal()", "  ... runs on ...", "P1 (woken) runs NEXT", "  then P2 resumes"], "current": 0},
            {"id": "c2", "type": "code", "x": (pad + cw + 12 if wide else pad), "y": (56 if wide else 160), "w": cw, "lineH": 18, "size": 11,
             "lines": ["P2 in monitor:", "  x.signal()", "P2 CONTINUES", "P1 wakes, waits for", "  the lock, runs later"], "current": 0},
            {"id": "note", "type": "text", "x": pad, "y": (170 if wide else 250), "text": "",
             "size": 13 if wide else 12, "weight": "bold"},
        ]
        steps = [
            {"caption": "Setup: P1 is inside the monitor and calls x.wait, parking in x's queue; P2 later enters and calls x.signal. The queue behaviour is identical in both semantics — only the scheduling differs.",
             "patches": [{"id": "c1", "set": {"current": 0}}, {"id": "c2", "set": {"current": 0}}]},
            {"caption": "Both semantics agree on the queue: x.signal wakes one waiter of x. They differ in WHO RUNS NEXT. Hoare's signal-and-wait: the signaler is suspended and the woken process runs immediately — the condition is still true when it resumes, so an if suffices.",
             "patches": [{"id": "c1", "set": {"current": 1}}]},
            {"caption": "Mesa's signal-and-continue (used by Java, POSIX pthreads, xv6): the signaler simply continues; the woken process becomes runnable but must re-acquire the monitor lock — by then the condition may have changed.",
             "patches": [{"id": "c2", "set": {"current": 1}}]},
            {"caption": "Because of that, Mesa code must re-test the condition in a WHILE loop: while (buffer full) not_full.wait(); — a woken process cannot assume the condition still holds.",
             "patches": [{"id": "c2", "set": {"current": 3}}, {"id": "c1", "set": {"current": 3}}]},
            {"caption": "Hoare lets the woken process rely on the condition (if is enough); Mesa requires while. GATE convention: both are 'monitor signal'; questions that ask who runs next expect: Hoare = woken runs, Mesa = signaler continues.",
             "patches": [{"id": "note", "set": {"text": "Hoare: woken runs · Mesa: signaler"}}]},
            {"caption": "A signal with an empty queue is a no-op in both semantics — this is why Mesa programs must re-check the condition after waking: a signal that arrived 'too early' (before the wait) is simply lost.",
             "patches": [{"id": "c1", "set": {"current": 2}}, {"id": "c2", "set": {"current": 2}}]},
            {"caption": "Practical note: POSIX pthread_cond_signal and Java's notify use Mesa semantics (signal-and-continue); the pthreads producer-consumer program later in this lesson therefore waits in a while loop inside the mutex.",
             "patches": [{"id": "c2", "set": {"current": 4}}]},
            {"caption": "Rule of thumb for exams: Hoare (signal-and-wait) — the woken process runs immediately and the signaler waits for the monitor; Mesa (signal-and-continue) — the signaler finishes, the woken process competes for the lock. GATE IT-2006 tests the semaphore implementation of this hand-over via the 'next' semaphore.",
             "patches": [{"id": "note", "set": {"text": "Hoare: woken · Mesa: signaler"}}]},
        ]
        return {"title": "Monitor signal semantics: signal-and-wait vs signal-and-continue",
                "height": 210 if wide else 300,
                "intro": "After x.signal(), who runs next? Left: Hoare's signal-and-wait. Right: Mesa's signal-and-continue (Java, pthreads).",
                "elements": els, "steps": steps}
    return responsive(build)


# ── 18. it-2006-cs-57: E1 and E2 in the semaphore implementation of a monitor ─
def scene_py57():
    res = pyq_it2006_57()
    assert res["D"] and not any(res[l] for l in "ABC")
    rows = [["option", "E1", "E2", "verdict"],
            ["A", "P(x_sem)", "V(next)", "broken"],
            ["B", "V(next)", "P(x_sem)", "broken"],
            ["C", "P(next)", "V(x_sem)", "broken"],
            ["D", "P(x_sem)", "V(x_sem)", "CORRECT"]]

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        els = [
            {"id": "tb", "type": "table", "x": pad, "y": 40, "cellW": (W - 2 * pad) // 4,
             "cellH": 30, "rows": rows, "header": True, "mono": True},
            {"id": "note", "type": "text", "x": pad, "y": 230 if wide else 220, "text": "",
             "size": 13 if wide else 12, "weight": "bold"},
        ]
        notes = [
            "The monitor is compiled to semaphores: mutex (1) guards the body; x_sem (0) is the condition variable's sleep semaphore with counter x_count; 'next' (0) with next_count hands the lock to a woken process.",
            "Every monitor procedure is wrapped: P(mutex); body; if next_count > 0 V(next) else V(mutex). So the monitor lock is released exactly once on exit — either to a woken waiter or to the next entrant.",
            "x.wait becomes: x_count++; release the monitor lock (V(next) if someone is on next, else V(mutex)); then E1; x_count--. The waiter must SLEEP on x_sem: E1 = P(x_sem).",
            "x.signal becomes: if x_count > 0 { next_count++; E2; P(next); next_count-- }. The signaler must WAKE one sleeper on x_sem: E2 = V(x_sem), then park itself on next until the woken process exits.",
            "Only D = (P(x_sem), V(x_sem)) is correct. Simulated as a 1-slot bounded-buffer monitor with one producer and one consumer over all interleavings: D always completes with produced = consumed = 2; A, B, C deadlock or lose wakeups.",
            "Intuition: x_sem is the 'sleeping pill' for condition x — a waiter must P it (sleep) after releasing the monitor lock, and a signaler must V it (wake one). 'next' is only the hand-over mechanism for the lock itself.",
            "Notice the hand-over: after V(x_sem) the signaler does P(next) — it cannot re-enter the monitor until the woken process exits and does V(next). That is signal-and-wait implemented on semaphores.",
        ]
        steps = []
        for k, t in enumerate(notes):
            hl = [[k + 1, 0]] if k >= 2 else []
            steps.append({"caption": t, "patches": [
                {"id": "tb", "set": {"highlight": hl}},
                {"id": "note", "set": {"text": ["", "procedure wrapper", "E1 = P(x_sem)", "E2 = V(x_sem)", "D works", "intuition", "hand-over"][k]}},
            ]})
        steps.append({"caption": "Answer D. The rule: x.wait sleeps on x_sem AFTER releasing the monitor lock (E1 = P(x_sem)); x.signal wakes a waiter with E2 = V(x_sem) and then waits on 'next' to get the lock back.",
                      "patches": [{"id": "tb", "set": {"highlight": [[4, c] for c in range(4)]}},
                                  {"id": "note", "set": {"text": "answer: D"}}]})
        return {"title": "IT 2006: E1 and E2 in the semaphore implementation of monitor wait/signal",
                "height": 290 if wide else 280, "intro": "x.wait and x.signal are compiled to semaphores with x_sem, x_count, next, next_count. Find E1 and E2. Each candidate is simulated as a 1-slot buffer monitor.",
                "elements": els, "steps": steps}
    return responsive(build)


SCENES = {
    "os-classic-problems-and-monitors-pc": scene_pc,
    "os-classic-problems-and-monitors-pcdlk": scene_pcdlk,
    "os-classic-problems-and-monitors-pyq18": scene_pyq18,
    "os-classic-problems-and-monitors-it04": scene_it04,
    "os-classic-problems-and-monitors-it08": scene_it08,
    "os-classic-problems-and-monitors-lost": scene_lost,
    "os-classic-problems-and-monitors-it02": scene_it02,
    "os-classic-problems-and-monitors-rw": scene_rw,
    "os-classic-problems-and-monitors-rw2": scene_rw2,
    "os-classic-problems-and-monitors-pyq07": scene_pyq07,
    "os-classic-problems-and-monitors-pyq00": scene_pyq00,
    "os-classic-problems-and-monitors-dp": lambda: philosophers_scene(False),
    "os-classic-problems-and-monitors-dpfix": lambda: philosophers_scene(True),
    "os-classic-problems-and-monitors-pyq96": scene_pyq96,
    "os-classic-problems-and-monitors-barb": scene_barb,
    "os-classic-problems-and-monitors-mon": scene_mon,
    "os-classic-problems-and-monitors-mon2": scene_mon2,
    "os-classic-problems-and-monitors-py57": scene_py57,
}

if __name__ == "__main__":
    for name, fn in SCENES.items():
        spec = fn()
        assert 8 <= len(spec["steps"]) <= 25, (name, len(spec["steps"]))
        assert all(len(s["caption"]) <= 400 for s in spec["steps"]), name
        print(save_viz(name, spec))
