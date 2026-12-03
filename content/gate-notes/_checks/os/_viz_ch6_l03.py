"""Scenes for OS Chapter 6, Lesson 3 (working sets and thrashing), generated
from oslib_c6_03.

Layout rules (scripts/gate-notes/viz-audit.mjs measures the phone layout in a
real browser): every text is at least 14 units on the wide canvas and 14 on
the narrow one (titles 18/16), no labels on lines/arrows, and only element
types whose text size the generator controls are used (text, box, grid) —
the engine's own table/chart/queue/code labels are drawn smaller than the
audit floor. Colours are roles only.

    python3 content/gate-notes/_checks/os/_viz_ch6_l03.py --write   # regenerate
    python3 content/gate-notes/_checks/os/_viz_ch6_l03.py           # check they are current
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from oslib_c6_03 import (working_set_trace, array_faults, thrashing_curve,  # noqa: E402
                        thrashing_point, pff_decision, pff_frames,
                        ws_strategy_decision, tlb_reach, tlb_covers_ws,
                        save_viz, fmt)
from _vizkit import responsive, num  # noqa: E402


# ── element constructors (text sizes: wide 15/18, narrow 14/16) ──────────────
def T(id, x, y, text, size, anchor="start", mono=False, weight="normal", tone=None):
    e = {"id": id, "type": "text", "x": x, "y": y, "text": text, "size": size,
         "anchor": anchor, "mono": mono, "weight": weight}
    if tone:
        e["tone"] = tone
    return e


def BX(id, x, y, w, h, label="", tone="ink", fill="none", size=15, mono=False):
    return {"id": id, "type": "box", "x": x, "y": y, "w": w, "h": h, "label": label,
            "tone": tone, "fill": fill, "size": size, "mono": mono}


def LN(id, pts, tone="ink", dashed=False):
    return {"id": id, "type": "line", "points": [[num(x), num(y)] for x, y in pts],
            "tone": tone, "dashed": dashed}


def GR(id, x, y, rows, cols, cell, values=None, highlight=None):
    e = {"id": id, "type": "grid", "x": x, "y": y, "rows": rows, "cols": cols,
         "cell": cell, "mono": True}
    if values:
        e["values"] = values
    if highlight:
        e["highlight"] = highlight
    return e


class Tbl:
    """A table drawn from boxes (the engine's `table` text is too small for the
    audit). One box per cell; steps patch each cell's label."""

    def __init__(self, tid, x, y, colw, rowh, nrows):
        self.tid, self.x, self.y, self.colw, self.rowh, self.nrows = tid, x, y, colw, rowh, nrows

    def els(self, size):
        out, xs, cx = [], [], self.x
        for w in self.colw:
            xs.append(cx)
            cx += w
        for r in range(self.nrows):
            for c, w in enumerate(self.colw):
                out.append(BX(f"{self.tid}{r}-{c}", xs[c], self.y + r * self.rowh,
                              w - 3, self.rowh - 3, "", tone="muted", size=size))
        return out

    def patch(self, rows, tones=None):
        ps = []
        for r, row in enumerate(rows):
            for c, val in enumerate(row):
                st = {"label": str(val)}
                if tones and (r, c) in tones:
                    st["tone"] = tones[(r, c)]
                ps.append({"id": f"{self.tid}{r}-{c}", "set": st})
        return ps


def bar_els(bid, x, y, labelw, maxw, h, label, value, maxv, unit, size, tone, hidden=False, rx=None):
    """One horizontal bar: fixed label text, a bar box, a right-anchored value.
    Geometry is fixed at creation (per layout); steps only toggle hidden/tone."""
    w = max(2, maxw * value / maxv) if maxv else 2
    bar = BX(f"{bid}-bar", x + labelw, y - h / 2, w, h, "", tone=tone, fill=tone, size=size)
    val = T(f"{bid}-val", rx if rx is not None else x + labelw + maxw + 58, y,
            f"{fmt(value)}{unit}", size, anchor="end", mono=True)
    if hidden:
        bar["hidden"] = True
        val["hidden"] = True
    return [
        T(f"{bid}-lab", x, y, label, size, weight="bold"),
        bar,
        val,
    ]


def bar_show(bid, tone=None):
    """Layout-independent step patch: reveal a pre-built bar (optionally re-tone)."""
    ps = [{"id": f"{bid}-bar", "set": {"hidden": False}}, {"id": f"{bid}-val", "set": {"hidden": False}}]
    if tone:
        ps[0]["set"]["tone"] = tone
        ps[0]["set"]["fill"] = tone
    return ps


def bar_tone(bid, tone):
    return [{"id": f"{bid}-bar", "set": {"tone": tone, "fill": tone}}]


# ── 1. Locality: references cluster in a small window ───────────────────────
def locality():
    refs = [0, 1, 2, 0, 1, 3, 0, 1, 2, 4, 0, 1, 2, 0, 1, 2]
    delta = 4
    ws, events = working_set_trace([str(r) for r in refs], delta)

    def build(W):
        wide = W > 400
        m = 20 if wide else 12
        ts, tt = (16, 19) if wide else (14, 16)
        cw = 46 if wide else 38
        x0 = m + (112 if wide else 88)
        els = [
            T("h", m, 30, f"reference string, window Δ = {delta}", tt, weight="bold"),
            T("refs", m, 62, "refs: " + " ".join(map(str, refs)), ts, mono=True),
            T("wl", m, 104, f"last {delta}:", ts),
        ]
        for k in range(delta):
            els.append(BX(f"w{k}", x0 + k * (cw + 4), 92, cw, 24, "", tone="muted", size=ts, mono=True))
        els += [
            T("cur", m, 148, "", ts, mono=True, weight="bold"),
            T("tally", m, 176, "", ts, mono=True),
            T("note", m, 212, "", ts),
        ]
        steps = [{
            "caption": "Locality of reference is an empirical property of real programs: over any short window, "
                       "a process touches only a small set of pages. Here a reference string of 16 pages is read "
                       "one at a time; the boxes show the last Δ = 4 references.",
            "patches": [{"id": "note", "set": {"text": "watch the window: few distinct pages"}}]}]
        win = []
        nf = 0
        for k, (r, ev) in enumerate(zip(refs, events)):
            fault = ev == "fault"
            nf += fault
            before = [w.split("@")[0] for w in win]
            win.append(f"{r}@{k + 1}")
            if len(win) > delta:
                win.pop(0)
            cells = [w.split("@")[0] for w in win] + [""] * (delta - len(win))
            steps.append({
                "caption": (f"Reference {k + 1}: page {r}. The last {delta} references were {before or ['-']}; "
                            + (f"page {r} is NOT among them -> it is a new page for this window ({nf} faults so far)."
                               if fault else
                               f"page {r} IS among them -> the process is still inside the same small set ({nf} faults so far).")),
                "patches": [
                    *[{"id": f"w{j}", "set": {"label": cells[j],
                                             "tone": "accent" if j == delta - 1 else "muted"}}
                      for j in range(delta)],
                    {"id": "cur", "set": {"text": f"ref {k+1}: page {r} {'NEW' if fault else 'in window'}",
                                           "tone": "danger" if fault else "success"}},
                    {"id": "tally", "set": {"text": f"faults {nf}/{k+1}  distinct {len(set(cells))}"}},
                    {"id": "note", "set": {"text": (f"page {r} outside window" if fault else
                                                    f"page {r} reused — locality")}},
                ]})
        steps.append({
            "caption": f"After {len(refs)} references only {nf} fell outside the last-{delta} window, and the window never held more than "
                       f"{delta} distinct pages. This clustering — a strong tendency, not a guarantee — is what makes demand paging work: "
                       f"the small resident set serves almost every reference.",
            "patches": [{"id": "note", "set": {"text": f"{nf}/{len(refs)} outside; window ≤ {delta} pages", "weight": "bold", "tone": "success"}}]})
        return {"title": "Locality of reference: a sliding window over a reference string",
                "height": 244,
                "intro": f"A process's references cluster: the last Δ = {delta} references almost always contain the next one. Watch the window boxes as 16 references arrive.",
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
        m = 20 if wide else 12
        ts, tt = (16, 19) if wide else (14, 16)
        tbl = Tbl("tb", m, 64, [30, 44, 108, 66, 62], 24, 1 + len(refs))
        els = [T("h", m, 32, f"working-set model, Δ = {delta}", tt, weight="bold")] + tbl.els(ts) + [
            T("note", m, 64 + (1 + len(refs)) * 24 + 26, "", ts),
        ]
        steps = [{
            "caption": "The working set W(t, Δ) of a process at time t is the set of DISTINCT pages referenced in the last Δ "
                       "references (times t−Δ+1 … t). It is the set of pages the process is actively using — and therefore "
                       "the number of frames it needs to run without faulting.",
            "patches": [{"id": "note", "set": {"text": "W(t,Δ) = distinct pages, last Δ refs"}}]},
            {"caption": "GATE's convention for faults: a reference at time t FAULTS if the page is not in W(t−1, Δ) — the working "
                       "set just BEFORE this reference. Frames needed at t are |W(t, Δ)| (the current reference included).",
             "patches": [{"id": "note", "set": {"text": "fault iff page ∉ W(t−1,Δ)"}}]}]
        rows = [list(hdr)]
        tones = {(0, c): "ink" for c in range(5)}
        for k, rec in enumerate(ws.trace):
            fault = rec["fault"]
            rows.append([str(rec["t"]), rec["page"], ",".join(rec["ws_before"]) or "-",
                         "FAULT" if fault else "hit", str(rec["frames"])])
            tones[(k + 1, 3)] = "danger" if fault else "success"
            steps.append({
                "caption": (f"t = {rec['t']}: page {rec['page']}. Before it, W = {{{', '.join(rec['ws_before']) or '∅'}}}. "
                            + (f"Page {rec['page']} is NOT in the working set -> PAGE FAULT; it is loaded and the process now needs {rec['frames']} frames."
                               if fault else
                               f"Page {rec['page']} IS in the working set -> hit, no disk I/O; the working set now holds {rec['frames']} pages.")),
                "patches": tbl.patch(rows, tones) + [
                    {"id": "note", "set": {"text": f"t={rec['t']} p{rec['page']}: {'FAULT' if fault else 'hit'}, {rec['frames']} fr"}},
                ]})
        steps.append({
            "caption": f"Over the {len(refs)} references: {ws.faults} faults, and the working set stayed small (at most {max(ws.sizes)} pages, "
                       f"average {fmt(ws.avg_frames)} frames). If the OS gives the process |W| frames, almost every reference hits — that is the whole idea of the model.",
            "patches": [{"id": "note", "set": {"text": f"{ws.faults} faults/{len(refs)}, avg {fmt(ws.avg_frames)} fr", "weight": "bold", "tone": "success"}}]})
        return {"title": "The working-set model: W(t, Δ) computed reference by reference",
                "height": 64 + (1 + len(refs)) * 24 + 60,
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
        m = 20 if wide else 12
        ts, tt = (16, 19) if wide else (14, 16)
        tbl = Tbl("tb", m, 92, [28, 42, 118, 62, 44], 24, 1 + len(refs))
        els = [
            T("h", m, 30, "GATE 1992: Δ = 4, init WS {a,d,e}", tt, weight="bold"),
            T("refs", m, 60, "refs: " + " ".join(refs), ts, mono=True),
        ] + tbl.els(ts) + [
            T("fr", m, 92 + (1 + len(refs)) * 24 + 24, "", ts, mono=True),
            T("note", m, 92 + (1 + len(refs)) * 24 + 52, "", ts),
        ]
        steps = [{
            "caption": "GATE 1992: the page reference string is c c d b c e c e a d and the working-set window is Δ = 4. The initial "
                       "working set at t = 0 is {a, d, e} (a referenced at t = 0, d at t = −1, e at t = −2). A reference faults when "
                       "its page is not in the working set of the previous 4 references.",
            "patches": [{"id": "note", "set": {"text": "fault iff page ∉ W(t−1, 4)"}}]}]
        rows = [list(hdr)]
        tones = {(0, c): "ink" for c in range(5)}
        run_f, run_sum = 0, 0
        for k, rec in enumerate(ws.trace):
            fault = rec["fault"]
            run_f += fault
            run_sum += rec["frames"]
            rows.append([str(rec["t"]), rec["page"], ",".join(rec["ws_before"]),
                         "FAULT" if fault else "hit", str(rec["frames"])])
            tones[(k + 1, 3)] = "danger" if fault else "success"
            steps.append({
                "caption": (f"t = {rec['t']}: reference {rec['page']}. W(t−1, 4) = {{{', '.join(rec['ws_before'])}}}. "
                            + (f"{rec['page']} ∉ W -> PAGE FAULT ({run_f} so far). After it, W(t,4) needs {rec['frames']} frames."
                               if fault else
                               f"{rec['page']} ∈ W -> hit. After it, W(t,4) needs {rec['frames']} frames.")),
                "patches": tbl.patch(rows, tones) + [
                    {"id": "fr", "set": {"text": f"faults {run_f}  Σ|W| {run_sum}  avg {fmt(run_sum/(k+1))}",
                                         "tone": "danger" if fault else "success"}},
                    {"id": "note", "set": {"text": f"t={rec['t']} {rec['page']}: {'FAULT' if fault else 'hit'}"}},
                ]})
        steps.append({
            "caption": f"Total: {ws.faults} page faults. Average frames = Σ|W(t,4)| / 10 = {sum(ws.sizes)}/10 = {fmt(ws.avg_frames)}. "
                       "Both numbers match GATE 1992's key: 5 faults, average 3.2 frames. The working-set model turns 'how many frames "
                       "does this process need' into a count of distinct pages in a sliding window.",
            "patches": [{"id": "note", "set": {"text": f"answer: {ws.faults} faults, avg {fmt(ws.avg_frames)} fr", "weight": "bold", "tone": "success"}}]})
        return {"title": "PYQ walkthrough: GATE 1992 — working set with Δ = 4",
                "height": 92 + (1 + len(refs)) * 24 + 92,
                "intro": "Reference string c c d b c e c e a d, window Δ = 4, initial working set {a, d, e}. Compute the working set at each reference: count the faults and the average number of frames.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 4. Degree of multiprogramming: frames per process shrink ─────────────────
def degree():
    total, need, maxd = 100, 10, 12

    def build(W):
        wide = W > 400
        m = 20 if wide else 12
        ts, tt = (16, 19) if wide else (14, 16)
        pw = 20 if wide else 18
        gap = 4 if wide else 3
        xn = m + 40 + (W - 2 * m - 114) * need / total   # x of the "need" marker
        els = [
            T("h", m, 30, f"{total} frames, each needs {need} pages", tt, weight="bold"),
        ]
        for k in range(maxd):
            els.append(BX(f"p{k}", m + k * (pw + gap), 62, pw, 22, "", tone="muted", size=ts, mono=True))
        els += [
            T("bl", m, 112, "frames each:", ts),
            LN("need", [[xn, 100], [xn, 126]], "danger", True),
            T("needlab", xn, 146, f"need {need}", ts, anchor="middle", tone="danger"),
            T("val", m + 92, 112, "", ts, mono=True, weight="bold"),
            T("note", m, 180, "", ts),
        ]
        steps = [{
            "caption": f"A machine has {total} frames. Every process needs about {need} pages in memory to run without thrashing "
                       "(its working set). The degree of multiprogramming (DMP) is how many processes run at once; adding a process "
                       "divides the frames.",
            "patches": [{"id": "note", "set": {"text": f"DMP up -> frames each = {total}/d down"}}]}]
        for d in range(1, maxd + 1):
            each = total // d
            ok = each >= need
            steps.append({
                "caption": (f"DMP = {d}: {d} processes share {total} frames -> {each} frames each"
                            + (f" (plus {total - each * d} free). {each} ≥ {need}: every process fits its working set — no thrashing."
                               if ok else
                               f" (plus {total - each * d} free). {each} < {need}: working sets do NOT fit — faults explode: thrashing.")),
                "patches": [
                    *[{"id": f"p{k}", "set": {"label": f"P{k+1}" if k < d else "", "tone": "accent" if k < d else "muted"}}
                      for k in range(maxd)],
                    {"id": "val", "set": {"text": f"{total}//{d} = {each} fr", "tone": "success" if ok else "danger"}},
                    {"id": "note", "set": {"text": f"d={d}: {each} each {'OK' if ok else 'THRASH'}",
                                           "tone": "success" if ok else "danger", "weight": "bold" if not ok else "normal"}},
                ]})
        steps.append({
            "caption": f"The knee is at DMP = {thrashing_point(need, total)}: with {total} frames and {need}-page working sets, up to {thrashing_point(need, total)} "
                       f"processes run cleanly; beyond that each process gets fewer frames than its working set needs, so it faults on "
                       f"almost every access. More processes then means LESS CPU doing useful work — the thrashing curve's collapse.",
            "patches": [{"id": "note", "set": {"text": f"knee d*={thrashing_point(need, total)}: then thrashing", "weight": "bold", "tone": "danger"}}]})
        return {"title": "Degree of multiprogramming: frames per process vs the working-set need",
                "height": 214,
                "intro": f"{total} frames, each process needs {need} pages. Add processes one by one: frames each = {total}/d falls below {need} at d = {thrashing_point(need, total) + 1}.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 5. The thrashing curve: CPU utilisation vs DMP ───────────────────────────
def curve():
    need, total, maxd = 10, 100, 11
    pts = thrashing_curve(need, total, maxd, io_share=0.5, fault_factor=1000)
    knee = thrashing_point(need, total)

    def build(W):
        wide = W > 400
        m = 20 if wide else 12
        ts, tt = (16, 19) if wide else (14, 16)
        rowH = 26
        labelw, maxw, bh = 34, W - 2 * m - 34 - 52, 18
        y0 = 64
        els = [T("h", m, 30, "CPU utilisation vs DMP", tt, weight="bold")]
        for k, (d, u) in enumerate(pts):
            tone = "danger" if total / d < need else ("accent" if d == knee else "success")
            els += bar_els(f"b{k}", m, y0 + k * rowH, labelw, maxw, bh, f"d={d}", u, 1.0, "%", ts, tone, hidden=True, rx=W - m)
        els.append(LN("axis", [[m, y0 + len(pts) * rowH + 6], [W - m, y0 + len(pts) * rowH + 6]], "muted"))
        els.append(T("note", m, y0 + len(pts) * rowH + 32, "", ts))
        steps = [{
            "caption": "The classic thrashing figure: x-axis = degree of multiprogramming (processes running), y-axis = CPU "
                       "utilisation (fraction of time doing useful work). Model: each well-fed process keeps the CPU busy half "
                       "the time (the rest is I/O waits); a thrashing process is 1000x slower because nearly every access faults.",
            "patches": [{"id": "note", "set": {"text": "watch the bars rise, peak, collapse"}}]}]
        for k, (d, u) in enumerate(pts):
            thrashing = total / d < need
            steps.append({
                "caption": (f"DMP = {d}: frames per process = {total // d}. "
                            + (f"≥ {need}: all {d} processes fit their working sets; utilisation rises to {fmt(u*100)}%."
                               if not thrashing else
                               f"< {need}: working sets do not fit — every process faults constantly; utilisation collapses to {fmt(u*100)}%.")),
                "patches": [
                    *[p for j in range(k + 1) for p in bar_show(f"b{j}")],
                    {"id": "note", "set": {"text": f"DMP {d}: util {fmt(u*100)}%" +
                                           ("  <- knee" if d == knee else ""),
                                           "tone": "danger" if thrashing else ("accent" if d == knee else "success")}},
                ]})
        steps.append({
            "caption": f"The curve peaks at DMP = {knee} (utilisation {fmt(pts[knee-1][1]*100)}%) and collapses for DMP > {knee}: adding processes past the knee "
                       f"makes the machine SLOWER, because the CPU spends its time servicing page faults instead of running processes. "
                       f"This is thrashing — and GATE 1997's key: it implies excessive page I/O.",
            "patches": [{"id": "note", "set": {"text": f"peak d={knee}, then collapse: thrashing", "weight": "bold", "tone": "danger"}}]})
        return {"title": "The thrashing curve: CPU utilisation against degree of multiprogramming",
                "height": y0 + len(pts) * rowH + 70,
                "intro": f"Model: {total} frames, each process needs {need} pages, a well-fed process uses the CPU 50% of the time, a faulting access is 1000x slower. The knee is at DMP = {knee}.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 6. The cause: too few frames -> a fault on every access ──────────────────
def cause():
    n_frames = 3
    refs = list(range(8)) + list(range(4))
    frames = []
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
        m = 20 if wide else 12
        ts, tt = (16, 19) if wide else (14, 16)
        cw = 60 if wide else 52
        els = [
            T("h", m, 30, f"WS = 8 pages, only {n_frames} frames", tt, weight="bold"),
            T("fl", m, 78, "frames:", ts),
        ]
        for k in range(n_frames):
            els.append(BX(f"f{k}", m + 74 + k * (cw + 6), 64, cw, 28, "", tone="muted", size=ts, mono=True))
        els += [
            T("cur", m, 128, "", ts, mono=True, weight="bold"),
            T("tally", m, 156, "", ts, mono=True),
            T("note", m, 192, "", ts),
        ]
        steps = [{
            "caption": "Thrashing's cause in one picture: a process whose working set is 8 pages but which gets only 3 frames. "
                       "It cycles through pages 0,1,2,…,7,0,1,2,3. Watch the frames: every new page must evict another, and by the "
                       "time the process comes back to an evicted page, that page is gone.",
            "patches": [{"id": "note", "set": {"text": "8-page WS in 3 frames: nothing stays"}}]}]
        nf = 0
        for k, (r, fault, fr) in enumerate(rows):
            nf += fault
            steps.append({
                "caption": (f"Reference {k+1}: page {r}. " +
                            (f"Not in any of the {n_frames} frames -> PAGE FAULT; it is loaded, evicting page {rows[k-1][2][0] if fault and len(fr) == n_frames else '(free slot)'}."
                             if fault else "Already resident -> hit.")),
                "patches": [
                    *[{"id": f"f{j}", "set": {"label": str(fr[j]) if j < len(fr) else "",
                                             "tone": "accent" if j == len(fr) - 1 else "muted"}}
                      for j in range(n_frames)],
                    {"id": "cur", "set": {"text": f"ref {k+1}: page {r} {'FAULT' if fault else 'hit'}",
                                           "tone": "danger" if fault else "success"}},
                    {"id": "tally", "set": {"text": f"faults {nf}/{k+1}"}},
                    {"id": "note", "set": {"text": f"page {r}: {'FAULT' if fault else 'hit'}"}},
                ]})
        steps.append({
            "caption": f"Result: {n_faults} faults in {len(refs)} references — the process faults on nearly EVERY access. The CPU spends all "
                       f"its time in the page-fault handler (disk I/O), not running the process: this is thrashing. The fix is to give the "
                       f"process at least its working-set size in frames (or suspend it).",
            "patches": [{"id": "note", "set": {"text": f"{n_faults}/{len(refs)} faults: THRASHING", "weight": "bold", "tone": "danger"}}]})
        return {"title": "Why thrashing happens: working set bigger than the frames given",
                "height": 226,
                "intro": f"A process cycles through 8 pages but has only {n_frames} frames. Every reference faults — the machine thrashes.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 7. Page-fault frequency control ──────────────────────────────────────────
def pff():
    upper, lower = 0.40, 0.10
    series = [0.02, 0.05, 0.12, 0.30, 0.55, 0.20]
    frames0, minf, maxf = 5, 2, 8
    maxv = 0.6

    def build(W):
        wide = W > 400
        m = 20 if wide else 12
        ts, tt = (16, 19) if wide else (14, 16)
        x0, x1 = m + 8, W - m - 8
        gy, gh = 96, 20

        def X(p):
            return x0 + (x1 - x0) * p / maxv
        els = [
            T("h", m, 30, "PFF control band", tt, weight="bold"),
            BX("band", X(lower), gy - gh / 2, X(upper) - X(lower), gh, "", tone="success", fill="success", size=ts),
            LN("axis", [[x0, gy + 22], [x1, gy + 22]], "muted"),
            T("z0", x0, gy + 40, "0", ts, anchor="middle"),
            T("z1", x1, gy + 40, "0.6", ts, anchor="middle"),
            T("ul", X(upper), gy - 26, "U 0.40", ts, anchor="middle", tone="danger"),
            T("ll", X(lower), gy + 58, "L 0.10", ts, anchor="middle", tone="success"),
        ]
        for k, p in enumerate(series):
            els.append(BX(f"m{k}", X(p) - 4, gy - 15, 8, 30, "", tone="muted", size=ts))
        els += [
            T("fr", m, 196, "", ts, mono=True, weight="bold"),
            T("note", m, 228, "", ts),
        ]
        steps = [{
            "caption": "The page-fault frequency (PFF) of a process is the fraction of its references that fault. The OS watches it "
                       f"against two bounds: upper = {upper}, lower = {lower}. The process starts with {frames0} frames.",
            "patches": [{"id": "note", "set": {"text": f"band [{lower}, {upper}]; start {frames0} frames"}}]}]
        f = frames0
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
                    {"id": f"m{k}", "set": {"tone": tone, "fill": tone}},
                    {"id": "fr", "set": {"text": f"PFF {p:.2f}: {f}->{f2} fr {why}", "tone": tone}},
                    {"id": "note", "set": {"text": f"PFF {p:.2f}: {why}"}},
                ]})
            f = f2
        steps.append({
            "caption": "The PFF scheme keeps each process's fault rate in a healthy band by moving frames between processes: allocate more "
                       f"when PFF > {upper} (up to {maxf}), take one back when PFF < {lower} (down to {minf}). If no frame is free when a process "
                       "thrashes, the working-set strategy suspends it instead (next scene).",
            "patches": [{"id": "note", "set": {"text": "in band -> stable; no free frame -> suspend", "weight": "bold", "tone": "success"}}]})
        return {"title": "Page-fault frequency control: upper and lower bounds on the fault rate",
                "height": 262,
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
        m = 20 if wide else 12
        ts, tt = (16, 19) if wide else (14, 16)
        rowH = 30
        labelw, maxw, bh = 40, W - 2 * m - 40 - 66, 20
        y0 = 72
        maxv = 12.0
        xt = m + labelw + maxw * total / maxv
        els = [T("h", m, 30, f"working-set strategy: {total} frames", tt, weight="bold")]
        for k, n in enumerate(names):
            els += bar_els(f"b{k}", m, y0 + k * rowH, labelw, maxw, bh, n, ws_sizes[k], maxv, " pg", ts, "accent", rx=W - m)
        els += [
            LN("tot", [[xt, y0 - 12], [xt, y0 + 3 * rowH - 6]], "danger", True),
            T("totlab", xt, y0 + 3 * rowH + 12, f"frames {total}", ts, anchor="middle", tone="danger"),
            T("st", m, y0 + 3 * rowH + 40, "", ts, mono=True, weight="bold"),
            T("note", m, y0 + 3 * rowH + 68, "", ts),
        ]
        s0 = sum(ws_sizes)
        act, running = ws_strategy_decision(ws_sizes, total)
        assert act == "suspend"

        def bars(tones):
            return [p for k in range(3) for p in bar_tone(f"b{k}", tones[k])]
        steps = [
            {"caption": "The working-set strategy (GATE IT 2006): the OS tries to keep every RUNNING process's working set resident in "
                        "memory. Three processes are running; the machine has the frame budget shown by the red line.",
             "patches": bars(["accent", "accent", "accent"]) + [
                 {"id": "st", "set": {"text": f"machine has {total} frames (red line)"}},
                 {"id": "note", "set": {"text": "goal: Σ WS(running) ≤ frames"}}]},
            {"caption": f"P1's working set is {ws_sizes[0]} pages: its recent references touched {ws_sizes[0]} distinct pages.",
             "patches": bars(["accent", "muted", "muted"]) + [
                 {"id": "st", "set": {"text": f"P1 WS = {ws_sizes[0]} pages"}},
                 {"id": "note", "set": {"text": f"P1 needs {ws_sizes[0]} frames"}}]},
            {"caption": f"P2's working set is {ws_sizes[1]} pages — the largest. P3's is {ws_sizes[2]}.",
             "patches": bars(["accent", "accent", "accent"]) + [
                 {"id": "st", "set": {"text": f"P2 WS {ws_sizes[1]}, P3 WS {ws_sizes[2]}"}},
                 {"id": "note", "set": {"text": f"WS sizes: {ws_sizes}"}}]},
            {"caption": f"Sum of working sets = {ws_sizes[0]} + {ws_sizes[1]} + {ws_sizes[2]} = {s0} > {total} frames (red line): they cannot all "
                        "be resident — if the OS does nothing, every process thrashes. Decision: SUSPEND.",
             "patches": bars(["accent", "accent", "accent"]) + [
                 {"id": "st", "set": {"text": f"Σ WS {s0} > {total} -> suspend", "tone": "danger"}},
                 {"id": "note", "set": {"text": f"{s0} > {total}: not enough frames"}}]},
            {"caption": f"Rule: suspend the process with the LARGEST working set until the sum fits. Largest is P2 ({ws_sizes[1]} pages) -> "
                        f"suspend P2. Remaining: P1 + P3 = {ws_sizes[0] + ws_sizes[2]} ≤ {total} frames: they fit and stop faulting.",
             "patches": bars(["accent", "muted", "accent"]) + [
                 {"id": "st", "set": {"text": f"suspend P2 -> sum {ws_sizes[0]+ws_sizes[2]} ≤ {total}"}},
                 {"id": "note", "set": {"text": "suspend largest WS -> faults stop"}}]},
            {"caption": "The other half of the rule: if there are enough EXTRA frames, the OS initiates (resumes) another process. "
                        f"After suspending P2, {total - ws_sizes[0] - ws_sizes[2]} frames are spare — a suspended process may be started again. "
                        "Both halves together are what GATE IT 2006's answer D states (both 1 and 2 are done).",
             "patches": [{"id": "st", "set": {"text": f"spare {total-ws_sizes[0]-ws_sizes[2]} -> may initiate"}},
                         {"id": "note", "set": {"text": "initiate if spare; suspend if Σ>f (D)", "weight": "bold", "tone": "success"}}]},
            {"caption": "Why this prevents thrashing: a suspended process's pages are swapped out, freeing frames so the running processes can "
                        "hold their whole working sets. CPU utilisation recovers because faults stop. This is load control — the OS controls "
                        "the degree of multiprogramming directly instead of letting the machine slide down the thrashing curve.",
             "patches": [{"id": "note", "set": {"text": "suspend frees frames; faults stop"}}]},
            {"caption": f"Summary: with WS sizes {ws_sizes} and {total} frames, the strategy suspends the largest working set (P2) whenever the "
                        f"running sum exceeds the frames, and initiates a process when spare frames exist. That keeps Σ WS(running) ≤ frames at "
                        f"all times — the definition of a non-thrashing system.",
             "patches": bars(["accent", "muted", "accent"]) + [
                 {"id": "st", "set": {"text": f"Σ WS(running) ≤ {total} always", "weight": "bold", "tone": "success"}},
                 {"id": "note", "set": {"text": "working-set strategy: no thrashing", "weight": "bold", "tone": "success"}}]},
        ]
        return {"title": "The working-set strategy: suspend a process when the working sets don't fit",
                "height": y0 + 3 * rowH + 108,
                "intro": f"Three processes with working sets {ws_sizes[0]}, {ws_sizes[1]}, {ws_sizes[2]} pages on a machine with {total} frames. Sum {sum(ws_sizes)} > {total}: someone must be suspended.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 9. Program structure: row vs column traversal of an array ────────────────
def array():
    rows = cols = 8
    epp = 8
    n_frames = 6
    f_row, _, _ = array_faults(rows, cols, epp, n_frames, "row")
    f_col, _, _ = array_faults(rows, cols, epp, n_frames, "col")
    assert (f_row, f_col) == (8, 64)
    values = [[str((r * cols + c) // epp) for c in range(cols)] for r in range(rows)]

    def build(W):
        wide = W > 400
        m = 20 if wide else 12
        ts, tt = (16, 19) if wide else (14, 16)
        cell = 40 if wide else 36
        gy = 64
        gh = rows * cell
        labelw, maxw, bh = 76, W - 2 * m - 76 - 56, 18
        yb = gy + gh + 52
        els = [
            T("h", m, 30, "A[8][8], 1 row = 1 page, 6 frames", tt, weight="bold"),
            GR("grid", m, gy, rows, cols, cell, values),
            T("path", m, gy + gh + 26, "", ts, mono=True),
        ]
        els += bar_els("br", m, yb, labelw, maxw, bh, "row-major", f_row, 64, " f", ts, "success", hidden=True, rx=W - m)
        els += bar_els("bc", m, yb + 30, labelw, maxw, bh, "col-major", f_col, 64, " f", ts, "danger", hidden=True, rx=W - m)
        els.append(T("note", m, yb + 66, "", ts))
        steps = [
            {"caption": "The array A[8][8] is stored ROW-major: element A[r][c] sits at offset r*8 + c. With one row (8 ints) per page, "
                        "row r IS page r — the grid shows each cell's page number. Same data, same frames: only the traversal order will change.",
             "patches": [{"id": "note", "set": {"text": "cell (r,c) lives on page r"}}]},
        ]
        for r in range(rows):
            steps.append({
                "caption": f"Row-major step: row {r}. Accesses A[{r}][0..7] all live on page {r}. First touch of page {r} -> one fault; the other 7 accesses of the row hit.",
                "patches": [
                    {"id": "grid", "set": {"highlight": [[r, c] for c in range(cols)]}},
                    {"id": "path", "set": {"text": f"row {r}: page {r} x8 (1 fault)"}},
                    {"id": "note", "set": {"text": f"row {r} = page {r}: reused"}},
                ]})
        steps.append({
            "caption": f"Row-major total: pages 0…7 touched in order, 8 accesses each -> {f_row} faults (one per page).",
            "patches": bar_show("br") + [
                {"id": "path", "set": {"text": f"row order -> {f_row} faults"}},
                {"id": "note", "set": {"text": f"row-major: {f_row} faults"}}]})
        for i in range(cols):
            steps.append({
                "caption": f"Column-major step: column {i}. Accesses A[0..7][{i}] jump 8 elements each — pages 0,1,2,…,7 in one column. With only {n_frames} frames, page 0 was already evicted by the time the next column starts.",
                "patches": [
                    {"id": "grid", "set": {"highlight": [[j, i] for j in range(rows)]}},
                    {"id": "path", "set": {"text": f"col {i}: pages 0..7 (8 faults)", "tone": "danger"}},
                    {"id": "note", "set": {"text": f"col {i}: all 8 pages fault"}},
                ]})
        steps += [
            {"caption": f"Column-major total: every column touches all 8 pages and {n_frames} < 8 frames, so every access faults: {f_col} faults.",
             "patches": bar_show("bc") + [
                 {"id": "path", "set": {"text": f"col order -> {f_col} faults", "tone": "danger"}},
                 {"id": "note", "set": {"text": f"col-major: {f_col} faults"}}]},
            {"caption": f"Same array, same {n_frames} frames, same LRU: {f_row} faults vs {f_col} faults — an {f_col // f_row}x difference made purely by "
                        "program structure. Traverse arrays in their storage order and the working set shrinks.",
             "patches": [{"id": "note", "set": {"text": f"{f_row} vs {f_col} faults: {f_col//f_row}x apart", "weight": "bold", "tone": "success"}}]},
        ]
        return {"title": "Program structure: row-major vs column-major traversal of the same array",
                "height": yb + 100,
                "intro": f"int A[8][8] stored row-major, one row per page, {n_frames} frames with LRU. Row traversal vs column traversal: count the faults of each.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 10. PYQ walkthrough: GATE 2023 (column traversal of D[128][128]) ────────
def pyq2023():
    rows = cols = 128
    epp = 512
    n_frames = 30
    f_col, _, d_col = array_faults(rows, cols, epp, n_frames, "col")
    f_row, _, _ = array_faults(rows, cols, epp, n_frames, "row")
    assert f_col == 4096 and f_row == 32 and d_col == 32
    col0 = [(128 * j) // epp for j in range(cols)]

    def build(W):
        wide = W > 400
        m = 20 if wide else 12
        ts, tt = (16, 19) if wide else (14, 16)
        els = [
            T("h", m, 30, "GATE 2023: D[128][128], 30 frames", tt, weight="bold"),
            T("code", m, 60, "for i: for j: D[j][i] *= 10", ts, mono=True),
            T("fr", m, 92, "", ts, mono=True),
            T("note", m, 124, "", ts),
        ]
        steps = [{
            "caption": "D[128][128] is row-major; a frame holds 512 ints = 4 rows, so the array spans 128*128/512 = 32 pages and the "
                        "process gets 30 frames. The code walks D[j][i] with j inner — COLUMN by column. Element D[j][i] is at index "
                        "j*128 + i; consecutive j jump 128 elements = a quarter page, so 4 accesses share a page, then the page changes.",
            "patches": [{"id": "note", "set": {"text": "array 32 pages > 30 frames"}}]}]
        seen = []
        nf = 0
        for k, p in enumerate(col0):
            fault = p not in seen
            if fault:
                seen.append(p)
                nf += 1
            if k % 4 == 0 or k == len(col0) - 1:
                steps.append({
                    "caption": (f"column 0, access {k+1}: D[{k}][0] -> index {128*k} -> page {p}. "
                                + (f"New page in this column -> with 30 frames and {len(seen)} pages already touched, it faults (evicting the LRU page)."
                                   if fault else "Same page as the previous 3 accesses -> hit.")),
                    "patches": [
                        {"id": "fr", "set": {"text": f"col0: {nf} pages, {nf} faults", "tone": "danger" if fault else "success"}},
                        {"id": "note", "set": {"text": f"access {k+1}: page {p} {'F' if fault else 'hit'}"}},
                    ]})
        steps.append({
            "caption": f"One column touches ALL {d_col} pages (pages 0…31, four accesses each). Since {d_col} > {n_frames}, every page of the column faults: "
                       f"{d_col} faults per column. The next column starts at page 0 again — already evicted — so it faults all over again.",
            "patches": [
                {"id": "fr", "set": {"text": f"each column: {d_col} faults"}},
                {"id": "note", "set": {"text": f"32 pages > 30 frames -> all fault"}}]})
        steps.append({
            "caption": f"Total = 128 columns × {d_col} faults = {f_col}. GATE 2023's answer: 4096. For comparison, the row-major loop "
                        f"(for i: for j: D[i][j]) touches pages 0…31 in order, 512 accesses each: only {f_row} faults.",
            "patches": [
                {"id": "note", "set": {"text": f"128 x 32 = {f_col} (col) vs {f_row} (row)", "weight": "bold", "tone": "success"}}]})
        return {"title": "PYQ walkthrough: GATE 2023 — column traversal of D[128][128] gives 4096 faults",
                "height": 158,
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
        m = 20 if wide else 12
        ts, tt = (16, 19) if wide else (14, 16)
        rowH = 32
        labelw, maxw, bh = 92, W - 2 * m - 92 - 62, 20
        maxv = max(ws_bytes, 2 * reach)
        y0 = 72
        els = [T("h", m, 30, "TLB reach vs working set", tt, weight="bold")]
        els += bar_els("b0", m, y0, labelw, maxw, bh, "TLB reach", reach, maxv, " B", ts, "accent", rx=W - m)
        els += bar_els("b1", m, y0 + rowH, labelw, maxw, bh, "working set", ws_bytes, maxv, " B", ts, "warning", rx=W - m)
        els += bar_els("b2", m, y0 + 2 * rowH, labelw, maxw, bh, "256 entries", 2 * reach, maxv, " B", ts, "success", hidden=True, rx=W - m)
        els += [
            T("note", m, y0 + 3 * rowH + 30, "", ts),
            T("note2", m, y0 + 3 * rowH + 58, "", ts),
        ]
        steps = [
            {"caption": "The TLB is a cache of translations, not of pages. Its size decides how much of memory it can vouch for at once. "
                        f"Here: {entries} entries, page size {page} B = {fmt(page/1024)} KB.",
             "patches": [{"id": "note", "set": {"text": f"TLB: {entries} entries x {fmt(page/1024)} KB"}}]},
            {"caption": f"TLB reach = entries × page size = {entries} × {page} = {fmt(reach)} B = {fmt(reach/2**20)} MB. That is the total memory whose "
                        f"translations can be cached: exactly {entries} pages.",
             "patches": [{"id": "note", "set": {"text": f"reach = {fmt(reach/2**20)} MB = {entries} pages"}}]},
            {"caption": f"The process's working set is {ws_pages} pages, i.e. {ws_pages} × {page} B = {fmt(ws_bytes)} B = {fmt(ws_bytes/2**20)} MB of address space.",
             "patches": [{"id": "note", "set": {"text": f"WS = {ws_pages} pages = {fmt(ws_bytes/2**20)} MB"}}]},
            {"caption": f"Compare: reach {fmt(reach/2**20)} MB vs working set {fmt(ws_bytes/2**20)} MB. The bar sticks out past the reach — the working set is bigger "
                        f"than what the TLB can cache ({ws_pages} pages > {entries} entries).",
             "patches": [{"id": "note", "set": {"text": "WS bigger than reach: no full cover"}}]},
            {"caption": f"The pages themselves ARE all in memory — zero page faults. But references to the {ws_pages - entries} pages outside the reach "
                        f"MISS the TLB every time and pay a page-table walk in memory.",
             "patches": [{"id": "note", "set": {"text": f"{ws_pages-entries} pages: miss+walk, no fault"}}]},
            {"caption": "Locality keeps the FAULT rate low, but the TLB HIT rate is capped by reach = entries × page size. Two different "
                        "caches with two different sizes — do not confuse them.",
             "patches": [{"id": "note", "set": {"text": "faults capped by frames; hits by reach"}}]},
            {"caption": f"What if the TLB had 256 entries instead? Reach = 256 × {page} = {fmt(2*reach)} B = {fmt(2*reach/2**20)} MB ≥ the working set "
                        f"{fmt(ws_bytes/2**20)} MB — now tlb_covers_ws(256, {page}, {ws_pages}) = {tlb_covers_ws(256, page, ws_pages)} and every working-set "
                        f"page can stay cached: full hit rate, still zero faults.",
             "patches": bar_show("b2") + [
                 {"id": "note", "set": {"text": f"256 entries: reach {fmt(2*reach/2**20)} MB"}},
                 {"id": "note2", "set": {"text": "covers WS -> full TLB hit rate"}}]},
            {"caption": f"Rules: a TLB hit implies the page is in memory (a hit can never fault); a page in memory does NOT imply a TLB hit. "
                        f"tlb_covers_ws({entries}, {page}, {ws_pages}) = {tlb_covers_ws(entries, page, ws_pages)} here. Fixes: more entries, bigger pages, "
                        f"or per-process TLBs with ASIDs.",
             "patches": [{"id": "note", "set": {"text": "hit => present; present =/> hit", "weight": "bold", "tone": "warning"}}]},
        ]
        return {"title": "TLB reach vs the working set: resident pages can still miss the TLB",
                "height": y0 + 3 * rowH + 96,
                "intro": f"TLB with {entries} entries, {page} B pages: reach = {fmt(reach)} B. A working set of {ws_pages} pages needs {fmt(ws_bytes)} B. Compare.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 12. Minimum frames per process ───────────────────────────────────────────
def minframes():
    lines = [
        "mov rax,[2050]  ; page 2",
        "add rax,[4098]  ; page 4",
        "; needs 2 frames min",
    ]

    def build(W):
        wide = W > 400
        m = 20 if wide else 12
        ts, tt = (16, 19) if wide else (14, 16)
        lh = 26
        y0 = 66
        els = [T("h", m, 30, "minimum frames per process", tt, weight="bold")]
        for k, ln in enumerate(lines):
            els.append(T(f"n{k}", m, y0 + k * lh, str(k + 1), ts, mono=True, tone="muted"))
            els.append(T(f"c{k}", m + 26, y0 + k * lh, ln, ts, mono=True))
        els += [
            T("fr", m, y0 + 3 * lh + 26, "", ts, mono=True),
            T("note", m, y0 + 3 * lh + 54, "", ts),
        ]
        steps = [
            {"caption": "Every process needs a MINIMUM number of frames. What sets it? The instruction set architecture — how many "
                        "different pages a single instruction can touch.",
             "patches": [{"id": "note", "set": {"text": "min frames: decided by the ISA"}}]},
            {"caption": "Example with 1 KB pages: address 2050 = page 2, offset 2 (2×1024 + 2 = 2050). So `mov rax, [2050]` touches page 2.",
             "patches": [{"id": "c0", "set": {"tone": "accent"}},
                         {"id": "fr", "set": {"text": "2050 -> page 2, offset 2"}},
                         {"id": "note", "set": {"text": "page = addr // 1024"}}]},
            {"caption": "Address 4098 = 4×1024 + 2 = page 4, offset 2. The `add` touches page 4. One instruction now needs pages 2 AND 4 "
                        "resident at once — at least 2 frames.",
             "patches": [{"id": "c0", "set": {"tone": "muted"}},
                         {"id": "c1", "set": {"tone": "accent"}},
                         {"id": "fr", "set": {"text": "4098 -> page 4: need 2+4"}},
                         {"id": "note", "set": {"text": "one instruction, two pages"}}]},
            {"caption": "With 2 frames: page 2 faults into frame 0, page 4 faults into frame 1, the instruction completes. 2 faults, then hits.",
             "patches": [{"id": "c1", "set": {"tone": "muted"}},
                         {"id": "fr", "set": {"text": "2 frames: 2 faults, done", "tone": "success"}},
                         {"id": "note", "set": {"text": "enough frames -> completes"}}]},
            {"caption": "With only 1 frame: page 2 faults in (frame 0), the retry faults on page 4 — evicting page 2 — the retry faults on "
                        "page 2 again — evicting page 4 — forever.",
             "patches": [{"id": "fr", "set": {"text": "1 frame: 2F 4F 2F 4F ...", "tone": "danger"}},
                         {"id": "note", "set": {"text": "ping-pong eviction: 100% faults"}}]},
            {"caption": "The instruction can NEVER complete with 1 frame — the process thrashes on a single instruction, swapping the same "
                        "two pages in and out forever while the CPU waits on disk.",
             "patches": [{"id": "note", "set": {"text": "below min -> infinite fault loop"}}]},
            {"caption": "So the OS must guarantee every process at least the minimum number of frames before letting it run — otherwise the "
                        "process can only thrash. Frame-allocation schemes (equal / proportional) are always clamped at this minimum.",
             "patches": [{"id": "fr", "set": {"text": "alloc clamped at ISA minimum"}},
                         {"id": "note", "set": {"text": ">= min frames, or it cannot run"}}]},
            {"caption": "So the minimum frames per process is decided by the ISA (how many pages one instruction can touch), NOT by RAM size, "
                        "page size or process count — GATE 2004's answer. The OS must give every process at least this many frames before it can run.",
             "patches": [{"id": "fr", "set": {"text": "min frames: from the ISA", "weight": "bold"}},
                         {"id": "note", "set": {"text": "below it: permanent thrashing", "weight": "bold", "tone": "success"}}]},
        ]
        return {"title": "The minimum number of frames a process needs",
                "height": y0 + 3 * lh + 92,
                "intro": "An instruction whose operand can straddle a page boundary needs two frames. With one frame it faults forever.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 13. Fixes for thrashing ──────────────────────────────────────────────────
def fixes():
    f_col, _, _ = array_faults(128, 128, 512, 30, "col")
    f_row, _, _ = array_faults(128, 128, 512, 30, "row")
    f_ram, _, _ = array_faults(128, 128, 512, 64, "col")
    assert f_col == 4096 and f_row == 32 and f_ram == 32
    items = [("30 frames", f_col, "danger"), ("row-major", f_row, "success"),
             ("64 frames", f_ram, "info"), ("suspend 1", f_row, "warning")]

    def build(W):
        wide = W > 400
        m = 20 if wide else 12
        ts, tt = (16, 19) if wide else (14, 16)
        rowH = 30
        labelw, maxw, bh = 80, W - 2 * m - 80 - 62, 20
        y0 = 66
        els = [T("h", m, 30, "same column loop, four situations", tt, weight="bold")]
        for k, (lab, v, tone) in enumerate(items):
            els += bar_els(f"b{k}", m, y0 + k * rowH, labelw, maxw, bh, lab, v, f_col, " f", ts, tone, rx=W - m)
        els.append(T("note", m, y0 + 4 * rowH + 26, "", ts))
        steps = [
            {"caption": "When a machine thrashes, there are three legitimate fixes: change the program's structure, add memory, or control the "
                        "load (suspend processes). Same GATE 2023 column loop in all four bars — only the situation changes.",
             "patches": [{"id": "note", "set": {"text": "one loop, four situations"}}]},
            {"caption": f"Baseline: the column loop with 30 frames for one process -> {f_col} faults. The process's working set (32 pages) does not "
                        f"fit in 30 frames: thrashing.",
             "patches": [{"id": "note", "set": {"text": f"30 < 32-page WS: {f_col} faults"}}]},
            {"caption": f"Fix 1 — program structure: traverse row-major instead. Same data, same 30 frames: {f_row} faults. Locality-friendly code "
                        "shrinks the working set itself, so it fits the frames it has.",
             "patches": [{"id": "note", "set": {"text": f"row-major: {f_row} faults, free fix"}}]},
            {"caption": f"Why structure works: row-major touches pages 0…31 in order, 512 accesses per page, so each page is finished before the "
                        f"next — only {f_row} faults even with 30 frames.",
             "patches": [{"id": "note", "set": {"text": f"each page used fully: {f_row} faults"}}]},
            {"caption": f"Fix 2 — more memory: give the process 64 frames (or add RAM to the machine): the 32-page working set fits, {f_ram} faults. "
                        "More RAM cuts the fault rate, which is why adding memory speeds up a paging machine (GATE 2005).",
             "patches": [{"id": "note", "set": {"text": f"64 >= 32: {f_ram} faults (RAM fix)"}}]},
            {"caption": "Fix 3 — load control (working-set strategy / PFF): suspend one of several processes so the others' working sets fit, or move "
                        "free frames to the thrashing process. Fewer processes with full working sets beat many starved ones.",
             "patches": [{"id": "note", "set": {"text": "suspend -> frames free up"}}]},
            {"caption": f"In this example suspending one of two processes leaves 60 frames for the survivor — its 32-page "
                        f"working set fits, so it faults only {f_row} times. The OS trades degree of multiprogramming for a low fault rate.",
             "patches": [{"id": "note", "set": {"text": f"load control: {f_row} faults"}}]},
            {"caption": f"Summary: {f_col} faults thrashing vs {f_row} faults with any one fix. Detect thrashing by watching the page-fault frequency "
                        f"(PFF) climb; then apply structure, memory, or load control — in that order of cheapness.",
             "patches": [{"id": "note", "set": {"text": f"{f_col} -> {f_row}: structure, RAM, suspend", "weight": "bold", "tone": "success"}}]},
        ]
        return {"title": "Fixing thrashing: structure, memory, or load control",
                "height": y0 + 4 * rowH + 64,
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
        "for (i=0;i<8;i++)  // row",
        "  for (j=0;j<8;j++)",
        "    A[i][j] *= 10;",
        "",
        "for (i=0;i<8;i++)  // col",
        "  for (j=0;j<8;j++)",
        "    A[j][i] *= 10;",
    ]

    def build(W):
        wide = W > 400
        m = 20 if wide else 12
        ts, tt = (16, 19) if wide else (14, 16)
        lh = 26
        y0 = 62
        els = [T("h", m, 30, "same array, two loops", tt, weight="bold")]
        for k, ln in enumerate(lines):
            els.append(T(f"n{k}", m, y0 + k * lh, str(k + 1), ts, mono=True, tone="muted"))
            els.append(T(f"c{k}", m + 26, y0 + k * lh, ln, ts, mono=True))
        yc = y0 + len(lines) * lh + 24
        els += [
            T("k1", m, yc, "", ts, mono=True),
            T("k2", m, yc + 28, "", ts, mono=True),
            T("note", m, yc + 62, "", ts),
        ]

        def cur(k, tone="accent"):
            return [{"id": f"c{j}", "set": {"tone": tone if j == k else "muted"}} for j in range(len(lines))]
        steps = [
            {"caption": "Both loops do exactly the same 64 multiplications on the same array A[8][8]. The only difference is the order the "
                        "elements are visited — and with 6 frames that order decides everything.",
             "patches": [{"id": "note", "set": {"text": "same work, different order"}}]},
            {"caption": "Loop 1 starts (row-major): the outer loop fixes row i, the inner walks j.",
             "patches": cur(0) + [
                 {"id": "k1", "set": {"text": "row loop running..."}},
                 {"id": "note", "set": {"text": "loop 1: A[i][j], j inner"}}]},
            {"caption": "A[i][j] with j inner walks memory in order: A[0][0..7] are all on page 0, then A[1][0..7] on page 1, etc. Each page is "
                        "reused 8 times while resident — locality in the code itself.",
             "patches": cur(2) + [
                 {"id": "k1", "set": {"text": f"row loop: {f_row} faults", "tone": "success"}},
                 {"id": "note", "set": {"text": f"row-major: {f_row} faults"}}]},
            {"caption": f"Loop 1 finishes: {f_row} faults for 64 multiplications.",
             "patches": [{"id": "k1", "set": {"text": f"row loop done: {f_row} faults", "tone": "success", "weight": "bold"}}]},
            {"caption": "Loop 2 starts (column-major): outer fixes column i, inner walks j over A[j][i].",
             "patches": cur(4) + [
                 {"id": "k2", "set": {"text": "col loop running..."}},
                 {"id": "note", "set": {"text": "loop 2: A[j][i], stride 8"}}]},
            {"caption": "A[j][i] jumps 8 elements (= one page) per step: the page sequence is 0,1,2,…,7,0,1,… — and with 6 frames, by the time "
                        "page 0 comes back it has been evicted. Every access faults.",
             "patches": cur(6) + [
                 {"id": "k2", "set": {"text": f"col loop: {f_col} faults", "tone": "danger"}},
                 {"id": "note", "set": {"text": f"col-major: {f_col} faults"}}]},
            {"caption": f"Loop 2 finishes: {f_col} faults for the SAME 64 multiplications — {f_col // f_row}x worse.",
             "patches": [{"id": "k2", "set": {"text": f"col loop done: {f_col} faults", "tone": "danger", "weight": "bold"}}]},
            {"caption": f"Lesson: match the traversal to the storage order. Row-major array -> rows outside. It costs nothing and divides faults "
                        f"by {f_col // f_row} here — the cheapest performance fix in the whole chapter.",
             "patches": [{"id": "note", "set": {"text": f"{f_row} vs {f_col}: use storage order", "weight": "bold", "tone": "success"}}]},
        ]
        return {"title": "Program structure in code: the same array, two loops, two fault counts",
                "height": yc + 92,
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
