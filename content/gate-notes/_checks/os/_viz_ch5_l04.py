"""Scenes for OS Chapter 5, Lesson 4 (the TLB and effective memory access time),
generated from memlib_04.

    python3 content/gate-notes/_checks/os/_viz_ch5_l04.py --write   # regenerate
    python3 content/gate-notes/_checks/os/_viz_ch5_l04.py           # check they are current
"""
import math
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from memlib_04 import (TLB, TLBEntry, emat_tlb, emat_fault as emat_pf,  # noqa: E402
                       emat_tlb_fault_dirty, emat_cache_tlb, tlb_tag_bits,
                       tlb_reach_bytes, tlb_size_bytes, split_va, va_fields,
                       fault_rate_from_emat, save_viz, fmt)
from _vizkit import responsive, num  # noqa: E402

# Shared numbers (our own worked examples, all re-derived by ch5_l04_tlb.py).
VA_BITS, PAGE_BITS = 32, 12            # 32-bit VA, 4 KB pages
VA = 0x12345678
PAGE_SIZE = 1 << PAGE_BITS
TLB_TIME, MEM_TIME, HIT = 10, 50, 0.9   # IT 2008 numbers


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


def walk(title, intro, givens, work, caps, notes, chart=None, lab2="working"):
    """Standard PYQ walkthrough: a 'given' table on top, a 'working' table that
    fills one row per step, an optional bar chart, and a running note line.
    work[0] is the header; caps[i]/notes[i] are per step; if there are more steps
    than rows, the last row stays revealed and highlighted."""
    n = len(work) - 1
    assert len(notes) == len(caps), title

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        gy = 66
        wy = gy + len(givens) * 26 + 38
        ch_h = 150 if chart else 0
        cy = wy + (n + 1) * 26 + 26 if chart else 0
        ny = cy + ch_h + 26 if chart else wy + (n + 1) * 26 + 34
        els = [
            T("gl", m, gy - 20, "given in the question", 12 if wide else 11, weight="bold"),
            TB("gt", m, gy, (W - 2 * m) / len(givens[0]), 26, givens),
            T("wl", m, wy - 20, lab2, 12 if wide else 11, weight="bold"),
            TB("wt", m, wy, (W - 2 * m) / len(work[0]), 26, [work[0]]),
        ]
        if chart:
            els.append(CH("ch", m, cy, W - 2 * m, ch_h, chart["bars"](-1), chart["max"],
                          chart.get("unit", ""), chart.get("label")))
        els.append(T("note", W / 2, ny, "", 13 if wide else 11, anchor="middle"))
        steps = []
        for i in range(len(caps)):
            r = min(i + 1, n)
            patches = [
                {"id": "wt", "set": {"rows": work[:r + 1],
                                     "highlight": [[r, c] for c in range(len(work[0]))]}},
                {"id": "note", "set": {"text": notes[i]}},
            ]
            if chart:
                patches.append({"id": "ch", "set": {"bars": chart["bars"](i)}})
            if i == len(caps) - 1:
                patches.append({"id": "note", "set": {"text": notes[i], "weight": "bold", "tone": "success"}})
            steps.append({"caption": caps[i], "patches": patches})
        return {"title": title, "height": int(ny + 24), "intro": intro,
                "elements": els, "steps": steps}

    return responsive(build)


# ── 1. Splitting a virtual address ───────────────────────────────────────────
def address_split():
    vpn, off = split_va(VA, VA_BITS, PAGE_BITS)
    bits = format(VA, f"0{VA_BITS}b")
    l1, l2 = vpn >> 10, vpn & 0x3FF
    va16, off16 = 0x3A2F, 559
    vpn16 = va16 >> 10
    bits16 = format(va16, "016b")

    def build(W):
        wide = W > 400
        cell = (W - 40) / VA_BITS if wide else (W - 20) / VA_BITS
        cell16 = (W - 40) / 16 if wide else (W - 20) / 16
        return {"title": "A virtual address splits into page number and offset",
                "height": 470 if wide else 540,
                "intro": f"A 32-bit virtual address 0x{VA:08X}, byte addressable, 4 KB pages: the low 12 bits pick a byte inside the page (offset), the high 20 bits pick the page (VPN). Then the same for a two-level table and a 16-bit address.",
                "elements": [
                    T("t1", 20 if wide else 10, 40, f"32-bit VA 0x{VA:08X}", 12 if wide else 10, mono=True),
                    {"id": "b1", "type": "bits", "x": 20 if wide else 10, "y": 60, "bits": bits, "cell": num(cell)},
                    T("lab-off", 20 if wide else 10, 112, "", 13, weight="bold"),
                    T("lab-vpn", 20 if wide else 10, 134, "", 13, weight="bold"),
                    T("t2", 20 if wide else 10, 176, "same VA, two-level table (10 | 10 | 12)", 12 if wide else 10, mono=True),
                    {"id": "b2", "type": "bits", "x": 20 if wide else 10, "y": 196, "bits": bits, "cell": num(cell)},
                    T("t3", 20 if wide else 10, 268, "16-bit VA 0x3A2F, 1 KB pages", 12 if wide else 10, mono=True),
                    {"id": "b3", "type": "bits", "x": 20 if wide else 10, "y": 288, "bits": bits16, "cell": num(cell16)},
                    T("note", W / 2, 420 if wide else 480, "", 13 if wide else 11, anchor="middle"),
                ],
                "steps": [
                    {"caption": f"The address in binary: {bits}. 4 KB = 2^12, so the LOW 12 bits are the offset inside the page: 0x{off:03X} = {off}. Those 12 bits are never translated — they pass straight through to the physical address.",
                     "patches": [{"id": "b1", "set": {"highlight": list(range(20, 32)), "below": [""] * 20 + ["offset"] + [""] * 11}},
                                 {"id": "lab-off", "set": {"text": f"offset = low 12 b = 0x{off:03X} = {off}"}}]},
                    {"caption": f"The HIGH 20 bits are the virtual page number: 0x{vpn:05X} = {vpn}. The MMU must translate THIS number into a physical frame number — and it is exactly this VPN that the TLB caches and compares in parallel.",
                     "patches": [{"id": "b1", "set": {"highlight": list(range(0, 20)), "below": ["VPN"] + [""] * 31}},
                                 {"id": "lab-vpn", "set": {"text": f"VPN = high 20 b = 0x{vpn:05X} = {vpn}"}}]},
                    {"caption": f"Check by recombining: {vpn} x 4096 + {off} = {vpn * 4096 + off} = 0x{VA:08X}. The split is lossless — VPN and offset together rebuild the address exactly, which is why the offset can skip translation.",
                     "patches": [{"id": "note", "set": {"text": f"check: {vpn} x 4096 + {off} = {vpn * 4096 + off} = 0x{VA:08X}"}}]},
                    {"caption": f"In decimal: 0x{VA:08X} = {VA}. The offset ({off}) rides along unchanged into the physical address — only the VPN ({vpn}) is translated. So the whole cost of paging is hidden in translating one 20-bit number.",
                     "patches": [{"id": "note", "set": {"text": f"0x{VA:08X} = {VA}; only the VPN {vpn} is translated"}}]},
                    {"caption": "With a two-level page table the 20 VPN bits split evenly: top 10 bits index the level-1 table, next 10 the level-2 table, low 12 stay the offset. Both levels live in memory — a TLB miss pays one memory access per level.",
                     "patches": [{"id": "b2", "set": {"highlight": list(range(0, 32)), "below": ["L1"] + [""] * 9 + ["L2"] + [""] * 9 + ["off"] + [""] * 11}}]},
                    {"caption": f"For 0x{VA:08X}: level-1 index = {l1} (0x{l1:03X}), level-2 index = {l2} (0x{l2:03X}), offset = 0x{off:03X}. Recombine: {l1} x 2^22 + {l2} x 2^12 + 0x{off:03X} = 0x{l1 << 22 | l2 << 12 | off:08X}. A miss reads entry {l1} of level 1, then entry {l2} of level 2.",
                     "patches": [{"id": "note", "set": {"text": f"L1={l1}, L2={l2}, off=0x{off:03X}: two reads on a miss"}}]},
                    {"caption": f"A 16-bit address with 1 KB (2^10) pages: the low 10 bits are the offset. 0x{va16:04X} mod 2^10 = 0x{off16:03X} = {off16}.",
                     "patches": [{"id": "b3", "set": {"highlight": list(range(6, 16)), "below": [""] * 6 + ["offset"] + [""] * 9}}]},
                    {"caption": f"The high 6 bits are the VPN: floor(0x{va16:04X} / 1024) = {vpn16}. Check: {vpn16} x 1024 + {off16} = {vpn16 * 1024 + off16} = 0x{va16:04X}. In GATE, always compute the offset FIRST (from the page size); whatever bits are left are the VPN.",
                     "patches": [{"id": "b3", "set": {"highlight": list(range(0, 6)), "below": ["VPN"] + [""] * 15}},
                                 {"id": "note", "set": {"text": f"VPN {vpn16}, offset {off16}: {vpn16}x1024+{off16} = 0x{va16:04X}", "weight": "bold", "tone": "success"}}]},
                ]}

    return responsive(build)


# ── 2. Address translation with a TLB hit ────────────────────────────────────
def tlb_hit():
    tlb = TLB([TLBEntry(v, v + 100) for v in (5, 9, 12, 33)])
    refs = [5, 9, 5, 12, 33, 9]
    rows = [["ref", "VPN", "TLB?", "frame", "mem acc"]]

    def build(W):
        wide = W > 400
        els = [
            B("va", 20 if wide else 10, 50 if wide else 46, 110 if wide else 95, 44 if wide else 40, "VA: VPN 5", "accent", "accent", True, 13 if wide else 11),
            B("tlb", 170 if wide else 115, 50 if wide else 46, 120 if wide else 105, 44 if wide else 40, "TLB", "ink", "none", True, 13 if wide else 11),
            B("pt", 170 if wide else 170, 130 if wide else 116, 120 if wide else 160, 44 if wide else 40, "page table (memory)", "muted", "none", False, 11 if wide else 10),
            B("mem", 330 if wide else 10, 50 if wide else 132, 130 if wide else 150, 44 if wide else 40, "main memory", "muted", "none", False, 11),
            B("pa", 500 if wide else 230, 50 if wide else 46, 120 if wide else 100, 44 if wide else 40, "PA", "muted", "none", True, 13 if wide else 11),
            AR("a1", "va", "tlb", "VPN"),
            AR("a2", "tlb", "mem", "frame + offset", "success"),
            AR("a3", "tlb", "pt", "miss", "muted", True),
            AR("a4", "mem", "pa"),
            TB("tb", 20 if wide else 10, 220 if wide else 180, 96 if wide else 64, 26, [rows[0]]),
            T("note", W / 2, 420, "", 13 if wide else 11, anchor="middle"),
        ]
        steps, tbl = [], [list(r) for r in rows]
        run = 0
        for k, vpn in enumerate(refs):
            e = tlb.lookup(vpn)
            assert e is not None
            run += TLB_TIME + MEM_TIME
            tbl.append([str(k + 1), str(vpn), "hit", str(e.frame), "1"])
            steps.append({
                "caption": f"Reference {k + 1} to VPN {vpn}: the TLB is searched in parallel and entry VPN {vpn} -> frame {e.frame} matches — a HIT (green). Physical address = frame {e.frame} with the same offset: only ONE main-memory access. The page table in memory is not touched. Running total so far: {run} ns.",
                "patches": [
                    {"id": "va", "set": {"label": f"VA: VPN {vpn}", "tone": "accent", "fill": "accent"}},
                    {"id": "tlb", "set": {"label": f"TLB: hit {e.frame}", "tone": "success", "fill": "success"}},
                    {"id": "pt", "set": {"tone": "muted", "fill": "none"}},
                    {"id": "mem", "set": {"tone": "accent", "fill": "accent", "label": "1 access"}},
                    {"id": "pa", "set": {"label": f"PA f{e.frame}"}},
                    {"id": "a2", "set": {"tone": "success"}},
                    {"id": "a3", "set": {"tone": "muted"}},
                    {"id": "tb", "set": {"rows": [list(r) for r in tbl], "highlight": [[k + 1, 2], [k + 1, 4]]}},
                    {"id": "note", "set": {"text": f"ref {k + 1}: {TLB_TIME}+{MEM_TIME} ns; total {run} ns"}},
                ]})
        steps.append({
            "caption": f"All {len(refs)} references hit (hit ratio 1 here). Each cost TLB {TLB_TIME} ns + one memory access {MEM_TIME} ns = {TLB_TIME + MEM_TIME} ns, total {run} ns. Without a TLB each would cost two memory accesses: {2 * MEM_TIME} ns each, {2 * len(refs) * MEM_TIME} ns total. The TLB cut the cost in half even in this tiny example.",
            "patches": [
                {"id": "tlb", "set": {"label": "TLB", "tone": "ink", "fill": "none"}},
                {"id": "mem", "set": {"label": "main memory", "tone": "muted", "fill": "none"}},
                {"id": "note", "set": {"text": f"{len(refs)} hits: {run} ns vs {2 * len(refs) * MEM_TIME} ns no TLB", "weight": "bold", "tone": "success"}},
            ]})
        steps.append({
            "caption": "In a real program the hit ratio is not 1 but stays high (typically above 90%) because of locality: a process loops over the same few pages, so a small TLB covers its working set. GATE questions hand you h between 0.6 and 0.9999 — the EMAT formula weights exactly these two paths by h and 1-h.",
            "patches": [{"id": "note", "set": {"text": "real programs: h > 0.9 by locality"}}]})
        return {"title": "A TLB hit: one memory access instead of two", "height": 450,
                "intro": "Six references to four pages (VPNs 5, 9, 12, 33), all present in the TLB. Each reference: search the TLB in parallel, get the frame, add the offset, access memory once.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 3. A TLB miss: walk the page table, then fill the TLB ────────────────────
def tlb_miss():
    emat_hit = emat_tlb(TLB_TIME, MEM_TIME, 1.0)
    emat_mix = emat_tlb(TLB_TIME, MEM_TIME, HIT)
    no_tlb = 2 * MEM_TIME
    miss_total = TLB_TIME + 2 * MEM_TIME
    hit_total = TLB_TIME + MEM_TIME

    def build(W):
        wide = W > 400
        gw = W - 40 if wide else W - 20
        els = [
            # Phone: VA, TLB and PA in a row; memory and the page table below,
            # with room between the rows for the arrows' words.
            B("va", 20 if wide else 10, 46, 110 if wide else 100, 40, "VA: VPN 7", "accent", "accent", True, 12 if wide else 11),
            B("tlb", 170 if wide else 120, 46, 120 if wide else 100, 40, "TLB: empty", "ink", "none", True, 12 if wide else 11),
            B("pt", 170 if wide else 180, 132 if wide else 160, 150, 40, "page table (memory)", "muted", "none", False, 11 if wide else 10),
            B("mem", 330 if wide else 10, 46 if wide else 160, 130 if wide else 140, 40, "main memory", "muted", "none", False, 11),
            B("pa", 500 if wide else 230, 46, 120 if wide else 100, 40, "PA", "muted", "none", True, 12 if wide else 11),
            AR("a1", "va", "tlb", "VPN"),
            AR("a2", "tlb", "mem", "frame + offset", "muted"),
            # The two arrows between the TLB and the page table carry their words beside
            # them, one each side, instead of on the short gap between the boxes.
            AR("a3", "tlb", "pt", None, "danger"),
            AR("a4", "pt", "tlb", None, "muted"),
            T("a3-l", 162 if wide else 222, 112 if wide else 120, "miss", 11, anchor="end" if wide else "start", tone="danger"),
            T("a4-l", 312 if wide else 300, 112 if wide else 120, "", 11, tone="muted"),
            dict(AR("a5", "mem", "pa"), only="wide"),
            {"id": "g", "type": "gantt", "x": 20 if wide else 10, "y": 190 if wide else 262,
             "w": gw, "h": 34, "t0": 0, "t1": miss_total, "label": "one reference, ns",
             "bars": [{"from": 0, "to": TLB_TIME, "label": "TLB"},
                      {"from": TLB_TIME, "to": TLB_TIME + MEM_TIME, "label": "PTE"},
                      {"from": TLB_TIME + MEM_TIME, "to": miss_total, "label": "word"}]},
            T("note", W / 2, 290 if wide else 336, "", 13 if wide else 11, anchor="middle"),
            CH("ch", 20 if wide else 10, 320 if wide else 360, gw, 130,
               [{"label": "no TLB", "value": no_tlb, "tone": "danger"},
                {"label": "all hit", "value": emat_hit, "tone": "success"},
                {"label": f"h={HIT}", "value": emat_mix, "tone": "accent"}],
               no_tlb, " ns", "EMAT per access"),
        ]
        return {"title": "A TLB miss costs one extra memory access — and fills the TLB",
                "height": 470 if wide else 500,
                "intro": f"A reference to VPN 7 when the TLB is empty. TLB lookup {TLB_TIME} ns, memory access {MEM_TIME} ns. The timeline shows the miss path; then the same page is referenced again and hits.",
                "elements": els, "steps": [
                    {"caption": "The CPU issues a virtual address with VPN 7. The TLB is searched in parallel on all entries: no match — a MISS (red). The translation must be fetched the slow way; nothing is lost, it just costs more.",
                     "patches": [{"id": "tlb", "set": {"label": "TLB: MISS", "tone": "danger", "fill": "danger"}}, {"id": "a3", "set": {"tone": "danger"}}, {"id": "a3-l", "set": {"text": "miss"}}]},
                    {"caption": f"Miss path, part 1: read the page-table entry from main memory — memory access 1 ({MEM_TIME} ns), the PTE bar on the timeline. The page table always lives in memory; only the TLB is fast.",
                     "patches": [{"id": "pt", "set": {"tone": "warning", "fill": "warning", "label": "page table: access 1"}}, {"id": "a3-l", "set": {"text": "read PTE"}}, {"id": "g", "set": {"cursor": TLB_TIME + MEM_TIME}}]},
                    {"caption": "The hardware copies VPN 7 -> frame 107 into the TLB (the fill). From now on this page translates without touching the page table — misses are an investment, not just a cost.",
                     "patches": [{"id": "tlb", "set": {"label": "TLB: fill 7->107", "tone": "warning", "fill": "warning"}}, {"id": "a4", "set": {"tone": "warning"}}, {"id": "a4-l", "set": {"text": "fill TLB", "tone": "warning"}}]},
                    {"caption": "GATE convention: the TLB fill itself is free — only the memory accesses are counted. (Some real hardware charges a little; questions that care say so explicitly.)",
                     "patches": [{"id": "note", "set": {"text": "TLB fill is free in GATE models"}}]},
                    {"caption": f"Miss path, part 2: the actual word is read from memory — access 2 ({MEM_TIME} ns). Total for the miss: {TLB_TIME} (TLB) + {MEM_TIME} (PTE) + {MEM_TIME} (word) = {miss_total} ns, frame 107 + the same offset.",
                     "patches": [{"id": "mem", "set": {"tone": "accent", "fill": "accent", "label": "access 2"}}, {"id": "pa", "set": {"label": "PA f107", "tone": "accent", "fill": "accent"}}, {"id": "a2", "set": {"tone": "accent"}}, {"id": "g", "set": {"cursor": miss_total}}, {"id": "note", "set": {"text": f"miss = {TLB_TIME}+{MEM_TIME}+{MEM_TIME} = {miss_total} ns"}}]},
                    {"caption": f"The next reference to VPN 7 HITS: only {TLB_TIME} + {MEM_TIME} = {hit_total} ns. This is why the hit ratio matters more than the miss cost: a few misses are fine, a low hit ratio is not — and each miss warms the TLB for the future.",
                     "patches": [{"id": "va", "set": {"label": "VA: 7 again"}}, {"id": "tlb", "set": {"label": "TLB: hit 107", "tone": "success", "fill": "success"}}, {"id": "pt", "set": {"tone": "muted", "fill": "none", "label": "page table (memory)"}}, {"id": "a3", "set": {"tone": "muted"}}, {"id": "a4", "set": {"tone": "muted"}}, {"id": "g", "set": {"t1": hit_total, "bars": [{"from": 0, "to": TLB_TIME, "label": "TLB"}, {"from": TLB_TIME, "to": hit_total, "label": "word"}], "cursor": hit_total}}, {"id": "note", "set": {"text": f"hit = {TLB_TIME}+{MEM_TIME} = {hit_total} ns — half the miss"}}]},
                    {"caption": f"Concrete run: 10 references to VPN 7 — the first misses and fills the TLB, the other 9 hit. Total = {miss_total} + 9 x {hit_total} = {miss_total + 9 * hit_total} ns, i.e. {fmt(emat_mix)} ns per reference on average: exactly the weighted average with h = 0.9.",
                     "patches": [{"id": "note", "set": {"text": f"10 refs: {miss_total} + 9*{hit_total} = {miss_total + 9 * hit_total} ns"}}]},
                    {"caption": f"With hit ratio h = {HIT:g}: EMAT = {HIT:g} x {hit_total} + {(1 - HIT):g} x {miss_total} = {fmt(emat_mix)} ns, against {no_tlb} ns with no TLB at all and {emat_hit} ns if every access hit. The chart compares all three; the TLB more than halves the average even with 10% misses.",
                     "patches": [{"id": "note", "set": {"text": f"EMAT = {HIT:g}*{hit_total} + {(1 - HIT):g}*{miss_total} = {fmt(emat_mix)} ns", "weight": "bold", "tone": "success"}}]},
                ]}

    return responsive(build)


# ── 4. TLB internals: entries, tags, parallel search, set-associativity ──────
def tlb_structure():
    tag = tlb_tag_bits(32, 12, 128, ways=4)  # 15
    entries = [TLBEntry(v, v + 200, asid=1) for v in (0x00, 0x15, 0x2A, 0x3F)]
    rows = [["valid", "asid", "tag", "VPN", "frame"]] + [
        ["1", "1", f"0x{e.vpn >> 5:03X}", f"0x{e.vpn:03X}", str(e.frame)] for e in entries]
    vpn_in = 0x2A0
    vpn_bits = 20
    vbits = format(vpn_in, f"0{vpn_bits}b")

    def build(W):
        wide = W > 400
        cell = (W - 40) / vpn_bits if wide else (W - 20) / vpn_bits
        els = [
            T("q", 20 if wide else 10, 40, "incoming VPN 0x2A0 (20 bits)", 12 if wide else 10, mono=True),
            {"id": "vb", "type": "bits", "x": 20 if wide else 10, "y": 58, "bits": vbits, "cell": num(cell)},
            TB("tb", 20 if wide else 10, 130 if wide else 140, 108 if wide else 62, 26, [rows[0]]),
            T("note", W / 2, 320 if wide else 350, "", 13 if wide else 11, anchor="middle"),
            TB("calc", 20 if wide else 10, 350 if wide else 380, (W - 40) / 2 if wide else (W - 20) / 2, 26,
               [["quantity", "value"], ["page 4 KB", "offset 12 b"], ["VPN = 32-12", "20 b"],
                ["128 entries 4-way", "32 sets"], ["index = log2 32", "5 b"], ["tag = 20-5", f"{tag} b"]]),
        ]
        return {"title": "Inside the TLB: tags, sets and a parallel search",
                "height": 575 if wide else 575,
                "intro": "A 4-way set-associative TLB with 128 entries. An incoming 20-bit VPN splits into a 5-bit set index and a 15-bit tag; all 4 ways of the set are compared in one parallel cycle.",
                "elements": els, "steps": [
                    {"caption": "Each TLB entry holds: a valid bit, an ASID (process id), the tag, the VPN and the frame. The dirty bit (not shown) records whether the page was written through this translation. Four entries are cached here, all ASID 1.",
                     "patches": [{"id": "tb", "set": {"rows": [list(r) for r in rows]}}]},
                    {"caption": f"The incoming VPN 0x2A0 in binary: {vbits}. The LOW 5 bits (01010 = set 10) choose the set — that is the index part of the VPN.",
                     "patches": [{"id": "vb", "set": {"highlight": list(range(15, 20)), "below": [""] * 15 + ["idx"] + [""] * 4}},
                                 {"id": "tb", "set": {"highlight": [[1, 3], [2, 3], [3, 3], [4, 3]]}}]},
                    {"caption": "The HIGH 15 bits (0x15) are the tag stored in each entry of set 10. The tag must match exactly — it distinguishes all VPNs that land in the same set.",
                     "patches": [{"id": "vb", "set": {"highlight": list(range(0, 15)), "below": ["tag"] + [""] * 19}}]},
                    {"caption": "Associative search: the hardware compares the tag 0x15 against ALL 4 ways of set 10 in ONE cycle, in parallel — not one by one. Lookup time does not grow with the number of entries; that is what makes a TLB practical.",
                     "patches": [{"id": "tb", "set": {"highlight": [[1, 2], [2, 2], [3, 2], [4, 2]]}},
                                 {"id": "note", "set": {"text": "parallel compare of all 4 ways, one cycle"}}]},
                    {"caption": "Match: entry VPN 0x2A0 carries tag 0x15 -> HIT, frame 0x2A0+200 = 712 returned in one TLB cycle. No memory access was needed for the translation.",
                     "patches": [{"id": "tb", "set": {"highlight": [[3, 0], [3, 2], [3, 3], [3, 4]]}},
                                 {"id": "note", "set": {"text": "HIT: VPN 0x2A0 -> frame 712, one cycle", "tone": "success"}}]},
                    {"caption": "A different VPN in the same set, e.g. 0x015 (tag 0x00), would compare unequal on all 4 ways -> MISS, and the page table would be walked. Same set, different tag: that is the only thing the hardware checks.",
                     "patches": [{"id": "tb", "set": {"highlight": [[2, 2]]}},
                                 {"id": "note", "set": {"text": "VPN 0x015 has tag 0x00: no match", "tone": "danger"}}]},
                    {"caption": "Routing: the low 5 bits of ANY incoming VPN pick its set — e.g. VPN 0x015 goes to set 21 (0b10101), not set 10. Entries in other sets are never compared; that is what keeps the parallel compare to just 4 ways.",
                     "patches": [{"id": "vb", "set": {"highlight": list(range(15, 20)), "below": [""] * 15 + ["idx"] + [""] * 4}}, {"id": "tb", "set": {"highlight": []}}]},
                    {"caption": f"Compare: a fully associative 128-entry TLB has 1 set, index 0, tag = all 20 VPN bits — every entry compared every time. A direct-mapped one has 128 sets, index 7 bits, tag 13 bits. Set-associative sits between: fewer ways to compare, shorter tag.",
                     "patches": [{"id": "note", "set": {"text": "fully assoc: tag 20 b; direct: idx 7 b"}}]},
                    {"caption": f"Tag size, bottom line: page 4 KB -> offset 12 b; VPN = 32-12 = 20 b; 128 entries / 4 ways = 32 sets -> index = log2 32 = 5 b; tag = 20 - 5 = {tag} b. This is the minimum the entry must store (GATE 2006, GATE 2015).",
                     "patches": [{"id": "calc", "set": {"highlight": [[6, 1]]}},
                                 {"id": "note", "set": {"text": f"tag = VPN bits - index bits = 20 - 5 = {tag} bits", "weight": "bold", "tone": "success"}}]},
                ]}

    return responsive(build)


# ── 5. EMAT with a TLB (hit vs miss branches) ────────────────────────────────
def emat_branches():
    tlb_t, mem_t, h = 10, 80, 0.6          # GATE 2014-3 numbers (ms)
    hit_cost = tlb_t + mem_t
    miss_cost = tlb_t + 2 * mem_t
    emat = emat_tlb(tlb_t, mem_t, h)

    def build(W):
        wide = W > 400
        els = [
            B("root", 20 if wide else 10, 110 if wide else 170, 130, 44, "memory reference", "ink", "none", False, 12),
            B("hit", 220 if wide else 170, 50, 170, 44, f"TLB hit (p={h})", "success", "none", False, 12),
            B("miss", 220 if wide else 170, 190 if wide else 120, 170, 44, f"TLB miss (p={1 - h:g})", "danger", "none", False, 12),
            AR("ah", "root", "hit"),
            AR("am", "root", "miss"),
            T("cost-hit", 410 if wide else 10, 74, "", 12 if wide else 11, mono=True),
            T("cost-miss", 410 if wide else 10, 214 if wide else 144, "", 12 if wide else 11, mono=True),
            CH("chart", 20 if wide else 10, 260 if wide else 240, W - 40 if wide else W - 20, 130,
               [{"label": "hit", "value": 0}, {"label": "miss", "value": 0}, {"label": "EMAT", "value": 0}],
               miss_cost, " ms", "cost per branch"),
            T("note", W / 2, 420 if wide else 400, "", 13 if wide else 11, anchor="middle"),
        ]
        return {"title": "EMAT with a TLB: two branches, one weighted average",
                "height": 450,
                "intro": f"TLB search {tlb_t} ms, physical memory access {mem_t} ms, TLB hit ratio {h}, page table in memory. Every reference takes exactly one of two paths — this is GATE 2014's setup.",
                "elements": els, "steps": [
                    {"caption": f"Every memory reference starts with a TLB search ({tlb_t} ms). With probability {h} the VPN is found: the frame is known at once, the page table is NOT read.",
                     "patches": [{"id": "hit", "set": {"tone": "success", "fill": "success"}}, {"id": "ah", "set": {"tone": "success"}}]},
                    {"caption": f"Hit path: TLB {tlb_t} + one memory access for the word {mem_t} = {hit_cost} ms.",
                     "patches": [{"id": "cost-hit", "set": {"text": f"{tlb_t} + {mem_t} = {hit_cost} ms"}},
                                 {"id": "chart", "set": {"bars": [{"label": "hit", "value": hit_cost, "tone": "success"}, {"label": "miss", "value": 0}, {"label": "EMAT", "value": 0}]}}]},
                    {"caption": f"With probability {round(1 - h, 6):g} the TLB misses: the PTE must be read from memory (access 1, {mem_t} ms), then the word itself (access 2, {mem_t} ms).",
                     "patches": [{"id": "miss", "set": {"tone": "danger", "fill": "danger"}}, {"id": "am", "set": {"tone": "danger"}}]},
                    {"caption": f"Miss path: TLB {tlb_t} + PTE {mem_t} + word {mem_t} = {miss_cost} ms — nearly twice the hit path.",
                     "patches": [{"id": "cost-miss", "set": {"text": f"{tlb_t} + {mem_t} + {mem_t} = {miss_cost} ms"}},
                                 {"id": "chart", "set": {"bars": [{"label": "hit", "value": hit_cost, "tone": "success"}, {"label": "miss", "value": miss_cost, "tone": "danger"}, {"label": "EMAT", "value": 0}]}}]},
                    {"caption": f"Contributions: hit {h} x {hit_cost} = {fmt(h * hit_cost)} ms; miss {round(1 - h, 6):g} x {miss_cost} = {fmt((1 - h) * miss_cost)} ms. The miss costs almost twice as much, so the hit ratio dominates the average.",
                     "patches": [{"id": "note", "set": {"text": f"{h} x {hit_cost} = {fmt(h * hit_cost)};  {round(1 - h, 6):g} x {miss_cost} = {fmt((1 - h) * miss_cost)}"}}]},
                    {"caption": f"EMAT = {fmt(h * hit_cost)} + {fmt((1 - h) * miss_cost)} = {fmt(emat)} ms. This is the GATE 2014 answer (122 ms). Formula: EMAT = h(t_tlb+t_m) + (1-h)(t_tlb+2 t_m) = t_tlb + t_m + (1-h) t_m.",
                     "patches": [{"id": "chart", "set": {"bars": [{"label": "hit path", "value": hit_cost, "tone": "success"}, {"label": "miss path", "value": miss_cost, "tone": "danger"}, {"label": "EMAT", "value": emat, "tone": "accent"}]}},
                                 {"id": "note", "set": {"text": f"EMAT = {h}*{hit_cost} + {round(1 - h, 6):g}*{miss_cost} = {fmt(emat)} ms", "weight": "bold", "tone": "success"}}]},
                    {"caption": f"Sanity check h = 1: EMAT = {tlb_t} + {mem_t} = {hit_cost} ms — every access hits, the TLB search plus one memory access. Formula agrees: {emat_tlb(tlb_t, mem_t, 1.0)} ms.",
                     "patches": [{"id": "note", "set": {"text": f"h=1: EMAT = {tlb_t}+{mem_t} = {hit_cost} ms"}}]},
                    {"caption": f"Sanity check h = 0: EMAT = {tlb_t} + 2 x {mem_t} = {miss_cost} ms — always walk the page table, and the TLB search is wasted. GATE always charges that search. Formula agrees: {emat_tlb(tlb_t, mem_t, 0.0)} ms.",
                     "patches": [{"id": "note", "set": {"text": f"h=0: EMAT = {tlb_t}+2*{mem_t} = {miss_cost} ms"}}]},
                ]}

    return responsive(build)


# ── 6. EMAT with page faults: a rare, huge cost ──────────────────────────────
def emat_fault():
    mem, fault, p = 20, 10_000_000, 1e-6   # GATE 2011 numbers (ns)
    base = (1 - p) * mem
    add = p * fault
    emat = emat_pf(mem, fault, p)

    def build(W):
        wide = W > 400
        gw = W - 40 if wide else W - 20
        els = [
            CH("chart", 20 if wide else 10, 60, gw, 150,
               [{"label": "no fault", "value": 0, "tone": "success"}, {"label": "fault", "value": 0, "tone": "danger"}, {"label": "EMAT", "value": 0, "tone": "accent"}],
               emat + 12, " ns", "effective memory access time"),
            T("note", W / 2, 250 if wide else 240, "", 13 if wide else 11, anchor="middle"),
            T("expl", W / 2, 290 if wide else 280, "", 12 if wide else 11, anchor="middle", mono=True),
        ]
        return {"title": "Page faults: rare, but they dominate the average",
                "height": 330,
                "intro": f"Average memory access {mem} ns; a page fault costs {fault:,} ns (10 ms) and happens once in every 10^6 accesses (p = 10^-6). This is GATE 2011's setup.",
                "elements": els, "steps": [
                    {"caption": "First, one unit everywhere: 10 ms = 10^7 ns. Mixing ms and ns in one sum is the classic way to get these wrong.",
                     "patches": [{"id": "expl", "set": {"text": "10 ms = 10000000 ns; p = 10^-6"}}]},
                    {"caption": f"With probability 1 - p = 0.999999 the page is in memory and the access costs {mem} ns. Contribution: (1-p) x {mem} = {fmt(base)} ns.",
                     "patches": [{"id": "chart", "set": {"bars": [{"label": "no fault", "value": base, "tone": "success"}, {"label": "fault", "value": 0, "tone": "danger"}, {"label": "EMAT", "value": 0}]}},
                                 {"id": "note", "set": {"text": f"(1-p) x {mem} = {fmt(base)} ns"}}]},
                    {"caption": f"With probability p = 10^-6 the access faults and costs {fault:,} ns. Contribution: p x {fault:,} = {fmt(add)} ns — a million times rarer, a million times costlier: the two cancel and the fault term equals the whole normal path.",
                     "patches": [{"id": "chart", "set": {"bars": [{"label": "no fault", "value": base, "tone": "success"}, {"label": "fault", "value": add, "tone": "danger"}, {"label": "EMAT", "value": 0}]}},
                                 {"id": "note", "set": {"text": "p x 10^7 ns = 10 ns = normal path!"}}]},
                    {"caption": f"EMAT = (1-p) x {mem} + p x {fault:,} = {fmt(base)} + {fmt(add)} = {fmt(emat)} ns. GATE 2011's answer: 30 ns. A '99.9999% hit ratio' is NOT good enough when the miss costs 10 ms — the average is 50% worse than the raw 20 ns.",
                     "patches": [{"id": "chart", "set": {"bars": [{"label": "no fault", "value": base, "tone": "success"}, {"label": "fault", "value": add, "tone": "danger"}, {"label": "EMAT", "value": emat, "tone": "accent"}]}},
                                 {"id": "expl", "set": {"text": f"EMAT = (1-1e-6)*{mem} + 1e-6*{fault:,}"}},
                                 {"id": "note", "set": {"text": f"EMAT = {fmt(base)} + {fmt(add)} = {fmt(emat)} ns", "weight": "bold", "tone": "success"}}]},
                    {"caption": f"Sanity check p = 0 (never faults): EMAT = 20 ns, the raw access. Sanity p = 1: EMAT = {fault:,} ns, the full fault cost. The formula interpolates linearly between them — that is why the weighted average is safe to use.",
                     "patches": [{"id": "note", "set": {"text": "p=0 -> 20 ns; p=1 -> 10^7 ns"}}]},
                    {"caption": "The general pattern behind every EMAT question: list the paths, give each its probability and total time, convert all times to one unit, then sum p_i x t_i. Nothing else.",
                     "patches": [{"id": "expl", "set": {"text": "EMAT = sum of p_i x t_i, one unit"}}]},
                    {"caption": "Same idea in GATE 2000 with a 99.99% ratio: EMAT = 0.9999 x 1 us + 0.0001 x 10 ms = 0.9999 + 1 = 1.9999 us — nearly double the 1 us you would guess. 'Tiny probability times huge cost' is frequently not tiny at all.",
                     "patches": [{"id": "note", "set": {"text": "2000 variant: 1.9999 us, not 1 us"}}]},
                    {"caption": f"Bottom line for GATE: whenever a rare event has a huge cost, compute p x t_fault before deciding it is negligible. Here it is {fmt(add)} ns of the {fmt(emat)} ns average — half of it. EMAT = (1-p) t_m + p t_f, one unit throughout.",
                     "patches": [{"id": "note", "set": {"text": f"fault share {fmt(add)} of {fmt(emat)} ns = half", "weight": "bold", "tone": "success"}}]},
                ]}

    return responsive(build)


# ── 7. Two-level page table walk with the TLB (GATE 2003 numbers) ────────────
def multilevel_walk():
    tlb_t, cache_t, mem_t = 1, 1, 10
    tlb_hit, cache_hit = 0.96, 0.90
    emat = emat_cache_tlb(tlb_t, cache_t, mem_t, tlb_hit, cache_hit, levels=2)
    va = 0x00403ABC
    l1, l2, off = (va >> 22) & 0x3FF, (va >> 12) & 0x3FF, va & 0xFFF
    trans = tlb_t + (1 - tlb_hit) * 2 * mem_t
    data = cache_hit * cache_t + (1 - cache_hit) * mem_t

    def build(W):
        wide = W > 400
        els = [
            B("va", 20 if wide else 10, 46, 130 if wide else 120, 40, "VA 0x00403ABC", "accent", "accent", True, 11),
            T("split", 20 if wide else 10, 102, "", 11 if wide else 10, mono=True),
            # Wide: three columns (address | translation | memory), each arrow with room for its word.
            B("tlb", 190 if wide else 150, 46, 100, 40, "TLB", "ink", "none", True, 12),
            B("l1t", 190 if wide else 150, 130 if wide else 116, 100, 40, "level-1 table", "muted", "none", False, 11),
            B("l2t", 190 if wide else 150, 214 if wide else 186, 100, 40, "level-2 table", "muted", "none", False, 11),
            B("mem", 400 if wide else 10, 214 if wide else 116, 120, 40, "main memory", "muted", "none", False, 11),
            B("cache", 400 if wide else 10, 120 if wide else 186, 120, 40, "cache (phys.)", "muted", "none", False, 11),
            dict(B("pa", 546, 214, 80, 40, "PA / word", "muted", "none", True, 11), only="wide"),
            AR("a1", "va", "tlb"),
            AR("a2", "tlb", "l1t", "miss", "danger"),
            AR("a3", "l1t", "l2t", "access 1"),
            AR("a4", "l2t", "mem", "access 2"),
            dict(AR("a5", "mem", "pa"), only="wide"),
            AR("a6", "tlb", "mem", "hit: frame", "muted"),
            AR("a7", "mem", "cache", "cache miss", "muted", True),
            T("note", W / 2, 300, "", 12 if wide else 11, anchor="middle"),
        ]
        return {"title": "Two-level page tables + TLB + cache: counting every access",
                "height": 340,
                "intro": f"32-bit VA split 10 | 10 | 12, both page-table levels in memory. TLB hit {tlb_hit}, cache hit {cache_hit}; TLB {tlb_t} ns, cache {cache_t} ns, memory {mem_t} ns. VA 0x{va:08X} = L1 {l1}, L2 {l2}, offset 0x{off:03X}.",
                "elements": els, "steps": [
                    {"caption": f"The address 0x{va:08X} splits as L1 index {l1} (10 bits), L2 index {l2} (10 bits), offset 0x{off:03X} (12 bits). First the TLB is searched ({tlb_t} ns).",
                     "patches": [{"id": "split", "set": {"text": f"L1={l1}, L2={l2}, off=0x{off:03X}"}}]},
                    {"caption": f"TLB hit (96%): translation done in {tlb_t} ns, no memory access for it. Then the DATA: the cache is physically addressed, so it is searched with the physical address — hit with probability {cache_hit} ({cache_t} ns), else main memory ({mem_t} ns).",
                     "patches": [{"id": "tlb", "set": {"label": "TLB: hit", "tone": "success", "fill": "success"}}, {"id": "a6", "set": {"tone": "success"}}, {"id": "cache", "set": {"tone": "accent", "fill": "accent"}}, {"id": "note", "set": {"text": "hit: 1 ns TLB + data (0.9*1+0.1*10=1.9)"}}]},
                    {"caption": f"TLB miss (4%): the level-1 table is in memory — access 1 ({mem_t} ns) fetches the level-2 table's address.",
                     "patches": [{"id": "tlb", "set": {"label": "TLB: miss", "tone": "danger", "fill": "danger"}}, {"id": "a2", "set": {"tone": "danger"}}, {"id": "l1t", "set": {"tone": "warning", "fill": "warning"}}, {"id": "a3", "set": {"tone": "warning"}}]},
                    {"caption": f"Access 2 ({mem_t} ns) fetches the PTE with the frame from the level-2 table. Translation alone on a miss: {tlb_t} + 2 x {mem_t} = {tlb_t + 2 * mem_t} ns — one memory access PER LEVEL, which is why multilevel tables make TLB misses expensive.",
                     "patches": [{"id": "l2t", "set": {"tone": "warning", "fill": "warning"}}, {"id": "a4", "set": {"tone": "warning"}}, {"id": "note", "set": {"text": f"miss: 1 + 2*10 = {tlb_t + 2 * mem_t} ns translation"}}]},
                    {"caption": "After the walk the translation is filled into the TLB, and the data access proceeds as before: cache hit (0.9, 1 ns) or memory (0.1, 10 ns). Expected data time = 0.9 x 1 + 0.1 x 10 = 1.9 ns.",
                     "patches": [{"id": "a4", "set": {"tone": "muted"}}, {"id": "l2t", "set": {"tone": "muted", "fill": "none"}}, {"id": "l1t", "set": {"tone": "muted", "fill": "none"}}, {"id": "note", "set": {"text": "data: 0.9*1 + 0.1*10 = 1.9 ns expected"}}]},
                    {"caption": f"Expected translation time: always pay the TLB ({tlb_t} ns); on a 4% miss pay 2 walk accesses: 1 + 0.04 x 2 x {mem_t} = {fmt(trans)} ns. Translation and data are sequential, so their expected times ADD.",
                     "patches": [{"id": "note", "set": {"text": f"translation: 1 + 0.04*2*{mem_t} = {fmt(trans)} ns"}}]},
                    {"caption": "After the walk, the translation is filled into the TLB — the next reference to the same page hits and skips both memory reads. Misses pay once, then the page is cached.",
                     "patches": [{"id": "tlb", "set": {"label": "TLB: filled", "tone": "success", "fill": "success"}}, {"id": "a2", "set": {"tone": "muted"}}]},
                    {"caption": f"One-line form: EMAT = t_tlb + (1-h) k t_m + c t_c + (1-c) t_m = 1 + 0.04 x 2 x 10 + 0.9 x 1 + 0.1 x 10 = {fmt(emat)} ns. Translation and data add because they are sequential.",
                     "patches": [{"id": "note", "set": {"text": f"1 + 0.04*2*10 + 0.9*1 + 0.1*10 = {fmt(emat)} ns"}}]},
                    {"caption": f"EMAT = translation + data = {fmt(trans)} + {fmt(data)} = {fmt(emat)} ns, nearest option 4 ns (GATE 2003). The 4% miss share costs 0.8 ns of the total because each miss walks TWO levels.",
                     "patches": [{"id": "note", "set": {"text": f"EMAT = {fmt(trans)} + {fmt(data)} = {fmt(emat)} ns ≈ 4 ns", "weight": "bold", "tone": "success"}}]},
                ]}

    return responsive(build)


# ── 8. Context switch: flush the TLB, or tag it with ASIDs ────────────────────
def tlb_asid():
    rows = [["valid", "ASID", "VPN", "frame"],
            ["1", "1", "5", "105"], ["1", "1", "9", "109"],
            ["1", "2", "5", "205"], ["1", "2", "7", "207"]]
    rows_flush = [["valid", "ASID", "VPN", "frame"],
                  ["0", "-", "-", "-"], ["0", "-", "-", "-"], ["0", "-", "-", "-"], ["0", "-", "-", "-"]]

    def build(W):
        wide = W > 400
        els = [
            B("p", 20 if wide else 10, 40, 150, 40, "running: process 1", "accent", "accent", False, 12),
            T("mode", 200 if wide else 180, 64, "TLB WITH ASIDs", 12 if wide else 11, weight="bold"),
            TB("tb", 20 if wide else 10, 96 if wide else 100, 120 if wide else 78, 26, [rows[0]]),
            T("note", W / 2, 260 if wide else 280, "", 13 if wide else 11, anchor="middle"),
        ]
        return {"title": "Context switch: flush the TLB — or use ASIDs",
                "height": 320,
                "intro": "Two processes, each with VPN 5 mapped to a DIFFERENT frame (105 vs 205). With ASIDs both mappings coexist and match on the running process's id; without them the whole TLB must be flushed on every context switch.",
                "elements": els, "steps": [
                    {"caption": "Process 1 runs; its pages 5 and 9 are in the TLB (frames 105, 109). Process 2's pages 5 and 7 are also cached (frames 205, 207). Both processes use VPN 5 — with different frames. That is the danger.",
                     "patches": [{"id": "tb", "set": {"rows": [list(r) for r in rows], "highlight": [[1, 2], [2, 2]]}}]},
                    {"caption": "A context switch to process 2 happens. Each lookup carries the CURRENT ASID: process 2's reference to VPN 5 matches only the ASID-2 entry (frame 205) — never process 1's frame 105. Correct translation, no flush needed.",
                     "patches": [{"id": "p", "set": {"label": "running: process 2"}}, {"id": "tb", "set": {"highlight": [[3, 1], [3, 2], [3, 3]]}}, {"id": "note", "set": {"text": "ASID 2 + VPN 5 -> frame 205, not 105"}}]},
                    {"caption": "Without ASIDs, that same lookup would have matched process 1's entry and returned frame 105 — process 2 would read process 1's page: wrong data, and a protection hole. So the OS must flush the TLB on every context switch.",
                     "patches": [{"id": "mode", "set": {"text": "TLB WITHOUT ASIDs -> FLUSH", "tone": "danger"}}, {"id": "tb", "set": {"highlight": [[1, 3]]}}, {"id": "note", "set": {"text": "stale entry would give frame 105: wrong!", "tone": "danger"}}]},
                    {"caption": "The flush sets every valid bit to 0: the new process starts with a 0% hit ratio and pays a cold run of misses until its working set is cached again. That is the price of no ASIDs.",
                     "patches": [{"id": "tb", "set": {"rows": [list(r) for r in rows_flush], "highlight": []}}, {"id": "note", "set": {"text": "flush: all entries invalid, 0% hit ratio"}}]},
                    {"caption": "With ASIDs (first design), the entries of both processes stay valid across the switch and the new process may hit immediately. Either way the TLB itself is never SAVED — it is a cache, refilled on demand.",
                     "patches": [{"id": "mode", "set": {"text": "TLB WITH ASIDs", "tone": "success"}}, {"id": "tb", "set": {"rows": [list(r) for r in rows], "highlight": [[3, 1], [4, 1]]}}, {"id": "note", "set": {"text": "ASIDs: no flush, entries coexist safely"}}]},
                    {"caption": "After the flush, the new process's first references miss one by one and refill the TLB — a cold start. The flush itself is cheap (just clearing valid bits), but the misses that follow are not: that is the real price of no ASIDs.",
                     "patches": [{"id": "tb", "set": {"rows": [["valid", "ASID", "VPN", "frame"], ["0", "-", "-", "-"], ["1", "2", "5", "205"], ["0", "-", "-", "-"], ["0", "-", "-", "-"]]}}, {"id": "note", "set": {"text": "cold start: misses refill the TLB"}}]},
                    {"caption": "ASIDs also shrink the tag arithmetic in a different question: the ASID is stored as extra bits per entry, NOT inside the VPN tag (GATE 2015-2 says this explicitly; GATE 2026-2 counts them in the entry size).",
                     "patches": [{"id": "note", "set": {"text": "ASID = extra entry bits, not tag bits"}}]},
                    {"caption": "Rule for GATE (GATE 2000 asked exactly this): a context switch does NOT require saving the TLB — 'need not necessarily be saved' is correct. What must be saved is the CPU state (registers, PC, stack pointer) in the PCB. The TLB is flushed at worst, never saved.",
                     "patches": [{"id": "note", "set": {"text": "TLB = cache: never saved, flushed at worst", "weight": "bold", "tone": "success"}}]},
                ]}

    return responsive(build)


# ── PYQ walkthrough archetypes ───────────────────────────────────────────────
def emat2(title, intro, qname, tlb_t, mem_t, h, unit):
    """Two-branch EMAT PYQ walkthrough (GATE 2014 / IT 2008 pattern)."""
    hit_cost = tlb_t + mem_t
    miss_cost = tlb_t + 2 * mem_t
    emat = emat_tlb(tlb_t, mem_t, h)
    givens = [["quantity", "value"],
              ["TLB search t_tlb", f"{tlb_t} {unit}"],
              ["memory access t_m", f"{mem_t} {unit}"],
              ["TLB hit ratio h", f"{h}"],
              ["page table", "in memory"]]
    work = [["step", "working", "result"],
            ["hit path", f"{tlb_t}+{mem_t}", f"{hit_cost} {unit}"],
            ["miss path", f"{tlb_t}+2*{mem_t}", f"{miss_cost} {unit}"],
            ["hit contrib", f"{h} x {hit_cost}", f"{fmt(h * hit_cost)} {unit}"],
            ["miss contrib", f"{round(1 - h, 6):g} x {miss_cost}", f"{fmt((1 - h) * miss_cost)} {unit}"],
            ["EMAT", f"{fmt(h * hit_cost)}+{fmt((1 - h) * miss_cost)}", f"{fmt(emat)} {unit}"],
            ["shortcut", f"{tlb_t}+{mem_t}+{round(1 - h, 6):g}*{mem_t}", f"{fmt(emat)} {unit}"],
            ["check h=1/0", f"{tlb_t + mem_t} / {tlb_t + 2 * mem_t}", "matches"]]
    caps = [
        f"{qname}: the TLB search ({tlb_t} {unit}) happens on EVERY reference, hit or miss. With probability h = {h} the VPN is in the TLB: no page-table access at all.",
        f"Hit path: TLB {tlb_t} + one memory access for the word {mem_t} = {hit_cost} {unit}. The page table in memory is not touched.",
        f"Miss path (probability {round(1 - h, 6):g}): TLB {tlb_t} + read the PTE from memory {mem_t} + read the word {mem_t} = {miss_cost} {unit}. The miss costs {miss_cost - hit_cost} {unit} more than the hit.",
        f"Weight by probability: hit contributes {h} x {hit_cost} = {fmt(h * hit_cost)} {unit}. The hit ratio is high, so most of the average comes from this cheap path.",
        f"Miss contributes {round(1 - h, 6):g} x {miss_cost} = {fmt((1 - h) * miss_cost)} {unit}. Small probability, big cost — the two effects balance here.",
        f"EMAT = h(t_tlb+t_m) + (1-h)(t_tlb+2 t_m) = {fmt(h * hit_cost)} + {fmt((1 - h) * miss_cost)} = {fmt(emat)} {unit}.",
        f"Shortcut: EMAT = t_tlb + t_m + (1-h) t_m = {tlb_t} + {mem_t} + {round(1 - h, 6):g} x {mem_t} = {fmt(emat)} {unit}. One line instead of two branches — same number.",
        f"{qname} answer: EMAT = {fmt(emat)} {unit}. Sanity: h=1 gives {tlb_t + mem_t} {unit}, h=0 gives {tlb_t + 2 * mem_t} {unit} — both ends match, and the units never change inside the sum.",
    ]
    notes = [
        f"TLB search always: {tlb_t} {unit}",
        f"hit: {tlb_t}+{mem_t} = {hit_cost} {unit}",
        f"miss: {tlb_t}+2*{mem_t} = {miss_cost} {unit}",
        f"hit part: {h}*{hit_cost} = {fmt(h * hit_cost)}",
        f"miss part: {round(1 - h, 6):g}*{miss_cost} = {fmt((1 - h) * miss_cost)}",
        f"EMAT = {fmt(emat)} {unit}",
        f"shortcut t_tlb+t_m+(1-h)t_m",
        f"answer: {fmt(emat)} {unit}",
    ]

    def bars(i):
        if i < 1:
            return [{"label": "hit", "value": 0}, {"label": "miss", "value": 0}, {"label": "EMAT", "value": 0}]
        if i < 3:
            return [{"label": "hit", "value": hit_cost, "tone": "success"}, {"label": "miss", "value": 0}, {"label": "EMAT", "value": 0}]
        if i < 5:
            return [{"label": "hit", "value": hit_cost, "tone": "success"}, {"label": "miss", "value": miss_cost, "tone": "danger"}, {"label": "EMAT", "value": 0}]
        return [{"label": "hit part", "value": h * hit_cost, "tone": "success"}, {"label": "miss part", "value": (1 - h) * miss_cost, "tone": "danger"}, {"label": "EMAT", "value": emat, "tone": "accent"}]

    return walk(title, intro, givens, work, caps, notes,
                chart={"max": miss_cost, "unit": f" {unit}", "label": f"{qname}: cost per branch", "bars": bars})


def tag_scene(title, intro, qname, va_bits, page_bits, entries, ways):
    """Tag-bits PYQ walkthrough (GATE 1999 / 2006 / 2015 pattern)."""
    tag = tlb_tag_bits(va_bits, page_bits, entries, ways)
    vpn_bits = va_bits - page_bits
    sets = entries // ways
    idx_bits = int(math.log2(sets))
    bits = format((1 << va_bits) - 1, f"0{va_bits}b")  # all ones: shows the field edges
    givens = [["quantity", "value"],
              ["virtual address", f"{va_bits} bits"],
              ["page size", f"2^{page_bits} B"],
              ["TLB entries", f"{entries}"],
              ["associativity", f"{ways}-way"]]
    work = [["step", "working", "result"],
            ["offset bits", f"log2(2^{page_bits})", f"{page_bits} b"],
            ["VPN bits", f"{va_bits} - {page_bits}", f"{vpn_bits} b"],
            ["sets", f"{entries} / {ways}", f"{sets}"],
            ["index bits", f"log2({sets})", f"{idx_bits} b"],
            ["tag bits", f"{vpn_bits} - {idx_bits}", f"{tag} b"],
            ["answer", f"{va_bits}-{page_bits}-{idx_bits}", f"{tag} b"],
            ["wrong opts", "full/ways", f"{va_bits - idx_bits}/{vpn_bits - int(math.log2(ways))}"]]
    caps = [
        f"{qname}: page size 2^{page_bits} bytes, so the low {page_bits} bits of the address are the offset. The tag is computed from VPN bits, never from the full address bits.",
        f"VPN bits = {va_bits} - {page_bits} = {vpn_bits}. On the bit row the low {page_bits} cells are the offset; the high {vpn_bits} cells are the VPN.",
        f"The TLB has {entries} entries in {ways} ways, so there are {entries}/{ways} = {sets} sets. The low index bits of the VPN pick the set.",
        f"index bits = log2({sets}) = {idx_bits}. Trap: {ways}-way does NOT mean {int(math.log2(ways))} index bits — the ways share each set; count SETS, not ways.",
        f"tag = VPN bits - index bits = {vpn_bits} - {idx_bits} = {tag} bits. The tag is what each entry stores to be compared; the rest of the VPN selects the set.",
        f"{qname} answer: {tag} tag bits per entry. Fully associative would be tag = {vpn_bits} b (index 0); direct-mapped would be index = log2({entries}) = {int(math.log2(entries))} b.",
        f"Double-check: {va_bits} - {page_bits} - {idx_bits} = {tag}. Forgetting the offset gives {va_bits - idx_bits}; counting ways as index gives {vpn_bits - int(math.log2(ways))} — the two classic wrong options.",
        f"Summary: offset first ({page_bits} b), then index = log2(SETS), then tag = the remaining VPN bits = {tag} b.",
    ]
    notes = [
        f"offset = {page_bits} b",
        f"VPN = {vpn_bits} b",
        f"sets = {sets}",
        f"index = {idx_bits} b",
        f"tag = {vpn_bits}-{idx_bits} = {tag} b",
        f"answer: {tag} bits",
        f"wrong: {va_bits - idx_bits} / {vpn_bits - int(math.log2(ways))}",
        f"tag = {tag} bits",
    ]

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        cell = (W - 2 * m) / va_bits
        gy = 66
        by = gy + len(givens) * 26 + 40
        wy = by + cell + 62  # under the bit labels (off, VPN, idx, tag) that hang below the bits
        els = [
            T("gl", m, gy - 20, "given in the question", 12 if wide else 11, weight="bold"),
            TB("gt", m, gy, (W - 2 * m) / 2, 26, givens),
            {"id": "vb", "type": "bits", "x": m, "y": by, "bits": bits, "cell": num(cell)},
            T("wl", m, wy - 20, "working", 12 if wide else 11, weight="bold"),
            TB("wt", m, wy, (W - 2 * m) / 3, 26, [work[0]]),
            T("note", W / 2, wy + len(work) * 26 + 40, "", 13 if wide else 11, anchor="middle"),
        ]
        hi_off = list(range(va_bits - page_bits, va_bits))
        hi_vpn = list(range(0, va_bits - page_bits))
        hi_idx = list(range(va_bits - page_bits - idx_bits, va_bits - page_bits))
        hi_tag = list(range(0, va_bits - page_bits - idx_bits))
        below_off = [""] * (va_bits - page_bits) + ["off"] + [""] * (page_bits - 1)
        below_vpn = ["VPN"] + [""] * (va_bits - 1)
        below_idx = [""] * (va_bits - page_bits - idx_bits) + ["idx"] + [""] * (idx_bits - 1) + [""] * page_bits
        below_tag = ["tag"] + [""] * (va_bits - 1)
        vb_sets = [
            {"highlight": hi_off, "below": below_off},
            {"highlight": hi_vpn, "below": below_vpn},
            {"highlight": hi_idx, "below": below_idx},
            {"highlight": hi_tag, "below": below_tag},
            {"highlight": hi_tag, "below": below_tag},
            {"highlight": hi_tag, "below": below_tag},
            {"highlight": hi_tag, "below": below_tag},
            {"highlight": hi_tag, "below": below_tag},
        ]
        steps = []
        for i in range(len(caps)):
            patches = [
                {"id": "wt", "set": {"rows": work[:i + 2], "highlight": [[i + 1, c] for c in range(3)]}},
                {"id": "vb", "set": vb_sets[i]},
                {"id": "note", "set": {"text": notes[i]}},
            ]
            if i == len(caps) - 1:
                patches.append({"id": "note", "set": {"text": notes[i], "weight": "bold", "tone": "success"}})
            steps.append({"caption": caps[i], "patches": patches})
        return {"title": title, "height": int(wy + len(work) * 26 + 70), "intro": intro,
                "elements": els, "steps": steps}

    return responsive(build)


# ── PYQ walkthrough scenes ───────────────────────────────────────────────────
def pyq_1999():
    return tag_scene(
        "PYQ 1999: tag bits in a direct-mapped TLB",
        "GATE 1999: 16-bit virtual and physical addresses, byte addressable, 512-byte pages. A TLB holds PTEs for 16 recently referenced pages in a DIRECT-MAPPED cache. How many tag bits per entry?",
        "GATE 1999", 16, 9, 16, 1)


def pyq_2006():
    return tag_scene(
        "PYQ 2006: tag bits, 128 entries 4-way",
        "GATE 2006: 32-bit virtual addresses, 4 KB pages, TLB with 128 entries, 4-way set associative. Minimum tag size per entry?",
        "GATE 2006", 32, 12, 128, 4)


def pyq_2015():
    return tag_scene(
        "PYQ 2015: tag bits, 40-bit address, no ASID in tag",
        "GATE 2015: 40-bit virtual address, 8 KB pages, TLB of 128 entries as 32 sets x 4 ways, and the tag does NOT store any process id. Minimum tag length?",
        "GATE 2015", 40, 13, 128, 4)


def pyq_2014():
    return emat2("PYQ 2014: EMAT in milliseconds",
                 "GATE 2014: TLB search 10 ms, physical memory access 80 ms, TLB hit ratio 0.6, page table entirely in memory, no page faults. Effective memory access time?",
                 "GATE 2014", 10, 80, 0.6, "ms")


def pyq_it2008():
    return emat2("PYQ IT-2008: EMAT with 90% hits",
                 "GATE IT 2008: TLB access 10 ns, main memory access 50 ns, TLB hit ratio 0.9, no page faults, page table in memory. Effective memory access time?",
                 "IT 2008", 10, 50, 0.9, "ns")


def pyq_2000():
    mem, fault, p = 1, 10_000, 1e-4   # µs units
    emat = emat_pf(mem, fault, p)
    givens = [["quantity", "value"],
              ["memory access", "1 µs"],
              ["page fault service", "10 ms"],
              ["'hit ratio'", "99.99%"]]
    work = [["step", "working", "result"],
            ["units", "10 ms = 10^4 µs", "10000 µs"],
            ["fault rate p", "1 - 0.9999", "10^-4"],
            ["normal part", "0.9999 x 1", "0.9999 µs"],
            ["fault part", "10^-4 x 10^4", "1 µs"],
            ["EMAT", "0.9999 + 1", "1.9999 µs"],
            ["vs naive", "1 µs doubled", "1.9999 µs"]]
    caps = [
        "GATE 2000: memory access 1 µs, average page-fault service 10 ms, 'hit ratio' 99.99%. Convert everything to one unit first: 10 ms = 10^4 µs.",
        "The 99.99% is a fault rate in disguise: p = 1 - 0.9999 = 10^-4 of accesses fault.",
        "Normal path: (1-p) x 1 µs = 0.9999 µs.",
        "Fault path: p x 10^4 µs = 10^-4 x 10^4 = 1 µs — the rare event costs as much as the whole normal path.",
        "EMAT = (1-p) t_m + p t_f = 0.9999 + 1 = 1.9999 µs. Not 1 µs: '99.99% is basically 100%' is exactly the wrong intuition here.",
        "The wrong options: 1 µs ignores the fault term; 1 ms and 9.999 µs mishandle units or the weighting; 1.9999 ms is the right digits in the wrong unit. Answer: 1.9999 µs.",
        "Shortcut for any 'near-1 ratio' question: compute p x t_fault first — if it is comparable to t_m, the rare path matters. Here p x t_f = 1 µs = t_m, so the average doubles.",
        "General rule: EMAT = (1-p) t_m + p t_f, always in one unit. Rare x huge is frequently not rare in the average.",
    ]
    notes = ["10 ms = 10^4 µs", "p = 10^-4", "(1-p)*1 = 0.9999 µs", "p*10^4 = 1 µs",
             "EMAT = 1.9999 µs", "not 1 µs!", "p*t_f = t_m: doubles", "answer 1.9999 µs"]
    return walk("PYQ 2000: 99.99% is not 100%",
                "GATE 2000: memory access 1 µs, page fault service 10 ms on average, hit ratio 99.99%. Average memory access time?",
                givens, work, caps, notes)


def pyq_2011():
    mem, fault, p = 20, 10_000_000, 1e-6
    emat = emat_pf(mem, fault, p)
    givens = [["quantity", "value"],
              ["memory access", "20 ns"],
              ["page fault service", "10 ms"],
              ["fault rate p", "1 / 10^6"]]
    work = [["step", "working", "result"],
            ["units", "10 ms = 10^7 ns", "10^7 ns"],
            ["normal part", "(1-p) x 20", "20 ns"],
            ["fault part", "10^-6 x 10^7", "10 ns"],
            ["EMAT", "20 + 10", f"{fmt(emat)} ns"],
            ["vs raw", "30 vs 20 ns", "+50%"]]
    caps = [
        "GATE 2011: page fault service 10 ms, average memory access 20 ns, one fault per 10^6 accesses. One unit first: 10 ms = 10^7 ns.",
        "Non-faulting accesses (probability 1 - 10^-6) cost 20 ns: contribution about 20 ns.",
        "Faulting accesses (p = 10^-6) cost 10^7 ns: contribution = 10^-6 x 10^7 = 10 ns. A million times rarer, a million times costlier — it adds HALF the normal path.",
        "EMAT = (1-p) x 20 + p x 10^7 = 20 + 10 = 30 ns. Answer: 30 ns.",
        "Compare with the raw 20 ns: the effective time is 50% worse. Never round a tiny probability to zero when the cost is huge — multiply first, then decide.",
        "If the rate were 10^-8, the fault term would be 0.1 ns and truly negligible. The product p x t_f is the only thing that matters.",
        "Shortcut: EMAT ≈ t_m + p x t_f when p is tiny (the (1-p) factor barely changes t_m). Here 20 + 10 = 30 ns directly.",
        "GATE 2011 answer: 30 ns. Same pattern as 2000 (1.9999 µs) and 2018 (finding p from a measured average).",
    ]
    notes = ["10 ms = 10^7 ns", "normal: ~20 ns", "fault: 10 ns", "EMAT = 30 ns",
             "+50% over raw", "p*t_f = 10 ns", "shortcut t_m+p*t_f", "answer 30 ns"]
    return walk("PYQ 2011: one fault in a million",
                "GATE 2011: page fault service 10 ms, average memory access 20 ns, one fault per 10^6 accesses. EMAT?",
                givens, work, caps, notes)


def pyq_2020():
    tlb_t, mem_t, h, p, q, tr, tw = 20, 100, 0.95, 0.10, 0.20, 5000, 5000
    emat = emat_tlb_fault_dirty(tlb_t, mem_t, h, p, q, tr, tw)
    hit_c = tlb_t + mem_t
    miss_c = tlb_t + 2 * mem_t
    fault_c = miss_c + tr + q * tw
    givens = [["quantity", "value"],
              ["memory access", "100 ns"],
              ["TLB lookup", "20 ns"],
              ["TLB hit ratio", "95%"],
              ["fault rate", "10% of misses"],
              ["disk transfer", "5000 ns"],
              ["dirty faults", "20%"]]
    work = [["path", "prob", "cost/ns"],
            ["hit", "0.95", f"{hit_c}"],
            ["miss ok", "0.05 x 0.9", f"{miss_c}"],
            ["miss+fault", "0.05 x 0.1", f"{int(fault_c)}"],
            ["hit contrib", "0.95 x 120", "114"],
            ["miss part", "0.045 x 220", "9.9"],
            ["fault part", "0.005 x 6220", "31.1"],
            ["EMAT", "114+9.9+31.1", f"{fmt(emat)}"]]
    caps = [
        "GATE 2020: one-level page table in memory, TLB hit 95%, page fault rate 10%, 20% of faults need a dirty write-back first; memory 100 ns, TLB 20 ns, disk transfer 5000 ns. Three paths, not two.",
        "Path 1 — TLB hit, probability 0.95: TLB 20 + memory 100 = 120 ns. A hit proves the page is present, so no fault is possible on this path.",
        "Path 2 — TLB miss, no fault (probability 0.05 x 0.9): TLB 20 + PTE 100 + word 100 = 220 ns. Faults are only DISCOVERED on the miss path, where the page table is read.",
        "Path 3 — TLB miss + fault (probability 0.05 x 0.1): 220 ns plus the disk read 5000 ns, plus a write-back 5000 ns for the 20% dirty share: 220 + 5000 + 0.2 x 5000 = 6220 ns.",
        "Weight them: hit 0.95 x 120 = 114 ns.",
        "Miss without fault: 0.05 x 0.9 x 220 = 9.9 ns.",
        "Miss with fault: 0.05 x 0.1 x 6220 = 31.1 ns. Faults are only 0.5% of all references but 20% of the total time — rare x huge again.",
        "EMAT = 114 + 9.9 + 31.1 = 155 ns. Answer: 155 ns. Formula: EMAT_TLB + (1-h) p (t_r + q t_w).",
    ]
    notes = ["3 paths", "hit: 120 ns", "miss: 220 ns", "fault: 6220 ns",
             "0.95*120 = 114", "0.045*220 = 9.9", "0.005*6220 = 31.1", "EMAT = 155 ns"]

    def bars(i):
        if i < 4:
            return [{"label": "hit", "value": hit_c * (h if i >= 1 else 0), "tone": "success"},
                    {"label": "miss", "value": miss_c * (0.05 * 0.9 if i >= 2 else 0), "tone": "warning"},
                    {"label": "fault", "value": fault_c * (0.05 * 0.1 if i >= 3 else 0), "tone": "danger"},
                    {"label": "EMAT", "value": emat if i >= 6 else 0, "tone": "accent"}]
        return [{"label": "hit 114", "value": 114, "tone": "success"},
                {"label": "miss 9.9", "value": 9.9, "tone": "warning"},
                {"label": "fault 31.1", "value": 31.1, "tone": "danger"},
                {"label": "EMAT", "value": emat, "tone": "accent"}]

    return walk("PYQ 2020: TLB + faults + dirty write-backs",
                "GATE 2020: memory 100 ns, TLB 20 ns, hit 95%, fault rate 10% (of misses), 20% dirty write-backs, disk 5000 ns. Average memory access time?",
                givens, work, caps, notes,
                chart={"max": fault_c, "unit": " ns", "label": "cost per path (ns)", "bars": bars})


def pyq_2003():
    tlb_t, cache_t, mem_t, tlb_hit, cache_hit = 1, 1, 10, 0.96, 0.90
    emat = emat_cache_tlb(tlb_t, cache_t, mem_t, tlb_hit, cache_hit, levels=2)
    trans = tlb_t + (1 - tlb_hit) * 2 * mem_t
    data = cache_hit * cache_t + (1 - cache_hit) * mem_t
    givens = [["quantity", "value"],
              ["VA split", "10 | 10 | 12"],
              ["TLB hit", "96%"],
              ["cache hit", "90%"],
              ["TLB/cache/mem", "1 / 1 / 10 ns"],
              ["PTEs", "4 B, levels in mem"]]
    work = [["step", "working", "result"],
            ["TLB always", "1 ns", "1 ns"],
            ["miss walk", "0.04*2*10", "0.8 ns"],
            ["translation", "1 + 0.8", f"{fmt(trans)} ns"],
            ["data", "0.9*1+0.1*10", f"{fmt(data)} ns"],
            ["EMAT", f"{fmt(trans)} + {fmt(data)}", f"{fmt(emat)} ns"],
            ["nearest opt", "3.7 -> 4", "4 ns"]]
    caps = [
        "GATE 2003: 32-bit VA split 10|10|12, both page-table levels in memory, TLB hit 96%, cache hit 90%, TLB 1 ns, cache 1 ns, memory 10 ns, no faults. Average time per virtual access?",
        "Translation always pays the TLB search: 1 ns. On a hit (96%) nothing more.",
        "On a miss (4%) the TWO levels are walked in memory: 2 x 10 ns = 20 ns, weighted 0.04 x 20 = 0.8 ns.",
        "Expected translation = 1 + 0.8 = 1.8 ns. Translation and data are sequential, so their expected times add.",
        "The data comes from the physically addressed cache: 0.9 x 1 + 0.1 x 10 = 1.9 ns expected.",
        "EMAT = 1.8 + 1.9 = 3.7 ns, nearest option 4 ns. The two-level walk is why the 4% miss share costs 0.8 ns of the total.",
        "Shortcut: EMAT = t_tlb + (1-h) k t_m + c t_c + (1-c) t_m with k = levels. Plug in: 1 + 0.04 x 2 x 10 + 0.9 x 1 + 0.1 x 10 = 3.7 ns.",
        "GATE 2003 answer: 3.7 ns ≈ 4 ns. The PTE size (4 B) is a distractor here — it would matter for table sizing, not for this EMAT.",
    ]
    notes = ["TLB: 1 ns", "walk: 0.04*2*10", "trans = 1.8 ns", "data = 1.9 ns",
             "EMAT = 3.7 ns", "option: 4 ns", "k=2 levels", "answer 3.7 ns"]

    def bars(i):
        if i < 2:
            return [{"label": "trans", "value": tlb_t, "tone": "success"}, {"label": "data", "value": 0}, {"label": "EMAT", "value": 0}]
        if i < 4:
            return [{"label": "trans", "value": trans, "tone": "success"}, {"label": "data", "value": 0}, {"label": "EMAT", "value": 0}]
        return [{"label": "trans", "value": trans, "tone": "success"}, {"label": "data", "value": data, "tone": "warning"}, {"label": "EMAT", "value": emat, "tone": "accent"}]

    return walk("PYQ 2003: TLB + two-level tables + cache",
                "GATE 2003: 10|10|12 split, both levels in memory, TLB 96%, cache 90%, 1/1/10 ns. Average time per virtual access?",
                givens, work, caps, notes,
                chart={"max": emat + 1, "unit": " ns", "label": "translation + data", "bars": bars})


def pyq_2004():
    emat_acc = 0.9 * 150 + 0.1 * 300
    fault_ns = 1e-4 * 8_000_000
    total = 100 + 2 * emat_acc + fault_ns
    givens = [["quantity", "value"],
              ["memory access", "150 ns"],
              ["page fault service", "8 ms"],
              ["CPU per instr", "100 ns"],
              ["accesses / instr", "2"],
              ["TLB hit", "90%"],
              ["faults / instr", "1 / 10^4"]]
    work = [["step", "working", "result"],
            ["access EMAT", "135 + 30", "165 ns"],
            ["fault cost", "10^-4 x 8 ms", "800 ns"],
            ["CPU", "given", "100 ns"],
            ["2 accesses", "2 x 165", "330 ns"],
            ["total", "100+330+800", "1230 ns"]]
    caps = [
        "GATE 2004: two-level paging, memory 150 ns, fault service 8 ms; an average instruction takes 100 ns CPU time and TWO memory accesses; TLB hit 90%; one fault per 10^4 instructions. Effective instruction time?",
        "Per ACCESS first: hit (0.9) costs 150 ns; miss (0.1) costs 150 (PTE) + 150 (word) = 300 ns. EMAT_access = 0.9 x 150 + 0.1 x 300 = 165 ns.",
        "Fault cost per instruction: p_instr x t_f = 10^-4 x 8 ms = 10^-4 x 8 x 10^6 ns = 800 ns. The rate is per INSTRUCTION here, so it is added once, not per access.",
        "The instruction also burns 100 ns of CPU time.",
        "Two memory accesses per instruction: 2 x 165 = 330 ns.",
        "Total = CPU + accesses + fault = 100 + 330 + 800 = 1230 ns. GATE's key treats the miss walk as one extra memory access (the question's model).",
        "Trap: a strict two-level walk (two PTE reads on a miss, 450 ns) would give 1260 ns — not an option. Follow the question's stated model.",
        "GATE 2004 answer: 1230 ns. Formula per instruction: t_cpu + a x EMAT_access + p_instr x t_f.",
    ]
    notes = ["access: 165 ns", "fault: 800 ns", "CPU: 100 ns", "2 acc: 330 ns", "total 1230 ns",
             "walk = 1 access", "not 1260", "answer 1230 ns"]
    return walk("PYQ 2004: effective instruction time",
                "GATE 2004: 2-level paging, mem 150 ns, fault 8 ms, CPU 100 ns + 2 accesses per instruction, TLB 90%, 1 fault per 10^4 instructions. Effective instruction time?",
                givens, work, caps, notes)


def pyq_2018():
    M, D, X = 100, 10_000_000, 200
    p = fault_rate_from_emat(M, D, X)
    givens = [["quantity", "value"],
              ["present cost M", "100 ns"],
              ["fault cost D", "10 ms"],
              ["measured avg X", "200 ns"]]
    work = [["step", "working", "result"],
            ["model", "X=(1-p)M+pD", "-"],
            ["rearrange", "X-M = p(D-M)", "-"],
            ["solve", "p=(X-M)/(D-M)", "-"],
            ["D-M", "10^7 - 100", "9999900"],
            ["X-M", "200 - 100", "100"],
            ["p", "100/9999900", f"{p:.2e}"],
            ["closest opt", "10^-5", "A"]]
    caps = [
        "GATE 2018: in a demand-paging system an access costs M if the page is present and D if it faults; measured average is X. Which expression gives the fault rate p?",
        "Model: X = (1-p) M + p D — a weighted average of the two costs.",
        "Rearrange: X - M = p D - p M = p (D - M).",
        "So p = (X - M) / (D - M). The numerator must vanish when X = M (no faults) — that sanity check kills the inverted distractors.",
        "With numbers M = 100 ns, D = 10 ms = 10^7 ns, X = 200 ns: D - M = 10^7 - 100 = 9 999 900.",
        "X - M = 100, so p = 100 / 9 999 900 ≈ 1.0 x 10^-5 — one fault in about 10^5 accesses.",
        "Closest option: 10^-5. The distractors (D-M)/(X-M), (D-X)/(D-M), (X-M)/(D-X) invert or misplace the terms.",
        "GATE 2018 answer: p = (X - M)/(D - M). Same weighted-average pattern as every EMAT question — solve for the unknown instead of guessing.",
    ]
    notes = ["X=(1-p)M+pD", "X-M=p(D-M)", "p=(X-M)/(D-M)", "D-M=9999900", "X-M=100",
             "p ≈ 1e-5", "option A", "answer (X-M)/(D-M)"]
    return walk("PYQ 2018: finding the fault rate from a measurement",
                "GATE 2018: access costs M=100 ns present, D=10 ms faulting, measured average X=200 ns. Fault rate p?",
                givens, work, caps, notes)


def pyq_2019():
    entries, page = 128, 8192
    reach = tlb_reach_bytes(entries, page)
    words = reach // 4
    givens = [["quantity", "value"],
              ["virtual address", "64-bit"],
              ["physical address", "48-bit"],
              ["memory", "word-addressable"],
              ["word size", "4 B"],
              ["page size", "8 kB"],
              ["TLB entries", "128"]]
    work = [["step", "working", "result"],
            ["words/page", "8192 / 4", "2048 = 2^11"],
            ["reach bytes", "128 x 8192", "2^20"],
            ["reach words", "2^20 / 4", "2^18"],
            ["as 256x2^10", "2^18", "256 x 2^10"],
            ["answer", "word addrs", "256 x 2^10"]]
    caps = [
        "GATE 2019: 64-bit VA, 48-bit PA, WORD-addressable memory, 8 kB pages, 4-byte words, TLB with 128 valid entries. At most how many distinct virtual addresses can be translated without a TLB miss?",
        "Each TLB entry covers one whole page: 8 kB = 8192 bytes, and each 4-byte word is one addressable unit: 8192 / 4 = 2048 = 2^11 words per page.",
        "TLB reach in bytes = entries x page size = 128 x 8192 = 2^7 x 2^13 = 2^20 bytes = 1 MB.",
        "But the memory is WORD-addressable, so count words, not bytes: reach = 2^20 / 4 = 2^18 = 262 144 words.",
        "2^18 = 256 x 2^10 — the option GATE printed. Any word inside a cached page translates without a miss, so the count is one per word in the reach.",
        "Trap: answering in bytes (2^20) or words per page (2^11) ignores the word-addressable clause. Always check whether the question counts bytes or words.",
        "Shortcut: reach = entries x page size, then divide by the word size if the memory is word-addressable. In words directly: 128 x 2048 = 262 144 = 256 x 2^10.",
        "GATE 2019 answer: 256 x 2^10 distinct virtual (word) addresses.",
    ]
    notes = ["2048 words/page", "reach 2^20 B", "words: 2^18", "256 x 2^10", "answer 256x2^10",
             "bytes trap", "entries x words/page", "answer 256x2^10"]
    return walk("PYQ 2019: TLB reach in words",
                "GATE 2019: 64-bit VA, word-addressable, 8 kB pages, 4 B words, 128 TLB entries. Max distinct virtual addresses translated without a miss?",
                givens, work, caps, notes)


def pyq_it2007():
    disc = 99 ** 2 + 4 * 300 * 2
    p = (-99 + math.sqrt(disc)) / 600
    givens = [["quantity", "value"],
              ["memory access", "1 unit"],
              ["fault service", "100 units"],
              ["dirty extra", "300 units"],
              ["P(dirty|fault)", "p (same p)"],
              ["measured EMAT", "3 units"]]
    work = [["step", "working", "result"],
            ["EMAT model", "1-p+100p", "+300p^2"],
            ["expand", "1+99p", "+300p^2"],
            ["set=3", "300p^2+99p-2", "=0"],
            ["root", "(-99+sqrt", "12201)/600"],
            ["p", f"{p:.4f}", "1 in 52"],
            ["answer", "closest opt", "0.0194"]]
    caps = [
        "GATE IT 2007: demand paging; fault service 100 units, dirty-page replacement costs 300 extra units, memory access 1 unit. Fault probability is p AND, given a fault, the page is dirty with probability p too. Measured average access time is 3 units. Find p.",
        "EMAT = (1-p) x 1 + p x (100 + p x 300): the fault path costs 100, plus 300 more with probability p (the dirty share is p of the faults).",
        "Expand: EMAT = 1 - p + 100p + 300p^2 = 1 + 99p + 300p^2.",
        "Set equal to the measured 3: 300p^2 + 99p - 2 = 0. A quadratic, because p appears twice.",
        "Root in [0,1]: p = (-99 + sqrt(99^2 + 4 x 300 x 2)) / 600 = (-99 + sqrt(12201)) / 600 ≈ 0.0191.",
        "About one fault in 52 accesses. Note: the option printed as 0.194 in the paper is a decimal misprint of 0.0194; the derived root is ≈ 0.019 and 0.194 is the closest option (recorded in the errata).",
        "Shortcut: when the same p weights two nested events you get p^2 — expect a quadratic and take the root in [0,1].",
        "IT 2007 answer: p ≈ 0.019 (closest printed option 0.194, a known misprint of 0.0194).",
    ]
    notes = ["(1-p)+p(100+p*300)", "1+99p+300p^2", "300p^2+99p-2=0", "sqrt(12201)",
             "p ≈ 0.0191", "1 in 52", "expect p^2", "answer ≈ 0.019"]
    return walk("PYQ IT-2007: solving a quadratic for the fault rate",
                "GATE IT 2007: access 1 unit, fault 100, dirty extra 300 with P(dirty|fault)=p, measured EMAT 3. Find p.",
                givens, work, caps, notes)


def pyq_2026_2():
    size = tlb_size_bytes(256, 4096, 36, 30, asid_bits=4)
    givens = [["quantity", "value"],
              ["TLB reach", "1 MB"],
              ["page size", "4 KB"],
              ["virtual space", "64 GB"],
              ["physical space", "1 GB"],
              ["entry fields", "4b id+VPN+frame+2b"]]
    work = [["step", "working", "result"],
            ["entries", "2^20 / 2^12", "256"],
            ["VPN bits", "log2(64G)-12", "24 b"],
            ["frame bits", "log2(1G)-12", "18 b"],
            ["entry bits", "4+24+18+2", "48 b"],
            ["entry bytes", "48 / 8", "6 B"],
            ["TLB size", "256 x 6", f"{size} B"]]
    caps = [
        "GATE 2026: TLB reach 1 MB, pages 4 KB, virtual space 64 GB, physical space 1 GB. Each entry stores a 4-bit process id, the page number, the frame number and a 2-bit control field. Size of the TLB in bytes?",
        "Entries = reach / page size = 2^20 / 2^12 = 2^8 = 256.",
        "Page number = VPN bits = log2(64 GB) - log2(4 KB) = 36 - 12 = 24 bits.",
        "Frame number = log2(1 GB) - 12 = 30 - 12 = 18 bits.",
        "Entry = 4 (ASID) + 24 (VPN) + 18 (frame) + 2 (control) = 48 bits = 6 bytes.",
        "Total TLB storage = 256 x 6 = 1536 bytes. The ASID is part of the entry but NOT part of the VPN tag — different questions count different fields.",
        "Shortcut: size = entries x (asid + vpn + frame + control) / 8, with vpn = VA bits - offset and frame = PA bits - offset.",
        "GATE 2026 answer: 1536 bytes.",
    ]
    notes = ["entries 256", "VPN 24 b", "frame 18 b", "48 b/entry", "6 B/entry",
             "256 x 6", "asid not in tag", "answer 1536 B"]
    return walk("PYQ 2026-2: TLB storage with ASIDs",
                "GATE 2026: reach 1 MB, 4 KB pages, 64 GB VA, 1 GB PA, entries hold 4b id + VPN + frame + 2b control. TLB size in bytes?",
                givens, work, caps, notes)


# ── Cache vs TLB: the possible and impossible paths ───────────────────────────
def cache_order():
    def build(W):
        wide = W > 400
        els = [
            B("va", 20 if wide else 10, 60, 90, 40, "VA", "accent", "accent", True, 12),
            B("tlb", 150 if wide else 120, 60, 90, 40, "TLB", "ink", "none", True, 12),
            B("pt", 150 if wide else 120, 150, 90, 40, "page table", "muted", "none", False, 11),
            B("cache", 300 if wide else 230, 60, 100, 40, "cache (phys)", "muted", "none", False, 11),
            B("mem", 300 if wide else 230, 150, 100, 40, "memory", "muted", "none", False, 11),
            B("disk", 300 if wide else 120, 240, 100, 40, "disk (fault)", "muted", "none", False, 11),
            AR("a1", "va", "tlb"),
            AR("a2", "tlb", "cache", "hit", "success"),
            AR("a3", "tlb", "pt", "miss", "warning"),
            AR("a4", "pt", "cache", "present", "success"),
            AR("a5", "pt", "disk", "fault", "danger"),
            AR("a6", "cache", "mem", "cache miss", "muted", False, -0.3),  # its word on the open right side
            T("note", W / 2, 330 if wide else 320, "", 13 if wide else 11, anchor="middle"),
            T("imp", 460 if wide else 10, 160 if wide else 352, "", 12 if wide else 11, tone="danger"),
        ]
        return {"title": "TLB first, then cache: which event sequences can never happen?",
                "height": 380 if wide else 400,
                "intro": "A physically addressed cache sits AFTER the TLB. Walk one reference through TLB -> page table -> cache -> memory, and see why a page-table miss plus a cache hit is impossible (GATE 2022, 2026).",
                "elements": els, "steps": [
                    {"caption": "Every reference starts at the TLB, searched in parallel on the VPN. A physically addressed cache can only be searched AFTER translation, so the order is forced: TLB first, then cache.",
                     "patches": [{"id": "a1", "set": {"tone": "accent"}}]},
                    {"caption": "TLB hit (green): the frame is known in one cycle, the physical address is formed, and the CACHE is still searched for the word — a TLB hit does not bypass the cache.",
                     "patches": [{"id": "a2", "set": {"tone": "success"}}, {"id": "tlb", "set": {"tone": "success", "fill": "success"}}]},
                    {"caption": "TLB miss: the page table in memory is consulted. If the PTE says present, the translation is filled into the TLB and the cache is searched as usual — 'TLB miss + page-table hit + cache hit' IS possible (option A of GATE 2022).",
                     "patches": [{"id": "a3", "set": {"tone": "warning"}}, {"id": "a4", "set": {"tone": "success"}}, {"id": "tlb", "set": {"tone": "danger", "fill": "danger", "label": "TLB: miss"}}]},
                    {"caption": "Page-table MISS means the page is not in memory at all (red, to disk). But when a page is evicted from memory its cache blocks are marked invalid — so its words cannot be in the cache. Therefore 'page-table miss + cache hit' is IMPOSSIBLE (rules out B and C).",
                     "patches": [{"id": "a5", "set": {"tone": "danger"}}, {"id": "imp", "set": {"text": "PT miss + cache hit: impossible"}}]},
                    {"caption": "The possible cold path: TLB miss -> page-table hit -> cache miss -> memory (option D possible): the translation was not cached but the page is present and simply not cached.",
                     "patches": [{"id": "a6", "set": {"tone": "warning"}}, {"id": "cache", "set": {"tone": "warning", "fill": "warning"}}, {"id": "note", "set": {"text": "cold path: all miss, word from memory"}}]},
                    {"caption": "Also impossible: 'TLB hit + page-table miss' — a TLB entry only holds a translation that was valid when loaded, and a page-table miss means the page is not in memory; the two contradict each other. GATE 2026-1's true statements rely on exactly this.",
                     "patches": [{"id": "imp", "set": {"text": "TLB hit + PT miss: contradiction"}}]},
                    {"caption": "Note the TLB is searched on EVERY reference, hit or miss — the associative compare runs on the VPN regardless of outcome. That is why even the all-miss cold path pays the TLB cycle.",
                     "patches": [{"id": "a1", "set": {"tone": "accent"}}, {"id": "note", "set": {"text": "TLB searched on every reference"}}]},
                    {"caption": "A virtually addressed cache could search in parallel with the TLB, but it must still check the TLB result for protection — so the TLB is never skipped, only parallelized. GATE only tests the physically addressed order.",
                     "patches": [{"id": "note", "set": {"text": "virtually addressed: parallel, still checks TLB"}}]},
                    {"caption": "Summary of what can never happen with a physically addressed cache and invalidation on eviction: (1) page-table miss + cache hit; (2) TLB hit + page-table miss. Everything else is possible. GATE 2022 answer: B and C never happen.",
                     "patches": [{"id": "note", "set": {"text": "never: PT miss+cache hit; TLB hit+PT miss", "weight": "bold", "tone": "success"}}]},
                ]}

    return responsive(build)


SCENES = {
    "os-mem-address-split": address_split,
    "os-mem-tlb-hit": tlb_hit,
    "os-mem-tlb-miss": tlb_miss,
    "os-mem-tlb-structure": tlb_structure,
    "os-mem-emat-branches": emat_branches,
    "os-mem-emat-fault": emat_fault,
    "os-mem-multilevel-walk": multilevel_walk,
    "os-mem-tlb-asid": tlb_asid,
    "os-mem-pyq-1999": pyq_1999,
    "os-mem-pyq-2000": pyq_2000,
    "os-mem-tlb-pyq-2003": pyq_2003,
    "os-mem-tlb-pyq-2004": pyq_2004,
    "os-mem-pyq-2006": pyq_2006,
    "os-mem-pyq-2011": pyq_2011,
    "os-mem-pyq-2014": pyq_2014,
    "os-mem-tlb-pyq-2015": pyq_2015,
    "os-mem-pyq-2018": pyq_2018,
    "os-mem-pyq-2019": pyq_2019,
    "os-mem-pyq-2020": pyq_2020,
    "os-mem-pyq-it2007": pyq_it2007,
    "os-mem-pyq-it2008": pyq_it2008,
    "os-mem-pyq-2026-2": pyq_2026_2,
    "os-mem-cache-order": cache_order,
}

if __name__ == "__main__":
    for name, fn in SCENES.items():
        print(save_viz(name, fn()))
