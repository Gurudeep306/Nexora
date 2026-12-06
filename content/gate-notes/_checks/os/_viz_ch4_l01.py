"""Scenes for OS Chapter 4, Lesson 1 (deadlock: conditions and resource-allocation
graphs), generated from oslib_c4_01.

    python3 content/gate-notes/_checks/os/_viz_ch4_l01.py --write   # regenerate
    python3 content/gate-notes/_checks/os/_viz_ch4_l01.py           # check they are current

Every scene name starts with "os-deadlock-conditions-" (parallel writers in this
chapter must never clash on names) and is at most 40 characters.
"""
import math
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from schedlib import save_viz  # noqa: E402
from _vizkit import responsive, num  # noqa: E402
from oslib_c4_01 import (RAG, rag_1994, rag_2025, abort_frees, min_resources,  # noqa: E402
                        max_processes, deadlock_possible, min_resources_peaks,
                        sum_condition, largest_k, simulate_2009,
                        deadlock_possible_2010)


# ── small element constructors ───────────────────────────────────────────────
def T(id, x, y, text, size=13, anchor="start", mono=False, weight="normal", tone=None, only=None):
    e = {"id": id, "type": "text", "x": x, "y": y, "text": text, "size": size,
         "anchor": anchor, "mono": mono, "weight": weight}
    if tone:
        e["tone"] = tone
    if only:
        e["only"] = only
    return e


def B(id, x, y, w, h, label, tone="ink", fill="none", mono=False, size=13, only=None):
    e = {"id": id, "type": "box", "x": x, "y": y, "w": w, "h": h, "label": label,
         "tone": tone, "fill": fill, "mono": mono, "size": size}
    if only:
        e["only"] = only
    return e


def N(id, cx, cy, r, label, tone="ink", fill="none", size=13, mono=True, only=None):
    e = {"id": id, "type": "node", "cx": cx, "cy": cy, "r": r, "label": label,
         "tone": tone, "fill": fill, "size": size, "mono": mono}
    if only:
        e["only"] = only
    return e


def AR(id, frm, to, label=None, tone="ink", dashed=False, curve=None, head="end", only=None):
    e = {"id": id, "type": "arrow", "from": frm, "to": to, "head": head}
    if label:
        e["label"] = label
    if tone:
        e["tone"] = tone
    if dashed:
        e["dashed"] = True
    if curve is not None:
        e["curve"] = curve
    if only:
        e["only"] = only
    return e


def TB(id, x, y, cellW, cellH, rows, header=True, mono=True):
    return {"id": id, "type": "table", "x": x, "y": y, "cellW": cellW, "cellH": cellH,
            "rows": [list(r) for r in rows], "header": header, "mono": mono}


def cap(text):
    assert len(text) <= 400, f"caption too long ({len(text)}): {text[:80]}"
    return text


def steps_ok(steps):
    assert 8 <= len(steps) <= 25, f"scene has {len(steps)} steps (need 8..25)"
    for s in steps:
        cap(s["caption"])
    return steps


# ── RAG drawing helper ───────────────────────────────────────────────────────
def rag_elements(rag, W, y_res=64, y_proc=216, pad=None):
    """Resource boxes on top (free count under each), process nodes below,
    assignment arrows (res -> proc, solid) and dashed request arrows (proc -> res)."""
    wide = W > 400
    pad = pad if pad is not None else (20 if wide else 12)
    res_names = sorted(rag.resources)
    procs = rag.procs
    els = []
    nr, npr = len(res_names), len(procs)
    rw = min(96, (W - 2 * pad) / max(nr, 1) - 12) if wide else min(76, (W - 2 * pad) / max(nr, 1) - 8)
    for i, r in enumerate(res_names):
        x = pad + (W - 2 * pad) * (i + 0.5) / nr - rw / 2
        els.append(B(f"res_{r}", num(x), y_res, num(rw), 40, f"{r} ×{rag.resources[r]}",
                     tone="subject", size=12 if wide else 11, mono=True))
        # The free count sits above its box: arrows leave from the bottom, so none cross it.
        els.append(T(f"free_{r}", num(x + rw / 2), y_res - 8, f"free {rag.free(r)}",
                     size=12 if wide else 10, anchor="middle", mono=True, tone="info"))
    pr = 20 if wide else 17
    for i, p in enumerate(procs):
        cx = pad + (W - 2 * pad) * (i + 0.5) / npr
        els.append(N(f"prc_{p}", num(cx), y_proc, pr, p, size=12 if wide else 10))
    k = 0
    for r, p in rag.assignments:
        els.append(AR(f"asg{k}", f"res_{r}", f"prc_{p}", tone="ink"))
        k += 1
    for p, r in rag.requests:
        els.append(AR(f"req{k}", f"prc_{p}", f"res_{r}", tone="warning", dashed=True))
        k += 1
    return els


def edge_ids(rag):
    ids = {}
    k = 0
    for r, p in rag.assignments:
        ids[("asg", r, p)] = f"asg{k}"
        k += 1
    for p, r in rag.requests:
        ids[("req", p, r)] = f"req{k}"
        k += 1
    return ids


# ── 1. The traffic picture ───────────────────────────────────────────────────
def traffic():
    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        cx, cy = W / 2, 168 if wide else 158
        cs = 132 if wide else 104
        els = [B("centre", num(cx - cs / 2), num(cy - cs / 2), cs, cs, "crossing", tone="muted", fill="muted", size=10)]
        off = cs / 2 + 46 if wide else cs / 2 + 38
        cars = {"N": (cx, cy - off), "E": (cx + off, cy), "S": (cx, cy + off), "W": (cx - off, cy)}
        for c, (ccx, ccy) in cars.items():
            x = max(pad, min(W - pad - 36, ccx - 18))
            y = max(46, min(cy + off - 12, ccy - 12))
            els.append(B(f"car{c}", num(x), num(y), 36, 24, f"car {c}", tone="ink", size=10))
        els += [
            AR("wN", "carN", "centre", tone="warning", dashed=True),
            AR("wE", "carE", "centre", tone="warning", dashed=True),
            AR("wS", "carS", "centre", tone="warning", dashed=True),
            AR("wW", "carW", "centre", tone="warning", dashed=True),
            T("t1", pad, 32, "four cars arrive at one crossing", size=12 if wide else 10, weight="bold"),
            T("know", W / 2, num(cy + off + 34), "", anchor="middle", size=13 if wide else 11, weight="bold"),
        ]
        return {"title": "Four cars, one crossing: the deadlock picture", "height": 360 if wide else 350,
                "intro": "Four cars reach a four-way crossing at the same moment. Each has already taken its lane (it HOLDS that piece of road) and each now needs the crossing itself to go on (it WAITS for it). Watch the circle of waiting form.",
                "elements": els, "steps": steps_ok([
                    {"caption": cap("Car N arrives from the north and enters its lane. The lane is now occupied by car N — in OS terms it HOLDS one resource."),
                     "patches": [{"id": "carN", "set": {"tone": "subject", "fill": "subject"}}]},
                    {"caption": cap("Cars E, S and W do the same: each takes its own lane. Four resources, four holders — mutual exclusion, exactly like a lock held by one thread."),
                     "patches": [{"id": f"car{c}", "set": {"tone": "subject", "fill": "subject"}} for c in "ESW"]},
                    {"caption": cap("Each car now asks for the crossing — the one space they all need next. These are the dashed WAIT edges."),
                     "patches": [{"id": f"w{c}", "set": {"tone": "warning"}} for c in "NESW"]},
                    {"caption": cap("Car N's path needs the crossing that car E's lane feeds into; E waits on S, S on W, W on N. The wait chain closes into a circle: N → E → S → W → N. That is CIRCULAR WAIT."),
                     "patches": [{"id": "carN", "set": {"tone": "danger"}}, {"id": "carE", "set": {"tone": "danger"}}]},
                    {"caption": cap("The circle is closed: every car holds one lane and waits for the piece the next car holds. Nobody can go first, so nobody ever goes — all four conditions are present and this IS a deadlock."),
                     "patches": [{"id": "carS", "set": {"tone": "danger", "fill": "danger"}}, {"id": "carW", "set": {"tone": "danger", "fill": "danger"}},
                                 {"id": "know", "set": {"text": "hold + wait + no preemption + circular wait", "tone": "danger"}}]},
                    {"caption": cap("No car can be pulled out of its lane (no preemption) — roads cannot be revoked. The OS analogue: a lock cannot be taken away from its holder."),
                     "patches": []},
                    {"caption": cap("Break ANY one condition and the jam clears: let one car reverse out (preemption), make every car wait BEFORE entering until the crossing is free (no hold-and-wait), or give one car priority (break the circle)."),
                     "patches": [{"id": "carW", "set": {"tone": "success", "fill": "success"}},
                                 {"id": "know", "set": {"text": "break one condition -> no deadlock", "tone": "success"}}]},
                    {"caption": cap("This is the standard mental picture for deadlock: a cycle of processes, each holding a resource the next one waits for. Every deadlock in an OS looks like this picture with resources instead of road."),
                     "patches": [{"id": "know", "set": {"text": "deadlock = a closed circle of holders-and-waiters"}}]},
                ])}

    return responsive(build)


# ── 2. The four Coffman conditions ───────────────────────────────────────────
def four_conditions():
    CONDS = [
        ("1. Mutual exclusion", "one process per resource at a time (a lock, a printer)"),
        ("2. Hold and wait", "hold what you have while asking for more"),
        ("3. No preemption", "resources are released only voluntarily"),
        ("4. Circular wait", "a closed chain, each waiting for the next's resource"),
    ]

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        cw = (W - 2 * pad - (14 if wide else 0)) / (2 if wide else 1)
        ch = 78 if wide else 62
        els = []
        for i, (t, d) in enumerate(CONDS):
            x = pad + (i % 2) * (cw + (14 if wide else 0)) if wide else pad
            y = 52 + (i // 2) * (ch + 12) if wide else 48 + i * (ch + 10)
            els.append(B(f"c{i}", num(x), y, num(cw), ch, "", tone="muted", size=12))
            els.append(T(f"ct{i}", num(x + 10), y + 22, t, size=13 if wide else 11, weight="bold"))
            # The description wraps inside its card.
            per = 36  # the same break in both layouts (they must carry the same text)
            lines, cur = [], ""
            for word in d.split():
                if cur and len(cur) + 1 + len(word) > per:
                    lines.append(cur)
                    cur = word
                else:
                    cur = f"{cur} {word}".strip()
            lines.append(cur)
            lines = (lines + [""])[:2]  # always two lines, so both layouts have the same elements
            for j, ln in enumerate(lines):
                els.append(T(f"cd{i}" + ("" if j == 0 else "b"), num(x + 10), y + (44 if wide else 38) + j * (16 if wide else 12), ln, size=11 if wide else 9))
        els.append(T("know", W / 2, (52 + 2 * (ch + 12) + 24) if wide else (48 + 4 * (ch + 10) + 18), "", anchor="middle", size=13 if wide else 11, weight="bold"))
        return {"title": "The four Coffman conditions", "height": 310 if wide else 360,
                "intro": "A deadlock needs four specific conditions at the same time (Coffman, Elphick, Levy 1971). Light them up one by one, then see what happens when all four are present.",
                "elements": els, "steps": steps_ok([
                    {"caption": cap("CONDITION 1 — mutual exclusion: some resources can be used by only one process at a time. A mutex is held by one thread; a printer prints one job. For these resources the condition is the resource itself and cannot be removed."),
                     "patches": [{"id": "c0", "set": {"tone": "accent", "fill": "accent"}}]},
                    {"caption": cap("CONDITION 2 — hold and wait: a process keeps what it holds while asking for more. The car keeps its lane while asking for the crossing. It can be removed by asking for ALL resources before starting."),
                     "patches": [{"id": "c0", "set": {"tone": "subject", "fill": "none"}}, {"id": "c1", "set": {"tone": "accent", "fill": "accent"}}]},
                    {"caption": cap("CONDITION 3 — no preemption: a held resource cannot be taken away; it is released only when the holder is done. If the OS could seize the lane, the jam would clear — but locks are not seizable."),
                     "patches": [{"id": "c1", "set": {"tone": "subject", "fill": "none"}}, {"id": "c2", "set": {"tone": "accent", "fill": "accent"}}]},
                    {"caption": cap("CONDITION 4 — circular wait: a closed chain of processes exists, each holding a resource the next one waits for. This is the condition you can SEE in a graph — a cycle."),
                     "patches": [{"id": "c2", "set": {"tone": "subject", "fill": "none"}}, {"id": "c3", "set": {"tone": "accent", "fill": "accent"}}]},
                    {"caption": cap("All four together: every process in the chain waits forever for a resource held by the next. Deadlock is then unavoidable — the processes can never finish."),
                     "patches": [{"id": f"c{i}", "set": {"tone": "danger", "fill": "none"}} for i in range(4)]},
                    {"caption": cap("The theorem cuts both ways: deadlock implies all four conditions (if any one is missing, deadlock cannot happen), and all four together imply deadlock. So prevention = breaking at least one condition, always."),
                     "patches": [{"id": "know", "set": {"text": "all four <=> deadlock (Coffman)"}}]},
                    {"caption": cap("GATE tests this as: 'circular wait is a NECESSARY condition for deadlock' (true), and as prevention schemes that each break exactly one condition (next lessons)."),
                     "patches": []},
                    {"caption": cap("Note the difference from starvation: deadlock needs the circle; starvation can happen without it (a process may be skipped forever while others run). Keep the two apart — GATE 2008 IT did."),
                     "patches": [{"id": "know", "set": {"text": "deadlock needs all four; starvation does not"}}]},
                ])}

    return responsive(build)


# ── 3. RAG, single instances: cycle forms and means deadlock ─────────────────
def rag_single():
    full = RAG({"R1": 1, "R2": 1}, [("R1", "P1"), ("R2", "P2")], [("P1", "R2"), ("P2", "R1")])
    ids = edge_ids(full)

    def build(W):
        wide = W > 400
        els = rag_elements(full, W, y_res=70, y_proc=230)
        for e in els:
            if e["type"] == "arrow":
                e["opacity"] = 0.12
        els.append(T("know", W / 2, 300 if wide else 330, "", anchor="middle", size=13 if wide else 11, weight="bold"))
        return {"title": "Resource-allocation graph, single instances", "height": 340 if wide else 380,
                "intro": "Boxes are resource types (×1 = a single instance); circles are processes. A solid arrow R→P assigns the instance to P; a dashed arrow P→R is a request. Build the graph edge by edge and watch a cycle close.",
                "elements": els, "steps": steps_ok([
                    {"caption": cap("R1 has exactly one instance. It is ASSIGNED to P1 (solid R1→P1): P1 holds R1. The free count under R1 drops to 0."),
                     "patches": [{"id": ids[("asg", "R1", "P1")], "set": {"opacity": 1, "tone": "ink"}},
                                 {"id": "free_R1", "set": {"text": "free 0"}}]},
                    {"caption": cap("R2's single instance is assigned to P2 (solid R2→P2). Now each process holds one resource and both instances are taken."),
                     "patches": [{"id": ids[("asg", "R2", "P2")], "set": {"opacity": 1, "tone": "ink"}},
                                 {"id": "free_R2", "set": {"text": "free 0"}}]},
                    {"caption": cap("P1 requests R2: dashed arrow P1→R2. P1 now holds R1 AND waits for R2 — that is hold-and-wait. R2 has no free instance, so P1 is blocked."),
                     "patches": [{"id": ids[("req", "P1", "R2")], "set": {"opacity": 1, "tone": "warning"}},
                                 {"id": "prc_P1", "set": {"tone": "warning"}},
                                 {"id": "know", "set": {"text": "P1 blocked (holds R1, wants R2)"}}]},
                    {"caption": cap("P2 requests R1: dashed P2→R1. P2 is blocked too — it holds R2 and wants R1."),
                     "patches": [{"id": ids[("req", "P2", "R1")], "set": {"opacity": 1, "tone": "warning"}},
                                 {"id": "prc_P2", "set": {"tone": "warning"}},
                                 {"id": "know", "set": {"text": "P2 blocked (holds R2, wants R1)"}}]},
                    {"caption": cap("Now the graph contains the cycle P1→R2→P2→R1→P1. Every edge of the cycle is 'waiting for the only instance'. With single-instance resources, a cycle IS a deadlock."),
                     "patches": [{"id": ids[("asg", "R1", "P1")], "set": {"tone": "danger"}},
                                 {"id": ids[("asg", "R2", "P2")], "set": {"tone": "danger"}},
                                 {"id": ids[("req", "P1", "R2")], "set": {"tone": "danger"}},
                                 {"id": ids[("req", "P2", "R1")], "set": {"tone": "danger"}},
                                 {"id": "know", "set": {"text": "cycle P1→R2→P2→R1→P1: DEADLOCK", "tone": "danger"}}]},
                    {"caption": cap("Why can nothing break the cycle? To free R1, P2 must finish; to finish, P2 needs R2; R2 is held by P1; P1 needs R1. Circular wait + no preemption + hold-and-wait + mutual exclusion — all four Coffman conditions in one little graph."),
                     "patches": []},
                    {"caption": cap("Single-instance rule (theorem): if every resource type has exactly one instance, the system is deadlocked IF AND ONLY IF the RAG contains a cycle. Here: cycle present ⇒ deadlocked."),
                     "patches": [{"id": "know", "set": {"text": "single instance: cycle <=> deadlock", "tone": "danger"}}]},
                    {"caption": cap("Detection is then easy: run a cycle check on the graph. If a cycle exists, every process on it is deadlocked. (With multiple instances this stops being true — next scenes.)"),
                     "patches": [{"id": "know", "set": {"text": "detection = cycle check (single instance)"}}]},
                ])}

    return responsive(build)


# ── 4. Multi-instance: cycle but no deadlock, then deadlock ─────────────────
def rag_multi():
    g_free = RAG({"R": 3}, [("R", "P1"), ("R", "P2")], [("P1", "R"), ("P2", "R")])
    ids = edge_ids(g_free)

    def build(W):
        wide = W > 400
        els = rag_elements(g_free, W, y_res=70, y_proc=220)
        els += [
            T("pool", W / 2, 40, "", anchor="middle", size=13 if wide else 11, weight="bold"),
            T("know", W / 2, 290 if wide else 320, "", anchor="middle", size=13 if wide else 11, weight="bold"),
        ]
        return {"title": "Multiple instances: a cycle is not yet a deadlock", "height": 330 if wide else 360,
                "intro": "Resource R has THREE identical instances. P1 and P2 each hold one and each wait for one more. The graph has a cycle P1→R→P2→R→P1 — but is the system deadlocked? Check the free instances.",
                "elements": els, "steps": steps_ok([
                    {"caption": cap("R has 3 instances; two are assigned (solid arrows to P1 and P2), so ONE instance is still free. Both processes request one more (dashed arrows)."),
                     "patches": [{"id": "pool", "set": {"text": "instances 3, held 2, free 1"}}]},
                    {"caption": cap("A cycle P1→R→P2→R→P1 exists in the drawing — but with 1 instance free, P1's request CAN be granted. Grant it: P1 finishes and releases both instances it holds (the granted one and its own)."),
                     "patches": [{"id": ids[("req", "P1", "R")], "set": {"tone": "success"}},
                                 {"id": "pool", "set": {"text": "grant P1 -> it finishes, releases 2: free 2"}}]},
                    {"caption": cap("With 2 instances free, P2's request is granted too; P2 finishes and releases. The reduction cleared every process: NO deadlock, although the graph had a cycle."),
                     "patches": [{"id": ids[("req", "P2", "R")], "set": {"tone": "success"}},
                                 {"id": "know", "set": {"text": "cycle + free instance -> NOT deadlocked", "tone": "success"}}]},
                    {"caption": cap("Now suppose a third process P3 had taken the last instance and also waits for one more. Then held = 3, free = 0: every process waits, nobody can be granted anything."),
                     "patches": [{"id": "pool", "set": {"text": "held 3, free 0"}},
                                 {"id": "know", "set": {"text": "no free instance -> stuck"}}]},
                    {"caption": cap("The reduction algorithm: repeatedly let any process whose requests can ALL be met from the free instances finish (grant, then release its holdings). If it clears everyone, no deadlock; if it gets stuck with processes left, those are deadlocked."),
                     "patches": [{"id": "know", "set": {"text": "deadlock = reduction gets stuck"}}]},
                    {"caption": cap("Multi-instance rule: a cycle in the RAG is NECESSARY but NOT SUFFICIENT for deadlock. Deadlock ⇔ cycle AND the reduction cannot start/finish. Single instance: cycle ⇔ deadlock (the free count is always 0 inside a cycle)."),
                     "patches": [{"id": "know", "set": {"text": "multi-instance: cycle necessary, not sufficient", "tone": "warning"}}]},
                    {"caption": cap("GATE 2022 tested exactly this: 'in a multi-instance system, a cycle in the wait-for graph indicates deadlock' is FALSE — a cycle is only necessary there."),
                     "patches": []},
                    {"caption": cap("Practical habit: whenever you draw a RAG with ×k instances, write the free count under each resource first. The free counts decide deadlock; the cycle alone does not."),
                     "patches": [{"id": "know", "set": {"text": "always compute free counts first"}}]},
                ])}

    return responsive(build)


# ── 5. Wait-for graph ────────────────────────────────────────────────────────
def waitfor():
    g = RAG({"R1": 1, "R2": 1, "R3": 1},
            [("R1", "P1"), ("R2", "P2"), ("R3", "P3")],
            [("P1", "R2"), ("P2", "R3"), ("P3", "R1")])
    wfg = g.wait_for()

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        els = []
        sub_w = (W - 2 * pad) * (0.58 if wide else 1.0)
        els += rag_elements(g, num(sub_w), y_res=60, y_proc=180, pad=pad)
        wx = 640 - 190  # fixed: only="wide" elements must not move between layouts
        els.append(T("wtitle", num(wx + 85), 40, "wait-for graph", size=12, anchor="middle", weight="bold", only="wide"))
        wpos = {"P1": (wx + 30, 120), "P2": (wx + 140, 120), "P3": (wx + 85, 205)}
        for p, (x, y) in wpos.items():
            els.append(N(f"w_{p}", num(x), y, 18, p, size=11, only="wide"))
        for p in ("P1", "P2", "P3"):
            for q in sorted(wfg[p]):
                els.append(AR(f"w_{p}_{q}", f"w_{p}", f"w_{q}", tone="muted", curve=0.25, only="wide"))
        els.append(T("know", W / 2, 260 if wide else 300, "", anchor="middle", size=13 if wide else 11, weight="bold"))
        return {"title": "From the RAG to the wait-for graph", "height": 300 if wide else 350,
                "intro": "Left: the RAG — P1 holds R1 and wants R2, P2 holds R2 and wants R3, P3 holds R3 and wants R1. Right (wide screens): the wait-for graph, where P_i→P_j means P_i waits for a resource held by P_j.",
                "elements": els, "steps": steps_ok([
                    {"caption": cap("In the RAG, each dashed request P→R meets a solid assignment R→Q: P is waiting for a resource that Q holds. Collapse every such pair into a single edge P→Q — that is the wait-for graph (WFG)."),
                     "patches": []},
                    {"caption": cap("P1 wants R2, held by P2, so WFG edge P1→P2. P2 wants R3, held by P3: edge P2→P3. P3 wants R1, held by P1: edge P3→P1."),
                     "patches": [{"id": f"w_{p}_{q}", "set": {"tone": "accent"}} for p in ("P1", "P2", "P3") for q in sorted(wfg[p])]},
                    {"caption": cap("The WFG has the cycle P1→P2→P3→P1. With SINGLE-instance resources this cycle is exactly a deadlock: each process waits for the next and the circle can never open."),
                     "patches": [{"id": f"w_{p}_{q}", "set": {"tone": "danger"}} for p in ("P1", "P2", "P3") for q in sorted(wfg[p])] +
                                [{"id": "know", "set": {"text": "WFG cycle (single instance) = deadlock", "tone": "danger"}}]},
                    {"caption": cap("Why bother collapsing? The WFG is smaller (only processes) and is what deadlock-detection algorithms actually search — one DFS for a cycle."),
                     "patches": []},
                    {"caption": cap("Equivalence (single instance): cycle in RAG ⇔ cycle in WFG ⇔ deadlock. The resource nodes carry no extra information when each resource has one instance."),
                     "patches": [{"id": "know", "set": {"text": "RAG cycle <=> WFG cycle <=> deadlock"}}]},
                    {"caption": cap("Caveat for multi-instance resources: a WFG cycle is still only NECESSARY, not sufficient. Example: if R2 had 2 instances and one were free, P1→P2 would exist but P1 could be granted — no deadlock despite the WFG edge."),
                     "patches": []},
                    {"caption": cap("So the safe recipe: build the RAG, write free counts, run the reduction. Use the WFG for the single-instance case, where a cycle settles it immediately."),
                     "patches": [{"id": "know", "set": {"text": "single: cycle decides; multi: reduction decides"}}]},
                    {"caption": cap("GATE 2025-2 used a WFG-style reading of a RAG with single-instance resources: aborting a process on every cycle is what makes the system deadlock-free."),
                     "patches": []},
                ])}

    return responsive(build)


# ── 6. Cycle vs deadlock: side-by-side rules ─────────────────────────────────
def cycle_vs_deadlock():
    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        rows = [
            ["case", "cycle?", "deadlocked?"],
            ["single instance", "yes", "YES"],
            ["multi, free>0", "maybe", "NO"],
            ["multi, free=0", "yes", "YES"],
            ["no cycle", "no", "NO"],
        ]
        els = [
            TB("tb", pad, 56, num((W - 2 * pad) / 3), 30, rows),
            T("t1", pad, 36, "When does a cycle mean deadlock?", size=13 if wide else 11, weight="bold"),
            T("know", W / 2, 280 if wide else 320, "", anchor="middle", size=13 if wide else 11, weight="bold"),
        ]
        return {"title": "Cycle versus deadlock: the rules", "height": 310 if wide else 350,
                "intro": "The table collects the three rules this lesson uses. Walk it row by row; each row is a small theorem with a one-line proof.",
                "elements": els, "steps": steps_ok([
                    {"caption": cap("Row 1 — every resource has one instance. A cycle P1→R→P2→R→P1 means each waits for THE instance the other holds. Deadlock ⇔ cycle: both directions hold."),
                     "patches": [{"id": "tb", "set": {"highlight": [[1, 1], [1, 2]]}}]},
                    {"caption": cap("Proof idea: if a cycle exists, no process on it can ever get the instance (it is held by the next in the circle) — deadlock. If NO cycle exists, follow any request edge to a resource; its holder either has no further request (it can finish) or the chain must end somewhere — some process can always finish, so no deadlock."),
                     "patches": [{"id": "tb", "set": {"highlight": [[1, 0]]}}]},
                    {"caption": cap("Row 2 — multiple instances with one free: the cycle may still be drawn, but a request on the free instance can be granted, the process finishes and releases. Not deadlocked."),
                     "patches": [{"id": "tb", "set": {"highlight": [[2, 1], [2, 2]]}}]},
                    {"caption": cap("Row 3 — multiple instances, none free, everyone waiting: the reduction cannot grant anyone. Deadlocked. The cycle is necessary here but the free count is what proves it."),
                     "patches": [{"id": "tb", "set": {"highlight": [[3, 1], [3, 2]]}}]},
                    {"caption": cap("Row 4 — no cycle: take the process at the end of any longest request chain; it waits for nothing (or its chain ends at a free resource), so it can finish; remove it and repeat. No deadlock."),
                     "patches": [{"id": "tb", "set": {"highlight": [[4, 1], [4, 2]]}}]},
                    {"caption": cap("GATE wording to remember: 'a cycle in a single-instance RAG IS deadlock'; 'a cycle in a multi-instance wait-for graph indicates deadlock' is FALSE — necessary only."),
                     "patches": [{"id": "know", "set": {"text": "single: cycle = deadlock; multi: cycle ≠ deadlock"}}]},
                    {"caption": cap("And: 'if every edge is an assignment edge, no deadlock' — TRUE, no process waits at all. 'Unsafe state ⇒ deadlock necessarily' — FALSE; unsafe only means deadlock is POSSIBLE."),
                     "patches": [{"id": "know", "set": {"text": "no request edges -> no deadlock; unsafe ≠ deadlocked"}}]},
                    {"caption": cap("Summary: deadlock ⇔ (cycle exists) AND (the reduction cannot clear everyone). For single-instance systems the second part is automatic inside a cycle."),
                     "patches": [{"id": "know", "set": {"text": "deadlock = cycle AND stuck reduction", "tone": "success"}}]},
                ])}

    return responsive(build)


# ── 7. Minimum resources: n processes each needing k ─────────────────────────
def minres_core():
    n, k = 4, 3
    m = min_resources(n, k)

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        cell = num((W - 2 * pad) / m - 3)
        pool_bot = 44 + cell + 12
        els = [
            T("t1", pad, 32, "the pool (tape drives)", size=12 if wide else 10, weight="bold"),
            {"id": "pool", "type": "grid", "x": pad, "y": 42, "rows": 1, "cols": m, "cell": cell, "values": [["·"] * m], "mono": True},
            T("t2", pad, pool_bot, "processes, each may need up to k = 3", size=12 if wide else 10, weight="bold"),
        ]
        py = pool_bot + 12
        for i in range(n):
            if wide:
                els.append(B(f"p{i}", num(pad + i * ((W - 2 * pad) / n)), py, num((W - 2 * pad) / n - 8), 40,
                             f"P{i+1}: needs ≤ 3", tone="ink", size=10, mono=True))
            else:
                bw2 = (W - 2 * pad - 10) / 2
                els.append(B(f"p{i}", num(pad + (i % 2) * (bw2 + 10)), num(py + (i // 2) * 48), num(bw2), 40,
                             f"P{i+1}: needs ≤ 3", tone="ink", size=10, mono=True))
        els += [
            T("know", pad, py + (40 if wide else 96) + 14, "", size=13 if wide else 11, weight="bold"),
            T("f", W / 2, py + (40 if wide else 96) + 58, "", anchor="middle", size=13 if wide else 11, weight="bold", mono=True),
        ]
        return {"title": "How many resources guarantee no deadlock?", "height": py + (40 if wide else 96) + 88,
                "intro": f"n = {n} processes, each may need at most k = {k} tape drives of the single type in the pool. What is the smallest pool size m that makes deadlock IMPOSSIBLE no matter what the processes do?",
                "elements": els, "steps": steps_ok(minres_steps(n, k, m))}

    return responsive(build)


def minres_steps(n, k, m):
    held = n * (k - 1)
    free = m - held
    return [
        {"caption": cap(f"The worst case: every process grabs as much as it can WITHOUT finishing — k−1 = {k-1} drives each. That is {n}×{k-1} = {held} drives held, and every process still wants one more."),
         "patches": ([{"id": "pool", "set": {"values": [["●"] * held + ["·"] * free], "highlight": [[0, i] for i in range(held)]}}] +
                     [{"id": f"p{i}", "set": {"label": f"P{i+1}: holds {k-1}, wants 1"}} for i in range(n)] +
                     [{"id": "know", "set": {"text": f"held {held}, free {free}"}}])},
        {"caption": cap(f"If at least ONE drive is free (free = {free} ≥ 1), some waiting process gets it, reaches its maximum k = {k}, finishes, and releases all its drives. Then the next can finish, and so on — the system drains. No deadlock is possible."),
         "patches": [{"id": "pool", "set": {"highlight": [[0, i] for i in range(held, m)]}},
                     {"id": "know", "set": {"text": f"free {free} ≥ 1: someone always finishes", "tone": "success"}}]},
        {"caption": cap(f"If the pool were one smaller (m = {m-1}), the same worst case leaves free = 0: every process holds {k-1} and waits for one more, nothing is free. All {n} processes blocked — that IS a deadlock."),
         "patches": [{"id": "know", "set": {"text": f"m = {m-1} deadlocks in the worst case", "tone": "danger"}}]},
        {"caption": cap(f"So the guarantee is m ≥ n(k−1) + 1 = {n}·({k}−1) + 1 = {m}. Rearranged: deadlock is POSSIBLE exactly when n(k−1) ≥ m. One formula covers the whole family of GATE 'minimum resources' questions."),
         "patches": [{"id": "f", "set": {"text": f"m ≥ n(k−1)+1 = {n}·{k-1}+1 = {m}"}}]},
        {"caption": cap("Sanity check with small numbers: 2 processes needing 2 each need only 3 drives (2·1+1) — with 3, one gets both and finishes; with 2, each holding 1 and wanting 1 more deadlocks."),
         "patches": [{"id": "f", "set": {"text": "check: n=2,k=2 -> m=3 (m=2 deadlocks)"}}]},
        {"caption": cap("Same formula with roles swapped: given m drives and need k, the maximum number of processes that is GUARANTEED deadlock-free is n ≤ (m−1)/(k−1). Given n processes and m drives, the largest per-process need K that stays safe is K ≤ (m−1)/n + 1."),
         "patches": [{"id": "f", "set": {"text": "n ≤ (m−1)/(k−1);  K ≤ (m−1)/n + 1"}}]},
        {"caption": cap("With DECLARED peak demands s_i (not all equal), the guarantee generalises to m ≥ Σ(s_i − 1) + 1: in the worst case each process holds s_i − 1 and one resource stays free for someone to complete."),
         "patches": [{"id": "f", "set": {"text": "peaks: m ≥ Σ(sᵢ−1) + 1"}}]},
        {"caption": cap(f"Bottom line for this scene: with n = {n}, k = {k}, the minimum pool is m = {m}. Any smaller pool can deadlock; {m} or more can never deadlock, whatever the processes do."),
         "patches": [{"id": "know", "set": {"text": f"answer: m = {m} guarantees no deadlock", "tone": "success"}}]},
    ]


# ── 8. Starvation vs deadlock ────────────────────────────────────────────────
def starve():
    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        x0 = pad + (46 if wide else 34)
        w = W - x0 - pad
        els = [
            {"id": "g", "type": "gantt", "x": x0, "y": 56, "w": w, "h": 30, "t0": 0, "t1": 12, "bars": [], "cursor": 0, "label": "CPU: P1 and P2 alternate"},
            {"id": "g2", "type": "gantt", "x": x0, "y": 142, "w": w, "h": 30, "t0": 0, "t1": 12, "bars": [], "cursor": 0, "label": "P3's lane"},
            T("l1", pad, 76, "P1/P2", size=10), T("l2", pad, 162, "P3", size=10),
            T("know", W / 2, 232 if wide else 252, "", anchor="middle", size=13 if wide else 11, weight="bold"),
        ]
        return {"title": "Starvation is not deadlock", "height": 272 if wide else 292,
                "intro": "Top: P1 and P2 keep taking turns on the CPU. Bottom: P3 is always ready but never chosen. The system is very much alive — but P3 starves. Compare with a real deadlock below.",
                "elements": els, "steps": steps_ok([
                    {"caption": cap("P1 and P2 alternate on the CPU: P1 0–2, P2 2–4, P1 4–6, P2 6–8. The system keeps making progress — jobs run and finish."),
                     "patches": [{"id": "g", "set": {"bars": [{"from": 0, "to": 2, "label": "P1"}, {"from": 2, "to": 4, "label": "P2"}, {"from": 4, "to": 6, "label": "P1"}, {"from": 6, "to": 8, "label": "P2"}], "cursor": 8}}]},
                    {"caption": cap("P3 is ready the whole time, but the scheduler (say, strict priority for P1/P2) never picks it. P3's lane stays empty: this is STARVATION — waiting indefinitely while OTHERS proceed."),
                     "patches": [{"id": "g2", "set": {"cursor": 8}}, {"id": "know", "set": {"text": "P3 never runs, system alive: STARVATION"}}]},
                    {"caption": cap("Starvation is a SCHEDULING problem: the process is runnable, just never chosen. Fixes exist: aging (raise priority the longer you wait), fair queues, lottery scheduling."),
                     "patches": []},
                    {"caption": cap("Now the deadlock version: at t = 8, P1 holds R1 and wants R2, while P2 holds R2 and wants R1. Both block forever — the 'stuck' bar shows the CPU idle from 8 on, not because of a choice but because nobody CAN run."),
                     "patches": [{"id": "g", "set": {"bars": [{"from": 0, "to": 2, "label": "P1"}, {"from": 2, "to": 4, "label": "P2"}, {"from": 4, "to": 6, "label": "P1"}, {"from": 6, "to": 8, "label": "P2"}, {"from": 8, "to": 12, "label": "stuck", "tone": "danger", "fill": "danger"}], "cursor": 12}},
                                 {"id": "know", "set": {"text": "everyone blocked forever: DEADLOCK", "tone": "danger"}}]},
                    {"caption": cap("The difference in one line: in STARVATION the system keeps running but one process is never chosen; in DEADLOCK every process in the circle is blocked forever. Resources vs scheduling policy."),
                     "patches": [{"id": "know", "set": {"text": "starvation: alive, one waits; deadlock: all stuck"}}]},
                    {"caption": cap("GATE 2008 IT asked exactly this distinction: a policy that forces a process to release all resources before requesting another kills the hold-and-wait condition, so DEADLOCK cannot occur — but STARVATION can (a process may keep losing its turn). Answer: starvation yes, deadlock no."),
                     "patches": [{"id": "know", "set": {"text": "no hold-and-wait: no deadlock, starvation possible"}}]},
                    {"caption": cap("Another GATE favourite: wound-wait / wait-die schemes are deadlock-free but NOT starvation-free — a young process can be restarted again and again by older ones. Deadlock-freedom and starvation-freedom are independent properties."),
                     "patches": []},
                    {"caption": cap("Summary: deadlock = circular wait + all blocked (resources); starvation = indefinite postponement while the system runs (scheduling). Both mean 'a process never finishes', but only deadlock stops the whole circle."),
                     "patches": [{"id": "know", "set": {"text": "deadlock blocks the circle; starvation skips one", "tone": "success"}}]},
                ])}

    return responsive(build)


# ── generic RAG walkthrough for PYQ graph questions ──────────────────────────
def rag_pyq(g, title, intro, plan_fn):
    def build(W):
        wide = W > 400
        els = rag_elements(g, W, y_res=64, y_proc=216)
        els.append(T("know", W / 2, 292 if wide else 336, "", anchor="middle", size=13 if wide else 11, weight="bold"))
        return {"title": title, "height": 330 if wide else 390, "intro": intro, "elements": els,
                "steps": steps_ok(plan_fn(g))}

    return responsive(build)


def pyq_1994():
    g = rag_1994()
    assert g.has_cycle() and not g.deadlocked() and g.safe_sequence() == ["p2", "p0", "p1", "p3"]

    def plan(g):
        ids = edge_ids(g)
        cyc = g.cycles()
        cyc_edges = set()
        for c in cyc:
            for a, b in zip(c, c[1:] + c[:1]):
                cyc_edges.add(("req", a[1], b[1]) if a[0] == "p" else ("asg", a[1], b[1]))
        return [
            {"caption": cap("The GATE 1994 graph. T1 ×2 (both assigned: p1, p0), T2 ×3 (assigned: p1, p2, p3), T3 ×2 (assigned: p0 — so ONE T3 instance is FREE). Dashed: p1→T1, p3→T1, p0→T2, p3→T2 twice, p0→T3, p2→T3."),
             "patches": [{"id": "know", "set": {"text": "free: T1 0, T2 0, T3 1"}}]},
            {"caption": cap(f"The graph HAS cycles — {len(cyc)} simple ones, e.g. p0→T2→p2→T3→p0. With multi-instance resources, cycles alone do not decide; the free counts do."),
             "patches": [{"id": ids[e], "set": {"tone": "warning"}} for e in sorted(cyc_edges) if e in ids]},
            {"caption": cap("Reduction step 1: p2's only request is T3, and T3 has a free instance — grant it. p2 finishes and releases its T2. Free becomes T1 0, T2 1, T3 1."),
             "patches": [{"id": "prc_p2", "set": {"tone": "success", "fill": "success"}},
                         {"id": "know", "set": {"text": "p2 finishes -> free T1 0, T2 1, T3 1"}}]},
            {"caption": cap("Reduction step 2: p0 asks for T2 and T3 — both satisfiable now (free T2 1, T3 1). Grant; p0 finishes and releases T1, T2, T3. Free becomes T1 1, T2 2, T3 2."),
             "patches": [{"id": "prc_p0", "set": {"tone": "success", "fill": "success"}},
                         {"id": "know", "set": {"text": "p0 finishes -> free T1 1, T2 2, T3 2"}}]},
            {"caption": cap("Reduction step 3: p1 asks only for T1 (free 1) — grant; p1 finishes, releases T1 and T2. Free T1 2, T2 3, T3 2."),
             "patches": [{"id": "prc_p1", "set": {"tone": "success", "fill": "success"}},
                         {"id": "know", "set": {"text": "p1 finishes -> free T1 2, T2 3, T3 2"}}]},
            {"caption": cap("Reduction step 4: p3 asks for T1 and two of T2 — satisfiable (2 and 3 free). p3 finishes. Everyone is cleared."),
             "patches": [{"id": "prc_p3", "set": {"tone": "success", "fill": "success"}},
                         {"id": "know", "set": {"text": "p3 finishes: all clear"}}]},
            {"caption": cap("Part (a): the system is NOT deadlocked — a cycle existed, but the free T3 instance let the reduction run to the end. Part (b): a safe sequence is p2 → p0 → p1 → p3."),
             "patches": [{"id": "know", "set": {"text": "NOT deadlocked; safe seq p2→p0→p1→p3", "tone": "success"}}]},
            {"caption": cap("Habit for exam graphs: write the free count under each resource FIRST, then run the reduction (grant any process whose requests all fit, release its holdings, repeat). That one routine answers both 'is it deadlocked' and 'give a safe sequence'."),
             "patches": [{"id": "know", "set": {"text": "free counts first, then reduce"}}]},
        ]

    return rag_pyq(g, "GATE 1994: is this graph deadlocked?",
                   "Resource boxes T1 ×2, T2 ×3, T3 ×2 on top; processes p1, p0, p2, p3 below. Assignments: T1→p1, T1→p0, T2→p1, T2→p2, T2→p3, T3→p0. Requests: p1→T1, p3→T1, p0→T2, p3→T2 (×2), p0→T3, p2→T3.",
                   plan)


def pyq_2025():
    g = rag_2025()
    assert g.deadlocked() and g.single_instance()

    def plan(g):
        ids = edge_ids(g)
        req_ids = [ids[("req", p, r)] for p, r in g.requests]
        out = [
            {"caption": cap("Four single-instance resources, each assigned to one process: R1→P1, R2→P2, R3→P3, R4→P4. Claims (dashed): P1→R2, P2→R3, P2→R4, P3→R1, P4→R2."),
             "patches": []},
            {"caption": cap("Cycles: P1→R2→P2→R3→P3→R1→P1 (P1,P2,P3) and P2→R4→P4→R2→P2 (P2,P4). All four processes sit on a cycle, and every resource has a single instance — so the system IS deadlocked."),
             "patches": [{"id": e, "set": {"tone": "danger"}} for e in req_ids] +
                        [{"id": "know", "set": {"text": "two cycles, all four on them: DEADLOCK", "tone": "danger"}}]},
        ]
        opts = [("A: abort P1", {"P1"}), ("B: abort P3", {"P3"}), ("C: abort P2", {"P2"}), ("D: abort P1+P4", {"P1", "P4"})]
        for lab, victims in opts:
            rest = abort_frees(g, victims)
            ok = not rest.deadlocked()
            out.append({"caption": cap(f"Option {lab}: delete the victim process(es) and all their edges, then re-run detection on what remains. The rest is {'DEADLOCK-FREE — this option works' if ok else 'still deadlocked — this option fails'}."),
                        "patches": [{"id": "know", "set": {"text": f"{lab}: {'frees the system' if ok else 'still deadlocked'}", "tone": "success" if ok else "danger"}}]})
        out.append({"caption": cap("Aborting P2 breaks BOTH cycles because P2 sits in each; aborting P1 and P4 together also leaves no cycle. Aborting P1 alone leaves the P2–P4 cycle (P2→R4→P4→R2→P2); aborting P3 alone leaves P1–P2–P4 connected through R2. Correct options: C and D."),
                    "patches": [{"id": "know", "set": {"text": "answer: C and D", "tone": "success"}}]})
        out.append({"caption": cap("Recovery in one line: to clear a deadlock you must break every cycle — abort or preempt processes on the cycles (or their resources) until the reduction can run. Here the minimal single abort is P2."),
                    "patches": [{"id": "know", "set": {"text": "recovery = break all cycles"}}]})
        return out

    return rag_pyq(g, "GATE 2025: which abort makes the system deadlock-free?",
                   "P = {P1..P4}, R = {R1..R4} single instances. Assignments R1→P1, R2→P2, R3→P3, R4→P4; claims P1→R2, P2→R3, P3→R1, P2→R4, P4→R2. Which abort(s) leave the system deadlock-free?",
                   plan)


# ── 9. PYQ 2000: the mutex ring ──────────────────────────────────────────────
def pyq_2000():
    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        cw = W - 2 * pad - (180 if wide else 0)
        els = [
            {"id": "cd", "type": "code", "x": pad, "y": 44, "w": num(cw), "lineH": 27,
             "lines": ["P[i]:  wait(m[i]);", "        wait(m[(i+1)%5]);", "        // critical section", "        signal(m[(i+1)%5]);", "        signal(m[i]);"], "current": 0, "size": 12 if wide else 10},
        ]
        cx, cy, r = 640 - 150, 168, 66  # fixed wide-canvas coords: only="wide" elements must not move between layouts
        for i in range(5):
            a = -math.pi / 2 + i * 2 * math.pi / 5
            els.append(N(f"m{i}", num(cx + r * math.cos(a)), num(cy + r * math.sin(a)), 16, f"m{i}", tone="subject", size=10, only="wide"))
            els.append(N(f"P{i}", num(cx + (r + 46) * math.cos(a)), num(cy + (r + 46) * math.sin(a)), 14, f"P{i}", size=9, only="wide"))
            els.append(AR(f"h{i}", f"P{i}", f"m{i}", tone="ink", only="wide"))
            els.append(AR(f"w{i}", f"m{i}", f"P{(i+1)%5}", tone="warning", dashed=True, curve=0.18, only="wide"))
        els.append(T("know", pad, 250 if wide else 300, "", size=13 if wide else 11, weight="bold"))
        return {"title": "GATE 2000: five mutexes in a ring", "height": 300 if wide else 350,
                "intro": "Five processes P[0..4] and five binary mutexes m[0..4]. Each P[i] locks m[i] first, then m[(i+1) mod 5]. The ring (wide screens) shows who holds what and who waits for what.",
                "elements": els, "steps": steps_ok([
                    {"caption": cap("Each P[i] first takes m[i] — the solid edges P[i]→m[i] in the ring mean 'holds'. After this, all five mutexes are held, one per process."),
                     "patches": [{"id": "cd", "set": {"current": 0}}] + [{"id": f"h{i}", "set": {"tone": "ink"}} for i in range(5)]},
                    {"caption": cap("Each P[i] then executes wait(m[(i+1)%5]) — it wants the mutex its NEIGHBOUR holds first. Those are the dashed edges m[i]→P[(i+1)%5]: m[i] is wanted by the next process."),
                     "patches": [{"id": "cd", "set": {"current": 1}}] + [{"id": f"w{i}", "set": {"tone": "warning"}} for i in range(5)]},
                    {"caption": cap("Once all five hold their first mutex, every second wait blocks: P0 waits for m1 (held by P1), P1 for m2, …, P4 for m0 (held by P0). The wait-for chain is a closed ring P0→P1→P2→P3→P4→P0."),
                     "patches": [{"id": f"w{i}", "set": {"tone": "danger"}} for i in range(5)] + [{"id": "know", "set": {"text": "circular wait on the ring", "tone": "danger"}}]},
                    {"caption": cap("All four Coffman conditions hold: the mutexes are exclusive, each process holds one and waits for another, mutexes cannot be preempted, and the wait chain is a circle. So the answer is DEADLOCK (option B)."),
                     "patches": [{"id": "know", "set": {"text": "DEADLOCK (option B)", "tone": "danger"}}]},
                    {"caption": cap("It is not thrashing (that is memory/page faults), not starvation (until all grab their first lock, processes DO run), and not 'none of the above' — the ring of hold-then-wait is a textbook cycle in the RAG."),
                     "patches": []},
                    {"caption": cap("The fix (next lessons) is lock ORDERING: if every process locks mutexes in increasing index order, no circle can form — e.g. lock the lower-numbered mutex first."),
                     "patches": [{"id": "know", "set": {"text": "fix: consistent lock order breaks the circle"}}]},
                    {"caption": cap("This exact pattern — P[i] locking m[i] and m[(i+1)%n] — is the standard way GATE draws circular wait in code. Spot the ring and answer deadlock."),
                     "patches": []},
                    {"caption": cap("Summary: five processes, five single-instance resources, each holding one and requesting the next's in a cycle ⇒ deadlock. The RAG of this code has the cycle P0→m1→P1→m2→…→P4→m0→P0."),
                     "patches": [{"id": "know", "set": {"text": "cycle P0→m1→P1→…→P4→m0→P0", "tone": "success"}}]},
                ])}

    return responsive(build)


# ── 10. PYQ 2001: the interleaving that deadlocks ────────────────────────────
def pyq_2001():
    lines = ["P1 S1: while (R1 busy);", "P1 S2: R1 <- busy;", "P2 Q1: while (R2 busy);", "P2 Q2: R2 <- busy;",
             "P1 S3: while (R2 busy);", "P2 Q3: while (R1 busy);"]

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        bw = 104 if wide else 88
        els = [
            {"id": "cd", "type": "code", "x": pad, "y": 44, "w": W - 2 * pad - (bw + 16 if wide else 0), "lineH": 30, "lines": lines, "current": 0, "size": 12 if wide else 9},
            B("r1", num(W - pad - bw), 44, bw, 34, "R1: free", tone="muted", size=11, mono=True),
            B("r2", num(W - pad - bw), 96, bw, 34, "R2: free", tone="muted", size=11, mono=True),
            T("know", pad, 250 if wide else 270, "", size=13 if wide else 11, weight="bold"),
        ]
        return {"title": "GATE 2001: an interleaving that deadlocks", "height": 290 if wide else 320,
                "intro": "P1 and P2 both want R1 and R2, but grab them in OPPOSITE order with busy-wait flags. Run the interleaving S1, S2, Q1, Q2, S3, Q3 and watch the flags flip.",
                "elements": els, "steps": steps_ok([
                    {"caption": cap("P1 runs S1: R1 is free, so the while-loop exits immediately. No resource is taken yet."),
                     "patches": [{"id": "cd", "set": {"current": 0}}]},
                    {"caption": cap("P1 runs S2: it sets R1 <- busy. P1 now HOLDS R1 (flag R1 turns filled)."),
                     "patches": [{"id": "cd", "set": {"current": 1}}, {"id": "r1", "set": {"label": "R1: busy (P1)", "tone": "accent", "fill": "accent"}}]},
                    {"caption": cap("P2 runs Q1: R2 is free, loop exits. Then Q2: P2 sets R2 <- busy and HOLDS R2."),
                     "patches": [{"id": "cd", "set": {"current": 3}}, {"id": "r2", "set": {"label": "R2: busy (P2)", "tone": "accent", "fill": "accent"}}]},
                    {"caption": cap("P1 reaches S3: while (R2 busy) — R2 IS busy, so P1 spins forever, still holding R1. Hold and wait: P1 holds R1, waits for R2."),
                     "patches": [{"id": "cd", "set": {"current": 4}}, {"id": "know", "set": {"text": "P1 waits for R2, holds R1"}}]},
                    {"caption": cap("P2 reaches Q3: while (R1 busy) — R1 IS busy, so P2 spins forever, still holding R2. Now both are blocked."),
                     "patches": [{"id": "cd", "set": {"current": 5}}, {"id": "know", "set": {"text": "P2 waits for R1, holds R2", "tone": "danger"}}]},
                    {"caption": cap("The cycle P1→R2→P2→R1→P1 is closed: DEADLOCK. So yes, deadlock can occur, and this interleaving (S1,S2,Q1,Q2 then S3,Q3) is the proof — exactly what the question asks to exhibit."),
                     "patches": [{"id": "know", "set": {"text": "YES: S1,S2,Q1,Q2,S3,Q3 deadlocks", "tone": "danger"}}]},
                    {"caption": cap("Note the flags are plain variables, not atomic locks: the bug is the ORDER of acquisition, not the flag mechanism. Two processes, two resources, opposite order, each holding one — the smallest possible deadlock."),
                     "patches": []},
                    {"caption": cap("Had P2 taken R1 first (same order as P1), no cycle could form: whoever gets R1 first makes the other wait BEFORE it holds anything — no hold-and-wait, no deadlock."),
                     "patches": [{"id": "know", "set": {"text": "same order -> no cycle -> no deadlock", "tone": "success"}}]},
                ])}

    return responsive(build)


# ── 11. PYQ 2009: three processes against four pools ────────────────────────
def pyq_2009():
    fin, rest, log = simulate_2009()
    assert rest == [] and sorted(fin) == ["P1", "P2", "P3"]

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        x0 = pad + (40 if wide else 30)
        w = W - x0 - pad
        els = []
        for name, y in (("P1", 52), ("P2", 100), ("P3", 148)):
            els.append(T("l" + name, pad, y + 16, name, size=10, weight="bold"))
            els.append({"id": "g" + name, "type": "gantt", "x": x0, "y": y, "w": w, "h": 24, "t0": 0, "t1": 10, "bars": [], "size": 9})
        rows = [["t", "event", "R1", "R2", "R3", "R4"]]
        tby = 196 if wide else 200
        nrows = min(len(log), 16) + 1
        els.append(TB("tb", pad if wide else 6, tby, num((W - 2 * pad) / 6), 20, rows))
        els.append(T("know", W / 2, tby + 20 * nrows + 22, "", anchor="middle", size=12 if wide else 10, weight="bold"))
        return {"title": "GATE 2009: do all three processes finish?", "height": tby + 20 * nrows + 52 if wide else tby + 20 * nrows + 56,
                "intro": "R1×3, R2×2, R3×3, R4×2. Non-preemptive: a request is entertained only if it can be COMPLETELY satisfied, otherwise the process waits holding what it has. Lanes show activity; the table tracks free instances after each event.",
                "elements": els, "steps": steps_ok(p09_steps(log))}

    return responsive(build)


def p09_steps(log):
    out = []
    rows = [["t", "event", "R1", "R2", "R3", "R4"]]
    bars = {"P1": [], "P2": [], "P3": []}
    shown = 0
    for t, ev, free in log:
        shown += 1
        if shown > 16:
            break
        short = ev.replace(" ok", "").replace(" WAITS", " waits").replace(" granted now", " now")
        short = short.replace("req ", "+").replace("rel ", "-").replace(" finishes", " done")
        rows.append([str(t), short] + [str(x) for x in free])
        for p in ("P1", "P2", "P3"):
            bars[p] = [{"from": 0, "to": t, "label": p}] if t > 0 else []
        out.append({"caption": cap(f"t = {t}: {ev}. Free now R1 {free[0]}, R2 {free[1]}, R3 {free[2]}, R4 {free[3]}."),
                    "patches": [{"id": "tb", "set": {"rows": [list(r) for r in rows], "highlight": [[len(rows) - 1, 1]]}}] +
                               [{"id": f"g{p}", "set": {"bars": list(bars[p])}} for p in ("P1", "P2", "P3")]})
    out.append({"caption": cap("Key moments: at t = 3 P1's request for 2×R1 cannot be fully satisfied (only 1 free), so P1 WAITS holding its R2 and R3 — hold-and-wait, but not yet a deadlock. At t = 5 P3 releases 2×R1 and P1 is granted; at t = 8–9 P2 and P3 finish and release enough for P1's R4 request."),
                "patches": [{"id": "know", "set": {"text": "blocked requests wait; releases unblock them"}}]})
    out.append({"caption": cap("End of the run (t = 10): P1, P2 and P3 ALL finish — no deadlock occurs, so option A is TRUE. The 'grant only if fully satisfiable' policy deadlocks only if every process ends up waiting with nothing free; here releases always unblock someone first."),
                "patches": [{"id": "know", "set": {"text": "all three finish: NO deadlock (option A)", "tone": "success"}}]})
    return out


# ── 12. PYQ 2010: which (n, k) admits a wait-for cycle ───────────────────────
def pyq_2010():
    opts = [(40, 26), (21, 12), (20, 10), (41, 19)]
    res = [deadlock_possible_2010(n, k) for n, k in opts]
    assert res == [False, True, False, False]

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        rows = [["opt", "n", "k", "cycle?"]] + [[chr(65 + i), str(n), str(k), ""] for i, (n, k) in enumerate(opts)]
        els = [
            TB("tb", pad, 60, num((W - 2 * pad) / 4), 28, rows),
            T("t1", pad, 38, "when can the request pattern deadlock?", size=13 if wide else 11, weight="bold"),
            T("know", W / 2, 240 if wide else 280, "", anchor="middle", size=13 if wide else 11, weight="bold"),
        ]
        return {"title": "GATE 2010: which (n, k) can deadlock?", "height": 280 if wide else 330,
                "intro": "n single-instance resources R0..R(n−1), k processes P0..P(k−1). Even P_i requests R_i then R_(i+2); odd P_i requests R_(n−i) then R_(n−i−2). Each holds its first request while waiting for the second. For which (n, k) can a wait-for cycle form?",
                "elements": els, "steps": steps_ok(p10_steps(opts, res))}

    return responsive(build)


def p10_steps(opts, res):
    rows = [["opt", "n", "k", "cycle?"]] + [[chr(65 + i), str(n), str(k), ""] for i, (n, k) in enumerate(opts)]
    rows = [list(r) for r in rows]
    out = [
        {"caption": cap("Model each process as: take the first requested resource, then wait for the second. A deadlock needs a CYCLE in the wait-for graph (single-instance resources), i.e. a ring of processes each holding the resource the next waits for."),
         "patches": []},
    ]
    for i, (n, k) in enumerate(opts):
        rows[i + 1][3] = "YES" if res[i] else "no"
        out.append({"caption": cap(f"Option {chr(65+i)}: n = {n}, k = {k}. Enumerate the requests, build the wait-for graph, search for a cycle: {'a cycle exists — deadlock is possible' if res[i] else 'no cycle can close — deadlock impossible'}."),
                    "patches": [{"id": "tb", "set": {"rows": [list(r) for r in rows], "highlight": [[i + 1, 3]]}},
                                {"id": "know", "set": {"text": f"{chr(65+i)}: {'deadlock possible' if res[i] else 'impossible'}"}}]})
    out.append({"caption": cap("Only n = 21, k = 12 lets the even/odd request pattern close a ring of single-instance resources — option B. The method is always the same: build the graph, look for the cycle; never guess from the sizes alone."),
                "patches": [{"id": "know", "set": {"text": "answer: B (n=21, k=12)", "tone": "success"}}]})
    out.append({"caption": cap("Why the pattern matters: the even processes walk UP the resource indices (R_i, R_(i+2)) while odd ones walk DOWN (R_(n−i), R_(n−i−2)); only for some (n, k) do the two directions interlock into a cycle."),
                "patches": []})
    out.append({"caption": cap("And because every resource here has a SINGLE instance, a cycle in this wait-for graph is not just necessary — it IS a deadlock (the single-instance rule from earlier). So 'deadlock possible' for an option means exactly 'a cycle exists' for it."),
                "patches": [{"id": "know", "set": {"text": "single instance: cycle = deadlock"}}]})
    return out


# ── 13. PYQ 2017-1: one thread, one non-reentrant lock ───────────────────────
def pyq_2017():
    def build(W):
        wide = W > 400
        cx = W / 2
        els = [
            N("th", num(cx), 110, 26 if wide else 22, "thread", size=11),
            B("lk", num(cx - 64), 180, 128, 40, "lock L (held)", tone="accent", fill="accent", size=11),
            {"id": "lo", "type": "loop", "on": "th", "angle": 0, "size": 28, "label": "lock(L) again", "head": "end", "tone": "danger"},
            T("know", cx, 270 if wide else 300, "", anchor="middle", size=13 if wide else 11, weight="bold"),
        ]
        return {"title": "GATE 2017: the smallest self-deadlock", "height": 310 if wide else 340,
                "intro": "A non-reentrant lock cannot be re-acquired by its holder. One thread that locks L twice blocks on itself — a wait-for cycle of length one.",
                "elements": els, "steps": steps_ok([
                    {"caption": cap("One thread, one lock. The thread acquires L — the lock box is filled: L is held by this thread."),
                     "patches": []},
                    {"caption": cap("The same thread now calls lock(L) again. A NON-reentrant lock refuses: the thread blocks waiting for L to be released."),
                     "patches": []},
                    {"caption": cap("But L is held by the very thread that is waiting — the wait-for edge is a SELF-LOOP: thread → thread. A cycle of length one is still a cycle, and still a deadlock: the thread waits for itself forever."),
                     "patches": [{"id": "lo", "set": {"tone": "danger"}}, {"id": "know", "set": {"text": "self-loop: thread waits for itself"}}]},
                    {"caption": cap("So the minimum number of threads x and locks y for a deadlock are x = 1, y = 1 — option D. You do not need two processes to deadlock."),
                     "patches": [{"id": "know", "set": {"text": "answer: D (x=1, y=1)", "tone": "success"}}]},
                    {"caption": cap("Contrast: with a REENTRANT lock, the second lock(L) succeeds immediately (the lock counts acquisitions) — no deadlock, still x = 1, y = 1 but safe."),
                     "patches": []},
                    {"caption": cap("With x = 1 and y = 2 the single thread can also deadlock only if it waits for a lock it holds — impossible with two different locks; one non-reentrant lock is already enough."),
                     "patches": []},
                    {"caption": cap("General lesson: a wait-for graph may contain self-loops (a process waiting for a resource it holds). Cycle detection must treat a self-loop as a cycle — our RAG cycle finder does."),
                     "patches": [{"id": "know", "set": {"text": "self-loops count as cycles"}}]},
                    {"caption": cap("GATE 2004 (lock ordering) and 2013 (semaphore order) use the two-process version of the same idea: consistent acquisition order removes all cycles, including self-loops for non-reentrant locks."),
                     "patches": [{"id": "know", "set": {"text": "one lock order breaks every cycle"}}]},
                ])}

    return responsive(build)


# ── generic statements scene (MSQ PYQs) ──────────────────────────────────────
def statements_pyq(title, intro, stmts, ask):
    """stmts: list of (lines: [str], true_bool, why). ask: 'TRUE' or 'FALSE' (the answer set)."""

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        els = []
        y = 46
        for i, (lines, _v, _w) in enumerate(stmts):
            h = 30 + 16 * len(lines)
            els.append(B(f"s{i}", pad, y, W - 2 * pad, h, "", tone="muted"))
            for j, ln in enumerate(lines):
                els.append(T(f"st{i}_{j}", num(pad + 10), y + 20 + j * 16, ln, size=12 if wide else 10))
            els.append(T(f"sv{i}", num(W - pad - 10), y + 20, "", anchor="end", size=12 if wide else 10, weight="bold"))
            y += h + 10
        els.append(T("know", W / 2, y + 10, "", anchor="middle", size=13 if wide else 11, weight="bold"))
        return {"title": title, "height": y + 36, "intro": intro, "elements": els,
                "steps": steps_ok(stmt_steps(stmts, ask))}

    return responsive(build)


def stmt_steps(stmts, ask):
    out = [{"caption": cap(f"Evaluate each statement against the rules of this lesson; the question asks for the {ask} ones."), "patches": []}]
    for i, (lines, v, why) in enumerate(stmts):
        word = "TRUE" if v else "FALSE"
        out.append({"caption": cap(f"Statement {i+1}: “{' '.join(lines)}” — it is {word}. {why}"),
                    "patches": [{"id": f"s{i}", "set": {"tone": "success" if v else "danger"}},
                                {"id": f"sv{i}", "set": {"text": word, "tone": "success" if v else "danger"}}]})
    want = [str(i + 1) for i, (l, v, w) in enumerate(stmts) if (v if ask == "TRUE" else not v)]
    out.append({"caption": cap(f"The {ask} statements are {', '.join(want)}. Double-check each FALSE one against the exact rule — GATE's wrong options are usually one word off."),
                "patches": [{"id": "know", "set": {"text": f"answer: {', '.join(want)}", "tone": "success"}}]})
    out.append({"caption": cap("Read the options literally: 'necessary' vs 'sufficient', 'assignment edge' direction (resource→process, never process→resource), 'prevent' vs 'avoid' — these single words decide MSQs like this one."),
                "patches": []})
    out.append({"caption": cap("Recap of the rules used: deadlock ⇔ all four Coffman conditions; single-instance cycle ⇔ deadlock; multi-instance cycle only necessary; no request edges ⇒ no deadlock; unsafe ≠ deadlocked; assignment edges run resource→process."),
                "patches": [{"id": "know", "set": {"text": "the six rules, in one line"}}]})
    return out


def pyq_2022():
    return statements_pyq(
        "GATE 2022: which statements about deadlocks are TRUE?",
        "Four statements about deadlock, cycles and resource-allocation graphs. Evaluate each with the rules from this lesson.",
        [
            (["Circular wait is a necessary condition", "for the formation of deadlock."], True,
             "One of the four Coffman conditions; without a circle nobody is stuck in a mutual wait."),
            (["With multi-instance resources, a cycle in", "the wait-for graph means deadlock."], False,
             "Multi-instance: a WFG cycle is only NECESSARY, not sufficient — a free instance can break it."),
            (["An unsafe state means deadlock will", "necessarily occur."], False,
             "Unsafe means deadlock is POSSIBLE, not certain; the processes may still all finish."),
            (["If every edge is an assignment edge,", "the system is not deadlocked."], True,
             "No request edges means nobody waits; some process can always finish."),
        ], "TRUE")


def pyq_2026b():
    return statements_pyq(
        "GATE 2026: which statements about deadlocks are FALSE?",
        "Four statements; the question asks for the FALSE ones.",
        [
            (["Banker's algorithm is used to PREVENT", "deadlocks."], False,
             "Banker's is AVOIDANCE (it refuses unsafe requests); prevention breaks a Coffman condition structurally."),
            (["Deadlock can be prevented by ensuring", "hold-and-wait is not allowed."], True,
             "Breaking hold-and-wait (ask for everything at once) removes a necessary condition."),
            (["An assignment edge goes from a process", "to a resource."], False,
             "Assignment edges go resource → process; process → resource is a REQUEST edge."),
            (["A safe state guarantees all processes can", "finish without deadlock."], True,
             "Safe = there exists an order in which everyone can complete; that is the guarantee Banker's needs."),
        ], "FALSE")


def pyq_2005():
    return statements_pyq(
        "GATE 2005: a sufficient condition for no deadlock",
        "n processes share m identical units; process P_i's maximum requirement is s_i > 0. Which single condition is SUFFICIENT to guarantee no deadlock?",
        [
            (["For all i: s_i < m."], False,
             "Each s_i < m says one process alone can be satisfied; it says nothing about all of them at once."),
            (["For all i: s_i < n."], False,
             "Comparing a demand with the process COUNT is meaningless here."),
            (["Sum of all s_i < m + n."], True,
             "Σ s_i < m + n ⇔ Σ(s_i − 1) < m ⇔ m ≥ Σ(s_i − 1) + 1: the worst case leaves one unit free, so someone always finishes."),
            (["Sum of all s_i < m * n."], False,
             "m·n is far too weak a bound; it does not force a free unit in the worst case."),
        ], "TRUE")


def pyq_2006():
    return statements_pyq(
        "GATE 2006: the condition that keeps a snapshot safe",
        "n processes share one resource type, all m instances held: process i holds x_i and has requested y_i more. Exactly two processes p, q have y = 0. Which condition guarantees the system is not approaching deadlock?",
        [
            (["min(x_p, x_q) < max y_k (others)"], False,
             "The smaller holder alone is irrelevant; what matters is the TOTAL the two finishers release."),
            (["x_p + x_q >= max y_k (others)"], True,
             "p and q can finish and release x_p + x_q in total; if that covers the largest remaining need, the neediest process finishes next, then the next — the reduction never gets stuck."),
            (["max(x_p, x_q) > 1"], False,
             "A single holder having more than one says nothing about covering others' needs."),
            (["min(x_p, x_q) > 1"], False,
             "Both holding more than one is neither necessary nor sufficient."),
        ], "TRUE")


# ── generic minimum-resources PYQ scene ──────────────────────────────────────
def minres_pyq(title, intro, m, procs, formula, opt_rows, final):
    """procs: list of (label, need). opt_rows: [(label, verdict, ok)] or [].
    m: pool size shown. formula: final formula string."""

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        n = len(procs)
        els = [
            T("t1", pad, 32, f"pool: m = {m} identical resources", size=12 if wide else 10, weight="bold"),
            {"id": "pool", "type": "grid", "x": pad, "y": 42, "rows": 1, "cols": m, "cell": num(min(44, (W - 2 * pad) / m - 3)), "values": [["·"] * m], "mono": True},
        ]
        pw = (W - 2 * pad) / max(n, 1)
        for i, (lab, need) in enumerate(procs):
            els.append(B(f"p{i}", num(pad + i * pw), 100, num(pw - 8), 36, f"{lab} ≤{need}", tone="ink", size=10, mono=True))
        y = 160
        if opt_rows:
            rows = [["option", "verdict"]] + [[r[0], ""] for r in opt_rows]
            els.append(TB("tb", pad if wide else 8, y, num((W - 2 * pad) / 2), 24, rows))
            y += 24 * (len(opt_rows) + 1) + 10
        els.append(T("f", W / 2, y + 6, "", anchor="middle", size=13 if wide else 11, weight="bold", mono=True))
        els.append(T("know", W / 2, y + 40, "", anchor="middle", size=13 if wide else 11, weight="bold"))
        return {"title": title, "height": y + 70, "intro": intro, "elements": els,
                "steps": steps_ok(minres_pyq_steps(m, procs, formula, opt_rows, final))}

    return responsive(build)


def minres_pyq_steps(m, procs, formula, opt_rows, final):
    held = sum(need - 1 for _, need in procs)
    free = m - held
    out = [
        {"caption": cap(f"Setup: a pool of {m} identical resources and processes with needs {', '.join(str(x[1]) for x in procs)}. The question is about the WORST case, so imagine every process grabs as much as it can without finishing."),
         "patches": [{"id": "know", "set": {"text": f"pool m = {m}, needs {', '.join(str(x[1]) for x in procs)}"}}]},
        {"caption": cap(f"Worst case: every process takes (need − 1) — one less than its maximum — so it still needs one more. Total held: {held}. Free left: {m} − {held} = {free}."),
         "patches": [{"id": "pool", "set": {"values": [["●"] * min(held, m) + ["·"] * max(m - held, 0)], "highlight": [[0, i] for i in range(min(held, m))]}},
                     {"id": "know", "set": {"text": f"held {held}, free {free}"}}]},
        {"caption": cap(f"Every process still wants one more instance, and each holds some — hold and wait. Whether this is a deadlock depends ONLY on the free count: if free ≥ 1, someone gets it, finishes, releases; if free = 0, everyone waits forever."),
         "patches": [{"id": "pool", "set": {"highlight": [[0, i] for i in range(min(held, m), m)] if free > 0 else [[0, i] for i in range(min(held, m))]}},
                     {"id": "know", "set": {"text": f"free = {free}", "tone": "success" if free >= 1 else "danger"}}]},
        {"caption": cap("Deadlock happens exactly when this worst case leaves NOTHING free and everyone still wants more: free = " + str(free) + (" ≥ 1, so someone can always finish — deadlock IMPOSSIBLE with m = " + str(m) if free >= 1 else " = 0, so this allocation deadlocks — deadlock POSSIBLE with m = " + str(m)) + "."),
         "patches": []},
        {"caption": cap(f"One pool unit less would flip the verdict: with m = {m - 1} the same worst case leaves free = {free - 1}. That is the boundary the formula captures."),
         "patches": []},
        {"caption": cap(f"The guarantee formula: {formula}"),
         "patches": [{"id": "f", "set": {"text": formula}}]},
    ]
    rows = [["option", "verdict"]] + [[r[0], ""] for r in opt_rows]
    rows = [list(r) for r in rows]
    for i, (lab, verdict, ok) in enumerate(opt_rows):
        rows[i + 1][1] = verdict
        out.append({"caption": cap(f"Option {lab}: {verdict}."),
                    "patches": [{"id": "tb", "set": {"rows": [list(r) for r in rows], "highlight": [[i + 1, 1]]}},
                                {"id": "know", "set": {"text": f"{lab}: {verdict}", "tone": "success" if ok else "muted"}}]})
    out.append({"caption": cap(f"Answer: {final}."),
                "patches": [{"id": "know", "set": {"text": f"answer: {final}", "tone": "success"}}]})
    out.append({"caption": cap("Habit: for any 'minimum resources / could deadlock' question, compute n(k−1) against m (or Σ(s_i−1) against m−1) and compare. No simulation needed."),
                "patches": []})
    return out


def pyq_1992():
    assert max_processes(6, 3) == 2
    rows = []
    for n in (1, 2, 3, 4):
        free = 6 - n * 2
        rows.append((f"n = {n}", "deadlock-free" if free >= 1 else "can deadlock", free >= 1))
    return minres_pyq("GATE 1992: max n for 6 drives, each needing 3",
                      "A system has 6 tape drives; n processes compete, each may need 3. For which n is the system GUARANTEED deadlock-free? Evaluate each option with n(k−1) vs m.",
                      6, [("P_i", 3)], "n(k−1) = 2n vs m = 6: safe iff 2n ≤ 5, i.e. n ≤ 2",
                      rows, "A: n = 2")


def pyq_1993():
    assert min_resources_peaks([3, 4, 6]) == 11
    rows = []
    for m in (7, 9, 10, 13, 15):
        free = m - 10
        rows.append((f"m = {m}", "deadlock-free" if free >= 1 else "can deadlock", free >= 1))
    return minres_pyq("GATE 1993: m drives, peak demands 3, 4, 6",
                      "Three processes A, B, C with peak demands 3, 4, 6 share m identical resources. Worst case: each holds (peak−1): 2+3+5 = 10 held. For which m is deadlock impossible?",
                      10, [("A", 3), ("B", 4), ("C", 6)], "m ≥ Σ(sᵢ−1)+1 = 10+1 = 11",
                      rows, "D and E: m = 13, 15")


def pyq_1997():
    assert min_resources(3, 2) == 4
    rows = []
    for m in (3, 5, 4, 6):
        free = m - 3
        rows.append((f"m = {m}", "deadlock-free" if free >= 1 else "can deadlock", free >= 1))
    return minres_pyq("GATE 1997: minimum units of R for 3 processes needing 2",
                      "3 processes, each requiring 2 units of R. Worst case: each holds 1, total 3 held, everyone wants one more. What minimum m leaves one free?",
                      3, [("P1", 2), ("P2", 2), ("P3", 2)], "m ≥ 3·(2−1)+1 = 4",
                      rows, "C: 4")


def pyq_1998():
    assert max_processes(6, 2) == 5
    rows = []
    for n in (6, 5, 4, 3):
        free = 6 - n
        rows.append((f"n = {n}", "deadlock-free" if free >= 1 else "can deadlock", free >= 1))
    return minres_pyq("GATE 1998: max n for 6 drives, each needing 2",
                      "6 tape drives, n processes, each may need 2 drives. Safe iff n·(2−1) ≤ 5. Evaluate each option.",
                      6, [("P_i", 2)], "n(k−1) = n vs m = 6: safe iff n ≤ 5",
                      rows, "B: n = 5")


def pyq_2014():
    assert min_resources(3, 3) == 7
    return minres_pyq("GATE 2014: minimum tape units for 3 programs needing 3",
                      "Three programs, each requires 3 tape units. Worst case: each holds 2, so 6 held and each still wants one more. The minimum that leaves one free is the answer (NAT).",
                      6, [("P1", 3), ("P2", 3), ("P3", 3)], "m ≥ 3·(3−1)+1 = 7",
                      [], "7")


def pyq_2015():
    rows = []
    for n in (1, 2, 3, 4):
        possible = deadlock_possible(6, n, 2)
        rows.append((f"N = {n}", "can deadlock" if possible else "cannot deadlock", possible))
    return minres_pyq("GATE 2015-2: which N could lead to deadlock? (6 resources, max 2 each)",
                      "6 identical resources, N processes, each can request at most 2. Deadlock possible iff N(k−1) ≥ m, i.e. N ≥ 6. Evaluate each option; the derivation says none of 1..4 can deadlock (the published key D is discussed in the errata).",
                      6, [("P_i", 2)], "deadlock possible iff N·1 ≥ 6, i.e. N ≥ 6",
                      rows, "derivation: none of 1–4 (key D flagged in errata)")


def pyq_2018():
    assert largest_k(4, 3) == 2
    return minres_pyq("GATE 2018: largest K for 4 instances, 3 processes",
                      "3 processes share 4 instances of one type; each can request at most K, one at a time. Safe iff 3(K−1)+1 ≤ 4. Try K = 3 (held 6 > 4: deadlock) and K = 2 (held 3, free 1: safe).",
                      4, [("P1", 2), ("P2", 2), ("P3", 2)], "3(K−1)+1 ≤ 4 -> K ≤ 2",
                      [], "2")


def pyq_2026a():
    assert min_resources(5, 2) == 6
    return minres_pyq("GATE 2026: minimum k for 5 processes needing at most 2",
                      "k instances of R shared by 5 processes; each needs at most 2 and requests one at a time, the second only after the first. Worst case: all 5 hold 1 (5 held), each wants one more. Minimum k that leaves one free:",
                      5, [("P_i", 2)] * 5, "k ≥ 5·(2−1)+1 = 6",
                      [], "6")




def pyq_2008it():
    return statements_pyq(
        "IT 2008: release-all-before-requesting — what can still happen?",
        "A policy forces every process to release ALL its resources before requesting another. Which statement is TRUE?",
        [
            (["Both starvation and deadlock can occur."], False,
             "Releasing everything before a new request removes hold-and-wait, so deadlock cannot occur."),
            (["Starvation can occur but deadlock cannot."], True,
             "No hold-and-wait breaks the circle (no deadlock), but a process may still keep losing its turn to others (starvation)."),
            (["Starvation cannot occur but deadlock can."], False,
             "Deadlock is the one that is ruled out here, not starvation."),
            (["Neither starvation nor deadlock can occur."], False,
             "Starvation needs no circular wait; a perpetually unlucky process still starves."),
        ], "TRUE")


# ── scene registry ───────────────────────────────────────────────────────────
SCENES = {
    "os-deadlock-conditions-traffic": traffic,
    "os-deadlock-conditions-four": four_conditions,
    "os-deadlock-conditions-rag-single": rag_single,
    "os-deadlock-conditions-rag-multi": rag_multi,
    "os-deadlock-conditions-waitfor": waitfor,
    "os-deadlock-conditions-cycle-vs-dl": cycle_vs_deadlock,
    "os-deadlock-conditions-minres": minres_core,
    "os-deadlock-conditions-starve": starve,
    "os-deadlock-conditions-pyq-1994": pyq_1994,
    "os-deadlock-conditions-pyq-2025": pyq_2025,
    "os-deadlock-conditions-pyq-2000": pyq_2000,
    "os-deadlock-conditions-pyq-2001": pyq_2001,
    "os-deadlock-conditions-pyq-2009": pyq_2009,
    "os-deadlock-conditions-pyq-2010": pyq_2010,
    "os-deadlock-conditions-pyq-2017": pyq_2017,
    "os-deadlock-conditions-pyq-2022": pyq_2022,
    "os-deadlock-conditions-pyq-2026b": pyq_2026b,
    "os-deadlock-conditions-pyq-2005": pyq_2005,
    "os-deadlock-conditions-pyq-2006": pyq_2006,
    "os-deadlock-conditions-pyq-1992": pyq_1992,
    "os-deadlock-conditions-pyq-1993": pyq_1993,
    "os-deadlock-conditions-pyq-1997": pyq_1997,
    "os-deadlock-conditions-pyq-1998": pyq_1998,
    "os-deadlock-conditions-pyq-2014": pyq_2014,
    "os-deadlock-conditions-pyq-2015": pyq_2015,
    "os-deadlock-conditions-pyq-2018": pyq_2018,
    "os-deadlock-conditions-pyq-2026a": pyq_2026a,
    "os-deadlock-conditions-pyq-2008it": pyq_2008it,
}

if __name__ == "__main__":
    for name, fn in SCENES.items():
        assert name.startswith("os-deadlock-conditions-") and len(name) <= 40, name
        print(save_viz(name, fn()))
