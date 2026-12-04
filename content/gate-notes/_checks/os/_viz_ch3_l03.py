"""Scenes for OS Chapter 3, Lesson 3 (semaphores), generated from oslib_c3_03.

    python3 content/gate-notes/_checks/os/_viz_ch3_l03.py --write   # regenerate
    python3 content/gate-notes/_checks/os/_viz_ch3_l03.py           # check they are current
"""
import sys
import pathlib

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from schedlib import save_viz, fmt  # noqa: E402
from _vizkit import responsive, num  # noqa: E402
from oslib_c3_03 import (  # noqa: E402
    trace_ops, final_value, min_value_worst_order, largest_init_with_blocked_p,
    run_schedule, explore, explore_rmw, explore_parop,
)


def pname(i):
    return f"P{i + 1}"


def sem_summary(st, sem_names):
    parts = []
    for name in sem_names:
        v, q = st["sem"][name]
        parts.append(f"{name}={v}" + (f" (waiting: {', '.join(pname(j) for j in q)})" if q else ""))
    return ", ".join(parts)


# ── Generic walker: semaphore boxes + wait queues + code + output ───────────
def walk(title, intro, procs, code, sems, variables, schedule, final_caption,
         out_label="output", show_code=4, extra_boxes=()):
    st, steps = run_schedule(procs, sems, variables, schedule)
    sem_names = list(sems)
    var_names = list(variables)
    n = len(procs)

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        els = []
        # semaphore boxes across the top, wait queues under them
        sw = min(150, (W - 2 * pad - (len(sem_names) - 1) * 10) // len(sem_names))
        for k, name in enumerate(sem_names):
            x = pad + k * (sw + 10)
            els.append({"id": f"sem{k}", "type": "box", "x": x, "y": 40, "w": sw, "h": 40,
                        "label": f"{name} = {sems[name]}", "tone": "info", "size": 14, "mono": True})
            els.append({"id": f"q{k}", "type": "queue", "x": x, "y": 106, "cell": 40, "cap": 4,
                        "items": [], "label": f"{name} wait queue", "mono": True})
        top = 162
        if show_code:
            cw = (640 - 2 * 20 - (min(show_code, n) - 1) * 10) / min(show_code, n)
            for i in range(min(show_code, n)):
                els.append({"id": f"code{i}", "type": "code", "x": 20 + i * (cw + 10), "y": top,
                            "w": cw, "lineH": 17, "lines": code[i], "current": 0, "size": 11, "only": "wide"})
            top += max(len(c) for c in code[:show_code]) * 17 + 16
        else:
            top += 6
        els.append({"id": "now", "type": "text", "x": pad, "y": top + 6, "text": "", "size": 13 if wide else 12,
                    "weight": "bold"})
        els.append({"id": "out", "type": "text", "x": pad, "y": top + 32, "text": f"{out_label}: ",
                    "size": 14 if wide else 13, "mono": True})
        for j, vn in enumerate(var_names):
            els.append({"id": f"var{j}", "type": "box", "x": pad + j * 130, "y": top + 56, "w": 118, "h": 34,
                        "label": f"{vn} = {variables[vn]}", "tone": "subject", "size": 13, "mono": True})
        for j, (bid, blabel) in enumerate(extra_boxes):
            els.append({"id": bid, "type": "box", "x": pad + (len(var_names) + j) * 130, "y": top + 56,
                        "w": 118, "h": 34, "label": blabel, "tone": "muted", "size": 13})
        height = top + (110 if var_names or extra_boxes else 70)
        return {"title": title, "height": height, "intro": intro, "elements": els, "steps": walk_steps(
            steps, sem_names, var_names, n, final_caption, show_code, extra_boxes, code)}

    return responsive(build)


def walk_steps(steps, sem_names, var_names, n, final_caption, show_code, extra_boxes, code_lines=None):
    out = []
    prev = None
    for i, desc, st in steps:
        patches = []
        for k, name in enumerate(sem_names):
            v, q = st["sem"][name]
            old = prev["sem"][name] if prev else (None, None)
            tone = "accent" if (v, tuple(q)) != tuple(old) else "info"
            if v < 0:
                tone = "danger"
            patches.append({"id": f"sem{k}", "set": {"label": f"{name} = {v}", "tone": tone}})
            patches.append({"id": f"q{k}", "set": {"items": [pname(j) for j in q],
                                                   "highlight": [len(q) - 1] if q else []}})
        for j, vn in enumerate(var_names):
            patches.append({"id": f"var{j}", "set": {"label": f"{vn} = {st['var'][vn]}",
                                                      "tone": "accent" if prev and st["var"][vn] != prev["var"][vn] else "subject"}})
        patches.append({"id": "now", "set": {"text": f"{pname(i)} runs: {desc}"}})
        if any(b[0] == "cs" for b in extra_boxes):
            patches.append({"id": "cs", "set": {"label": f"in CS: {st['cs']}",
                        "tone": "danger" if st["cs"] > 1 else ("accent" if st["cs"] == 1 else "muted")}})
        if st["out"]:
            patches.append({"id": "out", "set": {"text": f"output: {st['out']}"}})
        for i2 in range(min(show_code, n)):
            patches.append({"id": f"code{i2}", "set": {"current": min(st["pc"][i2], len(code_lines[i2]) - 1)}})
        cap = f"{pname(i)} executes {desc}. Now {sem_summary(st, sem_names)}."
        if st["out"]:
            cap += f" Output so far: {st['out']}."
        out.append({"caption": cap[:400], "patches": patches})
        prev = st
    out.append({"caption": final_caption[:400], "patches": [
        {"id": "now", "set": {"text": "done"}},
    ]})
    return out


# ── 1. Anatomy of a counting semaphore ──────────────────────────────────────
def anatomy():
    ops = [("P1", "P"), ("P2", "P"), ("P3", "P"), ("P4", "P"), ("P1", "V"),
           ("P2", "V"), ("P3", "V"), ("P4", "V")]
    s, ev = trace_ops("S", 2, ops)
    assert s.value == 2 and len(s.queue) == 0

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        rows = [["proc", "op", "S", "queue"]] + [["", "", "", ""] for _ in ops]
        els = [
            {"id": "sem", "type": "box", "x": pad, "y": 40, "w": 150, "h": 52, "label": "S = 2", "tone": "info", "size": 18, "mono": True},
            {"id": "q", "type": "queue", "x": pad, "y": 126, "cell": 44, "cap": 4, "items": [], "label": "S wait queue (FIFO)", "mono": True},
            {"id": "tb", "type": "table", "x": pad + (200 if wide else 0), "y": 40, "cellW": 78 if wide else 62, "cellH": 26,
             "rows": rows, "header": True, "mono": True},
            {"id": "note", "type": "text", "x": pad, "y": 250 if wide else 240, "text": "", "size": 13 if wide else 12, "weight": "bold"},
        ]
        if not wide:
            els[2]["y"] = 210
            els[3]["y"] = 460
        steps = []
        rows = [list(r) for r in rows]
        for k, e in enumerate(ev):
            rows[k + 1] = [e["proc"], e["op"], str(e["value"]), ", ".join(e["queue"]) or "—"]
            if e["op"] == "P" and e["blocked"]:
                what = f"{e['proc']} runs P(S): S goes to {e['value']} (< 0), so {e['proc']} is BLOCKED and joins the wait queue; the CPU is given to another process."
                tone = "danger"
            elif e["op"] == "P":
                what = f"{e['proc']} runs P(S): S goes {e['value'] + 1} → {e['value']} (still ≥ 0), so {e['proc']} continues without blocking."
                tone = "accent"
            elif e["woke"]:
                what = f"{e['proc']} runs V(S): S goes {e['value'] - 1} → {e['value']} (≤ 0), so the head of the queue, {e['woke']}, is WOKEN and becomes runnable."
                tone = "success"
            else:
                what = f"{e['proc']} runs V(S): S goes {e['value'] - 1} → {e['value']}; nobody was waiting, so nobody is woken."
                tone = "accent"
            steps.append({"caption": what + f" Wait queue now: {', '.join(e['queue']) or 'empty'}.", "patches": [
                {"id": "sem", "set": {"label": f"S = {e['value']}", "tone": tone}},
                {"id": "q", "set": {"items": list(e["queue"]), "highlight": [len(e["queue"]) - 1] if e["queue"] else []}},
                {"id": "tb", "set": {"rows": [list(r) for r in rows], "highlight": [[k + 1, 1], [k + 1, 2]]}},
            ]})
        steps.append({"caption": f"Final value S = {s.value}: every P subtracts 1 and every V adds 1, and the queue is empty again. The value counts free units while ≥ 0; while < 0 its magnitude is the number of blocked processes.", "patches": [
            {"id": "note", "set": {"text": f"final S = {s.value}, queue empty"}},
            {"id": "sem", "set": {"tone": "success"}},
        ]})
        return {"title": "A counting semaphore: value plus a wait queue", "height": 310 if wide else 500,
                "intro": "Semaphore S starts at 2. Four processes run P (wait) and V (signal) operations on it. Watch the value and the FIFO wait queue: P blocks only when the value would go negative; V wakes the head of the queue when the value is ≤ 0.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 2. Binary semaphore as a mutex ──────────────────────────────────────────
def mutex_scene():
    procs = [
        [("P", "mutex"), ("cs_in",), ("print", "a"), ("cs_out",), ("V", "mutex")],
        [("P", "mutex"), ("cs_in",), ("print", "b"), ("cs_out",), ("V", "mutex")],
        [("P", "mutex"), ("cs_in",), ("print", "c"), ("cs_out",), ("V", "mutex")],
    ]
    code = [
        ["P(mutex)", "critical section", "print 'a'", "leave CS", "V(mutex)"],
        ["P(mutex)", "critical section", "print 'b'", "leave CS", "V(mutex)"],
        ["P(mutex)", "critical section", "print 'c'", "leave CS", "V(mutex)"],
    ]
    sched = [0, 0, 0, 1, 2, 0, 0, 1, 1, 1, 2, 2, 2]
    return walk("Mutual exclusion with a binary semaphore (mutex = 1)",
                "Three processes each run P(mutex); critical section; V(mutex). mutex starts at 1. Only one can be inside at a time: the others block in the wait queue.",
                procs, code, {"mutex": 1}, {}, sched,
                "Exactly one process was inside the critical section at any moment (the 'a', 'b', 'c' prints never overlap). V(mutex) woke the longest-waiting process each time. With mutex initialised to 1 the semaphore is a lock: P locks, V unlocks.",
                extra_boxes=[("cs", "in CS: 0")])


# ── 3. Busy-waiting vs blocking ─────────────────────────────────────────────
def spin_block():
    spin_code = ["P(s):", "  while s <= 0:", "    spin (busy wait)", "  s = s - 1"]
    block_code = ["P(s):", "  s = s - 1", "  if s < 0:", "    block self (sleep)", "    yield CPU"]
    s, ev = trace_ops("s", 0, [("P1", "P"), ("P2", "P"), ("P1", "V"), ("P1", "V")])
    assert ev[0]["value"] == -1 and ev[0]["blocked"]

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        cw = (W - 2 * pad - 10) / 2
        els = [
            {"id": "tspin", "type": "text", "x": pad, "y": 32, "text": "busy-waiting P (spinlock)", "size": 12, "weight": "bold"},
            {"id": "cspin", "type": "code", "x": pad, "y": 44, "w": cw, "lineH": 20, "lines": spin_code, "current": 0, "size": 12},
            {"id": "cblock", "type": "code", "x": (pad if not wide else pad + cw + 10), "y": (168 if not wide else 44),
             "w": cw, "lineH": 20, "lines": block_code, "current": 0, "size": 12},
            {"id": "tblock", "type": "text", "x": (pad if not wide else pad + cw + 10), "y": (156 if not wide else 32),
             "text": "blocking P (sleep/wakeup)", "size": 12, "weight": "bold"},
            {"id": "sem", "type": "box", "x": pad, "y": 160 if wide else 300, "w": 120, "h": 40, "label": "s = 0", "tone": "info", "size": 15, "mono": True},
            {"id": "q", "type": "queue", "x": pad, "y": 216 if wide else 356, "cell": 40, "cap": 3, "items": [], "label": "wait queue", "mono": True},
            {"id": "cpu", "type": "box", "x": pad + 150 if wide else pad, "y": 160 if wide else 440, "w": 170, "h": 40,
             "label": "CPU: P2 running", "tone": "accent", "size": 12},
            {"id": "note", "type": "text", "x": pad, "y": 300 if wide else 510, "text": "", "size": 13 if wide else 12, "weight": "bold"},
        ]
        steps = [
            {"caption": "s = 0 and P1 calls P(s). Two implementations are possible. Busy-waiting (left): P1 tests s in a loop — but s cannot change while P1 holds the CPU, so on a single CPU this spins forever.",
             "patches": [{"id": "cspin", "set": {"current": 1, "marks": [1]}}, {"id": "cpu", "set": {"label": "CPU: P1 spinning", "tone": "danger"}}]},
            {"caption": "The busy-waiting P keeps looping on 'while s <= 0' — the CPU does nothing but re-read s. This is a spinlock: correct only with special hardware support and on multi-CPU systems, never with plain loads on one CPU.",
             "patches": [{"id": "cspin", "set": {"current": 2}}]},
            {"caption": "The blocking P (right) instead does s = s − 1 first: s becomes −1. Because the result is negative, P1 knows somebody holds the resource.",
             "patches": [{"id": "cblock", "set": {"current": 1}}, {"id": "sem", "set": {"label": "s = -1", "tone": "danger"}}]},
            {"caption": "P1 then blocks itself: it is put in the semaphore's wait queue and the CPU is yielded, so P2 can run. s = −1 now means 'one process is blocked'.",
             "patches": [{"id": "cblock", "set": {"current": 3}}, {"id": "q", "set": {"items": ["P1"], "highlight": [0]}},
                         {"id": "cpu", "set": {"label": "CPU: P2 running", "tone": "accent"}}]},
            {"caption": "P2 also calls P(s): s goes to −2 and P2 sleeps behind P1 in the FIFO queue. The CPU stays free for other work — this is why real kernels block instead of spinning.",
             "patches": [{"id": "cblock", "set": {"current": 1}}, {"id": "sem", "set": {"label": "s = -2"}},
                         {"id": "q", "set": {"items": ["P1", "P2"], "highlight": [1]}}]},
            {"caption": "Later someone runs V(s): s goes from −2 to −1, which is still ≤ 0, so the head of the queue, P1, is woken and becomes runnable.",
             "patches": [{"id": "sem", "set": {"label": "s = -1", "tone": "warning"}}, {"id": "q", "set": {"items": ["P2"], "highlight": [0]}}]},
            {"caption": "A second V(s) raises s to 0 and wakes P2 as well. Queue empty, s = 0: every P has been matched by a V and both processes are runnable again.",
             "patches": [{"id": "sem", "set": {"label": "s = 0", "tone": "success"}}, {"id": "q", "set": {"items": [], "highlight": []}}]},
            {"caption": "Summary: busy-waiting burns the CPU testing a variable that cannot change; blocking parks the caller in the wait queue and frees the CPU. That is the whole difference between a spinlock and a real semaphore.",
             "patches": [{"id": "note", "set": {"text": "blocking: the CPU is never wasted spinning"}}]},
        ]
        return {"title": "Busy-waiting vs blocking: what P(s) does when s ≤ 0", "height": 350 if wide else 550,
                "intro": "Two implementations of P(s) when s = 0. Left: spin in a loop (busy-waiting) — the CPU is wasted and on one CPU nobody can ever change s. Right: decrement, and if the result is negative, put the caller to sleep in the wait queue and yield the CPU.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 4. Ordering two processes with a semaphore ──────────────────────────────
def ordering():
    procs = [
        [("print", "A"), ("V", "s"), ("print", "A"), ("V", "s")],
        [("P", "s"), ("print", "B"), ("P", "s"), ("print", "B")],
    ]
    code = [["print 'A'", "V(s)", "print 'A'", "V(s)"], ["P(s)", "print 'B'", "P(s)", "print 'B'"]]
    sched = [1, 0, 0, 1, 1, 0, 0, 1]
    return walk("Ordering: P2 must wait for P1's signal",
                "Semaphore s starts at 0. P1 prints 'A' then signals V(s). P2 starts with P(s): with s = 0 it blocks, so 'B' can only be printed after P1's V(s).",
                procs, code, {"s": 0}, {}, sched,
                "Output is always ABAB: each P(s) with s = 0 blocked P2 until P1 ran V(s). A semaphore initialised to 0 is the standard 'wait for an event' flag; initialised to 1 it is a lock.")


# ── 5. Tracing values: chart of S over a P/V sequence ───────────────────────
def value_trace(init, ops, title, intro, final_caption, max_show=15):
    s, ev = trace_ops("S", init, ops)
    shown = ev[:max_show]
    rest = len(ev) - len(shown)

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        rows = [["#", "proc", "op", "S after"]] + [[str(k + 1), "", "", ""] for k in range(len(ev))]
        H = max(600, 260 + len(rows) * 24 + 54)
        els = [
            {"id": "ch", "type": "chart", "x": pad, "y": 40, "w": W - 2 * pad - (150 if wide else 0), "h": 200,
             "bars": [{"label": str(k + 1), "value": 0} for k in range(len(shown))], "max": max(1, init, max((e["value"] for e in shown), default=1)),
             "label": f"S after each operation (init {init})"},
            {"id": "tb", "type": "table", "x": pad, "y": 260,
             "cellW": 64 if wide else 58, "cellH": 24, "rows": rows, "header": True, "mono": True},
            {"id": "note", "type": "text", "x": pad, "y": H - 40, "text": "", "size": 13, "weight": "bold"},
        ]
        steps = []
        rows = [list(r) for r in rows]
        for k, e in enumerate(shown):
            rows[k + 1] = [str(k + 1), e["proc"], e["op"], str(e["value"])]
            tone = "danger" if e["value"] < 0 else ("warning" if e["op"] == "V" and e["woke"] else "info")
            cap = (f"{e['proc']} runs {e['op']}(S): S = {e['value']}. " +
                   ("Blocked — joins the wait queue." if e["blocked"] else
                    (f"Wakes {e['woke']}." if e["woke"] else "Nobody waiting.")))
            steps.append({"caption": cap, "patches": [
                {"id": "ch", "set": {"bars": [{"label": str(j + 1), "value": max(0, shown[j]["value"]) if j <= k else 0,
                                               "tone": tone if j == k else "info"} for j in range(len(shown))]}},
                {"id": "tb", "set": {"rows": [list(r) for r in rows], "highlight": [[k + 1, 2], [k + 1, 3]]}},
            ]})
        if rest:
            steps.append({"caption": f"…the remaining {rest} operations run the same way: each P subtracts 1, each V adds 1.",
                          "patches": [{"id": "tb", "set": {"rows": [list(r) for r in rows]}}]})
        steps.append({"caption": final_caption, "patches": [
            {"id": "ch", "set": {"bars": [{"label": str(j + 1), "value": max(0, shown[j]["value"]), "tone": "success" if j == len(shown) - 1 else "info"} for j in range(len(shown))]}},
            {"id": "note", "set": {"text": f"final S = {s.value}"}},
        ]})
        return {"title": title, "height": H, "intro": intro, "elements": els, "steps": steps}

    return responsive(build)


def pyq_1998():
    ops = [("P1", "P")] * 6 + [("P1", "V")] * 4
    s, _ = trace_ops("S", 10, ops)
    assert s.value == 8
    return value_trace(10, ops, "GATE 1998: counting semaphore, 6 P then 4 V",
                       "A counting semaphore starts at 10. Six P (wait) operations and then four V (signal) operations complete on it. Each P subtracts 1, each V adds 1 — the order does not matter for the final value.",
                       "Final value S = 10 − 6 + 4 = 8 — option B. (GATE 1998-a-31.)")


def phase_trace(init, ops, title, intro, final_caption, extra=()):
    """Long runs of P and V, taught in phases: a phase ends where S crosses 0
    (P starts blocking, or V stops waking someone)."""
    s, ev = trace_ops("S", init, ops)
    phases = []
    for k, e in enumerate(ev):
        kind = (e["op"], bool(e["blocked"]), bool(e["woke"]))
        if phases and phases[-1]["kind"] == kind:
            phases[-1]["end"] = k + 1
            phases[-1]["value"] = e["value"]
            phases[-1]["n"] += 1
        else:
            phases.append({"kind": kind, "start": k + 1, "end": k + 1, "n": 1, "value": e["value"], "op": e["op"]})
    for ph in phases:
        op, blocked, woke = ph["kind"]
        ph["what"] = ("blocks" if blocked else "wakes 1") if (blocked or woke) else "no wait"

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        rows = [["ops", "what", "S after", "waiting"]] + [["", "", "", ""] for _ in phases]
        cw = 120 if wide else (W - 2 * pad) // 4
        els = [
            {"id": "ch", "type": "chart", "x": pad, "y": 40, "w": W - 2 * pad, "h": 180,
             "bars": [{"label": f"{ph['op']}×{ph['n']}", "value": 0} for ph in phases],
             "max": max(init, max(abs(ph["value"]) for ph in phases)),
             "label": f"|S| after each phase (start {init})"},
            {"id": "tb", "type": "table", "x": pad, "y": 250, "cellW": cw, "cellH": 30, "rows": rows, "header": True, "mono": True},
            {"id": "note", "type": "text", "x": pad, "y": 250 + 30 * len(rows) + 34, "text": "", "size": 14, "weight": "bold"},
        ]
        H = 250 + 30 * len(rows) + 70
        steps = [{"caption": f"Start: S = {init}, nobody waiting. Each P will subtract 1 and each V add 1.",
                  "patches": [{"id": "note", "set": {"text": f"S = {init}", "tone": "info"}}]}]
        before = init
        for i, ph in enumerate(phases):
            op, blocked, woke = ph["kind"]
            v = ph["value"]
            rows[i + 1] = [f"{ph['op']} {ph['start']}–{ph['end']}" if ph["n"] > 1 else f"{ph['op']} {ph['start']}",
                           ph["what"], str(v), str(max(0, -v))]
            if op == "P" and not blocked:
                cap = f"{ph['n']} P operations: S falls from {before} to {v}. S stays ≥ 0, so nobody waits."
            elif op == "P":
                cap = f"{ph['n']} more P operations: S goes from {before} to {v}. Every one of them blocks — a negative S counts the waiting processes ({-v} now)."
            elif woke:
                cap = f"{ph['n']} V operations: S rises from {before} to {v}, and each V wakes one waiting process ({max(0, -v)} still waiting)."
            else:
                cap = f"{ph['n']} V operations with nobody waiting: S rises from {before} to {v}."
            tone = "danger" if v < 0 else "info"
            steps.append({"caption": cap, "patches": [
                {"id": "ch", "set": {"bars": [{"label": f"{q['op']}×{q['n']}", "value": abs(q["value"]) if j <= i else 0,
                                               "tone": ("danger" if q["value"] < 0 else "info") if j <= i else "info"}
                                              for j, q in enumerate(phases)]}},
                {"id": "tb", "set": {"rows": [list(r) for r in rows], "highlight": [[i + 1, 2], [i + 1, 3]]}},
            ]})
            before = v
        for cap, note in extra:
            steps.append({"caption": cap, "patches": [{"id": "note", "set": {"text": note, "tone": "info"}}]})
        steps.append({"caption": final_caption, "patches": [
            {"id": "ch", "set": {"bars": [{"label": f"{q['op']}×{q['n']}", "value": abs(q["value"]),
                                           "tone": "success" if j == len(phases) - 1 else ("danger" if q["value"] < 0 else "info")}
                                          for j, q in enumerate(phases)]}},
            {"id": "note", "set": {"text": f"final S = {s.value}", "tone": "success"}},
        ]})
        return {"title": title, "height": H, "intro": intro, "elements": els, "steps": steps}

    return responsive(build)


def pyq_1992():
    ops = [("X", "P")] * 20 + [("X", "V")] * 15
    s, _ = trace_ops("S", 7, ops)
    assert s.value == 2
    alt, _ = trace_ops("S", 7, [("X", "V")] * 15 + [("X", "P")] * 20)
    assert alt.value == s.value
    extra = [("Count instead of tracing: every P is −1 and every V is +1, so S = 7 − 20 + 15, whatever the order.",
              "S = 7 − 20 + 15"),
             (f"Check with another order: all 15 V first takes S to 22, then 20 P bring it to {alt.value}. Nobody ever blocks this time — the order decides WHO waits, never the final value.",
              f"V first: 22 → {alt.value}, no waiting")]
    return phase_trace(7, ops, "GATE 1992: value 7, then 20 P and 15 V",
                       "At some instant a counting semaphore holds 7. Then 20 P operations and 15 V operations are completed on it. P and V only ever subtract or add 1, so the final value depends on the counts alone. We follow it in phases: a red bar is a negative S, whose size is the number of processes waiting.",
                       "Final value S = 7 − 20 + 15 = 2 — option B. (GATE 1992-a-2-x.)", extra)


# ── 6. GATE 2016-2-49: largest initial value with a blocked P ───────────────
def pyq_2016():
    n_p, n_v = 20, 12
    best = largest_init_with_blocked_p(n_p, n_v)
    assert best == 7
    rows_vals = []
    for k in range(4, 11):
        rows_vals.append((k, k + n_v - n_p, "blocked" if k + n_v - n_p < 0 else "no block"))

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        rows = [["init S", "min S", "blocked?"]] + [[str(k), str(m), w] for k, m, w in rows_vals]
        els = [
            {"id": "tb", "type": "table", "x": pad, "y": 44, "cellW": 150 if wide else 96, "cellH": 28, "rows": rows, "header": True, "mono": True},
            {"id": "note", "type": "text", "x": pad, "y": 300 if wide else 310, "text": "", "size": 14 if wide else 12, "weight": "bold"},
            {"id": "exp", "type": "text", "x": pad, "y": 340 if wide else 350, "text": "", "size": 13 if wide else 12},
        ]
        steps = []
        for i, (k, m, w) in enumerate(rows_vals):
            bad = m < 0
            steps.append({"caption": f"Initial S = {k}. Even in the kindest order (all {n_v} V operations first), S reaches {k} + {n_v} − {n_p} = {m}. " +
                        ("Negative, so some P(S) must block — this initial value guarantees a blocked P." if bad else "Non-negative, so no P is ever forced to block."),
                        "patches": [{"id": "tb", "set": {"highlight": [[i + 1, 1], [i + 1, 2]],
                                                        "rows": [[c if j != i + 1 else [c[0], c[1], c[2]] for j, c in enumerate(r)] for r in [rows]][0] if False else rows}},
                                    {"id": "note", "set": {"text": f"init {k}: min S = {m} -> {'blocked' if bad else 'free'}"}},
                                    {"id": "exp", "set": {"text": f"{'✓' if bad else '✗'} S + 12 − 20 = {m}"}}]})
        steps.append({"caption": f"The largest initial value with a guaranteed blocked P is {best}: S + 12 − 20 < 0 requires S ≤ 7. Answer: 7. (GATE 2016-2-cs-49.)",
                      "patches": [{"id": "note", "set": {"text": f"answer: {best}"}}]})
        return {"title": "GATE 2016: largest initial S so that some P(S) stays blocked", "height": 400,
                "intro": f"20 P(S) and 12 V(S) operations are issued in some order. For at least one P to remain blocked in every order, even the best order (all V first) must drive S negative. Try each initial value.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 7. GATE 1997-a-48: P10 uses V instead of P ──────────────────────────────
def pyq_1997():
    # display: 3 well-behaved + P10 with V; the full 9+1 model gives max 10 (checked in the check script)
    procs = [
        [("P", "mutex"), ("cs_in",), ("cs_out",), ("V", "mutex")],
        [("P", "mutex"), ("cs_in",), ("cs_out",), ("V", "mutex")],
        [("P", "mutex"), ("cs_in",), ("cs_out",), ("V", "mutex")],
        [("V", "mutex"), ("cs_in",), ("cs_out",), ("V", "mutex")] * 3,
    ]
    code = [
        ["P(mutex)", "critical section", "V(mutex)"],
        ["P(mutex)", "critical section", "V(mutex)"],
        ["P(mutex)", "critical section", "V(mutex)"],
        ["V(mutex) wrong!", "critical section", "V(mutex)"],
    ]
    sched = [3, 0, 1, 2, 3, 3, 0, 1, 2, 3, 3, 0, 1, 2]
    return walk("GATE 1997: what if one process runs V(mutex) instead of P(mutex)?",
                "mutex starts at 1. P1–P3 do P(mutex); CS; V(mutex) — but P4's code mistakenly has V(mutex) where P(mutex) should be. V never blocks and only increases mutex, so P4 always enters, and each of its V's lets another process in too.",
                procs, code, {"mutex": 1}, {}, sched,
                "mutex grows without bound and every process can be inside the critical section at once — with 9 well-behaved processes plus P10 the maximum is 10, so the answer is 'none of the above' (option D). (GATE 1997-a-48.)",
                extra_boxes=[("cs", "in CS: 0")])


# ── 8. GATE 2003-cs-80: output 0011… ────────────────────────────────────────
def pyq_2003():
    procs = [
        [("P", "S"), ("print", "0"), ("print", "0"), ("V", "T")] * 3,
        [("P", "T"), ("print", "1"), ("print", "1"), ("V", "S")] * 3,
    ]
    code = [
        ["W: P(S)", "print '0'", "print '0'", "X: V(T)"],
        ["Y: P(T)", "print '1'", "print '1'", "Z: V(S)"],
    ]
    sched = [0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1]
    return walk("GATE 2003: which semaphores give 00110011…?",
                "Process P prints '0','0' between points W and X; Q prints '1','1' between Y and Z. Option B: P(S) at W, V(T) at X, P(T) at Y, V(S) at Z, with S = 1 and T = 0. We run exactly that.",
                procs, code, {"S": 1, "T": 0}, {}, sched,
                "Output is 001100110011…: P starts (S = 1), signals T at X; Q waits on T, prints '11', signals S; and so on — strict alternation, which is option B. (GATE 2003-cs-80.)")


# ── 9. GATE 2010-cs-45: how many times does P0 print? ───────────────────────
def pyq_2010():
    procs = [
        [("P", "S0"), ("print", "0"), ("V", "S1"), ("V", "S2")] * 3,
        [("P", "S1"), ("V", "S0")],
        [("P", "S2"), ("V", "S0")],
    ]
    code = [
        ["wait(S0)", "print '0'", "signal(S1)", "signal(S2)"],
        ["wait(S1)", "signal(S0)"],
        ["wait(S2)", "signal(S0)"],
    ]
    sched = [0, 0, 0, 0, 1, 1, 2, 2, 0, 0, 0, 0, 0, 0, 0, 0]
    return walk("GATE 2010: how many times does P0 print '0'?",
                "S0 = 1, S1 = S2 = 0. P0 loops: wait(S0), print '0', signal(S1), signal(S2). P1: wait(S1), signal(S0) — once. P2: wait(S2), signal(S0) — once.",
                procs, code, {"S0": 1, "S1": 0, "S2": 0}, {}, sched,
                "S0 is released three times in total (its initial 1, plus one V(S0) from P1 and one from P2), so P0 prints '0' exactly 3 times — 'at least twice', option A. (GATE 2010-cs-45.)")


# ── 10. GATE 2022-cs-9: initialise for BCABCABCA… ─────────────────────────
def pyq_2022():
    procs = [
        [("P", "S3"), ("print", "C"), ("V", "S2")] * 3,
        [("P", "S1"), ("print", "B"), ("V", "S3")] * 3,
        [("P", "S2"), ("print", "A"), ("V", "S1")] * 3,
    ]
    code = [
        ["wait(S3)", "print 'C'", "signal(S2)"],
        ["wait(S1)", "print 'B'", "signal(S3)"],
        ["wait(S2)", "print 'A'", "signal(S1)"],
    ]
    sched = [1, 1, 1, 1, 0, 0, 0, 0, 2, 2, 2, 2, 1, 1, 1, 1, 0, 0, 0, 0, 2, 2, 2, 2]
    return walk("GATE 2022: semaphores that print BCABCABCA…",
                "T1 waits S3, prints C, signals S2. T2 waits S1, prints B, signals S3. T3 waits S2, prints A, signals S1. To start with B we need S1 = 1; then C needs S3 and A needs S2 to be signalled first, so S2 = S3 = 0 — option C.",
                procs, code, {"S1": 1, "S2": 0, "S3": 0}, {}, sched,
                "Output: BCABCABCA… — T2 (B) goes first because S1 = 1, signals S3 for T1 (C), which signals S2 for T3 (A), which signals S1 again. Answer: S1 = 1, S2 = 0, S3 = 0 (option C). (GATE 2022-cs-9.)")


# ── 11. GATE 2006-cs-78/79: barrier reused in succession ────────────────────
def barrier_ops(times):
    ops = []
    for _ in range(times):
        b = len(ops)
        ops += [("P", "S"), ("inc", "arrived"), ("V", "S"), ("if", "arrived", "!=", 3, b + 3),
                ("P", "S"), ("inc", "left"), ("if", "left", "==", 3, b + 8), ("jmp", b + 10),
                ("set0", "arrived"), ("set0", "left"), ("V", "S")]
    return ops


def pyq_2006():
    procs = [barrier_ops(2) for _ in range(3)]
    code = [["P(S)", "arrived++", "V(S)", "while arrived!=3", "P(S)", "left++",
             "if left==3 reset", "V(S)", "— second call —"] + ["..."] * 3]
    # witness schedule for the deadlock: P1,P2 arrive (barrier 1); P1,P2 pass spin, left=1,2;
    # P1,P2 re-enter barrier 2 (arrived 4,5, spin); P3 left=3 resets arrived=0; P3 barrier2 arrived=1; all spin
    sched = [0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2,  # barrier1 arrivals, all pass spin
             0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1,  # P1,P2 left=1,2 then re-enter barrier2 arrived=4,5 spin
             2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,  # P3: left=3 -> reset arrived=0; barrier2 arrived=1, spin
             ]
    return walk("GATE 2006: a barrier used twice in a row can deadlock",
                "Three processes call the barrier (lines 1–11) twice in immediate succession. S = 1, arrived = left = 0. Follow the counters: the second call's arrivals race with the first call's reset.",
                procs, code, {"S": 1}, {"arrived": 0, "left": 0}, sched,
                "Deadlock: arrived ends at 1 while all three processes spin in 'while arrived != 3' — the reset from the first barrier wiped the second barrier's arrivals. Reusing the barrier in immediate succession can deadlock (option B of 2006-cs-78); waiting for arrived == 0 before re-entering fixes it (2006-cs-79).",
                out_label="log", show_code=1)


# ── 12. GATE 2008-cs-63: counting semaphore from two binary ones ────────────
def pyq_2008():
    def P_s():
        return [("P", "xb"), ("dec", "s"), ("if", "s", "<", 0, 5), ("V", "xb"), ("jmp", 7), ("V", "xb"), ("P", "yb")]

    def V_s():
        return [("P", "xb"), ("inc", "s"), ("if", "s", "<=", 0, 5), ("V", "xb"), ("jmp", 7), ("V", "yb"), ("V", "xb")]
    procs = [P_s(), P_s(), V_s() + V_s()]
    code = [
        ["Pb(xb)", "s = s-1", "if s<0:", "  Vb(xb)", "  Pb(yb)", "else Vb(xb)"],
        ["Pb(xb)", "s = s-1", "if s<0:", "  Vb(xb)", "  Pb(yb)", "else Vb(xb)"],
        ["Pb(xb)", "s = s+1", "if s<=0: Vb(yb)", "Vb(xb)"],
    ]
    sched = [0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 0, 2, 2, 2, 2, 2, 2, 2, 1]
    return walk("GATE 2008: build a counting semaphore from two binary ones",
                "P(s): Pb(xb); s−−; if s < 0 { Vb(xb); Pb(yb); } else Vb(xb).  V(s): Pb(xb); s++; if s ≤ 0 Vb(yb); Vb(xb).  xb guards the counter s; yb is the 'someone is waiting' flag. What initial values?",
                procs, code, {"xb": 1, "yb": 0}, {"s": 0}, sched,
                "xb must start at 1 (unlocked) so the first Pb(xb) succeeds, and yb at 0 (locked) so a P that finds s < 0 sleeps on Pb(yb) until a V signals it: initial values 1 and 0 — option C. (GATE 2008-cs-63.)")


# ── 13. GATE 2014-2-cs-31: deadlock when the consumer holds s ────────────────
def pyq_2014():
    cons = [("nop",), ("P", "s"), ("P", "n"), ("cs_in",), ("cs_out",), ("V", "s")]
    code = [
        ["produce()", "wait(s)", "addToBuffer()", "signal(s)", "signal(n)"],
        ["wait to consume", "wait(s)", "wait(n) <- blocks", "removeFromBuffer()", "signal(s)", "consume()"],
    ]
    prod = [("nop",), ("nop",), ("nop",), ("P", "s"), ("cs_in",), ("cs_out",), ("V", "s"), ("V", "n")]
    procs = [prod, cons]
    sched = [0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0]  # producer produces 3x; consumer takes s then blocks on n; producer blocks on s
    return walk("GATE 2014: consumer waits on n while holding s",
                "Producer: produce; wait(s); add; signal(s); signal(n). Consumer: wait(s); wait(n); remove; signal(s). Buffer empty at the start, so n = 0, s = 1. Let the consumer go first.",
                procs, code, {"s": 1, "n": 0}, {}, sched,
                "Deadlock: the consumer holds s and blocks on n (n = 0); the producer then blocks on s forever. Option C. The fix is to take the locks in the opposite order in the consumer: wait(n) before wait(s). (GATE 2014-2-cs-31.)",
                extra_boxes=[("cs", "in buffer op: 0")])


# ── 14. GATE 2024-2-cs-36: two threads, s1 and s2 ───────────────────────────
def pyq_2024():
    T1 = [("P", "s1"), ("rmw", "x", 1), ("printv", "x"), ("P", "s2"), ("V", "s1")]
    T2 = [("P", "s1"), ("rmw", "x", 1), ("printv", "x"), ("V", "s2"), ("V", "s1")]
    code = [
        ["wait(s1)", "x = x+1", "print(x)", "wait(s2)", "signal(s1)"],
        ["wait(s1)", "x = x+1", "print(x)", "signal(s2)", "signal(s1)"],
    ]
    sched = [1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0]  # T2 first: prints 1, signals s2; T1 prints 2
    return walk("GATE 2024: which outcomes are possible?",
                "s1 = 1, s2 = 0, x = 0. T1: wait(s1); x++; print(x); wait(s2); signal(s1). T2: wait(s1); x++; print(x); signal(s2); signal(s1). Run T2 first.",
                [T1, T2], code, {"s1": 1, "s2": 0}, {"x": 0}, sched,
                "T2 prints 1 then signals s2, so T1 runs, prints 2 and completes — outcome '12' (option B). If T1 goes first it prints 1 and blocks on s2 forever while holding s1, so T2 never runs — deadlock with T1's '1' printed (option C). Options A and D are impossible. (GATE 2024-2-cs-36.)")


# ── 15. GATE 2013-cs-34: counting semaphore S = 2, max x ────────────────────
def pyq_2013():
    procs = [
        [("P", "S"), ("rmw", "x", 1), ("V", "S")],
        [("P", "S"), ("rmw", "x", 1), ("V", "S")],
        [("P", "S"), ("rmw", "x", -2), ("V", "S")],
        [("P", "S"), ("rmw", "x", -2), ("V", "S")],
    ]
    code = [
        ["P(S)", "x = x+1", "V(S)"],
        ["P(S)", "x = x+1", "V(S)"],
        ["P(S)", "x = x-2", "V(S)"],
        ["P(S)", "x = x-2", "V(S)"],
    ]
    # W and X both inside together: x reaches 2
    sched = [0, 0, 0, 1, 1, 1, 0, 0, 1, 1]
    return walk("GATE 2013: maximum possible value of x with S = 2",
                "W and X each do P(S); x = x+1 (non-atomic); V(S). Y and Z do the same with x−2. S starts at 2, so two processes can be inside at once. Let W and X both in.",
                procs, code, {"S": 2}, {"x": 0}, sched,
                "W and X are both inside (S = 2 allows it): x goes 0 → 1 → 2. The decrements can only lower it. Maximum possible x = 2 — option D. (GATE 2013-cs-34.)")


# ── 16. GATE 2023-cs-28: minimum V2 with a counting semaphore s = 2 ─────────
def pyq_2023():
    procs = [
        [("P", "s"), ("rmw", "X", 1), ("V", "s")],
        [("P", "s"), ("rmw", "X", 1), ("V", "s")],
        [("P", "s"), ("rmw", "X", -1), ("V", "s")],
    ]
    code = [
        ["wait(s)", "X = X+1", "signal(s)"],
        ["wait(s)", "X = X+1", "signal(s)"],
        ["wait(s)", "X = X-1", "signal(s)"],
    ]
    # two increments read the same X and one is lost: X=10 -> both read 10 -> 11 (lost one)
    sched = [0, 0, 1, 1, 0, 1, 2, 2, 2]
    return walk("GATE 2023: lost update with a counting semaphore s = 2",
                "X starts at 10. Two threads increment (X = X+1, not atomic) and one decrements, each guarded by wait(s)/signal(s) with s = 2 — so two threads can be inside together and overwrite each other's update.",
                procs, code, {"s": 2}, {"X": 10}, sched,
                "Both incrementing threads read X = 10 and both write 11: one increment is lost. With s = 2 the final X can go as low as 7 (binary s = 1 serialises everything: exactly 12). Minimum V1, V2 = 12, 7 — option C. (GATE 2023-cs-28.)")


# ── 17. GATE 2020-cs-34: a barrier from two semaphores ─────────────────────
def pyq_2020():
    n = 3
    procs = [[("P", "a"), ("inc", "count"), ("if", "count", "==", n, 4), ("jmp", 5), ("V", "b"),
              ("V", "a"), ("P", "b"), ("V", "b"), ("print", "Q")] for _ in range(n)]
    code = [["wait(a)", "count++", "if count==n signal(b)", "signal(a)", "wait(b)", "signal(b)", "CODE SECTION Q"]]
    sched = [0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2]
    return walk("GATE 2020: a barrier built from two semaphores",
                "n = 3 processes run: wait(a); count++; if count==n signal(b); signal(a); wait(b); signal(b); then CODE SECTION Q. a = 1, b = 0, count = 0. P1 and P2 arrive first.",
                procs, code, {"a": 1, "b": 0}, {"count": 0}, sched,
                "P1 and P2 block at wait(b) — b is only signalled when count reaches n = 3, which happens when P3 arrives. So no process enters SECTION Q before every process finished SECTION P: option A. (GATE 2020-cs-34.)", show_code=1)


# ── 18. GATE 2026-2-cs-41: possible output patterns ─────────────────────────
def pyq_2026():
    def p26():
        return [("P", "A"), ("print", "*"), ("inc", "X"), ("if", "X", "==", 2, 5), ("jmp", 7),
                ("print", "$"), ("V", "B"), ("V", "A"), ("P", "B"), ("print", "#"), ("V", "B")]
    procs = [p26() for _ in range(3)]
    code = [["wait(A)", "print '*'", "X = X+1", "if X==2 {", "  print '$'", "  signal(B)", "}", "signal(A)", "wait(B)", "print '#'", "signal(B)"]]
    # produce **$*###: P1,P2 print * (X=2 -> P2 prints $ signals B), then all pass wait(B) in turn
    sched = [0, 0, 0, 1, 1, 1, 1, 1, 0, 0, 2, 2, 2, 2, 2, 2, 0, 0, 1, 1, 2, 2, 0, 0, 1, 1]
    return walk("GATE 2026: which patterns can three processes print?",
                "A = 1, B = 0, X = 0. Each process: wait(A); print '*'; X++; if X==2 { print '$'; signal(B); } signal(A); wait(B); print '#'; signal(B). The '$' appears exactly once, when the second process increments X.",
                procs, code, {"A": 1, "B": 0}, {"X": 0}, sched,
                "One interleaving prints **$*###: two '*' before the '$' (X reaches 2 only on the second increment), then the three '#' as B is passed along. Possible patterns: **$*###, **$#*##, **$##*# — options A, B, C. ***$### is impossible (all three '*' before '$' would need X==2 after the third increment). (GATE 2026-2-cs-41.)", show_code=1)


# ── 19. GATE 2021-1-cs-46: S = 5, five threads double-wait ──────────────────
def pyq_2021():
    procs = [[("P", "S"), ("P", "S"), ("rmw", "counter", 1), ("V", "S"), ("V", "S")] for _ in range(3)]
    code = [["wait(S)", "wait(S)", "counter++", "signal(S)", "signal(S)"]]
    # interleaving giving counter = 1: T1,T2 both pass both waits, both read 0, both write 1
    sched = [0, 0, 0, 0, 1, 1, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 2, 2, 2, 2, 2]
    return walk("GATE 2021: five threads, S = 5, double wait",
                "S starts at 5. Each thread: wait(S); wait(S); counter++ (not atomic); signal(S); signal(S). With 5 permits, two threads can be past both waits at once and lose an update; five threads can also each take one permit and deadlock on the second wait.",
                procs, code, {"S": 5}, {"counter": 0}, sched,
                "counter can end anywhere from 1 to 5 (lost updates), and a deadlock of all five threads is possible when each takes one permit and blocks on the second wait. Options A, B and D are possible; counter = 0 is not. (GATE 2021-1-cs-46.)", show_code=1)


# ── 20. IT 2005-cs-41: starvation with X = 0 ────────────────────────────────
def pyq_it2005():
    P1 = [("V", "X"), ("nop",), ("P", "X")] * 3
    P2 = [("P", "X"), ("nop",), ("V", "X")] * 3
    code = [
        ["V(X)", "compute", "P(X)"],
        ["P(X)", "compute", "V(X)"],
    ]
    sched = [0, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0]
    return walk("IT 2005: can P1 or P2 starve?",
                "X starts at 0. P1: V(X); compute; P(X) — repeated. P2: P(X); compute; V(X) — repeated. P1 can always barge ahead: each of its V(X) raises X, its own P(X) consumes one, and P2 may keep losing the race for the single unit.",
                [P1, P2], code, {"X": 0}, {}, sched,
                "Both can starve: semaphore queues are not fair — a process can be overtaken repeatedly (P1 starves P2 here, and the mirror interleaving starves P1). Both I and II are true — option A. (IT 2005-cs-41.)", show_code=2)


# ── 21. Mutual exclusion worked example (lesson's own trace) ────────────────
def mutex_trace():
    procs = [
        [("P", "m"), ("cs_in",), ("print", "A"), ("cs_out",), ("V", "m")],
        [("P", "m"), ("cs_in",), ("print", "B"), ("cs_out",), ("V", "m")],
    ]
    code = [
        ["P(m)", "CS: print 'A'", "V(m)"],
        ["P(m)", "CS: print 'B'", "V(m)"],
    ]
    sched = [0, 0, 0, 0, 0, 1, 1, 0, 1, 1, 1, 1]
    return walk("Worked trace: two processes, one mutex, interleaved",
                "m = 1. P1 runs P(m) and enters the CS; P2's P(m) blocks because m would go to −1; P1 finishes and V(m) wakes P2; P2 enters. The prints can never interleave inside the CS.",
                procs, code, {"m": 1}, {}, sched,
                "Output AB or BA, never interleaved: at most one process in the CS at any time, and the blocked one is woken FIFO. This P(m)…V(m) bracket is the mutex pattern.",
                extra_boxes=[("cs", "in CS: 0")])


SCENES = {
    "os-semaphores-anatomy": anatomy,
    "os-semaphores-mutex": mutex_scene,
    "os-semaphores-spin-block": spin_block,
    "os-semaphores-ordering": ordering,
    "os-semaphores-trace-1998": pyq_1998,
    "os-semaphores-pyq-1992": pyq_1992,
    "os-semaphores-pyq-2016": pyq_2016,
    "os-semaphores-pyq-1997": pyq_1997,
    "os-semaphores-pyq-2003": pyq_2003,
    "os-semaphores-pyq-2010": pyq_2010,
    "os-semaphores-pyq-2022": pyq_2022,
    "os-semaphores-pyq-2006": pyq_2006,
    "os-semaphores-pyq-2008": pyq_2008,
    "os-semaphores-pyq-2014": pyq_2014,
    "os-semaphores-pyq-2024": pyq_2024,
    "os-semaphores-pyq-2013": pyq_2013,
    "os-semaphores-pyq-2023": pyq_2023,
    "os-semaphores-pyq-2020": pyq_2020,
    "os-semaphores-pyq-2026": pyq_2026,
    "os-semaphores-pyq-2021": pyq_2021,
    "os-semaphores-pyq-it2005": pyq_it2005,
    "os-semaphores-mutex-trace": mutex_trace,
}

if __name__ == "__main__":
    for name, fn in SCENES.items():
        print(save_viz(name, fn()))
