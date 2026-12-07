"""Scenes for OS Chapter 3, Lesson 1 (race conditions and the critical-section
problem), generated from oslib_c3_01.

    python3 content/gate-notes/_checks/os/_viz_ch3_l01.py --write   # regenerate
    python3 content/gate-notes/_checks/os/_viz_ch3_l01.py           # check current
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from oslib_c3_01 import (  # noqa: E402
    VIZ, outcomes, interleavings, run_order,
    strict_alternation, flag_set_then_check, flag_check_then_set,
    check_then_set_single_flag, s1s2_method, me_holds, progress_witness,
)
from _vizkit import responsive, num  # noqa: E402
import json  # noqa: E402
import sys as _sys, pathlib as _pl
_sys.path.insert(0, str(_pl.Path(__file__).resolve().parent.parent))
from _tidy import tidy  # noqa: E402  (float noise out of figure JSON)


def save_viz(name, spec):
    path = VIZ / f"{name}.json"
    text = tidy(json.dumps(spec, indent=1, ensure_ascii=False)) + "\n"
    if path.exists() and path.read_text() == text:
        return path
    assert "--write" in sys.argv, f"{path.name} is stale or missing: re-run with --write"
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text)
    return path


# ── shared element helpers ───────────────────────────────────────────────────
def code_el(eid, x, y, w, lines, size=12):
    return {"id": eid, "type": "code", "x": x, "y": y, "w": w, "lineH": 20, "lines": lines,
            "numbers": True, "size": size}


def box_el(eid, x, y, w, h, label, tone="muted", size=13, mono=True):
    return {"id": eid, "type": "box", "x": x, "y": y, "w": w, "h": h, "label": label,
            "tone": tone, "size": size, "mono": mono}


def text_el(eid, x, y, text, anchor="start", size=13, tone=None, mono=False):
    e = {"id": eid, "type": "text", "x": x, "y": y, "text": text, "anchor": anchor, "size": size}
    if tone:
        e["tone"] = tone
    if mono:
        e["mono"] = True
    return e


def node_el(eid, cx, cy, r, label, size=11):
    return {"id": eid, "type": "node", "cx": cx, "cy": cy, "r": r, "label": label, "size": size}


def arrow_el(eid, frm, to, label=None, tone=None):
    e = {"id": eid, "type": "arrow", "from": frm, "to": to}
    if label:
        e["label"] = label
    if tone:
        e["tone"] = tone
    return e


# The running race example: two processes increment a shared counter.
INC = {"P": [[("load", "r", "counter")], [("add", "r", "r", 1)], [("store", "counter", "r")]],
       "Q": [[("load", "r", "counter")], [("add", "r", "r", 1)], [("store", "counter", "r")]]}
P_LINES = ["r = counter", "r = r + 1", "counter = r"]
# One bad interleaving: both load before both store.
BAD_ORDER = [("P", 0), ("Q", 0), ("P", 1), ("P", 2), ("Q", 1), ("Q", 2)]
GOOD_ORDER = [("P", 0), ("P", 1), ("P", 2), ("Q", 0), ("Q", 1), ("Q", 2)]


def race_timeline(order, atomic=False):
    """Step list for a two-process increment timeline; returns (steps, final)."""
    steps = []
    mem = {"counter": 0}
    regs = {"P": None, "Q": None}
    cur = {"P": None, "Q": None}

    def snap():
        return dict(mem), regs["P"], regs["Q"], cur["P"], cur["Q"]

    for k, (pid, si) in enumerate(order):
        ins = INC[pid][si][0]
        cur[pid] = si
        if ins[0] == "load":
            regs[pid] = mem["counter"]
            what = f"{pid} executes “{P_LINES[si]}”: its register r now holds {mem['counter']} — the value it will write back is based on this read."
        elif ins[0] == "add":
            regs[pid] = regs[pid] + 1
            what = f"{pid} executes “{P_LINES[si]}”: r becomes {regs[pid]}. So far only registers changed — memory still holds {mem['counter']}."
        else:
            mem["counter"] = regs[pid]
            lost = mem["counter"] != 2 and k == len(order) - 1
            what = f"{pid} executes “{P_LINES[si]}”: counter in memory becomes {mem['counter']}."
        steps.append((pid, si, what, snap()))
    return steps, mem["counter"]


# ── 1. The lost update, step by step ─────────────────────────────────────────
def race():
    steps_data, final = race_timeline(BAD_ORDER)
    assert final == 1

    def build(W):
        wide = W > 400
        s = 12 if wide else 11
        els = [
            text_el("status", W / 2, 22, "Two processes add 1 to counter = 0.", "middle", 12),
            code_el("cp", 20 if wide else 8, 44, 270 if wide else 156, P_LINES, s),
            code_el("cq", 350 if wide else 176, 44, 270 if wide else 156, P_LINES, s),
            text_el("lp", 20 if wide else 8, 40, "P", "start", 12, "accent"),
            text_el("lq", 350 if wide else 176, 40, "Q", "start", 12, "accent"),
            box_el("mem", 20 if wide else 8, 150 if wide else 128, 150 if wide else 100, 44, "counter = 0", "ink", 13),
            box_el("rp", 190 if wide else 116, 150 if wide else 128, 130 if wide else 100, 44, "P: r = –", "muted", 12),
            box_el("rq", 340 if wide else 224, 150 if wide else 128, 130 if wide else 108, 44, "Q: r = –", "muted", 12),
            text_el("order", W / 2, 226 if wide else 200, "", "middle", 12, mono=True),
            text_el("note", W / 2, 252 if wide else 226, "", "middle", 12),
        ]
        steps = []
        steps.append({
            "caption": "counter = 0 in shared memory. P and Q both want to run “counter = counter + 1”, which the machine splits into three instructions: load the counter into a register, add 1 in the register, store the register back. Each instruction is atomic; anything can happen between them.",
            "patches": [{"id": "status", "set": {"text": "Lost if both load before both store."}}],
        })
        for k, (pid, si, what, (m, rp, rq, cp_, cq_)) in enumerate(steps_data):
            lost = k == len(steps_data) - 1
            cap = what + (" Both processes had already read 0, so this store writes 1 — the other increment is lost. Final counter = 1, not 2." if lost else "")
            patches = [
                {"id": "cp", "set": {"current": cp_} if cp_ is not None else {}},
                {"id": "cq", "set": {"current": cq_} if cq_ is not None else {}},
                {"id": "mem", "set": {"label": f"counter = {m['counter']}", "tone": "danger" if lost else ("accent" if si == 2 else "ink"), "fill": "danger" if lost else ("accent" if si == 2 else "none")}},
                {"id": "rp", "set": {"label": f"P: r = {rp if rp is not None else '–'}", "tone": "accent" if pid == "P" else "muted"}},
                {"id": "rq", "set": {"label": f"Q: r = {rq if rq is not None else '–'}", "tone": "accent" if pid == "Q" else "muted"}},
                {"id": "order", "set": {"text": "order: " + "  ".join(f"{p}{si+1}" for p, si, *_ in steps_data[:k+1])}},
            ]
            steps.append({"caption": cap, "patches": patches})
        steps.append({
            "caption": "Result: counter = 1 after two increments. The interleaving P1 Q1 P2 P3 Q2 Q3 read the counter twice before either store, so both computed 0 + 1 and the second store overwrote the first. This is a race condition: the result depends on the order the scheduler happened to pick.",
            "patches": [
                {"id": "note", "set": {"text": "counter = 1  (expected 2) — one update lost", "tone": "danger"}},
                {"id": "mem", "set": {"tone": "danger", "fill": "danger"}},
            ],
        })
        return {"title": "A lost update: both load before both store", "height": 290 if wide else 260,
                "intro": "Two processes, one shared counter. Each runs load / add / store as three separate machine instructions. Follow the interleaving P1, Q1, P2, P3, Q2, Q3.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 2. The same increment, but atomic ────────────────────────────────────────
def atomic():
    atomic_prog = {"P": [[("load", "r", "counter"), ("add", "r", "r", 1), ("store", "counter", "r")]],
                   "Q": [[("load", "r", "counter"), ("add", "r", "r", 1), ("store", "counter", "r")]]}
    assert outcomes(atomic_prog, {"counter": 0}, "counter") == {2}

    def build(W):
        wide = W > 400
        s = 12 if wide else 10
        els = [
            text_el("status", W / 2, 22, "What if the update were atomic?", "middle", 12),
            code_el("cp", 20 if wide else 8, 44, 270 if wide else 156, ["counter = counter + 1", "(atomic)"], s),
            code_el("cq", 350 if wide else 176, 44, 270 if wide else 156, ["counter = counter + 1", "(atomic)"], s),
            box_el("mem", 20 if wide else 8, 130 if wide else 128, 150 if wide else 100, 44, "counter = 0", "ink", 13),
            box_el("rp", 190 if wide else 116, 130 if wide else 128, 130 if wide else 100, 44, "P: waiting", "muted", 12),
            box_el("rq", 340 if wide else 224, 130 if wide else 128, 130 if wide else 108, 44, "Q: waiting", "muted", 12),
            text_el("order", W / 2, 206 if wide else 200, "", "middle", 12, mono=True),
            text_el("note", W / 2, 232 if wide else 226, "", "middle", 12),
        ]
        steps = [
            {"caption": "Same two processes, same counter = 0 — but now “counter = counter + 1” is a single indivisible machine instruction, like a hardware test-and-set.",
             "patches": []},
            {"caption": "An indivisible instruction cannot be interrupted: no other process can run between its read of the counter and its write back. That closed window is what a critical section tries to create in software.",
             "patches": [{"id": "status", "set": {"text": "No window between read and write."}}]},
            {"caption": "The scheduler picks P first. P's instruction starts: it will read the counter and write back counter + 1 without any interruption in between.",
             "patches": [{"id": "cp", "set": {"current": 0}}, {"id": "rp", "set": {"label": "P: runs", "tone": "accent"}}]},
            {"caption": "P's atomic instruction completes in one step: counter goes 0 → 1. There was no window for Q to read the old value, because the read and the write are one instruction.",
             "patches": [{"id": "mem", "set": {"label": "counter = 1", "tone": "accent", "fill": "accent"}},
                         {"id": "rp", "set": {"label": "P: wrote 1"}},
                         {"id": "order", "set": {"text": "order: P"}}]},
            {"caption": "Now the scheduler picks Q. Q's instruction reads the current value — which is now 1, because P's write already landed.",
             "patches": [{"id": "cq", "set": {"current": 0}}, {"id": "rq", "set": {"label": "Q: runs", "tone": "accent"}},
                         {"id": "cp", "set": {"current": 0}}]},
            {"caption": "Q's atomic instruction completes: counter goes 1 → 2. Both increments survived, because each read saw the other's write.",
             "patches": [{"id": "mem", "set": {"label": "counter = 2", "tone": "success", "fill": "success"}},
                         {"id": "rq", "set": {"label": "Q: wrote 2", "tone": "success"}},
                         {"id": "order", "set": {"text": "order: P  Q"}}]},
            {"caption": "Compare with the previous scene: with three separate instructions, 18 of 20 interleavings ended at 1. With one atomic instruction, every interleaving ends at 2.",
             "patches": [{"id": "note", "set": {"text": "atomic: always 2   |   three instructions: often 1", "tone": "info"}}]},
            {"caption": "Only two orders exist (P first or Q first) and both end at counter = 2. Atomicity of the read-modify-write is what protects the shared variable — real machines do not give it for free, which is the whole point of the critical-section problem.",
             "patches": [{"id": "note", "set": {"text": "counter = 2 — correct in every interleaving", "tone": "success"}}]},
        ]
        return {"title": "The same update made atomic", "height": 260 if wide else 260,
                "intro": "Same two processes, same counter — but now each increment is one indivisible instruction. Both possible orders end at 2.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 3. All six interleavings of the three-instruction increment ──────────────
def outcomes_scene():
    all_orders = list(interleavings(INC))
    finals = [run_order(INC, {"counter": 0}, o)["counter"] for o in all_orders]
    assert len(all_orders) == 20
    assert sorted(set(finals)) == [1, 2]
    n1, n2 = finals.count(1), finals.count(2)
    assert n1 + n2 == 20

    def build(W):
        wide = W > 400
        els = [
            text_el("status", W / 2, 22, "All orders of the six statements.", "middle", 12),
            {"id": "tb", "type": "table", "x": 20 if wide else 10, "y": 44, "cellW": (W - 40) // 2 if wide else (W - 16) // 2, "cellH": 24,
             "rows": [["interleaving", "final"]], "header": True, "mono": True},
            text_el("note", W / 2, 0, "", "middle", 12),
        ]
        steps = [{
            "caption": f"Two processes, each running load / add / store on counter = 0 as three separate statements. The scheduler may pick any of the C(6,3) = {len(all_orders)} interleavings that preserve each process's own order — and the final value depends on which one it picks.",
            "patches": [],
        }]
        shown = []
        for order, f in zip(all_orders, finals):
            label = " ".join(f"{p}{si+1}" for p, si in order)
            shown.append([label, str(f)])
            steps.append({
                "caption": (f"Interleaving \u201c{label}\u201d ends with counter = {f}." +
                            (" The second store overwrote the first: one increment was lost." if f == 1 else " One process finished before the other loaded, so the update survived.")),
                "patches": [{"id": "tb", "set": {"rows": [["interleaving", "final"]] + [list(r) for r in shown],
                                                 "highlight": [[len(shown), 1]]}}],
            })
        steps.append({
            "caption": f"Out of the {len(all_orders)} interleavings, {n1} end at counter = 1 and only {n2} end at the correct 2. Without synchronization the outcome is a lottery decided by the scheduler — this is exactly why a shared-variable update needs a critical section.",
            "patches": [
                {"id": "note", "set": {"text": f"{n1} of {len(all_orders)} interleavings lose the update (counter = 1); only {n2} give 2", "tone": "danger"}},
            ],
        })
        h = 44 + 24 * (len(shown) + 2) + 40
        els[-1]["y"] = h - 24
        return {"title": "Every interleaving of two increments", "height": h,
                "intro": "counter = 0; P and Q each run \u201cr = counter; r = r + 1; counter = r\u201d as three statements. All 20 interleavings of the six statements and their final values.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 4. The structure of a process around its critical section ───────────────
def structure():
    def build(W):
        wide = W > 400
        if wide:
            ncx, ny = [90, 240, 390, 540], [150] * 4
        else:
            ncx, ny = [W / 2] * 4, [80, 140, 200, 260]
        els = [
            text_el("status", W / 2, 22, "Four sections; only one is shared.", "middle", 12),
            node_el("rem", ncx[0], ny[0], 30, "remainder", 11),
            node_el("ent", ncx[1], ny[1], 30, "entry", 11),
            node_el("cs", ncx[2], ny[2], 34, "critical\nsection", 11),
            node_el("exi", ncx[3], ny[3], 30, "exit", 11),
            {"id": "a1", "type": "arrow", "from": "rem", "to": "ent", "only": "wide"},
            {"id": "a2", "type": "arrow", "from": "ent", "to": "cs", "only": "wide"},
            {"id": "a3", "type": "arrow", "from": "cs", "to": "exi", "only": "wide"},
            {"id": "a4", "type": "arrow", "from": "exi", "to": "rem", "curve": -0.35, "only": "wide"},
            {"id": "loop", "type": "loop", "on": "rem", "angle": 200, "size": 26, "label": "repeat forever", "head": "end", "only": "wide"},
            {"id": "l1", "type": "arrow", "from": [W / 2 + 34, ny[0]], "to": [W / 2 + 34, ny[1] - 34], "only": "narrow"},
            {"id": "l2", "type": "arrow", "from": [W / 2 + 34, ny[1]], "to": [W / 2 + 34, ny[2] - 38], "only": "narrow"},
            {"id": "l3", "type": "arrow", "from": [W / 2 + 34, ny[2]], "to": [W / 2 + 34, ny[3] - 34], "only": "narrow"},
            {"id": "l4", "type": "arrow", "from": [W / 2 - 46, ny[3] + 10], "to": [W / 2 - 46, ny[0] - 10], "only": "narrow"},
            text_el("note", W / 2, 230 if wide else 330, "", "middle", 12),
        ]
        seq = [
            ("rem", "The remainder section: the process does its own private work. It must never block the others — that is why the progress requirement talks about processes NOT in their remainder.", "muted"),
            ("ent", "The entry section: the process announces it wants the critical section and waits until it is allowed in. This is the code a solution must provide.", "warning"),
            ("cs", "The critical section: the code that accesses the shared variable or resource. At most one process may be here at a time — mutual exclusion.", "danger"),
            ("exi", "The exit section: the process releases the resource and tidies up shared flags. After this it is back in the remainder.", "info"),
        ]
        steps = [
            {"caption": "Every process that shares data has this shape: a loop of remainder → entry → critical section → exit. The critical section is the only part that touches the shared variable; everything else is private.",
             "patches": []},
            {"caption": "Think of a shared printer: the remainder is your own document being edited, the entry is queuing for the printer, the critical section is the few seconds the printer actually prints your page, the exit is handing the printer over.",
             "patches": [{"id": "status", "set": {"text": "analogy: a shared printer — queue, print, hand over"}}]},
        ]
        for node, cap, tone in seq:
            steps.append({
                "caption": cap,
                "patches": [
                    {"id": node, "set": {"tone": tone, "fill": tone}},
                    {"id": "note", "set": {"text": {"rem": "section 1 of 4: remainder", "ent": "section 2 of 4: entry section", "cs": "section 3 of 4: critical section", "exi": "section 4 of 4: exit section"}[node]}},
                ],
            })
        steps.append({
            "caption": "The critical section is usually tiny — a few lines that update a shared counter, write a shared buffer, change a shared file. Everything else in the program can run concurrently with anything.",
            "patches": [{"id": "note", "set": {"text": "only the critical section needs protection"}}],
        })
        steps.append({
            "caption": "A critical-section solution only writes the entry and exit sections. The three requirements — mutual exclusion, progress, bounded waiting — are promises about what happens between entry and exit. The loop then repeats forever.",
            "patches": [
                {"id": "rem", "set": {"tone": "muted"}},
                {"id": "ent", "set": {"tone": "muted"}},
                {"id": "cs", "set": {"tone": "muted"}},
                {"id": "exi", "set": {"tone": "muted"}},
                {"id": "note", "set": {"text": "entry+exit sections are the solution"}},
            ],
        })
        return {"title": "The four sections of every process", "height": 280 if wide else 370,
                "intro": "A process loops forever through remainder, entry, critical section and exit. Only the critical section touches shared data.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 5. The three requirements ────────────────────────────────────────────────
def reqs():
    def build(W):
        wide = W > 400
        els = [
            text_el("status", W / 2, 22, "A correct protocol must satisfy all three.", "middle", 12),
            node_el("prob", W / 2, 70, 40, "critical-\nsection\nproblem", 10),
            node_el("me", 110 if wide else 70, 190, 34, "mutual\nexclusion", 11),
            node_el("pr", W / 2, 190, 30, "progress", 11),
            node_el("bw", (W - 110) if wide else (W - 70), 190, 34, "bounded\nwaiting", 11),
            arrow_el("r1", "prob", "me"),
            arrow_el("r2", "prob", "pr"),
            arrow_el("r3", "prob", "bw"),
            text_el("note", W / 2, 280 if wide else 280, "", "middle", 12),
        ]
        info = [
            ("me", "Mutual exclusion: if one process is in its critical section, no other process may be in its own. The shared resource is used by one at a time — like one pen on a shared desk.", "danger"),
            ("pr", "Progress: if no process is in its critical section and some want to enter, only the processes NOT in their remainder may decide who goes next, and that decision cannot wait forever. A process doing private work must never block the others.", "warning"),
            ("bw", "Bounded waiting: after a process has announced it wants to enter, there is a bound on how many times other processes may enter before it. No starvation: nobody queues forever behind a stream of newcomers.", "info"),
        ]
        steps = [
            {"caption": "Several processes share data — a counter, a buffer, a file. Each has a segment of code that touches that data. If two of those segments run at the same time, the shared data can be corrupted.",
             "patches": [{"id": "prob", "set": {"tone": "accent", "fill": "accent"}}]},
            {"caption": "The critical-section problem asks for entry and exit code around each such segment, so that the segments never overlap — and so that the waiting itself is fair. A correct solution must guarantee three things.",
             "patches": []},
        ]
        for node, cap, tone in info:
            steps.append({
                "caption": cap,
                "patches": [
                    {"id": node, "set": {"tone": tone, "fill": tone}},
                    {"id": "note", "set": {"text": {"me": "requirement 1: mutual exclusion", "pr": "requirement 2: progress", "bw": "requirement 3: bounded waiting"}[node]}},
                ],
            })
        steps.append({
            "caption": "Mutual exclusion alone still allows deadlock: two processes can each hold what the other wants and wait forever, so progress fails. Progress alone still allows starvation: one process can be overtaken again and again, so bounded waiting fails.",
            "patches": [{"id": "note", "set": {"text": "ME without progress = possible deadlock; progress without BW = possible starvation"}}]},
        )
        steps.append({
            "caption": "All three are required. GATE questions ask exactly this: given a proposed entry section, which of the three properties does it violate? Check each property separately, with a small interleaving as the witness.",
            "patches": [
                {"id": "me", "set": {"tone": "danger", "fill": "danger"}},
                {"id": "pr", "set": {"tone": "warning", "fill": "warning"}},
                {"id": "bw", "set": {"tone": "info", "fill": "info"}},
                {"id": "note", "set": {"text": "a solution must satisfy ALL THREE — check each one separately"}},
            ],
        })
        steps.append({
            "caption": "Quick self-test: if a solution guarantees that at most one process is inside, does that alone rule out starvation? No — bounded waiting is a separate promise, and GATE 2016 tests exactly that distinction.",
            "patches": [{"id": "note", "set": {"text": "ME does not imply progress or bounded waiting"}}],
        })
        return {"title": "The three requirements of a critical-section solution", "height": 320,
                "intro": "Mutual exclusion, progress and bounded waiting: the three promises a correct entry/exit protocol must keep.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── helper: a protocol trace rendered as a table ─────────────────────────────
def trace_table(title, intro, rows, note_final, wide_note_y=300):
    """rows: [step, P (<=11 chars), Q (<=11 chars), in CS, caption]."""
    def build(W):
        wide = W > 400
        x = 16 if wide else 8
        cw = (W - 2 * x) // 4
        for r in rows:
            assert all(len(str(c)) <= 11 for c in r[:4]), r
        els = [
            text_el("status", W / 2, 22, "", "middle", 12),
            {"id": "tb", "type": "table", "x": x, "y": 44, "cellW": cw, "cellH": 24,
             "rows": [["step", "P", "Q", "in CS"]], "header": True, "mono": True},
            text_el("note", W / 2, wide_note_y, "", "middle", 12),
        ]
        steps = [{"caption": intro, "patches": []}]
        shown = []
        for i, r in enumerate(rows):
            shown.append(list(r[:4]))
            steps.append({
                "caption": r[4],
                "patches": [{"id": "tb", "set": {"rows": [["step", "P", "Q", "in CS"]] + shown, "highlight": [[len(shown), 3]]}},
                            {"id": "status", "set": {"text": r[3]}}],
            })
        steps.append({
            "caption": note_final,
            "patches": [{"id": "note", "set": {"text": note_final[:48], "tone": "danger"}}],
        })
        return {"title": title, "height": wide_note_y + 30,
                "intro": intro, "elements": els, "steps": steps}
    return responsive(build)


# ── 6. Strict alternation violates progress ───────────────────────────────────
def alternation():
    progs, init = strict_alternation()
    assert me_holds(progs, init)
    assert progress_witness(progs, {"turn": 0}) is not None
    rows = [['0', 'passes', 'idle', 'none', "P is allowed in immediately: turn = 0 means P's turn. Q stays in its remainder (private work)."], ['1', 'in CS', 'idle', 'P', 'P is inside the critical section alone — mutual exclusion holds so far.'], ['2', 'turn=1', 'idle', 'none', 'P leaves and hands the turn to Q by setting turn = 1.'], ['3', 'wants in', 'idle', 'none', 'P wants the critical section a second time, but its entry test is while(turn==1) — and turn is 1, so P blocks.'], ['4', 'blocked', 'remainder', 'none', 'Q is not trying to enter, so it never sets turn back to 0. Nobody is in the critical section, yet P can never enter: the progress requirement is violated.'], ['5', 'blocked', 'remainder', 'none', 'This is the flaw GATE 2016 asks about: the turn variable forces strict alternation, so a process that wants to enter twice in a row must wait for the other one, even if the other never wants in.']]
    return trace_table(
        "Strict alternation: the turn variable",
        "Process 0: while(turn==1); CS; turn=1. Process 1: while(turn==0); CS; turn=0. turn starts at 0. Watch P try to enter twice while Q stays in its remainder.",
        rows,
        "Strict alternation gives mutual exclusion and bounded waiting, but violates progress: P must let Q go in between two of its own entries, even when Q never asks. (GATE 2016-2, answer: progress is violated.)",
        wide_note_y=280)


# ── 7. The two flag orders ───────────────────────────────────────────────────
def flagorder():
    p_cts, i_cts = flag_check_then_set()
    p_stc, i_stc = flag_set_then_check()
    assert not me_holds(p_cts, i_cts) and me_holds(p_stc, i_stc)
    assert progress_witness(p_stc, i_stc) is not None
    rows = [['A1', 'checks w1', 'checks w0', 'none', "CHECK-THEN-SET order: both processes first check the other's flag (both false) and both pass their entry test before either sets its own flag."], ['A2', 'in CS', 'in CS', 'P+Q', 'Both are now inside the critical section together — mutual exclusion is violated. The check and the set are separate statements, so the interleaving breaks them apart.'], ['B1', 'w0=true', 'w1=true', 'none', "SET-THEN-CHECK order (GATE 2007's construct): both set their flags first, then each sees the other's flag true."], ['B2', 'waits w1', 'waits w0', 'none', 'Both spin forever: each waits for the other to leave, but neither ever entered. Nobody is in the CS and nobody can enter — progress is violated (a deadlock).'], ['B3', 'waits w1', 'waits w0', 'none', "Mutual exclusion still holds here (they can never both be inside), but the two processes deadlock. GATE 2007's answer: it does not prevent deadlock, but ensures mutual exclusion."], ['C1', 'w0=false', 'w1=false', 'none', 'If only ONE process sets its flag (the other is in its remainder), that process enters fine — so the protocol is not always stuck; the failure needs both to want in at once.'], ['C2', 'in CS', 'idle', 'P', 'With w1 false, P passes its while loop and enters alone. The deadlock above needed w0 = w1 = 1 at the same time.']]
    return trace_table(
        "Two orders of two flag statements — opposite failures",
        "wants[] flags, all false. Top: check the other's flag, THEN set your own (mutual exclusion fails). Bottom: set your own flag, THEN check the other's (deadlock).",
        rows,
        "The order of two shared-memory statements decides which requirement breaks: check-then-set breaks mutual exclusion; set-then-check breaks progress (deadlock). Neither order alone solves the problem.",
        wide_note_y=280)


# ── 8. IT 2007: check-then-set with a single flag ────────────────────────────
def checkset():
    progs, init = check_then_set_single_flag()
    assert not me_holds(progs, init)
    rows = [['1', 'if passes', '—', 'none', 'P reads the single flag: it is FALSE, so P passes the test. The set has not happened yet.'], ['2', '—', 'if passes', 'none', 'Before P executes flag = TRUE, Q also reads the flag — still FALSE — and also passes.'], ['3', 'in CS', 'in CS', 'P+Q', 'Both set the flag (the second set just rewrites TRUE) and both enter critical_region together. Statement (i) of IT 2007 is true: mutual exclusion fails.'], ['3b', 'flag=1', 'in CS', 'P+Q', "Q's set writes TRUE over TRUE — the flag cannot record that two processes are inside, because it has only two values."], ['4', 'flag=0', 'flag=0', 'none', "Both leave and reset the flag. Nothing deadlocks — the failure is purely that the two entered together. IT 2007's answer: (i) true, (ii) false."], ['5', '—', 'if passes', 'none', 'A binary flag cannot count entrants: after both leave, the flag is FALSE again and the next caller passes too. That is why a lock needs more than a boolean check.']]
    return trace_table(
        "One flag, checked then set — both get in",
        "get_exclusive_access(): if (critical_flag == FALSE) { critical_flag = TRUE; critical_region(); critical_flag = FALSE; }. The test and the set are two separate statements.",
        rows,
        "The if and the assignment are not atomic, so two processes can both pass the if before either sets the flag. Mutual exclusion is violated; there is no deadlock. (IT 2007, answer C.)",
        wide_note_y=270)


# ── 9. GATE 2010: the S1/S2 method ───────────────────────────────────────────
def s1s2():
    progs = s1s2_method()
    for s1 in (0, 1):
        for s2 in (0, 1):
            assert me_holds(progs, {"S1": s1, "S2": s2})
    assert progress_witness(progs, {"S1": 0, "S2": 0}) is not None
    rows = [['1', 'blocked', 'idle', 'none', "With S1 = S2 = 0, P1's entry test while(S1==S2) is true, so P1 blocks at the entry. P2 is in its remainder, doing private work."], ['2', 'blocked', 'remainder', 'none', "Nothing changes the variables: P2's exit (S2 = not(S1)) only runs after P2 enters the CS, and P2 is not trying. Nobody is in the CS, yet P1 can never enter — progress is violated."], ['3', 'blocked', 'remainder', 'none', 'Mutual exclusion, on the other hand, always holds: P1 enters only when S1≠S2 and P2 enters only when S1==S2 — the two conditions are exact opposites, so both can never pass at the same time.'], ['3b', 'blocked', 'remainder', 'none', 'The only way to unblock P1 is a change to S1 or S2, and only an exit section changes them — but P2 is in its remainder and never reaches its exit. The wait is unbounded.'], ['4', 'blocked', 'remainder', 'none', "So the method achieves mutual exclusion but not progress — exactly GATE 2010's answer (option A). The initial values are random, so the blocking case can really occur."], ['5', 'passes', 'idle', 'none', 'Contrast: with S1≠S2 (e.g. S1=1, S2=0), P1 passes immediately and P2 would block. Which case you land in depends on the random initial values — so progress is not guaranteed.']]
    return trace_table(
        "GATE 2010's S1/S2 method: mutual exclusion yes, progress no",
        "P1: while(S1==S2); CS; S1=S2.  P2: while(S1!=S2); CS; S2=not(S1).  Initial S1, S2 random. Start from S1=0, S2=0.",
        rows,
        "P1's and P2's entry conditions are complementary, so they can never both be inside (mutual exclusion holds) — but when S1==S2 and only P1 wants in, P1 waits forever (progress fails). GATE 2010 answer: A.",
        wide_note_y=270)


# ── 10. Bounded waiting: the waiter's queue ──────────────────────────────────
def bwait():
    n = 3
    rows = [['1', 'wants in', 'P2 in CS', 'P2', 'P1 has announced it wants the critical section. The bound says: at most n−1 = 2 other entries may happen before P1 gets in.'], ['2', 'waiting', 'P2 again', 'P2', 'P2 finishes and, because nothing stops it, barges straight back in. That is overtake #1 for P1.'], ['3', 'waiting', 'P3 enters', 'P3', 'P3 enters: overtake #2 for P1. Still within the bound of n−1 = 2.'], ['4', 'waiting', 'P2 again', 'P2', 'P2 enters a third time while P1 waits: overtake #3 > n−1 = 2. Bounded waiting is violated — P1 can be overtaken without limit.'], ['5', 'waiting', '…', '…', "With a correct protocol (for example one that queues the waiters), after P1 announces, at most 2 entries happen before P1 is in. That bound is what 'bounded waiting' means."], ['6', '3 > 2', '—', '—', 'n − 1 = 2 is the largest allowed number of overtakes. P1 was overtaken 3 times, so the bound is broken: bounded waiting fails, and with no bound there is starvation.']]
    return trace_table(
        "Bounded waiting: how many times can you be overtaken?",
        "Three processes. P1 wants the critical section; the bound is n−1 = 2. Watch who enters while P1 waits.",
        rows,
        "Bounded waiting means: after a process announces it wants in, at most n−1 other processes may enter before it. A protocol that lets a process re-enter immediately can overtake a waiter without bound — that is starvation.",
        wide_note_y=270)


# ── helper: an interleaving-enumeration scene ────────────────────────────────
def enum_scene(title, intro, progs, mem0, label_of, val_of, answer_note, var_label):
    """Enumerate all statement-level interleavings of progs; show a table of
    order → final value; end with the answer note."""
    orders = list(interleavings(progs))
    rows = []
    for o in orders:
        mem = run_order(progs, mem0, o)
        rows.append((" ".join(label_of(p, si) for p, si in o), val_of(mem)))

    def build(W):
        wide = W > 400
        els = [
            text_el("status", W / 2, 22, "", "middle", 12),
            {"id": "tb", "type": "table", "x": 16 if wide else 8, "y": 44, "cellW": 260 if wide else 170, "cellH": 22,
             "rows": [["interleaving", var_label]], "header": True, "mono": True},
            text_el("note", W / 2, 0, "", "middle", 12),
        ]
        steps = [{"caption": intro, "patches": []}]
        shown = []
        for label, val in rows:
            shown.append([label, str(val)])
            steps.append({
                "caption": f"Order “{label}” leaves {var_label} = {val}." + ("" if val != rows[-1][1] else ""),
                "patches": [{"id": "tb", "set": {"rows": [["interleaving", var_label]] + shown, "highlight": [[len(shown), 1]]}}],
            })
        steps.append({
            "caption": answer_note,
            "patches": [{"id": "note", "set": {"text": answer_note[:90], "tone": "success"}}],
        })
        h = 44 + 22 * (len(rows) + 2) + 36
        els[-1]["y"] = h - 22
        return {"title": title, "height": h, "intro": intro, "elements": els, "steps": steps}

    return responsive(build)


# ── 11. PYQ 2015 walkthrough: how many distinct values can B take? ──────────
P2015 = {
    "P1": [[("load", "C", "B"), ("add", "C", "C", -1)], [("mov", "t", "C"), ("mul", "t", "t", 2), ("store", "B", "t")]],
    "P2": [[("load", "D", "B"), ("mul", "D", "D", 2)], [("mov", "t", "D"), ("add", "t", "t", -1), ("store", "B", "t")]],
}


def pyq_2015():
    orders = list(interleavings(P2015))
    finals = sorted({run_order(P2015, {"B": 2}, o)["B"] for o in orders})
    assert len(orders) == 6 and finals == [2, 3, 4]
    rows = []
    for o in orders:
        rows.append((" ".join(f"{p}{si+1}" for p, si in o), run_order(P2015, {"B": 2}, o)["B"]))

    def build(W):
        wide = W > 400
        els = [
            text_el("status", W / 2, 22, "P1: C=B-1; B=2C. P2: D=2B; B=D-1.", "middle", 11),
            {"id": "tb", "type": "table", "x": 16 if wide else 8, "y": 46, "cellW": (W - 32) // 2 if wide else (W - 16) // 2, "cellH": 22,
             "rows": [["interleaving", "final B"]], "header": True, "mono": True},
            text_el("note", W / 2, 0, "", "middle", 12),
        ]
        steps = [{
            "caption": "GATE 2015: P1 runs “C = B − 1; B = 2*C” and P2 runs “D = 2*B; B = D − 1”, both on the same B (initially 2). Each of the four statements is atomic, but the scheduler may interleave them in any order that keeps each process's own two statements in sequence: C(4,2) = 6 interleavings.",
            "patches": [],
        }]
        shown = []
        for label, val in rows:
            shown.append([label, str(val)])
            steps.append({
                "caption": f"Order {label}: the statements run in that sequence and B ends as {val}." + (" Both stores used a stale read — the last writer wins with a value computed from an old B." if val in (2, 4) else ""),
                "patches": [{"id": "tb", "set": {"rows": [["interleaving", "final B"]] + shown, "highlight": [[len(shown), 1]]}}],
            })
        steps.append({
            "caption": "The 6 interleavings end at B = 2, 3, 3, 2, 3, 4 — the distinct possible values are {2, 3, 4}, so the answer is 3. GATE 2015's key (3) is confirmed by enumeration.",
            "patches": [{"id": "note", "set": {"text": "distinct final values: {2, 3, 4} → answer 3", "tone": "success"}}],
        })
        h = 46 + 22 * (len(rows) + 2) + 36
        els[-1]["y"] = h - 22
        return {"title": "GATE 2015 walkthrough: distinct values of B", "height": h,
                "intro": "All 6 interleavings of P1's two statements and P2's two statements on shared B = 2.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 12. PYQ 2019 walkthrough: min and max of D ───────────────────────────────
def rmw(var, delta):
    return [[("load", "r", var)], [("add", "r", "r", delta)], [("store", var, "r")]]


P2019 = {"P1": rmw("D", 20), "P2": rmw("D", -50), "P3": rmw("D", 10)}


def pyq_2019():
    orders = list(interleavings(P2019))
    assert len(orders) == 1680
    finals = [run_order(P2019, {"D": 100}, o)["D"] for o in orders]
    lo, hi = min(finals), max(finals)
    assert (lo, hi) == (50, 130)
    vals = sorted(set(finals))

    def order_label(o):
        return "".join({"P1": "A", "P2": "B", "P3": "C"}[p] for p, _si in o)

    min_order = order_label(orders[finals.index(lo)])
    max_order = order_label(orders[finals.index(hi)])

    def build(W):
        wide = W > 400
        els = [
            text_el("status", W / 2, 22, "D=100; +20, -50, +10 races. Y-X=?", "middle", 11),
            {"id": "tb", "type": "table", "x": 16 if wide else 8, "y": 46, "cellW": (W - 32) // 3 if wide else (W - 16) // 3, "cellH": 22,
             "rows": [["", "trace", "final D"]], "header": True, "mono": True},
            box_el("lo", 40 if wide else 16, 130, 240 if wide else 150, 56, f"min X = {lo}", "success", 13),
            box_el("hi", 330 if wide else 180, 130, 240 if wide else 150, 56, f"max Y = {hi}", "danger", 13),
            text_el("note", W / 2, 220, "", "middle", 12),
        ]
        steps = [
            {"caption": "GATE 2019: three processes each do one read-modify-write on D = 100: P1 adds 20, P2 subtracts 50, P3 adds 10. Each operation is three instructions — load D into a register, add the constant, store back.",
             "patches": []},
            {"caption": "Key observation: the final D is always (the value some process loaded) + (that process's delta), written by the LAST store. So to find the extremes we only need to know which loads can be the last one.",
             "patches": []},
            {"caption": "There are 9 instructions in total and any interleaving is possible: 9!/(3!·3!·3!) = 1680 orders. Enumerating all of them (in the check script) gives final values only in a small set.",
             "patches": [{"id": "note", "set": {"text": f"possible final values of D: {vals}", "tone": "info"}}]},
            {"caption": f"Minimum: make P2's store the last one, with P2 having loaded 100 before anyone else stored. Order “{min_order}” (A=P1, B=P2, C=P3) does exactly that: 100 − 50 = {lo}.",
             "patches": [
                 {"id": "tb", "set": {"rows": [["", "trace", "final D"], ["min", min_order, str(lo)]], "highlight": [[1, 2]]}},
                 {"id": "lo", "set": {"tone": "success", "fill": "success", "label": f"min X = {lo}"}}]},
            {"caption": f"Maximum: make P3's store the last one, with P3 having loaded 120 — the value after P1's store. Order “{max_order}” (letters: A=P1, B=P2, C=P3): P1 completes (D=120), P3 loads 120, P2 completes (D=70), then P3 stores 130.",
             "patches": [
                 {"id": "tb", "set": {"rows": [["", "trace", "final D"], ["min", min_order, str(lo)], ["max", max_order, str(hi)]], "highlight": [[2, 2]]}},
                 {"id": "hi", "set": {"tone": "danger", "fill": "danger", "label": f"max Y = {hi}"}}]},
            {"caption": "Why the minimum cannot be lower: the smallest delta is −50, and the smallest value any load can see is the initial 100, so the smallest possible final value is 100 − 50 = 50.",
             "patches": []},
            {"caption": "No interleaving can do better: a load can see at most 120 (only P1's store from the initial 100 can raise D before P3's load), and no delta is larger than +20 on a load of at most 100. So X = 50 and Y = 130 exactly.",
             "patches": []},
            {"caption": f"Y − X = {hi} − {lo} = {hi - lo}. GATE 2019's key (80) is confirmed by full enumeration of all 1680 interleavings.",
             "patches": [{"id": "note", "set": {"text": f"Y - X = {hi} - {lo} = {hi - lo}  (answer 80)", "tone": "success"}}]},
        ]
        return {"title": "GATE 2019 walkthrough: min and max of D", "height": 260,
                "intro": "D = 100 with three racing read-modify-writes: +20, -50, +10. The minimum and maximum final values over all 1680 interleavings.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 13. PYQ 2024 walkthrough: possible (a, b) pairs ─────────────────────────
P2024 = {
    "T1": [[("load", "r", "a"), ("add", "r", "r", 1), ("store", "a", "r")],
           [("load", "r", "b"), ("add", "r", "r", 1), ("store", "b", "r")]],
    "T2": [[("load", "r", "b"), ("mul", "r", "r", 2), ("store", "b", "r")],
           [("load", "r", "a"), ("mul", "r", "r", 2), ("store", "a", "r")]],
}


def pyq_2024():
    orders = list(interleavings(P2024))
    combos = sorted({(run_order(P2024, {"a": 1, "b": 1}, o)["a"], run_order(P2024, {"a": 1, "b": 1}, o)["b"]) for o in orders})
    assert len(orders) == 6 and combos == [(3, 3), (4, 3), (4, 4)]

    def build(W):
        wide = W > 400
        els = [
            text_el("status", W / 2, 22, "a=b=1. T1: +1,+1. T2: *2,*2.", "middle", 11),
            {"id": "tb", "type": "table", "x": 16 if wide else 8, "y": 46, "cellW": (W - 32) // 3 if wide else (W - 16) // 3, "cellH": 22,
             "rows": [["interleaving", "a", "b"]], "header": True, "mono": True},
            text_el("note", W / 2, 0, "", "middle", 12),
        ]
        steps = [{
            "caption": "GATE 2024-1: T1 runs “a = a + 1; b = b + 1” and T2 runs “b = 2*b; a = 2*a”, starting from a = b = 1. Each statement is atomic. The four statements can interleave in C(4,2) = 6 orders.",
            "patches": [],
        }]
        shown = []
        for o in orders:
            mem = run_order(P2024, {"a": 1, "b": 1}, o)
            label = " ".join(f"{p}{si+1}" for p, si in o)
            shown.append([label, str(mem["a"]), str(mem["b"])])
            steps.append({
                "caption": f"Order {label}: final (a, b) = ({mem['a']}, {mem['b']}).",
                "patches": [{"id": "tb", "set": {"rows": [["interleaving", "a", "b"]] + shown, "highlight": [[len(shown), 1], [len(shown), 2]]}}],
            })
        steps.append({
            "caption": "The 6 orders give (a, b) ∈ {(4,4), (4,3), (3,3)} — three distinct combinations, matching option A of GATE 2024-1. Note (3,4) never occurs: for a = 3, T1's a-increment must be last, and then T2's a-doubling ran before it, giving a = 4.",
            "patches": [{"id": "note", "set": {"text": "possible (a,b): (4,4), (4,3), (3,3) → option A", "tone": "success"}}],
        })
        h = 46 + 22 * (len(shown) + 2) + 36
        els[-1]["y"] = h - 22
        return {"title": "GATE 2024 walkthrough: possible (a, b) pairs", "height": h,
                "intro": "All 6 interleavings of T1's and T2's statements on a = b = 1, and the resulting (a, b) pairs.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 14. PYQ 2016-2 walkthrough: which requirement does turn violate? ─────────
def pyq_2016():
    progs, init = strict_alternation()
    assert me_holds(progs, init)
    assert progress_witness(progs, {"turn": 0}) is not None
    checks = [
        ("mutual exclusion", True, "P0 enters only when turn=0, P1 only when turn=1 — the two conditions can never hold at once, so both can never be inside."),
        ("progress", False, "With turn=1 and P1 parked in its remainder, P0's while(turn==1) never ends: nobody is inside, yet P0 cannot enter. Progress is violated."),
        ("bounded waiting", True, "With two processes, a waiter is overtaken at most once (n−1 = 1) — the turn hands over exactly. Bounded waiting holds."),
    ]

    def build(W):
        wide = W > 400
        els = [
            text_el("status", W / 2, 22, "P0: while(turn==1); CS; turn=1.", "middle", 11),
            {"id": "tb", "type": "table", "x": 30 if wide else 12, "y": 50, "cellW": (W - 60) // 2 if wide else (W - 24) // 2, "cellH": 30,
             "rows": [["requirement", "holds?"]], "header": True, "mono": True},
            text_el("note", W / 2, 200, "", "middle", 12),
        ]
        steps = [
            {"caption": "GATE 2016-2 gives the strict-alternation solution and asks which statement is TRUE. Check each of the three requirements against this code, one by one.",
             "patches": []},
            {"caption": "The shared variable turn starts at 0. P0's entry is “while (turn == 1)” and its exit sets turn = 1; P1's entry is “while (turn == 0)” and its exit sets turn = 0.",
             "patches": []},
            {"caption": "First question for each requirement: can a small interleaving break it? Try mutual exclusion — can both be inside at once?",
             "patches": []},
        ]
        shown = []
        for name, holds, why in checks:
            shown.append([name, "YES" if holds else "NO"])
            steps.append({
                "caption": f"{name}: {'holds' if holds else 'VIOLATED'}. {why}",
                "patches": [
                    {"id": "tb", "set": {"rows": [["requirement", "holds?"]] + shown, "highlight": [[len(shown), 1]]}},
                ],
            })
        steps.append({
            "caption": "Mutual exclusion: yes. Progress: NO — a process that wants to enter twice in a row must wait for the other even if the other never asks. Bounded waiting: yes. The solution violates the progress requirement — GATE 2016-2's answer is option C.",
            "patches": [{"id": "note", "set": {"text": "violates progress → option C", "tone": "danger"}}],
        })
        steps.append({
            "caption": "So option A (correct solution) is false, B (violates mutual exclusion) is false, D (violates bounded waiting) is false — only C is true. This is the pattern for every 'which property is violated' question: build the small witness interleaving for each property.",
            "patches": [{"id": "note", "set": {"text": "A false, B false, D false — answer C"}}],
        })
        return {"title": "GATE 2016-2 walkthrough: property checklist", "height": 250,
                "intro": "Strict alternation with the turn variable: test mutual exclusion, progress and bounded waiting one by one.",
                "elements": els, "steps": steps}

    return responsive(build)


SCENES = {
    "os-critical-section-race": race,
    "os-critical-section-atomic": atomic,
    "os-critical-section-outcomes": outcomes_scene,
    "os-critical-section-structure": structure,
    "os-critical-section-reqs": reqs,
    "os-critical-section-alternation": alternation,
    "os-critical-section-flagorder": flagorder,
    "os-critical-section-checkset": checkset,
    "os-critical-section-s1s2": s1s2,
    "os-critical-section-bwait": bwait,
    "os-critical-section-pyq-2015": pyq_2015,
    "os-critical-section-pyq-2019": pyq_2019,
    "os-critical-section-pyq-2024": pyq_2024,
    "os-critical-section-pyq-2016": pyq_2016,
}

if __name__ == "__main__":
    for name, fn in SCENES.items():
        assert 8 <= len(fn()["steps"]) <= 25, name
        print(save_viz(name, fn()))
