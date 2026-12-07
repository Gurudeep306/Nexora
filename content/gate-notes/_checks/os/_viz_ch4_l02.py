"""Scenes for OS Chapter 4, Lesson 2 (the Banker's algorithm and deadlock detection),
generated from oslib_c4_02.

    python3 content/gate-notes/_checks/os/_viz_ch4_l02.py --write   # regenerate
    python3 content/gate-notes/_checks/os/_viz_ch4_l02.py           # check they are current

Every scene name starts with "os-bankers-algorithm-" (parallel writers use other
prefixes). All scenes are built twice (wide 640 / narrow 340) with _vizkit.responsive.

Layout notes (viz-audit rules): on the wide canvas every text is >= 16 units
(titles 18), so on-screen px >= 15; tables are drawn as `grid` (cell 36+ gives
16-unit cell text), the safe-sequence strip is a one-row grid, and charts are
plain labelled boxes — `table`/`queue`/`chart` hard-code 12-14 unit labels that
the audit rejects.
"""
import sys
import pathlib

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from oslib_c4_02 import (make_state, need, safety, request, detection,  # noqa: E402
                        rag_state, rag_deadlocked, rag_safe_sequence, rag_abort_frees, wait_for)
from schedlib import save_viz  # noqa: E402
from _vizkit import responsive  # noqa: E402

# ── The running example RE: 5 processes, 3 resource types ───────────────────
RE_PROCS = ["P0", "P1", "P2", "P3", "P4"]
RE_RES = ["A", "B", "C"]
RE_TOTAL = [10, 6, 8]
RE_ALLOC = {"P0": [1, 0, 2], "P1": [2, 1, 0], "P2": [2, 2, 0], "P3": [1, 1, 1], "P4": [0, 1, 2]}
RE_MAX = {"P0": [5, 2, 4], "P1": [4, 3, 2], "P2": [3, 4, 2], "P3": [4, 2, 3], "P4": [2, 4, 5]}
RE = make_state(RE_PROCS, RE_RES, RE_TOTAL, RE_ALLOC, RE_MAX)

# ── The unsafe example UN: 4 processes, 2 resource types ────────────────────
UN = make_state(["P0", "P1", "P2", "P3"], ["A", "B"], [7, 6],
                {"P0": [1, 1], "P1": [1, 1], "P2": [2, 2], "P3": [2, 1]},
                {"P0": [2, 2], "P1": [3, 2], "P2": [6, 4], "P3": [6, 3]})

# ── The detection example DE: 4 processes, 3 resource types ─────────────────
DE = make_state(["P0", "P1", "P2", "P3"], ["A", "B", "C"], [4, 3, 3],
                {"P0": [1, 1, 0], "P1": [2, 0, 1], "P2": [0, 1, 1], "P3": [1, 0, 0]},
                {"P0": [3, 1, 1], "P1": [3, 2, 1], "P2": [3, 2, 2], "P3": [1, 1, 1]})


def vec(v):
    return "(" + ", ".join(str(x) for x in v) + ")"


def matrix_rows(st, mat):
    rows = [["Proc"] + list(st["res"])]
    for p in st["procs"]:
        rows.append([p] + [str(v) for v in mat[p]])
    return rows


def std_frame(W, st, title, intro, with_max=False):
    """Common elements for a Banker's table scene (alloc [+ max] + need grids,
    Available/Work boxes, status line, safe-sequence grid, note line)."""
    wide = W > 400
    pad = 20 if wide else 14
    nres = len(st["res"])
    nproc = len(st["procs"])
    n_tab = 3 if with_max else 2
    rowsn = nproc + 1
    ncols = nres + 1
    TS, LS, SS = (18, 16, 16) if wide else (16, 15, 14)   # title / label / status sizes
    if wide:
        tw = (W - 2 * pad - (n_tab - 1) * 14) / n_tab
        cell = min(tw / ncols, 84)
        xs = [pad + i * (tw + 14) + (tw - ncols * cell) / 2 for i in range(n_tab)]
        tys = [100] * n_tab
        status_y = 100 + rowsn * cell + 12
    else:
        # Phones: two tables per row (a third goes under the first), so the
        # figure stays short enough to be drawn at full size.
        tw = (W - 2 * pad - 12) / 2
        cell = min(tw / ncols, 40)
        xs = [pad + (k % 2) * (tw + 12) for k in range(n_tab)]
        tys = [140 + (k // 2) * (rowsn * cell + 30) for k in range(n_tab)]  # under the two-line title and the boxes
        status_y = tys[-1] + rowsn * cell + 22
    els = [
        {"id": "title", "type": "text", "x": pad, "y": 26 if wide else 24, "text": title, "size": TS, "weight": "bold"},
        {"id": "avail", "type": "box", "x": pad, "y": 40 if wide else 70, "w": 180 if wide else (W - 2 * pad - 10) / 2, "h": 40, "label": "Avail " + vec(st["available"]), "tone": "info", "fill": "info", "size": LS if wide else 13, "mono": True},
        {"id": "work", "type": "box", "x": pad + (192 if wide else (W - 2 * pad - 10) / 2 + 10), "y": 40 if wide else 70, "w": 180 if wide else (W - 2 * pad - 10) / 2, "h": 40, "label": "Work " + vec(st["available"]), "tone": "muted", "fill": "none", "size": LS if wide else 13, "mono": True},
        {"id": "status", "type": "text", "x": pad, "y": status_y, "text": "", "size": SS},
    ]
    tabs = [("t_alloc", st["alloc"], "Allocation"), ("t_need", need(st), "Need")]
    if with_max:
        tabs = [("t_alloc", st["alloc"], "Allocation"), ("t_max", st["maxd"], "Max"), ("t_need", need(st), "Need")]
    for k, (eid, mat, lab) in enumerate(tabs):
        els.append({"id": "lab_" + eid, "type": "text", "x": xs[k], "y": tys[k] - 9, "text": lab, "size": 14 if wide else LS, "tone": "muted"})
        els.append({"id": eid, "type": "grid", "x": xs[k], "y": tys[k], "rows": rowsn, "cols": ncols,
                    "cell": cell, "values": matrix_rows(st, mat), "mono": True})
    qy = status_y + 30
    els.append({"id": "seq", "type": "grid", "x": pad, "y": qy, "rows": 1, "cols": nproc,
                "cell": 56 if wide else 46, "values": [], "mono": True})
    els.append({"id": "note", "type": "text", "x": pad, "y": qy + (62 if wide else 56), "text": "", "size": SS, "tone": "muted"})
    return {"title": title, "intro": intro, "height": qy + (104 if wide else 96), "elements": els, "steps": []}


def need_hl(st, work, exclude=()):
    nd = need(st)
    cells = []
    for i, p in enumerate(st["procs"]):
        if p in exclude:
            continue
        if all(nd[p][j] <= work[j] for j in range(len(st["res"]))):
            cells += [[i + 1, j + 1] for j in range(len(st["res"]))]
    return cells


def safety_steps(st, tr):
    """Two steps per pass: scan (highlight candidates) then pick (release)."""
    out, seq = [], []
    nd = need(st)
    for t in tr:
        if t["picked"] is None:
            if t["note"].startswith("stuck"):
                stuck = [q for q in st["procs"] if q not in seq]
                for q in stuck:
                    out.append({"caption": q + " cannot run: its Need " + vec(nd[q]) + " does not fit in Work " + vec(t["work"]) + " (some resource is exhausted).",
                                "patches": [{"id": "t_need", "set": {"highlight": [[st["procs"].index(q) + 1, j + 1] for j in range(len(st["res"]))]}},
                                            {"id": "status", "set": {"text": q + " blocked: needs " + vec(nd[q]) + " > Work", "tone": "danger"}}]})
                out.append({"caption": "No unfinished process has Need ≤ Work " + vec(t["work"]) + ". The scan fails, so no safe sequence exists: the state is UNSAFE.",
                            "patches": [{"id": "status", "set": {"text": "UNSAFE: no process can run", "tone": "danger"}},
                                        {"id": "work", "set": {"tone": "danger", "fill": "danger"}}]})
            else:
                out.append({"caption": "Every process can now finish in the order " + " → ".join(seq) + ". Work has grown to " + vec(t["work"]) + " (all resources), so the state is SAFE: this is a safe sequence.",
                            "patches": [{"id": "status", "set": {"text": "SAFE: " + " → ".join(seq), "tone": "success"}},
                                        {"id": "work", "set": {"tone": "success", "fill": "success"}},
                                        {"id": "seq", "set": {"values": [list(seq)]}}]})
            continue
        p = t["picked"]
        cands = t["candidates"]
        notfit = [q for q in st["procs"] if q not in cands and q not in seq]
        out.append({"caption": "Pass " + str(t["pass"]) + ": with Work = " + vec(t["work"]) + ", the processes whose Need fits are " + (", ".join(cands) if cands else "none") + (". Not yet: " + ", ".join(notfit) + "." if notfit else "."),
                    "patches": [{"id": "t_need", "set": {"highlight": need_hl(st, t["work"], exclude=seq)}},
                                {"id": "status", "set": {"text": "Work " + vec(t["work"]) + " — scanning…", "tone": "accent"}}]})
        seq.append(p)
        rel = st["alloc"][p]
        newwork = [a + b for a, b in zip(t["work"], rel)]
        out.append({"caption": p + "'s Need " + vec(nd[p]) + " ≤ Work " + vec(t["work"]) + ", so " + p + " can run to completion and release its allocation " + vec(rel) + ". Work becomes " + vec(newwork) + ".",
                    "patches": [{"id": "t_need", "set": {"highlight": [[st["procs"].index(p) + 1, j + 1] for j in range(len(st["res"]))]}},
                                {"id": "work", "set": {"label": "Work " + vec(newwork), "tone": "accent", "fill": "accent"}},
                                {"id": "seq", "set": {"values": [list(seq)]}},
                                {"id": "status", "set": {"text": p + " picked, releases " + vec(rel), "tone": "accent"}}]})
    return out


def _mk(build, steps, W):
    spec = build(W)
    spec["steps"] = steps()
    return spec


# ── 1. The four tables and Need = Max − Allocation ────────────────────────────
def scene_tables():
    st = RE
    nd = need(st)

    def build(W):
        wide = W > 400
        pad = 20 if wide else 14
        n_tab = 3
        rowsn = len(st["procs"]) + 1
        ncols = 4
        TS, LS, SS = (18, 16, 16) if wide else (16, 15, 14)
        if wide:
            tw = (W - 2 * pad - 2 * 14) / 3
            cell = tw / ncols
            xs = [pad + i * (tw + 14) for i in range(3)]
            tys = [108] * 3
            status_y = 108 + rowsn * cell + 16
        else:
            tw = (W - 2 * pad - 12) / 2
            cell = min(tw / ncols, 40)
            xs = [pad + (k % 2) * (tw + 12) for k in range(3)]
            tys = [140 + (k // 2) * (rowsn * cell + 30) for k in range(3)]  # two tables per row on phones
            status_y = tys[-1] + rowsn * cell + 22
        els = [
            {"id": "title", "type": "text", "x": pad, "y": 26 if wide else 24, "text": "The Banker's tables: Allocation, Max, Available, Need", "size": TS, "weight": "bold"},
            {"id": "avail", "type": "box", "x": pad, "y": 40 if wide else 70, "w": 180 if wide else (W - 2 * pad - 10) / 2, "h": 40, "label": "Total " + vec(RE_TOTAL), "tone": "muted", "size": LS if wide else 13, "mono": True},
            {"id": "avail2", "type": "box", "x": pad + (192 if wide else (W - 2 * pad - 10) / 2 + 10), "y": 40 if wide else 70, "w": 180 if wide else (W - 2 * pad - 10) / 2, "h": 40, "label": "Available " + vec(st["available"]), "tone": "info", "fill": "info", "size": LS if wide else 13, "mono": True},
            {"id": "status", "type": "text", "x": pad, "y": status_y, "text": "", "size": SS},
        ]
        tabs = [("t_alloc", st["alloc"], "Allocation"), ("t_max", st["maxd"], "Max"),
                ("t_need", {p: ["?"] * 3 for p in st["procs"]}, "Need")]
        for k, (eid, mat, lab) in enumerate(tabs):
            els.append({"id": "lab_" + eid, "type": "text", "x": xs[k], "y": tys[k] - 9, "text": lab, "size": 14 if wide else LS, "tone": "muted"})
            els.append({"id": eid, "type": "grid", "x": xs[k], "y": tys[k], "rows": rowsn, "cols": ncols,
                        "cell": cell, "values": matrix_rows(st, mat), "mono": True})
        els.append({"id": "note", "type": "text", "x": pad, "y": status_y + 32, "text": "", "size": SS, "tone": "muted"})
        return {"title": "The four tables of a Banker's state", "height": status_y + 76,
                "intro": "A system with 5 processes P0–P4 and 3 resource types A, B, C (10, 6 and 8 instances in total). The kernel keeps Allocation (what each process holds) and Max (what each declared it may ever need); Available = Total − all allocations, and Need = Max − Allocation is computed on the fly, never stored.",
                "elements": els, "steps": []}

    def steps():
        out = [{
            "caption": "Add up the Allocation column: A 1+2+2+1+0 = 6, B 0+1+2+1+1 = 5, C 2+0+0+1+2 = 5. So (6,5,5) instances are held in total.",
            "patches": [{"id": "t_alloc", "set": {"highlight": [[i + 1, j + 1] for i in range(5) for j in range(3)]}},
                        {"id": "status", "set": {"text": "Σ Allocation = (6, 5, 5)", "tone": "muted"}}],
        }, {
            "caption": "Available = Total − Σ Allocation = (10,6,8) − (6,5,5) = (4,1,3). These are the only free instances; every request must be paid from them.",
            "patches": [{"id": "status", "set": {"text": "Available = Total − allocations = (4,1,3)", "tone": "info"}}],
        }]
        for i, p in enumerate(RE["procs"]):
            rows = [["Proc"] + RE_RES]
            for k, q in enumerate(RE["procs"]):
                rows.append([q] + ([str(v) for v in nd[q]] if k <= i else ["?"] * 3))
            out.append({
                "caption": "Need[" + p + "] = Max − Allocation = " + vec(RE_MAX[p]) + " − " + vec(RE_ALLOC[p]) + " = " + vec(nd[p]) + ". This is all " + p + " can still ask for — a request beyond it is an error, not a wait.",
                "patches": [{"id": "t_need", "set": {"values": rows, "highlight": [[i + 1, j + 1] for j in range(4)]}},
                            {"id": "status", "set": {"text": "Need[" + p + "] = " + vec(nd[p]), "tone": "accent"}}],
            })
        out.append({
            "caption": "All four tables are now known: Allocation (held), Max (declared), Available (4,1,3) (free) and Need (still askable). The safety question is answered from Need and Available alone — Max is already baked into Need.",
            "patches": [{"id": "t_need", "set": {"values": matrix_rows(RE, nd)}},
                        {"id": "status", "set": {"text": "Need = Max − Allocation, row by row", "tone": "success"}},
                        {"id": "note", "set": {"text": "Need: P0 (4,2,2) P1 (2,2,2) P2 (1,2,2) P3 (3,1,2) P4 (2,3,3)"}}],
        })
        return out

    return responsive(lambda W: _mk(build, steps, W))


# ── 2. The safety algorithm, row by row, on RE ───────────────────────────────
def scene_safety():
    st = RE
    safe, seq, tr = safety(st)
    assert safe and seq == ["P3", "P0", "P1", "P2", "P4"]

    def build(W):
        return std_frame(W, st, "Safety algorithm on the running example",
                         "Available is (4,1,3). The algorithm asks: can some unfinished process run to completion with what is free? If yes, pretend it does and add its allocation back to Work; repeat. If all five finish, the state is safe.")

    def steps():
        return safety_steps(st, tr)

    return responsive(lambda W: _mk(build, steps, W))


# ── 3. An unsafe state ───────────────────────────────────────────────────────
def scene_unsafe():
    st = UN
    safe, seq, tr = safety(st)
    assert not safe and [t["picked"] for t in tr if t["picked"]] == ["P0", "P1"]

    def build(W):
        return std_frame(W, st, "An UNSAFE state: the scan gets stuck",
                         "4 processes, resources A and B with 7 and 6 instances. Available is (1,1). Two processes can run, but after them nobody's Need fits in Work — the state is unsafe: some future request sequence could deadlock.")

    def steps():
        out = [{
            "caption": "Σ Allocation = (1+1+2+2, 1+1+2+1) = (6,5), so Available = (7,6) − (6,5) = (1,1). Only one A and one B are free.",
            "patches": [{"id": "status", "set": {"text": "Available = (1,1) — very scarce", "tone": "info"}}],
        }]
        out += safety_steps(st, tr)
        return out

    return responsive(lambda W: _mk(build, steps, W))


# ── 4. The resource-request algorithm: granted ───────────────────────────────
def scene_request():
    st = RE
    r = request(st, "P1", [1, 0, 1])
    assert r["ok"] and r["safe_seq"] == ["P3", "P0", "P1", "P2", "P4"]
    trial = r["trial"]
    nd = need(st)

    def build(W):
        return std_frame(W, st, "The request algorithm: P1 asks (1,0,1)",
                         "P1 asks for 1 instance of A and 1 of C. The kernel runs two cheap checks — Request ≤ Need, Request ≤ Available — then pretends to grant and re-runs the safety algorithm. Only if the trial state is safe is the request granted for real.")

    def steps():
        out = [{
            "caption": "P1 sends Request = (1, 0, 1). Check 1: is Request ≤ Need[P1] = " + vec(nd["P1"]) + "? Yes, (1,0,1) ≤ (2,2,2). A process may never ask for more than its declared maximum — that is a programming error and is rejected immediately.",
            "patches": [{"id": "status", "set": {"text": "check 1: (1,0,1) ≤ Need OK", "tone": "success"}}],
        }, {
            "caption": "Check 2: is Request ≤ Available = " + vec(st["available"]) + "? Yes. If it were not, P1 would simply wait — those instances do not exist yet.",
            "patches": [{"id": "status", "set": {"text": "check 2: (1,0,1) ≤ Available OK", "tone": "success"}}],
        }, {
            "caption": "Pretend to grant: Allocation[P1] += (1,0,1), Available −= (1,0,1) → (3,1,2). Now the real test — is the trial state safe?",
            "patches": [{"id": "t_alloc", "set": {"values": matrix_rows(trial, trial["alloc"]), "highlight": [[2, 1], [2, 3]]}},
                        {"id": "t_need", "set": {"values": matrix_rows(trial, need(trial))}},
                        {"id": "avail", "set": {"label": "Avail " + vec(trial["available"]), "tone": "warning", "fill": "warning"}},
                        {"id": "work", "set": {"label": "Work " + vec(trial["available"]), "tone": "muted"}},
                        {"id": "status", "set": {"text": "trial state: pretending P1 got it", "tone": "warning"}}],
        }]
        out += safety_steps(trial, r["trace"])
        out.append({
            "caption": "The trial state is safe (sequence P3 → P0 → P1 → P2 → P4), so the request is GRANTED for real: Available becomes (3,1,2) and P1 holds (3,1,1). Granting never risks deadlock, because a safe sequence still exists afterwards.",
            "patches": [{"id": "status", "set": {"text": "GRANTED — trial state safe", "tone": "success"}},
                        {"id": "avail", "set": {"tone": "success", "fill": "success"}},
                        {"id": "note", "set": {"text": "New: Avail (3,1,2), Alloc P1 (3,1,1), Need P1 (1,2,1)"}}],
        })
        return out

    return responsive(lambda W: _mk(build, steps, W))


# ── 5. A request that must be denied ─────────────────────────────────────────
def scene_deny():
    st = RE
    r = request(st, "P4", [1, 0, 2])
    assert not r["ok"] and r["stage"] == "unsafe"
    trial = r["trial"]
    nd = need(st)

    def build(W):
        return std_frame(W, st, "P4 requests (1,0,2): denied as unsafe",
                         "P4 asks for 1 of A and 2 of C. Request ≤ Need and Request ≤ Available both hold, so the kernel pretends to grant, re-runs safety, and must refuse. This is exactly GATE 1996's part (b).")

    def steps():
        out = [{
            "caption": "P4 sends Request = (1, 0, 2). Check 1: (1,0,2) ≤ Need[P4] = " + vec(nd["P4"]) + " — yes. Check 2: (1,0,2) ≤ Available = " + vec(st["available"]) + " — yes. Both cheap checks pass, so the kernel must look deeper.",
            "patches": [{"id": "status", "set": {"text": "checks 1 and 2 pass for (1,0,2)", "tone": "success"}}],
        }, {
            "caption": "Pretend to grant: Available would become (3,1,1), Allocation[P4] = (1,1,4), Need[P4] = (1,3,1). Now run the safety algorithm on this trial state.",
            "patches": [{"id": "t_alloc", "set": {"values": matrix_rows(trial, trial["alloc"])}},
                        {"id": "t_need", "set": {"values": matrix_rows(trial, need(trial))}},
                        {"id": "avail", "set": {"label": "Avail " + vec(trial["available"]), "tone": "warning", "fill": "warning"}},
                        {"id": "work", "set": {"label": "Work " + vec(trial["available"]), "tone": "warning", "fill": "warning"}},
                        {"id": "status", "set": {"text": "trial state after pretend-grant", "tone": "warning"}}],
        }]
        out += safety_steps(trial, r["trace"])
        out.append({
            "caption": "With Work = (3,1,1) no process's Need fits: P3 needs (3,1,2) — C is short; every other process needs more B than the 1 left. The trial state is UNSAFE, so the request is DENIED and P4 waits; the real tables are rolled back unchanged. An unsafe state is not deadlock, but it could lead to one — Banker's never enters it.",
            "patches": [{"id": "t_alloc", "set": {"values": matrix_rows(st, st["alloc"])}},
                        {"id": "t_need", "set": {"values": matrix_rows(st, nd)}},
                        {"id": "avail", "set": {"label": "Avail " + vec(st["available"]), "tone": "info", "fill": "info"}},
                        {"id": "work", "set": {"label": "Work " + vec(st["available"]), "tone": "muted"}},
                        {"id": "status", "set": {"text": "DENIED — trial unsafe; rolled back", "tone": "danger"}},
                        {"id": "note", "set": {"text": "P4 waits though the resources are free now"}}],
        })
        return out

    return responsive(lambda W: _mk(build, steps, W))


# ── 6. Deadlock detection (multiple instances) ───────────────────────────────
def scene_detect():
    st = DE
    dead, tr = detection(st)
    assert dead == ["P0", "P1", "P2"]
    nd = need(st)

    def build(W):
        return std_frame(W, st, "Deadlock detection: who can still finish?",
                         "Detection does not know Max — it uses each process's current outstanding request. 4 processes, resources A, B, C (4, 3, 3 total); Available is (0,1,1). A process can finish if its request fits in Work; finishing releases what it holds.")

    def steps():
        nd = need(st)
        out = [{
            "caption": "Σ Allocation = (4,2,2), so Available = (4,3,3) − (4,2,2) = (0,1,1). Work starts as Available.",
            "patches": [{"id": "status", "set": {"text": "Available = (0,1,1)", "tone": "info"}}],
        }, {
            "caption": "Work = (0,1,1). Scan the requests: P3 asks only for (0,1,1) — it fits. P0 needs (2,0,1) (A is short), P1 needs (1,2,0) (B is short), P2 needs (3,1,1) (A is short). Only P3 can run.",
            "patches": [{"id": "t_need", "set": {"highlight": [[4, 1], [4, 2], [4, 3]]}},
                        {"id": "status", "set": {"text": "only P3 fits Work (0,1,1)", "tone": "accent"}}],
        }, {
            "caption": "P3 finishes and releases its allocation (1,0,0). Work becomes (1,1,1).",
            "patches": [{"id": "work", "set": {"label": "Work (1, 1, 1)", "tone": "accent", "fill": "accent"}},
                        {"id": "seq", "set": {"values": [["P3"]]}},
                        {"id": "status", "set": {"text": "P3 finished, released (1,0,0)", "tone": "accent"}}],
        }, {
            "caption": "Scan again with Work = (1,1,1): does any unfinished process's request fit? Compare each Need against (1,1,1) one by one.",
            "patches": [{"id": "status", "set": {"text": "re-scan with Work (1,1,1)…", "tone": "warning"}}],
        }]
        for p in ["P0", "P1", "P2"]:
            out.append({
                "caption": p + " still cannot run: it needs " + vec(nd[p]) + " but Work is only (1,1,1) — some resource it wants is exhausted.",
                "patches": [{"id": "t_need", "set": {"highlight": [[st["procs"].index(p) + 1, j + 1] for j in range(3)]}},
                            {"id": "status", "set": {"text": p + " blocked: needs " + vec(nd[p]), "tone": "danger"}}],
            })
        out.append({
            "caption": "No unfinished process can proceed: P0, P1 and P2 are DEADLOCKED (P3 already finished). Detection runs whenever the system suspects deadlock — e.g. after a request has waited too long — and costs one scan of the tables. On the running example RE the same scan finds everyone can finish: no deadlock.",
            "patches": [{"id": "status", "set": {"text": "DEADLOCKED: P0, P1, P2", "tone": "danger"}},
                        {"id": "work", "set": {"tone": "danger", "fill": "danger"}},
                        {"id": "note", "set": {"text": "detection uses requests, not Max"}}],
        })
        return out

    return responsive(lambda W: _mk(build, steps, W))


# ── 7. RAG walkthrough: GATE 1994 ────────────────────────────────────────────
RAG94 = {"res": {"T1": 2, "T2": 3, "T3": 2},
         "assign": [("T1", "p1"), ("T1", "p0"), ("T2", "p1"), ("T2", "p2"), ("T2", "p3"), ("T3", "p0")],
         "claim": [("p1", "T1", 1), ("p3", "T1", 1), ("p0", "T2", 1), ("p3", "T2", 2), ("p0", "T3", 1), ("p2", "T3", 1)]}


def scene_rag():
    rag = RAG94
    dead, wf = rag_deadlocked(rag)
    safe, seq = rag_safe_sequence(rag)
    assert not dead and seq == ["p2", "p0", "p1", "p3"]

    def build(W):
        wide = W > 400
        pad = 20 if wide else 14
        res = list(rag["res"])
        procs = ["p0", "p1", "p2", "p3"]
        TS, LS, SS = (18, 16, 16) if wide else (16, 15, 14)
        rw = 150 if wide else 100
        gap = (W - 2 * pad - 3 * rw) / 2
        els = [
            {"id": "title", "type": "text", "x": pad, "y": 26 if wide else 24, "text": "GATE 1994: the resource-allocation graph, reduced", "size": TS, "weight": "bold"},
            {"id": "status", "type": "text", "x": pad, "y": 56 if wide else 72, "text": "", "size": SS},
        ]
        for i, r in enumerate(res):
            els.append({"id": "r_" + r, "type": "box", "x": pad + i * (rw + gap), "y": 80 if wide else 96, "w": rw, "h": 46,
                        "label": r + " (" + str(rag["res"][r]) + ")", "tone": "muted", "size": LS, "mono": True})
        py = 280 if wide else 300
        step = (W - 2 * pad - 60) / 3
        for i, p in enumerate(procs):
            els.append({"id": "p_" + p, "type": "circle", "cx": pad + 30 + i * step, "cy": py, "r": 20, "label": p, "tone": "muted", "size": LS})
        for r, p in rag["assign"]:
            els.append({"id": "a_" + r + "_" + p, "type": "arrow", "from": "r_" + r, "to": "p_" + p, "tone": "muted", "hidden": True, "head": "end"})
        for k, (p, r, n) in enumerate(rag["claim"]):
            els.append({"id": "c_%d" % k, "type": "arrow", "from": "p_" + p, "to": "r_" + r, "tone": "warning", "hidden": True, "head": "end",
                        "curve": 0.12 if k % 2 else -0.12})
        els.append({"id": "free", "type": "box", "x": pad, "y": py + 50, "w": 250 if wide else 220, "h": 40, "label": "free: T1 0, T2 0, T3 1", "tone": "info", "fill": "info", "size": LS, "mono": True})
        els.append({"id": "note", "type": "text", "x": pad, "y": py + 116, "text": "", "size": SS, "tone": "muted"})
        return {"title": "GATE 1994's RAG: not deadlocked, safe sequence p2 → p0 → p1 → p3",
                "height": py + 160,
                "intro": "Resources T1, T2, T3 with 2, 3, 2 instances (shown in brackets). Assignment edges (resource → process) show who holds an instance; claim edges (process → resource) show who is waiting. Free instances right now: T1 0, T2 0, T3 1.",
                "elements": els, "steps": []}

    def steps():
        out = [{"caption": "Assignment edges: T1 is fully held (by p1 and p0), T2 fully held (p1, p2, p3), T3 has one of two instances held (by p0). So free = T1 0, T2 0, T3 1.",
                "patches": [{"id": "a_" + r + "_" + p, "set": {"hidden": False}} for r, p in RAG94["assign"]] +
                           [{"id": "status", "set": {"text": "assignments in; free T1 0, T2 0, T3 1", "tone": "info"}}]},
               {"caption": "Claim (request) edges: p1→T1, p3→T1, p0→T2, p3→T2 (two units), p0→T3, p2→T3. A claim is blocking only when the resource has no free instance — p2's claim on T3 can be met right now, because T3 has 1 free.",
                "patches": [{"id": "c_%d" % k, "set": {"hidden": False}} for k in range(len(RAG94["claim"]))] +
                           [{"id": "status", "set": {"text": "claims in; p2 NOT blocked (T3 free)", "tone": "accent"}}]},
               {"caption": "Reduction rule for multiple instances: repeatedly let any process whose claims can ALL be met from the free instances run to completion; it releases its held instances. This is the detection algorithm drawn as a graph.",
                "patches": [{"id": "status", "set": {"text": "reduce: run whoever's claims fit", "tone": "info"}}]}]
        free = {"T1": 0, "T2": 0, "T3": 1}
        for p in ["p2", "p0", "p1", "p3"]:
            held = [r for r, q in RAG94["assign"] if q == p]
            for r in held:
                free[r] += 1
            fl = ", ".join(r + " " + str(free[r]) for r in RAG94["res"])
            out.append({"caption": p + "'s claims can now be satisfied, so it runs to completion and releases its instances (" + ", ".join(held) + "). Free is now " + fl + ".",
                        "patches": [{"id": "p_" + p, "set": {"tone": "success", "fill": "success"}},
                                    {"id": "free", "set": {"label": "free: " + fl}},
                                    {"id": "status", "set": {"text": p + " finishes, releases " + ", ".join(held), "tone": "success"}}]})
        out.append({"caption": "All four processes can finish in the order p2 → p0 → p1 → p3. The graph has cycles, but with multiple instances a cycle is not proof of deadlock — the reduction above is the proof: the system is NOT deadlocked, and the sequence is a safe sequence.",
                    "patches": [{"id": "status", "set": {"text": "NOT deadlocked — safe seq p2→p0→p1→p3", "tone": "success"}},
                                {"id": "note", "set": {"text": "answers 1994 (a) No and (b) p2 → p0 → p1 → p3"}}]})
        return out

    return responsive(lambda W: _mk(build, steps, W))


# ── 8. Recovery: termination (abort the cheapest victim) and rollback ────────
def scene_recovery():
    st = DE
    dead, _ = detection(st)
    assert dead == ["P0", "P1", "P2"]
    costs = {"P0": 4, "P1": 2, "P2": 1}

    def build(W):
        wide = W > 400
        pad = 20 if wide else 14
        TS, LS, SS = (18, 16, 16) if wide else (16, 15, 14)
        bw = 130 if wide else 96
        gap = (W - 2 * pad - 3 * bw) / 2
        els = [
            {"id": "title", "type": "text", "x": pad, "y": 26 if wide else 24, "text": "Recovery: abort the cheapest victim, or roll one back", "size": TS, "weight": "bold"},
            {"id": "status", "type": "text", "x": pad, "y": 56, "text": "", "size": SS},
            {"id": "lab", "type": "text", "x": pad, "y": 84, "text": "abort cost of each deadlocked process", "size": LS, "tone": "muted"},
        ]
        for i, p in enumerate(["P0", "P1", "P2"]):
            els.append({"id": "cost_" + p, "type": "box", "x": pad + i * (bw + gap), "y": 96, "w": bw, "h": 46,
                        "label": p + ": cost " + str(costs[p]), "tone": "muted", "size": LS, "mono": True})
        els.append({"id": "avail", "type": "box", "x": pad, "y": 176, "w": 200 if wide else 176, "h": 40, "label": "Avail " + vec(st["available"]), "tone": "info", "fill": "info", "size": LS if wide else 13, "mono": True})
        els.append({"id": "note", "type": "text", "x": pad, "y": 236 if wide else 232, "text": "", "size": SS, "tone": "muted"})
        return {"title": "Recovery from deadlock on the detection example",
                "height": 300 if wide else 320,
                "intro": "Detection found P0, P1, P2 deadlocked (P3 finished). Recovery by termination aborts one or more victims and takes back their resources. The victim is chosen by cost: aborting P2 costs 1, P1 costs 2, P0 costs 4.",
                "elements": els, "steps": []}

    def steps():
        return [
            {"caption": "Recap of detection: P0, P1, P2 are deadlocked (P3 finished earlier and released (1,0,0)). The kernel must now recover.",
             "patches": [{"id": "status", "set": {"text": "deadlocked: P0, P1, P2", "tone": "danger"}}]},
            {"caption": "Recovery by termination compares the abort cost of each victim: P0 costs 4, P1 costs 2, P2 costs 1.",
             "patches": [{"id": "status", "set": {"text": "victim costs: P0 4, P1 2, P2 1", "tone": "info"}}]},
            {"caption": "Pick the cheapest victim: P2 (cost 1). Aborting P2 kills it and releases everything it held: (0,1,1).",
             "patches": [{"id": "cost_P2", "set": {"tone": "accent", "fill": "accent"}},
                         {"id": "status", "set": {"text": "victim = P2 (cheapest, cost 1)", "tone": "warning"}}]},
            {"caption": "Available becomes (0,1,1) + (0,1,1) = (0,2,2). Re-run detection: P3's request (0,1,1) fits — P3 finishes and releases (1,0,0), Work = (1,2,2).",
             "patches": [{"id": "avail", "set": {"label": "Avail (0, 2, 2)", "tone": "warning", "fill": "warning"}},
                         {"id": "status", "set": {"text": "after abort: P3 can finish", "tone": "accent"}}]},
            {"caption": "P1's request (1,2,0) now fits Work (1,2,2): P1 finishes and releases (2,0,1), Work = (3,2,3).",
             "patches": [{"id": "status", "set": {"text": "P1 can finish (Work (3,2,3))", "tone": "accent"}}]},
            {"caption": "P0's request (2,0,1) fits Work (3,2,3): P0 finishes. Everyone can run — the deadlock is cleared by one cheap abort.",
             "patches": [{"id": "avail", "set": {"label": "Avail (0, 2, 2)", "tone": "success", "fill": "success"}},
                         {"id": "status", "set": {"text": "after aborting P2: no deadlock", "tone": "success"}}]},
            {"caption": "Rollback alternative: instead of killing a process, roll one back to a checkpoint. P1's checkpoint holds (1,0,1), so rolling P1 back releases (1,0,0): Available would become (1,1,1), which lets P3, then P0, then P1 finish. Rollback is gentler but needs checkpoints to exist.",
             "patches": [{"id": "avail", "set": {"label": "Avail (1, 1, 1)", "tone": "info", "fill": "info"}},
                         {"id": "status", "set": {"text": "rollback of P1 also frees system", "tone": "info"}}]},
            {"caption": "Both recovery routes work: abort the cheapest victim (termination, cost 1 here) or roll a process back to a checkpoint (rollback). Preemption — snatching a resource from a lower-priority holder — is the third route; it can starve, so victims must sometimes be chosen by priority, not only cost.",
             "patches": [{"id": "note", "set": {"text": "recovery: abort, preempt, or roll back"}}]},
        ]

    return responsive(lambda W: _mk(build, steps, W))


# ── PYQ walkthroughs ─────────────────────────────────────────────────────────
def pyq1996():
    """GATE 1996 B-70: Max/Alloc/Available for 3 procs, 3 resources."""
    st = make_state(["P0", "P1", "P2"], ["R0", "R1", "R2"], [4, 5, 5],
                    {"P0": [1, 0, 2], "P1": [0, 3, 1], "P2": [1, 0, 2]},
                    {"P0": [4, 1, 2], "P1": [1, 5, 1], "P2": [1, 2, 3]})
    assert st["available"] == [2, 2, 0]
    safe, seq, tr = safety(st)
    assert safe and seq == ["P1", "P2", "P0"]
    r = request(st, "P0", [0, 1, 0])
    assert not r["ok"] and r["stage"] == "unsafe"
    nd = need(st)

    def build(W):
        return std_frame(W, st, "GATE 1996: safe? and P0's request (0,1,0)?",
                         "Given Maximum, Allocation and Available (2,2,0). Part (a): run the safety algorithm. Part (b): P0 requests one more unit of R1 — grant or refuse?", with_max=True)

    def steps():
        out = [{"caption": "Need = Max − Allocation: P0 (3,1,0), P1 (1,2,0), P2 (0,2,1). Available is (2,2,0) as given.",
                "patches": [{"id": "status", "set": {"text": "Needs: P0 (3,1,0), P1 (1,2,0), P2 (0,2,1)", "tone": "info"}}]}]
        out += safety_steps(st, tr)
        out.append({"caption": "Part (a): the state IS safe — sequence P1 → P2 → P0. Part (b): P0 requests (0,1,0). Check 1: (0,1,0) ≤ Need[P0] (3,1,0), yes. Check 2: (0,1,0) ≤ Available (2,2,0), yes.",
                    "patches": [{"id": "status", "set": {"text": "(a) SAFE: P1→P2→P0; (b) checks pass", "tone": "accent"}}]})
        trial = r["trial"]
        out.append({"caption": "Pretend to grant: Available would be (2,1,0), Need[P0] = (3,0,0). Safety on the trial state: P0 needs 3 of R0 but only 2 are free; P1 needs 2 of R1 but only 1; P2 needs 2 of R1 but only 1 — nobody can run.",
                    "patches": [{"id": "t_alloc", "set": {"values": matrix_rows(trial, trial["alloc"])}},
                                {"id": "t_need", "set": {"values": matrix_rows(trial, need(trial))}},
                                {"id": "avail", "set": {"label": "Avail (2, 1, 0)", "tone": "warning", "fill": "warning"}},
                                {"id": "work", "set": {"label": "Work (2, 1, 0)", "tone": "warning", "fill": "warning"}},
                                {"id": "status", "set": {"text": "trial Work (2,1,0): nobody fits", "tone": "danger"}}]})
        out += safety_steps(trial, r["trace"])
        out.append({"caption": "The trial state is unsafe, so the request is NOT granted — P0 must wait (answer (b)). The system stays in the safe state it was in; Banker's never trades safety for a faster answer.",
                    "patches": [{"id": "t_alloc", "set": {"values": matrix_rows(st, st["alloc"])}},
                                {"id": "t_need", "set": {"values": matrix_rows(st, nd)}},
                                {"id": "avail", "set": {"label": "Avail " + vec(st["available"]), "tone": "info", "fill": "info"}},
                                {"id": "work", "set": {"label": "Work " + vec(st["available"]), "tone": "muted"}},
                                {"id": "status", "set": {"text": "(b) DENIED — P0 waits", "tone": "danger"}}]})
        return out

    return responsive(lambda W: _mk(build, steps, W))


def pyq2007():
    """GATE 2007: which process finishes LAST (5 units of each of X, Y, Z)."""
    alloc = {"P0": [1, 2, 1], "P1": [2, 0, 1], "P2": [2, 2, 1]}
    req = {"P0": [1, 0, 3], "P1": [0, 1, 2], "P2": [1, 2, 0]}
    maxd = {p: [alloc[p][j] + req[p][j] for j in range(3)] for p in alloc}
    st = make_state(["P0", "P1", "P2"], ["X", "Y", "Z"], [5, 5, 5], alloc, maxd)
    assert st["available"] == [0, 1, 2]
    safe, seq, tr = safety(st)
    assert safe and seq == ["P1", "P0", "P2"]

    def build(W):
        return std_frame(W, st, "GATE 2007: which process finishes last?",
                         "Three resource types X, Y, Z with 5 units each. The table shows alloc and the request needed to complete; Max = alloc + request. Available = (5,5,5) − (5,4,3) = (0,1,2). Run the safety algorithm to see who can finish, and in what order.")

    def steps():
        out = [{"caption": "Available = (5,5,5) − (5,4,3) = (0,1,2). Needs (the 'request' column): P0 (1,0,3), P1 (0,1,2), P2 (1,2,0).",
                "patches": [{"id": "status", "set": {"text": "Avail (0,1,2); needs P0,P1,P2 known", "tone": "info"}}]}]
        out += safety_steps(st, tr)
        out.append({"caption": "The only possible order is P1 → P0 → P2, so P2 finishes LAST — option C (option D's claim of deadlock is false: a safe sequence exists). Note X has 0 free, so nobody needing X can go first; P1 needs no X.",
                    "patches": [{"id": "status", "set": {"text": "P2 finishes last (option C)", "tone": "success"}},
                                {"id": "note", "set": {"text": "safe sequence P1 → P0 → P2; last = P2"}}]})
        return out

    return responsive(lambda W: _mk(build, steps, W))


def pyq2014():
    """GATE 2014-1: REQ1 vs REQ2 — which request may be permitted."""
    st = make_state(["P0", "P1", "P2"], ["X", "Y", "Z"], [8, 5, 4],
                    {"P0": [0, 0, 1], "P1": [3, 2, 0], "P2": [2, 1, 1]},
                    {"P0": [8, 4, 3], "P1": [6, 2, 0], "P2": [3, 3, 3]})
    assert st["available"] == [3, 2, 2]
    safe, seq, tr = safety(st)
    assert safe and seq == ["P1", "P2", "P0"]
    r1 = request(st, "P0", [0, 0, 2])
    r2 = request(st, "P1", [2, 0, 0])
    assert not r1["ok"] and r1["stage"] == "unsafe"
    assert r2["ok"]

    def build(W):
        return std_frame(W, st, "GATE 2014-1: REQ1 and REQ2 — only one may pass",
                         "Allocation and Max are given; Available is (3,2,2) and the state is safe. REQ1: P0 asks (0,0,2). REQ2: P1 asks (2,0,0). Test each with the request algorithm.", with_max=True)

    def steps():
        out = [{"caption": "Need: P0 (8,4,2), P1 (3,0,0), P2 (1,2,2). Base state is safe: P1 (3,0,0) ≤ (3,2,2), then P2, then P0.",
                "patches": [{"id": "status", "set": {"text": "base state safe: P1→P2→P0", "tone": "success"}}]}]
        t1 = r1["trial"]
        out.append({"caption": "REQ1: P0 requests (0,0,2). ≤ Need (8,4,2), yes; ≤ Available (3,2,2), yes. Pretend-grant: Available (3,2,0), Need[P0] (8,4,0). Safety: P1 (3,0,0) fits → Work (6,4,0); but then P2 needs 2 of Z and P0 needs 8 of X — with Work (6,4,0) neither fits.",
                    "patches": [{"id": "t_alloc", "set": {"values": matrix_rows(t1, t1["alloc"])}},
                                {"id": "t_need", "set": {"values": matrix_rows(t1, need(t1))}},
                                {"id": "avail", "set": {"label": "Avail (3, 2, 0)", "tone": "warning", "fill": "warning"}},
                                {"id": "work", "set": {"label": "Work (3, 2, 0)", "tone": "warning", "fill": "warning"}},
                                {"id": "status", "set": {"text": "REQ1 trial: Work (3,2,0)", "tone": "warning"}}]})
        out += safety_steps(t1, r1["trace"])
        out.append({"caption": "REQ1 leaves the system UNSAFE (after P1, nobody can run) → REQ1 is refused.",
                    "patches": [{"id": "status", "set": {"text": "REQ1 denied (trial unsafe)", "tone": "danger"}}]})
        t2 = r2["trial"]
        out.append({"caption": "REQ2: P1 requests (2,0,0). ≤ Need (3,0,0), yes; ≤ Available (3,2,2), yes. Pretend-grant: Available (1,2,2), Need[P1] (1,0,0). Safety: P2 (1,2,2) fits → Work (3,3,3); P1 (1,0,0) fits → Work (8,5,3); P0 (8,4,2) fits — safe!",
                    "patches": [{"id": "t_alloc", "set": {"values": matrix_rows(t2, t2["alloc"])}},
                                {"id": "t_need", "set": {"values": matrix_rows(t2, need(t2))}},
                                {"id": "avail", "set": {"label": "Avail (1, 2, 2)", "tone": "warning", "fill": "warning"}},
                                {"id": "work", "set": {"label": "Work (1, 2, 2)", "tone": "warning", "fill": "warning"}},
                                {"id": "status", "set": {"text": "REQ2 trial: Work (1,2,2)", "tone": "warning"}}]})
        out += safety_steps(t2, r2["trace"])
        out.append({"caption": "REQ2 leaves the state SAFE (P2 → P1 → P0) → REQ2 is granted. Only REQ2 may be permitted: option B. The difference between the two requests is not their size but whether a safe sequence survives.",
                    "patches": [{"id": "t_alloc", "set": {"values": matrix_rows(st, st["alloc"])}},
                                {"id": "t_need", "set": {"values": matrix_rows(st, need(st))}},
                                {"id": "avail", "set": {"label": "Avail " + vec(st["available"]), "tone": "info", "fill": "info"}},
                                {"id": "work", "set": {"label": "Work " + vec(st["available"]), "tone": "muted"}},
                                {"id": "status", "set": {"text": "Only REQ2 permitted (option B)", "tone": "success"}}]})
        return out

    return responsive(lambda W: _mk(build, steps, W))


def pyq2017():
    """GATE 2017-2: 9 tape drives — safe or not, deadlocked or not."""
    st = make_state(["P1", "P2", "P3"], ["tapes"], [9],
                    {"P1": [3], "P2": [1], "P3": [3]},
                    {"P1": [7], "P2": [6], "P3": [5]})
    assert st["available"] == [2]
    safe, seq, tr = safety(st)
    assert safe and seq == ["P3", "P1", "P2"]

    def build(W):
        wide = W > 400
        pad = 20 if wide else 14
        TS, LS, SS = (18, 16, 16) if wide else (16, 15, 14)
        els = [
            {"id": "title", "type": "text", "x": pad, "y": 26 if wide else 24, "text": "GATE 2017-2: 9 tape drives, three processes", "size": TS, "weight": "bold"},
            {"id": "status", "type": "text", "x": pad, "y": 56 if wide else 72, "text": "", "size": SS},
            {"id": "lab1", "type": "text", "x": pad, "y": 84 if wide else 106, "text": "Allocation", "size": LS, "tone": "muted"},
            {"id": "t_alloc", "type": "grid", "x": pad, "y": 92 if wide else 114, "rows": 4, "cols": 2, "cell": 52 if wide else 44, "values": [["Proc", "alloc"], ["P1", "3"], ["P2", "1"], ["P3", "3"]], "mono": True},
            {"id": "lab2", "type": "text", "x": pad + (250 if wide else 116), "y": 84 if wide else 106, "text": "Max and Need", "size": LS, "tone": "muted"},
            {"id": "t_need", "type": "grid", "x": pad + (250 if wide else 116), "y": 92 if wide else 114, "rows": 4, "cols": 3, "cell": 52 if wide else 44, "values": [["Proc", "max", "need"], ["P1", "7", "4"], ["P2", "6", "5"], ["P3", "5", "2"]], "mono": True},
            {"id": "avail", "type": "box", "x": pad, "y": 330 if wide else 308, "w": 180 if wide else 160, "h": 40, "label": "Available 2", "tone": "info", "fill": "info", "size": LS, "mono": True},
            {"id": "lab3", "type": "text", "x": pad + (200 if wide else 0), "y": 330 if wide else 376, "text": "need vs available", "size": LS, "tone": "muted"},
            {"id": "cmp", "type": "grid", "x": pad + (200 if wide else 0), "y": 338 if wide else 384, "rows": 1, "cols": 4, "cell": 66 if wide else 64, "values": [["P1 4", "P2 5", "P3 2", "avail 2"]], "mono": True},
            {"id": "seq", "type": "grid", "x": pad, "y": 396 if wide else 466, "rows": 1, "cols": 3, "cell": 56 if wide else 48, "values": [], "mono": True},
            {"id": "note", "type": "text", "x": pad, "y": 470 if wide else 536, "text": "", "size": SS, "tone": "muted"},
        ]
        return {"title": "GATE 2017-2: safe, not deadlocked", "height": 510 if wide else 576,
                "intro": "9 tape drives shared by P1, P2, P3 with current allocation 3, 1, 3 and maximum requirements 7, 6, 5. Available = 9 − 7 = 2. Is the state safe, and is the system deadlocked?",
                "elements": els, "steps": []}

    def steps():
        return [
            {"caption": "Σ Allocation = 3+1+3 = 7, so Available = 9 − 7 = 2 tape drives.",
             "patches": [{"id": "t_alloc", "set": {"highlight": [[1, 1], [2, 1], [3, 1]]}}, {"id": "status", "set": {"text": "Available = 9 − 7 = 2", "tone": "info"}}]},
            {"caption": "Need = Max − Alloc: P1 7−3 = 4, P2 6−1 = 5, P3 5−3 = 2. The comparison row lists each need next to the 2 available.",
             "patches": [{"id": "t_need", "set": {"highlight": [[1, 2], [2, 2], [3, 2]]}}, {"id": "status", "set": {"text": "needs: P1 4, P2 5, P3 2", "tone": "info"}}]},
            {"caption": "Scan with Work = 2: only P3's need (2) fits. P1 needs 4, P2 needs 5 — both blocked for now.",
             "patches": [{"id": "t_need", "set": {"highlight": [[3, 2]]}}, {"id": "status", "set": {"text": "only P3 fits: need 2 ≤ avail 2", "tone": "accent"}}]},
            {"caption": "P3 finishes and releases its 3 tapes: Work = 2 + 3 = 5.",
             "patches": [{"id": "seq", "set": {"values": [["P3"]]}}, {"id": "status", "set": {"text": "P3 done, Work = 5", "tone": "accent"}}]},
            {"caption": "Scan again with Work = 5: P1's need 4 fits (P2's 5 also fits, but P1 comes first).",
             "patches": [{"id": "t_need", "set": {"highlight": [[1, 2]]}}, {"id": "status", "set": {"text": "P1 fits: 4 ≤ 5", "tone": "accent"}}]},
            {"caption": "P1 finishes and releases 3 more: Work = 5 + 3 = 8.",
             "patches": [{"id": "seq", "set": {"values": [["P3", "P1"]]}}, {"id": "status", "set": {"text": "P1 done, Work = 8", "tone": "accent"}}]},
            {"caption": "P2's need 5 ≤ 8, so P2 finishes too. All three can complete in the order P3 → P1 → P2.",
             "patches": [{"id": "seq", "set": {"values": [["P3", "P1", "P2"]]}}, {"id": "status", "set": {"text": "P2 done — all can finish", "tone": "accent"}}]},
            {"caption": "Safe sequence P3 → P1 → P2 exists, so the state is SAFE; and since a process can always run, the system is NOT deadlocked. Answer: 'Safe, Not Deadlocked' (option B). Trap: 'safe' and 'deadlocked' are different questions — unsafe ≠ deadlocked.",
             "patches": [{"id": "status", "set": {"text": "SAFE, NOT DEADLOCKED (option B)", "tone": "success"}},
                         {"id": "note", "set": {"text": "safe sequence P3 → P1 → P2"}}]},
        ]

    return responsive(lambda W: _mk(build, steps, W))


def pyq2018():
    """GATE 2018-39: E, F, G — the system is in a safe state."""
    st = make_state(["P0", "P1", "P2", "P3"], ["E", "F", "G"], [8, 4, 6],
                    {"P0": [1, 0, 1], "P1": [1, 1, 2], "P2": [1, 0, 3], "P3": [2, 0, 0]},
                    {"P0": [4, 3, 1], "P1": [2, 1, 4], "P2": [1, 3, 3], "P3": [5, 4, 1]})
    assert st["available"] == [3, 3, 0]
    safe, seq, tr = safety(st)
    assert safe and seq == ["P0", "P2", "P1", "P3"]

    def build(W):
        return std_frame(W, st, "GATE 2018: is the system in a safe state?",
                         "Four processes, resources E, F, G; 3 instances of E and 3 of F are the only ones available (Available = (3,3,0)). Run the safety algorithm on Need.", with_max=True)

    def steps():
        out = [{"caption": "Need = Max − Alloc: P0 (3,3,0), P1 (1,0,2), P2 (0,3,0), P3 (3,4,1). Available (3,3,0).",
                "patches": [{"id": "status", "set": {"text": "needs computed; avail (3,3,0)", "tone": "info"}}]}]
        out += safety_steps(st, tr)
        out.append({"caption": "A full safe sequence exists: P0 → P2 → P1 → P3 (each need fits when its turn comes; Work grows to (8,4,6) = all resources). The system IS in a safe state — option A. Options B–D wrongly claim it is unsafe.",
                    "patches": [{"id": "status", "set": {"text": "SAFE STATE (option A)", "tone": "success"}},
                                {"id": "note", "set": {"text": "safe sequence P0 → P2 → P1 → P3"}}]})
        return out

    return responsive(lambda W: _mk(build, steps, W))


def pyq2025():
    """GATE 2025-2: which aborts make the system deadlock free."""
    rag = {"res": {"R1": 1, "R2": 1, "R3": 1, "R4": 1},
           "assign": [("R1", "P1"), ("R2", "P2"), ("R3", "P3"), ("R4", "P4")],
           "claim": [("P1", "R2", 1), ("P2", "R3", 1), ("P3", "R1", 1), ("P2", "R4", 1), ("P4", "R2", 1)]}
    dead, wf = rag_deadlocked(rag)
    assert dead == ["P1", "P2", "P3", "P4"]
    assert wait_for(rag) == {"P1": ["P2"], "P2": ["P3", "P4"], "P3": ["P1"], "P4": ["P2"]}

    def build(W):
        wide = W > 400
        pad = 20 if wide else 14
        TS, LS, SS = (18, 16, 16) if wide else (16, 15, 14)
        els = [
            {"id": "title", "type": "text", "x": pad, "y": 26 if wide else 24, "text": "GATE 2025-2: which aborts free the system?", "size": TS, "weight": "bold"},
            {"id": "status", "type": "text", "x": pad, "y": 56, "text": "", "size": SS},
        ]
        pos = {"P1": (0.5, 0.0), "P2": (1.0, 0.5), "P3": (0.5, 1.0), "P4": (0.0, 0.5)}
        span = (W - 2 * pad - 140) if wide else (W - 2 * pad - 110)
        for p, (fx, fy) in pos.items():
            els.append({"id": "n_" + p, "type": "circle", "cx": pad + 70 + fx * span, "cy": 100 + fy * 160, "r": 20, "label": p, "tone": "muted", "size": LS})
        edges = [("P1", "P2"), ("P2", "P3"), ("P3", "P1"), ("P2", "P4"), ("P4", "P2")]
        for i, (a, b) in enumerate(edges):
            els.append({"id": "e%d" % i, "type": "arrow", "from": "n_" + a, "to": "n_" + b, "tone": "muted", "hidden": True, "head": "end", "curve": 0.15 if i % 2 else -0.15})
        els.append({"id": "note", "type": "text", "x": pad, "y": 312 if wide else 330, "text": "", "size": SS, "tone": "muted"})
        return {"title": "GATE 2025-2: wait-for graph and aborts",
                "height": 380 if wide else 390,
                "intro": "Four single-instance resources R1–R4, each assigned to one process; the claims form the wait-for graph. Every process is on a cycle, so all four are deadlocked. Which aborts (terminations) make the system deadlock free?",
                "elements": els, "steps": []}

    def steps():
        out = [{"caption": "Wait-for edges (P waits for the holder of what it claims): P1→P2 (R2), P2→P3 (R3), P2→P4 (R4), P3→P1 (R1), P4→P2 (R2).",
                "patches": [{"id": "e%d" % i, "set": {"hidden": False}} for i in range(5)] +
                           [{"id": "status", "set": {"text": "wait-for graph built", "tone": "info"}}]},
               {"caption": "Cycle 1: P1→P2→P3→P1 (P1 waits for R2 held by P2, P2 waits for R3 held by P3, P3 waits for R1 held by P1).",
                "patches": [{"id": "e%d" % i, "set": {"tone": "danger"}} for i in [0, 1, 2]] +
                           [{"id": "status", "set": {"text": "cycle 1: P1→P2→P3→P1", "tone": "danger"}}]},
               {"caption": "Cycle 2: P2→P4→P2 (P2 also waits for R4 held by P4, and P4 waits for R2 held by P2). With single-instance resources a wait-for cycle IS a deadlock: P1, P2, P3, P4 are all deadlocked.",
                "patches": [{"id": "e%d" % i, "set": {"tone": "danger"}} for i in [3, 4]] +
                           [{"id": "n_" + p, "set": {"tone": "danger", "fill": "danger"}} for p in ["P1", "P2", "P3", "P4"]] +
                           [{"id": "status", "set": {"text": "cycle 2: P2→P4→P2; all deadlocked", "tone": "danger"}}]}]
        tests = [(["P1"], False, "A: abort P1 — P2↔P4 survives"),
                 (["P3"], False, "B: abort P3 — P2↔P4 survives"),
                 (["P2"], True, "C: abort P2 — nobody waits on anyone"),
                 (["P1", "P4"], True, "D: abort P1 and P4 — no cycle left")]
        for ab, frees, msg in tests:
            assert rag_abort_frees(rag, ab) == frees
            out.append({"caption": msg + (" — the system becomes deadlock free." if frees else " — the cycle P2→P4→P2 survives, still deadlocked."),
                        "patches": [{"id": "status", "set": {"text": msg, "tone": "success" if frees else "danger"}}]})
        out.append({"caption": "Answer: C and D — aborting P2 alone, or P1 together with P4, breaks every cycle. Aborting P1 or P3 alone leaves P2↔P4 deadlocked.",
                    "patches": [{"id": "note", "set": {"text": "correct choices: C, D"}},
                                {"id": "status", "set": {"text": "answer C; D", "tone": "success"}}]})
        return out

    return responsive(lambda W: _mk(build, steps, W))


# ── 15. The kernel's C safety check ──────────────────────────────────────────
C_LINES = [
    '#include <stdio.h>',
    '#include <stdbool.h>',
    "/* Banker's safety check */",
    'int main(void) {',
    '  int alloc[3][2]={{0,1},{2,0},{3,0}};',
    '  int maxd[3][2]={{7,5},{3,2},{6,4}};',
    '  int total[2] = {7,5};',
    '  int avail[2], need[3][2], work[2];',
    '  bool finish[3] = {false};',
    '  for j: avail[j]=total[j]-sum alloc;',
    '  for i,j: need[i][j] = maxd-alloc;',
    '  work = avail;',
    '  for (k = 0; k < 3; k++) {',
    '    pick i: !finish[i]&&need[i]<=work;',
    '    if none: print "UNSAFE"; return;',
    '    work+=alloc[pick]; finish[pick]=1;',
    '  }',
    '  printf("SAFE: all can finish");',
    '}',
]
C_OUT = ["available = (2, 4)", "P1 runs, releases (2, 0)", "P2 runs, releases (3, 0)", "P0 runs, releases (0, 1)", "SAFE: all 3 processes can finish"]


def scene_code():
    def build(W):
        wide = W > 400
        pad = 20 if wide else 14
        TS, SS = (18, 16) if wide else (16, 14)
        els = [
            {"id": "title", "type": "text", "x": pad, "y": 26 if wide else 24, "text": "The kernel's safety check in C", "size": TS, "weight": "bold"},
            {"id": "code", "type": "code", "x": pad if wide else 10, "y": 48 if wide else 60, "w": W - 2 * pad if wide else W - 20, "lineH": 25 if wide else 21,
             "lines": C_LINES, "current": 0, "numbers": False, "size": 19 if wide else 13},
        ]
        oy = (48 + 19 * 25 + 20) if wide else (60 + 19 * 21 + 22)
        for i, line in enumerate(C_OUT):
            els.append({"id": "out%d" % i, "type": "text", "x": pad, "y": oy + i * (23 if wide else 19), "text": line, "size": 18 if wide else 13, "mono": True, "tone": "success", "hidden": True})
        return {"title": "The safety algorithm as the kernel runs it",
                "height": oy + 5 * (23 if wide else 19) + 14,
                "intro": "The same algorithm as a small C program: compute Available and Need, then repeatedly pick an unfinished process whose Need fits in Work, add its Allocation back, until all finish (SAFE) or none can be picked (UNSAFE). The program is compiled and run for real; its output appears line by line.",
                "elements": els, "steps": []}

    def steps():
        out = []
        marks = [4, 5, 6, 8, 11, 13, 14, 16, 18]
        caps = {
            4: "The state: Allocation {{0,1},{2,0},{3,0}}, Max {{7,5},{3,2},{6,4}}, totals (7,5).",
            5: "Available[j] = total[j] minus every process's allocation: (7,5) − (5,1) = (2,4).",
            6: "Need[i][j] = max − alloc: P0 (7,4), P1 (1,2), P2 (3,4).",
            8: "Work starts as a copy of Available — the scan works on a copy, never on the real tables.",
            11: "Scan for the first unfinished process with need ≤ work: P1, whose need (1,2) fits in (2,4).",
            13: "P1 'finishes': Work += alloc[P1] = (2,0), so Work becomes (4,4); finish[P1] = true.",
            14: "Next pass: P2's need (3,4) fits in (4,4) → Work becomes (7,4).",
            16: "Last pass: P0's need (7,4) fits in (7,4) → all three finished.",
            18: "All processes could finish, so the state is SAFE — print it and exit.",
        }
        for i in marks:
            out.append({"caption": caps[i], "patches": [{"id": "code", "set": {"current": i}}]})
        for i, line in enumerate(C_OUT):
            out.append({"caption": "The compiled program prints: " + line,
                        "patches": [{"id": "out%d" % i, "set": {"hidden": False}}]})
        return out

    return responsive(lambda W: _mk(build, steps, W))


SCENES = {
    "os-bankers-algorithm-tables": scene_tables,
    "os-bankers-algorithm-safety": scene_safety,
    "os-bankers-algorithm-unsafe": scene_unsafe,
    "os-bankers-algorithm-request": scene_request,
    "os-bankers-algorithm-deny": scene_deny,
    "os-bankers-algorithm-detect": scene_detect,
    "os-bankers-algorithm-rag": scene_rag,
    "os-bankers-algorithm-recovery": scene_recovery,
    "os-bankers-algorithm-pyq-1996": pyq1996,
    "os-bankers-algorithm-pyq-2007": pyq2007,
    "os-bankers-algorithm-pyq-2014": pyq2014,
    "os-bankers-algorithm-pyq-2017": pyq2017,
    "os-bankers-algorithm-pyq-2018": pyq2018,
    "os-bankers-algorithm-pyq-2025": pyq2025,
    "os-bankers-algorithm-code": scene_code,
}

if __name__ == "__main__":
    for name, fn in SCENES.items():
        assert len(name) <= 40, name
        spec = fn()
        n = len(spec["steps"])
        assert 8 <= n <= 25, (name, n)
        print(save_viz(name, spec), n, "steps")
