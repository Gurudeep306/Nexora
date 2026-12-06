"""Scenes for OS Chapter 3, Lesson 5 (precedence graphs, fork/join,
parbegin/parend), generated from oslib_c3_05.

    python3 content/gate-notes/_checks/os/_viz_ch3_l05.py --write   # regenerate
    python3 content/gate-notes/_checks/os/_viz_ch3_l05.py           # check current
"""
import sys
import pathlib

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from schedlib import save_viz  # noqa: E402
from _vizkit import responsive, num  # noqa: E402
import oslib_c3_05 as L  # noqa: E402

# ── The PYQ programs and graphs (derived in oslib_c3_05, asserted in the check)
PROG_1992 = """S1
parbegin
    begin S2; S4 end;
    begin
    S3;
    parbegin
        S5;
        begin S6; S8 end
    parend
    end;
    S7
parend;
S9"""

NODES_1992, EDGES_1992 = L.parbegin_edges(PROG_1992)

BRANCHES_1995 = [
    [("S", "S1"), ("V", "a"), ("V", "b")],
    [("P", "a"), ("S", "S2"), ("V", "c"), ("V", "d")],
    [("P", "c"), ("S", "S4"), ("V", "e")],
    [("P", "d"), ("S", "S5"), ("V", "f")],
    [("P", "e"), ("P", "f"), ("S", "S7"), ("V", "k")],
    [("P", "b"), ("S", "S3"), ("V", "g"), ("V", "h")],
    [("P", "g"), ("S", "S6"), ("V", "i")],
    [("P", "h"), ("P", "i"), ("S", "S8"), ("V", "j")],
    [("P", "j"), ("P", "k"), ("S", "S9")],
]
NODES_1995 = [f"S{i}" for i in range(1, 10)]
EDGES_1995 = L.cobegin_sem_edges(BRANCHES_1995, {})

CODE_1996 = [
    ("", ("set", "N", 2)), ("", ("set", "M", 2)),
    ("", ("fork", "L3")), ("", ("fork", "L4")), ("", ("stmt", "S1")),
    ("L1", ("join", "N")), ("", ("stmt", "S3")),
    ("L2", ("join", "M")), ("", ("stmt", "S5")), ("", ("goto", "next")),
    ("L3", ("stmt", "S2")), ("", ("goto", "L1")),
    ("L4", ("stmt", "S4")), ("", ("goto", "L2")),
    ("next", ("end",)),
]
NODES_1996, HB_1996, RUNS_1996 = L.forkjoin_edges(CODE_1996, {})
EDGES_1996 = L.transitive_reduction(NODES_1996, HB_1996)

NODES_1993 = ["S1", "S2", "S3", "S4", "S5", "S6"]
EDGES_1993 = {("S1", "S2"), ("S1", "S3"), ("S2", "S4"), ("S2", "S5"),
              ("S3", "S5"), ("S6", "S4"), ("S6", "S5")}

NODES_1994 = ["S1", "S2", "S3", "S4", "S5", "S6"]
EDGES_1994_OFFICIAL = {("S1", "S3"), ("S2", "S3"), ("S3", "S4"), ("S3", "S6"),
                       ("S2", "S4"), ("S4", "S5"), ("S4", "S6"), ("S5", "S6")}
TR_1994 = L.transitive_reduction(NODES_1994, EDGES_1994_OFFICIAL)

NODES_1998 = ["S1", "S2", "S3", "S4", "S5"]
EDGES_1998 = {("S1", "S2"), ("S1", "S3"), ("S1", "S4"), ("S1", "S5"),
              ("S2", "S4"), ("S4", "S5"), ("S3", "S5")}
TR_1998 = L.transitive_reduction(NODES_1998, EDGES_1998)

DIAMOND = (["S1", "S2", "S3", "S4"],
           {("S1", "S2"), ("S1", "S3"), ("S2", "S4"), ("S3", "S4")})


# ── Layout helper: layered DAG positions for a canvas of width W ────────────
def dag_layout(nodes, edges, W, y0=64, rowH=62, x0=None, x1=None, lanes=None):
    """Layered layout (Sugiyama style). Levels by longest path; an edge that skips
    levels gets an invisible placeholder on each level it passes, so it keeps a
    lane of its own; nodes sit under the mean of their parents, at least g apart,
    then parents move over their children. `lanes` (if given) receives each long
    edge's placeholder points."""
    preds, succs = L.preds_succs(nodes, edges)
    depth = {}
    def d(n):
        if n in depth:
            return depth[n]
        depth[n] = 0 if not preds[n] else 1 + max(d(p) for p in preds[n])
        return depth[n]
    for n in nodes:
        d(n)
    up = {n: list(preds[n]) for n in nodes}
    down = {n: list(succs[n]) for n in nodes}
    lv_of = dict(depth)
    chains = {}
    for (u, v) in edges:
        if depth[v] - depth[u] > 1:
            prev, chain = u, []
            for k in range(depth[u] + 1, depth[v]):
                dn = ("~", u, v, k)
                lv_of[dn] = k
                up[dn], down[dn] = [prev], []
                down[prev] = [x for x in down[prev] if x != v] + [dn] if prev == u else down[prev] + [dn]
                chain.append(dn)
                prev = dn
            down[prev].append(v)
            up[v] = [x for x in up[v] if x != u] + [prev]
            chains[(u, v)] = chain
    layers = {}
    for n in lv_of:
        layers.setdefault(lv_of[n], []).append(n)
    x0 = x0 if x0 is not None else 24
    x1 = x1 if x1 is not None else W - 24
    span = x1 - x0
    widest = max(len(v) for v in layers.values())
    g = min(90, span / max(1, widest - 1)) if widest > 1 else 90
    xs = {}
    key = lambda n: str(n)

    def fit(ns, want):
        """Place a level at the wanted x's (in that order), at least g apart, inside [x0, x1]."""
        ns = sorted(ns, key=lambda n: (want[n], key(n)))
        out = [want[n] for n in ns]
        for i in range(1, len(out)):
            out[i] = max(out[i], out[i - 1] + g)
        over = out[-1] - x1
        if over > 0:
            out = [x - over for x in out]
        for i in range(len(out) - 2, -1, -1):
            out[i] = min(out[i], out[i + 1] - g)
        under = x0 - out[0]
        if under > 0:
            out = [x + under for x in out]
        for n, x in zip(ns, out):
            xs[n] = x

    mean = lambda ps: sum(xs[p] for p in ps) / len(ps)
    order = sorted(layers)
    first = sorted(layers[order[0]], key=key)
    w0 = g * (len(first) - 1)
    fit(first, {n: x0 + (span - w0) / 2 + g * k for k, n in enumerate(first)})
    for _ in range(2):
        for lv in order[1:]:
            fit(layers[lv], {n: mean(up[n]) for n in layers[lv]})
        for lv in reversed(order[:-1]):
            fit(layers[lv], {n: mean(down[n]) if down[n] else xs[n] for n in layers[lv]})
    for lv in order[1:]:
        fit(layers[lv], {n: mean(up[n]) for n in layers[lv]})
    pos = {n: (num(xs[n]), y0 + depth[n] * rowH) for n in nodes}
    if lanes is not None:
        for e, chain in chains.items():
            lanes[e] = [(xs[dn], y0 + lv_of[dn] * rowH) for dn in chain]
    return pos, max(layers)


def _lane_curve(a, b, pts):
    """The curve that bends the edge a→b through its lane (the mean placeholder point)."""
    if not pts:
        return 0
    mx = sum(p[0] for p in pts) / len(pts)
    my = sum(p[1] for p in pts) / len(pts)
    dx, dy = b[0] - a[0], b[1] - a[1]
    length = (dx * dx + dy * dy) ** 0.5 or 1
    # Signed distance of the lane point from the straight line (the renderer's normal is (-dy, dx)).
    off = ((mx - a[0]) * -dy + (my - a[1]) * dx) / length
    return round(max(-1.0, min(1.0, 4 * off / length)), 2)  # the schema allows -1..1


def _bend(pos, u, v, r):
    """A curve for the edge u→v that clears every node its straight line would pass through, else 0."""
    (ax, ay), (bx, by) = pos[u], pos[v]
    dx, dy = bx - ax, by - ay
    L2 = dx * dx + dy * dy or 1
    length = L2 ** 0.5
    need, sign = 0.0, 0
    for n, (cx, cy) in pos.items():
        if n in (u, v):
            continue
        t = ((cx - ax) * dx + (cy - ay) * dy) / L2
        if 0.05 < t < 0.95:
            px, py = ax + t * dx, ay + t * dy
            dist = ((px - cx) ** 2 + (py - cy) ** 2) ** 0.5
            if dist < r + 10:
                # A quadratic bend moves the point at t by t(1-t)·curve·length.
                c = (r + 14 + dist) / (t * (1 - t) * length)
                if c > need:
                    side = dx * (cy - ay) - dy * (cx - ax)
                    need, sign = c, (1 if side >= 0 else -1)
    return round(sign * min(max(need, 0.3), 1.0), 2) if need else 0  # the schema allows -1..1


def graph_elements(nodes, edges, W, y0=64, rowH=62, r=17, extra_top=0, x0=None, x1=None):
    """Node + arrow elements for a DAG. Returns (elements, pos)."""
    lanes = {}
    pos, maxlv = dag_layout(nodes, edges, W, y0 + extra_top, rowH, x0, x1, lanes)
    els = []
    for n in nodes:
        x, y = pos[n]
        els.append({"id": f"n{n}", "type": "node", "cx": x, "cy": y, "r": r,
                    "label": n, "tone": "ink", "fill": "none", "size": 12, "mono": True})
    for k, (u, v) in enumerate(sorted(edges)):
        e = {"id": f"e{u}_{v}", "type": "arrow", "from": f"n{u}", "to": f"n{v}",
             "head": "end", "tone": "muted", "hidden": True}
        c = _lane_curve(pos[u], pos[v], lanes.get((u, v))) or _bend(pos, u, v, r)
        if c:
            e["curve"] = c
        els.append(e)
    return els, pos, maxlv


def dashed_copy(els, u, v):
    """A dashed copy of the edge u→v that follows the same path (same bend)."""
    e = {"id": f"t{u}_{v}", "type": "arrow", "from": f"n{u}", "to": f"n{v}",
         "head": "end", "tone": "muted", "dashed": True}
    src = next((x for x in els if x["id"] == f"e{u}_{v}"), None)
    if src and src.get("curve"):
        e["curve"] = src["curve"]
    return e


def edge_show(edge):
    u, v = edge
    return {"id": f"e{u}_{v}", "set": {"hidden": False, "tone": "accent"}}


# ── 1. What a precedence graph is ───────────────────────────────────────────
def basics():
    nodes, edges = DIAMOND[0], DIAMOND[1] | {("S4", "S5")}
    nodes = nodes + ["S5"]

    def build(W):
        wide = W > 400
        els, pos, maxlv = graph_elements(nodes, edges, W, y0=70, rowH=60)
        els.append({"id": "ready", "type": "text", "x": 24, "y": 70 + maxlv * 60 + 46,
                    "text": "ready: S1", "size": 13 if wide else 12, "weight": "bold", "mono": True})
        els.append({"id": "note", "type": "text", "x": 24, "y": 70 + maxlv * 60 + 74,
                    "text": "", "size": 13 if wide else 12})
        h = 70 + maxlv * 60 + 100
        steps = [
            {"caption": "A program's statements become nodes. S1 must run before S2 and S3; S2 and S3 before S4; S4 before S5. No statement may start before all the statements pointing into it have finished.",
             "patches": [{"id": "note", "set": {"text": "nodes = statements S1..S5"}}]},
        ]
        for k, (u, v) in enumerate(sorted(edges)):
            steps.append({"caption": f"Edge {u}→{v}: whenever the program runs, {v} starts only after {u} has finished. The arrow is a 'happens-before' constraint, not data flow.",
                          "patches": [edge_show((u, v))]})
        steps.append({"caption": "After S1 finishes, the ready set is {S2, S3} — they have no unfinished predecessors, so either may run next, even simultaneously on two CPUs.",
                      "patches": [{"id": "ready", "set": {"text": "ready: S2, S3"}},
                                  {"id": "nS1", "set": {"tone": "success"}}]})
        steps.append({"caption": "Legal execution orders are exactly the topological orders of the graph: here S1 S2 S3 S4 S5 and S1 S3 S2 S4 S5 (S2 and S3 may swap). Two orders, both respecting every arrow.",
                      "patches": [{"id": "note", "set": {"text": "orders: S1 S2 S3 S4 S5 · S1 S3 S2 S4 S5"}}]})
        steps.append({"caption": "Summary: a precedence graph is a DAG whose nodes are statements and whose edges say 'must finish before'. Every run of the program follows one topological order of the graph.",
                      "patches": [{"id": "note", "set": {"text": "precedence graph = DAG of statements"}}]})
        return {"title": "A precedence graph: statements and 'before' edges",
                "height": h, "intro": "Five statements with constraints S1 before S2 and S3, S2 and S3 before S4, S4 before S5. Watch the arrows appear, then the ready set and the legal orders.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 2. Enumerating execution orders (topological orders) ────────────────────
def orders():
    nodes, edges = NODES_1996, EDGES_1996
    all_orders = L.all_topo_orders(nodes, edges)
    assert len(all_orders) == 8

    def build(W):
        wide = W > 400
        els, pos, maxlv = graph_elements(nodes, edges, W, y0=64, rowH=56)
        for (u, v) in sorted(edges):
            els.append({"id": f"x{u}_{v}", "type": "arrow", "from": f"n{u}", "to": f"n{v}",
                        "head": "end", "tone": "muted"})
        # remove the hidden duplicates from graph_elements by rebuilding: simpler—keep both, show x* always
        els = [e for e in els if not (e["type"] == "arrow")]
        for (u, v) in sorted(edges):
            els.append({"id": f"x{u}_{v}", "type": "arrow", "from": f"n{u}", "to": f"n{v}",
                        "head": "end", "tone": "info"})
        qy = 64 + maxlv * 56 + 40
        els.append({"id": "q", "type": "queue", "x": 24, "y": qy, "cell": 44, "cap": 5,
                    "items": ["S1", "S2", "S4"], "label": "ready set", "mono": True})
        rows = [["#", "execution order"]] + [[str(k + 1), " ".join(o)] for k, o in enumerate(all_orders)]
        els.append({"id": "tb", "type": "table", "x": 24, "y": qy + 66, "cellW": 150 if wide else 120,
                    "cellH": 24, "rows": [["#", "order"]] + [["", ""] for _ in all_orders], "header": True, "mono": True})
        els.append({"id": "note", "type": "text", "x": 24, "y": qy + 66 + (len(all_orders) + 1) * 24 + 18,
                    "text": "", "size": 13 if wide else 12, "weight": "bold"})
        h = qy + 66 + (len(all_orders) + 1) * 24 + 50
        walk_order = ("S2", "S1", "S3", "S4", "S5")
        steps = [{"caption": "The fork/join program of GATE 1996 gives this graph: S1→S3, S2→S3, S3→S5, S4→S5. Initially the statements with no predecessors — S1, S2, S4 — are ready.",
                  "patches": []}]
        done = set()
        for k, s in enumerate(walk_order):
            done.add(s)
            preds, succs = L.preds_succs(nodes, edges)
            ready = sorted(n for n in nodes if n not in done and preds[n] <= done)
            rows = [["#", "order"]] + [[str(j + 1), " ".join(o)] for j, o in enumerate(all_orders[:k])] + \
                   [["", ""] for _ in all_orders[k:]]
            cap = (f"Run {s}. Now finished: {' '.join(sorted(done))}. Ready next: {', '.join(ready) or '—'}. "
                   f"Only orders that respect every arrow are legal.")
            patches = [{"id": f"n{s}", "set": {"tone": "success"}},
                       {"id": "q", "set": {"items": ready}},
                       {"id": "tb", "set": {"rows": rows, "highlight": [[k + 1, 1]] if k < len(all_orders) else []}}]
            steps.append({"caption": cap[:400], "patches": patches})
        steps.append({"caption": "Why not S3 first? S3 has predecessors S1 and S2, so it is not in the ready set until both have run — any order starting with S3 is illegal. The ready set is the whole test.",
                      "patches": [{"id": "nS3", "set": {"tone": "warning"}}]})
        rows = [["#", "order"]] + [[str(j + 1), " ".join(o)] for j, o in enumerate(all_orders)]
        steps.append({"caption": f"All {len(all_orders)} topological orders of the graph, enumerated by always picking a ready statement: 8 legal execution orders for this program. Any run of the program follows exactly one of them.",
                      "patches": [{"id": "tb", "set": {"rows": rows}},
                                  {"id": "note", "set": {"text": f"{len(all_orders)} legal orders"}}]})
        return {"title": "Every legal run = one topological order (count them all)",
                "height": h, "intro": "The precedence graph S1→S3, S2→S3, S3→S5, S4→S5 has 8 topological orders. Watch one order being walked through the ready set, then the full list.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 3. GATE 1992: parbegin/parend program → graph ───────────────────────────
def pyq_1992():
    code_lines = PROG_1992.replace("\n", "; ").split("; ")
    code_lines = [l.strip() for l in PROG_1992.splitlines() if l.strip()]
    edges_sorted = sorted(EDGES_1992)

    def build(W):
        wide = W > 400
        cw = 218 if wide else 0
        if wide:
            gx = 24 + cw + 16
            els, pos, maxlv = graph_elements(NODES_1992, EDGES_1992, W, y0=70, rowH=56, r=15,
                                             x0=gx + 8, x1=W - 10)
            els.append({"id": "code", "type": "code", "x": 24, "y": 40, "w": cw, "lineH": 17,
                        "lines": code_lines, "current": 0, "size": 11})
        else:
            els, pos, maxlv = graph_elements(NODES_1992, EDGES_1992, W, y0=36 + len(code_lines) * 16 + 24,
                                             rowH=56, r=15)
            els.append({"id": "code", "type": "code", "x": 12, "y": 36, "w": W - 24, "lineH": 16,
                        "lines": code_lines, "current": 0, "size": 11})
        gy = (70 if wide else 36 + len(code_lines) * 16 + 24) + maxlv * 56 + 44
        els.append({"id": "note", "type": "text", "x": 24, "y": gy, "text": "", "size": 13 if wide else 12, "weight": "bold"})
        h = gy + 40
        steps = [{"caption": "Read the parbegin program top to bottom. S1 is a plain statement: it runs first. Then parbegin opens three branches that all become ready at once: 'S2; S4', 'S3; …', and 'S7'.",
                  "patches": [{"id": "nS1", "set": {"tone": "accent"}}]}]
        for k, (u, v) in enumerate(edges_sorted):
            why = ("S1 is the statement before parbegin, so it precedes the first statement of every branch."
                   if u == "S1" else
                   "inside a branch, each statement precedes the next one in that branch."
                   if v in ("S4", "S8", "S5", "S6") else
                   "the last statement of every branch precedes S9, which follows parend.")
            steps.append({"caption": f"Edge {u}→{v}: {why}", "patches": [edge_show((u, v))]})
        steps.append({"caption": f"Done: {len(EDGES_1992)} edges. Rule: the statement(s) before a parbegin point into the first statement of each branch; the last statement(s) of each branch point to whatever follows the parend. Branches never point into each other — they run concurrently. (GATE 1992-b-12-a.)",
                      "patches": [{"id": "note", "set": {"text": f"{len(EDGES_1992)} edges, S9 last"}}]})
        return {"title": "GATE 1992: parbegin/parend program → precedence graph",
                "height": h, "intro": "The program S1; parbegin (S2;S4) / (S3; parbegin S5; (S6;S8) parend) / S7 parend; S9. Watch each structural rule add its edges to the graph.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 4. GATE 1995: cobegin + semaphores → graph ──────────────────────────────
def pyq_1995():
    branch_lines = []
    for br in BRANCHES_1995:
        branch_lines.append(" ".join(f"{o[0]}({o[1]})" if o[0] != "S" else o[1] for o in br))
    edges_sorted = sorted(EDGES_1995)

    def build(W):
        wide = W > 400
        cw = 200 if wide else 0
        if wide:
            els, pos, maxlv = graph_elements(NODES_1995, EDGES_1995, W, y0=70, rowH=54, r=14,
                                             x0=24, x1=W - cw - 40)
            els.append({"id": "code", "type": "code", "x": W - cw - 12, "y": 40, "w": cw, "lineH": 17,
                        "lines": branch_lines, "current": 0, "size": 10})
        else:
            els, pos, maxlv = graph_elements(NODES_1995, EDGES_1995, W, y0=240, rowH=50, r=13)
            els.append({"id": "code", "type": "code", "x": 12, "y": 36, "w": W - 24, "lineH": 16,
                        "lines": branch_lines, "current": 0, "size": 10})
        gy = (70 if wide else 240) + maxlv * (54 if wide else 50) + 40
        els.append({"id": "note", "type": "text", "x": 24, "y": gy, "text": "", "size": 13 if wide else 12, "weight": "bold"})
        h = gy + 40
        steps = [{"caption": "Nine cobegin branches synchronise with semaphores a…k, all initialised to 0. A P(x) can only pass after some other branch has run V(x) — that V→P pair IS a precedence edge.",
                  "patches": [{"id": "nS1", "set": {"tone": "accent"}}]}]
        for (u, v) in edges_sorted:
            steps.append({"caption": f"Edge {u}→{v}: {u} runs V on a semaphore that the branch containing {v} executes P on before {v}. So {v} cannot start before {u} finishes.",
                          "patches": [edge_show((u, v))]})
        steps.append({"caption": f"All {len(EDGES_1995)} edges come from V→P pairs on the same semaphore: S1→S2, S1→S3, S2→S4, S2→S5, S4→S7, S5→S7, S3→S6, S3→S8, S6→S8, S7→S9, S8→S9. S9 needs both S7 and S8. (GATE 1995-b-67.)",
                      "patches": [{"id": "note", "set": {"text": f"{len(EDGES_1995)} edges from V→P pairs"}}]})
        return {"title": "GATE 1995: cobegin with semaphores → precedence graph",
                "height": h, "intro": "Nine branches use P/V on semaphores a…k (all 0). Each V(x) by Si that gates a P(x) before Sj draws the edge Si→Sj. Watch all 11 edges appear.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 5. GATE 1996: fork/join → graph ─────────────────────────────────────────
def pyq_1996():
    lines = ["N = 2", "M = 2", "fork L3", "fork L4", "S1", "L1: join N", "S3",
             "L2: join M", "S5", "goto next", "L3: S2", "goto L1", "L4: S4", "goto L2", "next:"]
    sched = [("P2", "S2"), ("P2", "join N (N=1, P2 terminates)"), ("P3", "S4"),
             ("P3", "join M (M=1, P3 terminates)"), ("P1", "S1"), ("P1", "join N (N=0, survives)"),
             ("P1", "S3"), ("P1", "join M (M=0, survives)"), ("P1", "S5")]

    def build(W):
        wide = W > 400
        gy0 = 70 if wide else 36 + len(lines) * 15 + 76
        els, pos, maxlv = graph_elements(NODES_1996, EDGES_1996, W, y0=gy0, rowH=56, r=16,
                                         x0=24, x1=(W - 264 if wide else W - 24))
        if wide:
            els.append({"id": "code", "type": "code", "x": W - 232, "y": 40, "w": 220, "lineH": 17,
                        "lines": lines, "current": 0, "size": 11})
            els.append({"id": "ctr", "type": "box", "x": W - 232, "y": 40 + 15 * 17 + 16, "w": 100, "h": 34,
                        "label": "N = 2", "tone": "info", "mono": True, "size": 13})
            els.append({"id": "ctm", "type": "box", "x": W - 122, "y": 40 + 15 * 17 + 16, "w": 100, "h": 34,
                        "label": "M = 2", "tone": "info", "mono": True, "size": 13})
        else:
            cy = 36 + len(lines) * 15 + 12
            els.append({"id": "code", "type": "code", "x": 12, "y": 36, "w": W - 24, "lineH": 15,
                        "lines": lines, "current": 0, "size": 10})
            els.append({"id": "ctr", "type": "box", "x": 40, "y": cy, "w": 100, "h": 32,
                        "label": "N = 2", "tone": "info", "mono": True, "size": 12})
            els.append({"id": "ctm", "type": "box", "x": 180, "y": cy, "w": 100, "h": 32,
                        "label": "M = 2", "tone": "info", "mono": True, "size": 12})
        gy = gy0 + maxlv * 56 + 44
        els.append({"id": "note", "type": "text", "x": 24, "y": gy, "text": "", "size": 13 if wide else 12, "weight": "bold"})
        h = max(gy + 40, (40 + len(lines) * 17 + 90) if wide else gy + 40)
        steps = [{"caption": "P1 (the main process) sets N = M = 2, forks two children (P2 at L3, P3 at L4), then runs S1. fork L: the new process starts at L; the parent continues immediately.",
                  "patches": [{"id": "ctr", "set": {"label": "N = 2"}}, {"id": "ctm", "set": {"label": "M = 2"}}]}]
        for k, (who, desc) in enumerate(sched):
            patches = []
            if desc.startswith("S") and len(desc) <= 3:
                patches.append({"id": f"n{desc}", "set": {"tone": "accent"}})
            if "join N" in desc:
                patches.append({"id": "ctr", "set": {"label": "N = 1" if "N=1" in desc else "N = 0",
                                                      "tone": "warning" if "N=1" in desc else "success"}})
            if "join M" in desc:
                patches.append({"id": "ctm", "set": {"label": "M = 1" if "M=1" in desc else "M = 0",
                                                      "tone": "warning" if "M=1" in desc else "success"}})
            if k == 5:  # after S3
                patches += [edge_show(("S1", "S3")), edge_show(("S2", "S3"))]
            if k == 8:  # after S5
                patches += [edge_show(("S3", "S5")), edge_show(("S4", "S5")),
                            {"id": "nS3", "set": {"tone": "success"}}]
            cap = f"{who} runs: {desc}. join decrements the counter; if the new value is not 0 the process TERMINATES, if it is 0 it continues — so of the processes joining a counter, only the last survives."
            steps.append({"caption": cap[:400], "patches": patches})
        steps.append({"caption": "Happens-before in every possible run: S1→S3 and S2→S3 (S3 needs join N to reach 0, i.e. both S1's and S2's side), S3→S5 and S4→S5 (join M). Precedence graph: 4 edges. (GATE 1996-b-69.)",
                      "patches": [{"id": "note", "set": {"text": "edges: S1→S3, S2→S3, S3→S5, S4→S5"}}]})
        return {"title": "GATE 1996: fork/join program → precedence graph",
                "height": h, "intro": "N=M=2; two forks; S1; join N; S3; join M; S5. join decrements and TERMINATES the caller if the result is not 0 — only the last joiner of a counter survives.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 6. GATE 1998: graph → parbegin program ──────────────────────────────────
def pyq_1998():
    out_lines = ["S1", "parbegin", "  S3;", "  begin S2; S4 end", "parend", "S5"]

    def build(W):
        wide = W > 400
        els, pos, maxlv = graph_elements(NODES_1998, EDGES_1998, W, y0=70, rowH=58, r=16,
                                         x0=24, x1=(W - 234 if wide else W - 24))
        # transitive edges dashed
        for (u, v) in sorted(EDGES_1998 - TR_1998):
            els.append(dashed_copy(els, u, v))
        if wide:
            els.append({"id": "code", "type": "code", "x": W - 202, "y": 60, "w": 190, "lineH": 20,
                        "lines": [""] * len(out_lines), "current": 0, "size": 11})
        else:
            els.append({"id": "code", "type": "code", "x": 12, "y": 70 + maxlv * 58 + 40, "w": W - 24,
                        "lineH": 18, "lines": [""] * len(out_lines), "current": 0, "size": 11})
        note_y = 70 + maxlv * 58 + 44 if wide else 70 + maxlv * 58 + 40 + 6 * 18 + 20
        els.append({"id": "note", "type": "text", "x": 24, "y": note_y,
                    "text": "", "size": 13 if wide else 12, "weight": "bold"})
        h = note_y + 40
        steps = [{"caption": "Given graph: after S1, the statements S2, S3, S4 may start, but S4 also needs S2, and S5 needs S3 and S4 (the dashed arrows S1→S4, S1→S5 are implied — transitive).",
                  "patches": [edge_show((u, v)) for (u, v) in sorted(TR_1998)]}]
        for k, line in enumerate(out_lines):
            cap = (f"Write '{line}'. " +
                   ["S1 runs first.",
                    "parbegin opens two concurrent branches.",
                    "branch 1 is the single statement S3.",
                    "branch 2 is the sequence S2 then S4 — that gives the edge S2→S4.",
                    "parend closes the branches; both must finish before S5.",
                    "S5 last: it needs S3 and S4 (and hence S2)."][k])
            steps.append({"caption": cap[:400], "patches": [
                {"id": "code", "set": {"lines": out_lines[:k + 1] + [""] * (len(out_lines) - k - 1), "current": k}}]})
        steps.append({"caption": "The program S1; parbegin S3; begin S2; S4 end parend; S5 reproduces exactly the 5 covering edges of the graph. (GATE 1998-b-76-b.)",
                      "patches": [{"id": "note", "set": {"text": "S1; parbegin S3; begin S2; S4 end parend; S5"}}]})
        return {"title": "GATE 1998: precedence graph → parbegin/parend program",
                "height": h, "intro": "Convert the graph (S1→S2,S3,S4,S5; S2→S4; S4→S5; S3→S5) into a parbegin program. Dashed arrows are transitive and need no branch of their own.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 7. GATE 1994: sequential code with a loop → graph ───────────────────────
def pyq_1994():
    code_lines = ["S1: read n", "S2: i := 1", "S3: if i > n goto next", "S4: a(i) := i+1",
                  "S5: i := i+1", "S6: next: write a(i)"]
    draw_edges = [("S1", "S3"), ("S2", "S3"), ("S3", "S4"), ("S3", "S6"),
                  ("S4", "S5"), ("S5", "S6"), ("S5", "S3")]

    acyclic = set(draw_edges) - {("S5", "S3")}

    def build(W):
        wide = W > 400
        cw = 210 if wide else 0
        if wide:
            els, pos, maxlv = graph_elements(NODES_1994, acyclic, W, y0=70, rowH=58, r=15, x0=24, x1=W - cw - 52)
            els.append({"id": "code", "type": "code", "x": W - cw - 12, "y": 50, "w": cw, "lineH": 20,
                        "lines": code_lines, "current": 0, "size": 11})
        else:
            els, pos, maxlv = graph_elements(NODES_1994, acyclic, W, y0=190, rowH=52, r=14)
            els.append({"id": "code", "type": "code", "x": 12, "y": 36, "w": W - 24, "lineH": 17,
                        "lines": code_lines, "current": 0, "size": 10})
        els.append({"id": "eS5_S3", "type": "arrow", "from": "nS5", "to": "nS3", "head": "end",
                    "tone": "warning", "dashed": True, "hidden": True, "curve": 0.25})
        gy = (70 if wide else 190) + maxlv * (58 if wide else 52) + 42
        els.append({"id": "note", "type": "text", "x": 24, "y": gy, "text": "", "size": 13 if wide else 12, "weight": "bold"})
        h = gy + 40
        whys = ["S1 and S2 are independent — both must finish before S3 tests i.",
                "S2 likewise precedes S3 (and S4 needs S2's i := 1 — transitive).",
                "If i ≤ n the loop body S4 runs after the test S3.",
                "If i > n the goto jumps straight to S6 (the 'next' label).",
                "S4 computes, then S5 increments i.",
                "S6 writes a(i) after S5 — and after S3 when the loop exits.",
                "The loop: S5 sends control BACK to S3 — a cycle, drawn dashed-warning. parbegin/parend cannot express loops."]
        steps = [{"caption": "Sequential code becomes a graph by linking each statement to what may run directly after it. S1 (read n) and S2 (i := 1) are independent, so both point into S3.",
                  "patches": [{"id": "nS1", "set": {"tone": "accent"}}, {"id": "nS2", "set": {"tone": "accent"}}]}]
        for k, (u, v) in enumerate(draw_edges):
            patches = [edge_show((u, v))]
            if (u, v) == ("S5", "S3"):
                patches = [{"id": f"e{u}_{v}", "set": {"hidden": False, "tone": "warning", "dashed": True}}]
            steps.append({"caption": f"Edge {u}→{v}: {whys[k]}", "patches": patches})
        steps.append({"caption": "Ignoring the loop-back, the covering edges are S1→S3, S2→S3, S3→S4, S4→S5, S5→S6 — exactly 'parbegin S1; S2 parend; S3; S4; S5; S6'. So yes for one pass; a real loop needs the back edge, which parbegin/parend alone cannot express. (GATE 1994-b-49.)",
                      "patches": [{"id": "note", "set": {"text": "parbegin S1; S2 parend; S3; S4; S5; S6"}}]})
        return {"title": "GATE 1994: sequential loop code → graph, then parbegin",
                "height": h, "intro": "read n; i:=1; if i>n goto next; a(i):=i+1; i:=i+1; next: write a(i). Draw the edges, including the loop-back S5→S3, then convert to parbegin form.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 8. GATE 1993: enforce a graph with semaphores, one per edge ─────────────
def pyq_1993():
    edges_sorted = sorted(EDGES_1993)
    tr = L.transitive_reduction(NODES_1993, EDGES_1993)
    sems = {f"e{u}_{v}": 0 for (u, v) in sorted(tr)}

    def build(W):
        wide = W > 400
        els, pos, maxlv = graph_elements(NODES_1993, EDGES_1993, W, y0=64, rowH=56, r=14,
                                         x0=24, x1=(242 if wide else W - 24))
        tx = 270 if wide else 24
        ty = 64 if wide else 64 + maxlv * 56 + 36
        rows = [["edge", "sem", "init", "P before", "V after"]] + [["", "", "", "", ""] for _ in edges_sorted]
        els.append({"id": "tb", "type": "table", "x": tx, "y": ty, "cellW": 70 if wide else 60, "cellH": 24,
                    "rows": rows, "header": True, "mono": True})
        gy = ty + (len(edges_sorted) + 1) * 24 + 16
        els.append({"id": "note", "type": "text", "x": tx, "y": gy, "text": "", "size": 13 if wide else 12, "weight": "bold"})
        h = gy + 40 if wide else gy + 40
        steps = [{"caption": "To enforce the graph with semaphores: one semaphore per edge, every one initialised to 0. The successor statement runs P(sem) before itself; the predecessor runs V(sem) after itself.",
                  "patches": [edge_show(e) for e in edges_sorted[:1]]}]
        for k, (u, v) in enumerate(edges_sorted):
            sem = f"e{u}_{v}"
            rows = [["edge", "sem", "init", "P before", "V after"]] + \
                   [[f"{a}→{b}", f"e{a}_{b}", "0", b, a] for (a, b) in edges_sorted[:k + 1]] + \
                   [["", "", "", "", ""] for _ in edges_sorted[k + 1:]]
            steps.append({"caption": f"Edge {u}→{v} gets semaphore {sem} = 0: {v} executes P({sem}) before running, {u} executes V({sem}) after running. Since it starts at 0, the first P blocks until the V — the edge is enforced.",
                          "patches": [edge_show((u, v)),
                                      {"id": "tb", "set": {"rows": rows, "highlight": [[k + 1, 0], [k + 1, 1]]}}]})
        steps.append({"caption": f"{len(edges_sorted)} edges, so {len(edges_sorted)} semaphores (the graph has no transitive edges to merge). This is the standard construction: minimum = number of edges in the transitive reduction. (GATE 1993-ii-c-22.)",
                      "patches": [{"id": "tb", "set": {"rows": [["edge", "sem", "init", "P before", "V after"]] + [[f"{a}→{b}", f"e{a}_{b}", "0", b, a] for (a, b) in edges_sorted]}},
                                  {"id": "note", "set": {"text": f"{len(edges_sorted)} semaphores, all init 0"}}]})
        return {"title": "GATE 1993: one semaphore per edge enforces the graph",
                "height": h, "intro": "Graph S1→S2, S1→S3, S2→S4, S2→S5, S3→S5, S6→S4, S6→S5. Assign one semaphore (init 0) per edge: P before the successor, V after the predecessor.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 9. GATE 1991: series-parallel test for parbegin-only programs ───────────
def sp_test():
    diamond_edges = DIAMOND[1]
    n_edges = {("a", "b"), ("c", "b"), ("c", "d")}

    def build(W):
        wide = W > 400
        # left: diamond (SP), right: N-graph (not SP)
        w1 = (W - 60) // 2 if wide else W - 24
        els1, pos1, ml1 = graph_elements(["S1", "S2", "S3", "S4"], diamond_edges, w1, y0=64, rowH=56, r=15, x0=24, x1=w1 - 24)
        off = w1 + 36 if wide else 0
        els2, pos2, ml2 = graph_elements(["a", "b", "c", "d"], n_edges, W,
                                         y0=(64 if wide else 64 + ml1 * 56 + 60), rowH=56, r=15,
                                         x0=(off + 24 if wide else 24), x1=(W - 24))
        els = els1 + els2
        els.append({"id": "t1", "type": "text", "x": 24, "y": 40, "text": "diamond: series-parallel?", "size": 12, "weight": "bold"})
        els.append({"id": "t2", "type": "text", "x": (w1 + 36 if wide else 24), "y": (40 if wide else 64 + ml1 * 56 + 36),
                    "text": "N-graph: series-parallel?", "size": 12, "weight": "bold"})
        gy = (64 + max(ml1, ml2) * 56 + 44) if wide else (64 + (ml1 + ml2) * 56 + 120)
        els.append({"id": "note", "type": "text", "x": 24, "y": gy, "text": "", "size": 13 if wide else 12, "weight": "bold"})
        h = gy + 40
        steps = [
            {"caption": "A graph can be written with parbegin/parend ALONE exactly when it is series-parallel: it must reduce to a single edge by repeatedly merging series pairs (one predecessor, one successor) and parallel duplicates. Test the diamond (left) and the N-shape (right).",
             "patches": []},
            {"caption": "Diamond, step 0: check degrees. S1 has out-degree 2 (S2, S3); S4 has in-degree 2; S2 and S3 each have exactly one predecessor and one successor — series-pair candidates.",
             "patches": [{"id": "eS1_S2", "set": {"tone": "info"}}, {"id": "eS1_S3", "set": {"tone": "info"}}]},
            {"caption": "Diamond, step 1: S2 has exactly one predecessor (S1) and one successor (S4) — a series pair. Merge it: the path S1→S2→S4 collapses to a single edge S1→S4.",
             "patches": [{"id": "nS2", "set": {"tone": "muted"}}, {"id": "eS1_S2", "set": {"hidden": True}},
                         {"id": "eS2_S4", "set": {"hidden": True}}]},
            {"caption": "Diamond, step 2: S3 is also a series pair (S1 in, S4 out). Merging it produces a second, identical edge S1→S4.",
             "patches": [{"id": "nS3", "set": {"tone": "muted"}}, {"id": "eS1_S3", "set": {"hidden": True}},
                         {"id": "eS3_S4", "set": {"hidden": True}}]},
            {"caption": "Diamond, step 3: two identical parallel edges S1→S4 merge into one. Only a single edge remains — the diamond IS series-parallel, so 'S1; parbegin S2; S3 parend; S4' expresses it with parbegin alone.",
             "patches": [{"id": "nS1", "set": {"tone": "success"}}, {"id": "nS4", "set": {"tone": "success"}}]},
            {"caption": "N-graph, step 1: look for a series pair. a has one in (none — it is a source) and one out; c has one in and TWO outs (b and d); b has two ins. No node except a and d has in-degree 1 AND out-degree 1.",
             "patches": [{"id": "ec_d", "set": {"tone": "warning"}}, {"id": "ec_b", "set": {"tone": "warning"}}]},
            {"caption": "N-graph, step 2: merge a into its successor and d into its predecessor. Still b has in-degree 2 (from the merged source and from c), c has out-degree 2 — no series pair, and no duplicate edges to merge. The reduction is stuck at 4 nodes.",
             "patches": [{"id": "na", "set": {"tone": "muted"}}, {"id": "nd", "set": {"tone": "muted"}},
                         {"id": "ea_b", "set": {"tone": "warning"}}]},
            {"caption": "N-graph result: NOT series-parallel. No parbegin/parend program without semaphores can express the N-shape — it is the classic non-nestable pattern. GATE 1991 answer: parbegin/parend alone works iff the graph is 'a series-parallel (properly nested) graph'.",
             "patches": [{"id": "note", "set": {"text": "diamond: YES · N-graph: NO"}},
                         {"id": "eS1_S2", "set": {"hidden": False, "tone": "success"}},
                         {"id": "eS1_S3", "set": {"hidden": False, "tone": "success"}},
                         {"id": "eS2_S4", "set": {"hidden": False, "tone": "success"}},
                         {"id": "eS3_S4", "set": {"hidden": False, "tone": "success"}},
                         {"id": "ea_b", "set": {"hidden": False, "tone": "danger"}},
                         {"id": "ec_b", "set": {"hidden": False, "tone": "danger"}},
                         {"id": "ec_d", "set": {"hidden": False, "tone": "danger"}}]},
        ]
        return {"title": "GATE 1991: which graphs can parbegin/parend alone express?",
                "height": h, "intro": "parbegin/parend alone can express exactly the series-parallel graphs. Watch the diamond reduce to one edge (yes) and the N-graph get stuck (no).",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 10. Minimum semaphores = transitive-reduction edges ─────────────────────
def sem_min():
    edges = EDGES_1998
    tr = TR_1998

    def build(W):
        wide = W > 400
        els, pos, maxlv = graph_elements(NODES_1998, edges, W, y0=70, rowH=58, r=16)
        for (u, v) in sorted(edges - tr):
            els.append(dashed_copy(els, u, v))
        gy = 70 + maxlv * 58 + 44
        els.append({"id": "note", "type": "text", "x": 24, "y": gy, "text": "", "size": 13 if wide else 12, "weight": "bold"})
        h = gy + 40
        steps = [{"caption": "A precedence graph may be drawn with every implied edge included. Here all 7 drawn edges are shown; watch which ones are covering edges and which are only implied.",
                  "patches": [edge_show(e) for e in sorted(edges)[:1]]}]
        for e in sorted(edges)[1:]:
            steps.append({"caption": f"Edge {e[0]}→{e[1]} drawn. Is it covering, or already implied by a longer path?",
                          "patches": [edge_show(e)]})
        for (u, v) in sorted(edges - tr):
            steps.append({"caption": f"{u}→{v} is transitive (a longer path already forces it), so it needs NO semaphore of its own — the successor's P can wait on the covering edge's semaphore instead.",
                          "patches": [{"id": f"e{u}_{v}", "set": {"hidden": True}}, {"id": f"t{u}_{v}", "set": {"tone": "muted"}}]})
        steps.append({"caption": f"Covering (transitive-reduction) edges: {len(tr)} — S1→S2, S1→S3, S2→S4, S3→S5, S4→S5. Minimum semaphores for the safe one-per-edge construction: {len(tr)}. Same-source edges can share one counting semaphore when the source signals once per edge (IT-2005-42 style).",
                      "patches": [{"id": "note", "set": {"text": f"min semaphores = {len(tr)} (TR edges)"}}]})
        return {"title": "Minimum semaphores = edges of the transitive reduction",
                "height": h, "intro": "7 drawn edges, but S1→S4 and S1→S5 are implied by longer paths. Only the 5 covering edges need a semaphore each.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 11. Walkthrough: semaphore-enforced diamond, one interleaving ───────────
def trace():
    nodes, edges = DIAMOND
    sems, procs = L.sem_program_for_graph(nodes, edges)
    order = ["S1", "S1", "S1", "S2", "S2", "S2", "S3", "S3", "S3", "S4", "S4", "S4"]
    st, steps = L.run_precedence(nodes, edges, order)
    assert st["out"] == "S1S2S3S4"
    sem_names = sorted(sems)
    code = {n: [("P(" + o[1] + ")" if o[0] == "P" else "V(" + o[1] + ")" if o[0] == "V" else "run " + o[1])
                for o in procs[n]] for n in nodes}

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        sw = min(140, (W - 2 * pad - (len(sem_names) - 1) * 8) // len(sem_names))
        els = []
        for k, name in enumerate(sem_names):
            x = pad + k * (sw + 8)
            els.append({"id": f"sem{k}", "type": "box", "x": x, "y": 40, "w": sw, "h": 36,
                        "label": f"{name}=0", "tone": "info", "size": 11, "mono": True})
            els.append({"id": f"q{k}", "type": "queue", "x": x, "y": 100, "cell": 34, "cap": 3,
                        "items": [], "label": "wait", "mono": True})
        top = 156
        cw = (W - 2 * pad - 3 * 8) / 4 if wide else W - 2 * pad
        for i, n in enumerate(nodes):
            els.append({"id": f"code{i}", "type": "code",
                        "x": pad + i * (cw + 8) if wide else pad,
                        "y": top if wide else top + i * (3 * 15 + 8),
                        "w": cw, "lineH": 17 if wide else 15, "lines": code[n], "current": 0, "size": 11})
        top += 3 * 17 + 14 if wide else 4 * (3 * 15 + 8)
        els.append({"id": "now", "type": "text", "x": pad, "y": top + 8, "text": "", "size": 13 if wide else 12, "weight": "bold"})
        els.append({"id": "out", "type": "text", "x": pad, "y": top + 34, "text": "output: ", "size": 14 if wide else 13, "mono": True})
        els.append({"id": "done", "type": "text", "x": pad, "y": top + 60, "text": "finished: ", "size": 13 if wide else 12, "mono": True})
        h = top + 100
        out_steps = []
        prev = None
        for (who, desc, s) in steps:
            patches = []
            for k, name in enumerate(sem_names):
                v = s["sem"][name].value
                q = s["sem"][name].queue
                tone = "danger" if v < 0 else ("accent" if (prev is None or s["sem"][name].value != prev["sem"][name].value or s["sem"][name].queue != prev["sem"][name].queue) else "info")
                patches.append({"id": f"sem{k}", "set": {"label": f"{name}={v}", "tone": tone}})
                patches.append({"id": f"q{k}", "set": {"items": list(q), "highlight": [len(q) - 1] if q else []}})
            patches.append({"id": "now", "set": {"text": f"{who}: {desc}"}})
            patches.append({"id": "out", "set": {"text": f"output: {s['out']}"}})
            patches.append({"id": "done", "set": {"text": f"finished: {' '.join(s['done_order'])}"}})
            for i, n in enumerate(nodes):
                patches.append({"id": f"code{i}", "set": {"current": min(s["pc"][n], len(code[n]) - 1)}})
            cap = f"{who} executes {desc}. " + (
                "The semaphore went negative, so the caller blocks in the wait queue." if "blocks" in desc else
                ("The queue head is woken." if "wakes" in desc else "The edge's semaphore allows it through." if desc.startswith(("P", "run")) else ""))
            out_steps.append({"caption": (cap + f" Output so far: {s['out'] or '—'}.")[:400], "patches": patches})
            prev = s
        out_steps.append({"caption": "The diamond ran as S1, S2, S3, S4: every edge's semaphore was P'd before the successor and V'd after the predecessor. The other legal order S1, S3, S2, S4 is equally possible — that is what concurrency means.",
                          "patches": [{"id": "now", "set": {"text": "done: S1 S2 S3 S4"}}]})
        return {"title": "Enforcing the diamond S1→{S2,S3}→S4 with 4 semaphores",
                "height": h, "intro": "Four semaphores eS1_S2, eS1_S3, eS2_S4, eS3_S4, all 0. Walk one interleaving: watch each P block or pass and each V wake the waiter.",
                "elements": els, "steps": out_steps}

    return responsive(build)


# ── 12. Possible outputs of a concurrent program ────────────────────────────
def outputs():
    stmts = {"A": ("print", "a"), "B": ("print", "b"), "C": ("print", "c")}
    edges = {("A", "C")}
    outs, _, _ = L.explore_dag(stmts, edges, {})
    outs = sorted(outs)
    assert outs == ["abc", "acb", "bac"]

    def build(W):
        wide = W > 400
        els, pos, maxlv = graph_elements(["A", "B", "C"], edges, W, y0=64, rowH=60, r=18)
        for e in sorted(edges):
            els.append({"id": f"s{e[0]}{e[1]}", "type": "arrow", "from": f"n{e[0]}", "to": f"n{e[1]}",
                        "head": "end", "tone": "info"})
        ty = 64 + maxlv * 60 + 40
        rows = [["run", "output"]] + [["", ""] for _ in outs]
        els.append({"id": "tb", "type": "table", "x": 24, "y": ty, "cellW": 110 if wide else 96, "cellH": 26,
                    "rows": rows, "header": True, "mono": True})
        els.append({"id": "note", "type": "text", "x": 24, "y": ty + 4 * 26 + 18, "text": "",
                    "size": 13 if wide else 12, "weight": "bold"})
        h = ty + 4 * 26 + 50
        steps = [{"caption": "Three statements print a, b, c. The only constraint is A before C (edge A→C). B is free — it may run before A, between A and C, or after C. Enumerate the interleavings that respect the graph.",
                  "patches": []}]
        seqs = [["A", "B", "C"], ["A", "C", "B"], ["B", "A", "C"]]
        for k, (seq, out) in enumerate(zip(seqs, outs)):
            rows = [["run", "output"]] + [[" ".join(seqs[j]), outs[j]] for j in range(k + 1)] + [["", ""] for _ in outs[k + 1:]]
            steps.append({"caption": f"Legal order {' → '.join(seq)} prints '{out}'. Every arrow is respected, so this run is possible.",
                          "patches": [{"id": "tb", "set": {"rows": rows, "highlight": [[k + 1, 1]]}}]})
        for bad in (["C", "A", "B"], ["C", "B", "A"], ["B", "C", "A"]):
            steps.append({"caption": f"Order {' → '.join(bad)} is IMPOSSIBLE: C runs before A, violating the edge A→C. Any run of the program must respect every arrow, so this output can never appear.",
                          "patches": [{"id": f"n{bad[0]}", "set": {"tone": "danger"}}]})
        steps.append({"caption": "Orders with C before A violate the edge A→C and can never happen. Exactly 3 outputs are possible: abc, acb, bac. Counting possible outputs = counting topological orders when statements are atomic.",
                      "patches": [{"id": "tb", "set": {"rows": [["run", "output"]] + [[" ".join(s), o] for s, o in zip(seqs, outs)]}},
                                  {"id": "note", "set": {"text": "3 possible outputs"}}]})
        return {"title": "Counting the possible outputs of a concurrent program",
                "height": h, "intro": "A prints a, B prints b, C prints c, with only A→C constrained. All interleavings give exactly 3 outputs.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 13. Possible final values of a shared variable ──────────────────────────
def values():
    outs_c, finals_c, _ = L.explore_dag({"A": ("rmw", "x", 1), "B": ("rmw", "x", 1)}, set(), {"x": 0})
    outs_s, finals_s, _ = L.explore_dag({"A": ("rmw", "x", 1), "B": ("rmw", "x", 1)}, {("A", "B")}, {"x": 0})
    assert sorted(finals_c) == [(1,), (2,)] and finals_s == {(2,)}

    def build(W):
        wide = W > 400
        els = [
            {"id": "code", "type": "code", "x": 24, "y": 40, "w": (W - 56) if wide else W - 24, "lineH": 18,
             "lines": ["x = 0", "A: x = x + 1   (read x, then write x+1)", "B: x = x + 1   (read x, then write x+1)"],
             "current": 0, "size": 12},
            {"id": "ch", "type": "chart", "x": 24, "y": 130, "w": W - 48, "h": 150,
             "bars": [{"label": "A then B", "value": 2}, {"label": "A,B overlap", "value": 1}],
             "max": 2, "label": "possible final x"},
            {"id": "note", "type": "text", "x": 24, "y": 310, "text": "", "size": 13 if wide else 12, "weight": "bold"},
            {"id": "trace", "type": "text", "x": 24, "y": 336, "text": "", "size": 12 if wide else 11, "mono": True},
        ]
        h = 376
        steps = [
            {"caption": "x starts at 0. Both A and B do 'x = x + 1', which is really two atomic steps: read x, then write x+1. With no precedence edge between A and B, their steps can interleave.",
             "patches": [{"id": "code", "set": {"current": 1}}]},
            {"caption": "Interleaving 1, step 1: A reads x = 0.",
             "patches": [{"id": "trace", "set": {"text": "A: read x = 0"}}]},
            {"caption": "Interleaving 1, step 2: A writes x = 1. Then B reads x = 1 and writes x = 2. Final x = 2 — no update lost.",
             "patches": [{"id": "trace", "set": {"text": "A: write x=1 · B: read 1 · B: write x=2"}},
                         {"id": "ch", "set": {"bars": [{"label": "A then B", "value": 2, "tone": "success"}, {"label": "A,B overlap", "value": 0}]}}]},
            {"caption": "Interleaving 2 (the race), step 1: A reads x = 0.",
             "patches": [{"id": "trace", "set": {"text": "A: read x = 0"}}]},
            {"caption": "Interleaving 2, step 2: B ALSO reads x = 0 — A has not written yet.",
             "patches": [{"id": "trace", "set": {"text": "A: read 0 · B: read 0"}}]},
            {"caption": "Interleaving 2, step 3: A writes 1, then B writes 1 — both computed 0+1. One increment is LOST; final x = 1.",
             "patches": [{"id": "trace", "set": {"text": "A: write 1 · B: write 1 -> x=1"}},
                         {"id": "ch", "set": {"bars": [{"label": "A then B", "value": 2, "tone": "info"}, {"label": "A,B overlap", "value": 1, "tone": "danger"}]}}]},
            {"caption": "With an edge A→B (forcing order) only x = 2 is possible: a precedence edge removes the race by serialising the two statements.",
             "patches": [{"id": "trace", "set": {"text": "with A→B: only x = 2"}}]},
            {"caption": "So with no edge between A and B the final value can be 1 or 2 — two possible values. Possible final values = explore every interleaving that respects the graph and collect the results.",
             "patches": [{"id": "note", "set": {"text": "possible finals: {1, 2}; with A→B: {2}"}}]},
        ]
        return {"title": "Possible final values of a shared variable (lost update)",
                "height": h, "intro": "x = 0; A and B each run x = x+1 concurrently. The read and write are separate steps, so a lost update can make the final value 1 instead of 2.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 14. Bernstein's conditions: which pairs may run concurrently ────────────
def bernstein():
    stmts = [("S1", {"x"}, {"y"}), ("S2", {"z"}, {"w"}), ("S3", {"x"}, {"x"})]
    # pairs
    pairs = []
    for i in range(3):
        for j in range(i + 1, 3):
            n1, r1, w1 = stmts[i]
            n2, r2, w2 = stmts[j]
            ok = L.bernstein_ok(r1, w1, r2, w2)
            pairs.append((n1, n2, ok))

    def build(W):
        wide = W > 400
        rows = [["stmt", "reads I", "writes W"]] + [[n, " ".join(sorted(r)) or "∅", " ".join(sorted(w)) or "∅"] for n, r, w in stmts]
        els = [{"id": "tb", "type": "table", "x": 24, "y": 44, "cellW": 90 if wide else 80, "cellH": 26,
                "rows": rows, "header": True, "mono": True}]
        gx, gy = 24, 44 + 4 * 26 + 24
        names = [s[0] for s in stmts]
        for i, n in enumerate(names):
            els.append({"id": f"gh{i}", "type": "text", "x": gx + 70 + i * 76, "y": gy - 8, "text": n, "size": 12, "anchor": "middle", "mono": True})
            els.append({"id": f"gv{i}", "type": "text", "x": gx - 8, "y": gy + 26 + i * 34 + 12, "text": n, "size": 12, "anchor": "end", "mono": True})
            for j in range(3):
                els.append({"id": f"c{i}{j}", "type": "box", "x": gx + 62 + j * 76, "y": gy + 26 + i * 34,
                            "w": 62, "h": 26, "label": "", "tone": "muted"})
        note_y = gy + 26 + 3 * 34 + 20
        els.append({"id": "note", "type": "text", "x": 24, "y": note_y, "text": "", "size": 13 if wide else 12, "weight": "bold"})
        h = note_y + 40
        steps = [{"caption": "Bernstein's conditions: two statements may run concurrently (in any order, safely) iff I1∩W2 = ∅, W1∩I2 = ∅ and W1∩W2 = ∅ — neither reads what the other writes, and they never write the same variable.",
                  "patches": []}]
        for i, (n, r, w) in enumerate(stmts):
            steps.append({"caption": f"{n}: reads I={{{', '.join(sorted(r))}}}, writes W={{{', '.join(sorted(w))}}}.",
                          "patches": [{"id": "tb", "set": {"highlight": [[i + 1, 0], [i + 1, 1], [i + 1, 2]]}}]})
        k = 0
        for (n1, n2, ok) in pairs:
            i, j = names.index(n1), names.index(n2)
            lab = "yes" if ok else "NO"
            tone = "success" if ok else "danger"
            why = ("their read/write sets are disjoint" if ok else
                   "they share variable x in a read/write or write/write conflict")
            steps.append({"caption": f"Pair {n1},{n2}: {lab} — {why}.",
                          "patches": [{"id": f"c{i}{j}", "set": {"label": lab, "tone": tone}},
                                      {"id": f"c{j}{i}", "set": {"label": lab, "tone": tone}}]})
            k += 1
        steps.append({"caption": "S1(y written) vs S2(reads y): conflict — S2 must not read y while S1 writes it. S1 vs S3 and S2 vs S3 conflict on x. Only pairs with disjoint access sets may run in parallel; the precedence graph's missing edges are exactly where Bernstein allows concurrency.",
                      "patches": [{"id": "note", "set": {"text": "concurrent iff Bernstein's 3 conditions hold"}}]})
        return {"title": "Bernstein's conditions: which statement pairs may overlap",
                "height": h, "intro": "S1 reads x writes y; S2 reads y writes z; S3 reads x writes x. Fill the pair grid: green = may run concurrently, red = conflict.",
                "elements": els, "steps": steps}

    return responsive(build)


SCENES = {
    "os-precedence-graphs-basics": basics,
    "os-precedence-graphs-orders": orders,
    "os-precedence-graphs-pyq-1992": pyq_1992,
    "os-precedence-graphs-pyq-1995": pyq_1995,
    "os-precedence-graphs-pyq-1996": pyq_1996,
    "os-precedence-graphs-pyq-1998": pyq_1998,
    "os-precedence-graphs-pyq-1994": pyq_1994,
    "os-precedence-graphs-pyq-1993": pyq_1993,
    "os-precedence-graphs-1991": sp_test,
    "os-precedence-graphs-sem-min": sem_min,
    "os-precedence-graphs-trace": trace,
    "os-precedence-graphs-outputs": outputs,
    "os-precedence-graphs-values": values,
    "os-precedence-graphs-bernstein": bernstein,
}

if __name__ == "__main__":
    for name, fn in SCENES.items():
        spec = fn()
        assert 8 <= len(spec["steps"]) <= 25, (name, len(spec["steps"]))
        assert all(len(s["caption"]) <= 400 for s in spec["steps"]), name
        print(save_viz(name, spec))
