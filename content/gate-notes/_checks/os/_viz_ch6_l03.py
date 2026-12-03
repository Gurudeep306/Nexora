"""Scenes for OS Chapter 6, Lesson 3 (working sets and thrashing), generated
from oslib_c6_03.

    python3 content/gate-notes/_checks/os/_viz_ch6_l03.py --write   # regenerate
    python3 content/gate-notes/_checks/os/_viz_ch6_l03.py           # check they are current
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from oslib_c6_03 import (WorkingSet, working_set_trace, LRU, lru_faults,  # noqa: E402
                        array_pages, array_faults, thrashing_curve,
                        thrashing_point, pff_decision, pff_frames,
                        ws_strategy_decision, tlb_reach, tlb_covers_ws,
                        save_viz, fmt)
from _vizkit import responsive, num  # noqa: E402


# ── small element constructors ───────────────────────────────────────────────
def T(id, x, y, text, size=13, anchor="start", mono=False, weight="normal", tone=None):
    e = {"id": id, "type": "text", "x": x, "y": y, "text": text, "size": size,
         "anchor": anchor, "mono": mono, "weight": weight}
    if tone:
        e["tone"] = tone
    return e


def B(id, x, y, w, h, label, tone="ink", fill="none", mono=False, size=13):
    return {"id": id, "type": "box", "x": x, "y": y, "w": w, "h": h, "label": label,
            "tone": tone, "fill": fill, "mono": mono, "size": size}


def AR(id, frm, to, label=None, tone=None, dashed=False, curve=None):
    e = {"id": id, "type": "arrow", "from": frm, "to": to}
    if label:
        e["label"] = label
    if tone:
        e["tone"] = tone
    if dashed:
        e["dashed"] = True
    if curve is not None:
        e["curve"] = curve
    return e


def LN(id, pts, tone="ink", dashed=False, label=None):
    e = {"id": id, "type": "line", "points": [[num(x), num(y)] for x, y in pts], "tone": tone}
    if dashed:
        e["dashed"] = True
    if label:
        e["label"] = label
    return e


def TB(id, x, y, cellW, cellH, rows, highlight=None):
    e = {"id": id, "type": "table", "x": x, "y": y, "cellW": num(cellW), "cellH": cellH,
         "rows": [list(r) for r in rows], "header": True, "mono": True}
    if highlight:
        e["highlight"] = highlight
    return e


def CH(id, x, y, w, h, bars, maxv, unit="", label=None):
    e = {"id": id, "type": "chart", "x": x, "y": y, "w": w, "h": h,
         "bars": bars, "max": maxv, "unit": unit}
    if label:
        e["label"] = label
    return e


def GD(id, x, y, rows, cols, cell, values=None, highlight=None):
    e = {"id": id, "type": "grid", "x": x, "y": y, "rows": rows, "cols": cols,
         "cell": cell, "mono": True}
    if values:
        e["values"] = values
    if highlight:
        e["highlight"] = highlight
    return e


def Q(id, x, y, cell, items, cap=None, label=None):
    e = {"id": id, "type": "queue", "x": x, "y": y, "cell": cell, "items": list(items)}
    if cap:
        e["cap"] = cap
    if label:
        e["label"] = label
    return e


def CD(id, x, y, w, lineH, lines, current=None):
    e = {"id": id, "type": "code", "x": x, "y": y, "w": w, "lineH": lineH,
         "lines": list(lines), "numbers": True}
    if current is not None:
        e["current"] = current
    return e


# ── 1. Locality: references cluster in a small window ───────────────────────
def locality():
    refs = [0, 1, 2, 0, 1, 3, 0, 1, 2, 4, 0, 1, 2, 0, 1, 2]
    delta = 4
    ws, events = working_set_trace([str(r) for r in refs], delta)
    window = []

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        els = [
            T("h", m, 40, f"reference string, window Δ = {delta}", 13 if wide else 11, weight="bold"),
            T("refs", m, 70, "refs: " + " ".join(map(str, refs)), 12 if wide else 11, mono=True),
            Q("win", m, 110 if wide else 100, 50 if wide else 46, [], cap=delta,
              label=f"last {delta} refs"),
            T("cur", m, 172 if wide else 168, "", 13 if wide else 11, mono=True, weight="bold"),
            T("tally", m, 202 if wide else 198, "", 12 if wide else 11, mono=True),
            T("note", W / 2, 252 if wide else 248, "", 13 if wide else 11, anchor="middle"),
        ]
        steps = [{
            "caption": "Locality of reference is an empirical property of real programs: over any short window, "
                       "a process touches only a small set of pages. Here a reference string of 16 pages is read "
                       "one at a time; the queue shows the last Δ = 4 references.",
            "patches": [{"id": "note", "set": {"text": "watch the queue: only a few distinct pages ever sit in it"}}]}]
        win = []
        nf = 0
        for k, (r, ev) in enumerate(zip(refs, events)):
            fault = ev == "fault"
            nf += fault
            before = [w.split("@")[0] for w in win]
            win.append(f"{r}@{k + 1}")          # queue items are keyed by text: keep them unique
            if len(win) > delta:
                win.pop(0)
            steps.append({
                "caption": (f"Reference {k + 1}: page {r}. The last {delta} references were {before or ['-']}; "
                            + (f"page {r} is NOT among them -> it is a new page for this window ({nf} faults so far)."
                               if fault else
                               f"page {r} IS among them -> the process is still working inside the same small set ({nf} faults so far).")),
                "patches": [
                    {"id": "win", "set": {"items": list(win)}},
                    {"id": "cur", "set": {"text": f"ref {k+1}: page {r} -> {'NEW page' if fault else 'in window'}",
                                           "tone": "danger" if fault else "success"}},
                    {"id": "tally", "set": {"text": f"faults: {nf} / {k + 1}   distinct pages in window: {len({w.split('@')[0] for w in win})}"}},
                    {"id": "note", "set": {"text": (f"page {r} was outside the window" if fault else
                                                    f"page {r} reused from the window — locality in action")}},
                ]})
        steps.append({
            "caption": f"After {len(refs)} references only {nf} fell outside the last-{delta} window, and the window never held more than "
                       f"{delta} distinct pages. This clustering — not a guarantee, a strong tendency — is what makes demand paging work: "
                       f"the small resident set serves almost every reference.",
            "patches": [{"id": "note", "set": {"text": f"{nf}/{len(refs)} outside the window; window holds ≤ {delta} pages — locality", "weight": "bold", "tone": "success"}}]})
        return {"title": "Locality of reference: a sliding window over a reference string",
                "height": 292 if wide else 288,
                "intro": f"A process's references cluster: the last Δ = {delta} references almost always contain the next one. Watch the window queue as 16 references arrive.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 2. The working-set model W(t, Δ) on a trace ──────────────────────────────
def wsmodel():
    refs = ["1", "2", "3", "1", "4", "2", "1", "3", "5", "2"]
    delta = 3
    ws, events = working_set_trace(refs, delta)
    hdr = ["t", "page", "W before", "result", "frames"]

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        cw = (W - 2 * m) / 5
        els = [
            T("h", m, 40, f"working-set model, Δ = {delta}", 13 if wide else 11, weight="bold"),
            TB("tb", m, 62, cw, 22, [hdr]),
            T("note", W / 2, 330 if wide else 350, "", 13 if wide else 11, anchor="middle"),
        ]
        steps = [{
            "caption": "The working set W(t, Δ) of a process at time t is the set of DISTINCT pages referenced in the last Δ "
                       "references (times t−Δ+1 … t). It is the set of pages the process is actively using — and therefore "
                       "the number of frames it needs to run without faulting.",
            "patches": [{"id": "note", "set": {"text": "W(t, Δ) = distinct pages among the last Δ references"}}]},
            {"caption": "GATE's convention for faults: a reference at time t FAULTS if the page is not in W(t−1, Δ) — the working "
                       "set just BEFORE this reference. Frames needed at t are |W(t, Δ)| (the current reference included).",
             "patches": [{"id": "note", "set": {"text": "fault iff page ∉ W(t−1, Δ);  frames needed = |W(t, Δ)|"}}]}]
        tbl = [list(hdr)]
        for k, rec in enumerate(ws.trace):
            fault = rec["fault"]
            tbl.append([str(rec["t"]), rec["page"], ",".join(rec["ws_before"]) or "-",
                        "FAULT" if fault else "hit", str(rec["frames"])])
            steps.append({
                "caption": (f"t = {rec['t']}: page {rec['page']}. Before it, W = {{{', '.join(rec['ws_before']) or '∅'}}}. "
                            + (f"Page {rec['page']} is NOT in the working set -> PAGE FAULT; it is loaded and the process now needs {rec['frames']} frames."
                               if fault else
                               f"Page {rec['page']} IS in the working set -> hit, no disk I/O; the working set now holds {rec['frames']} pages.")),
                "patches": [
                    {"id": "tb", "set": {"rows": [list(r) for r in tbl], "highlight": [[k + 2, 3]]}},
                    {"id": "note", "set": {"text": f"t={rec['t']} page {rec['page']}: {'FAULT' if fault else 'hit'}; needs {rec['frames']} frames"}},
                ]})
        steps.append({
            "caption": f"Over the {len(refs)} references: {ws.faults} faults, and the working set stayed small (at most {max(ws.sizes)} pages, "
                       f"average {fmt(ws.avg_frames)} frames). If the OS gives the process |W| frames, almost every reference hits — that is the whole idea of the model.",
            "patches": [{"id": "note", "set": {"text": f"{ws.faults} faults in {len(refs)} refs; WS size ≤ {max(ws.sizes)}, avg {fmt(ws.avg_frames)} frames", "weight": "bold", "tone": "success"}}]})
        return {"title": "The working-set model: W(t, Δ) computed reference by reference",
                "height": 370 if wide else 390,
                "intro": f"Reference string {' '.join(refs)} with window Δ = {delta}. Each row: the working set before the reference, whether it faults, and the frames the working set needs after it.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 3. PYQ walkthrough: GATE 1992 (working set, Δ = 4) ───────────────────────
def pyq1992():
    refs = list("ccdbcecead")
    delta = 4
    ws, events = working_set_trace(refs, delta, initial=[(-2, "e"), (-1, "d"), (0, "a")])
    assert ws.faults == 5 and abs(ws.avg_frames - 3.2) < 1e-12
    hdr = ["t", "page", "W before", "result", "|W|"]

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        cw = (W - 2 * m) / 5
        els = [
            T("h", m, 40, "GATE 1992: refs c c d b c e c e a d, Δ = 4", 13 if wide else 10, weight="bold"),
            TB("tb", m, 62, cw, 22, [hdr]),
            T("fr", m, 330 if wide else 350, "", 12 if wide else 11, mono=True),
            T("note", W / 2, 370 if wide else 400, "", 13 if wide else 11, anchor="middle"),
        ]
        steps = [{
            "caption": "GATE 1992: the page reference string is c c d b c e c e a d and the working-set window is Δ = 4. The initial "
                       "working set at t = 0 is {a, d, e} (a referenced at t = 0, d at t = −1, e at t = −2). A reference faults when "
                       "its page is not in the working set of the previous 4 references.",
            "patches": [{"id": "note", "set": {"text": "initial W(0,4) = {a, d, e}; fault iff page ∉ W(t−1, 4)"}}]}]
        tbl = [list(hdr)]
        run_f = 0
        run_sum = 0
        for k, rec in enumerate(ws.trace):
            fault = rec["fault"]
            run_f += fault
            run_sum += rec["frames"]
            tbl.append([str(rec["t"]), rec["page"], ",".join(rec["ws_before"]),
                        "FAULT" if fault else "hit", str(rec["frames"])])
            steps.append({
                "caption": (f"t = {rec['t']}: reference {rec['page']}. W(t−1, 4) = {{{', '.join(rec['ws_before'])}}}. "
                            + (f"{rec['page']} ∉ W -> PAGE FAULT ({run_f} so far). After it, W(t,4) needs {rec['frames']} frames."
                               if fault else
                               f"{rec['page']} ∈ W -> hit. After it, W(t,4) needs {rec['frames']} frames.")),
                "patches": [
                    {"id": "tb", "set": {"rows": [list(r) for r in tbl], "highlight": [[k + 2, 3]]}},
                    {"id": "fr", "set": {"text": f"faults {run_f}   Σ|W| = {run_sum}   avg frames so far {fmt(run_sum/(k+1))}",
                                         "tone": "danger" if fault else "success"}},
                    {"id": "note", "set": {"text": f"t={rec['t']} {rec['page']}: {'FAULT' if fault else 'hit'}, frames {rec['frames']}"}},
                ]})
        steps.append({
            "caption": f"Total: {ws.faults} page faults. Average frames = Σ|W(t,4)| / 10 = {sum(ws.sizes)}/10 = {fmt(ws.avg_frames)}. "
                       "Both numbers match GATE 1992's key: 5 faults, average 3.2 frames. The working-set model turns 'how many frames "
                       "does this process need' into a count of distinct pages in a sliding window.",
            "patches": [{"id": "note", "set": {"text": f"answer: {ws.faults} faults, average {fmt(ws.avg_frames)} frames", "weight": "bold", "tone": "success"}}]})
        return {"title": "PYQ walkthrough: GATE 1992 — working set with Δ = 4",
                "height": 410 if wide else 450,
                "intro": "Reference string c c d b c e c e a d, window Δ = 4, initial working set {a, d, e}. Compute the working set at each reference: count the faults and the average number of frames.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 4. Degree of multiprogramming: frames per process shrink ─────────────────
def degree():
    total = 100
    need = 10
    maxd = 12

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        chy, chh = (140, 150) if wide else (130, 150)
        ny = chy + chh - (need / total) * chh     # chart: value `need` maps to this y
        els = [
            T("h", m, 40, f"{total} frames, each process needs {need} pages", 13 if wide else 10, weight="bold"),
            Q("procs", m, 70, 34 if wide else 26, [], cap=maxd, label="processes"),
            CH("ch", m, chy, W - 2 * m, chh,
               [{"label": "frames each", "value": 0}], total, "", "frames per process"),
            LN("need", [[m, ny], [W - m, ny]], "danger", True),
            T("needlab", m + 6, ny + 16, f"need = {need} pages", 11, tone="danger"),
            T("note", W / 2, 330 if wide else 320, "", 13 if wide else 11, anchor="middle"),
        ]
        steps = [{
            "caption": f"A machine has {total} frames. Every process needs about {need} pages in memory to run without thrashing "
                       "(its working set). The degree of multiprogramming (DMP) is how many processes run at once; adding a process "
                       "divides the frames.",
            "patches": [{"id": "note", "set": {"text": f"DMP up -> frames per process = {total}/d down"}}]}]
        for d in range(1, maxd + 1):
            each = total // d
            ok = each >= need
            steps.append({
                "caption": (f"DMP = {d}: {d} processes share {total} frames -> {each} frames each"
                            + (f" (plus {total - each * d} free). {each} ≥ {need}: every process fits its working set — no thrashing."
                               if ok else
                               f" (plus {total - each * d} free). {each} < {need}: working sets do NOT fit — faults explode: thrashing.")),
                "patches": [
                    {"id": "procs", "set": {"items": [f"P{i}" for i in range(1, d + 1)]}},
                    {"id": "ch", "set": {"bars": [{"label": f"d={d}", "value": each,
                                                   "tone": "success" if ok else "danger"}]}},
                    {"id": "note", "set": {"text": f"d={d}: {each} frames/process {'>= need 10: OK' if ok else '< need 10: THRASHING'}",
                                           "tone": "success" if ok else "danger", "weight": "bold" if not ok else "normal"}},
                ]})
        steps.append({
            "caption": f"The knee is at DMP = {thrashing_point(need, total)}: with {total} frames and {need}-page working sets, up to {thrashing_point(need, total)} "
                       f"processes run cleanly; beyond that each process gets fewer frames than its working set needs, so it faults on "
                       f"almost every access. More processes then means LESS CPU doing useful work — the thrashing curve's collapse.",
            "patches": [{"id": "note", "set": {"text": f"knee at DMP={thrashing_point(need, total)}: beyond it, thrashing", "weight": "bold", "tone": "danger"}}]})
        return {"title": "Degree of multiprogramming: frames per process vs the working-set need",
                "height": 370 if wide else 360,
                "intro": f"{total} frames, each process needs {need} pages. Add processes one by one: frames each = {total}/d falls below {need} at d = {thrashing_point(need, total) + 1}.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 5. The thrashing curve: CPU utilisation vs DMP ───────────────────────────
def curve():
    need, total, maxd = 10, 100, 11      # chart allows at most 16 bars; 11 keeps narrow labels apart
    pts = thrashing_curve(need, total, maxd, io_share=0.5, fault_factor=1000)
    knee = thrashing_point(need, total)

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        els = [
            T("h", m, 40, "CPU utilisation vs degree of multiprogramming", 13 if wide else 10, weight="bold"),
            CH("ch", m, 70, W - 2 * m, 200, [{"label": "DMP", "value": 0}], 1.0, "", "CPU utilisation"),
            T("axis", m, 292 if wide else 292, "DMP →", 12 if wide else 11, mono=True),
            T("note", W / 2, 330 if wide else 340, "", 13 if wide else 11, anchor="middle"),
        ]
        steps = [{
            "caption": "The classic thrashing figure: x-axis = degree of multiprogramming (processes running), y-axis = CPU "
                       "utilisation (fraction of time doing useful work). Model: each well-fed process keeps the CPU busy half "
                       "the time (rest is I/O); a thrashing process is 1000x slower because nearly every access faults.",
            "patches": [{"id": "note", "set": {"text": "watch the curve rise, peak, then collapse"}}]}]
        bars = []
        for d, u in pts:
            thrashing = total / d < need
            bars.append({"label": str(d), "value": u,
                         "tone": "danger" if thrashing else ("accent" if d == knee else "success")})
            steps.append({
                "caption": (f"DMP = {d}: frames per process = {total // d}. "
                            + (f"≥ {need}: all {d} processes fit their working sets; utilisation rises to {fmt(u*100)}%."
                               if not thrashing else
                               f"< {need}: working sets do not fit — every process faults constantly; utilisation collapses to {fmt(u*100)}%.")),
                "patches": [
                    {"id": "ch", "set": {"bars": [dict(b) for b in bars]}},
                    {"id": "note", "set": {"text": f"DMP {d}: {total//d} frames each, util {fmt(u*100)}%" +
                                           ("  <- knee: thrashing starts" if d == knee else ""),
                                           "tone": "danger" if thrashing else ("accent" if d == knee else "success")}},
                ]})
        steps.append({
            "caption": f"The curve peaks at DMP = {knee} (utilisation {fmt(pts[knee-1][1]*100)}%) and collapses for DMP > {knee}: adding processes past the knee "
                       f"makes the machine SLOWER, because the CPU spends its time servicing page faults instead of running processes. "
                       f"This is thrashing — and GATE 1997's key: it implies excessive page I/O.",
            "patches": [{"id": "note", "set": {"text": f"peak at DMP {knee}, then collapse — thrashing = excessive page I/O", "weight": "bold", "tone": "danger"}}]})
        return {"title": "The thrashing curve: CPU utilisation against degree of multiprogramming",
                "height": 370 if wide else 380,
                "intro": f"Model: {total} frames, each process needs {need} pages, a well-fed process uses the CPU 50% of the time, a faulting access is 1000x slower. The knee is at DMP = {knee}.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 6. The cause: too few frames -> a fault on every access ──────────────────
def cause():
    n_frames = 3
    refs = list(range(8)) + list(range(4))     # 12 references over 8 pages
    frames = []                                  # FIFO eviction
    rows = []
    for r in refs:
        fault = r not in frames
        if fault:
            if len(frames) >= n_frames:
                frames.pop(0)
            frames.append(r)
        rows.append((r, fault, list(frames)))
    n_faults = sum(1 for _, f, _ in rows if f)

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        els = [
            T("h", m, 40, f"one process, working set = 8 pages, only {n_frames} frames", 13 if wide else 10, weight="bold"),
            Q("fr", m, 80, 60 if wide else 52, [], label="frames (FIFO)"),
            T("cur", m, 152 if wide else 158, "", 13 if wide else 11, mono=True, weight="bold"),
            CH("ch", m, 192 if wide else 198, W - 2 * m, 110,
               [{"label": "faults", "value": 0}], len(refs), "", "page faults so far"),
            T("note", W / 2, 342 if wide else 348, "", 13 if wide else 11, anchor="middle"),
        ]
        steps = [{
            "caption": "Thrashing's cause in one picture: a process whose working set is 8 pages but which gets only 3 frames. "
                       "It cycles through pages 0,1,2,…,7,0,1,2,3. Watch the frames: every new page must evict another, and by the "
                       "time the process comes back to an evicted page, that page is gone.",
            "patches": [{"id": "note", "set": {"text": "8-page working set in 3 frames: nothing stays resident"}}]}]
        nf = 0
        for k, (r, fault, fr) in enumerate(rows):
            nf += fault
            steps.append({
                "caption": (f"Reference {k+1}: page {r}. " +
                            (f"Not in any of the {n_frames} frames -> PAGE FAULT; it is loaded, evicting page {fr[0] if len(fr) == n_frames else '(free slot)'}."
                             if fault else "Already resident -> hit.")),
                "patches": [
                    {"id": "fr", "set": {"items": [str(v) for v in fr]}},
                    {"id": "cur", "set": {"text": f"ref {k+1}: page {r} -> {'FAULT' if fault else 'hit'}",
                                           "tone": "danger" if fault else "success"}},
                    {"id": "ch", "set": {"bars": [{"label": "faults", "value": nf, "tone": "danger"}]}},
                    {"id": "note", "set": {"text": f"page {r}: {'FAULT' if fault else 'hit'} — {nf}/{k+1} faults"}},
                ]})
        steps.append({
            "caption": f"Result: {n_faults} faults in {len(refs)} references — the process faults on nearly EVERY access. The CPU spends all "
                       f"its time in the page-fault handler (disk I/O), not running the process: this is thrashing. The fix is to give the "
                       f"process at least its working-set size in frames (or suspend it).",
            "patches": [{"id": "note", "set": {"text": f"{n_faults}/{len(refs)} fault — CPU busy with page I/O, not work: THRASHING", "weight": "bold", "tone": "danger"}}]})
        return {"title": "Why thrashing happens: working set bigger than the frames given",
                "height": 382 if wide else 388,
                "intro": f"A process cycles through 8 pages but has only {n_frames} frames. Every reference faults — the machine thrashes.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 7. Page-fault frequency control ──────────────────────────────────────────
def pff():
    upper, lower = 0.40, 0.10
    series = [0.02, 0.05, 0.12, 0.30, 0.55, 0.20]
    frames = 5
    minf, maxf = 2, 8

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        chx, chy, chw, chh = m, 90 if wide else 100, W - 2 * m, 170
        maxv = 0.6
        yu = chy + chh - (upper / maxv) * chh
        yl = chy + chh - (lower / maxv) * chh
        els = [
            T("h", m, 40, "page-fault frequency (PFF) control", 13 if wide else 11, weight="bold"),
            CH("ch", chx, chy, chw, chh, [{"label": "PFF", "value": 0}], maxv, "", "page-fault frequency"),
            LN("up", [[chx, yu], [chx + chw, yu]], "danger", True),
            LN("lo", [[chx, yl], [chx + chw, yl]], "success", True),
            T("uplab", chx + 6, yu - 12, f"upper {upper}", 11, tone="danger"),
            T("lolab", chx + 6, yl - 12, f"lower {lower}", 11, tone="success"),
            T("fr", m, 300 if wide else 310, "", 13 if wide else 11, mono=True, weight="bold"),
            T("note", W / 2, 340 if wide else 360, "", 13 if wide else 11, anchor="middle"),
        ]
        steps = [{
            "caption": "The page-fault frequency (PFF) of a process is the fraction of its references that fault. The OS watches it "
                       f"against two bounds: upper = {upper}, lower = {lower}. The process starts with {frames} frames.",
            "patches": [{"id": "note", "set": {"text": f"PFF bounds: lower {lower} < PFF < upper {upper}; start with {frames} frames"}}]}]
        f = frames
        for k, p in enumerate(series):
            dec = pff_decision(p, upper, lower)
            f2, why = pff_frames(p, upper, lower, f, minf, maxf)
            tone = "danger" if dec == "too-high" else ("info" if dec == "too-low" else "success")
            steps.append({
                "caption": (f"Measured PFF = {p:.2f}. " +
                            (f"Above the upper bound {upper}: the process is thrashing — it needs MORE frames: {f} -> {f2}."
                             if dec == "too-high" else
                             (f"Below the lower bound {lower}: it has spare frames — give one back: {f} -> {f2}."
                              if dec == "too-low" else
                              f"Inside [{lower}, {upper}]: keep {f} frames."))),
                "patches": [
                    {"id": "ch", "set": {"bars": [{"label": f"PFF {p:.2f}", "value": p, "tone": tone}]}},
                    {"id": "fr", "set": {"text": f"PFF {p:.2f} -> frames {f} -> {f2}  ({why})", "tone": tone}},
                    {"id": "note", "set": {"text": f"PFF {p:.2f}: {why}"}},
                ]})
            f = f2
        steps.append({
            "caption": "The PFF scheme keeps each process's fault rate in a healthy band by moving frames between processes: allocate more "
                       f"when PFF > {upper} (up to {maxf}), take one back when PFF < {lower} (down to {minf}). If no frame is free when a process "
                       "thrashes, the working-set strategy suspends it instead (next scene).",
            "patches": [{"id": "note", "set": {"text": f"PFF in band -> stable; no free frame -> suspend (working-set strategy)", "weight": "bold", "tone": "success"}}]})
        return {"title": "Page-fault frequency control: upper and lower bounds on the fault rate",
                "height": 380 if wide else 400,
                "intro": f"A process's page-fault frequency is steered into the band [{lower}, {upper}] by giving it more frames above the upper bound and taking one back below the lower bound.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 8. The working-set strategy: suspend when Σ WS > frames (IT 2006) ────────
def suspend():
    ws_sizes = [4, 5, 3]
    total = 10
    names = ["P1", "P2", "P3"]

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        chx, chy, chw, chh = m, 90 if wide else 100, W - 2 * m, 150
        maxv = 12.0
        yt = chy + chh - (total / maxv) * chh
        els = [
            T("h", m, 40, f"working-set strategy: {total} frames total", 13 if wide else 10, weight="bold"),
            CH("ch", chx, chy, chw, chh,
               [{"label": n, "value": v, "tone": "accent"} for n, v in zip(names, ws_sizes)],
               maxv, " pages", "working-set sizes"),
            LN("tot", [[chx, yt], [chx + chw, yt]], "danger", True),
            T("totlab", chx + 6, yt + 16, f"frames = {total}", 11, tone="danger"),
            T("st", m, 280 if wide else 290, "", 13 if wide else 11, mono=True, weight="bold"),
            T("note", W / 2, 320 if wide else 340, "", 13 if wide else 11, anchor="middle"),
        ]
        s0 = sum(ws_sizes)
        act, running = ws_strategy_decision(ws_sizes, total)
        steps = [
            {"caption": "The working-set strategy (GATE IT 2006): the OS tries to keep every RUNNING process's working set resident in "
                        "memory. Three processes are running; the machine has the frame budget shown by the red line.",
             "patches": [{"id": "st", "set": {"text": f"machine has {total} frames (red line)"}},
                         {"id": "note", "set": {"text": "goal: sum of running working sets ≤ frames"}}]},
            {"caption": f"P1's working set is {ws_sizes[0]} pages: its recent references touched {ws_sizes[0]} distinct pages.",
             "patches": [{"id": "ch", "set": {"bars": [{"label": "P1", "value": ws_sizes[0], "tone": "accent"},
                                                       {"label": "P2", "value": 0, "tone": "muted"},
                                                       {"label": "P3", "value": 0, "tone": "muted"}]}},
                         {"id": "st", "set": {"text": f"P1 WS = {ws_sizes[0]} pages"}},
                         {"id": "note", "set": {"text": f"P1 needs {ws_sizes[0]} frames to avoid faults"}}]},
            {"caption": f"P2's working set is {ws_sizes[1]} pages — the largest. P3's is {ws_sizes[2]}.",
             "patches": [{"id": "ch", "set": {"bars": [{"label": "P1", "value": ws_sizes[0], "tone": "accent"},
                                                       {"label": "P2", "value": ws_sizes[1], "tone": "accent"},
                                                       {"label": "P3", "value": ws_sizes[2], "tone": "accent"}]}},
                         {"id": "st", "set": {"text": f"P2 WS = {ws_sizes[1]}, P3 WS = {ws_sizes[2]}"}},
                         {"id": "note", "set": {"text": f"WS sizes: {ws_sizes}"}}]},
            {"caption": f"Sum of working sets = {ws_sizes[0]} + {ws_sizes[1]} + {ws_sizes[2]} = {s0} > {total} frames (red line): they cannot all "
                        "be resident — if the OS does nothing, every process thrashes. Decision: SUSPEND.",
             "patches": [{"id": "st", "set": {"text": f"Σ WS = {s0} > {total} frames -> must suspend someone", "tone": "danger"}},
                         {"id": "note", "set": {"text": f"{s0} > {total}: not enough frames for all three"}}]},
            {"caption": f"Rule: suspend the process with the LARGEST working set until the sum fits. Largest is P2 ({ws_sizes[1]} pages) -> "
                        f"suspend P2. Remaining: P1 + P3 = {ws_sizes[0] + ws_sizes[2]} ≤ {total} frames: they fit and stop faulting.",
             "patches": [{"id": "ch", "set": {"bars": [{"label": "P1", "value": ws_sizes[0], "tone": "accent"},
                                                       {"label": "P2", "value": ws_sizes[1], "tone": "muted"},
                                                       {"label": "P3", "value": ws_sizes[2], "tone": "accent"}]}},
                         {"id": "st", "set": {"text": "suspend P2 (WS 5) -> running sum 7 <= 10"}},
                         {"id": "note", "set": {"text": "suspend largest WS -> sum fits -> thrashing stops"}}]},
            {"caption": "The other half of the rule: if there are enough EXTRA frames, the OS initiates (resumes) another process. "
                        f"After suspending P2, {total - ws_sizes[0] - ws_sizes[2]} frames are spare — a suspended process may be started again. "
                        "Both halves together are what GATE IT 2006's answer D states (both 1 and 2 are done).",
             "patches": [{"id": "st", "set": {"text": f"spare {total - ws_sizes[0] - ws_sizes[2]} frames -> may initiate/resume a process"}},
                         {"id": "note", "set": {"text": "initiate if spare frames, suspend if Σ WS > frames — both true (IT 2006: D)", "weight": "bold", "tone": "success"}}]},
            {"caption": "Why this prevents thrashing: a suspended process's pages are swapped out, freeing frames so the running processes can "
                        "hold their whole working sets. CPU utilisation recovers because faults stop. This is load control — the OS controls "
                        "the degree of multiprogramming directly instead of letting the machine slide down the thrashing curve.",
             "patches": [{"id": "note", "set": {"text": "suspended process frees frames; running ones hold full working sets; faults stop"}}]},
            {"caption": f"Summary: with WS sizes {ws_sizes} and {total} frames, the strategy suspends the largest working set (P2) whenever the "
                        f"running sum exceeds the frames, and initiates a process when spare frames exist. That keeps Σ WS(running) ≤ frames at "
                        f"all times — the definition of a non-thrashing system.",
             "patches": [{"id": "st", "set": {"text": f"Σ WS(running) ≤ {total} always — no thrashing", "weight": "bold", "tone": "success"}},
                         {"id": "note", "set": {"text": "working-set strategy keeps Σ WS(running) ≤ frames", "weight": "bold", "tone": "success"}}]},
        ]
        return {"title": "The working-set strategy: suspend a process when the working sets don't fit",
                "height": 360 if wide else 380,
                "intro": f"Three processes with working sets {ws_sizes[0]}, {ws_sizes[1]}, {ws_sizes[2]} pages on a machine with {total} frames. Sum {sum(ws_sizes)} > {total}: someone must be suspended.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 9. Program structure: row vs column traversal of an array ────────────────
def array():
    rows = cols = 8
    epp = 8                      # one row = one page
    n_frames = 6
    f_row, h_row, d_row = array_faults(rows, cols, epp, n_frames, "row")
    f_col, h_col, d_col = array_faults(rows, cols, epp, n_frames, "col")
    assert (f_row, f_col, d_row) == (8, 64, 8)
    values = [[str((r * cols + c) // epp) for c in range(cols)] for r in range(rows)]

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        cell = 34 if wide else 30
        gx, gy = m, 80 if wide else 76
        els = [
            T("h", m, 40, "int A[8][8], row-major; 1 row = 1 page; 6 frames, LRU", 12 if wide else 10, weight="bold"),
            GD("grid", gx, gy, rows, cols, cell, values),
            T("path", m, gy + rows * cell + 30, "", 12 if wide else 11, mono=True),
            CH("ch", m, gy + rows * cell + 60 if wide else gy + rows * cell + 56, W - 2 * m, 110,
               [{"label": "row-major", "value": 0, "tone": "success"},
                {"label": "col-major", "value": 0, "tone": "danger"}], 64, " faults", "page faults"),
            T("note", W / 2, gy + rows * cell + 200 if wide else gy + rows * cell + 196, "", 13 if wide else 11, anchor="middle"),
        ]
        steps = [
            {"caption": "The array A[8][8] is stored ROW-major: element A[r][c] sits at offset r*8 + c. With one row (8 ints) per page, "
                        "row r IS page r — the grid shows each cell's page number. Same data, same frames: only the traversal order will change.",
             "patches": [{"id": "note", "set": {"text": "cell (r,c) lives on page r — number in cell = page"}}]},
        ]
        # row-major: walk row by row, highlighting the current row's cells
        for r in range(rows):
            steps.append({
                "caption": (f"Row-major step: row {r}. Accesses A[{r}][0..7] all live on page {r}. "
                            + ("First touch of page " + str(r) + " -> one fault; the other 7 accesses of the row hit."
                               if r < n_frames or True else "")),
                "patches": [
                    {"id": "grid", "set": {"highlight": [[r, c] for c in range(cols)]}},
                    {"id": "path", "set": {"text": f"row {r}: page {r} ×8 accesses (1 fault + 7 hits)"}},
                    {"id": "note", "set": {"text": f"traversing row {r} = page {r}: reused while resident"}},
                ]})
        steps += [
            {"caption": f"Row-major total: pages 0…7 touched in order, 8 accesses each -> {f_row} faults (one per page, with {n_frames} frames the "
                        f"early pages may be evicted late but each page is finished before moving on).",
             "patches": [{"id": "path", "set": {"text": "row order pages: 0×8, 1×8, …, 7×8  ->  8 faults"}},
                         {"id": "ch", "set": {"bars": [{"label": "row-major", "value": f_row, "tone": "success"},
                                                        {"label": "col-major", "value": 0, "tone": "danger"}]}},
                         {"id": "note", "set": {"text": f"row-major: {f_row} faults — each page reused 8 times while resident"}}]},
        ]
        # column-major: one column at a time, page = row of the cell
        for i in range(cols):
            hl = [[j, i] for j in range(rows)]
            steps.append({
                "caption": f"Column-major step: column {i}. Accesses A[0..7][{i}] jump 8 elements each — pages 0,1,2,…,7 in one column. With only {n_frames} frames, page 0 was already evicted by the time the next column starts.",
                "patches": [
                    {"id": "grid", "set": {"highlight": hl}},
                    {"id": "path", "set": {"text": f"col {i}: pages 0,1,…,7 (8 faults)", "tone": "danger"}},
                    {"id": "note", "set": {"text": f"column {i} touches all 8 pages; 6 frames -> every one faults"}},
                ]})
        steps += [
            {"caption": f"Column-major total: every column touches all 8 pages and {n_frames} < 8 frames, so every access faults: {f_col} faults.",
             "patches": [{"id": "path", "set": {"text": "col order pages: 0,1,…,7,0,1,…  ->  64 faults", "tone": "danger"}},
                         {"id": "ch", "set": {"bars": [{"label": "row-major", "value": f_row, "tone": "success"},
                                                        {"label": "col-major", "value": f_col, "tone": "danger"}]}},
                         {"id": "note", "set": {"text": f"col-major: {f_col} faults — stride = page size, nothing stays resident"}}]},
            {"caption": f"Same array, same {n_frames} frames, same LRU: {f_row} faults vs {f_col} faults — an {f_col // f_row}x difference made purely by "
                        "program structure. This is why 'program structure affects page faults' is a real GATE topic: traverse arrays in their "
                        "storage order, keep data structures compact, and the working set shrinks.",
             "patches": [{"id": "note", "set": {"text": f"{f_row} vs {f_col} faults — structure alone changes faults {f_col//f_row}x", "weight": "bold", "tone": "success"}}]},
        ]
        return {"title": "Program structure: row-major vs column-major traversal of the same array",
                "height": 560 if wide else 560,
                "intro": f"int A[8][8] stored row-major, one row per page, {n_frames} frames with LRU. Row traversal vs column traversal: count the faults of each.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 10. PYQ walkthrough: GATE 2023 (column traversal of D[128][128]) ────────
def pyq2023():
    rows = cols = 128
    epp = 512
    n_frames = 30
    f_col, h_col, d_col = array_faults(rows, cols, epp, n_frames, "col")
    f_row, _, _ = array_faults(rows, cols, epp, n_frames, "row")
    assert f_col == 4096 and f_row == 32 and d_col == 32
    # per-column page sequence for column 0: pages (128*j + 0)//512, j = 0..127
    col0 = [(128 * j) // epp for j in range(cols)]

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        els = [
            T("h", m, 40, "GATE 2023: D[128][128], 512/frame, 30 frames, LRU", 12 if wide else 10, weight="bold"),
            T("code", m, 70, "for i: for j: D[j][i] *= 10;  (col order)", 12 if wide else 11, mono=True),
            Q("pg", m, 100 if wide else 96, 30 if wide else 24, [], cap=12,
              label="pages touched in column i"),
            T("fr", m, 160 if wide else 150, "", 12 if wide else 11, mono=True),
            CH("ch", m, 200 if wide else 185, W - 2 * m, 110,
               [{"label": "faults/col", "value": 0}], 32, "", "faults in one column"),
            T("note", W / 2, 350 if wide else 330, "", 13 if wide else 11, anchor="middle"),
        ]
        # column 0 walkthrough: 32 distinct pages, 4 accesses each
        steps = [{
            "caption": "D[128][128] is row-major; a frame holds 512 ints = 4 rows, so the array spans 128*128/512 = 32 pages and the "
                        "process gets 30 frames. The code walks D[j][i] with j inner — COLUMN by column. Element D[j][i] is at index "
                        "j*128 + i; consecutive j jump 128 elements = a quarter page, so 4 accesses share a page, then the page changes.",
            "patches": [{"id": "note", "set": {"text": "array = 32 pages; 30 frames; column stride 128 elems = ¼ page"}}]}]
        seen = []
        nf = 0
        shown = 0
        for k, p in enumerate(col0):
            fault = p not in seen
            if fault:
                seen.append(p)
                nf += 1
            if k % 4 == 0 or k == len(col0) - 1:   # show the first access of each page + the last
                shown += 1
                qitems = [str(x) for x in seen[-12:]]
                steps.append({
                    "caption": (f"column 0, access {k+1}: D[{k}][0] -> index {128*k} -> page {p}. "
                                + (f"New page in this column -> with 30 frames and {len(seen)} pages already touched, it faults (evicting the LRU page)."
                                   if fault else "Same page as the previous 3 accesses -> hit.")),
                    "patches": [
                        {"id": "pg", "set": {"items": qitems}},
                        {"id": "fr", "set": {"text": f"col 0: {nf} distinct pages so far, {nf} faults", "tone": "danger" if fault else "success"}},
                        {"id": "ch", "set": {"bars": [{"label": "faults/col", "value": nf, "tone": "danger"}]}},
                        {"id": "note", "set": {"text": f"access {k+1}: page {p} {'FAULT' if fault else 'hit'}"}},
                    ]})
        steps.append({
            "caption": f"One column touches ALL {d_col} pages (pages 0…31, four accesses each). Since {d_col} > {n_frames}, every page of the column faults: "
                       f"{d_col} faults per column. The next column starts at page 0 again — already evicted — so it faults all over again.",
            "patches": [{"id": "fr", "set": {"text": f"each of the 128 columns: {d_col} faults"}},
                        {"id": "note", "set": {"text": f"32 pages > 30 frames -> all 32 fault, every column"}}]})
        steps.append({
            "caption": f"Total = 128 columns × {d_col} faults = {f_col}. GATE 2023's answer: 4096. For comparison, the row-major loop "
                        f"(for i: for j: D[i][j]) touches pages 0…31 in order, 512 accesses each: only {f_row} faults.",
            "patches": [{"id": "ch", "set": {"bars": [{"label": "faults/col", "value": d_col, "tone": "danger"}]}},
                        {"id": "note", "set": {"text": f"128 × 32 = {f_col} faults (col) vs {f_row} (row) — answer 4096", "weight": "bold", "tone": "success"}}]})
        return {"title": "PYQ walkthrough: GATE 2023 — column traversal of D[128][128] gives 4096 faults",
                "height": 390 if wide else 370,
                "intro": "D[128][128] row-major, 512 elements per frame (32 pages), 30 frames, LRU, loop `for i: for j: D[j][i] *= 10`. Walk column 0, then multiply by 128 columns.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 11. TLB reach vs the working set ─────────────────────────────────────────
def tlbreach():
    entries, page = 128, 4096
    reach = tlb_reach(entries, page)
    ws_pages = 200
    ws_bytes = ws_pages * page

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        maxv = ws_bytes
        els = [
            T("h", m, 40, "TLB reach vs working set", 13 if wide else 11, weight="bold"),
            CH("ch", m, 70, W - 2 * m, 170,
               [{"label": "TLB reach", "value": 0, "tone": "accent"},
                {"label": "working set", "value": 0, "tone": "warning"}], maxv, " B", "bytes covered"),
            T("note", W / 2, 290 if wide else 300, "", 13 if wide else 11, anchor="middle"),
        ]
        steps = [
            {"caption": "The TLB is a cache of translations, not of pages. Its size decides how much of memory it can vouch for at once. "
                        f"Here: {entries} entries, page size {page} B = {fmt(page/1024)} KB.",
             "patches": [{"id": "note", "set": {"text": f"TLB: {entries} entries × {fmt(page/1024)} KB pages"}}]},
            {"caption": f"TLB reach = entries × page size = {entries} × {page} = {fmt(reach)} B = {fmt(reach/2**20)} MB. That is the total memory whose "
                        f"translations can be cached: exactly {entries} pages.",
             "patches": [{"id": "ch", "set": {"bars": [{"label": "TLB reach", "value": reach, "tone": "accent"},
                                                       {"label": "working set", "value": 0, "tone": "warning"}]}},
                         {"id": "note", "set": {"text": f"reach = {entries} × {page} B = {fmt(reach/2**20)} MB = {entries} pages"}}]},
            {"caption": f"The process's working set is {ws_pages} pages, i.e. {ws_pages} × {page} B = {fmt(ws_bytes)} B = {fmt(ws_bytes/2**20)} MB of address space.",
             "patches": [{"id": "ch", "set": {"bars": [{"label": "TLB reach", "value": reach, "tone": "accent"},
                                                       {"label": "working set", "value": ws_bytes, "tone": "warning"}]}},
                         {"id": "note", "set": {"text": f"WS = {ws_pages} pages = {fmt(ws_bytes/2**20)} MB"}}]},
            {"caption": f"Compare: reach {fmt(reach/2**20)} MB vs working set {fmt(ws_bytes/2**20)} MB. The bar sticks out past the reach — the working set is bigger "
                        f"than what the TLB can cache ({ws_pages} pages > {entries} entries).",
             "patches": [{"id": "note", "set": {"text": f"WS {fmt(ws_bytes/2**20)} MB > reach {fmt(reach/2**20)} MB: TLB cannot cover the WS"}}]},
            {"caption": f"The pages themselves ARE all in memory — zero page faults. But references to the {ws_pages - entries} pages outside the reach "
                        f"MISS the TLB every time and pay a page-table walk in memory.",
             "patches": [{"id": "note", "set": {"text": f"{ws_pages - entries} pages resident but never TLB-cached: miss + walk, NO fault"}}]},
            {"caption": "Locality keeps the FAULT rate low, but the TLB HIT rate is capped by reach = entries × page size. These are two different "
                        "caches with two different sizes — do not confuse them.",
             "patches": [{"id": "note", "set": {"text": "fault rate capped by frames; TLB hit rate capped by reach"}}]},
            {"caption": f"What if the TLB had 256 entries instead? Reach = 256 × {page} = {fmt(2*reach)} B = {fmt(2*reach/2**20)} MB ≥ the working set "
                        f"{fmt(ws_bytes/2**20)} MB — now tlb_covers_ws(256, {page}, {ws_pages}) = {tlb_covers_ws(256, page, ws_pages)} and every working-set "
                        f"page can stay cached: full hit rate, still zero faults.",
             "patches": [{"id": "ch", "set": {"bars": [{"label": "TLB reach", "value": 2 * reach, "tone": "success"},
                                                       {"label": "working set", "value": ws_bytes, "tone": "warning"}]}},
                         {"id": "note", "set": {"text": f"256 entries: reach {fmt(2*reach/2**20)} MB >= WS -> full TLB coverage"}}]},
            {"caption": f"Rules: a TLB hit implies the page is in memory (a hit can never fault); a page in memory does NOT imply a TLB hit. "
                        f"tlb_covers_ws({entries}, {page}, {ws_pages}) = {tlb_covers_ws(entries, page, ws_pages)} here. Fixes: more entries, bigger pages, "
                        f"or per-process TLBs with ASIDs.",
             "patches": [{"id": "note", "set": {"text": f"hit => present; present =/> hit. reach {fmt(reach/2**20)} MB < WS {fmt(ws_bytes/2**20)} MB", "weight": "bold", "tone": "warning"}}]},
        ]
        return {"title": "TLB reach vs the working set: resident pages can still miss the TLB",
                "height": 330 if wide else 350,
                "intro": f"TLB with {entries} entries, {page} B pages: reach = {fmt(reach)} B. A working set of {ws_pages} pages needs {fmt(ws_bytes)} B. Compare.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 12. Minimum frames per process ───────────────────────────────────────────
def minframes():
    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        els = [
            T("h", m, 40, "minimum frames: an instruction that straddles pages", 12 if wide else 10, weight="bold"),
            CD("code", m, 70, W - 2 * m, 24, [
                "mov rax,[2050]  ; page 2 off 2",
                "add rax,[4098]  ; page 4 off 2",
                "; needs 2 frames minimum",
            ]),
            T("fr", m, 170 if wide else 180, "", 12 if wide else 11, mono=True),
            T("note", W / 2, 220 if wide else 240, "", 13 if wide else 11, anchor="middle"),
        ]
        steps = [
            {"caption": "Every process needs a MINIMUM number of frames. What sets it? The instruction set architecture — how many "
                        "different pages a single instruction can touch.",
             "patches": [{"id": "note", "set": {"text": "minimum frames per process: decided by the ISA"}}]},
            {"caption": "Example with 1 KB pages: address 2050 = page 2, offset 2 (2×1024 + 2 = 2050). So `mov rax, [2050]` touches page 2.",
             "patches": [{"id": "code", "set": {"current": 0}},
                         {"id": "fr", "set": {"text": "2050 = 2×1024 + 2 -> page 2, offset 2"}},
                         {"id": "note", "set": {"text": "split: page = addr // 1024, offset = addr % 1024"}}]},
            {"caption": "Address 4098 = 4×1024 + 2 = page 4, offset 2. The `add` touches page 4. One instruction now needs pages 2 AND 4 "
                        "resident at once — at least 2 frames.",
             "patches": [{"id": "code", "set": {"current": 1}},
                         {"id": "fr", "set": {"text": "4098 = 4×1024 + 2 -> page 4, offset 2; need pages 2 and 4"}},
                         {"id": "note", "set": {"text": "one instruction, two pages -> minimum 2 frames"}}]},
            {"caption": "With 2 frames: page 2 faults into frame 0, page 4 faults into frame 1, the instruction completes. 2 faults, then hits.",
             "patches": [{"id": "fr", "set": {"text": "2 frames: page2 F -> frame0, page4 F -> frame1, done", "tone": "success"}},
                         {"id": "note", "set": {"text": "enough frames -> instruction completes"}}]},
            {"caption": "With only 1 frame: page 2 faults in (frame 0), the retry faults on page 4 — evicting page 2 — the retry faults on "
                        "page 2 again — evicting page 4 — forever.",
             "patches": [{"id": "fr", "set": {"text": "1 frame: page2 F, page4 F (evicts 2), page2 F (evicts 4), ...", "tone": "danger"}},
                         {"id": "note", "set": {"text": "round-robin eviction between the two pages: 100% fault rate"}}]},
            {"caption": "The instruction can NEVER complete with 1 frame — the process thrashes on a single instruction, swapping the same "
                        "two pages in and out forever while the CPU waits on disk.",
             "patches": [{"id": "note", "set": {"text": "below the minimum -> infinite fault loop (thrashing of one instruction)"}}]},
            {"caption": "So the OS must guarantee every process at least the minimum number of frames before letting it run — otherwise the "
                        "process can only thrash. Frame-allocation schemes (equal / proportional) are always clamped at this minimum.",
             "patches": [{"id": "fr", "set": {"text": "allocation schemes are clamped at the ISA minimum"}},
                         {"id": "note", "set": {"text": "every process gets >= min frames, or it cannot run at all"}}]},
            {"caption": "So the minimum frames per process is decided by the ISA (how many pages one instruction can touch), NOT by RAM size, "
                        "page size or process count — GATE 2004's answer. The OS must give every process at least this many frames before it can run.",
             "patches": [{"id": "fr", "set": {"text": "min frames: from the ISA, not RAM/page size", "weight": "bold"}},
                         {"id": "note", "set": {"text": "min frames from the ISA; below it: permanent thrashing", "weight": "bold", "tone": "success"}}]},
        ]
        return {"title": "The minimum number of frames a process needs",
                "height": 260 if wide else 290,
                "intro": "An instruction whose operand can straddle a page boundary needs two frames. With one frame it faults forever.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 13. Fixes for thrashing ──────────────────────────────────────────────────
def fixes():
    f_col, _, _ = array_faults(128, 128, 512, 30, "col")
    f_row, _, _ = array_faults(128, 128, 512, 30, "row")
    f_ram, _, _ = array_faults(128, 128, 512, 64, "col")
    assert f_col == 4096 and f_row == 32 and f_ram == 32

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        els = [
            T("h", m, 40, "same column loop, four situations", 13 if wide else 11, weight="bold"),
            CH("ch", m, 70, W - 2 * m, 200,
               [{"label": "30 frames", "value": 0, "tone": "danger"},
                {"label": "row-major", "value": 0, "tone": "success"},
                {"label": "64 frames", "value": 0, "tone": "info"},
                {"label": "suspend 1", "value": 0, "tone": "warning"}], f_col, " faults", "page faults of the column loop"),
            T("note", W / 2, 310 if wide else 320, "", 13 if wide else 11, anchor="middle"),
        ]
        base_bars = [{"label": "30 frames", "value": f_col, "tone": "danger"},
                     {"label": "row-major", "value": 0, "tone": "success"},
                     {"label": "64 frames", "value": 0, "tone": "info"},
                     {"label": "suspend 1", "value": 0, "tone": "warning"}]
        steps = [
            {"caption": "When a machine thrashes, there are three legitimate fixes: change the program's structure, add memory, or control the "
                        "load (suspend processes). Same GATE 2023 column loop in all four bars — only the situation changes.",
             "patches": [{"id": "note", "set": {"text": "four situations, one loop — compare the fault counts"}}]},
            {"caption": "Baseline: the column loop with 30 frames for one process -> 4096 faults. The process's working set (32 pages) does not "
                        "fit in 30 frames: thrashing.",
             "patches": [{"id": "ch", "set": {"bars": [dict(b) for b in base_bars]}},
                         {"id": "note", "set": {"text": f"30 frames < 32-page WS: {f_col} faults — thrashing"}}]},
            {"caption": f"Fix 1 — program structure: traverse row-major instead. Same data, same 30 frames: {f_row} faults. Locality-friendly code "
                        "shrinks the working set itself, so it fits the frames it has.",
             "patches": [{"id": "ch", "set": {"bars": [{"label": "30 frames", "value": f_col, "tone": "danger"},
                                                       {"label": "row-major", "value": f_row, "tone": "success"},
                                                       {"label": "64 frames", "value": 0, "tone": "info"},
                                                       {"label": "suspend 1", "value": 0, "tone": "warning"}]}},
                         {"id": "note", "set": {"text": f"row-major: {f_row} faults — structure fix, no extra RAM"}}]},
            {"caption": f"Why structure works: row-major touches pages 0…31 in order, 512 accesses per page, so each page is finished before the "
                        f"next — only {f_row} faults even with 30 frames.",
             "patches": [{"id": "note", "set": {"text": f"row order = each page fully used before moving on: {f_row} faults"}}]},
            {"caption": f"Fix 2 — more memory: give the process 64 frames (or add RAM to the machine): the 32-page working set fits, {f_ram} faults. "
                        "More RAM cuts the fault rate, which is why adding memory speeds up a paging machine (GATE 2005).",
             "patches": [{"id": "ch", "set": {"bars": [{"label": "30 frames", "value": f_col, "tone": "danger"},
                                                       {"label": "row-major", "value": f_row, "tone": "success"},
                                                       {"label": "64 frames", "value": f_ram, "tone": "info"},
                                                       {"label": "suspend 1", "value": 0, "tone": "warning"}]}},
                         {"id": "note", "set": {"text": f"64 frames >= 32-page WS: {f_ram} faults — RAM fix"}}]},
            {"caption": "Fix 3 — load control (working-set strategy / PFF): suspend one of several processes so the others' working sets fit, or move "
                        "free frames to the thrashing process. Fewer processes with full working sets beat many starved ones.",
             "patches": [{"id": "ch", "set": {"bars": [{"label": "30 frames", "value": f_col, "tone": "danger"},
                                                       {"label": "row-major", "value": f_row, "tone": "success"},
                                                       {"label": "64 frames", "value": f_ram, "tone": "info"},
                                                       {"label": "suspend 1", "value": f_row, "tone": "warning"}]}},
                         {"id": "note", "set": {"text": "suspend a process -> its frames free up -> running WS fit -> faults collapse"}}]},
            {"caption": f"In this example suspending one of two processes (or PFF moving frames over) leaves 60 frames for the survivor — its 32-page "
                        f"working set fits, so it faults only {f_row} times. The OS trades degree of multiprogramming for low fault rate.",
             "patches": [{"id": "note", "set": {"text": f"load control: fewer processes, full working sets -> {f_row} faults"}}]},
            {"caption": f"Summary: {f_col} faults thrashing vs {f_row} faults with any one fix. Detect thrashing by watching the page-fault frequency "
                        f"(PFF) climb; then apply structure, memory, or load control — in that order of cheapness.",
             "patches": [{"id": "note", "set": {"text": f"{f_col} -> {f_row} faults: fix structure first, then RAM, then suspend", "weight": "bold", "tone": "success"}}]},
        ]
        return {"title": "Fixing thrashing: structure, memory, or load control",
                "height": 350 if wide else 360,
                "intro": f"The GATE 2023 column loop faults {f_col} times with 30 frames. Three remedies: row-major order ({f_row}), 64 frames ({f_ram}), or suspending a process.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 14. Two loops, two fault counts (code view) ──────────────────────────────
def struct():
    rows = cols = 8
    epp = 8
    n_frames = 6
    f_row, _, _ = array_faults(rows, cols, epp, n_frames, "row")
    f_col, _, _ = array_faults(rows, cols, epp, n_frames, "col")
    lines = [
        "for (i = 0; i < 8; i++)  // row",
        "  for (j = 0; j < 8; j++)",
        "    A[i][j] *= 10;",
        "",
        "for (i = 0; i < 8; i++)  // col",
        "  for (j = 0; j < 8; j++)",
        "    A[j][i] *= 10;",
    ]

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        els = [
            T("h", m, 40, "same array, two loops — watch the fault counters", 12 if wide else 10, weight="bold"),
            CD("code", m, 70, W - 2 * m, 24, lines),
            T("c1", m, 252 if wide else 262, "", 12 if wide else 11, mono=True),
            T("c2", m, 278 if wide else 288, "", 12 if wide else 11, mono=True),
            T("note", W / 2, 322 if wide else 332, "", 13 if wide else 11, anchor="middle"),
        ]
        steps = [
            {"caption": "Both loops do exactly the same 64 multiplications on the same array A[8][8]. The only difference is the order the "
                        "elements are visited — and with 6 frames that order decides everything.",
             "patches": [{"id": "note", "set": {"text": "same work, different order — the order decides the faults"}}]},
            {"caption": "Loop 1 starts (row-major): the outer loop fixes row i, the inner walks j. Line 1 highlighted.",
             "patches": [{"id": "code", "set": {"current": 0}},
                         {"id": "c1", "set": {"text": "row loop running..."}},
                         {"id": "note", "set": {"text": "loop 1: for i: for j: A[i][j]"}}]},
            {"caption": "A[i][j] with j inner walks memory in order: A[0][0..7] are all on page 0, then A[1][0..7] on page 1, etc. Each page is "
                        "reused 8 times while resident — locality in the code itself.",
             "patches": [{"id": "code", "set": {"current": 2}},
                         {"id": "c1", "set": {"text": f"row loop: {f_row} faults", "tone": "success"}},
                         {"id": "note", "set": {"text": f"row-major loop: {f_row} faults (1 per page)"}}]},
            {"caption": f"Loop 1 finishes: {f_row} faults for 64 multiplications.",
             "patches": [{"id": "c1", "set": {"text": f"row loop done: {f_row} faults", "tone": "success", "weight": "bold"}}]},
            {"caption": "Loop 2 starts (column-major): outer fixes column i, inner walks j over A[j][i]. Line 5 highlighted.",
             "patches": [{"id": "code", "set": {"current": 4}},
                         {"id": "c2", "set": {"text": "col loop running..."}},
                         {"id": "note", "set": {"text": "loop 2: for i: for j: A[j][i]"}}]},
            {"caption": "A[j][i] jumps 8 elements (= one page) per step: the page sequence is 0,1,2,…,7,0,1,… — and with 6 frames, by the time "
                        "page 0 comes back it has been evicted. Every access faults.",
             "patches": [{"id": "code", "set": {"current": 6}},
                         {"id": "c2", "set": {"text": f"col loop: {f_col} faults", "tone": "danger"}},
                         {"id": "note", "set": {"text": f"col-major loop: {f_col} faults — stride = 1 page"}}]},
            {"caption": f"Loop 2 finishes: {f_col} faults for the SAME 64 multiplications — {f_col // f_row}x worse.",
             "patches": [{"id": "c2", "set": {"text": f"col loop done: {f_col} faults", "tone": "danger", "weight": "bold"}}]},
            {"caption": f"Lesson: match the traversal to the storage order. Row-major array -> rows outside. It costs nothing and divides faults "
                        f"by {f_col // f_row} here — the cheapest performance fix in the whole chapter.",
             "patches": [{"id": "note", "set": {"text": f"{f_row} vs {f_col}: traverse in storage order", "weight": "bold", "tone": "success"}}]},
        ]
        return {"title": "Program structure in code: the same array, two loops, two fault counts",
                "height": 362 if wide else 372,
                "intro": f"A[8][8] row-major, 6 frames. Run the row-major loop ({f_row} faults), then the column-major loop ({f_col} faults).",
                "elements": els, "steps": steps}

    return responsive(build)


SCENES = {
    "os-working-sets-thrashing-locality": locality,
    "os-working-sets-thrashing-wsmodel": wsmodel,
    "os-working-sets-thrashing-pyq1992": pyq1992,
    "os-working-sets-thrashing-degree": degree,
    "os-working-sets-thrashing-curve": curve,
    "os-working-sets-thrashing-cause": cause,
    "os-working-sets-thrashing-pff": pff,
    "os-working-sets-thrashing-suspend": suspend,
    "os-working-sets-thrashing-array": array,
    "os-working-sets-thrashing-pyq2023": pyq2023,
    "os-working-sets-thrashing-tlbreach": tlbreach,
    "os-working-sets-thrashing-minframes": minframes,
    "os-working-sets-thrashing-fixes": fixes,
    "os-working-sets-thrashing-struct": struct,
}


if __name__ == "__main__":
    for name, fn in SCENES.items():
        assert len(name) <= 40, name
        spec = fn()
        assert 8 <= len(spec["steps"]) <= 60 and len(spec["elements"]) <= 400, name
        for s in spec["steps"]:
            assert len(s["caption"]) <= 400, (name, s["caption"][:80])
        save_viz(name, spec)
        print(f"{name}: {len(spec['steps'])} steps, {len(spec['elements'])} elements")
