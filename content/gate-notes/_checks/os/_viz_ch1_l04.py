"""Scenes for OS Chapter 1, Lesson 4 (process states, PCB, context switching),
generated from oslib_c1_04.

    python3 content/gate-notes/_checks/os/_viz_ch1_l04.py --write   # regenerate
    python3 content/gate-notes/_checks/os/_viz_ch1_l04.py           # check they are current

Every scene name starts with "os-process-states-" (max 40 chars) so parallel
writers never clash.
"""
import sys
import pathlib

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from oslib_c1_04 import (  # noqa: E402
    save_viz, STATES5, TRANSITIONS5, VALID5, invalid_pairs, STATES7, TRANSITIONS7,
    lifecycle_trace, LIFE_GANTT, LIFE_T1, queue_sim, SCHEDULERS, DISPATCHER,
    PCB_GROUPS, CONTEXT_SWITCH_STEPS, context_switch_us, CS_S_MS, OVERHEAD_QS,
    OVERHEADS, overhead, ready_entries, pyq_2025, statements_2009, statements_2020,
    not_possible_2024, pyq_1996, pyq_it2006, diagram_2002, ready_max_2015,
    preemptive_from_edges,
)
from _vizkit import responsive, num  # noqa: E402


def step(caption, patches):
    assert len(caption) <= 400, f"caption too long ({len(caption)}): {caption[:60]}"
    return {"caption": caption, "patches": patches}


def setp(eid, **kw):
    return {"id": eid, "set": kw}


# ── shared diagram helpers ───────────────────────────────────────────────────
def state_nodes(pos, labels, r=32, rmap=None):
    """pos: {id: (cx, cy)} in insertion order; labels: {id: full state name}.
    The full name is the node's own label, sized to fit inside the circle, so no
    arrow (which snaps to the circle outline) can cross it. rmap overrides r per id."""
    els = []
    for sid, (cx, cy) in pos.items():
        rr = rmap[sid] if rmap and sid in rmap else r
        els.append({"id": sid, "type": "node", "cx": cx, "cy": cy, "r": rr,
                    "label": labels[sid], "size": 13, "tone": "muted"})
    return els


def state_edges(edges, pos, hide_labels=False, label_at=None):
    """edges: [(eid, from, to, label, curve)] — arrows start hidden; labels are text
    elements placed beside each edge on the bulge side, clear of the arc (engine
    formula: bezier midpoint pushed past the max bulge), anchored to grow away
    from the line. On the phone canvas label_at gives each label's place
    {eid: (x, y, anchor)}; hide_labels parks the rest off the canvas."""
    els = []
    # The player bends each arrow to the left of its own direction for a positive
    # curve, so a reversed pair written as (c, -c) would draw on one path; it is
    # drawn apart by giving both the same curve (each then bends to its own side).
    eff = {}
    for eid, frm, to, label, curve in edges:
        has_rev = any(f2 == to and t2 == frm for _e, f2, t2, _l, _c in edges)
        # A pair (there and back) bends apart: both positive, so each goes to its own left.
        eff[eid] = (abs(curve or 0) or 0.25) if has_rev else (curve or 0)
    for eid, frm, to, label, _c in edges:
        curve = eff[eid]
        e = {"id": eid, "type": "arrow", "from": frm, "to": to, "head": "end", "hidden": True}
        if curve:
            e["curve"] = curve
        els.append(e)
        if label:
            (x1, y1), (x2, y2) = pos[frm], pos[to]
            mx, my = (x1 + x2) / 2, (y1 + y2) / 2
            dx, dy = x2 - x1, y2 - y1
            ln = max((dx * dx + dy * dy) ** 0.5, 1)
            nx, ny = -dy / ln, dx / ln
            s = 1 if curve >= 0 else -1
            off = abs(curve) * ln * 0.25 + 19
            anchor = "start" if nx * s > 0.3 else ("end" if nx * s < -0.3 else "middle")
            x, y = mx + nx * off * s, my + ny * off * s + 4
            if label_at and eid in label_at:
                x, y, anchor = label_at[eid]
            elif hide_labels:
                x, y = 0, -100
            els.append({"id": eid + "-l", "type": "text", "x": x, "y": y,
                        "text": label, "anchor": anchor, "size": 13, "tone": "muted"})
    return els


def reveal_nodes(pos):
    return [setp(sid, tone="ink") for sid in pos]


def reveal_edge(eid):
    return [setp(eid, hidden=False, tone="accent")]


def done_edges(eids):
    return [setp(e, tone="success") for e in eids]


# Five-state diagram geometry, wide and narrow.
POS5_W = {"new": (70, 115), "ready": (235, 115), "run": (400, 115), "wait": (400, 270), "term": (565, 115)}
# Phone: the same shape as on paper (new and terminated on top, ready and
# running, waiting below), so every arrow keeps its label beside it.
POS5_N = {"new": (60, 60), "ready": (60, 200), "run": (280, 200), "wait": (170, 330), "term": (276, 62)}
R5_N = {"new": 30, "ready": 32, "run": 32, "wait": 32, "term": 46}
LABEL5_N = {"e-admit": (70, 132, "start"), "e-disp": (170, 240, "middle"), "e-pre": (170, 170, "middle"),
            "e-io": (240, 272, "start"), "e-ev": (100, 272, "end"), "e-exit": (290, 132, "start")}
FULL5 = {"new": "new", "ready": "ready", "run": "running", "wait": "waiting", "term": "terminated"}
R5 = {"term": 40}
EDGES5 = [
    ("e-admit", "new", "ready", "admit", 0),
    ("e-disp", "ready", "run", "dispatch", 0.22),
    ("e-pre", "run", "ready", "preempt", -0.32),
    ("e-io", "run", "wait", "I/O wait", -0.15),
    ("e-ev", "wait", "ready", "event done", -0.25),  # bends to the open side, away from I/O wait
    ("e-exit", "run", "term", "exit", 0),
]
EDGES5_N = EDGES5  # the same bends on a phone
EDGE_CAPS = {
    "e-admit": "admit: the long-term scheduler loads a new job into memory; state new -> ready. It now waits in the ready queue.",
    "e-disp": "dispatch: the short-term scheduler picks this process and the dispatcher loads its PCB; state ready -> running. It is the only process on the CPU.",
    "e-pre": "preempt: a timer interrupt fires when the quantum ends; state running -> ready. This edge is what makes a scheduler PREEMPTIVE.",
    "e-io": "I/O wait: the process itself calls read() or waits for an event; state running -> waiting. The CPU is released voluntarily.",
    "e-ev": "event done: the device finishes and an interrupt moves the process back; state waiting -> ready. It rejoins the ready queue.",
    "e-exit": "exit: the process runs its last instruction (or is killed); state running -> terminated. The kernel frees its resources.",
}


def five_state():
    def build(W):
        wide = W > 400
        pos = POS5_W if wide else POS5_N
        edges = EDGES5 if wide else EDGES5_N
        H = 330 if wide else 410
        els = state_nodes(pos, FULL5, r=30, rmap=R5 if wide else R5_N)
        els += state_edges(edges, pos, hide_labels=not wide, label_at=None if wide else LABEL5_N)
        els.append({"id": "note", "type": "text", "x": 20, "y": H - 22, "text": "", "size": 13, "tone": "accent"})
        return {"title": "The five-state process model", "height": H,
                "intro": "Every process is always in exactly one of five states. Watch the six valid transitions appear one by one, each with its cause.",
                "elements": els, "steps": five_steps()}
    return responsive(build)


def five_steps():
    out = [step("Five states: a process is new before it is loaded, ready when waiting for the CPU, running while on the CPU, waiting when blocked on I/O or an event, and terminated when done. A process is always in exactly one of them.",
                reveal_nodes(POS5_W) + [setp("note", text="the five states")])]
    for eid, _f, _t, label, _c in EDGES5:
        out.append(step(EDGE_CAPS[eid], reveal_edge(eid) + [setp("note", text=label)]))
    out.append(step("All six transitions: admit, dispatch, preempt, I/O wait, event done, exit. Note what is missing: there is NO arrow from waiting to running — a blocked process must pass through ready first. That single fact answers GATE 2020 and GATE 2024.",
                   done_edges([e[0] for e in EDGES5]) + [setp("note", text="6 valid transitions")]))
    return out


# ── 2. One process's whole life: state timeline + queues ─────────────────────
def lifecycle():
    def build(W):
        wide = W > 400
        g = {"id": "g", "type": "gantt", "x": 20, "y": 56, "w": 600 if wide else 300, "h": 46,
             "t0": 0, "t1": LIFE_T1, "bars": [], "cursor": 0, "label": "P's states over time", "size": 15}
        els = [g,
               {"id": "st", "type": "text", "x": 20, "y": 140, "text": "P: new", "size": 13, "tone": "accent"},
               {"id": "rq", "type": "queue", "x": 20, "y": 174 if wide else 176, "cell": 42 if wide else 40, "cap": 6,
                "items": [], "label": "ready queue"},
               {"id": "dq", "type": "queue", "x": 20, "y": 238 if wide else 244, "cell": 42 if wide else 40, "cap": 4,
                "items": [], "label": "disk queue"},
               {"id": "note", "type": "text", "x": 20, "y": 298 if wide else 306, "text": "", "size": 13, "tone": "accent"}]
        return {"title": "One process through its states", "height": 330,
                "intro": "Follow process P from creation to exit: the timeline shows its state, the queues show who else is waiting. Each event is one state transition.",
                "elements": els, "steps": life_steps()}
    return responsive(build)


def life_steps():
    ev = lifecycle_trace()
    bar_specs = [(f, t, l, tone) for f, t, l, tone in LIFE_GANTT]
    # bar index revealed after each event
    after = [0, 1, 2, 3, 4, 5, 6, 7]
    caps = [
        "P is created (state new) and the long-term scheduler admits it: new -> ready. It joins the ready queue behind nobody.",
        "The short-term scheduler dispatches P at once: ready -> running. The timeline bar starts: P is on the CPU.",
        "At t = 4 the timer interrupt fires: the quantum is over, so P is preempted: running -> ready. It goes to the BACK of the ready queue, behind Q.",
        "At t = 6 the scheduler dispatches P again (Q is still waiting): ready -> running. Second CPU burst.",
        "At t = 8 P calls read(): running -> waiting. P leaves the CPU voluntarily and joins the disk queue; the CPU is free for Q.",
        "At t = 13 the disk interrupt fires: the I/O is done, waiting -> ready. P rejoins the ready queue at the back.",
        "At t = 15 P is dispatched again: ready -> running. It finishes its remaining work.",
        "At t = 19 P executes its last instruction: running -> terminated. The kernel frees its memory and PCB.",
    ]
    out = []
    for i, e in enumerate(ev):
        bars = [{"from": num(f), "to": num(t), "label": l, "tone": tone, "fill": tone}
                for f, t, l, tone in bar_specs[:after[i]]]
        out.append(step(caps[i], [
            setp("g", bars=bars, cursor=num(e["t"])),
            setp("st", text=f"P: {e['to']}"),
            setp("rq", items=e["ready"]),
            setp("dq", items=e["dev"]),
            setp("note", text=e["cause"]),
        ]))
    out.append(step(f"P's whole life had {len(ev)} state changes: new->ready->running->ready->running->waiting->ready->running->terminated. The CPU was busy only during the running bars; during the wait bar another process (Q) used it.",
                   [setp("g", bars=[{"from": num(f), "to": num(t), "label": l, "tone": tone, "fill": tone}
                                     for f, t, l, tone in bar_specs], cursor=LIFE_T1),
                    setp("st", text="P: terminated"), setp("note", text="8 state changes")]))
    return out


# ── 3. The full transition table (which pairs are valid) ─────────────────────
def transitions():
    def build(W):
        wide = W > 400
        header = ["from"] + ["new", "ready", "running", "waiting", "term"]
        rows = [header]
        for a in STATES5:
            row = ["term" if a == "terminated" else a]
            for b in STATES5:
                if a == b:
                    row.append("-")
                elif (a, b) in VALID5:
                    row.append("yes")
                else:
                    row.append("no")
            rows.append(row)
        els = [{"id": "tb", "type": "table", "x": 20, "y": 56, "cellW": 100 if wide else 52,
                "cellH": 30, "rows": rows, "header": True, "mono": True},
               {"id": "note", "type": "text", "x": 20, "y": 282 if wide else 264, "text": "", "size": 13, "tone": "accent"}]
        return {"title": "Which state transitions are valid?", "height": 300 if wide else 290,
                "intro": "Every ordered pair of the five states, tested against the model: green path = a real transition, no = impossible. Rows light up one at a time.",
                "elements": els, "steps": trans_steps(rows)}
    return responsive(build)


def trans_steps(rows):
    out = []
    row_cap = {
        "new": "to ready (admit) only.",
        "ready": "to running (dispatch) only.",
        "running": "to ready (preempt), waiting (I/O) or terminated (exit).",
        "waiting": "only to ready (event done) — waiting -> running is impossible, a blocked process must wake to ready first.",
        "terminated": "nowhere — a terminated process is gone.",
    }
    for i in range(1, 6):
        a = STATES5[i - 1]
        hi = [[i, j] for j in range(6)]
        if a == "waiting":
            hi = [[i, 3]]  # row i = waiting, col 3 = running: the famous impossible pair
        out.append(step(f"From {a}: " + row_cap[a],
                        [setp("tb", highlight=hi), setp("note", text=f"from {a}")]))
    bad = invalid_pairs()
    out.append(step(f"The complete rule: {len(TRANSITIONS5)} valid transitions, {len(bad)} impossible pairs. The two GATE favourites: waiting -> running is NO, and ready -> waiting is NO (only a running process can request I/O).",
                   [setp("tb", highlight=[[4, 3], [2, 4]]), setp("note", text="waiting->running? NO")]))
    return out


# ── 4. Preemptive vs non-preemptive diagrams ─────────────────────────────────
def preempt():
    def build(W):
        wide = W > 400
        if wide:
            L = {"new": (70, 120), "ready": (235, 120), "run": (400, 120), "wait": (400, 235), "term": (565, 120)}
            R = {("r-" + k): (v[0], v[1] + 190) for k, v in L.items()}
            H = 480
        else:
            # Phone: two compact copies of the paper shape, one above the other.
            L = {"new": (60, 70), "ready": (60, 175), "run": (280, 175), "wait": (170, 270), "term": (276, 70)}
            R = {("r-" + k): (v[0], v[1] + 300) for k, v in L.items()}
            H = 650
        fullR = {("r-" + k): v for k, v in FULL5.items()}
        if wide:
            els = (state_nodes(L, FULL5, r=30, rmap=R5)
                   + state_nodes(R, fullR, r=26, rmap={"r-term": 36}))
        else:
            els = (state_nodes(L, FULL5, r=32, rmap={"term": 46})
                   + state_nodes(R, fullR, r=32, rmap={"r-term": 46}))
        def ed(prefix, frm, to, label, curve=0):
            # the right diagram is the same drawing, so only its extra edge is labelled
            if prefix == "r-":
                label = None
            return (prefix + frm + "-" + to, ("r-" + frm) if prefix == "r-" else frm,
                    ("r-" + to) if prefix == "r-" else to, label, curve)
        base = [("new", "ready", "admit", 0), ("ready", "run", "dispatch", 0),
                ("run", "wait", "I/O wait", -0.15), ("wait", "ready", "event done", 0.25),
                ("run", "term", "exit", 0)]
        edges = [ed("l-", *b) for b in base] + [ed("r-", *b) for b in base] + \
                [("r-pre", "r-run", "r-ready", "preempt", -0.35)]
        for e in edges:
            if e[0] == "r-ready-run":
                edges[edges.index(e)] = ("r-ready-run", "r-ready", "r-run", None, 0.25)
            if e[0] == "r-pre":
                edges[edges.index(e)] = ("r-pre", "r-run", "r-ready", "preempt", -0.35)
        label_at = None if wide else {
            "l-new-ready": (70, 122, "start"), "l-ready-run": (170, 163, "middle"),
            "l-run-wait": (238, 232, "start"), "l-wait-ready": (102, 232, "end"),
            "l-run-term": (290, 122, "start"), "r-pre": (170, 446, "middle")}
        els += state_edges(edges, {**L, **R}, hide_labels=not wide, label_at=label_at)
        els.append({"id": "t1", "type": "text", "x": 170, "y": 60 if wide else 22,
                    "text": "non-preemptive", "anchor": "middle", "size": 14, "tone": "muted"})
        els.append({"id": "t2", "type": "text", "x": 170, "y": 250 if wide else 322,
                    "text": "preemptive", "anchor": "middle", "size": 14, "tone": "muted"})
        els.append({"id": "note", "type": "text", "x": 20, "y": H - 22 if wide else H - 20, "text": "", "size": 13, "tone": "accent"})
        return {"title": "Preemptive vs non-preemptive: one arrow", "height": H,
                "intro": "Both diagrams have the same five states. The only difference is the single running -> ready arrow: with it the OS is preemptive, without it non-preemptive.",
                "elements": els, "steps": preempt_steps()}
    return responsive(build)


def preempt_steps():
    l_nodes = list(POS5_W)  # just for ids order
    l_ids = ["new", "ready", "run", "wait", "term"]
    r_ids = ["r-" + s for s in ["new", "ready", "run", "wait", "term"]]
    l_edges = ["l-new-ready", "l-ready-run", "l-run-wait", "l-wait-ready", "l-run-term"]
    r_edges = ["r-new-ready", "r-ready-run", "r-run-wait", "r-wait-ready", "r-run-term"]
    out = [step("Left: a non-preemptive OS. Once a process is dispatched it runs until it blocks or exits — the scheduler never takes the CPU away.",
                [setp(i, tone="ink") for i in l_ids] + [setp("t1", tone="ink"), setp("note", text="non-preemptive")]),
           step("Its five transitions: admit, dispatch, I/O wait, event done, exit. There is no running -> ready edge.",
                [setp(e, hidden=False, tone="success") for e in l_edges] + [setp("note", text="no preempt edge")]),
           step("Right: the same OS with preemption. All the same states and transitions...",
                [setp(i, tone="ink") for i in r_ids] + [setp("t2", tone="ink"), setp("note", text="preemptive")]),
           step("...plus ONE extra arrow: running -> ready, caused by the timer interrupt. That single edge is the whole difference between preemptive and non-preemptive scheduling.",
                [setp(e, hidden=False, tone="success") for e in r_edges]
                + [setp("r-pre", hidden=False, tone="accent"), setp("note", text="run -> ready added")]),
           step("GATE 1996's diagram has the running -> ready arrow, so it is a PREEMPTIVE scheduler (option B). IT 2006's diagram lacks it, so 'uses preemptive scheduling' must be FALSE (option B). One arrow decides both.",
                done_edges(r_edges + ["r-pre"]) + [setp("note", text="one arrow decides")]),
           ]
    return out


# ── 5. The seven-state (suspended) model ─────────────────────────────────────
# Three rows: the basic path across the top, waiting under running, the two
# suspend states below-left, so each there-and-back pair has open space for its words.
POS7_W = {"new": (70, 75), "ready": (255, 75), "run": (445, 75), "wait": (445, 240),
          "term": (585, 75), "rsusp": (110, 255), "wsusp": (300, 395)}
POS7_N = {"new": (60, 60), "ready": (60, 200), "run": (280, 200), "wait": (280, 350),
          "term": (276, 62), "rsusp": (60, 350), "wsusp": (170, 490)}
R7_N = {"new": 30, "ready": 32, "run": 32, "wait": 32, "term": 46, "rsusp": 46, "wsusp": 50}
LABEL7_N = {**LABEL5_N, "e-disp": (170, 236, "middle"), "e-io": (292, 278, "start"), "e-ev": (178, 300, "start"),
            "e-s1": (48, 278, "end"), "e-a1": (76, 278, "start"), "e-s2": (262, 436, "start"),
            "e-a2": (196, 410, "end"), "e-es": (90, 450, "end")}
FULL7 = {"new": "new", "ready": "ready", "run": "running", "wait": "waiting", "term": "terminated",
         "rsusp": "ready suspend", "wsusp": "waiting suspend"}
R7 = {"term": 40, "rsusp": 48, "wsusp": 56}
EDGES7_W = [e if e[0] != "e-ev" else ("e-ev", "wait", "ready", "event done", 0.3) for e in EDGES5] + [
    ("e-s1", "ready", "rsusp", "suspend", 0.3),
    ("e-a1", "rsusp", "ready", "activate", -0.3),
    ("e-s2", "wait", "wsusp", "suspend", 0.35),
    ("e-a2", "wsusp", "wait", "activate", -0.35),
    ("e-es", "wsusp", "rsusp", "event done", -0.4),
]
# Phone: the same bends, but "event done" runs straight (waiting sits under running).
EDGES7_N = [e if e[0] != "e-ev" else ("e-ev", "wait", "ready", "event done", 0) for e in EDGES7_W]


def seven_state():
    def build(W):
        wide = W > 400
        pos = POS7_W if wide else POS7_N
        edges = EDGES7_W if wide else EDGES7_N
        H = 490 if wide else 594
        els = state_nodes(pos, FULL7, r=30, rmap=R7 if wide else R7_N)
        els += state_edges(edges, pos, hide_labels=not wide, label_at=None if wide else LABEL7_N)
        els.append({"id": "note", "type": "text", "x": 20, "y": H - 22, "text": "", "size": 13, "tone": "accent"})
        return {"title": "The seven-state model with suspend", "height": H,
                "intro": "Under memory pressure the medium-term scheduler swaps a process out entirely. Two more states appear: ready-suspend and waiting-suspend. Watch all eleven transitions.",
                "elements": els, "steps": seven_steps()}
    return responsive(build)


def seven_steps():
    caps = list(EDGE_CAPS.items()) + [
        ("e-s1", "suspend: the medium-term scheduler swaps a READY process out of memory (ready -> ready suspend). Its PCB stays; only the image leaves RAM."),
        ("e-a1", "activate: memory frees up and the process is swapped back in (ready suspend -> ready). It rejoins the ready queue."),
        ("e-s2", "a WAITING process can also be swapped out (waiting -> waiting suspend) — it is not using the CPU anyway, so its memory is the first to go."),
        ("e-a2", "swapped back in, still waiting (waiting suspend -> waiting)."),
        ("e-es", "if its I/O completes while it is on disk, it moves to ready suspend — it cannot go straight to ready, because ready means IN memory."),
    ]
    out = [step("Seven states: the five basic ones plus ready-suspend and waiting-suspend. A suspended process is swapped out of memory; its PCB remains in the kernel.",
                reveal_nodes(POS7_W) + [setp("note", text="7 states")])]
    for eid, cap in caps:
        frm, to = next((f, t) for e, f, t, _l, _c in EDGES7_W if e == eid)
        out.append(step(cap, reveal_edge(eid) + [setp("note", text=f"{FULL7[frm]} → {FULL7[to]}")]))
    out.append(step("Eleven transitions. The suspend/activate pair exists because of memory pressure: swapping frees RAM for the processes that are actually running. GATE rarely asks the full seven-state model, but it DOES ask 'a suspended blocked process whose I/O finishes goes to ready-suspend'.",
                   done_edges([c[0] for c in caps]) + [setp("note", text="11 transitions")]))
    return out


# ── 6. Worked example: suspended while its I/O is pending ────────────────────
def suspend_io():
    """P runs, requests disk I/O, is swapped out while waiting, the I/O finishes on
    disk, then P is swapped back in and runs again."""
    chain = ["running", "waiting", "w-suspend", "r-suspend", "ready", "running"]
    times = ["t=8 read()", "t=8", "t=9 swap out", "t=13 I/O done", "t=15 swap in", "t=15"]

    def build(W):
        wide = W > 400
        if wide:
            xs = [20 + i * 102 for i in range(6)]
            y = 80
            H = 200
        else:
            xs = [95] * 6
            y = 0
            H = 460
        els = []
        for i, (name, t) in enumerate(zip(chain, times)):
            if wide:
                x, yy = xs[i], y
            else:
                x, yy = xs[i], 40 + i * 66
            els.append({"id": f"b{i}", "type": "box", "x": x, "y": yy, "w": 94 if wide else 150, "h": 56,
                        "label": name, "size": 13, "tone": "muted"})
            els.append({"id": f"tt{i}", "type": "text", "x": (x + 47) if wide else (x + 75), "y": yy + 46,
                        "text": t, "anchor": "middle", "size": 13, "tone": "muted"})
            if i:
                els.append({"id": f"a{i}", "type": "arrow", "from": f"b{i-1}", "to": f"b{i}",
                            "hidden": True, "head": "end"})
        els.append({"id": "note", "type": "text", "x": 20, "y": H - 22, "text": "", "size": 13, "tone": "accent"})
        return {"title": "Suspended while its I/O is pending (worked example)", "height": H,
                "intro": "P asks the disk for data, is swapped out while waiting, the disk finishes meanwhile, and P is swapped back in. Follow the six boxes.",
                "elements": els, "steps": susp_steps()}
    return responsive(build)


def susp_steps():
    caps = [
        "At t = 8 P calls read(): running -> waiting. It joins the disk queue and releases the CPU.",
        "At t = 9 memory is needed elsewhere: the medium-term scheduler swaps P out: waiting -> waiting suspend. P's image goes to disk.",
        "At t = 13 the disk interrupt fires — P's I/O is done while P is still swapped out: waiting suspend -> ready suspend (NOT ready: ready means in memory).",
        "At t = 15 memory frees up: ready suspend -> ready. P is swapped back in and joins the ready queue.",
        "At t = 15 the short-term scheduler dispatches P: ready -> running. P resumes with its data ready.",
    ]
    out = []
    for i, cap in enumerate(caps):
        patches = [setp(f"b{i}", tone="accent", fill="accent"), setp(f"tt{i}", tone="ink")]
        if i:
            patches += [setp(f"a{i}", hidden=False), setp(f"b{i-1}", tone="success", fill="success")]
        if i == 2:
            patches.append(setp("b2", tone="warning", fill="warning"))
        patches.append(setp("note", text=["read()", "swap out", "I/O done on disk", "swap in", "dispatch"][i]))
        out.append(step(cap, patches))
    out.append(step("The key point: an event that completes while a process is suspended moves it to the corresponding SUSPENDED state (ready suspend), never straight into ready or running.",
                   [setp(f"b{i}", tone="success", fill="success") for i in range(6)]
                   + [setp("note", text="wake-up goes to ready suspend")]))
    return out


# ── 7. The three queues ──────────────────────────────────────────────────────
def queues():
    def build(W):
        wide = W > 400
        els = [
            {"id": "jq", "type": "queue", "x": 20, "y": 66 if wide else 50, "cell": 42 if wide else 34, "cap": 5, "items": ["J1", "J2", "J3"],
             "label": "job queue (disk)"},
            {"id": "rq", "type": "queue", "x": 20, "y": 170 if wide else 150, "cell": 42 if wide else 34, "cap": 5, "items": [],
             "label": "ready queue"},
            {"id": "dq", "type": "queue", "x": 20, "y": 262 if wide else 262, "cell": 42 if wide else 34, "cap": 4, "items": [],
             "label": "disk queue"},
            {"id": "cpu", "type": "box", "x": 420 if wide else 225, "y": 140 if wide else 145,
             "w": 190 if wide else 100, "h": 64, "label": "CPU: idle", "size": 13, "tone": "muted"},
            {"id": "a1", "type": "arrow", "from": "jq", "to": "rq", "label": "admit", "head": "end", "hidden": True},
            {"id": "a2", "type": "arrow", "from": "rq", "to": "cpu", "label": "dispatch", "head": "end", "hidden": True},
            {"id": "a3", "type": "arrow", "from": "cpu", "to": "dq", "label": "I/O req", "head": "end", "hidden": True},
            {"id": "a4", "type": "arrow", "from": "dq", "to": "rq", "label": "I/O done", "head": "end", "hidden": True},
            {"id": "note", "type": "text", "x": 20, "y": (310 if wide else 412), "text": "", "size": 13, "tone": "accent"},
        ]
        return {"title": "Job, ready and device queues", "height": 340 if wide else 470,
                "intro": "Every queue holds PCBs, not processes themselves. Jobs wait on disk, ready processes wait in memory for the CPU, blocked processes wait in a device queue. Watch J1 flow through the system.",
                "elements": els, "steps": queue_steps()}
    return responsive(build)


def queue_steps():
    sim = queue_sim()
    cpu_labels = ["CPU: idle", "CPU: J1", "CPU: J1", "CPU: J2", "CPU: J2", "CPU: J2", "CPU: J2", "CPU: J2"]
    arrows = [[], ["a1"], ["a1"], ["a2"], ["a3"], ["a2"], ["a4"], ["a1"]]
    out = []
    for i, s in enumerate(sim):
        patches = [setp("jq", items=s["job"]), setp("rq", items=s["ready"]),
                   setp("dq", items=s["dev"].get("disk", [])),
                   setp("cpu", label=cpu_labels[i], tone="accent" if "running" in s["note"] or "dispatch" in s["note"] else "muted"),
                   setp("note", text=s["note"][:52])]
        for a in arrows[i]:
            patches.append(setp(a, hidden=False, tone="accent"))
        out.append(step(s["note"] + ". Queues hold PCBs: the job queue on disk, the ready queue in memory, one queue per device.", patches))
    out.append(step("The ready queue is the one the CPU scheduler looks at; the job queue is what the long-term scheduler controls to set the degree of multiprogramming; each device has its own queue of waiting processes.",
                   [setp(a, tone="success") for a in ("a1", "a2", "a3", "a4")]
                   + [setp("note", text="PCBs in every queue")]))
    return out


# ── 8. The three schedulers and the dispatcher ───────────────────────────────
def schedulers():
    def build(W):
        wide = W > 400
        if wide:
            els = [
                {"id": "jobq", "type": "box", "x": 20, "y": 60, "w": 130, "h": 54, "label": "job queue", "size": 13, "tone": "muted"},
                {"id": "readyq", "type": "box", "x": 240, "y": 60, "w": 130, "h": 54, "label": "ready queue", "size": 13, "tone": "muted"},
                {"id": "cpu", "type": "box", "x": 470, "y": 60, "w": 150, "h": 54, "label": "CPU", "size": 13, "tone": "muted"},
                {"id": "susp", "type": "box", "x": 225, "y": 220, "w": 160, "h": 54, "label": "suspended (swap)", "size": 13, "tone": "muted", "dashed": True},
                {"id": "a-long", "type": "arrow", "from": "jobq", "to": "readyq", "label": "long-term", "head": "end", "hidden": True},
                {"id": "a-short", "type": "arrow", "from": "readyq", "to": "cpu", "label": "short-term", "head": "end", "hidden": True},
                {"id": "a-swapout", "type": "arrow", "from": "readyq", "to": "susp", "head": "end", "hidden": True, "curve": 0.3},
                {"id": "a-swapin", "type": "arrow", "from": "susp", "to": "readyq", "head": "end", "hidden": True, "curve": -0.3},
                {"id": "so-t", "type": "text", "x": 400, "y": 150, "text": "swap out", "anchor": "start", "size": 13, "tone": "muted"},
                {"id": "si-t", "type": "text", "x": 400, "y": 182, "text": "swap in", "anchor": "start", "size": 13, "tone": "muted"},
                {"id": "note", "type": "text", "x": 20, "y": 320, "text": "", "size": 13, "tone": "accent"},
            ]
            H = 350
        else:
            els = [
                {"id": "jobq", "type": "box", "x": 20, "y": 50, "w": 130, "h": 50, "label": "job queue", "size": 13, "tone": "muted"},
                {"id": "readyq", "type": "box", "x": 190, "y": 50, "w": 130, "h": 50, "label": "ready queue", "size": 13, "tone": "muted"},
                {"id": "cpu", "type": "box", "x": 105, "y": 150, "w": 130, "h": 50, "label": "CPU", "size": 13, "tone": "muted"},
                {"id": "susp", "type": "box", "x": 95, "y": 280, "w": 150, "h": 50, "label": "suspended (swap)", "size": 13, "tone": "muted", "dashed": True},
                {"id": "a-long", "type": "arrow", "from": "jobq", "to": "readyq", "label": "long-term", "head": "end", "hidden": True},
                {"id": "a-short", "type": "arrow", "from": "readyq", "to": "cpu", "label": "short-term", "head": "end", "hidden": True, "curve": 0.2},
                {"id": "a-swapout", "type": "arrow", "from": "cpu", "to": "susp", "head": "end", "hidden": True, "curve": 0.3},
                {"id": "a-swapin", "type": "arrow", "from": "susp", "to": "readyq", "head": "end", "hidden": True, "curve": -0.3},
                {"id": "so-t", "type": "text", "x": 140, "y": 212, "text": "swap out", "anchor": "end", "size": 13, "tone": "muted"},
                {"id": "si-t", "type": "text", "x": 186, "y": 240, "text": "swap in", "anchor": "start", "size": 13, "tone": "muted"},
                {"id": "note", "type": "text", "x": 20, "y": 380, "text": "", "size": 13, "tone": "accent"},
            ]
            H = 420
        return {"title": "Long-, short- and medium-term schedulers", "height": H,
                "intro": "Three schedulers move processes between the job queue, the ready queue, the CPU and the swap area. Each runs at a different rate for a different reason.",
                "elements": els, "steps": sched_steps()}
    return responsive(build)


def sched_steps():
    rows = [
        ("The LONG-TERM (job) scheduler moves jobs from the job queue on disk into the ready queue in memory. It runs rarely — seconds to minutes — and controls the DEGREE OF MULTIPROGRAMMING: how many processes are in memory at once.", "a-long", "long-term: job -> ready"),
        ("The SHORT-TERM (CPU) scheduler picks which ready process runs next on the CPU. It runs every few milliseconds — every time a process blocks, exits or is preempted — because the CPU must never sit idle while work waits.", "a-short", "short-term: ready -> CPU"),
        ("Between them sits the DISPATCHER: it saves the old process's state, switches the address space, loads the new PCB and jumps to it. Its whole runtime is dispatch latency — pure overhead.", "a-short", "dispatcher work"),
        ("The MEDIUM-TERM scheduler swaps whole processes out to disk (suspend) and back in (activate), to free memory or improve the mix of CPU-bound and I/O-bound processes. It runs occasionally, under memory pressure.", "a-swapout", "medium-term: suspend"),
        ("Swap-in completes the picture: a suspended process returns to the ready queue, not straight to the CPU.", "a-swapin", "medium-term: activate"),
    ]
    out = []
    for cap, arrow, note in rows:
        out.append(step(cap, [setp(arrow, hidden=False, tone="accent"), setp("note", text=note)]))
    out.append(step("Frequency is the tell: short-term runs every few ms (it must), long-term every few seconds or minutes (it may), medium-term only when memory is tight. In a system without swapping the medium-term scheduler does not exist.",
                   [setp(a, tone="success") for a in ("a-long", "a-short", "a-swapout", "a-swapin")]
                   + [setp("note", text="3 schedulers + dispatcher")]))
    return out


# ── 9. The PCB fills in as the process lives ──────────────────────────────────
PCB_DISPLAY = [
    ("process id (PID)", "identification", "4021"),
    ("parent PID", "identification", "3900"),
    ("program counter", "processor state", "0x00401036"),
    ("CPU registers", "processor state", "eax=7, ebx=2"),
    ("process state", "processor state", "running"),
    ("priority", "scheduling", "120"),
    ("queue pointers", "scheduling", "ready node 17"),
    ("CPU time used", "scheduling", "3.2 s"),
    ("segment limits", "memory", "segment bounds"),
    ("page-table base", "memory", "0x5C00"),
    ("open files/devices", "I/O status", "stdin, fd 3"),
    ("user, limits", "accounting", "owner, 1 h"),
]


def pcb():
    rows_all = [["PCB field", "group", "example"]] + [list(r) for r in PCB_DISPLAY]

    def build(W):
        wide = W > 400
        els = [{"id": "tb", "type": "table", "x": 20, "y": 50,
                "cellW": 150 if wide else 112, "cellH": 26, "rows": [rows_all[0]], "header": True},
               {"id": "st", "type": "text", "x": 20, "y": 410, "text": "state: (none)",
                "size": 13, "tone": "accent"},
               {"id": "note", "type": "text", "x": 20, "y": 440, "text": "", "size": 13, "tone": "accent"}]
        return {"title": "The PCB: the kernel's record of one process", "height": 470,
                "intro": "The process control block holds everything the kernel knows about a process. The table fills in as P is created; then watch the state field change through P's life.",
                "elements": els, "steps": pcb_steps(rows_all)}
    return responsive(build)


def pcb_steps(rows_all):
    out = []
    for i in range(1, len(rows_all), 2):
        hi = [[j, c] for j in range(i, min(i + 2, len(rows_all))) for c in range(3)]
        out.append(step(f"{PCB_DISPLAY[i-1][0]}" + (f" and {PCB_DISPLAY[i][0]}" if i + 1 < len(rows_all) else "")
                        + f" — {PCB_DISPLAY[i-1][1]}, e.g. {PCB_DISPLAY[i-1][2]}. The kernel writes these when the process is created.",
                        [setp("tb", rows=rows_all[:i + 2], highlight=hi),
                         setp("note", text=f"{min(i+1, len(rows_all)-1)} of {len(rows_all)-1} fields")]))
    states = ["new", "ready", "running", "waiting", "ready", "running", "terminated"]
    notes = ["created", "admitted", "dispatched", "read()", "I/O done", "dispatched", "exit()"]
    for s, n in zip(states, notes):
        out.append(step(f"The state field changes to '{s}' ({n}) — every transition updates the PCB, and on a context switch the PC and registers are saved right here.",
                        [setp("st", text=f"state: {s}"), setp("note", text=n)]))
    out.append(step(f"All {len(rows_all)-1} fields filled. The PCB is why a process can be stopped and resumed: PC + registers + state = everything needed to continue exactly where it left off.",
                   [setp("note", text="PCB complete")]))
    return out


# ── 10. The context switch, step by step ─────────────────────────────────────
CS_LINES = [
    "trap: CPU enters kernel mode",
    "save P1 PC+regs into PCB1",
    "PCB1.state := ready",
    "scheduler picks P2",
    "page-table base := P2; TLB flush",
    "load P2 PC+regs from PCB2",
    "PCB2.state := running; resume P2",
]


def ctxswitch():
    def build(W):
        wide = W > 400
        p1 = [["PCB of P1", ""], ["PC", "0x00401036"], ["regs", "eax=7, ebx=2"], ["state", "running"]]
        p2 = [["PCB of P2", ""], ["PC", "0x00402A10"], ["regs", "eax=1, ecx=9"], ["state", "ready"]]
        els = [
            {"id": "code", "type": "code", "x": 20, "y": 50, "w": 340 if wide else 300, "lineH": 27,
             "lines": CS_LINES, "current": 0, "numbers": True, "size": 13},
            {"id": "p1", "type": "table", "x": 380 if wide else 20, "y": 270 if wide else 280,
             "cellW": 125 if wide else 145, "cellH": 28, "rows": p1, "header": True, "mono": True},
            {"id": "p2", "type": "table", "x": 380 if wide else 20, "y": 400 if wide else 420,
             "cellW": 125 if wide else 145, "cellH": 28, "rows": p2, "header": True, "mono": True},
            {"id": "note", "type": "text", "x": 20, "y": (530 if wide else 570), "text": "", "size": 13, "tone": "accent"},
        ]
        return {"title": "A context switch from P1 to P2", "height": 550 if wide else 600,
                "intro": "P1 is running (PC 0x00401036) and the timer preempts it; P2 is ready (PC 0x00402A10). Follow the seven kernel steps while the two PCBs are saved and loaded.",
                "elements": els, "steps": ctx_steps()}
    return responsive(build)


def ctx_steps():
    caps = [
        "The timer interrupt traps into the kernel: the mode bit flips and the hardware pushes PC and registers. P1 stops mid-instruction.",
        "The kernel saves P1's PC and registers into PCB1 — this is the SAVE half of the switch. Without it P1 could never resume.",
        "P1's state is set to ready and it joins the ready queue; the scheduler now picks the next process, P2.",
        "The short-term scheduler chooses P2 from the ready queue.",
        "The page-table base register is switched to P2's table and the TLB is flushed/tagged — caches are invalidated, never saved. The address space switches.",
        "P2's PC and registers are loaded from PCB2 — the LOAD half. P2's state becomes running.",
        "The interrupt returns and P2 resumes at 0x00402A10, exactly where it stopped. P1 waits in ready with its state safe in PCB1.",
    ]
    out = []
    for i, cap in enumerate(caps):
        patches = [setp("code", current=i), setp("note", text=f"step {i+1} of 7")]
        if i == 1:
            patches += [setp("p1", highlight=[[1, 1], [2, 1]])]
        if i == 2:
            patches += [setp("p1", highlight=[[3, 1]], rows=[["PCB of P1", ""], ["PC", "0x00401036"], ["regs", "eax=7, ebx=2"], ["state", "ready"]])]
        if i == 5:
            patches += [setp("p2", highlight=[[1, 1], [2, 1]])]
        if i == 6:
            patches += [setp("p2", highlight=[[3, 1]], rows=[["PCB of P2", ""], ["PC", "0x00402A10"], ["regs", "eax=1, ecx=9"], ["state", "running"]])]
        out.append(step(cap, patches))
    out.append(step(f"Done. The whole switch cost {context_switch_us()} us in our model (save 4 + address-space switch 2 + load 4): pure overhead. A mode switch (user<->kernel) alone is cheaper — it does not save the PCB or switch address spaces.",
                   [setp("code", current=6), setp("p1", highlight=[]), setp("p2", highlight=[]),
                    setp("note", text=f"switch cost: {context_switch_us()} us")]))
    return out


# ── 11. Context-switch cost: overhead against quantum ────────────────────────
def ctx_cost():
    def build(W):
        wide = W > 400
        g = {"id": "g", "type": "gantt", "x": 20, "y": 56, "w": 600, "h": 46, "t0": 0, "t1": 44,
             "bars": [], "cursor": 0, "label": "quanta and switches (q=20, s=2)", "size": 15, "only": "wide"}
        bars = [{"from": 0, "to": 20, "label": "P1", "tone": "accent", "fill": "accent"},
                {"from": 20, "to": 22, "label": "cs", "tone": "warning", "fill": "warning"},
                {"from": 22, "to": 42, "label": "P2", "tone": "info", "fill": "info"},
                {"from": 42, "to": 44, "label": "cs", "tone": "warning", "fill": "warning"}]
        chart = {"id": "ch", "type": "chart", "x": 20, "y": 170 if wide else 150, "w": 600 if wide else 300,
                 "h": 130, "bars": [{"label": f"{OVERHEAD_QS[0]}ms", "value": OVERHEADS[0], "tone": "warning"}],
                 "max": 10, "unit": "%", "label": "overhead s/(q+s) vs q, s=0.5ms"}
        els = [g, chart,
               {"id": "note", "type": "text", "x": 20, "y": 340 if wide else 310, "text": "", "size": 13, "tone": "accent"}]
        return {"title": "What a context switch costs", "height": 370 if wide else 340,
                "intro": "Top: the CPU alternates quanta of work with switch gaps — the gaps are pure overhead. Bottom: how that overhead shrinks as the quantum grows.",
                "elements": els, "steps": cost_steps(bars)}
    return responsive(build)


def cost_steps(gbars):
    out = []
    for i in range(len(gbars)):
        out.append(step(["P1 runs its full 20 ms quantum.",
                         "A switch (2 ms) interrupts: P1's state is saved, P2's is loaded. No useful work happens.",
                         "P2 runs its 20 ms quantum.",
                         "Another 2 ms switch back to P1."][i],
                        [setp("g", bars=gbars[:i + 1], cursor=gbars[i]["to"]), setp("note", text=f"{gbars[i]['label']} bar")]))
    qbars = [{"label": f"{q}ms", "value": v, "tone": "warning" if v > 5 else "success"} for q, v in zip(OVERHEAD_QS, OVERHEADS)]
    for i in range(1, len(qbars)):
        out.append(step(f"Quantum {OVERHEAD_QS[i]} ms with a {CS_S_MS} ms switch: overhead = {CS_S_MS}/({OVERHEAD_QS[i]}+{CS_S_MS}) = {OVERHEADS[i]}% of CPU time.",
                        [setp("ch", bars=qbars[:i + 1]), setp("note", text=f"q={OVERHEAD_QS[i]}ms: {OVERHEADS[i]}%")]))
    out.append(step(f"Overhead falls as q grows: {OVERHEADS[0]}% at q=5 ms down to {OVERHEADS[-1]}% at q=100 ms. But a huge quantum hurts response time — the quantum must be large against the switch cost and small against the response target.",
                   [setp("ch", bars=qbars), setp("note", text="pick q between the two")]))
    return out


# ── PYQ walkthrough scenes ───────────────────────────────────────────────────
def pyq_1996_scene():
    def build(W):
        wide = W > 400
        pos = POS5_W if wide else POS5_N
        edges = EDGES5 if wide else EDGES5_N
        H = 350 if wide else 450
        els = state_nodes(pos, FULL5, r=30, rmap=R5 if wide else R5_N)
        els += state_edges(edges, pos, hide_labels=not wide, label_at=None if wide else LABEL5_N)
        els.append({"id": "note", "type": "text", "x": 20, "y": H - 22, "text": "", "size": 13, "tone": "accent"})
        return {"title": "GATE 1996: reading the diagram", "height": H,
                "intro": "The figure shows NEW, READY, RUNNING, BLOCKED, TERMINATED with six arrows. Identify the running -> ready arrow: it decides the answer.",
                "elements": els, "steps": pyq96_steps()}
    return responsive(build)


def pyq96_steps():
    out = [step("The diagram of GATE 1996 Q18: states NEW, READY, RUNNING, BLOCKED, TERMINATED.",
                reveal_nodes(POS5_W) + [setp("note", text="1996 figure")]),
           step("Arrows: NEW->READY, READY->RUNNING, RUNNING->BLOCKED, BLOCKED->READY, RUNNING->TERMINATED...",
                [setp(e, hidden=False, tone="success") for e in ("e-admit", "e-disp", "e-io", "e-ev", "e-exit")]
                + [setp("note", text="5 arrows")])]
    out.append(step("...and crucially RUNNING->READY. That edge can only be caused by the scheduler taking the CPU away — a timer interrupt. A batch or non-preemptive OS never has it.",
                   [setp("e-pre", hidden=False, tone="accent"), setp("note", text="RUNNING->READY present")]))
    out.append(step("So the diagram is representative of an OS with a PREEMPTIVE scheduler: option B. (A uniprogrammed OS would have no ready queue at all; non-preemptive would lack this arrow.)",
                   done_edges(["e-admit", "e-disp", "e-io", "e-ev", "e-exit", "e-pre"]) + [setp("note", text="answer: B")]))
    return out


def pyq_2002_scene():
    def build(W):
        wide = W > 400
        pos = POS5_W if wide else POS5_N
        edges = [e for e in (EDGES5 if wide else EDGES5_N) if e[0] != "e-pre"]
        H = 350 if wide else 450
        els = state_nodes(pos, FULL5, r=30, rmap=R5 if wide else R5_N)
        els += state_edges(edges, pos, hide_labels=not wide, label_at=None if wide else LABEL5_N)
        els.append({"id": "ghost", "type": "arrow", "from": "run", "to": "ready", "label": "no such edge",
                     "head": "end", "hidden": True, "dashed": True, "tone": "danger",
                     "curve": -0.3})
        els.append({"id": "note", "type": "text", "x": 20, "y": H - 22, "text": "", "size": 13, "tone": "accent"})
        return {"title": "GATE 2002: the non-preemptive five-state diagram", "height": H,
                "intro": "Draw the five states of a NON-preemptive OS: created, ready, running, blocked, terminated — with no running -> ready transition.",
                "elements": els, "steps": pyq02_steps()}
    return responsive(build)


def pyq02_steps():
    edges = diagram_2002()
    caps = ["created -> ready (admit): the OS loads a new process into memory.",
            "ready -> running (dispatch): the scheduler gives it the CPU.",
            "running -> blocked (I/O or event wait): it asks for I/O or waits.",
            "blocked -> ready (event done): the I/O completes.",
            "running -> terminated (exit): it finishes."]
    eids = ["e-admit", "e-disp", "e-io", "e-ev", "e-exit"]
    out = [step("Five states for a non-preemptive OS, exactly as GATE 2002 Q66(a) asks.",
                reveal_nodes(POS5_W) + [setp("note", text="5 states, non-preemptive")])]
    for eid, cap in zip(eids, caps):
        out.append(step(cap, reveal_edge(eid) + [setp("note", text=cap.split(":")[0])]))
    out.append(step("In a non-preemptive OS a running process is NEVER sent back to ready — there is no running -> ready arrow (the dashed ghost). The five transitions are the complete answer.",
                   done_edges(eids) + [setp("ghost", hidden=True, tone="danger"), setp("note", text="no running->ready")]))
    return out


def pyq_2009_scene():
    def build(W):
        wide = W > 400
        pos = POS5_W if wide else POS5_N
        lab = {"e-admit": "A", "e-disp": "B", "e-pre": "C", "e-io": "F", "e-ev": "E", "e-exit": "D"}
        edges = [(eid, f, t, lab[eid], c) for eid, f, t, _l, c in (EDGES5 if wide else EDGES5_N)]
        H = 350 if wide else 450
        els = state_nodes(pos, FULL5, r=30, rmap=R5 if wide else R5_N)
        els += state_edges(edges, pos, hide_labels=not wide, label_at=None if wide else LABEL5_N)
        st = statements_2009()
        rows = [["statement", "verdict"],
                ["I: D then A?", "FALSE"],
                ["II: E while run", "TRUE"],
                ["III: preemptive?", "TRUE"],
                ["IV: non-preempt?", "FALSE"]]
        els.append({"id": "tb", "type": "table", "x": 20, "y": H + 10, "cellW": 260 if wide else 165,
                    "cellH": 24, "rows": [rows[0]], "header": True})
        els.append({"id": "note", "type": "text", "x": 20, "y": H - 22, "text": "", "size": 13, "tone": "accent"})
        return {"title": "GATE 2009: statements about the transitions", "height": H + 150 if wide else H + 170,
                "intro": "The figure labels the transitions A (start->ready), B (ready->running), C (running->ready), D (running->terminated), E (blocked->ready), F (running->blocked). Judge the four statements.",
                "elements": els, "steps": pyq09_steps(rows)}
    return responsive(build)


def pyq09_steps(rows):
    s = statements_2009()
    out = [step("Reveal the labelled diagram: A: start->ready, B: ready->running, C: running->ready, D: running->terminated, E: blocked->ready, F: running->blocked.",
                reveal_nodes(POS5_W) + [setp(e, hidden=False, tone="success") for e in ("e-admit", "e-disp", "e-pre", "e-io", "e-ev", "e-exit")]
                + [setp("note", text="edges A-F")]),
           step("Statement I: if a process makes D (running->TERMINATED), the CPU becomes free and the dispatcher sends a READY process to running — that is transition B, not A. A is start->ready, which only happens at creation. So I is FALSE.",
                [setp("e-exit", tone="danger"), setp("e-disp", tone="accent"), setp("tb", rows=rows[:2], highlight=[[1, 0], [1, 1]]), setp("note", text="I: false (B, not A)")]),
           step("Statement II: a blocked process P2 can make E (blocked->ready) at any time its event completes — while P1 keeps running. Nothing forces a switch. TRUE.",
                [setp("e-ev", tone="accent"), setp("tb", rows=rows[:3], highlight=[[2, 0], [2, 1]]), setp("note", text="II: true")]),
           step("Statement III: edge C (running->ready) exists, caused by the timer — the OS preempts, so it uses PREEMPTIVE scheduling. TRUE; IV is FALSE.",
                [setp("e-pre", tone="accent"), setp("tb", rows=rows, highlight=[[3, 0], [3, 1], [4, 0], [4, 1]]), setp("note", text="III true, IV false")]),
           step("Statements II and III are TRUE: option C. (The trap is I: after termination the next process makes B, ready->running, never A.)",
                [setp("tb", highlight=[]), setp("note", text="answer: C (II and III)")])]
    return out


def pyq_2020_scene():
    s = statements_2020()

    def build(W):
        wide = W > 400
        pos = POS5_W if wide else POS5_N
        edges = EDGES5 if wide else EDGES5_N
        H = 350 if wide else 450
        els = state_nodes(pos, FULL5, r=30, rmap=R5 if wide else R5_N)
        els += state_edges(edges, pos, hide_labels=not wide, label_at=None if wide else LABEL5_N)
        rows = [["statement", "transition", "true?"],
                ["I: run->ready", "preempt", "yes"],
                ["II: ready->run", "dispatch", "yes"],
                ["III: wait->run", "none", "NO"],
                ["IV: wait->ready", "event done", "yes"]]
        els.append({"id": "tb", "type": "table", "x": 20, "y": H + 10,
                    "cellW": 200 if wide else 105, "cellH": 24, "rows": [rows[0]], "header": True})
        els.append({"id": "note", "type": "text", "x": 20, "y": H - 22, "text": "", "size": 13, "tone": "accent"})
        return {"title": "GATE 2020: which transitions are TRUE?", "height": H + 150 if wide else H + 170,
                "intro": "With preemptive scheduling, check each claimed transition against the five-state model. The blocked -> running claim is the trap.",
                "elements": els, "steps": pyq20_steps(rows)}
    return responsive(build)


def pyq20_steps(rows):
    out = [step("The five-state model with preemption (running -> ready exists).",
                reveal_nodes(POS5_W) + [setp("note", text="preemptive model")])]
    items = [("I: a running process CAN move to ready — the timer preempts it. TRUE.", "e-pre", 1),
             ("II: a ready process CAN move to running — that is dispatch. TRUE.", "e-disp", 2),
             ("III: a blocked process CANNOT move straight to running. It must wake to ready first, then be dispatched. FALSE — the classic trap.", None, 3),
             ("IV: a blocked process CAN move to ready when its event completes. TRUE.", "e-ev", 4)]
    for cap, edge, r in items:
        patches = [setp("tb", rows=rows[:r + 1], highlight=[[r, 0], [r, 1], [r, 2]]), setp("note", text=cap[:40])]
        if edge:
            patches.append(setp(edge, hidden=False, tone="accent"))
        else:
            patches.append(setp("note", text="III: NO direct edge"))
        out.append(step(cap, patches))
    out.append(step("I, II and IV are TRUE: option C. Only waiting -> running is impossible in the five-state model.",
                   [setp(e, hidden=False, tone="success") for e in ("e-pre", "e-disp", "e-ev")]
                   + [setp("note", text="answer: C (I, II, IV)")]))
    return out


def pyq_2024_scene():
    np24 = not_possible_2024()

    def build(W):
        wide = W > 400
        rows = [["option", "transition", "possible?"],
                ["A", "running -> ready", "yes"],
                ["B", "waiting -> running", "NO"],
                ["C", "ready -> waiting", "NO"],
                ["D", "running -> terminated", "yes"]]
        els = [{"id": "tb", "type": "table", "x": 20, "y": 60, "cellW": 170 if wide else 100,
                "cellH": 30, "rows": [rows[0]], "header": True},
               {"id": "note", "type": "text", "x": 20, "y": 280, "text": "", "size": 13, "tone": "accent"}]
        return {"title": "GATE 2024: transitions NOT possible", "height": 310,
                "intro": "GATE 2024 Set 1 Q15 asks which process state transitions are NOT possible. Test each option against the model.",
                "elements": els, "steps": pyq24_steps(rows)}
    return responsive(build)


def pyq24_steps(rows):
    caps = ["A: running -> ready happens on a timer preempt. Possible.",
            "B: waiting -> running is impossible — a blocked process must pass through ready. NOT possible.",
            "C: ready -> waiting is impossible — only a running process can issue an I/O request or wait. NOT possible.",
            "D: running -> terminated is exit. Possible."]
    out = []
    for i, cap in enumerate(caps):
        hi = [[i + 1, c] for c in range(3)]
        out.append(step(cap, [setp("tb", rows=rows[:i + 2], highlight=hi),
                              setp("note", text=cap[:44])]))
    out.append(step("The NOT-possible transitions are B (waiting -> running) and C (ready -> waiting): answer B;C. Both follow from one rule: only the running process acts — it alone can wait, and only ready processes can be dispatched.",
                   [setp("tb", rows=rows, highlight=[[2, 2], [3, 2]]), setp("note", text="answer: B;C")]))
    return out


PYQ25_CODE = [
    "int main() {",
    "    int x=0,i=0;",
    "    scanf(\"%d\",&x);",
    "    for(i=0; i<20; i++)",
    "    {",
    "        x = x+20;",
    "        printf(\"%d\\n\",x);",
    "    }",
    "    return 0;",
    "}",
]


def pyq_2025_scene():
    def build(W):
        wide = W > 400
        els = [
            {"id": "code", "type": "code", "x": 20, "y": 50, "w": 300, "lineH": 22,
             "lines": PYQ25_CODE, "current": 0, "numbers": True, "size": 13},
            {"id": "cnt", "type": "text", "x": 350 if wide else 20, "y": 70 if wide else 300,
             "text": "ready-queue entries: 0", "size": 14, "tone": "accent", "mono": True},
            {"id": "io", "type": "text", "x": 350 if wide else 20, "y": 105 if wide else 335,
             "text": "I/O operations so far: 0", "size": 13, "tone": "info", "mono": True},
            {"id": "note", "type": "text", "x": 350 if wide else 20, "y": 150 if wide else 380,
             "text": "", "size": 13, "tone": "accent"},
        ]
        return {"title": "GATE 2025: counting ready-queue entries (NAT)", "height": 300 if wide else 430,
                "intro": "Every I/O request is a context switch into the I/O queue and every return from I/O is a context switch back into the ready queue. Count them for this program.",
                "elements": els, "steps": pyq25_steps()}
    return responsive(build)


def pyq25_steps():
    out = [step("The program: one scanf (line 3) reads input — an I/O operation. Then a loop of 20 printf calls (line 7), each an I/O operation.",
                [setp("code", current=2), setp("note", text="scanf = I/O op #1")])]
    out.append(step("scanf requests I/O: context switch, P enters the I/O queue. When the input arrives, another context switch puts P back in the READY queue: that is entry number 1 (the initial entry at creation is not counted).",
                   [setp("code", current=2), setp("cnt", text="ready-queue entries: 1"),
                    setp("io", text="I/O operations so far: 1"), setp("note", text="return from I/O -> ready #1")]))
    for k in range(4):
        n0 = 1 + 5 * k
        out.append(step(f"5 more printf calls (I/O ops {n0+1}..{n0+5}): each one blocks P into the I/O queue and each return adds one ready-queue entry.",
                        [setp("code", current=6, marks=[3, 4, 5, 6]), setp("cnt", text=f"ready-queue entries: {n0+5}"),
                         setp("io", text=f"I/O operations so far: {n0+5}"), setp("note", text=f"+{5} entries")]))
    out.append(step("Total I/O operations = 1 scanf + 20 printf = 21. Each return from I/O is one ready-queue entry, and the initial entry is excluded: the answer is 21.",
                   [setp("code", current=8), setp("cnt", text="ready-queue entries: 21"),
                    setp("io", text="I/O operations so far: 21"), setp("note", text="answer: 21")]))
    return out


def pyq_2015_scene():
    def build(W):
        wide = W > 400
        rows = [["CPUs (n)", "ready max"],
                ["1", "10"], ["2", "10"], ["4", "10"], ["100", "10"]]
        els = [{"id": "tb", "type": "table", "x": 20, "y": 70, "cellW": 200 if wide else 150,
                "cellH": 30, "rows": [rows[0]], "header": True},
               {"id": "rq", "type": "queue", "x": 20, "y": 250 if wide else 270, "cell": 40 if wide else 30, "cap": 10,
                "items": ["P1", "P2", "P3", "P4", "P5", "P6", "P7", "P8", "P9", "P10"], "label": "ready queue"},
               {"id": "note", "type": "text", "x": 20, "y": 320 if wide else 360, "text": "", "size": 13, "tone": "accent"}]
        return {"title": "GATE 2015: how many processes can be Ready with n CPUs?", "height": 350 if wide else 400,
                "intro": "GATE 2015 Set 3 Q1: the maximum number of processes in the Ready state on a system with n CPUs. Watch the ready queue stay full whatever n is.",
                "elements": els, "steps": pyq15_steps(rows)}
    return responsive(build)


def pyq15_steps(rows):
    caps = ["With 1 CPU, only one process runs, but ALL the others that are loaded sit in the ready queue: 10 ready.",
            "With 2 CPUs, two run — still 10 ready. The ready queue does not shrink when CPUs are added; it holds everyone admitted but not running.",
            "With 4 CPUs, same: 10 ready. More CPUs run more processes at once, but the ready count is set by how many processes are in memory, not by n.",
            "Even with 100 CPUs, 10 processes are ready (if only 10 exist). The number of CPUs never bounds the ready queue."]
    out = []
    for i, cap in enumerate(caps):
        out.append(step(cap, [setp("tb", rows=rows[:i + 2], highlight=[[i + 1, 0], [i + 1, 1]]),
                              setp("note", text=f"n={rows[i+1][0]}: ready = 10")]))
    out.append(step("The Ready-state count is limited only by memory and the process table — INDEPENDENT of n: option D. (n bounds how many are RUNNING, never how many are READY.)",
                   [setp("note", text="answer: D")]))
    return out


SCENES = {
    "os-process-states-5state": five_state,
    "os-process-states-lifecycle": lifecycle,
    "os-process-states-transitions": transitions,
    "os-process-states-preempt": preempt,
    "os-process-states-7state": seven_state,
    "os-process-states-suspend-io": suspend_io,
    "os-process-states-queues": queues,
    "os-process-states-schedulers": schedulers,
    "os-process-states-pcb": pcb,
    "os-process-states-ctxswitch": ctxswitch,
    "os-process-states-ctx-cost": ctx_cost,
    "os-process-states-pyq-1996": pyq_1996_scene,
    "os-process-states-pyq-2002": pyq_2002_scene,
    "os-process-states-pyq-2009": pyq_2009_scene,
    "os-process-states-pyq-2020": pyq_2020_scene,
    "os-process-states-pyq-2024": pyq_2024_scene,
    "os-process-states-pyq-2025": pyq_2025_scene,
    "os-process-states-pyq-2015": pyq_2015_scene,
}

if __name__ == "__main__":
    for name, fn in SCENES.items():
        assert len(name) <= 40, name
        print(save_viz(name, fn()))
