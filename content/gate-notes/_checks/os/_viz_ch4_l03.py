"""Scenes for OS Chapter 4, Lesson 3 (deadlock prevention and avoidance),
generated from oslib_c4_03.

    python3 content/gate-notes/_checks/os/_viz_ch4_l03.py --write   # regenerate
    python3 content/gate-notes/_checks/os/_viz_ch4_l03.py           # check they are current

Every scene name starts with "os-prevention-and-avoidance-" (parallel writers
use other prefixes) and is at most 40 chars. All scenes are built twice
(wide 640 / narrow 340) with _vizkit.responsive.
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from oslib_c4_03 import (ClaimRAG, all_or_nothing, deadlock_possible_2proc,  # noqa: E402
                        it2004_rule, lock_deadlock_free, ownresource_flags,
                        valid_prevention, wait_die, wound_wait)
from schedlib import save_viz  # noqa: E402
from _vizkit import responsive  # noqa: E402

PREFIX = "os-prevention-and-avoidance-"


# ── Small element builders (same shapes as the ch4_l01 helpers) ──────────────
def T(id, x, y, text, size=13, anchor="start", mono=False, weight="normal", tone=None, hidden=False):
    e = {"id": id, "type": "text", "x": x, "y": y, "text": text, "size": size,
         "anchor": anchor, "mono": mono, "weight": weight}
    if tone:
        e["tone"] = tone
    if hidden:
        e["hidden"] = True
    return e


def B(id, x, y, w, h, label, tone="ink", fill="none", mono=False, size=13):
    return {"id": id, "type": "box", "x": x, "y": y, "w": w, "h": h, "label": label,
            "tone": tone, "fill": fill, "mono": mono, "size": size}


def N(id, cx, cy, r, label, tone="ink", fill="none", size=13, mono=True):
    return {"id": id, "type": "node", "cx": cx, "cy": cy, "r": r, "label": label,
            "tone": tone, "fill": fill, "size": size, "mono": mono}


def AR(id, frm, to, label=None, tone="ink", dashed=False, curve=None, head="end", hidden=False):
    e = {"id": id, "type": "arrow", "from": frm, "to": to, "head": head}
    if label:
        e["label"] = label
    if tone:
        e["tone"] = tone
    if dashed:
        e["dashed"] = True
    if curve is not None:
        e["curve"] = curve
    if hidden:
        e["hidden"] = True
    return e


def TB(id, x, y, cellW, cellH, rows, header=True, mono=True, highlight=None):
    e = {"id": id, "type": "table", "x": x, "y": y, "cellW": cellW, "cellH": cellH,
         "rows": [list(r) for r in rows], "header": header, "mono": mono}
    if highlight:
        e["highlight"] = highlight
    return e


def cap(text):
    assert len(text) <= 400, f"caption too long ({len(text)}): {text[:80]}"
    return text


def st(caption, patches):
    return {"caption": cap(caption), "patches": patches}


def setp(id, **kw):
    return {"id": id, "set": kw}


def steps_ok(steps):
    assert 8 <= len(steps) <= 25, f"scene has {len(steps)} steps (need 8..25)"
    for s in steps:
        cap(s["caption"])
    return steps


def rag_row(rag_alloc, rag_claims, W, y_res=78, y_proc=236):
    """Resource boxes on top with free counts, process nodes below (RAG style)."""
    wide = W > 400
    pad = 20 if wide else 12
    res = sorted(rag_alloc)
    procs = sorted({p for p in rag_alloc.values() if p} | set(rag_claims))
    els = []
    nr, npr = len(res), len(procs)
    rw = min(100, (W - 2 * pad) / max(nr, 1) - 14) if wide else min(84, (W - 2 * pad) / max(nr, 1) - 10)
    for i, r in enumerate(res):
        x = pad + (W - 2 * pad) * (i + 0.5) / nr - rw / 2
        free = 1 if rag_alloc[r] is None else 0
        els.append(B(f"res_{r}", x, y_res, rw, 38, r, tone="subject", size=12 if wide else 11, mono=True))
        # The free count sits above its box: arrows leave from the bottom, so none cross it.
        els.append(T(f"free_{r}", x + rw / 2, y_res - 8, f"free {free}", size=11,
                     anchor="middle", mono=True, tone="info"))
    pr = 19 if wide else 16
    for i, p in enumerate(procs):
        cx = pad + (W - 2 * pad) * (i + 0.5) / npr
        els.append(N(f"prc_{p}", cx, y_proc, pr, p, size=12 if wide else 11))
    return els


# ── 1. The four strategies ────────────────────────────────────────────────────
def scene_four():
    def build(W):
        wide = W > 400
        els = [T("title", 20 if wide else 12, 26, "Four ways an OS can handle deadlock", size=15 if wide else 13, weight="bold")]
        names = [("Prevention", "break one Coffman condition by rule"),
                 ("Avoidance", "grant only requests that keep it safe"),
                 ("Detection", "let it happen; run a check; recover"),
                 ("Ostrich", "ignore it; restart if it ever happens")]
        boxes, subs = [], []
        if wide:
            xs, ys, bw, bh = [20 + i * 152 for i in range(4)], [64] * 4, 140, 96
        else:
            xs, ys, bw, bh = [12, 182, 12, 182], [56, 56, 168, 168], 152, 92
        for i, (nm, sub) in enumerate(names):
            boxes.append(B(f"bx{i}", xs[i], ys[i], bw, bh, "", tone="muted"))
            boxes.append(T(f"nm{i}", xs[i] + bw / 2, ys[i] - 8, nm, size=13 if wide else 12, anchor="middle", weight="bold"))
            words = sub.split(" ")
            lines, cur = [], ""
            for w in words:
                # 20 characters a line: each card's words fit its box on a phone too.
                if len(cur) + len(w) + 1 > 20:
                    lines.append(cur)
                    cur = w
                else:
                    cur = (cur + " " + w).strip()
            lines.append(cur)
            for j, ln in enumerate(lines[:4]):
                subs.append(T(f"sub{i}_{j}", xs[i] + 8, ys[i] + 22 + j * 15, ln, size=11, tone="muted"))
        els += boxes + subs
        sy = (ys[-1] + bh + 22) if not wide else 190
        els.append(T("status", 20 if wide else 12, sy, "", size=13 if wide else 12, weight="bold"))
        els.append(T("foot", 20 if wide else 12, sy + 24, "This lesson: the first two, in depth.", size=11, tone="muted"))
        caps = [
            "PREVENTION designs the resource rules so that one of the four Coffman conditions can never hold — deadlock becomes impossible by construction.",
            "Its cost: prevention is restrictive. Processes must follow the rules (all-or-nothing requests, fixed lock orders), so utilisation drops and starvation stays possible.",
            "AVOIDANCE keeps the conditions possible but checks every request: the OS needs each process's maximum claim in advance and grants only requests that keep the system in a safe state.",
            "Its cost: the a-priori maximum information is often unavailable, and refused requests mean waiting even when resources sit free.",
            "DETECTION does nothing in advance. Deadlock is allowed to happen; a periodic algorithm checks the resource-allocation graph and recovery (abort, rollback, preemption) breaks it.",
            "Its cost: every detection run costs CPU, and recovery wastes the work of the aborted processes.",
            "The OSTRICH algorithm ignores deadlock entirely — like sticking your head in the sand. Most systems (Unix, Windows) do this: deadlocks are rare, and a reboot is cheaper than constant checking.",
            "Its cost: if a deadlock ever does happen, the only recovery is a restart, losing the work in progress.",
            "Summary: prevention and avoidance never let the system enter a deadlock; detection lets it happen and then finds it; the ostrich pretends it cannot happen.",
            "GATE tests exactly this comparison — which scheme grants based on safety (avoidance, not prevention) and what each one needs (2008, later sections).",
        ]
        steps = []
        for i in range(4):
            steps.append(st(caps[2 * i], [setp(f"bx{i}", tone="accent", fill="accent"),
                                           setp("status", text=names[i][0])]))
            steps.append(st(caps[2 * i + 1], [setp(f"bx{i}", tone="accent"),
                                              setp("status", text=("cost: " + ["restrictive, starvation possible", "a-priori maxima needed", "check cost + wasted work", "restart on the rare event"][i]) )]))
        steps.append(st(caps[8], [setp("status", text="never enter / allow-and-find / pretend")]))
        steps.append(st(caps[9], [setp("status", text="GATE 2008 tests this", tone="info")]))
        return {"title": "Four strategies against deadlock", "height": (sy + 60) if not wide else (sy + 40),
                "intro": "Four boxes: prevention, avoidance, detection and the ostrich algorithm. Each step lights one up and says what it costs.",
                "elements": els, "steps": steps_ok(steps)}
    return responsive(build)


# ── 2. Hold-and-wait prevention: all-or-nothing ──────────────────────────────
def scene_nohw():
    def build(W):
        wide = W > 400
        els = [T("title", 20 if wide else 12, 26, "Breaking hold-and-wait: request everything at once", size=15 if wide else 13, weight="bold")]
        alloc0 = {"R1": None, "R2": None, "R3": "P2"}
        els += rag_row(alloc0, {"P1": set(), "P2": set()}, W)
        els.append(AR("asg3", "res_R3", "prc_P2", tone="ink"))
        for i, r in enumerate(["R1", "R2", "R3"]):
            els.append(AR(f"rq{i}", "prc_P1", f"res_{r}", tone="warning", dashed=True, hidden=True))
        for r in ["R1", "R2", "R3"]:
            els.append(AR(f"ga_{r}", f"res_{r}", "prc_P1", tone="success", hidden=True))
        els.append(T("verdict", 20 if wide else 12, 300 if wide else 316, "", size=13 if wide else 12, weight="bold"))
        els.append(T("note", 20 if wide else 12, 322 if wide else 340, "", size=11, tone="muted"))
        els.append({"id": "chart", "type": "chart", "x": 20 if wide else 12, "y": 344 if wide else 364,
                    "w": 300 if wide else 200, "h": 110, "max": 10, "unit": " units",
                    "label": "units held while P1 waits",
                    "bars": [{"label": "incremental", "value": 10, "tone": "warning"},
                             {"label": "all-or-nothing", "value": 3, "tone": "success"}]})
        if wide:
            # Two lines beside the chart, so it fits the width.
            els.append(T("chlab", 20 + 300 + 14, 392, "only complete grants hold resources:", size=11, tone="muted"))
            els.append(T("chlab2", 20 + 300 + 14, 408, "3 of 10 units (30%)", size=11, tone="muted"))
        else:
            els.append(T("chlab", 12, 364 + 110 + 18, "only complete grants hold resources:", size=11, tone="muted"))
            els.append(T("chlab2", 12, 364 + 110 + 34, "3 of 10 units (30%)", size=11, tone="muted"))
        caps = [
            "P2 already holds R3 (solid arrow R3 to P2). R1 and R2 are free.",
            "Under the all-or-nothing rule, P1 must ask for ALL its resources at the start: dashed request arrows P1 to R1, R2, R3 appear.",
            "The rule grants a multi-resource request only if every part fits RIGHT NOW. R3 is held by P2, so the whole request fails.",
            "Crucially P1 is granted NOTHING — not even the free R1, R2. Holding nothing, it cannot be hold-and-waiting: the condition is broken by construction.",
            "P1 waits holding zero resources. Compare with plain hold-and-wait, where P1 would grab R1, R2 and then block on R3 while holding them.",
            "P2 finishes and releases R3: the assignment arrow disappears, free R3 becomes 1.",
            "Now P1's all-or-nothing request fits: all three resources are granted at once (three assignment arrows).",
            "P1 runs to completion holding everything it needs, then releases all three — no waiting while holding ever occurred.",
            "The cost is visible in the chart: with all-or-nothing, only complete grants hold resources. Here just 3 of 10 units are held while P1 waits (30%), against 10 of 10 under incremental acquisition.",
            "That utilisation drop — and the possible starvation of a process whose full set is rarely free — is the price of breaking hold-and-wait. GATE 2000 Q23 and IT-2008 test exactly this trade-off.",
        ]
        steps = [
            st(caps[0], []),
            st(caps[1], [setp("rq0", hidden=False), setp("rq1", hidden=False), setp("rq2", hidden=False),
                         setp("verdict", text="P1 requests R1+R2+R3 at once")]),
            st(caps[2], [setp("rq2", tone="danger"), setp("verdict", text="R3 not free -> whole request fails", tone="danger")]),
            st(caps[3], [setp("rq0", hidden=True), setp("rq1", hidden=True), setp("rq2", hidden=True),
                         setp("verdict", text="P1 granted NOTHING: no hold-and-wait", tone="success")]),
            st(caps[4], [setp("note", text="P1 waits holding 0 resources; the condition cannot arise")]),
            st(caps[5], [setp("asg3", hidden=True), setp("free_R3", text="free 1"),
                         setp("verdict", text="P2 finished, released R3")]),
            st(caps[6], [setp(f"ga_{r}", hidden=False) for r in ["R1", "R2", "R3"]] +
                      [setp("free_R1", text="free 0"), setp("free_R2", text="free 0"), setp("free_R3", text="free 0"),
                       setp("verdict", text="all three granted at once", tone="success")]),
            st(caps[7], [setp("note", text="P1 finishes and releases R1, R2, R3")]),
            st(caps[8], []),
            st(caps[9], [setp("verdict", text="cost: low utilisation + possible starvation", tone="warning")]),
        ]
        return {"title": "All-or-nothing acquisition breaks hold-and-wait", "height": 500 if wide else 510,
                "intro": "P2 holds R3. P1 asks for R1+R2+R3 at once; the request fails as a whole because R3 is taken, so P1 holds nothing while waiting.",
                "elements": els, "steps": steps_ok(steps)}
    return responsive(build)


# ── 3. Resource ordering: the number line ─────────────────────────────────────
def scene_order():
    def build(W):
        wide = W > 400
        els = [T("title", 20 if wide else 12, 26, "Breaking circular wait: number the resources", size=15 if wide else 13, weight="bold")]
        n = 4
        pad = 30 if wide else 16
        bw = (W - 2 * pad - (n - 1) * 26) / n
        for i in range(n):
            x = pad + i * (bw + 26)
            els.append(B(f"r{i}", x, 88, bw, 44, f"R{i+1} #{i+1}", tone="subject", size=13 if wide else 11, mono=True))
            if i:
                els.append(AR(f"ord{i}", f"r{i-1}", f"r{i}", tone="info", head="end"))
        els.append(T("rule1", 20 if wide else 12, 48, "rule: request only resources numbered HIGHER", size=12 if wide else 11, tone="accent", weight="bold"))
        els.append(T("rule2", 20 if wide else 12, 64, "than every resource you currently hold", size=12 if wide else 11, tone="accent", weight="bold"))
        els.append(N("p", pad + (W - 2 * pad) * 0.3, 250, 19 if wide else 16, "P1"))
        els.append(N("q", pad + (W - 2 * pad) * 0.7, 250, 19 if wide else 16, "P2"))
        els.append(AR("hold", "r1", "p", tone="ink"))
        # Under P1: its request arrows leave upward to both sides.
        els.append(T("holdlab", pad + (W - 2 * pad) * 0.3, 250 + (19 if wide else 16) + 16, "holds R2 (#2)", size=11, tone="muted", anchor="middle"))
        for i, r in enumerate(["r2", "r3"]):
            els.append(AR(f"ok{i}", "p", r, tone="success", hidden=True))
        els.append(AR("bad0", "p", "r0", tone="danger", hidden=True))
        els.append(AR("bad1", "p", "r1", tone="danger", hidden=True))
        els.append(T("verdict", 20 if wide else 12, 310, "", size=13 if wide else 12, weight="bold"))
        els.append(T("note", 20 if wide else 12, 332, "", size=11, tone="muted"))
        caps = [
            "Give every resource type a unique number: R1#1, R2#2, R3#3, R4#4. The numbers define one total order 1 < 2 < 3 < 4 (info arrows).",
            "The prevention rule: a process may request only resources with a number strictly higher than every resource it currently holds.",
            "P1 holds R2 (#2). Its allowed next requests are R3 and R4 — the success arrows appear.",
            "Requesting R1 (#1) or R2 (#2) while holding R2 is forbidden — the danger arrows are crossed out.",
            "Why this kills circular wait: walk any request edge and the resource number strictly increases.",
            "A cycle would need, at some point, a request for a LOWER-numbered resource to close the loop — which the rule forbids. So no circular wait can ever form.",
            "P2 plays by the same rule, so whatever the interleaving, every request edge points up the number line and the wait-for graph stays acyclic.",
            "The cost: processes must ask in the global order even when they naturally need the opposite one, and utilisation can drop (a process holding #4 cannot touch #1-#3).",
            "GATE 2015 Set-3 Q52 tests the rule and its variants: increasing numbers, decreasing numbers, or 'higher than everything held' all enforce a total order and prevent deadlock.",
            "In code it is the lock-ordering rule: with semaphores Sx, Sy, every process must P(Sx) before P(Sy) (GATE 2004 Q48) — the walkthrough scenes show both.",
        ]
        steps = [
            st(caps[0], []),
            st(caps[1], [setp("rule1", tone="accent"), setp("rule2", tone="accent")]),
            st(caps[2], [setp("ok0", hidden=False), setp("ok1", hidden=False), setp("verdict", text="allowed: R3, R4 only", tone="success")]),
            st(caps[3], [setp("bad0", hidden=False), setp("bad1", hidden=False), setp("verdict", text="R1, R2 forbidden", tone="danger")]),
            st(caps[4], [setp("note", text="request edges go UP the numbers...")]),
            st(caps[5], [setp("note", text="a cycle would need a request DOWN — forbidden: no circular wait", tone="success")]),
            st(caps[6], [setp("verdict", text="all processes follow the order -> acyclic", tone="success")]),
            st(caps[7], [setp("verdict", text="cost: rigid order, lower utilisation", tone="warning")]),
            st(caps[8], [setp("note", text="2015-3-52: increasing / decreasing / larger-than-held all work")]),
            st(caps[9], [setp("note", text="2004-48: P(Sx) before P(Sy) in every process", tone="info")]),
        ]
        return {"title": "Resource ordering prevents circular wait", "height": 370 if wide else 390,
                "intro": "Resources R1..R4 numbered 1..4. P1 holds R2: it may only request higher-numbered resources, so no request cycle can close.",
                "elements": els, "steps": steps_ok(steps)}
    return responsive(build)


# ── 4. Ordering demo: opposite orders vs one order (RAG) ─────────────────────
def scene_orderdemo():
    def build(W):
        wide = W > 400
        els = [T("title", 20 if wide else 12, 26, "Two processes, two resources: order decides", size=15 if wide else 13, weight="bold")]
        alloc = {"Ra": None, "Rb": None}
        els += rag_row(alloc, {"P1": set(), "P2": set()}, W, y_res=70, y_proc=210)
        els.append(AR("a1", "res_Ra", "prc_P1", hidden=True))
        els.append(AR("a2", "res_Rb", "prc_P2", hidden=True))
        els.append(AR("a3", "prc_P1", "res_Rb", tone="warning", dashed=True, hidden=True))
        els.append(AR("a4", "prc_P2", "res_Ra", tone="warning", dashed=True, hidden=True))
        els.append(AR("b1", "res_Ra", "prc_P1", tone="success", hidden=True))
        els.append(AR("b2", "res_Rb", "prc_P1", tone="success", hidden=True))
        els.append(AR("b3", "res_Ra", "prc_P2", tone="success", hidden=True))
        els.append(AR("b4", "res_Rb", "prc_P2", tone="success", hidden=True))
        els.append(T("verdict", 20 if wide else 12, 268, "", size=13 if wide else 12, weight="bold"))
        els.append(T("note", 20 if wide else 12, 290, "", size=11, tone="muted"))
        caps = [
            "Phase 1 — no ordering rule. Ra is #1, Rb is #2, but nobody is forced to follow it.",
            "P1 grabs Ra (assignment Ra to P1). P2 grabs Rb (assignment Rb to P2).",
            "P1 now wants Rb (dashed P1 to Rb) and P2 wants Ra (dashed P2 to Ra). Both hold one and wait for the other.",
            "The wait-for cycle P1 to P2 to P1 is closed and both resources are single-instance: DEADLOCK. The four edges form the cycle, shown in danger.",
            "Phase 2 — the ordering rule: everybody requests #1 before #2. Reset: the phase-1 arrows fade.",
            "P1 takes Ra first (success arrow). P2 tries Ra, finds it held, waits — without holding anything yet.",
            "P1 then takes Rb (Ra and Rb both assigned to P1) and finishes, releasing both.",
            "Only now P2 gets Ra, then Rb, and finishes. No process ever held a resource while waiting for another: circular wait was impossible.",
            "The same code with the lock order swapped in one process is the classic deadlock; with a consistent order it cannot happen (GATE 2004 Q48 option D, 2013 Q16 option B).",
            "Real kernels use lock order classes for exactly this reason: acquire locks in a global order, always.",
        ]
        steps = [
            st(caps[0], []),
            st(caps[1], [setp("a1", hidden=False), setp("a2", hidden=False),
                         setp("free_Ra", text="free 0"), setp("free_Rb", text="free 0")]),
            st(caps[2], [setp("a3", hidden=False), setp("a4", hidden=False),
                         setp("verdict", text="both hold one, want the other")]),
            st(caps[3], [setp("a1", tone="danger"), setp("a2", tone="danger"), setp("a3", tone="danger"), setp("a4", tone="danger"),
                         setp("verdict", text="cycle closed: DEADLOCK", tone="danger")]),
            st(caps[4], [setp(f"a{i}", hidden=True) for i in range(1, 5)] + [setp("verdict", text="reset: rule = request #1 before #2")]),
            st(caps[5], [setp("b1", hidden=False), setp("note", text="P2 waits for Ra holding nothing")]),
            st(caps[6], [setp("b2", hidden=False), setp("verdict", text="P1 holds Ra+Rb, finishes, releases", tone="success")]),
            st(caps[7], [setp("b1", hidden=True), setp("b2", hidden=True), setp("b3", hidden=False), setp("b4", hidden=False),
                         setp("free_Ra", text="free 0"), setp("free_Rb", text="free 0"),
                         setp("verdict", text="P2 then takes Ra, Rb and finishes", tone="success")]),
            st(caps[8], [setp("note", text="consistent order => no hold-and-wait cycle possible")]),
            st(caps[9], [setp("note", text="real kernels: lock order classes", tone="info")]),
        ]
        return {"title": "Opposite lock orders deadlock; one order cannot", "height": 330 if wide else 350,
                "intro": "P1 and P2 each grab one of two single-instance resources and ask for the other: a deadlock cycle. With a fixed request order the same code is safe.",
                "elements": els, "steps": steps_ok(steps)}
    return responsive(build)


# ── 5. Claim edges (single instance) ─────────────────────────────────────────
def scene_claim():
    def build(W):
        wide = W > 400
        els = [T("title", 20 if wide else 12, 26, "Avoidance with claim edges (single instance)", size=15 if wide else 13, weight="bold")]
        alloc = {"R1": "P1", "R2": "P2", "R3": None}
        els += rag_row(alloc, {"P1": {"R1", "R2"}, "P2": {"R2", "R1"}}, W, y_res=70, y_proc=214)
        els.append(AR("asg1", "res_R1", "prc_P1"))
        els.append(AR("asg2", "res_R2", "prc_P2"))
        els.append(AR("cl1", "prc_P1", "res_R2", tone="info", dashed=True))
        els.append(AR("cl2", "prc_P2", "res_R1", tone="info", dashed=True))
        els.append(AR("rq", "prc_P1", "res_R2", tone="warning", dashed=True, hidden=True))
        els.append(AR("gr", "res_R3", "prc_P2", tone="success", hidden=True))
        els.append(T("verdict", 20 if wide else 12, 272, "", size=13 if wide else 12, weight="bold"))
        els.append(T("note", 20 if wide else 12, 294, "", size=11, tone="muted"))
        caps = [
            "Each process DECLARES its maximum claim up front: P1 may ever need R1,R2; P2 may ever need R2,R1. Today P1 holds R1, P2 holds R2, R3 is free.",
            "Claim edges (dashed, info) are drawn for claimed resources not yet held or requested: P1 to R2 and P2 to R1.",
            "Follow the edges: P1 to R2 to P2 to R1 to P1 — a cycle. With single-instance resources a cycle in the claim graph means the state is UNSAFE.",
            "Why: if both processes request their remaining claim, each waits for the resource the other holds — a deadlock is reachable, so no safe sequence exists.",
            "Make it safe: P2 claims only R2 (its claim edge to R1 disappears). No cycle remains: the state is SAFE.",
            "Grant test: P1 requests R2 now. The request edge would still leave the cycle, so the request is DENIED (danger).",
            "Instead P2 requests R3, which is free: granting creates no cycle, so the request is GRANTED (success arrow R3 to P2).",
            "The rule (single instance): grant a request iff turning its request edge into an assignment edge creates no cycle. Claim edges are how the OS looks one step ahead.",
            "For multiple instances per type the cycle test is not enough — that is the Banker's algorithm of the previous lesson.",
            "Cost of avoidance: every process must declare its maximum claim before running, and requests that would create a cycle wait even if the resource is free.",
        ]
        steps = [
            st(caps[0], []),
            st(caps[1], []),
            st(caps[2], [setp("cl1", tone="danger"), setp("cl2", tone="danger"), setp("asg1", tone="danger"), setp("asg2", tone="danger"),
                         setp("verdict", text="cycle P1-R2-P2-R1-P1: UNSAFE", tone="danger")]),
            st(caps[3], [setp("note", text="both may request their claim -> reachable deadlock")]),
            st(caps[4], [setp("cl2", hidden=True), setp("cl1", tone="success"), setp("asg1", tone="ink"), setp("asg2", tone="ink"),
                         setp("verdict", text="no cycle: SAFE", tone="success")]),
            st(caps[5], [setp("rq", hidden=False, tone="danger"),
                         setp("verdict", text="P1 wants R2: cycle would remain -> DENIED", tone="danger")]),
            st(caps[6], [setp("rq", hidden=True), setp("gr", hidden=False),
                         setp("free_R3", text="free 0"), setp("verdict", text="P2 gets R3: no cycle -> GRANTED", tone="success")]),
            st(caps[7], [setp("note", text="grant iff request->assignment creates no cycle")]),
            st(caps[8], [setp("note", text="multi-instance: Banker's algorithm (previous lesson)", tone="info")]),
            st(caps[9], [setp("verdict", text="cost: a-priori max claims; some free resources stay idle", tone="warning")]),
        ]
        return {"title": "Claim edges make unsafe states visible", "height": 330 if wide else 350,
                "intro": "P1 holds R1 and claims R2; P2 holds R2 and claims R1: the dashed claim edges close a cycle, so the state is unsafe for single-instance resources.",
                "elements": els, "steps": steps_ok(steps)}
    return responsive(build)


# ── 6. Wait-die (timestamps) ─────────────────────────────────────────────────
def scene_waitdie():
    def build(W):
        wide = W > 400
        els = [T("title", 20 if wide else 12, 26, "Wait-die: timestamps make the wait-for graph acyclic", size=15 if wide else 12, weight="bold")]
        pad = 40 if wide else 20
        procs = [("P2", 2, 0.12), ("P5", 5, 0.5), ("P9", 9, 0.88)]
        for nm, ts, f in procs:
            cx = pad + (W - 2 * pad) * f
            els.append(N(f"n{nm}", cx, 120, 20 if wide else 16, nm, size=12 if wide else 11))
            els.append(T(f"ts{nm}", cx, 92, f"TS={ts}", size=11, anchor="middle", mono=True, tone="info"))
        # The age axis runs above the timestamps, clear of the arrows below the nodes.
        els.append(T("axis", pad - 16 if wide else pad - 8, 66, "older (smaller TS)", size=11, tone="muted"))
        els.append(T("axis2", W - pad + 10, 66, "younger", size=11, tone="muted", anchor="end"))
        els.append(B("R1", pad + (W - 2 * pad) * 0.12 - 30, 200, 60, 34, "R1", tone="subject", size=12, mono=True))
        els.append(B("R2", pad + (W - 2 * pad) * 0.5 - 30, 200, 60, 34, "R2", tone="subject", size=12, mono=True))
        els.append(AR("h1", "R1", "nP2"))
        els.append(AR("h2", "R2", "nP5"))
        els.append(AR("e1", "nP9", "nP2", tone="danger", hidden=True, curve=-0.22))
        els.append(AR("e2", "nP5", "nP2", tone="danger", hidden=True, curve=0.2))
        els.append(AR("e3", "nP2", "nP5", tone="warning", hidden=True, curve=-0.2))
        els.append(T("verdict", 20 if wide else 12, 268, "", size=13 if wide else 12, weight="bold"))
        els.append(T("note", 20 if wide else 12, 290, "", size=11, tone="muted"))
        caps = [
            "Each process gets a unique, increasing timestamp at creation: P2 has TS=2, P5 TS=5, P9 TS=9. R1 is held by P2, R2 by P5.",
            "WAIT-DIE rule: an OLDER requester (smaller TS) WAITS; a YOUNGER requester DIES (is restarted with the same TS).",
            "P9 (TS=9) requests R1 held by P2 (TS=2): P9 is younger, so P9 DIES and restarts — no waiting edge is created (danger mark).",
            "P5 (TS=5) requests R1 held by P2 (TS=2): P5 is younger, so P5 dies too. Young processes never wait for old holders.",
            "P2 (TS=2) requests R2 held by P5 (TS=5): P2 is OLDER, so P2 waits — the only wait edge, P2 to P5, points from smaller to larger TS.",
            "Every wait-for edge under wait-die goes from an older to a younger process. Timestamps are totally ordered, so following edges always moves to a larger TS: the graph is ACYCLIC, so no circular wait, so NO DEADLOCK.",
            "The price: young processes can be killed again and again whenever they ask for something an older process holds — STARVATION is possible.",
            "GATE IT-2004 Q63 uses the mirror rule (kill the OLDER requester instead): then wait edges point from younger to older — still acyclic, still deadlock-free, but the same older requester can be killed forever: deadlock-free, NOT starvation-free (option A).",
            "Wound-wait (next scene) is the other timestamp scheme: the older requester wounds the younger holder instead.",
            "Both schemes break the no-preemption condition by allowing preemption — they only work for resources whose state can be saved and restored.",
        ]
        steps = [
            st(caps[0], []),
            st(caps[1], [setp("verdict", text="older waits, younger dies")]),
            st(caps[2], [setp("e1", hidden=False), setp("verdict", text="P9 dies (younger)", tone="danger")]),
            st(caps[3], [setp("e2", hidden=False), setp("verdict", text="P5 dies too (younger)", tone="danger")]),
            st(caps[4], [setp("e3", hidden=False), setp("verdict", text="only edge: P2 to P5 (older waits)", tone="warning")]),
            st(caps[5], [setp("e3", tone="success"), setp("verdict", text="edges climb TS: acyclic => NO DEADLOCK", tone="success")]),
            st(caps[6], [setp("note", text="young processes can die repeatedly: starvation possible", tone="warning")]),
            st(caps[7], [setp("note", text="IT-2004 kill-older variant also acyclic, but older can starve => option A", tone="info")]),
            st(caps[8], [setp("note", text="wound-wait: older wounds younger holder (next scene)")]),
            st(caps[9], [setp("verdict", text="preemption-based: state must be restorable", tone="info")]),
        ]
        return {"title": "Wait-die: acyclic wait-for graph", "height": 330 if wide else 350,
                "intro": "Processes P2, P5, P9 on a timestamp axis with R1 held by P2 and R2 by P5. Wait-die lets only older requesters wait, so wait edges always climb the axis.",
                "elements": els, "steps": steps_ok(steps)}
    return responsive(build)


# ── 7. Wound-wait (GATE 1997 Q75) ─────────────────────────────────────────────
def scene_woundwait():
    def build(W):
        wide = W > 400
        els = [T("title", 20 if wide else 12, 26, "Wound-wait: the older process wounds the younger holder", size=15 if wide else 12, weight="bold")]
        pad = 40 if wide else 20
        procs = [("P2", 2, 0.12), ("P5", 5, 0.5), ("P9", 9, 0.88)]
        for nm, ts, f in procs:
            cx = pad + (W - 2 * pad) * f
            els.append(N(f"n{nm}", cx, 120, 20 if wide else 16, nm, size=12 if wide else 11))
            els.append(T(f"ts{nm}", cx, 92, f"TS={ts}", size=11, anchor="middle", mono=True, tone="info"))
        els.append(B("R1", pad + (W - 2 * pad) * 0.88 - 30, 200, 60, 34, "R1", tone="subject", size=12, mono=True))
        els.append(AR("h1", "R1", "nP9"))
        els.append(AR("kill", "nP5", "nP9", tone="danger", hidden=True, label="wound", curve=0.25))
        els.append(AR("kill2", "nP2", "nP9", tone="danger", hidden=True, curve=-0.4))
        els.append(AR("take", "R1", "nP2", tone="success", hidden=True, curve=-0.15))
        els.append(AR("e1", "nP9", "nP2", tone="warning", hidden=True, curve=-0.75))
        els.append(T("verdict", 20 if wide else 12, 268, "", size=13 if wide else 12, weight="bold"))
        els.append(T("note", 20 if wide else 12, 290, "", size=11, tone="muted"))
        caps = [
            "WOUND-WAIT rule: an OLDER requester (smaller TS) WOUNDS the younger holder — the holder is killed, restarted with the same TS, and the requester gets the resource. A younger requester simply waits.",
            "R1 is held by the youngest process P9 (TS=9). P5 (TS=5) requests R1: P5 is older, so P9 is wounded (killed and restarted) — danger arrow P5 to P9.",
            "P2 (TS=2) also requests R1: again P9 is wounded; P2, the oldest, finally gets R1 (success arrow R1 to P2).",
            "When the younger P9 requests something held by the older P2, P9 just WAITS: the wait edge P9 to P2 points from younger to older (larger to smaller TS).",
            "All wait edges point towards smaller TS — strictly decreasing — so the wait-for graph is acyclic: NO DEADLOCK, ever.",
            "Starvation? GATE 1997 Q75 adds the release rule: when a resource is freed, the SMALLEST-timestamp waiter gets it. Only finitely many processes are older than P, each needing finitely much, so the number of wounds is finite: P cannot starve. Answers to 1997 Q75(a) and (b): No and No.",
            "Without that release rule a young holder can in principle be wounded repeatedly — wound-wait is deadlock-free but not automatically starvation-free.",
            "Both timestamp schemes are preemption-based: they break the no-preemption condition, so they apply only to resources whose state can be saved and restored — never to locks or printers.",
            "Summary: wait-die and wound-wait both guarantee deadlock-freedom by making the wait-for relation follow the total timestamp order.",
            "GATE IT-2004 Q63 (kill the older requester) is the wait-die mirror: deadlock-free but starvation-prone — option A.",
        ]
        steps = [
            st(caps[0], [setp("verdict", text="older wounds younger holder; younger waits")]),
            st(caps[1], [setp("kill", hidden=False), setp("verdict", text="P9 wounded by P5", tone="danger")]),
            st(caps[2], [setp("kill2", hidden=False), setp("take", hidden=False),
                         setp("verdict", text="oldest P2 gets R1", tone="success")]),
            st(caps[3], [setp("e1", hidden=False), setp("verdict", text="younger P9 waits for older P2", tone="warning")]),
            st(caps[4], [setp("e1", tone="success"), setp("verdict", text="wait edges decrease TS: acyclic => NO DEADLOCK", tone="success")]),
            st(caps[5], [setp("note", text="1997 Q75 release rule (smallest TS first) => no starvation either: No, No", tone="info")]),
            st(caps[6], [setp("note", text="without it, a young holder can be wounded repeatedly")]),
            st(caps[7], [setp("verdict", text="preemption-based: only for restorable state", tone="info")]),
            st(caps[8], [setp("verdict", text="wait-for follows the timestamp order => deadlock-free", tone="success")]),
            st(caps[9], [setp("note", text="IT-2004: mirror rule, deadlock-free but starvation-prone (A)", tone="info")]),
        ]
        return {"title": "Wound-wait walkthrough (GATE 1997 Q75)", "height": 330 if wide else 350,
                "intro": "R1 is held by the youngest process P9. Older requesters wound (kill and restart) P9 and take R1; younger requesters wait, so wait edges only point to smaller timestamps.",
                "elements": els, "steps": steps_ok(steps)}
    return responsive(build)


# ── 8. Priority snatching (IT-2005 Q62) ──────────────────────────────────────
def scene_preempt():
    def build(W):
        wide = W > 400
        els = [T("title", 20 if wide else 12, 26, "Preemption by priority (GATE IT-2005 Q62)", size=15 if wide else 13, weight="bold")]
        rows = [["", "R1", "R2"], ["P1", "5", "4"], ["P2", "3", "2"]]
        els.append(T("ttlab", 20 if wide else 12, 50, "priorities T_ij (P_i for R_j); snatch if T_ik > T_jk", size=11, tone="muted"))
        els.append(TB("tt", 20 if wide else 12, 56, 64, 30, rows, highlight=[[1, 1], [1, 2], [2, 1], [2, 2]]))
        rows2 = [["option", "conds", "ok?"],
                 ["A", "(I)+(IV)", "NO"],
                 ["B", "(II)+(III)", "NO"],
                 ["C", "(I)+(II)", "YES"],
                 ["D", "none", "-"]]
        els.append(TB("ver", 20 if wide else 12, 180, 200 if wide else 100, 28, rows2))
        els.append(T("verdict", 20 if wide else 12, 345, "", size=13 if wide else 12, weight="bold"))
        els.append(T("note", 20 if wide else 12, 367, "", size=11, tone="muted"))
        caps = [
            "Each process has a priority for each resource: T11=5, T12=4 for P1; T21=3, T22=2 for P2. A process may SNATCH a resource from another if its own priority for it is strictly greater.",
            "Condition (I): T11 > T21 — P1 outranks P2 on R1, so P1 can always snatch R1 from P2.",
            "Condition (II): T12 > T22 — P1 outranks P2 on R2 as well.",
            "With (I) and (II), P1 can snatch BOTH resources from P2. In any state where each holds one and wants the other, P1 takes what it wants, finishes, and releases: no deadlock is possible. Option C.",
            "Check the others on the same state: (I)&(IV) fails because P1 cannot snatch R2 (T12 < T22) and P2 cannot snatch R1 (T11 > T21) — both wait: deadlock. Option A wrong.",
            "(II)&(III) fails on the mirrored state (P2 holds R1, P1 holds R2): P2 cannot snatch R2 (T22 < T12) and P1 cannot snatch R1 (T11 < T21) — both wait. Option B wrong.",
            "Deadlock is impossible exactly when ONE process outranks the other on EVERY resource (here (I)&(II); symmetrically (III)&(IV) would also work but is not an option).",
            "This is preemption-based prevention: it breaks the no-preemption condition by letting the higher-priority process take the resource.",
            "It needs fixed priorities and a resource whose state is restorable; for locks it would mean forcibly unlocking another process — usually not allowed.",
            "Answer: option C, (I) and (II).",
        ]
        steps = [
            st(caps[0], []),
            st(caps[1], [setp("tt", highlight=[[1, 1], [2, 1]]), setp("verdict", text="(I) T11>T21: P1 can snatch R1")]),
            st(caps[2], [setp("tt", highlight=[[1, 2], [2, 2]]), setp("verdict", text="(II) T12>T22: P1 can snatch R2 too")]),
            st(caps[3], [setp("ver", highlight=[[3, 0], [3, 1], [3, 2]]), setp("verdict", text="(I)&(II): P1 snatches all -> no deadlock", tone="success")]),
            st(caps[4], [setp("ver", highlight=[[1, 2]]), setp("verdict", text="(I)&(IV): both can be stuck -> deadlock possible", tone="danger")]),
            st(caps[5], [setp("ver", highlight=[[2, 2]]), setp("verdict", text="(II)&(III): mirrored state deadlocks", tone="danger")]),
            st(caps[6], [setp("ver", highlight=[[3, 2]]), setp("verdict", text="one process must outrank on ALL resources", tone="success")]),
            st(caps[7], [setp("note", text="preemption-based: breaks no-preemption")]),
            st(caps[8], [setp("note", text="needs fixed priorities + restorable state; not for locks")]),
            st(caps[9], [setp("verdict", text="answer: C = (I) and (II)", tone="success")]),
        ]
        return {"title": "Priority-based preemption walkthrough", "height": 410 if wide else 430,
                "intro": "Priority table with T=[[5,4],[3,2]]. Snatching lets the higher-priority process take a resource; only when one process outranks the other on every resource is deadlock impossible.",
                "elements": els, "steps": steps_ok(steps)}
    return responsive(build)


# ── 9. Comparison of the four strategies ─────────────────────────────────────
def scene_compare():
    def build(W):
        wide = W > 400
        els = [T("title", 20 if wide else 12, 26, "Prevention vs avoidance vs detection vs ostrich", size=15 if wide else 13, weight="bold")]
        rows = [["strategy", "needs", "guarantee", "cost"],
                ["prevent", "nothing", "impossible", "rigid rules"],
                ["avoid", "max claims", "never unsafe", "may wait"],
                ["detect", "periodic", "found+fixed", "CPU+lost"],
                ["ostrich", "nothing", "none", "restart"]]
        cw = (W - 2 * (20 if wide else 12)) / 4
        els.append(TB("tab", 20 if wide else 12, 56, cw, 34 if wide else 30, rows, mono=False))
        els.append(T("verdict", 20 if wide else 12, 270 if wide else 320, "", size=13 if wide else 12, weight="bold"))
        els.append(T("note", 20 if wide else 12, 292 if wide else 342, "", size=11, tone="muted"))
        caps = [
            "PREVENTION: the OS enforces rules (all-or-nothing, lock ordering, timestamps) so one Coffman condition never holds. No advance knowledge needed; deadlock is impossible by construction.",
            "Its cost: rigidity. Utilisation drops (all-or-nothing), orders are forced (ordering), and starvation is NOT prevented (IT-2008).",
            "AVOIDANCE: every request is checked against the declared maximum claims; a request is granted only if the resulting state is still safe (no reachable deadlock).",
            "Its cost: the a-priori maxima must be known, and a request can be refused even when the resource is physically free (2008 option A is false for prevention for exactly this reason).",
            "DETECTION: nothing is prevented; a periodic algorithm runs the wait-for reduction and, if stuck, recovery aborts, rolls back or preempts victims.",
            "Its cost: the check itself costs CPU time, and recovery destroys the victims' work. Used when deadlocks are rare but cheap to detect.",
            "OSTRICH: ignore the problem. Most real systems do this because deadlocks are rare and a restart is cheap compared with constant checking.",
            "Its cost: when a deadlock does occur there is no recovery except a restart. GATE 2008 Q65 key: avoidance (not prevention) is the scheme that grants iff the resulting state is safe.",
            "Prevention is MORE restrictive than avoidance (2008 option C, true): prevention forbids whole classes of requests; avoidance only refuses the unsafe ones.",
            "Summary: prevention = rules, avoidance = checks, detection = find-and-fix, ostrich = pretend.",
        ]
        steps = [
            st(caps[0], [setp("tab", highlight=[[1, 0], [1, 1], [1, 2], [1, 3]])]),
            st(caps[1], [setp("verdict", text="prevention cost: rigid + starvation possible", tone="warning")]),
            st(caps[2], [setp("tab", highlight=[[2, 0], [2, 1], [2, 2], [2, 3]])]),
            st(caps[3], [setp("verdict", text="avoidance cost: a-priori maxima; free resources may stay idle")]),
            st(caps[4], [setp("tab", highlight=[[3, 0], [3, 1], [3, 2], [3, 3]])]),
            st(caps[5], [setp("verdict", text="detection cost: check CPU + lost work on recovery", tone="warning")]),
            st(caps[6], [setp("tab", highlight=[[4, 0], [4, 1], [4, 2], [4, 3]])]),
            st(caps[7], [setp("note", text="2008 key A: 'prevention grants iff safe' is FALSE")]),
            st(caps[8], [setp("verdict", text="prevention is more restrictive than avoidance (true)", tone="info")]),
            st(caps[9], [setp("verdict", text="rules / checks / find-and-fix / pretend", tone="success")]),
        ]
        return {"title": "Comparing the four strategies", "height": 330 if wide else 420,
                "intro": "A table of the four strategies: what each needs in advance, what it guarantees, and what it costs.",
                "elements": els, "steps": steps_ok(steps)}
    return responsive(build)


# ── 10. PYQ 2000 Q23 ─────────────────────────────────────────────────────────
def scene_pyq2000():
    def build(W):
        wide = W > 400
        els = [T("title", 20 if wide else 12, 26, "GATE 2000 Q23: which is NOT a prevention scheme?", size=15 if wide else 12, weight="bold")]
        rows = [["opt", "scheme", "breaks", "valid?"],
                ["A", "release-all", "hold-wait", "YES"],
                ["B", "numbered", "circ-wait", "YES"],
                ["C", "never after rel", "none", "NO"],
                ["D", "all at start", "hold-wait", "YES"]]
        els.append(TB("tab", 20 if wide else 12, 56, (W - 2 * (20 if wide else 12)) / 4, 40 if wide else 46, rows, mono=False))
        els.append(T("verdict", 20 if wide else 12, 290 if wide else 340, "", size=13 if wide else 12, weight="bold"))
        caps = [
            "Option A: a process releases everything before asking for a new resource — it never holds while waiting, so hold-and-wait is broken. Valid prevention.",
            "Option B: resources are numbered and a process never requests a lower number than the last one it requested — requests follow a total order, so circular wait is broken. Valid.",
            "Option C: 'never request a resource after releasing any resource' breaks NO condition — a process can still hold R1 and request R2 before ever releasing. It is not a prevention scheme. This is the answer.",
            "Option D: request all required resources before execution begins — if any is unavailable the process gets nothing and holds nothing: hold-and-wait is broken. Valid.",
            "A scheme is valid prevention iff by construction it makes at least one Coffman condition impossible. A, B and D do; C does not.",
            "Answer: C.",
        ]
        steps = [
            st(caps[0], [setp("tab", highlight=[[1, 3]])]),
            st(caps[1], [setp("tab", highlight=[[2, 3]])]),
            st(caps[2], [setp("tab", highlight=[[3, 2], [3, 3]]), setp("verdict", text="C breaks nothing -> NOT valid", tone="danger")]),
            st(caps[3], [setp("tab", highlight=[[4, 3]])]),
            st(caps[4], [setp("verdict", text="valid iff it breaks >= 1 condition", tone="info")]),
            st(caps[5], [setp("verdict", text="answer: C", tone="success")]),
            st("Recap: A, B, D each break hold-and-wait or circular wait by rule; C only forbids requesting after a release, which no Coffman condition needs.", [setp("verdict", text="A, B, D valid; C is not")]),
            st("Final: only option C leaves all four conditions possible, so it cannot prevent deadlock. Key C.", [setp("verdict", text="key: C", tone="success")]),
        ]
        return {"title": "GATE 2000 Q23 walkthrough", "height": 330 if wide else 410,
                "intro": "Four candidate prevention schemes; each is checked against the four Coffman conditions to see which one breaks none.",
                "elements": els, "steps": steps_ok(steps)}
    return responsive(build)


# ── 11. PYQ 2004 Q48 (lock ordering in code) ─────────────────────────────────
C2004 = [
    "P1: while true {          P2: while true {",
    "  L1: ......               L3: ......",
    "  L2: ......               L4: ......",
    "  X = X+1;  Y = Y-1;       Y = Y+1;  X = X-1;",
    "  V(Sx); V(Sy); }          V(Sy); V(Sx); }",
]


def scene_pyq2004():
    def build(W):
        wide = W > 400
        els = [T("title", 20 if wide else 12, 26, "GATE 2004 Q48: correct operators at L1..L4", size=15 if wide else 12, weight="bold")]
        els.append({"id": "code", "type": "code", "x": 20 if wide else 12, "y": 52, "w": W - 2 * (20 if wide else 12),
                    "lineH": 22, "lines": C2004, "current": 0, "numbers": True, "size": 12 if wide else 11})
        rows = [["opt", "L1,L2 (P1)", "L3,L4 (P2)", "deadlock-free?"],
                ["A", "P(Sy),P(Sx)", "P(Sx),P(Sy)", "NO (opposite)"],
                ["B", "P(Sx),P(Sy)", "P(Sy),P(Sx)", "NO (opposite)"],
                ["C", "P(Sx),P(Sx)", "P(Sy),P(Sy)", "NO (self-lock)"],
                ["D", "P(Sx),P(Sy)", "P(Sx),P(Sy)", "YES (same)"]]
        els.append(TB("tab", 20 if wide else 12, 190, (W - 2 * (20 if wide else 12)) / 4, 30 if wide else 34, rows, mono=False))
        els.append(T("verdict", 20 if wide else 12, 350 if wide else 390, "", size=13 if wide else 12, weight="bold"))
        caps = [
            "Two processes update shared X and Y under binary semaphores Sx, Sy (both 1). P1 must protect X with Sx and Y with Sy; P2 likewise. The operators at L1-L4 decide the lock order.",
            "Line by line: L1 and L2 are P1's two P operations, L3 and L4 are P2's. Deadlock needs opposite orders: P1 takes Sx then Sy while P2 takes Sy then Sx.",
            "Options A and B are exactly opposite orders: if both processes grab their first semaphore, each waits for the other's — circular wait, deadlock.",
            "Option C locks the same semaphore twice (P(Sx), P(Sx)): a binary semaphore self-deadlocks the process.",
            "Option D: both processes take Sx before Sy. Whoever holds Sx can get Sy; the other waits holding nothing the first needs — no cycle. Deadlock-free.",
            "This is resource ordering in code: a global order on the semaphores (Sx before Sy) respected by every process breaks circular wait.",
            "Verified by exhaustive interleaving search in the lesson's check: only option D has no reachable deadlock state. Answer: D.",
            "Final: one global lock order for all processes. Key D.",
        ]
        steps = [
            st(caps[0], [setp("code", current=0)]),
            st(caps[1], [setp("code", current=1), setp("verdict", text="L1,L2 = P1's locks; L3,L4 = P2's")]),
            st(caps[2], [setp("code", current=3), setp("tab", highlight=[[1, 3], [2, 3]]),
                         setp("verdict", text="A and B: opposite orders -> deadlock", tone="danger")]),
            st(caps[3], [setp("tab", highlight=[[3, 3]]), setp("verdict", text="C: P(Sx) twice self-deadlocks", tone="danger")]),
            st(caps[4], [setp("tab", highlight=[[4, 3]]), setp("verdict", text="D: same order Sx<Sy -> no cycle", tone="success")]),
            st(caps[5], [setp("verdict", text="ordering rule in code", tone="info")]),
            st(caps[6], [setp("verdict", text="brute force agrees: only D", tone="success")]),
            st(caps[7], [setp("verdict", text="answer: D", tone="success")]),
        ]
        return {"title": "GATE 2004 Q48 walkthrough", "height": 390 if wide else 440,
                "intro": "The P1/P2 semaphore code with options A-D below; the lock order at L1-L4 decides whether circular wait can form.",
                "elements": els, "steps": steps_ok(steps)}
    return responsive(build)


# ── 12. PYQ 2008 Q65 (prevention vs avoidance) ───────────────────────────────
def scene_pyq2008():
    def build(W):
        wide = W > 400
        els = [T("title", 20 if wide else 12, 26, "GATE 2008 Q65: what is NOT true?", size=15 if wide else 12, weight="bold")]
        rows = [["statement", "true?"],
                ["A: prevention grants iff safe", "FALSE"],
                ["B: avoidance grants iff safe", "TRUE"],
                ["C: avoidance less restrictive", "TRUE"],
                ["D: avoidance needs a-priori max", "TRUE"]]
        els.append(TB("tab", 20 if wide else 12, 56, (W - 2 * (20 if wide else 12)) / 2, 48 if wide else 56, rows, mono=False))
        els.append(T("verdict", 20 if wide else 12, 310 if wide else 360, "", size=13 if wide else 12, weight="bold"))
        caps = [
            "Statement A says PREVENTION always grants a request when the resulting state is safe. That is backwards: prevention never looks at safety — it enforces rules that make deadlock impossible. Granting based on safety is the definition of AVOIDANCE. So A is NOT true.",
            "Statement B is exactly the avoidance rule: grant iff the resulting state is safe. True.",
            "Statement C: prevention forbids whole request patterns by rule; avoidance only refuses the individual unsafe requests, so avoidance is less restrictive. True.",
            "Statement D: avoidance needs each process's maximum claim in advance to test safety. True.",
            "Answer: A — it describes avoidance, not prevention.",
            "Final: prevention = rules, avoidance = per-request safety test. Key A.",
        ]
        steps = [
            st(caps[0], [setp("tab", highlight=[[1, 1]]), setp("verdict", text="A is FALSE: that is avoidance's rule", tone="danger")]),
            st("Prevention never evaluates safety at all: its rules (all-or-nothing, ordering, timestamps) make deadlock impossible without looking at the current state.", [setp("verdict", text="prevention ignores safety by design")]),
            st(caps[1], [setp("tab", highlight=[[2, 1]]), setp("verdict", text="B true: grant iff safe = avoidance")]),
            st(caps[2], [setp("tab", highlight=[[3, 1]]), setp("verdict", text="C true: avoidance only refuses unsafe requests")]),
            st(caps[3], [setp("tab", highlight=[[4, 1]]), setp("verdict", text="D true: needs max claims a priori")]),
            st("Avoidance's extra information is exactly what lets it be less restrictive: it can tell an unsafe request from a safe one instead of banning a whole pattern.", [setp("verdict", text="a-priori maxima buy precision")]),
            st(caps[4], [setp("verdict", text="answer: A", tone="success")]),
            st(caps[5], [setp("verdict", text="key: A", tone="success")]),
        ]
        return {"title": "GATE 2008 Q65 walkthrough", "height": 340 if wide else 430,
                "intro": "Four statements about prevention and avoidance; three are true, one misattributes the safety test to prevention.",
                "elements": els, "steps": steps_ok(steps)}
    return responsive(build)


# ── 13. PYQ 2013 Q16 (semaphore P-order) ─────────────────────────────────────
def scene_pyq2013():
    def build(W):
        wide = W > 400
        els = [T("title", 20 if wide else 12, 26, "GATE 2013 Q16: a deadlock-free P order", size=15 if wide else 12, weight="bold")]
        rows = [["opt", "X", "Y", "Z", "order?"],
                ["A", "a b c", "b c d", "c d a", "cycle"],
                ["B", "b a c", "b c d", "a c d", "b<a<c<d"],
                ["C", "b a c", "c b d", "a c d", "cycle"],
                ["D", "a b c", "c b d", "c d a", "cycle"]]
        els.append(TB("tab", 20 if wide else 12, 56, (W - 2 * (20 if wide else 12)) / 5, 36 if wide else 42, rows, mono=False))
        els.append(T("verdict", 20 if wide else 12, 280 if wide else 330, "", size=13 if wide else 12, weight="bold"))
        els.append(T("note", 20 if wide else 12, 302 if wide else 352, "", size=11, tone="muted"))
        caps = [
            "Option A: X takes a,b,c; Y takes b,c,d; Z takes c,d,a. 'Takes u before v' means u must be globally lower than v: a<b<c, b<c<d, c<d<a — together a<b<c<d<a, a CYCLE: deadlock possible.",
            "Option B: X b,a,c; Y b,c,d; Z a,c,d gives constraints b<a, a<c, b<c, c<d — a consistent total order b<a<c<d. Every process requests in increasing global order, so circular wait is impossible.",
            "Option C: X b,a,c; Y c,b,d gives b<a<c and c<b — cycle b<a<c<b. Deadlock possible.",
            "Option D: X a,b,c; Y c,b,d gives a<b<c and c<b — cycle b<c<b. Deadlock possible.",
            "The test: collect every 'u before v' pair from all processes' P orders; if they admit one total order (acyclic), the scheme is deadlock-free; a cycle means two processes can deadlock.",
            "Only option B is acyclic. Answer: B.",
            "Verified by exhaustive interleaving search in the check: with option B no reachable state has every unfinished process blocked; with A, C and D a deadlock state is reachable.",
            "Final: the P operations must follow one global semaphore order. Key B.",
        ]
        steps = [
            st(caps[0], [setp("tab", highlight=[[1, 4]]), setp("verdict", text="A: cycle a<b<c<d<a", tone="danger")]),
            st(caps[1], [setp("tab", highlight=[[2, 4]]), setp("verdict", text="B: total order b<a<c<d", tone="success")]),
            st(caps[2], [setp("tab", highlight=[[3, 4]]), setp("verdict", text="C: cycle b<a<c<b", tone="danger")]),
            st(caps[3], [setp("tab", highlight=[[4, 4]]), setp("verdict", text="D: cycle b<c<b", tone="danger")]),
            st(caps[4], [setp("note", text="collect u<v pairs; acyclic => deadlock-free")]),
            st(caps[5], [setp("verdict", text="answer: B", tone="success")]),
            st(caps[6], [setp("verdict", text="brute force agrees: only B", tone="success")]),
            st(caps[7], [setp("verdict", text="key: B", tone="success")]),
        ]
        return {"title": "GATE 2013 Q16 walkthrough", "height": 330 if wide else 410,
                "intro": "Four candidate P-operation orders for X, Y, Z over semaphores a-d; the last column shows whether the implied precedence graph has a cycle.",
                "elements": els, "steps": steps_ok(steps)}
    return responsive(build)


# ── 14. PYQ 2015-3 Q52 (policies I-IV) ────────────────────────────────────────
def scene_pyq2015():
    def build(W):
        wide = W > 400
        els = [T("title", 20 if wide else 12, 26, "GATE 2015 Set-3 Q52: which policies prevent deadlock?", size=15 if wide else 12, weight="bold")]
        rows = [["policy", "rule", "breaks", "valid?"],
                ["I", "all at start", "hold-wait", "YES"],
                ["II", "increasing", "circ-wait", "YES"],
                ["III", "decreasing", "circ-wait", "YES"],
                ["IV", "> all held", "circ-wait", "YES"]]
        els.append(TB("tab", 20 if wide else 12, 56, (W - 2 * (20 if wide else 12)) / 4, 42 if wide else 48, rows, mono=False))
        els.append(T("verdict", 20 if wide else 12, 290 if wide else 350, "", size=13 if wide else 12, weight="bold"))
        caps = [
            "Policy I: a process grabs its whole requirement at the start; if any resource is unavailable it releases what it took and gets nothing — it never holds while waiting. Hold-and-wait broken: valid.",
            "Policy II: resources are numbered and requests must go to increasing numbers only — a total order, so circular wait is impossible: valid.",
            "Policy III is policy II read backwards: requesting only decreasing numbers is also a total order (the number line the other way) — circular wait impossible: valid.",
            "Policy IV: a request is allowed only for a resource numbered higher than everything currently held — exactly the ordering rule, restated: valid.",
            "All four break at least one Coffman condition, so all four can prevent deadlock: answer D (any one of I, II, III and IV).",
            "Trap to remember: II and III look different but both enforce a total order, just in opposite directions; IV is the incremental form of the same rule.",
            "Final: every policy breaks hold-and-wait or circular wait by construction. Key D.",
        ]
        steps = [
            st(caps[0], [setp("tab", highlight=[[1, 3]])]),
            st(caps[1], [setp("tab", highlight=[[2, 3]])]),
            st(caps[2], [setp("tab", highlight=[[3, 3]]), setp("verdict", text="decreasing numbers = same total order reversed")]),
            st(caps[3], [setp("tab", highlight=[[4, 3]])]),
            st("Policy IV is the rule most code actually uses: while holding resources numbered up to k, only ask for numbers above k.", [setp("verdict", text="IV = the practical lock-order rule")]),
            st(caps[4], [setp("verdict", text="answer: D — all four are valid", tone="success")]),
            st(caps[5], [setp("verdict", text="II, III, IV are one idea", tone="info")]),
            st(caps[6], [setp("verdict", text="key: D", tone="success")]),
        ]
        return {"title": "GATE 2015-3 Q52 walkthrough", "height": 320 if wide else 400,
                "intro": "Four policies over numbered resources; the table maps each to the Coffman condition it breaks.",
                "elements": els, "steps": steps_ok(steps)}
    return responsive(build)


# ── 15. PYQ 2021-2 Q43 (OWNRESOURCE) ─────────────────────────────────────────
C2021 = [
    "OWNRESOURCE(R):",
    "  acquire lock L            // global lock",
    "  if R available:",
    "    acquire R; release L",
    "  else if R owned by P:",
    "    terminate P, release all of P's resources",
    "    acquire R; restart P; release L",
]


def scene_pyq2021():
    def build(W):
        wide = W > 400
        els = [T("title", 20 if wide else 12, 26, "GATE 2021 Set-2 Q43: the OWNRESOURCE scheme", size=15 if wide else 12, weight="bold")]
        els.append({"id": "code", "type": "code", "x": 20 if wide else 12, "y": 52, "w": W - 2 * (20 if wide else 12),
                    "lineH": 22, "lines": C2021, "current": 0, "numbers": True, "size": 12 if wide else 11})
        rows = [["choice", "correct?"],
                ["A: deadlocks will not occur", "YES"],
                ["B: may lead to live-lock", "YES"],
                ["C: may lead to starvation", "YES"],
                ["D: violates mutual exclusion", "NO"]]
        els.append(TB("tab", 20 if wide else 12, 230, (W - 2 * (20 if wide else 12)) / 2, 30 if wide else 34, rows, mono=False))
        els.append(T("verdict", 20 if wide else 12, 390 if wide else 410, "", size=13 if wide else 12, weight="bold"))
        caps = [
            "The scheme: under a global lock, if R is busy, the requester TERMINATES the current owner, takes the released resources, acquires R, and restarts the owner.",
            "Line 6 is preemption: the owner's resources are taken away, so the no-preemption condition is broken — a circular wait can never persist. Deadlock is impossible: A is correct.",
            "But the restarted owner will request R again and may terminate the other process in turn: the two can keep killing each other forever without either finishing — LIVE-LOCK. B is correct.",
            "A process can also be terminated again and again by whoever holds what it wants — STARVATION. C is correct.",
            "Mutual exclusion still holds: the global lock serialises acquisition, and R is owned by exactly one process at a time. D is false.",
            "Trace: P1 owns R; P2 calls OWNRESOURCE(R) and terminates P1; P1 restarts and may terminate P2 — an endless kill loop (live-lock), and either process can be the permanent victim (starvation).",
            "Answer: A, B and C. Key A, B, C.",
        ]
        steps = [
            st(caps[0], [setp("code", current=0)]),
            st(caps[1], [setp("code", current=5), setp("tab", highlight=[[1, 1]]),
                         setp("verdict", text="terminate owner = preemption -> no deadlock (A)", tone="success")]),
            st(caps[2], [setp("code", current=6), setp("tab", highlight=[[2, 1]]),
                         setp("verdict", text="restarted owner can kill back: live-lock (B)", tone="warning")]),
            st(caps[3], [setp("tab", highlight=[[3, 1]]), setp("verdict", text="repeated termination: starvation (C)", tone="warning")]),
            st(caps[4], [setp("tab", highlight=[[4, 1]]), setp("verdict", text="global lock keeps mutual exclusion (D false)")]),
            st("Note the global lock L also serialises the kill-and-take step itself, so two requesters cannot both terminate each other in the same instant — but they can still alternate forever.", [setp("verdict", text="L serialises acquisition")]),
            st(caps[5], [setp("verdict", text="kill loop = live-lock", tone="warning")]),
            st(caps[6], [setp("verdict", text="answer: A, B, C", tone="success")]),
        ]
        return {"title": "GATE 2021-2 Q43 walkthrough", "height": 420 if wide else 470,
                "intro": "The OWNRESOURCE pseudocode with the four answer choices; terminating the owner is preemption, which kills deadlock but allows live-lock and starvation.",
                "elements": els, "steps": steps_ok(steps)}
    return responsive(build)


# ── 16. The lesson's C programs ───────────────────────────────────────────────
C_LINES = [
    "/* ordered_locks.c: lock m[0] first */",
    "pthread_mutex_lock(&m[0]);  /* order */",
    "pthread_mutex_lock(&m[1]);",
    "entries[id]++;              /* CS */",
    "pthread_mutex_unlock(&m[1]);",
    "pthread_mutex_unlock(&m[0]);",
    "",
    "/* trylock_backoff.c: retry */",
    "pthread_mutex_lock(&A);",
    "if (pthread_mutex_trylock(&B) == 0) {",
    "pthread_mutex_unlock(&A);   /* no H&W */",
]


def scene_code():
    def build(W):
        wide = W > 400
        els = [T("title", 20 if wide else 12, 26, "Prevention in real POSIX code (compiled in the check)", size=15 if wide else 12, weight="bold")]
        els.append({"id": "code", "type": "code", "x": 20 if wide else 12, "y": 50, "w": W - 2 * (20 if wide else 12),
                    "lineH": 21, "lines": C_LINES, "current": 0, "numbers": True, "size": 12 if wide else 11})
        outs = [
            ["T0 critical-section entries: 1000"],
            ["T1 critical-section entries: 1000"],
            ["no deadlock: both threads finished"],
            ["T0 entered the critical section 1 time(s)"],
            ["T1 entered the critical section 1 time(s)"],
            ["no deadlock: release-and-retry", "finished both threads"],
        ]
        oy = 50 + len(C_LINES) * 21 + 18
        k = 0
        for i, lines in enumerate(outs):
            for j, line in enumerate(lines):
                els.append(T(f"out{k}", 20 if wide else 12, oy + k * 20, line, size=12 if wide else 11, mono=True, tone="success", hidden=True))
                k += 1
        caps = [
            "Program 1 (ordered_locks.c): two threads, two mutexes. The prevention rule is one line — ALWAYS lock m[0] before m[1], in both threads.",
            "Thread code: lock m[0] (current line), then m[1], do the critical section, unlock in reverse. Both threads follow the same order, so one of them always gets both locks or neither.",
            "The ordering rule breaks circular wait: request edges always go from a lower to a higher lock id, so no cycle can form.",
            "The program is compiled with gcc in the lesson's check and run: both threads finish 1000 rounds each.",
            "Compiled output appears: T0 1000 entries, T1 1000 entries, no deadlock — deterministic, asserted in the check.",
            "Program 2 (trylock_backoff.c) breaks hold-and-wait instead: lock A, TRYLOCK B; if B is busy, release A and retry — never wait while holding.",
            "The trylock line: if it fails, the process holds nothing while it retries, so hold-and-wait cannot arise.",
            "Compiled output: each thread enters the critical section once, both finish — again compiled and asserted in the check.",
            "Both programs are small and complete in the lesson; the check recompiles them with gcc -Wall -Werror -pthread and compares the exact output.",
            "Moral: prevention in real code is a discipline — one lock order, or no waiting while holding — not a kernel data structure.",
        ]
        steps = [
            st(caps[0], [setp("code", current=1)]),
            st(caps[1], [setp("code", current=2)]),
            st(caps[2], [setp("code", current=3), setp("verdict", text="") if False else setp("code", current=3)]),
            st(caps[3], [setp("code", current=4)]),
            st(caps[4], [setp("out0", hidden=False), setp("out1", hidden=False), setp("out2", hidden=False)]),
            st(caps[5], [setp("code", current=8)]),
            st(caps[6], [setp("code", current=9)]),
            st(caps[7], [setp("code", current=10), setp("out3", hidden=False), setp("out4", hidden=False),
                         setp("out5", hidden=False), setp("out6", hidden=False)]),
            st(caps[8], []),
            st(caps[9], [setp("code", current=0)]),
        ]
        return {"title": "Two prevention disciplines in C", "height": oy + 7 * 20 + 30,
                "intro": "The lesson's two POSIX programs: ordered locking (m[0] before m[1] always) and trylock-with-release-and-retry. Both are compiled and run in the check.",
                "elements": els, "steps": steps_ok(steps)}
    return responsive(build)


SCENES = {
    "os-prevention-and-avoidance-four": scene_four,
    "os-prevention-and-avoidance-nohw": scene_nohw,
    "os-prevention-and-avoidance-order": scene_order,
    "os-prevention-and-avoidance-orderdemo": scene_orderdemo,
    "os-prevention-and-avoidance-claim": scene_claim,
    "os-prevention-and-avoidance-waitdie": scene_waitdie,
    "os-prevention-and-avoidance-woundwait": scene_woundwait,
    "os-prevention-and-avoidance-preempt": scene_preempt,
    "os-prevention-and-avoidance-compare": scene_compare,
    "os-prevention-and-avoidance-pyq-2000": scene_pyq2000,
    "os-prevention-and-avoidance-pyq-2004": scene_pyq2004,
    "os-prevention-and-avoidance-pyq-2008": scene_pyq2008,
    "os-prevention-and-avoidance-pyq-2013": scene_pyq2013,
    "os-prevention-and-avoidance-pyq-2015": scene_pyq2015,
    "os-prevention-and-avoidance-pyq-2021": scene_pyq2021,
    "os-prevention-and-avoidance-code": scene_code,
}

if __name__ == "__main__":
    for name, fn in SCENES.items():
        assert name.startswith(PREFIX) and len(name) <= 40, name
        spec = fn()
        n = len(spec["steps"])
        assert 8 <= n <= 25, (name, n)
        print(save_viz(name, spec), n, "steps")
