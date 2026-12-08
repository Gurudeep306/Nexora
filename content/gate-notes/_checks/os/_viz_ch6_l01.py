"""Scenes for OS Chapter 6, Lesson 1 (demand paging and page faults), generated
from oslib_c6_01.

    python3 content/gate-notes/_checks/os/_viz_ch6_l01.py --write   # regenerate
    python3 content/gate-notes/_checks/os/_viz_ch6_l01.py           # check they are current
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from oslib_c6_01 import (DemandPager, PTE, FAULT_STEPS, page_of,  # noqa: E402
                        trace_addresses, emat_fault, emat_fault_additive,
                        emat_instruction, emat_tlb_fault, emat_fault_dirty,
                        fault_rate_from_emat, CowSystem, alloc_equal,
                        alloc_proportional, page_table_entries,
                        page_table_size_bytes, va_space_bytes,
                        fault_service_time, save_viz, fmt)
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


def CD(id, x, y, w, lineH, lines, current=None, marks=None):
    e = {"id": id, "type": "code", "x": x, "y": y, "w": w, "lineH": lineH,
         "lines": list(lines), "numbers": True}
    if current is not None:
        e["current"] = current
    if marks:
        e["marks"] = marks
    return e


def GT(id, x, y, w, h, t0, t1, bars, cursor=None, label=None):
    e = {"id": id, "type": "gantt", "x": x, "y": y, "w": w, "h": h,
         "t0": t0, "t1": t1, "bars": bars}
    if cursor is not None:
        e["cursor"] = cursor
    if label:
        e["label"] = label
    return e


def note_step(note_id, text, extra=None, bold=False, tone=None):
    s = {"text": text}
    if bold:
        s["weight"] = "bold"
    if tone:
        s["tone"] = tone
    p = [{"id": note_id, "set": s}]
    if extra:
        p += extra
    return p


# ── 1. The whole demand-paging flow ──────────────────────────────────────────
def overview():
    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        if wide:
            # A grid with room for every arrow's words: the request runs along the top,
            # the valid path drops right to memory, the fault path drops down through the OS to disk.
            bw, bh = 120, 40
            cpu = (m, 56); mmu = (m + 160, 56); pt = (m + 320, 56)
            mem = (m + 480, 176); pa = (m + 480, 290); osb = (m + 320, 176); disk = (m + 320, 290)
        else:
            bw, bh = 150, 38
            cpu = (m, 50); mmu = (m + 170, 50)
            pt = (m + 170, 118); mem = (m, 118)
            osb = (m + 170, 186); pa = (m, 186); disk = (m + 85, 254)
        els = [
            B("cpu", *cpu, bw, bh, "CPU: issues VA", "ink", "none", False, 11 if wide else 10),
            B("mmu", *mmu, bw, bh, "MMU: VPN + off", "ink", "none", False, 11 if wide else 10),
            B("pt", *pt, bw, bh, "page table (mem)", "ink", "none", False, 11 if wide else 10),
            B("mem", *mem, bw, bh, "main memory", "ink", "none", False, 11 if wide else 10),
            B("pa", *pa, bw, bh, "physical addr", "muted", "none", False, 11 if wide else 10),
            B("os", *osb, bw, bh, "OS fault handler", "muted", "none", False, 11 if wide else 10),
            B("disk", *disk, bw, bh, "disk (swap space)", "muted", "none", False, 11 if wide else 10),
            AR("a1", "cpu", "mmu"),
            AR("a2", "mmu", "pt", "VPN"),
            AR("a3", "pt", "mem", "valid=1: frame", "muted"),
            AR("a4", "mem", "pa", None, "muted"),
            AR("a5", "pt", "os", "V=0: trap", "muted", True, 0.3 if wide else None),  # its word on the left, clear of valid=1
            AR("a6", "os", "disk", "read page", "muted", True),
            AR("a7", "disk", "mem", None, "muted", True),
            AR("a8", "os", "pt", None, "muted", True, 0.3 if wide else None),
            T("note", W / 2, (366 if wide else 340), "", 13 if wide else 11, anchor="middle"),
        ]
        return {"title": "Demand paging: the whole path of one reference",
                "height": 396 if wide else 390,
                "intro": "One virtual address travels CPU -> MMU -> page table. If the entry's valid bit is 1, the frame number gives the physical address in one memory access. If it is 0, a page-fault trap starts the OS handler, which reads the page from disk, sets valid, and retries.",
                "elements": els, "steps": [
                    {"caption": "The CPU issues a virtual address. The MMU splits it into VPN and offset (the offset is never translated). Every reference goes through the page table, which lives in main memory.",
                     "patches": [{"id": "cpu", "set": {"tone": "accent", "fill": "accent"}}, {"id": "mmu", "set": {"tone": "accent", "fill": "accent"}}]},
                    {"caption": "First reference: VPN 5. The page-table entry for VPN 5 has valid = 1 and frame 12. The physical address is frame 12 + the same offset — one memory access, no disk.",
                     "patches": [{"id": "pt", "set": {"tone": "success", "fill": "success"}}, {"id": "a3", "set": {"tone": "success"}}, {"id": "mem", "set": {"tone": "success", "fill": "success"}}, {"id": "a4", "set": {"tone": "success"}}, {"id": "pa", "set": {"label": "PA f12+off", "tone": "success", "fill": "success"}}, {"id": "note", "set": {"text": "VPN 5: valid -> frame 12, one access"}}]},
                    {"caption": "Second reference: VPN 9. Its PTE has valid = 0 — the page is not in memory. The MMU raises a page-fault trap (red): the hardware cannot fix this, the OS must.",
                     "patches": [{"id": "pt", "set": {"tone": "danger", "fill": "danger"}}, {"id": "a5", "set": {"tone": "danger", "dashed": False}}, {"id": "os", "set": {"tone": "warning", "fill": "warning"}}, {"id": "note", "set": {"text": "VPN 9: valid=0 -> page-fault trap"}}]},
                    {"caption": "The OS handler checks that the access is legal (VPN 9 is inside the process's address space), finds a free frame — say frame 7 — and starts a disk read of page 9 from swap space.",
                     "patches": [{"id": "a6", "set": {"tone": "warning", "dashed": False}}, {"id": "disk", "set": {"tone": "warning", "fill": "warning"}}, {"id": "note", "set": {"text": "handler: legal access, free frame 7, disk read"}}]},
                    {"caption": "The disk I/O is slow (milliseconds). The process is blocked meanwhile and the CPU switches to another process — this is why paging does not freeze the machine.",
                     "patches": [{"id": "note", "set": {"text": "process blocked; CPU runs another process"}}]},
                    {"caption": "The page arrives from disk into frame 7 (green). The handler updates the PTE: valid = 1, frame = 7, and marks the reference bit.",
                     "patches": [{"id": "a7", "set": {"tone": "success", "dashed": False}}, {"id": "mem", "set": {"tone": "success", "fill": "success"}}, {"id": "a8", "set": {"tone": "success", "dashed": False}}, {"id": "pt", "set": {"tone": "success", "fill": "success", "label": "PTE 9: valid, f7"}}, {"id": "note", "set": {"text": "page 9 loaded into frame 7; PTE updated"}}]},
                    {"caption": "The handler restores the process state and RETRIES the same instruction. This time VPN 9 is valid: frame 7 + offset, one memory access, done.",
                     "patches": [{"id": "a3", "set": {"tone": "success"}}, {"id": "pa", "set": {"label": "PA f7+off", "tone": "success", "fill": "success"}}, {"id": "os", "set": {"tone": "muted", "fill": "none", "label": "OS fault handler"}}, {"id": "disk", "set": {"tone": "muted", "fill": "none"}}, {"id": "a5", "set": {"tone": "muted", "dashed": True}}, {"id": "a6", "set": {"tone": "muted", "dashed": True}}, {"id": "a7", "set": {"tone": "muted", "dashed": True}}, {"id": "a8", "set": {"tone": "muted", "dashed": True}}, {"id": "note", "set": {"text": "retry: VPN 9 now hits in frame 7"}}]},
                    {"caption": "The whole detour — trap, handler, disk read, retry — is ONE page fault. It costs milliseconds; a normal access costs nanoseconds. Demand paging works because faults are rare (locality) and the CPU is not idle while the disk works.",
                     "patches": [{"id": "note", "set": {"text": "1 fault = ms; 1 normal access = ns; locality keeps faults rare", "weight": "bold", "tone": "success"}}]},
                ]}

    return responsive(build)


# ── 2. The valid/invalid bit in the page table ───────────────────────────────
def validbit():
    ptes = {0: PTE(True, frame=3), 1: PTE(True, frame=5), 2: PTE(False),
            3: PTE(True, dirty=True, frame=1), 4: PTE(False), 5: PTE(True, frame=8),
            6: PTE(False), 7: PTE(False)}
    refs = [0, 1, 2, 3, 5, 4]
    rows = [["VPN", "V", "D", "frame", "result"]]

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        cw = (W - 2 * m) / 5
        els = [
            T("h", m, 40, "page table (lives in memory)", 12 if wide else 11, weight="bold"),
            TB("tb", m, 58, cw, 24, [rows[0]]),
            T("ref", m, 300 if wide else 320, "", 13 if wide else 12, mono=True, weight="bold"),
            T("note", W / 2, 340 if wide else 380, "", 13 if wide else 11, anchor="middle"),
        ]
        steps = [
            {"caption": "Each PTE has: V (valid — is the page in a frame?), D (dirty — was it written?), protection bits, and the frame number (meaningful only when V=1). Pages 0,1,3,5 are resident; 2,4,6,7 are not.",
             "patches": [{"id": "tb", "set": {"rows": [["VPN", "V", "D", "frame", "result"],
                                                        ["0", "1", "0", "3", ""], ["1", "1", "0", "5", ""],
                                                        ["2", "0", "0", "-", ""], ["3", "1", "1", "1", ""],
                                                        ["4", "0", "0", "-", ""], ["5", "1", "0", "8", ""],
                                                        ["6", "0", "0", "-", ""], ["7", "0", "0", "-", ""]],
                                        "highlight": [[1, 1], [3, 1], [5, 1]]}},
                         {"id": "note", "set": {"text": "V=1 for pages 0,1,3,5; D=1 only for page 3 (written)"}}]},
            {"caption": "The valid bit is set by the page-fault handler when a page is loaded, and cleared when the page is evicted. A reference to a V=0 page traps — the hardware never touches disk itself.",
             "patches": [{"id": "note", "set": {"text": "handler sets V=1 on load, V=0 on eviction"}}]},
        ]
        tbl = [list(r) for r in rows]
        for k, vpn in enumerate(refs):
            pte = ptes[vpn]
            res = "hit" if pte.valid else "FAULT"
            tbl.append([str(vpn), "1" if pte.valid else "0", "1" if pte.dirty else "0",
                        str(pte.frame) if pte.valid else "-", res])
            tone = "success" if pte.valid else "danger"
            steps.append({
                "caption": (f"Reference to VPN {vpn}: the MMU reads its PTE — valid bit "
                            f"{'1, frame ' + str(pte.frame) if pte.valid else '0 — the page is NOT in memory'}. "
                            + ("Translation proceeds at once." if pte.valid else
                               "The MMU raises a page-fault trap; the OS handler will load the page and set valid = 1.")),
                "patches": [
                    {"id": "tb", "set": {"rows": [list(r) for r in tbl],
                                         "highlight": [[k + 1, 1], [k + 1, 4]]}},
                    {"id": "ref", "set": {"text": f"incoming VPN = {vpn}   ->   {res}",
                                          "tone": tone}},
                    {"id": "note", "set": {"text": (f"VPN {vpn}: valid={int(pte.valid)}"
                                                    + (f", frame {pte.frame}" if pte.valid else " -> trap"))}},
                ]})
        steps.append({
            "caption": f"Of the {len(refs)} references, {sum(1 for v in refs if ptes[v].valid)} hit and {sum(1 for v in refs if not ptes[v].valid)} fault. The valid bit is the whole difference between a nanosecond access and a millisecond detour — demand paging sets it only for pages actually in frames.",
            "patches": [{"id": "note", "set": {"text": f"{sum(1 for v in refs if ptes[v].valid)} hits, {sum(1 for v in refs if not ptes[v].valid)} faults — the V bit decides", "weight": "bold", "tone": "success"}}]})
        return {"title": "The valid/invalid bit: one bit decides hit or page fault",
                "height": 380 if wide else 430,
                "intro": "A page table with 8 entries; pages 0, 1, 3 and 5 are in memory (V=1), the rest are not (V=0). Six references arrive; watch the V bit decide each one. D is the dirty bit.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 3. The page-fault handler, step by step ──────────────────────────────────
def fault_steps():
    code = [
        "page_fault_handler(vpn):",
        "  save process state",
        "  if !legal(vpn): kill()",
        "  frame = free or victim()",
        "  if victim dirty: write back",
        "  read page from disk  # SLOW",
        "  pt[vpn] = {valid:1, frame}",
        "  restore; retry instruction",
    ]

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        els = [
            T("h", m, 40, "OS page-fault handler (runs in kernel mode)", 12 if wide else 11, weight="bold"),
            CD("code", m, 58, W - 2 * m, 24, code),
            T("st", m, 300 if wide else 330, "", 12 if wide else 11, mono=True),
            T("note", W / 2, 340 if wide else 400, "", 13 if wide else 11, anchor="middle"),
        ]
        steps = []
        for i, line in enumerate(FAULT_STEPS):
            steps.append({
                "caption": f"Step {i + 1} of {len(FAULT_STEPS)}: {line}.",
                "patches": [
                    {"id": "code", "set": {"current": min(i, len(code) - 1)}},
                    {"id": "st", "set": {"text": f"line {min(i, len(code)-1) + 1}: {code[min(i, len(code)-1)]}"}},
                    {"id": "note", "set": {"text": line[:150]}},
                ]})
        steps.append({
            "caption": "After the retry, the same instruction runs again and this time finds valid = 1: the access completes. Total cost: one trap + one disk read (typically 1–10 ms) versus ~100 ns for a normal access — about 10,000 to 100,000 times slower, which is why fault rates must stay tiny.",
            "patches": [{"id": "code", "set": {"current": len(code) - 1}},
                        {"id": "note", "set": {"text": "fault ~ms vs normal access ~100 ns: keep faults rare", "weight": "bold", "tone": "success"}}]})
        return {"title": "Servicing a page fault: the handler line by line",
                "height": 380 if wide else 440,
                "intro": "When the MMU traps on valid = 0, the OS runs its page-fault handler. Follow the eight steps; the highlighted line is the one executing.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 4. Walking a reference string with 3 frames ─────────────────────────────
def trace():
    refs = [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2]
    pager = DemandPager(3)
    rows = [["ref", "page", "frames after", "fault?"]]
    frames_hist = []
    for r in refs:
        ev = pager.reference(r)
        frames_hist.append([str(v) if v is not None else "-" for v in pager.frames])
        rows.append([str(r), str(r), " ".join(frames_hist[-1]), "FAULT" if ev == "fault" else "hit"])
    n_faults = pager.faults
    WINDOW = 11

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        cw = (W - 2 * m) / 4
        els = [
            T("h", m, 40, f"refs {' '.join(map(str, refs))} — 3 empty frames", 12 if wide else 10, weight="bold"),
            TB("tb", m, 58, cw, 22, [rows[0]]),
            # The table shows the latest WINDOW references (a rolling window), so the
            # figure stays short enough to be drawn full size.
            T("fr", m, 58 + (WINDOW + 1) * 22 + 26, "", 12 if wide else 11, mono=True),
            CH("ch", m, 58 + (WINDOW + 1) * 22 + 50, W - 2 * m, 100,
               [{"label": "faults", "value": 0}], len(refs), "", "page faults so far"),
            T("note", W / 2, 58 + (WINDOW + 1) * 22 + 186, "", 13 if wide else 11, anchor="middle"),
        ]
        steps = []
        tbl = [list(rows[0])]  # the header; each reference adds its own row
        for k in range(len(refs)):
            tbl.append(list(rows[k + 1]))
            fault = rows[k + 1][3] == "FAULT"
            steps.append({
                "caption": (f"Reference {k + 1}: page {refs[k]}. "
                            + ("Not in any frame -> PAGE FAULT: the OS loads it into a free frame (or evicts a victim)."
                               if fault else "Already in a frame -> hit, no disk access.")),
                "patches": [
                    {"id": "tb", "set": {"rows": [list(tbl[0])] + [list(r) for r in tbl[1:][-WINDOW:]],
                                         "highlight": [[min(k + 1, WINDOW), 3]]}},
                    {"id": "fr", "set": {"text": f"frames: [{' '.join(frames_hist[k])}]",
                                         "tone": "danger" if fault else "success"}},
                    {"id": "ch", "set": {"bars": [{"label": "faults", "value": sum(1 for r in rows[1:k + 2] if r[3] == "FAULT"),
                                                   "tone": "danger" if fault else "accent"}]}},
                    {"id": "note", "set": {"text": f"ref {k + 1} (page {refs[k]}): {'FAULT' if fault else 'hit'} — {sum(1 for r in rows[1:k+2] if r[3]=='FAULT')} faults so far"}},
                ]})
        steps.append({
            "caption": f"Done: {n_faults} page faults out of {len(refs)} references (fault rate {fmt(n_faults / len(refs))}). With only 3 frames, every new page faults at least once — this is pure demand paging: pages are loaded only when first referenced, never in advance.",
            "patches": [{"id": "note", "set": {"text": f"{n_faults}/{len(refs)} faults (rate {fmt(n_faults/len(refs))}) — demand paging loads pages lazily", "weight": "bold", "tone": "success"}}]})
        return {"title": "A reference string through 3 frames: faults marked",
                "height": 58 + (WINDOW + 1) * 22 + 210,
                "intro": f"Reference string {' '.join(map(str, refs))} on a system with 3 initially empty frames. Each row shows the frames after the reference; faults are red.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 5. Pure demand paging: nothing is loaded until first touched ────────────
def pure():
    pager = DemandPager(4)
    refs = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5]
    events = [pager.reference(r) for r in refs]
    n_faults = pager.faults

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        rows = [["#", "page", "event"]]
        els = [
            T("h", m, 40, "pure demand paging: start with ZERO pages", 12 if wide else 10, weight="bold"),
            TB("tb", m, 58, (W - 2 * m) / 3, 22, [rows[0]]),
            CH("ch", m, 380 if wide else 400, W - 2 * m, 110,
               [{"label": "fault rate so far", "value": 0}], 1.0, "", "share of references that faulted"),
            T("note", W / 2, 520 if wide else 540, "", 13 if wide else 11, anchor="middle"),
        ]
        steps = []
        tbl = [list(r) for r in rows]
        for k, (r, ev) in enumerate(zip(refs, events)):
            fault = ev == "fault"
            tbl.append([str(k + 1), str(r), "FAULT" if fault else "hit"])
            rate = sum(1 for e in events[:k + 1] if e == "fault") / (k + 1)
            steps.append({
                "caption": (f"Reference {k + 1} to page {r}: " +
                            ("the page has never been loaded, so it faults and is read from disk." if fault and k < 4 else
                             ("it faults — page 5 enters frame 3." if fault else "the page is already resident: a hit, no disk I/O."))),
                "patches": [
                    {"id": "tb", "set": {"rows": [list(x) for x in tbl], "highlight": [[k + 1, 2]]}},
                    {"id": "ch", "set": {"bars": [{"label": "fault rate", "value": rate,
                                                   "tone": "danger" if fault else "success"}]}},
                    {"id": "note", "set": {"text": f"ref {k+1}: page {r} -> {'FAULT' if fault else 'hit'}; fault rate now {fmt(rate)}"}},
                ]})
        steps.append({
            "caption": f"After the first pass loads the working set {sorted(set(refs))}, every later reference hits: {n_faults} faults in {len(refs)} references. Pure demand paging never loads a page before it is needed — the first reference to any page always faults.",
            "patches": [{"id": "note", "set": {"text": f"{n_faults} faults in {len(refs)} refs; after warm-up all hits (locality)", "weight": "bold", "tone": "success"}}]})
        return {"title": "Pure demand paging: start empty, load on first touch",
                "height": 560 if wide else 590,
                "intro": "A process starts with no pages in memory. References to pages 1 2 3 4 1 2 5 1 2 3 4 5 arrive; the first touch of each page faults, afterwards they hit.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 6. Effective access time with page faults ────────────────────────────────
def emat():
    mem, fault, p = 20, 10_000_000, 1e-6      # ns; GATE-2011-style numbers
    em = emat_fault(mem, fault, p)
    i, j, k = 2, 10_000, 100                  # GATE-1998-style: µs, µs, per-instr
    instr = emat_instruction(i, j, 1 / k)

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        els = [
            B("root", m, 60, 150, 40, "memory access", "ink", "none", False, 12),
            B("ok", m + 200 if wide else m + 160, 40 if wide else 120, 160, 40, f"no fault (p={1-p:g})", "success", "none", False, 11),
            B("pf", m + 200 if wide else m + 160, 120 if wide else 200, 160, 40, f"page fault (p={p:g})", "danger", "none", False, 11),
            AR("a1", "root", "ok"),
            AR("a2", "root", "pf"),
            T("c1", m + 200 if wide else m + 160, 34 if wide else 112, f"cost {mem} ns", 12, mono=True),
            T("c2", m + 200 if wide else m + 160, 172 if wide else 252, f"cost {fmt(fault)} ns", 12, mono=True),
            CH("ch", m, 220 if wide else 300, W - 2 * m, 130,
               [{"label": "no fault", "value": 0, "tone": "success"},
                {"label": "fault", "value": 0, "tone": "danger"},
                {"label": "EMAT", "value": 0, "tone": "accent"}], fault, " ns", "cost of one reference"),
            T("note", W / 2, 390 if wide else 470, "", 13 if wide else 11, anchor="middle"),
        ]
        return {"title": "Effective access time with page faults: rare x huge",
                "height": 430 if wide else 510,
                "intro": f"Memory access {mem} ns; page-fault service {fmt(fault)} ns (= 10 ms); one fault per 10^6 accesses. The average is the weighted sum of the two paths — and the rare path is not negligible.",
                "elements": els, "steps": [
                    {"caption": "First, one unit: the fault service is 10 ms = 10^7 ns, the normal access is 20 ns. Always convert to ONE unit before adding — mixing ms and ns is the classic EMAT mistake.",
                     "patches": [{"id": "note", "set": {"text": "10 ms = 10^7 ns; keep one unit throughout"}}]},
                    {"caption": f"Every reference takes one of two paths. With probability 1-p = {1-p:g} the page is in memory: the access costs just {mem} ns.",
                     "patches": [{"id": "ok", "set": {"tone": "success", "fill": "success"}}, {"id": "a1", "set": {"tone": "success"}}, {"id": "c1", "set": {"text": f"cost {mem} ns"}}]},
                    {"caption": f"With probability p = {p:g} the page is missing: the fault handler runs, the page is read from disk, the access is retried — total {fmt(fault)} ns = 10 ms, five hundred thousand times the normal cost.",
                     "patches": [{"id": "pf", "set": {"tone": "danger", "fill": "danger"}}, {"id": "a2", "set": {"tone": "danger"}}, {"id": "c2", "set": {"text": f"cost {fmt(fault)} ns"}}, {"id": "ch", "set": {"bars": [{"label": "no fault", "value": mem, "tone": "success"}, {"label": "fault", "value": fault, "tone": "danger"}, {"label": "EMAT", "value": 0}]}}]},
                    {"caption": f"Multiply BEFORE judging: the fault path contributes p x {fmt(fault)} = {p:g} x {fmt(fault)} = {fmt(p*fault)} ns. That is half of the whole normal access — 'one in a million' is not 'zero'.",
                     "patches": [{"id": "note", "set": {"text": f"p x fault = {p:g} x {fmt(fault)} = {fmt(p*fault)} ns vs normal {mem} ns"}}]},
                    {"caption": f"EMAT = (1-p) x {mem} + p x {fmt(fault)} = {fmt((1-p)*mem)} + {fmt(p*fault)} = {fmt(em)} ns. The average access is 50% slower than the raw 20 ns because of a fault that happens once in a million.",
                     "patches": [{"id": "ch", "set": {"bars": [{"label": "no fault", "value": mem, "tone": "success"}, {"label": "fault", "value": fault, "tone": "danger"}, {"label": "EMAT", "value": em, "tone": "accent"}]}}, {"id": "note", "set": {"text": f"EMAT = {fmt(em)} ns, not {mem} ns!", "weight": "bold", "tone": "success"}}]},
                    {"caption": f"Per-INSTRUCTION variant (GATE 1998): an instruction takes i = {i} µs, a fault adds j = {j} µs, and one fault occurs every k = {k} instructions. Effective time = i + j/k = {i} + {j}/{k} = {fmt(instr)} µs. The fault term is added once per instruction, not per access.",
                     "patches": [{"id": "note", "set": {"text": f"per instruction: i + j/k = {i} + {j}/{k} = {fmt(instr)} µs"}}]},
                    {"caption": "Sanity: if faults were impossible (p = 0) the EMAT would be exactly the normal access time; if EVERY access faulted (p = 1) it would be the full fault service time. The weighted average always lies between the two path costs.",
                     "patches": [{"id": "note", "set": {"text": f"p=0 -> {mem} ns; p=1 -> {fmt(fault)} ns; EMAT is between: {fmt(em)} ns"}}]},
                    {"caption": "Wording matters: here the fault cost REPLACES the access. If a question says the fault takes j 'additional' and the access is then repeated, use the additive form: EMAT = (1-p) t_m + p (t_f + t_m). GATE 1998's i + j/k is exactly that form.",
                     "patches": [{"id": "note", "set": {"text": "replaces vs additional: read the wording; additive form adds t_m on the fault path"}}]},
                    {"caption": "Inverse problem: if you MEASURE the average X and know the two path costs M (page present) and D (fault), the fault rate is p = (X - M)/(D - M) — just solve the weighted average for p.",
                     "patches": [{"id": "note", "set": {"text": "measured average X -> p = (X-M)/(D-M)", "weight": "bold", "tone": "info"}}]},
                ]}

    return responsive(build)


# ── 7. Dirty bit and write-back on eviction ──────────────────────────────────
def dirty():
    # 4 frames; reference string; track dirty flags and write-backs.
    pager = DemandPager(3)
    refs = [(7, False), (2, False), (7, True), (3, False), (2, True), (9, False), (7, False), (3, True)]
    rows = [["ref", "write?", "event", "write-back?"]]
    events = []
    for vpn, w in refs:
        before = pager.writebacks
        ev = pager.reference(vpn, write=w)
        wb = pager.writebacks > before
        events.append((vpn, w, ev, wb))
        rows.append([str(vpn), "yes" if w else "no", ev.upper(), "yes" if wb else "-"])

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        cw = (W - 2 * m) / 4
        els = [
            T("h", m, 40, "3 frames; evicting a DIRTY page costs a write", 12 if wide else 10, weight="bold"),
            TB("tb", m, 58, cw, 22, [rows[0]]),
            T("fr", m, 380 if wide else 380, "", 12 if wide else 11, mono=True),
            T("note", W / 2, 420 if wide else 430, "", 13 if wide else 11, anchor="middle"),
        ]
        steps = []
        tbl = [list(rows[0])]  # the header; each reference adds its own row
        for k, (vpn, w, ev, wb) in enumerate(events):
            tbl.append(list(rows[k + 1]))
            fr = " ".join(f"{v}({'D' if pager.pt[v].dirty else 'c'})" if v is not None else "-" for v in pager.frames)
            steps.append({
                "caption": (f"Reference to page {vpn}{' (a WRITE)' if w else ''}: " +
                            (f"it faults; a victim is evicted{' and written back to disk first because it is dirty (extra I/O)' if wb else ''}." if ev == "fault" else
                             "it hits" + ("; the dirty bit is set because this was a write." if w else "."))),
                "patches": [
                    {"id": "tb", "set": {"rows": [list(r) for r in tbl], "highlight": [[k + 1, 2], [k + 1, 3]]}},
                    {"id": "fr", "set": {"text": f"frames: [{fr}]  (D=dirty, c=clean)",
                                         "tone": "warning" if wb else ("danger" if ev == "fault" else "success")}},
                    {"id": "note", "set": {"text": f"page {vpn}: {ev.upper()}{' + write-back' if wb else ''}{' (write set dirty)' if w and ev == 'hit' else ''}"}},
                ]})
        n_wb = pager.writebacks
        steps.append({
            "caption": f"Result: {pager.faults} faults, of which {n_wb} evicted a dirty page and paid a write-back first. The dirty bit exists so clean pages can be evicted for free — only modified pages cost the extra disk write (GATE: 'helps avoid unnecessary writes on a paging device').",
            "patches": [{"id": "note", "set": {"text": f"{pager.faults} faults, {n_wb} with write-back — dirty bit saves the clean evictions", "weight": "bold", "tone": "success"}}]})
        return {"title": "The dirty bit: evicting a written page costs an extra write",
                "height": 460 if wide else 470,
                "intro": "Eight references (some writes) through 3 frames. Writes set the dirty bit; evicting a dirty page forces a write-back to disk before the new page can be read.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 8. TLB + page faults: faults are only found on the miss path ─────────────
def tlb():
    tlb_t, mem_t, h, p, fault = 10, 50, 0.9, 0.01, 1_000_000   # ns
    em = emat_tlb_fault(tlb_t, mem_t, h, fault, p)
    hit_cost = tlb_t + mem_t
    miss_cost = tlb_t + 2 * mem_t

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        bw = 150
        els = [
            B("root", m, 120 if wide else 150, bw, 40, "reference", "ink", "none", False, 12),
            B("hit", m + 200 if wide else m + 170, 50 if wide else 80, bw, 40, f"TLB hit ({h:g})", "success", "none", False, 11),
            B("miss", m + 200 if wide else m + 170, 190 if wide else 220, bw, 40, f"TLB miss ({1-h:g})", "danger", "none", False, 11),
            AR("a1", "root", "hit"), AR("a2", "root", "miss"),
            B("ok", m + 400 if wide else m, 50 if wide else 300, 150 if wide else bw, 40, "no fault", "success", "none", False, 11),
            B("pf", m + 400 if wide else m + 170, 190 if wide else 380, 150 if wide else bw, 40, f"fault ({p:g})", "danger", "none", False, 11),
            AR("a3", "miss", "ok", f"p={1-p:g}"), AR("a4", "miss", "pf", f"p={p:g}"),
            T("note", W / 2, 300 if wide else 460, "", 13 if wide else 11, anchor="middle"),
        ]
        return {"title": "TLB + faults: a hit proves the page is present",
                "height": 340 if wide else 500,
                "intro": f"TLB {tlb_t} ns, memory {mem_t} ns, TLB hit ratio {h}, fault rate {p} (of TLB-miss references), fault service {fmt(fault)} ns. Only the TLB-miss path consults the page table, so only it can discover a fault.",
                "elements": els, "steps": [
                    {"caption": f"Setup: TLB lookup {tlb_t} ns, memory access {mem_t} ns, TLB hit ratio {h}; of the references that MISS the TLB, a fraction p = {p:g} fault. Fault service {fmt(fault)} ns.",
                     "patches": [{"id": "note", "set": {"text": f"tlb {tlb_t} ns, mem {mem_t} ns, h={h}, p={p:g}, fault {fmt(fault)} ns"}}]},
                    {"caption": f"TLB hit (probability {h}): the translation is cached, and a cached translation is always a page that IS in memory — no page table read, no fault possible. Cost: {tlb_t} + {mem_t} = {hit_cost} ns.",
                     "patches": [{"id": "hit", "set": {"tone": "success", "fill": "success"}}, {"id": "a1", "set": {"tone": "success"}}, {"id": "note", "set": {"text": f"hit: {hit_cost} ns, cannot fault"}}]},
                    {"caption": f"TLB miss (probability {1-h:g}): the MMU reads the PTE from memory ({mem_t} ns) — this is where the valid bit is checked. Cost so far {miss_cost} ns, plus the word access.",
                     "patches": [{"id": "miss", "set": {"tone": "danger", "fill": "danger"}}, {"id": "a2", "set": {"tone": "danger"}}, {"id": "note", "set": {"text": f"miss: {miss_cost} ns + word; valid bit checked here"}}]},
                    {"caption": f"On the miss path, with probability 1-p = {1-p:g} the page is present: normal completion. With probability p = {p:g} it faults: add the fault service {fmt(fault)} ns.",
                     "patches": [{"id": "ok", "set": {"tone": "success", "fill": "success"}}, {"id": "a3", "set": {"tone": "success"}}, {"id": "pf", "set": {"tone": "danger", "fill": "danger"}}, {"id": "a4", "set": {"tone": "danger"}}, {"id": "note", "set": {"text": f"miss path: {1-p:g} no fault, {p:g} fault (+{fmt(fault)} ns)"}}]},
                    {"caption": f"The miss path splits again: the PTE is read ({mem_t} ns) — the valid bit is checked HERE — then the word is accessed ({mem_t} ns). Miss without fault: {miss_cost} ns.",
                     "patches": [{"id": "note", "set": {"text": f"miss, no fault: {tlb_t}+{mem_t}+{mem_t} = {miss_cost} ns"}}]},
                    {"caption": f"EMAT = {h:g} x {hit_cost} + {1-h:g} x {miss_cost} + (1-{h:g}) x {p:g} x {fmt(fault)} = {fmt(h*hit_cost)} + {fmt((1-h)*miss_cost)} + {fmt((1-h)*p*fault)} = {fmt(em)} ns. The fault term dominates: {p:g} of the {1-h:g} misses still add {fmt((1-h)*p*fault)} ns on average.",
                     "patches": [{"id": "note", "set": {"text": f"EMAT = {fmt(em)} ns; fault term = {fmt((1-h)*p*fault)} ns of it", "weight": "bold", "tone": "success"}}]},
                    {"caption": "Key rule: a TLB HIT can never page-fault — the TLB only holds translations of pages that were in memory when cached. So the fault probability p applies only to the TLB-MISS path: multiply by (1-h), not by 1. Forgetting the (1-h) is the standard wrong answer.",
                     "patches": [{"id": "note", "set": {"text": "faults only on the miss path: multiply p by (1-h)"}}]},
                    {"caption": f"Summary: EMAT = h(t_tlb+t_m) + (1-h)(t_tlb+2 t_m) + (1-h) p t_f = {fmt(em)} ns here. With multilevel tables the miss path pays one memory access per level; with dirty victims the fault path pays an extra write-back for the dirty fraction.",
                     "patches": [{"id": "note", "set": {"text": f"EMAT = {fmt(em)} ns — hit path + miss path + (1-h) p t_f", "weight": "bold", "tone": "success"}}]},
                ]}

    return responsive(build)


# ── 9. Copy-on-write fork ────────────────────────────────────────────────────
def cow():
    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        if wide:
            bw, bh = 130, 38
            par = (m, 60); child = (m, 130)
            fx = m + 210
            f1 = (fx, 46); f2 = (fx, 104); f3 = (fx, 162); f4 = (fx, 220)
            fw, fh = 190, 36
            rcy = 300
        else:
            bw, bh = 150, 36
            par = (m, 46); child = (m, 106)
            fx = m + 165
            f1 = (fx, 40); f2 = (fx, 96); f3 = (fx, 152); f4 = (fx, 208)
            fw, fh = 155, 34
            rcy = 290
        els = [
            B("par", *par, bw, bh, "parent PTEs", "ink", "none", False, 11),
            B("child", *child, bw, bh, "child PTEs", "ink", "none", False, 11),
            B("fr1", *f1, fw, fh, "f10: page 1", "ink", "none", True, 11),
            B("fr2", *f2, fw, fh, "f11: page 2", "ink", "none", True, 11),
            B("fr3", *f3, fw, fh, "f12: page 3", "ink", "none", True, 11),
            B("fr4", *f4, fw, fh, "f13: copy of 2", "muted", "none", True, 11),
            AR("p1", "par", "fr1"), AR("p2", "par", "fr2"), AR("p3", "par", "fr3"),
            AR("c1", "child", "fr1"), AR("c2", "child", "fr2"), AR("c3", "child", "fr3"),
            AR("c4", "child", "fr4", None, "muted", True),
            T("rc", m, rcy, "", 12 if wide else 10, mono=True),
            T("note", W / 2, rcy + 40, "", 13 if wide else 11, anchor="middle"),
        ]
        steps = [
            {"caption": "Why fork needs CoW: a shell runs fork() then exec() thousands of times. Copying the whole address space on every fork would make process creation enormously expensive; most children exec immediately and never write the old pages.",
             "patches": [{"id": "note", "set": {"text": "fork+exec is everywhere; copying all pages each time would be wasteful"}}]},
            {"caption": "Before fork: the parent has pages 1, 2, 3 in frames 10, 11, 12. Each frame has refcount 1 and is writable.",
             "patches": [{"id": "rc", "set": {"text": "refcounts: p1=1 p2=1 p3=1, all writable"}}]},
            {"caption": "fork() with copy-on-write: the child gets a COPY of the page table, but the PTEs point to the SAME frames. Refcounts become 2 and every page is marked read-only (CoW). No page is copied yet — fork is nearly free.",
             "patches": [{"id": "child", "set": {"tone": "accent", "fill": "accent"}},
                         {"id": "c1", "set": {"tone": "accent"}}, {"id": "c2", "set": {"tone": "accent"}}, {"id": "c3", "set": {"tone": "accent"}},
                         {"id": "fr1", "set": {"label": "f10: p1 rc=2 RO", "tone": "warning", "fill": "warning"}},
                         {"id": "fr2", "set": {"label": "f11: p2 rc=2 RO", "tone": "warning", "fill": "warning"}},
                         {"id": "fr3", "set": {"label": "f12: p3 rc=2 RO", "tone": "warning", "fill": "warning"}},
                         {"id": "rc", "set": {"text": "refcounts: p1=2 p2=2 p3=2, all CoW read-only"}}]},
            {"caption": "The child writes to page 2. The MMU sees a write to a read-only page and traps — a copy-on-write fault. The handler allocates a fresh frame (13) and copies page 2 into it.",
             "patches": [{"id": "fr4", "set": {"tone": "warning", "fill": "warning", "label": "f13: copy of 2"}},
                         {"id": "c4", "set": {"tone": "warning", "dashed": False}},
                         {"id": "note", "set": {"text": "child writes page 2 -> CoW trap -> frame 13 = copy"}}]},
            {"caption": "The handler updates the child's PTE for page 2 to frame 13, sets both pages writable again, and decrements the old frame's refcount to 1. Now parent and child have independent copies of page 2.",
             "patches": [{"id": "c2", "set": {"tone": "success"}}, {"id": "c4", "set": {"tone": "success"}},
                         {"id": "fr2", "set": {"label": "f11: p2 rc=1", "tone": "success", "fill": "success"}},
                         {"id": "fr4", "set": {"label": "f13: p2' rc=1", "tone": "success", "fill": "success"}},
                         {"id": "rc", "set": {"text": "refcounts: p1=2, p2=1+1 (two frames), p3=2"}}]},
            {"caption": "If the PARENT writes page 1 instead, the same thing happens symmetrically: the parent's PTE is redirected to a fresh copy, refcounts drop to 1 on both sides. Whoever writes first gets the copy; the other keeps the original.",
             "patches": [{"id": "p1", "set": {"tone": "info"}}, {"id": "note", "set": {"text": "symmetric: whoever writes first triggers the copy"}}]},
            {"caption": "If a third process had forked from the same parent, refcount would be 3; the first write drops it to 2 and copies, the second write drops it to 1. The refcount is exactly what tells the handler 'still shared' vs 'safe to write in place'.",
             "patches": [{"id": "rc", "set": {"text": "refcount>1 means shared; first writer copies"}}, {"id": "note", "set": {"text": "refcount 3 -> two CoW faults possible"}}]},
            {"caption": "Only the pages actually written are copied (here 1 of 3). fork() + exec() — the common shell pattern — pays almost nothing: the child usually execs immediately and discards its copies. Without CoW, fork would copy the whole address space on every call.",
             "patches": [{"id": "note", "set": {"text": "1 of 3 pages copied — CoW copies only what is written", "weight": "bold", "tone": "success"}}]},
        ]
        return {"title": "Copy-on-write: fork shares pages until someone writes",
                "height": 350 if wide else 400,
                "intro": "fork() copies the page table, not the pages: both processes point at the same frames, marked read-only with refcount 2. The first write traps and copies just that page.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 10. Frame allocation: equal vs proportional, global vs local ────────────
def alloc():
    total, n = 100, 2
    sizes = [10, 30]                    # MB of virtual size of P1, P2
    eq = alloc_equal(total, n)
    prop = alloc_proportional(total, sizes)

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        els = [
            T("h", m, 40, f"{total} frames, 2 processes (VA {sizes[0]} MB and {sizes[1]} MB)", 12 if wide else 10, weight="bold"),
            CH("ch", m, 66, W - 2 * m, 170,
               [{"label": "equal P1", "value": 0, "tone": "accent"},
                {"label": "equal P2", "value": 0, "tone": "accent"},
                {"label": "prop. P1", "value": 0, "tone": "info"},
                {"label": "prop. P2", "value": 0, "tone": "info"}], total, " frames", "frame allocation"),
            T("mode", m, 280 if wide else 300, "", 12 if wide else 11, weight="bold"),
            T("note", W / 2, 320 if wide else 380, "", 13 if wide else 11, anchor="middle"),
        ]
        return {"title": "Frame allocation: equal vs proportional, global vs local",
                "height": 360 if wide else 430,
                "intro": f"{total} free frames to split between two processes. Equal gives each {eq[0]}; proportional gives P1 {prop[0]} and P2 {prop[1]} in ratio {sizes[0]}:{sizes[1]}.",
                "elements": els, "steps": [
                    {"caption": f"The OS must decide how many of the {total} frames each process gets. Two axes: HOW MANY (equal vs proportional) and WHOSE frames may be taken on a fault (global vs local replacement).",
                     "patches": [{"id": "note", "set": {"text": "two decisions: amount (equal/proportional) + scope (global/local)"}}]},
                    {"caption": f"Equal allocation: {total} frames / {n} processes = {eq[0]} each. Simple and fair by count, but blind to need — P1 (10 MB) wastes frames it never uses while P2 (30 MB) faults constantly.",
                     "patches": [{"id": "ch", "set": {"bars": [{"label": "equal P1", "value": eq[0], "tone": "accent"}, {"label": "equal P2", "value": eq[1], "tone": "accent"}, {"label": "prop. P1", "value": 0, "tone": "info"}, {"label": "prop. P2", "value": 0, "tone": "info"}]}}, {"id": "note", "set": {"text": f"equal: {eq[0]} + {eq[1]} frames, regardless of size"}}]},
                    {"caption": f"Proportional allocation: frames in the ratio of address-space sizes {sizes[0]}:{sizes[1]} = 1:3. P1 gets {total}x{sizes[0]}/{sum(sizes)} = {prop[0]}, P2 gets {prop[1]}. A big process gets more frames — fewer faults for it.",
                     "patches": [{"id": "ch", "set": {"bars": [{"label": "equal P1", "value": eq[0], "tone": "muted"}, {"label": "equal P2", "value": eq[1], "tone": "muted"}, {"label": "prop. P1", "value": prop[0], "tone": "info"}, {"label": "prop. P2", "value": prop[1], "tone": "info"}]}}, {"id": "note", "set": {"text": f"proportional: {prop[0]} + {prop[1]} = {sum(prop)} frames in ratio 1:3"}}]},
                    {"caption": "GLOBAL replacement: a faulting process may steal a frame from ANY process (the victim is chosen among all frames). The total frames per process then drift with demand — proportional allocation is only the starting point.",
                     "patches": [{"id": "mode", "set": {"text": "replacement scope: GLOBAL — victim from all frames"}}, {"id": "note", "set": {"text": "global: a process can take another's frame"}}]},
                    {"caption": "LOCAL replacement: a process may only evict its OWN pages; its allocation is fixed (equal or proportional). Local is predictable — a process's fault rate cannot be ruined by others — but it cannot borrow idle frames either.",
                     "patches": [{"id": "mode", "set": {"text": "replacement scope: LOCAL — victim from own frames only"}}, {"id": "note", "set": {"text": "local: fixed allocation, predictable fault rate"}}]},
                    {"caption": "Every process also needs a MINIMUM number of frames, set by the instruction set architecture: e.g. an instruction that can move a word spanning a page boundary needs 2 frames for the source and 2 for the destination (GATE 2004's answer: the ISA decides). Below that minimum the process cannot run at all — faults would recur forever.",
                     "patches": [{"id": "mode", "set": {"text": "min frames per process: set by the ISA"}}, {"id": "note", "set": {"text": "too few frames -> every access faults (thrashing)"}}]},
                    {"caption": "Worked check with 3 processes of sizes 10, 30, 60 MB sharing 100 frames proportionally: shares are 10%, 30%, 60% -> 10, 30, 60 frames (largest-remainder rounding keeps the sum at exactly 100).",
                     "patches": [{"id": "note", "set": {"text": "100 frames, sizes 10/30/60 -> 10/30/60 frames"}}]},
                    {"caption": f"Summary: equal gives {eq[0]}/{eq[1]} frames here; proportional gives {prop[0]}/{prop[1]} in the ratio 1:3. Global lets a faulting process borrow any frame; local keeps allocations fixed. Most real systems use global replacement with per-process minimums.",
                     "patches": [{"id": "note", "set": {"text": f"equal {eq[0]}+{eq[1]} vs proportional {prop[0]}+{prop[1]}; global vs local scope", "weight": "bold", "tone": "success"}}]},
                ]}

    return responsive(build)


# ── 11. The 64-bit case: why one flat page table cannot work ─────────────────
def vm64():
    page_bits, pte = 12, 8
    sizes = [(32, page_table_size_bytes(32, page_bits, pte)),
             (48, page_table_size_bytes(48, page_bits, pte)),
             (64, page_table_size_bytes(64, page_bits, pte))]
    entries = [(b, page_table_entries(b, page_bits)) for b, _ in sizes]

    gb = [s[1] / 2**30 for s in sizes]      # chart in GB so max stays <= 1e9

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        bits_hi = "0" * 32
        bits_lo = "0" * 20 + "1" * 12
        cell = (W - 2 * m) / 32
        els = [
            T("h", m, 40, "64-bit VA, 4 KB pages (32 | 32 bits)", 12 if wide else 10, weight="bold"),
            {"id": "b1", "type": "bits", "x": m, "y": 58, "bits": bits_hi, "cell": num(cell)},
            {"id": "b2", "type": "bits", "x": m, "y": 96, "bits": bits_lo, "cell": num(cell)},
            T("lab", m, 140, "", 12 if wide else 10),
            CH("ch", m, 180 if wide else 190, W - 2 * m, 150,
               [{"label": "32-bit", "value": gb[0], "tone": "success"},
                {"label": "48-bit", "value": gb[1], "tone": "warning"},
                {"label": "64-bit", "value": gb[2], "tone": "danger"}],
               gb[2], " GB", "size of ONE flat page table (8 B entries)"),
            T("note", W / 2, 370 if wide else 380, "", 13 if wide else 11, anchor="middle"),
        ]
        return {"title": "The 64-bit case: a flat page table would be exabytes",
                "height": 410 if wide else 440,
                "intro": "A 64-bit address space with 4 KB pages has 2^52 pages. Even at 8 bytes per entry, one flat page table per process would need 2^55 bytes — more than all storage on Earth. This is why real systems page the page table and demand-load it.",
                "elements": els, "steps": [
                    {"caption": "Why the 64-bit case matters: GATE asks what limits a virtual address space. Answer: the address lines / MAR (the CPU's VA width) and the swap space on disk — NOT the RAM size. A 64-bit CPU can address 2^64 bytes even with 16 GB of RAM, because most pages live on disk.",
                     "patches": [{"id": "note", "set": {"text": "VA space limited by MAR + swap space, not by RAM"}}]},
                    {"caption": "4 KB = 2^12, so the low 12 bits (shown as 1s) are the offset; the high 52 bits of a 64-bit address are the VPN — 2^52 possible pages per process.",
                     "patches": [{"id": "b2", "set": {"highlight": list(range(20, 32)), "below": [""] * 20 + ["offset"] + [""] * 11}}, {"id": "b1", "set": {"highlight": list(range(32))}}, {"id": "lab", "set": {"text": "offset = low 12 b;  VPN = high 52 b = 2^52 pages"}}]},
                    {"caption": f"32-bit space: 2^20 entries x 8 B = {fmt(sizes[0][1])} B = 8 MB per process — big but survivable (and GATE's page-table-size questions live here).",
                     "patches": [{"id": "note", "set": {"text": f"32-bit: 2^20 entries = 8 MB flat table"}}]},
                    {"caption": f"48-bit space (what x86-64 actually uses): 2^36 entries x 8 B = {fmt(sizes[1][1])} = 512 GB per process. No machine has that much RAM — a flat table is impossible.",
                     "patches": [{"id": "ch", "set": {"bars": [{"label": "32-bit", "value": gb[0], "tone": "success"}, {"label": "48-bit", "value": gb[1], "tone": "warning"}, {"label": "64-bit", "value": 0, "tone": "danger"}]}}, {"id": "note", "set": {"text": f"48-bit: 2^36 entries = {fmt(sizes[1][1])} B = 512 GB — impossible"}}]},
                    {"caption": f"Full 64-bit: 2^52 entries x 8 B = 2^55 B = 32 PB (petabytes) for ONE process's table. The address space is limited by the MAR/address lines and by swap space on disk — not by RAM — but the table must be sparse and demand-paged.",
                     "patches": [{"id": "ch", "set": {"bars": [{"label": "32-bit", "value": gb[0], "tone": "success"}, {"label": "48-bit", "value": gb[1], "tone": "warning"}, {"label": "64-bit", "value": gb[2], "tone": "danger"}]}}, {"id": "note", "set": {"text": f"64-bit: 2^52 entries x 8 B = 2^55 B = 32 PB — table must be sparse + demand-paged", "weight": "bold", "tone": "danger"}}]},
                    {"caption": "Contrast: the PHYSICAL address space is limited by the RAM installed (e.g. 48-bit physical = 256 TB of RAM addressable). The VIRTUAL space is limited by the CPU's address lines and swap space. Virtual is always the larger of the two — that gap is exactly what demand paging bridges.",
                     "patches": [{"id": "note", "set": {"text": "physical space ~ RAM; virtual space ~ address lines + swap; VM bridges the gap"}}]},
                    {"caption": f"Swap space sizing: to back a 2^64 B VA space you would need 2^64 - RAM bytes of disk in the worst case — in practice the swap area is sized to hold the resident-set excess (VA - RAM). The address space must be larger than physical memory and smaller than the secondary storage — GATE 1995's ordering.",
                     "patches": [{"id": "note", "set": {"text": "VA space > RAM and < disk (swap); swap backs the difference"}}]},
                    {"caption": "So virtual memory is not optional on 64-bit machines: the OS keeps only the used parts of the page table (multilevel/sparse), and demand paging loads page-table pages themselves only when a region is touched. The VA space is limited by the address bus (MAR) and the swap space on disk, never by RAM.",
                     "patches": [{"id": "note", "set": {"text": "sparse, demand-paged page tables make 64-bit practical", "weight": "bold", "tone": "success"}}]},
                ]}

    return responsive(build)


# ── 12. Swap space: the disk as the backing store ────────────────────────────
def swap():
    parts = {"trap": 1.0, "evict/write victim": 2.0, "read page": 6.0, "update+retry": 1.0}
    total = sum(parts.values())
    short = ["trap", "write", "read", "retry"]
    bars = []
    t = 0.0
    for (name, d), sl in zip(parts.items(), short):
        bars.append({"from": t, "to": t + d, "label": sl})
        t += d

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        els = [
            B("mem", m, 60, 130, 44, "main memory", "ink", "none", False, 11),
            B("disk", m + 170 if wide else m + 140, 150 if wide else 60, 130, 44, "disk: swap space", "ink", "none", False, 11),
            AR("out", "mem", "disk", "page out", "warning"),
            AR("inn", "disk", "mem", "page in", "success"),
            GT("g", m, 240 if wide else 220, W - 2 * m, 40, 0, total, bars, label="one page-fault service, ms"),
            T("note", W / 2, 340 if wide else 320, "", 13 if wide else 11, anchor="middle"),
        ]
        return {"title": "Swap space: where the missing pages live",
                "height": 400 if wide else 380,
                "intro": f"Swap space is a region of the DISK reserved for paging (it holds process pages, not files). Servicing one fault: trap, evict victim (write it out if dirty), read the missing page in, update the PTE, retry — about {fmt(total)} ms here, all of it disk I/O.",
                "elements": els, "steps": [
                    {"caption": "Swap space is a dedicated disk region used for SAVING PROCESS DATA (paged-out pages) — not for files, HTML, drivers or the super-block. It exists so the OS can move pages between RAM and disk.",
                     "patches": [{"id": "note", "set": {"text": "swap = disk area for process pages, not files"}}]},
                    {"caption": "Swap space resides on the disk — never in RAM or ROM. The OS reserves a swap area at boot; every evicted page goes there and every faulted page comes back from there.",
                     "patches": [{"id": "disk", "set": {"tone": "accent", "fill": "accent"}}, {"id": "note", "set": {"text": "swap space = disk region for process pages"}}]},
                    {"caption": f"Timeline of one fault ({fmt(total)} ms total): first the trap and OS bookkeeping ({parts['trap']} ms) — cheap.",
                     "patches": [{"id": "g", "set": {"cursor": parts['trap']}}, {"id": "note", "set": {"text": f"trap + save state: {parts['trap']} ms"}}]},
                    {"caption": f"If the victim frame is dirty, it is written out to swap first ({parts['evict/write victim']} ms). A clean victim is dropped for free — the dirty bit again decides.",
                     "patches": [{"id": "out", "set": {"tone": "warning"}}, {"id": "g", "set": {"cursor": parts['trap'] + parts['evict/write victim']}}, {"id": "note", "set": {"text": f"write dirty victim to swap: {parts['evict/write victim']} ms"}}]},
                    {"caption": f"The missing page is read from swap into the free frame ({parts['read page']} ms) — the dominant cost. Disk seeks dominate; this is why fault service is ~ms while memory is ~ns.",
                     "patches": [{"id": "inn", "set": {"tone": "success"}}, {"id": "mem", "set": {"tone": "success", "fill": "success"}}, {"id": "g", "set": {"cursor": total - parts['update+retry']}}, {"id": "note", "set": {"text": f"read page from swap: {parts['read page']} ms — the dominant cost"}}]},
                    {"caption": "Pages come back from swap ONLY on a page fault — the OS never prefetches from swap in the basic demand-paging model (some systems prefetch neighbours, but GATE's model is pure demand). Each fault brings in exactly the one page that was touched.",
                     "patches": [{"id": "inn", "set": {"tone": "info"}}, {"id": "note", "set": {"text": "page-in only on fault; no prefetch in the basic model"}}]},
                    {"caption": "If a FREE frame exists, there is no victim and no page-out — the fault costs only the read. Write-backs happen only when all frames are occupied AND the chosen victim is dirty. The free-frame list is checked first on every fault.",
                     "patches": [{"id": "out", "set": {"tone": "muted", "dashed": True}}, {"id": "note", "set": {"text": "free frame available -> skip the write-back entirely"}}]},
                    {"caption": f"PTE updated (valid=1, frame set), state restored, instruction retried ({parts['update+retry']} ms). Total {fmt(total)} ms — about 100,000x a 100 ns memory access. More RAM shrinks the fault rate, which is why adding RAM speeds up a paging machine.",
                     "patches": [{"id": "g", "set": {"cursor": total}}, {"id": "note", "set": {"text": f"total {fmt(total)} ms fault vs ~100 ns access; RAM cuts faults", "weight": "bold", "tone": "success"}}]},
                ]}

    return responsive(build)


# ── 13. PYQ walkthrough: GATE 1995 (pure demand paging, 1 frame) ────────────
def pyq_1995():
    addrs = [100, 200, 430, 499, 510, 530, 560, 120, 220, 240, 260, 320, 370]
    pager, rows = trace_addresses(addrs, 100, 1)
    assert pager.faults == 7

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        cw = (W - 2 * m) / 4
        hdr = ["addr", "page", "in mem?", "result"]
        els = [
            T("h", m, 40, "GATE 1995: 100 records/page, ONE free frame", 12 if wide else 10, weight="bold"),
            TB("tb", m, 58, cw, 22, [hdr]),
            T("note", W / 2, 420 if wide else 460, "", 13 if wide else 11, anchor="middle"),
        ]
        steps = []
        tbl = [list(hdr)]
        for k, (a, p, f) in enumerate(rows):
            tbl.append([f"{a:04d}", str(p), "no" if f else "yes", "FAULT" if f else "hit"])
            steps.append({
                "caption": f"Address {a:04d}: page = floor({a}/100) = {p}. " +
                           ("Memory holds a different page -> PAGE FAULT; the new page replaces it (only 1 frame)." if f else f"Page {p} is the one in memory -> hit."),
                "patches": [
                    {"id": "tb", "set": {"rows": [list(r) for r in tbl], "highlight": [[k + 1, 3]]}},
                    {"id": "note", "set": {"text": f"{a:04d} -> page {p}: {'FAULT' if f else 'hit'} ({pager.faults if k == len(rows)-1 else sum(1 for r in rows[:k+1] if r[2])} faults so far)"}},
                ]})
        steps.append({
            "caption": f"Count the FAULT rows: pages touched in order 1,2,4,4,5,5,5,1,2,2,2,3,3 — every change of page faults with a single frame: 1,2,4,5,1,2,3 = 7 faults. Answer: 7 (option C).",
            "patches": [{"id": "note", "set": {"text": "7 page faults — option C", "weight": "bold", "tone": "success"}}]})
        return {"title": "PYQ walkthrough: GATE 1995 — faults with one frame",
                "height": 460 if wide else 500,
                "intro": "Address trace 0100, 0200, 0430, 0499, 0510, 0530, 0560, 0120, 0220, 0240, 0260, 0320, 0370 (decimal 100..370) in a pure demand paging system with 100 records per page and 1 free frame.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 14. PYQ walkthrough: GATE IT 2007 (same, last address 0410) ─────────────
def pyq_it07():
    addrs = [100, 200, 430, 499, 510, 530, 560, 120, 220, 240, 260, 320, 410]
    pager, rows = trace_addresses(addrs, 100, 1)
    assert pager.faults == 8

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        cw = (W - 2 * m) / 4
        hdr = ["addr", "page", "in mem?", "result"]
        els = [
            T("h", m, 40, "GATE IT 2007: 100 bytes/page, ONE page", 12 if wide else 10, weight="bold"),
            TB("tb", m, 58, cw, 22, [hdr]),
            T("note", W / 2, 420 if wide else 460, "", 13 if wide else 11, anchor="middle"),
        ]
        steps = []
        tbl = [list(hdr)]
        for k, (a, p, f) in enumerate(rows):
            tbl.append([f"{a:04d}", str(p), "no" if f else "yes", "FAULT" if f else "hit"])
            steps.append({
                "caption": f"Address {a:04d}: page = floor({a}/100) = {p}. " +
                           (f"Different page than the one loaded -> PAGE FAULT (bytes {p * 100}..{p * 100 + 99} are loaded)." if f else f"Page {p} is already in memory -> hit."),
                "patches": [
                    {"id": "tb", "set": {"rows": [list(r) for r in tbl], "highlight": [[k + 1, 3]]}},
                    {"id": "note", "set": {"text": f"{a:04d} -> page {p}: {'FAULT' if f else 'hit'} ({sum(1 for r in rows[:k+1] if r[2])} faults so far)"}},
                ]})
        steps.append({
            "caption": f"Pages in order: 1,2,4,4,5,5,5,1,2,2,2,3,4 — the last address 0410 is page 4, which faults again. Faults: 1,2,4,5,1,2,3,4 = 8 page faults. (Re-derived: 8, option D; the stored key C=7 disagrees — recorded in _errata/os.md.)",
            "patches": [{"id": "note", "set": {"text": "8 page faults (option D) — stored key C=7 is wrong, see errata", "weight": "bold", "tone": "danger"}}]})
        return {"title": "PYQ walkthrough: GATE IT 2007 — the 0410 that faults again",
                "height": 460 if wide else 500,
                "intro": "Address trace 0100..0410 (decimal 100..410) in a pure demand paging system with 100 bytes per page and room for only one page. Each fault loads addresses x..x+99.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 15. PYQ walkthrough: GATE 1998 (effective instruction time) ─────────────
def pyq_1998():
    i, j, k = 2, 10_000, 100
    instr = emat_instruction(i, j, 1 / k)

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        givens = [["quantity", "value"],
                  ["instruction time i", f"{i} µs"],
                  ["fault adds j", f"{j} µs = 10 ms"],
                  ["1 fault per k instr", f"k = {k}"]]
        els = [
            T("h", m, 40, "GATE 1998: effective instruction time with faults", 12 if wide else 10, weight="bold"),
            TB("gt", m, 58, (W - 2 * m) / 2, 24, givens),
            CH("ch", m, 190 if wide else 200, W - 2 * m, 130,
               [{"label": "i only", "value": i, "tone": "success"},
                {"label": "j/k", "value": j / k, "tone": "warning"},
                {"label": "i + j/k", "value": 0, "tone": "accent"}], j, " µs", "effective time per instruction"),
            T("note", W / 2, 360 if wide else 380, "", 13 if wide else 11, anchor="middle"),
        ]
        return {"title": "PYQ walkthrough: GATE 1998 — i + j/k",
                "height": 400 if wide else 430,
                "intro": f"An instruction takes i = {i} µs; a page fault takes an ADDITIONAL j = {j} µs (= 10 ms); on average one fault occurs every k = {k} instructions. Effective instruction time = ?",
                "elements": els, "steps": [
                    {"caption": "Read the question's words carefully: 'an instruction takes i microseconds and a page fault takes an ADDITIONAL j microseconds' — the fault cost is on top of the instruction, and 'on average a page fault occurs every k instructions' gives the rate 1/k.",
                     "patches": [{"id": "note", "set": {"text": "i per instruction; fault adds j; rate 1/k per instruction"}}]},
                    {"caption": f"Concrete view over {k} instructions: they cost {i} µs each = {i*k} µs total, and ONE of them also pays a fault of {j} µs. Average per instruction = ({i*k} + {j}) / {k} = {i} + {j}/{k} = {fmt(instr)} µs.",
                     "patches": [{"id": "note", "set": {"text": f"over {k} instr: ({i*k}+{j})/{k} = {fmt(instr)} µs each"}}]},
                    {"caption": f"Every instruction pays its own {i} µs. Additionally, faults occur at rate 1/k = {1/k:g} per instruction, each costing {j} µs.",
                     "patches": [{"id": "note", "set": {"text": f"base {i} µs + fault rate {1/k:g} x {j} µs"}}]},
                    {"caption": f"Expected fault cost per instruction = j/k = {j}/{k} = {j/k:g} µs — a fault every {k} instructions adds {j/k:g} µs to EACH instruction on average, not {j} µs to one in every {k}.",
                     "patches": [{"id": "ch", "set": {"bars": [{"label": "i only", "value": i, "tone": "success"}, {"label": "j/k", "value": j / k, "tone": "warning"}, {"label": "i + j/k", "value": 0, "tone": "accent"}]}}, {"id": "note", "set": {"text": f"j/k = {j}/{k} = {j/k:g} µs per instruction"}}]},
                    {"caption": f"Unit check: i = {i} µs, j = {j} µs = 10 ms = 10^4 µs, k = {k}. j/k = {j}/{k} = {j/k:g} µs. Mixing ms into the µs sum is the trap here — 10 ms is 10,000 µs, not 10 µs.",
                     "patches": [{"id": "note", "set": {"text": "j = 10 ms = 10^4 µs; keep µs throughout"}}]},
                    {"caption": "Why the wrong options fail: i + j*k would charge EVERY instruction a full fault ({fmt(i + j*k)} µs — absurd); (i+j)/k divides the instruction time too ({fmt((i+j)/k)} µs); (i+j)*k multiplies everything. Only i + j/k puts the single fault's cost j shared over k instructions.",
                     "patches": [{"id": "note", "set": {"text": f"i+j*k={fmt(i+j*k)}, (i+j)/k={fmt((i+j)/k)}, (i+j)*k={fmt((i+j)*k)} — all wrong"}}]},
                    {"caption": f"General formula to remember: effective time = base + rate x cost-of-event. The same shape gives EMAT = (1-p) t_m + p t_f for accesses — one weighted average, two contexts.",
                     "patches": [{"id": "note", "set": {"text": "base + rate x event-cost: i + (1/k) j here; (1-p) t_m + p t_f for accesses"}}]},
                    {"caption": f"Effective instruction time = i + j/k = {i} + {j/k:g} = {fmt(instr)} µs. Answer: i + j/k (option A). Wrong options multiply (i+j)*k or divide everything by k — the fault cost is shared across all k instructions.",
                     "patches": [{"id": "ch", "set": {"bars": [{"label": "i only", "value": i, "tone": "success"}, {"label": "j/k", "value": j / k, "tone": "warning"}, {"label": "i + j/k", "value": instr, "tone": "accent"}]}}, {"id": "note", "set": {"text": f"i + j/k = {fmt(instr)} µs — option A", "weight": "bold", "tone": "success"}}]},
                ]}

    return responsive(build)


# ── registry ─────────────────────────────────────────────────────────────────
SCENES = {
    "os-demand-paging-overview": overview,
    "os-demand-paging-validbit": validbit,
    "os-demand-paging-fault-steps": fault_steps,
    "os-demand-paging-trace": trace,
    "os-demand-paging-pure": pure,
    "os-demand-paging-emat": emat,
    "os-demand-paging-dirty": dirty,
    "os-demand-paging-tlb": tlb,
    "os-demand-paging-cow": cow,
    "os-demand-paging-alloc": alloc,
    "os-demand-paging-64bit": vm64,
    "os-demand-paging-swap": swap,
    "os-demand-paging-pyq-1995": pyq_1995,
    "os-demand-paging-pyq-it07": pyq_it07,
    "os-demand-paging-pyq-1998": pyq_1998,
}


if __name__ == "__main__":
    for name, fn in SCENES.items():
        spec = fn()
        assert len(spec["steps"]) <= 60 and len(spec["elements"]) <= 400, name
        for s in spec["steps"]:
            assert len(s["caption"]) <= 400, (name, s["caption"][:80])
        save_viz(name, spec)
        print(f"{name}: {len(spec['steps'])} steps, {len(spec['elements'])} elements")
