"""Scenes for OS Chapter 6, Lesson 2 (page replacement: FIFO, OPT, LRU, clock,
Belady's anomaly), generated from oslib_c6_02.

    python3 content/gate-notes/_checks/os/_viz_ch6_l02.py --write   # regenerate
    python3 content/gate-notes/_checks/os/_viz_ch6_l02.py           # check current
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import oslib_c6_02 as L  # noqa: E402
from _vizkit import responsive, num  # noqa: E402

# The lesson's running example (also the classic Belady string).
R = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5]


# ── small element constructors ───────────────────────────────────────────────
def T(id, x, y, text, size=13, anchor="start", mono=False, weight="normal", tone=None):
    e = {"id": id, "type": "text", "x": x, "y": y, "text": text, "size": size,
         "anchor": anchor, "mono": mono, "weight": weight}
    if tone:
        e["tone"] = tone
    return e


def B(id, x, y, w, h, label, tone="ink", fill="none", mono=True, size=13):
    return {"id": id, "type": "box", "x": x, "y": y, "w": w, "h": h, "label": label,
            "tone": tone, "fill": fill, "mono": mono, "size": size}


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


def ref_rows(refs, fh=False):
    rows = [["#"] + [str(i + 1) for i in range(len(refs))],
            ["pg"] + [str(p) for p in refs]]
    if fh:
        rows.append(["F/H"] + [""] * len(refs))
    return rows


# ── generic simulation scene ─────────────────────────────────────────────────
def sim_scene(name, title, intro, refs, runs, notes, summary, cap=None, fh=True,
              box_label=None, extra=None, chart=None):
    """One frames row per run. runs = [(row_label, steps, nframes)].
    notes[i] is the caption for reference i; summary is the final step.
    box_label(run, step) -> per-frame labels (default: page or '–').
    extra(run_idx, step, i) -> extra patches (layout-independent)."""
    n = len(refs)
    nrows = len(runs)
    counters = [[0, 0] for _ in runs]  # faults, hits per run
    steps = []

    def tag(r):
        return f"{runs[r][0].split(' ')[0]}{runs[r][2]}"

    def short_note(i):
        if nrows == 1:
            st = runs[0][1][i]
            ev = f" evict {st['victim']}" if st["victim"] is not None else ""
            return f"ref {i+1}/{n}: page {refs[i]} " + ("HIT" if st["hit"] else "FAULT" + ev)
        return f"ref {i+1}/{n}: " + " ".join(f"{tag(r)}:{'H' if runs[r][1][i]['hit'] else 'F'}" for r in range(nrows))

    def short_summary():
        return " · ".join(f"{runs[r][0].split(' ')[0]} {L.faults(runs[r][1])}F/{n}" for r in range(nrows))

    def frame_patches(r, step):
        nf = runs[r][2]
        patches = []
        bl = box_label(runs[r][0], step) if box_label else None
        for k in range(nf):
            if bl is not None:
                label, tone, fill = bl[k]
            else:
                page = step["frames"][k] if k < len(step["frames"]) else None
                label, tone, fill = (str(page), "ink", "none") if page is not None else ("–", "muted", "none")
            patches.append({"id": f"f{r}_{k}", "set": {"label": label, "tone": tone, "fill": fill}})
        # colour the event: hit -> the referenced frame green; fault -> new page accent
        k = step["frames"].index(step["ref"]) if step["ref"] in step["frames"] else None
        if step["hit"] and k is not None:
            patches[k]["set"].update({"tone": "success", "fill": "success"})
        elif k is not None:
            patches[k]["set"].update({"tone": "accent", "fill": "accent"})
        return patches

    for i in range(n):
        patches = [{"id": "rt", "set": {"rows": ref_rows(refs, fh),
                                        "highlight": [[rr, i + 1] for rr in range(2 + (1 if fh else 0))]}}]
        if fh and nrows == 1:
            rows = ref_rows(refs, fh)
            rows[2][i + 1] = "H" if runs[0][1][i]["hit"] else "F"
            patches[0]["set"]["rows"] = rows
        for r, (row_label, st, nf) in enumerate(runs):
            step = st[i]
            counters[r][0 if not step["hit"] else 1] += 1
            patches += frame_patches(r, step)
            if extra:
                patches += extra(r, step, i)
            patches.append({"id": f"ct{r}", "set": {"text": f"faults {counters[r][0]} · hits {counters[r][1]}"}})
        patches.append({"id": "note", "set": {"text": short_note(i)}})
        steps.append({"caption": notes[i], "patches": patches})
    # summary step
    patches = []
    for r, (row_label, st, nf) in enumerate(runs):
        patches.append({"id": f"ct{r}", "set": {"text": f"{row_label}: {L.faults(st)} faults / {n} refs",
                                                  "weight": "bold", "tone": "success"}})
    if chart:
        patches.append({"id": "ch", "set": {"bars": chart["bars"](n)}})
    patches.append({"id": "note", "set": {"text": short_summary(), "weight": "bold", "tone": "success"}})
    steps.append({"caption": summary, "patches": patches})

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        # wide: a label column left of the boxes, as wide as the longest row
        # label (bold 12px, about 7.2px a character) so no box covers it;
        # narrow: the label sits above its row.
        ll = max(66, round(max(len(r[0]) for r in runs) * 7.2 + 12)) if wide else 0
        avail = W - 2 * m - ll - 8
        maxf = max(r[2] for r in runs)
        bw = min(88 if wide else 56, avail / maxf - 6)
        bh = 38
        row0 = 128 if wide else 138
        gap = 86 if wide else 84
        cw = (W - 2 * m) / (n + 1)
        els = [T("cap", m, 34, cap or title, 13 if wide else 11, weight="bold"),
               TB("rt", m, 48, cw, 24, ref_rows(refs, fh))]
        for r, (row_label, st, nf) in enumerate(runs):
            y = row0 + r * gap
            els.append(T(f"rl{r}", m, (y + bh / 2 + 5) if wide else (y - 8), row_label,
                         12 if wide else 11, weight="bold"))
            for k in range(nf):
                els.append(B(f"f{r}_{k}", m + ll + k * (bw + 6), y, bw, bh, "–",
                             "muted", "none", True, 13 if wide else 11))
            els.append(T(f"ct{r}", m + ll, y + bh + 18, "", 12 if wide else 11, mono=True))
        ny = row0 + nrows * gap + 8
        els.append(T("note", W / 2, ny, "", 13 if wide else 11, anchor="middle"))
        if chart:
            els.append(CH("ch", m, ny + 16, W - 2 * m, chart["h"], chart["bars"](-1),
                          chart["max"], chart.get("unit", ""), chart.get("label")))
            ny += 16 + chart["h"] + 10
        return {"title": title, "height": int(ny + 26), "intro": intro,
                "elements": els, "steps": steps}

    return responsive(build)


# ── 1. FIFO on the running example ───────────────────────────────────────────
def fifo_scene():
    st = L.fifo(R, 3)
    notes = []
    for s in st:
        if s["hit"]:
            notes.append(f"Reference {s['i']+1} is page {s['ref']}: already in a frame — a HIT, no fault, and FIFO order does not change. Faults stay {L.faults(st[:s['i']+1])}.")
        elif s["victim"] is None:
            notes.append(f"Reference {s['i']+1} is page {s['ref']}: FAULT, but a free frame exists, so page {s['ref']} is loaded into it. No victim yet.")
        else:
            notes.append(f"Reference {s['i']+1} is page {s['ref']}: FAULT. All 3 frames are full, so FIFO evicts the OLDEST loaded page, {s['victim']}, and loads {s['ref']} in its slot.")
    summary = (f"FIFO on 1 2 3 4 1 2 5 1 2 3 4 5 with 3 frames: {L.faults(st)} faults out of 12 references "
               f"(fault rate {L.faults(st)/12:.2f}). The queue order is the load order; hits never refresh it.")
    return sim_scene("os-page-replacement-fifo", "FIFO replacement on the running example",
                     "Reference string 1 2 3 4 1 2 5 1 2 3 4 5 against 3 empty frames under FIFO. Watch the frames row: hits turn green, faults load the new page (accent) in the evicted page's slot.",
                     R, [("FIFO · 3 frames", st, 3)], notes, summary,
                     cap="FIFO · 3 frames · string 1..5 twice")


# ── 2. OPT ───────────────────────────────────────────────────────────────────
def opt_scene():
    st = L.opt(R, 3)
    notes = []
    for s in st:
        i = s["i"]
        if s["hit"]:
            notes.append(f"Reference {i+1} is page {s['ref']}: HIT. OPT still 'uses' it — its next use moves, which is why OPT's choices later can differ from LRU's.")
        elif s["victim"] is None:
            notes.append(f"Reference {i+1} is page {s['ref']}: FAULT into a free frame.")
        else:
            nxt = {p: (L._next_use(p, i, R) if L._next_use(p, i, R) < len(R) + 10**8 else None) for p in st[i-1]["frames"] if p != s["ref"]}
            desc = ", ".join(f"{p}→{'never' if v is None else v+1}" for p, v in nxt.items())
            notes.append(f"Reference {i+1} is page {s['ref']}: FAULT. OPT evicts the page whose NEXT use is furthest away ({desc}); it evicts {s['victim']}.")
    summary = (f"OPT with 3 frames: {L.faults(st)} faults / 12. OPT evicts the page needed furthest in the "
               f"future, so it is the best any policy can do — but it needs the whole future reference string.")
    return sim_scene("os-page-replacement-opt", "Optimal (OPT) replacement on the running example",
                     "The same string under OPT with 3 frames. On every fault, OPT looks ahead in the reference string and evicts the resident page whose next use is furthest in the future.",
                     R, [("OPT · 3 frames", st, 3)], notes, summary,
                     cap="OPT · 3 frames · evict furthest-next-use")


# ── 3. LRU ───────────────────────────────────────────────────────────────────
def lru_scene():
    st = L.lru(R, 3)
    notes = []
    for s in st:
        i = s["i"]
        if s["hit"]:
            notes.append(f"Reference {i+1} is page {s['ref']}: HIT — and LRU moves {s['ref']} to the most-recently-used end. That refresh is exactly what FIFO does not do.")
        elif s["victim"] is None:
            notes.append(f"Reference {i+1} is page {s['ref']}: FAULT into a free frame; it becomes the most recently used.")
        else:
            notes.append(f"Reference {i+1} is page {s['ref']}: FAULT. LRU evicts the LEAST recently used page, {s['victim']}, and loads {s['ref']} as the new MRU.")
    summary = (f"LRU with 3 frames: {L.faults(st)} faults / 12. LRU evicts the page not used for the longest "
               f"time — a practical approximation of OPT that only needs the past.")
    return sim_scene("os-page-replacement-lru", "LRU replacement on the running example",
                     "The same string under LRU with 3 frames. On every fault, LRU evicts the page whose last use is oldest; every hit and fault refreshes recency.",
                     R, [("LRU · 3 frames", st, 3)], notes, summary,
                     cap="LRU · 3 frames · evict least-recently-used")


# ── 4. Clock / second chance ─────────────────────────────────────────────────

# ── 4. Clock / second chance ─────────────────────────────────────────────────
CLOCK_R = [6, 6, 2, 3, 5, 2, 4, 5, 4, 2]


def clock_scene():
    st = L.clock(CLOCK_R, 3)
    fifo_f = L.faults(L.fifo(CLOCK_R, 3))

    def bl(run, step):
        out = []
        for k in range(3):
            p = step["frames"][k] if k < len(step["frames"]) else None
            r = step["refbit"].get(p, 0) if p is not None else 0
            out.append((f"{p}·{r}" if p is not None else "–", "ink", "none"))
        return out

    def extra(r, step, i):
        # highlight the hand position in warning
        h = step["hand"] % 3
        return [{"id": f"f{r}_{h}", "set": {"tone": "warning"}}]

    notes = []
    for s in st:
        i = s["i"]
        if s["hit"]:
            notes.append(f"Ref {i+1} = page {s['ref']}: HIT, and its reference bit is set back to 1 (see the ·1 in its frame). The hand does not move on a hit.")
        elif s["victim"] is None:
            notes.append(f"Ref {i+1} = page {s['ref']}: FAULT into a free frame with reference bit 1.")
        else:
            notes.append(f"Ref {i+1} = page {s['ref']}: FAULT. The hand (amber frame) scans from its position: frames with bit 1 get it cleared and are skipped; the first frame with bit 0 is evicted — here {s['victim']}.")
    summary = (f"Clock (second chance) on {CLOCK_R} with 3 frames: {L.faults(st)} faults, against FIFO's {fifo_f}. "
               f"The reference bit is the 'second chance': a recently used page is spared once, at the cost of one scan.")
    return sim_scene("os-page-replacement-clock", "Clock (second-chance) replacement",
                     f"Reference string {CLOCK_R} against 3 empty frames under the clock algorithm. Each frame shows page·reference-bit; the amber frame is the clock hand.",
                     CLOCK_R, [("clock · 3 frames", st, 3)], notes, summary,
                     cap="clock · 3 frames · label = page·refbit",
                     box_label=bl, extra=extra)


# ── 5. Enhanced clock (reference + dirty bits) ───────────────────────────────
ENH_R = [1, 2, 3, 4, 1, 5, 2, 6, 3, 5]


def enh_clock_scene():
    st = L.enhanced_clock(ENH_R, 3, dirty_pages={1, 4})

    def bl(run, step):
        out = []
        for k in range(3):
            p = step["frames"][k] if k < len(step["frames"]) else None
            if p is None:
                out.append(("–", "muted", "none"))
            else:
                out.append((f"{p} {step['refbit'].get(p,0)}/{step['dirty'].get(p,0)}", "ink", "none"))
        return out

    def extra(r, step, i):
        h = step["hand"] % 3
        return [{"id": f"f{r}_{h}", "set": {"tone": "warning"}}]

    notes = []
    for s in st:
        i = s["i"]
        if s["hit"]:
            notes.append(f"Ref {i+1} = page {s['ref']}: HIT; reference bit set to 1. (A write would also set the dirty bit — pages 1 and 4 are dirty here.)")
        elif s["victim"] is None:
            notes.append(f"Ref {i+1} = page {s['ref']}: FAULT into a free frame, bits (1, its dirty state).")
        else:
            notes.append(f"Ref {i+1} = page {s['ref']}: FAULT. Enhanced clock scans for the best victim class: (ref=0,dirty=0) first, then (0,1), then (1,0), then (1,1) — it evicted {s['victim']}, saving dirty pages from a costly write-back.")
    summary = (f"Enhanced clock on {ENH_R} with 3 frames (pages 1 and 4 dirty): {L.faults(st)} faults. "
               f"Each frame shows page ref/dirty; the hand prefers evicting clean, unreferenced pages.")
    return sim_scene("os-page-replacement-enh-clock", "Enhanced clock with dirty bits",
                     f"Reference string {ENH_R} against 3 frames; pages 1 and 4 are dirty. Each frame shows page refbit/dirtybit; the amber frame is the hand.",
                     ENH_R, [("enh clock · 3", st, 3)], notes, summary,
                     cap="enh clock · label = page ref/dirty",
                     box_label=bl, extra=extra)


# ── 6. Belady's anomaly: FIFO with 3 vs 4 frames ─────────────────────────────
def belady_scene():
    st3, st4 = L.fifo(R, 3), L.fifo(R, 4)
    curve = L.belady_curve(R, L.fifo, 6)

    def bars(i):
        ks = list(curve) if i >= len(R) else []
        return [{"label": f"{k}f", "value": curve[k], "tone": "danger" if k == 4 else ("accent" if k == 3 else "info")}
                for k in ks] or [{"label": "…", "value": 1}]

    notes = []
    for i in range(len(R)):
        s3, s4 = st3[i], st4[i]
        ev3 = f"evicts {s3['victim']}" if s3["victim"] is not None else "free frame"
        ev4 = f"evicts {s4['victim']}" if s4["victim"] is not None else ("free frame" if not s4["hit"] else "hit")
        h3 = "HIT" if s3["hit"] else "FAULT " + ev3
        h4 = "HIT" if s4["hit"] else "FAULT " + ev4
        notes.append(f"Ref {i+1} = page {s3['ref']}: with 3 frames {h3}; with 4 frames {h4}. Both rows run the same FIFO policy — only the frame count differs.")
    summary = (f"Belady's anomaly: FIFO faults with 3 frames = {L.faults(st3)}, with 4 frames = {L.faults(st4)} — MORE frames, MORE faults. "
               f"The chart shows faults for 1–6 frames ({', '.join(f'{k}f:{v}' for k, v in curve.items())}); the count jumps UP from 3 to 4 frames.")
    chart = {"bars": bars, "max": max(curve.values()), "unit": "", "label": "FIFO faults per frame count", "h": 120}
    return sim_scene("os-page-replacement-belady", "Belady's anomaly: FIFO with 3 vs 4 frames",
                     "The running string under FIFO with 3 frames (top row) and 4 frames (bottom row), reference by reference. At the end the bar chart plots faults against the frame count.",
                     R, [("FIFO · 3 frames", st3, 3), ("FIFO · 4 frames", st4, 4)], notes, summary,
                     cap="Belady: FIFO, 3 frames vs 4 frames", fh=False, chart=chart)


# ── 7. Comparing the algorithms on one string ────────────────────────────────
def compare_scene():
    algos = [("OPT", L.opt(R, 3), "success"), ("LRU", L.lru(R, 3), "info"),
             ("clock", L.clock(R, 3), "warning"), ("FIFO", L.fifo(R, 3), "danger")]
    n = len(R)
    st = L.opt(R, 3)  # drive the refs table with one run so the table highlights

    def bars(i):
        k = max(1, min(i + 1, len(algos)))
        return [{"label": a[0], "value": L.faults(a[1]), "tone": a[2]} for a in algos[:k]]

    notes = []
    expl = [
        f"OPT: {L.faults(algos[0][1])} faults. It evicts the page needed furthest in the future — the theoretical minimum, but it must know the whole future string.",
        f"LRU: {L.faults(algos[1][1])} faults. It approximates OPT using only the past (evict the least recently used) — here it is worse because the string revisits pages in an order LRU misjudges.",
        f"Clock: {L.faults(algos[2][1])} faults. A cheap approximation of LRU with one bit per frame plus a hand — close to LRU, sometimes better, sometimes worse.",
        f"FIFO: {L.faults(algos[3][1])} faults. It ignores usage completely, so a heavily used early page (like page 1) can still be evicted — and it alone can show Belady's anomaly among these.",
    ]
    for i in range(4):
        notes.append(expl[i])
    notes.append(f"All four ran the same 12 references with 3 frames. OPT is the lower bound; LRU and clock approximate it with O(1) work per reference; FIFO is simplest but can be arbitrarily bad.")
    summary = (f"Faults on the running string, 3 frames — OPT {L.faults(algos[0][1])}, LRU {L.faults(algos[1][1])}, "
               f"clock {L.faults(algos[2][1])}, FIFO {L.faults(algos[3][1])}. No policy beats OPT on any string.")
    # custom scene: refs table + chart only
    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        cw = (W - 2 * m) / (n + 1)
        els = [T("cap", m, 34, "faults per policy · 3 frames", 13 if wide else 11, weight="bold"),
               TB("rt", m, 48, cw, 24, ref_rows(R, False)),
               CH("ch", m, 130, W - 2 * m, 150, bars(-1), 12, " faults", "page faults per policy"),
               T("note", W / 2, 320 if wide else 330, "", 13 if wide else 11, anchor="middle")]
        setup = "setup: 12 references, 3 empty frames, four policies"
        rates = f"rates: OPT {L.faults(algos[0][1])} LRU {L.faults(algos[1][1])} clock {L.faults(algos[2][1])} FIFO {L.faults(algos[3][1])} (of 12)"
        steps = [{"caption": setup, "patches": [
            {"id": "rt", "set": {"highlight": [[0, 1], [1, 1]]}},
            {"id": "ch", "set": {"bars": bars(-1)}},
            {"id": "note", "set": {"text": setup}}]}]
        short = [f"OPT {L.faults(algos[0][1])} faults", f"LRU {L.faults(algos[1][1])} faults",
                 f"clock {L.faults(algos[2][1])} faults", f"FIFO {L.faults(algos[3][1])} faults"]
        for i in range(4):
            steps.append({"caption": notes[i], "patches": [
                {"id": "ch", "set": {"bars": bars(i)}},
                {"id": "note", "set": {"text": short[i]}}]})
        steps.append({"caption": rates, "patches": [
            {"id": "ch", "set": {"bars": bars(4)}},
            {"id": "note", "set": {"text": rates}}]})
        steps.append({"caption": notes[4], "patches": [
            {"id": "ch", "set": {"bars": bars(4)}},
            {"id": "note", "set": {"text": "OPT is the lower bound"}}]})
        steps.append({"caption": summary, "patches": [
            {"id": "ch", "set": {"bars": bars(4)}},
            {"id": "note", "set": {"text": "OPT 7 · LRU 10 · clock 9 · FIFO 9 of 12", "weight": "bold", "tone": "success"}}]})
        return {"title": "OPT vs LRU vs clock vs FIFO on one reference string",
                "height": 350 if wide else 370,
                "intro": "The running string 1 2 3 4 1 2 5 1 2 3 4 5 with 3 frames, run under four policies; the bar chart adds one policy per step.",
                "elements": els, "steps": steps}
    return responsive(build)


# ── 8. LRU as a stack: the inclusion property (why LRU has no Belady) ────────
def stack_scene():
    n = len(R)
    s3 = L.lru_stack(R, 3)
    s4 = L.lru_stack(R, 4)

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        cw = (W - 2 * m) / (n + 1)
        els = [T("cap", m, 34, "LRU stacks: 3 vs 4 frames", 13 if wide else 11, weight="bold"),
               TB("rt", m, 48, cw, 24, ref_rows(R, False)),
               {"id": "s3", "type": "stack", "x": m + 40 if wide else m + 36, "y": 210 if wide else 200,
                "w": 90, "cellH": 26 if wide else 22, "items": [], "label": "3 frames (MRU top)", "mono": True},
               {"id": "s4", "type": "stack", "x": (m + 200) if wide else (m + 186), "y": 210 if wide else 200,
                "w": 90, "cellH": 26 if wide else 22, "items": [], "label": "4 frames (MRU top)", "mono": True},
               T("note", W / 2, 352 if wide else 330, "", 13 if wide else 11, anchor="middle")]
        steps = []
        for i in range(n):
            a = [str(x) for x in reversed(s3[i]["stack"])][:3]  # bottom-first
            b = [str(x) for x in reversed(s4[i]["stack"])][:4]
            small = set(s3[i]["stack"][:3])
            big = set(s4[i]["stack"][:4])
            sub = small <= big
            cap = (f"Ref {i+1} = {R[i]} ({'hit' if s3[i]['hit'] else 'fault'}): LRU stack with 3 frames holds {sorted(small)}, "
                   f"with 4 frames {sorted(big)}. The 3-frame set is a SUBSET of the 4-frame set: {sub}.")
            steps.append({"caption": cap, "patches": [
                {"id": "rt", "set": {"highlight": [[0, i + 1], [1, i + 1]]}},
                {"id": "s3", "set": {"items": a, "highlight": [len(a) - 1]}},
                {"id": "s4", "set": {"items": b, "highlight": [len(b) - 1]}},
                {"id": "note", "set": {"text": f"ref {i+1}: " + ("3-frame set ⊆ 4-frame set ✓" if sub else "not a subset ✗")}}]})
        ok, _ = L.has_inclusion_property(R, 5)
        summary = (f"At every step the 3-frame resident set is contained in the 4-frame set (inclusion property: {ok}). "
                   f"Faults: 3 frames {L.faults(L.lru(R,3))}, 4 frames {L.faults(L.lru(R,4))} — LRU never gets worse with more frames.")
        steps.append({"caption": summary, "patches": [
            {"id": "s3", "set": {"items": [str(x) for x in reversed(s3[-1]["stack"])][:3]}},
            {"id": "s4", "set": {"items": [str(x) for x in reversed(s4[-1]["stack"])][:4]}},
            {"id": "note", "set": {"text": f"3f {L.faults(L.lru(R,3))}F · 4f {L.faults(L.lru(R,4))}F of 12", "weight": "bold", "tone": "success"}}]})
        return {"title": "LRU is a stack algorithm: more frames never hurt",
                "height": 360 if wide else 360,
                "intro": "The running string under LRU with 3 and with 4 frames, both drawn as stacks (most recently used on top). Watch the smaller stack stay inside the bigger one.",
                "elements": els, "steps": steps}
    return responsive(build)


# ── 9. LFU with counters ─────────────────────────────────────────────────────
def lfu_scene():
    st = L.lfu(R, 3)

    def bl(run, step):
        out = []
        for k in range(3):
            p = step["frames"][k] if k < len(step["frames"]) else None
            c = step["freq"].get(p, 0) if p is not None else 0
            out.append((f"{p}×{c}" if p is not None else "–", "ink", "none"))
        return out

    notes = []
    for s in st:
        i = s["i"]
        if s["hit"]:
            notes.append(f"Ref {i+1} = page {s['ref']}: HIT — its use counter increments (see ×{s['freq'][s['ref']]}).")
        elif s["victim"] is None:
            notes.append(f"Ref {i+1} = page {s['ref']}: FAULT into a free frame, counter starts at 1.")
        else:
            counts = {p: s["freq"].get(p, 0) for p in st[i-1]["frames"]}
            notes.append(f"Ref {i+1} = page {s['ref']}: FAULT. LFU evicts the lowest counter ({counts}) — least frequently used, ties broken by least recent — evicted {s['victim']}.")
    summary = (f"LFU with 3 frames: {L.faults(st)} faults / 12. Counters only grow, so LFU can get stuck evicting a page that was popular long ago (aging fixes that).")
    return sim_scene("os-page-replacement-lfu", "LFU replacement with use counters",
                     f"The running string under LFU with 3 frames. Each frame shows page×use-count; on a fault the lowest counter is evicted.",
                     R, [("LFU · 3 frames", st, 3)], notes, summary,
                     cap="LFU · 3 frames · label = page×count", box_label=bl)


# ── 10. MRU ──────────────────────────────────────────────────────────────────
def mru_scene():
    st = L.mru(R, 3)
    notes = []
    for s in st:
        i = s["i"]
        if s["hit"]:
            notes.append(f"Ref {i+1} = page {s['ref']}: HIT; it is now the most recently used.")
        elif s["victim"] is None:
            notes.append(f"Ref {i+1} = page {s['ref']}: FAULT into a free frame.")
        else:
            notes.append(f"Ref {i+1} = page {s['ref']}: FAULT. MRU evicts the MOST recently used page — {s['victim']} — the opposite of LRU. (GATE 2014-2: on a long cyclic string MRU matches OPT.)")
    summary = (f"MRU with 3 frames: {L.faults(st)} faults / 12. Evicting the freshest page is usually bad — except on cyclic access patterns, where it equals OPT.")
    return sim_scene("os-page-replacement-mru", "MRU replacement on the running example",
                     "The running string under MRU with 3 frames: on each fault the most recently used page is evicted.",
                     R, [("MRU · 3 frames", st, 3)], notes, summary,
                     cap="MRU · 3 frames · evict most-recent")


# ── 11. LIFO (last-in-first-out) ─────────────────────────────────────────────
def lifo_scene():
    refs = list(range(1, 7)) * 2   # 1..6 twice, 3 frames: LIFO 10 vs OPT 9 faults
    st = L.lifo(refs, 3)
    notes = []
    for s in st:
        i = s["i"]
        if s["hit"]:
            notes.append(f"Ref {i+1} = page {s['ref']}: HIT.")
        elif s["victim"] is None:
            notes.append(f"Ref {i+1} = page {s['ref']}: FAULT into a free frame.")
        else:
            notes.append(f"Ref {i+1} = page {s['ref']}: FAULT. LIFO evicts the LAST-IN page {s['victim']} — in the second pass every page faults again (GATE 2016-1: LIFO − OPT = 1 at scale).")
    summary = (f"LIFO on 1 2 3 4 5 6 1 2 3 4 5 6 with 3 frames: {L.faults(st)} faults; OPT gives {L.faults(L.opt(refs,3))}. "
               f"Difference {L.faults(st)-L.faults(L.opt(refs,3))} — the same +1 as GATE 2016-1's 20-page version (31 vs 30).")
    return sim_scene("os-page-replacement-pyq-2016", "GATE 2016-1: LIFO vs OPT (mini walkthrough)",
                     "Reference string 1 2 3 4 5 6 1 2 3 4 5 6 with 3 empty frames under LIFO. The second pass re-faults on pages that were just evicted.",
                     refs, [("LIFO · 3 frames", st, 3)], notes, summary,
                     cap="LIFO page replacement — evict the last page loaded")


# ── 12. Page buffering (free-frame pool) ─────────────────────────────────────
def buffer_scene():
    st = L.page_buffering(R, 5)   # 5 frames total: 3 for the process + a pool of 2 free
    notes = []
    for s in st:
        i = s["i"]
        if s["hit"]:
            notes.append(f"Ref {i+1} = page {s['ref']}: HIT — the free pool still holds {s['free_pool']} frames.")
        elif s["victim"] is None:
            notes.append(f"Ref {i+1} = page {s['ref']}: FAULT, but the free-frame pool has {s['free_pool'] + 1} frames — one is taken, NO victim is evicted. This is page buffering.")
        else:
            notes.append(f"Ref {i+1} = page {s['ref']}: FAULT with an empty pool: FIFO evicts {s['victim']} and its frame returns to the pool (a re-reference before reuse is a cheap reclaim).")
    summary = (f"5 frames total (3 allocated + 2 free pool): {L.faults(st)} faults, and the first 5 faults evicted nobody. "
               f"Page buffering keeps free frames so faults are served without choosing a victim.")
    return sim_scene("os-page-replacement-buffer", "Page buffering: a pool of free frames",
                     "The running string against 5 frames, of which the process has 3 and the system keeps a pool of 2 free. Watch the pool counter: while it is non-empty, faults evict nobody.",
                     R, [("5 frames, pool 2", st, 5)], notes, summary,
                     cap="page buffering · free-frame pool")

# ── 13. PYQ walkthroughs ─────────────────────────────────────────────────────
R93 = [1, 2, 3, 4, 1, 3, 5, 2, 1, 5, 4, 3, 2, 3]


def pyq_1993():
    st = L.lru(R93, 4)
    notes = []
    for s in st:
        i = s["i"]
        if s["hit"]:
            notes.append(f"Ref {i+1} = page {s['ref']}: HIT (green). LRU moves it to MRU.")
        elif s["victim"] is None:
            notes.append(f"Ref {i+1} = page {s['ref']}: FAULT into a free frame.")
        else:
            notes.append(f"Ref {i+1} = page {s['ref']}: FAULT — LRU evicts {s['victim']} (least recently used). Faults so far: {L.faults(st[:i+1])}.")
    summary = (f"GATE 1993 (a): LRU faults on references {L.fault_positions(st)} = {L.faults(st)} faults "
               f"(pages 1,2,3,4,5,2,4,3,2). FIFO on the same string faults on {L.fault_positions(L.fifo(R93, 4))} = {L.faults(L.fifo(R93, 4))} faults — FIFO beats LRU here.")
    return sim_scene("os-page-replacement-pyq-1993", "GATE 1993: LRU and FIFO fault positions",
                     f"Reference string {R93} with 4 empty frames under LRU (GATE 1993-ii-c-21a). The F/H row marks every fault; the summary compares with FIFO.",
                     R93, [("LRU · 4 frames", st, 4)], notes, summary,
                     cap="GATE 1993 · LRU · 4 frames")


def pyq_1996():
    addrs = [0x00FF, 0x010D, 0x10FF, 0x11B0]
    pages = L.pages_of_addrs(addrs, 8)   # 256-byte pages -> page = addr >> 8; 1 KB memory = 4 frames
    st = L.lru_stack(pages, 4, seed=[17, 1, 63])  # leftmost = LRU page
    n = len(addrs)

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        els = [T("cap", m, 34, "GATE 1996 · LRU list · 4 frames", 13 if wide else 11, weight="bold"),
               T("va", m, 66, "", 13 if wide else 11, mono=True),
               {"id": "bits", "type": "bits", "x": m, "y": 78, "bits": "0" * 16, "cell": num((W - 2 * m) / 16)},
               {"id": "sk", "type": "stack", "x": (m + 60) if wide else (m + 56), "y": 210 if wide else 190,
                "w": 110, "cellH": 26 if wide else 22, "items": ["17", "1", "63"], "label": "LRU list (top = MRU)", "mono": True},
               T("note", W / 2, 268 if wide else 320, "", 13 if wide else 11, anchor="middle")]
        steps = []
        for i in range(n):
            b = format(addrs[i], "016b")
            pg = pages[i]
            split_cap = (f"Address 0x{addrs[i]:04X} in binary. Page size 256 B = 2^8, so the low 8 bits are the offset and the HIGH 8 bits are the page number: "
                         f"page = 0x{addrs[i]:04X} >> 8 = {pg}.")
            steps.append({"caption": split_cap, "patches": [
                {"id": "va", "set": {"text": f"0x{addrs[i]:04X}  (page {pg}, offset 0x{addrs[i] & 0xFF:02X})"}},
                {"id": "bits", "set": {"bits": b, "highlight": list(range(0, 8)),
                                       "below": ["page"] + [""] * 7 + ["offset"] + [""] * 7}},
                {"id": "note", "set": {"text": f"0x{addrs[i]:04X} -> page {pg}"}}]})
            s = st[i]
            stack = [str(x) for x in reversed(s["stack"])]  # bottom-first
            if s["hit"]:
                cap = (f"Page {pg} is already in the LRU list: HIT. It moves to the MRU (top) end: list becomes top-first {s['stack']}. No fault, no replacement.")
            elif s["victim"] is None:
                cap = (f"Page {pg}: FAULT, but a free frame exists (4 frames, only {len(s['stack'])} used) — no replacement. List top-first: {s['stack']}.")
            else:
                cap = (f"Page {pg}: FAULT. The LRU (bottom) entry {s['victim']} is replaced: list top-first becomes {s['stack']}.")
            steps.append({"caption": cap, "patches": [
                {"id": "sk", "set": {"items": stack, "highlight": [len(stack) - 1]}},
                {"id": "note", "set": {"text": ('HIT' if s['hit'] else ('FAULT, free frame' if s["victim"] is None else f'FAULT, evict {s["victim"]}')) + ' · MRU-first ' + ', '.join(map(str, s["stack"]))}}]})
        summary = ("GATE 1996: page 0 faults (list [17,1,63,0] bottom-first); page 1 hits; page 16 faults, evicts 17; page 17 faults, evicts 63 — 3 faults (page 1 hits), 2 replacements.")
        summary = summary if len(summary) <= 195 else summary[:192].rsplit(" ", 1)[0] + "…"
        steps.append({"caption": summary, "patches": [
            {"id": "sk", "set": {"items": [str(x) for x in reversed(st[-1]["stack"])]}},
            {"id": "note", "set": {"text": "3 faults, 2 replacements", "weight": "bold", "tone": "success"}}]})
        return {"title": "GATE 1996: tracing an LRU list over four hex addresses",
                "height": 360 if wide else 360,
                "intro": "16-bit virtual addresses, 256-byte pages, 1 KB main memory = 4 frames. The LRU list starts [17, 1, 63] (17 is the LRU page). Each address is split, then applied to the list.",
                "elements": els, "steps": steps}
    return responsive(build)


R07 = [1, 2, 1, 3, 7, 4, 5, 6, 3, 1]


def pyq_2007():
    st = L.opt(R07, 3)
    lru_f = L.faults(L.lru(R07, 3))
    notes = []
    for s in st:
        i = s["i"]
        if s["hit"]:
            notes.append(f"Ref {i+1} = page {s['ref']}: HIT.")
        elif s["victim"] is None:
            notes.append(f"Ref {i+1} = page {s['ref']}: FAULT into a free frame.")
        else:
            nxt = {p: (L._next_use(p, i, R07)) for p in st[i-1]["frames"]}
            desc = ", ".join(f"{p}→{'never' if v > len(R07) else v+1}" for p, v in nxt.items())
            notes.append(f"Ref {i+1} = page {s['ref']}: FAULT. OPT evicts the page with the furthest next use ({desc}) — evicts {s['victim']}.")
    summary = (f"GATE 2007 (82/83): OPT faults {L.faults(st)} times (answer 7); LRU faults {lru_f} times on the same string, "
               f"so LRU has {lru_f - L.faults(st)} MORE faults (answer 2).")
    return sim_scene("os-page-replacement-pyq-2007", "GATE 2007: OPT vs LRU on 3 frames",
                     f"Reference string {R07} with 3 empty frames under OPT. GATE 2007-cs-82 asks OPT's faults (7); 2007-cs-83 asks how many more LRU has (2, since LRU gives {lru_f}).",
                     R07, [("OPT · 3 frames", st, 3)], notes, summary,
                     cap="GATE 2007 · OPT · 3 frames")


def pyq_2010():
    refs = list(range(1, 7)) + list(range(6, 0, -1))  # mini: 6 distinct forward, then reverse, 3 frames
    st = L.fifo(refs, 3)
    notes = []
    for s in st:
        i = s["i"]
        if s["hit"]:
            notes.append(f"Ref {i+1} = page {s['ref']}: HIT — on the reverse pass the last-loaded pages are still resident.")
        elif s["victim"] is None:
            notes.append(f"Ref {i+1} = page {s['ref']}: FAULT into a free frame.")
        else:
            notes.append(f"Ref {i+1} = page {s['ref']}: FAULT — FIFO evicts {s['victim']}.")
    summary = (f"Mini case (6 pages, 3 frames, forward+reverse): {L.faults(st)} faults = 2n − f = 12 − 3. "
               f"GATE 2010 with n = 100 distinct pages, f = 4 frames: 100 faults on the forward pass, 4 hits at the start of the reverse pass, 96 more faults = {100 + 96} (answer 196).")
    return sim_scene("os-page-replacement-pyq-2010", "GATE 2010: FIFO, 100 pages forward then reverse",
                     "Mini version of GATE 2010-cs-24: pages 1..6 forward then 6..1 reverse with 3 frames under FIFO. The reverse pass hits the 3 most recently loaded pages, then faults on the rest.",
                     refs, [("FIFO · 3 frames", st, 3)], notes, summary,
                     cap="GATE 2010 · FIFO fwd+rev · 2n−f")


R12 = [1, 2, 3, 2, 4, 1, 3, 2, 4, 1]


def pyq_2012():
    runs = [("OPT · 3 frames", L.opt(R12, 3), 3), ("FIFO · 3 frames", L.fifo(R12, 3), 3), ("LRU · 3 frames", L.lru(R12, 3), 3)]
    notes = []
    for i in range(len(R12)):
        parts = []
        for name, st, nf in runs:
            s = st[i]
            parts.append(f"{name.split(' ')[0]} {'hit' if s['hit'] else ('fault (free frame)' if s["victim"] is None else f'fault (evict {s["victim"]})')}")
        notes.append(f"Ref {i+1} = page {R12[i]}: " + "; ".join(parts) + ".")
    o, f_, l_ = (L.faults(r[1]) for r in runs)
    summary = (f"GATE 2012: OPT {o} < FIFO {f_} < LRU {l_} — answer 'OPTIMAL < FIFO < LRU' (option B). "
               f"OPT is always the minimum; here FIFO beats LRU because LRU's recency refresh backfires on this string.")
    return sim_scene("os-page-replacement-pyq-2012", "GATE 2012: OPT vs FIFO vs LRU counts",
                     f"Reference string {R12} with 3 empty frames, run under all three policies in parallel rows. Count the faults in each row at the end.",
                     R12, runs, notes, summary,
                     cap="GATE 2012 · OPT/FIFO/LRU · 3 frames", fh=False)


def pyq_2014_opt():
    refs = [1, 2, 3, 4, 2, 1, 5, 3, 2, 4, 6]
    st = L.opt(refs, 3)
    notes = []
    for s in st:
        i = s["i"]
        if s["hit"]:
            notes.append(f"Ref {i+1} = page {s['ref']}: HIT.")
        elif s["victim"] is None:
            notes.append(f"Ref {i+1} = page {s['ref']}: FAULT into a free frame.")
        else:
            nxt = {p: L._next_use(p, i, refs) for p in st[i-1]["frames"]}
            desc = ", ".join(f"{p}→{'never' if v > len(refs) else v+1}" for p, v in nxt.items())
            notes.append(f"Ref {i+1} = page {s['ref']}: FAULT. Next uses: {desc} — OPT evicts {s['victim']}.")
    summary = f"GATE 2014-1 (NAT): OPT faults on 1 2 3 4 2 1 5 3 2 4 6 with 3 frames = {L.faults(st)} (answer 7)."
    return sim_scene("os-page-replacement-pyq-2014-opt", "GATE 2014-1: OPT fault count",
                     f"Reference string {refs}, 3 empty frames, optimal replacement. GATE 2014-1-cs-33 asks the fault count (NAT).",
                     refs, [("OPT · 3 frames", st, 3)], notes, summary,
                     cap="GATE 2014-1 · OPT · 3 frames")


def pyq_2014_lru():
    refs = [4, 7, 6, 1, 7, 6, 1, 2, 7, 2]
    st = L.lru(refs, 3)
    notes = []
    for s in st:
        i = s["i"]
        if s["hit"]:
            notes.append(f"Ref {i+1} = page {s['ref']}: HIT; it becomes the MRU.")
        elif s["victim"] is None:
            notes.append(f"Ref {i+1} = page {s['ref']}: FAULT into a free frame.")
        else:
            notes.append(f"Ref {i+1} = page {s['ref']}: FAULT — LRU evicts {s['victim']}.")
    summary = f"GATE 2014-3 (NAT): LRU faults on {refs} with 3 frames = {L.faults(st)} (answer 6)."
    return sim_scene("os-page-replacement-pyq-2014-lru", "GATE 2014-3: LRU fault count",
                     f"Reference string {refs}, 3 empty frames, LRU replacement. GATE 2014-3-cs-20 asks the fault count (NAT).",
                     refs, [("LRU · 3 frames", st, 3)], notes, summary,
                     cap="GATE 2014-3 · LRU · 3 frames")


def pyq_2014_mru():
    refs = list(range(1, 7)) * 3  # mini cyclic: 6 pages x3, 2 frames
    mru = L.mru(refs, 2)
    fifo_st = L.fifo(refs, 2)
    o = L.faults(L.opt(refs, 2))
    notes = []
    for s in mru:
        i = s["i"]
        if s["hit"]:
            notes.append(f"Ref {i+1} = page {s['ref']}: HIT.")
        elif s["victim"] is None:
            notes.append(f"Ref {i+1} = page {s['ref']}: FAULT into a free frame.")
        else:
            notes.append(f"Ref {i+1} = page {s['ref']}: FAULT — MRU evicts the most recently used page {s['victim']}. On this cyclic pattern that is exactly what OPT does.")
    summary = (f"Mini cyclic case (6 pages ×3, 2 frames): MRU {L.faults(mru)} = OPT {o}, while FIFO gives {L.faults(fifo_st)}. "
               f"GATE 2014-2 at scale (100 pages ×3, 20 frames): MRU = OPT = 260 faults, FIFO = 300 — answer MRU (option D).")
    return sim_scene("os-page-replacement-pyq-2014-mru", "GATE 2014-2: why MRU matches OPT on a cyclic string",
                     "Mini version of GATE 2014-2-cs-33: pages 1..6 accessed three times with 2 frames under MRU. MRU evicts the just-used page, which is precisely the page OPT would keep only if it were needed soon — on a cycle longer than the frames, both fault every time after the first pass.",
                     refs, [("MRU · 2 frames", mru, 2)], notes, summary,
                     cap="GATE 2014-2 · MRU cyclic (mini)", fh=False)


R15 = [3, 8, 2, 3, 9, 1, 6, 3, 8, 9, 3, 6, 2, 1, 3]


def pyq_2015():
    runs = [("FIFO · 5 frames", L.fifo(R15, 5), 5), ("LRU · 5 frames", L.lru(R15, 5), 5)]
    notes = []
    for i in range(len(R15)):
        parts = []
        for name, st, nf in runs:
            s = st[i]
            parts.append(f"{name.split(' ')[0]} {'hit' if s['hit'] else ('fault (free frame)' if s["victim"] is None else f'fault (evict {s["victim"]})')}")
        notes.append(f"Ref {i+1} = page {R15[i]}: " + "; ".join(parts) + ".")
    f_, l_ = (L.faults(r[1]) for r in runs)
    summary = f"GATE 2015-1: FIFO {f_} faults, LRU {l_} faults with 5 frames — both incur the SAME number (answer A)."
    return sim_scene("os-page-replacement-pyq-2015", "GATE 2015: FIFO and LRU tie on 5 frames",
                     f"Reference string {R15} with 5 empty frames under FIFO (top) and LRU (bottom). Count the faults in both rows.",
                     R15, runs, notes, summary,
                     cap="GATE 2015 · FIFO vs LRU · 5 frames", fh=False)


def pyq_2016():
    # lifo_scene is the GATE 2016-1 walkthrough; registered under the pyq name
    return lifo_scene()


def pyq_it2008():
    addrs = [0, 4, 8, 20, 24, 36, 44, 12, 68, 72, 80, 84, 28, 32, 88, 92]
    pages = L.pages_of_addrs(addrs, 4)  # 16-byte pages
    st = L.lru(pages, 4)
    notes = []
    for s in st:
        i = s["i"]
        if s["hit"]:
            notes.append(f"VA {addrs[i]} → page {pages[i]}: HIT.")
        elif s["victim"] is None:
            notes.append(f"VA {addrs[i]} → page {pages[i]} (offset {addrs[i] & 15}): FAULT into a free frame.")
        else:
            notes.append(f"VA {addrs[i]} → page {pages[i]}: FAULT — LRU evicts {s['victim']}.")
    summary = (f"IT 2008-41: 4 pages of 16 B, LRU, virtual addresses {addrs} — faults = {L.faults(st)} (7), "
               f"pages left in memory: {sorted(st[-1]['frames'])} = {1, 2, 4, 5} (option B).")
    return sim_scene("os-page-replacement-pyq-it2008", "IT 2008: LRU over virtual addresses, 16-byte pages",
                     f"IT 2008-it-41: main memory 4 pages × 16 B, LRU. The CPU's virtual addresses {addrs} map to pages addr÷16 (offset = addr mod 16); the table shows the page of each address.",
                     pages, [("LRU · 4 frames", st, 4)], notes, summary,
                     cap="IT 2008 · LRU · 4 frames of 16 B")


R22 = [7, 2, 7, 3, 2, 5, 3, 4, 6, 7, 7, 1, 5, 6, 1]


def pyq_2022():
    st = L.lru(R22, 4)
    rate = L.faults(st) / len(R22)
    notes = []
    for s in st:
        i = s["i"]
        if s["hit"]:
            notes.append(f"Ref {i+1} = page {s['ref']}: HIT.")
        elif s["victim"] is None:
            notes.append(f"Ref {i+1} = page {s['ref']}: FAULT into a free frame.")
        else:
            notes.append(f"Ref {i+1} = page {s['ref']}: FAULT — LRU evicts {s['victim']}. Running fault rate: {L.faults(st[:i+1])}/{i+1}.")
    summary = (f"GATE 2022 (NAT): LRU on 16 references with 4 frames faults {L.faults(st)} times; "
               f"fault rate = {L.faults(st)}/16 = {rate:.4f} ≈ {round(rate, 1)} (answer 0.6).")
    return sim_scene("os-page-replacement-pyq-2022", "GATE 2022: LRU fault rate",
                     f"Reference string {R22}, 4 empty frames, LRU. GATE 2022-cs-54 asks the fault rate faults/accesses rounded to one decimal.",
                     R22, [("LRU · 4 frames", st, 4)], notes, summary,
                     cap="GATE 2022 · LRU rate · 4 frames")


def pyq_2023():
    # mini: 8x8 array, 4 elements per frame -> column touches 8 pages; 6 frames -> all 8 fault
    col0 = [(8 * j + 0) // 4 for j in range(8)]  # pages 0,2,4,...,14 for column 0
    st = L.lru(col0, 6)
    notes = []
    for s in st:
        i = s["i"]
        notes.append(f"D[{i}][0] → element {8*i} → page {col0[i]}: FAULT (8 distinct pages per column > 6 frames — LRU thrashes inside the column).")
    summary = ("GATE 2023 (NAT): D[128][128] row-major, 512 elements/frame → 32 pages per column; 30 frames < 32, so every column's 32 pages fault once each: "
               "32 × 128 = 4096 (answer 4096). The mini above shows one column of an 8×8 array with 4 elements/frame and 6 frames: 8 faults.")
    return sim_scene("os-page-replacement-pyq-2023", "GATE 2023: LRU on a column-wise array sweep",
                     "Mini of GATE 2023-cs-47: an 8×8 row-major array with 4 elements per frame, column 0 accessed top to bottom, 6 frames. Each element's page is shown; count the faults per column, then scale up.",
                     col0, [("LRU · 6 frames", st, 6)], notes, summary,
                     cap="GATE 2023 · LRU column sweep (mini)")


R25A = [1, 3, 2, 4, 2, 3, 1, 2, 4, 3, 1, 4]


def pyq_2025_1():
    st = L.opt(R25A, 3, lookahead=4)
    notes = []
    for s in st:
        i = s["i"]
        if s["hit"]:
            notes.append(f"Ref {i+1} = page {s['ref']}: HIT.")
        elif s["victim"] is None:
            notes.append(f"Ref {i+1} = page {s['ref']}: FAULT into a free frame.")
        else:
            window = R25A[i:i + 4]
            notes.append(f"Ref {i+1} = page {s['ref']}: FAULT. The modified OPT 'knows' only the next 4 references {window}; it evicts the resident page whose next use inside that window is latest (or absent) — evicts {s['victim']}.")
    summary = f"GATE 2025-1 (NAT): modified OPT with a 4-reference lookahead on {R25A}, 3 frames = {L.faults(st)} faults (answer 6). Full OPT would give {L.faults(L.opt(R25A, 3))}."
    return sim_scene("os-page-replacement-pyq-2025-1", "GATE 2025-1: OPT with a 4-reference lookahead",
                     f"Reference string {R25A}, 3 empty frames. The modified optimal policy predicts only the next 4 references (including the current one) when choosing a victim.",
                     R25A, [("OPT-4 · 3 frames", st, 3)], notes, summary,
                     cap="GATE 2025-1 · OPT-4 lookahead")


def pyq_2025_2():
    # The trace is the one printed in the question (verified OPT-valid in the check).
    refs = [1, 2, 3, 4, 5, 4, 1, 6, 4, 5, 1, 3, 2]
    given = [["–", "1", "1", "1", "1", "1", "1", "1", "6", "6", "6", "6", "6", "2"],
             ["–", "–", "2", "2", "4", "4", "4", "4", "4", "4", "4", "1", "1", "1"],
             ["–", "–", "–", "3", "3", "5", "5", "5", "5", "5", "5", "5", "3", "3"]]
    star = [1, 1, 1, 1, 1, 0, 0, 1, 0, 0, 1, 1, 1]
    n = len(refs)

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        cw = (W - 2 * m) / (n + 1)
        rows = [["#"] + [str(i + 1) for i in range(n)],
                ["pg"] + [str(p) for p in refs],
                ["F?"] + ["*" if s else "" for s in star]] + given
        els = [T("cap", m, 34, "GATE 2025-2 · which policy? · 3 frames", 13 if wide else 11, weight="bold"),
               TB("rt", m, 48, cw, 22, rows),
               T("note", W / 2, 48 + 7 * 22 + 40, "", 13 if wide else 11, anchor="middle")]
        steps = []
        for i in range(n):
            hl = [[r, i + 1] for r in range(7)]
            cap = (f"Ref {i+1} = page {refs[i]}: {'FAULT — a page was replaced (*)' if star[i] else 'hit, frames unchanged'}. "
                   f"Frames now: {given[0][i+1]}, {given[1][i+1]}, {given[2][i+1]}.")
            steps.append({"caption": cap, "patches": [
                {"id": "rt", "set": {"highlight": hl}},
                {"id": "note", "set": {"text": f"ref {i+1}/{n}: {'FAULT' if star[i] else 'hit'}"}}]})
        summary = ("GATE 2025-2 (MSQ): the starred references fault (9 faults). Only OPT produces exactly this trace: at each fault the evicted page is one whose "
                   "next use is furthest away. LRU (11 faults), LFU (10) and MFU (10) all fault differently — answer D (Optimal only).")
        summary = summary if len(summary) <= 195 else summary[:192].rsplit(" ", 1)[0] + "…"
        steps.append({"caption": summary, "patches": [
            {"id": "note", "set": {"text": "answer: OPT only (D)", "weight": "bold", "tone": "success"}}]})
        return {"title": "GATE 2025-2: identify the policy from its frame trace",
                "height": 48 + 7 * 22 + 80 if wide else 48 + 7 * 22 + 90,
                "intro": f"The frame contents after each of the references {refs} with 3 frames, exactly as printed in GATE 2025-2-cs-37 (star = page fault/replacement).",
                "elements": els, "steps": steps}
    return responsive(build)


SCENES = {
    "os-page-replacement-fifo": fifo_scene,
    "os-page-replacement-opt": opt_scene,
    "os-page-replacement-lru": lru_scene,
    "os-page-replacement-clock": clock_scene,
    "os-page-replacement-enh-clock": enh_clock_scene,
    "os-page-replacement-belady": belady_scene,
    "os-page-replacement-compare": compare_scene,
    "os-page-replacement-stack": stack_scene,
    "os-page-replacement-lfu": lfu_scene,
    "os-page-replacement-buffer": buffer_scene,
    "os-page-replacement-pyq-1993": pyq_1993,
    "os-page-replacement-pyq-1996": pyq_1996,
    "os-page-replacement-pyq-2007": pyq_2007,
    "os-page-replacement-pyq-2010": pyq_2010,
    "os-page-replacement-pyq-2012": pyq_2012,
    "os-page-replacement-pyq-2014-opt": pyq_2014_opt,
    "os-page-replacement-pyq-2014-lru": pyq_2014_lru,
    "os-page-replacement-pyq-2014-mru": pyq_2014_mru,
    "os-page-replacement-pyq-2015": pyq_2015,
    "os-page-replacement-pyq-2016": pyq_2016,
    "os-page-replacement-pyq-it2008": pyq_it2008,
    "os-page-replacement-pyq-2022": pyq_2022,
    "os-page-replacement-pyq-2023": pyq_2023,
    "os-page-replacement-pyq-2025-1": pyq_2025_1,
    "os-page-replacement-pyq-2025-2": pyq_2025_2,
}

if __name__ == "__main__":
    for name, fn in SCENES.items():
        print(L.save_viz(name, fn()))
