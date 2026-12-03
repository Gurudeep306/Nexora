"""Scenes for OS Chapter 5, Lesson 4 (the TLB and effective memory access time),
generated from memlib_04.

    python3 content/gate-notes/_checks/os/_viz_ch5_l04.py --write   # regenerate
    python3 content/gate-notes/_checks/os/_viz_ch5_l04.py           # check they are current
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from memlib_04 import (TLB, TLBEntry, emat_tlb, emat_fault as emat_pf,  # noqa: E402
                       emat_cache_tlb, tlb_tag_bits, split_va, va_fields, save_viz, fmt)
from _vizkit import responsive, num  # noqa: E402

# Shared numbers (our own worked examples, all re-derived by ch5_l04_tlb.py).
VA_BITS, PAGE_BITS = 32, 12            # 32-bit VA, 4 KB pages
VA = 0x12345678
PAGE_SIZE = 1 << PAGE_BITS


# ── 1. Splitting a virtual address ───────────────────────────────────────────
def address_split():
    vpn, off = split_va(VA, VA_BITS, PAGE_BITS)
    bits = format(VA, f"0{VA_BITS}b")
    _, _, two = va_fields(VA_BITS, PAGE_BITS, levels=2)

    def build(W):
        wide = W > 400
        cell = (W - 40) / VA_BITS if wide else (W - 20) / VA_BITS
        return {"title": "A virtual address splits into page number and offset",
                "height": 330 if wide else 400,
                "intro": f"A 32-bit virtual address 0x{VA:08X}, byte addressable, with 4 KB pages: the low 12 bits pick a byte inside the page (the offset), the high 20 bits pick the page (the VPN).",
                "elements": [
                    {"id": "b1", "type": "bits", "x": 20 if wide else 10, "y": 60, "bits": bits, "cell": num(cell)},
                    {"id": "t1", "type": "text", "x": 20 if wide else 10, "y": 40, "text": f"virtual address 0x{VA:08X} = {bits[:4]} {bits[4:8]} {bits[8:12]} {bits[12:16]} {bits[16:20]} {bits[20:24]} {bits[24:28]} {bits[28:]}", "size": 12 if wide else 10, "mono": True},
                    {"id": "lab-off", "type": "text", "x": 20 if wide else 10, "y": 110, "text": "", "size": 14, "weight": "bold"},
                    {"id": "lab-vpn", "type": "text", "x": 20 if wide else 10, "y": 136, "text": "", "size": 14, "weight": "bold"},
                    {"id": "b2", "type": "bits", "x": 20 if wide else 10, "y": 190, "bits": bits, "cell": num(cell)},
                    {"id": "t2", "type": "text", "x": 20 if wide else 10, "y": 170, "text": "same address for a two-level page table (10 | 10 | 12)", "size": 12 if wide else 10, "mono": True},
                    {"id": "note", "type": "text", "x": W / 2, "y": 280 if wide else 300, "text": "", "size": 14 if wide else 12, "anchor": "middle"},
                ],
                "steps": [
                    {"caption": f"The address in binary: {bits}. With 4 KB = 2^12 pages… bytes, the low 12 bits are the offset within the page: 0x{off:03X} = {off}.",
                     "patches": [{"id": "b1", "set": {"highlight": list(range(VA_BITS - PAGE_BITS, VA_BITS)), "below": ["offset"] + [""] * (VA_BITS - 1)}},
                                 {"id": "lab-off", "set": {"text": f"offset = low 12 bits = 0x{off:03X} (byte {off} inside the page)"}}]},
                    {"caption": f"The high 20 bits are the virtual page number: 0x{vpn:05X} = {vpn}. The MMU must translate THIS number into a physical frame; the offset passes through unchanged.",
                     "patches": [{"id": "b1", "set": {"highlight": list(range(0, VA_BITS - PAGE_BITS)), "below": ["VPN"] + [""] * (VA_BITS - 1)}},
                                 {"id": "lab-vpn", "set": {"text": f"VPN = high 20 bits = 0x{vpn:05X} = {vpn}  →  this is what the TLB caches"}}]},
                    {"caption": f"For a two-level page table the 20 VPN bits split evenly: top 10 bits index level 1 ({two[0]} bits), next 10 index level 2, low 12 stay the offset. Each level lives in memory, so a miss costs one memory access per level.",
                     "patches": [{"id": "b2", "set": {"highlight": list(range(0, 10)) + list(range(10, 20)) + list(range(20, 32)), "below": ["L1: 10b"] * 10 + ["L2: 10b"] * 10 + ["offset: 12b"] * 12}},
                                 {"id": "note", "set": {"text": "two-level split: 10 | 10 | 12 — a TLB miss walks BOTH levels in memory"}}]},
                ]}

    return responsive(build)


# ── 2. Address translation with a TLB hit ────────────────────────────────────
TLB_TIME, MEM_TIME, HIT = 10, 50, 0.9   # IT 2008 numbers


def tlb_hit():
    tlb = TLB([TLBEntry(v, v + 100) for v in (5, 9, 12, 33)])
    refs = [5, 9, 5, 12, 33, 9]
    rows = [["ref", "VPN", "TLB?", "frame", "mem accesses"]]

    def build(W):
        wide = W > 400
        els = [
            {"id": "va", "type": "box", "x": 20 if wide else 10, "y": 50, "w": 110, "h": 44, "label": "VA: VPN 5", "tone": "accent", "fill": "accent", "mono": True, "size": 13},
            {"id": "tlb", "type": "box", "x": 170 if wide else 140, "y": 50, "w": 120, "h": 44, "label": "TLB", "mono": True, "size": 13},
            {"id": "pt", "type": "box", "x": 170 if wide else 140, "y": 130, "w": 120, "h": 44, "label": "page table (memory)", "tone": "muted", "size": 12},
            {"id": "mem", "type": "box", "x": 330 if wide else 10, "y": 50 if wide else 130, "w": 130, "h": 44, "label": "main memory", "tone": "muted", "size": 12},
            {"id": "pa", "type": "box", "x": 500 if wide else 160, "y": 50, "w": 120 if wide else 170, "h": 44, "label": "PA", "tone": "success", "fill": "success", "mono": True, "size": 13},
            {"id": "a1", "type": "arrow", "from": "va", "to": "tlb", "label": "VPN"},
            {"id": "a2", "type": "arrow", "from": "tlb", "to": "mem", "label": "frame + offset", "tone": "success"},
            {"id": "a3", "type": "arrow", "from": "tlb", "to": "pt", "label": "miss", "tone": "muted", "dashed": True},
            {"id": "a4", "type": "arrow", "from": "mem", "to": "pa"},
            {"id": "tb", "type": "table", "x": 20 if wide else 10, "y": 220 if wide else 210, "cellW": 96 if wide else 64, "cellH": 26, "rows": [list(r) for r in rows], "header": True, "mono": True},
            {"id": "note", "type": "text", "x": W / 2, "y": 400 if wide else 400, "text": "", "anchor": "middle", "size": 14 if wide else 12},
        ]
        return {"title": "A TLB hit: one memory access instead of two", "height": 430,
                "intro": "Six references to four pages (VPNs 5, 9, 12, 33), all present in the TLB. Each reference: search the TLB, get the frame, add the offset, access memory once.",
                "elements": els, "steps": hit_steps(tlb, refs, rows)}

    return responsive(build)


def hit_steps(tlb, refs, rows):
    out, rows = [], [list(r) for r in rows]
    for k, vpn in enumerate(refs):
        e = tlb.lookup(vpn)
        assert e is not None
        rows.append([str(k + 1), str(vpn), "hit", str(e.frame), "1"])
        out.append({
            "caption": f"Reference {k + 1} to VPN {vpn}: the TLB is searched in parallel and entry VPN {vpn} → frame {e.frame} matches (a HIT). Physical address = frame {e.frame} with the same offset: only ONE main-memory access is needed. The page table in memory is not touched.",
            "patches": [
                {"id": "va", "set": {"label": f"VA: VPN {vpn}", "tone": "accent", "fill": "accent"}},
                {"id": "tlb", "set": {"label": f"TLB: hit (frame {e.frame})", "tone": "success", "fill": "success"}},
                {"id": "pt", "set": {"tone": "muted", "fill": "none"}},
                {"id": "mem", "set": {"tone": "accent", "fill": "accent", "label": f"memory: 1 access"}},
                {"id": "pa", "set": {"label": f"PA: frame {e.frame}"}},
                {"id": "a2", "set": {"tone": "success"}},
                {"id": "a3", "set": {"tone": "muted"}},
                {"id": "tb", "set": {"rows": [list(r) for r in rows], "highlight": [[k + 1, 2], [k + 1, 4]]}},
            ]})
    out.append({
        "caption": f"All {len(refs)} references hit. Without a TLB each would cost two memory accesses (one for the page table, one for the word): {2 * MEM_TIME} ns each. With the TLB (hit ratio 1 here) each costs TLB {TLB_TIME} ns + one access {MEM_TIME} ns = {TLB_TIME + MEM_TIME} ns. That is the entire point of the TLB.",
        "patches": [
            {"id": "tlb", "set": {"label": "TLB", "tone": "ink", "fill": "none"}},
            {"id": "mem", "set": {"label": "main memory", "tone": "muted", "fill": "none"}},
            {"id": "note", "set": {"text": f"hit: {TLB_TIME} + {MEM_TIME} = {TLB_TIME + MEM_TIME} ns per access, vs {2 * MEM_TIME} ns without a TLB"}},
        ]})
    return out


# ── 3. A TLB miss: walk the page table, then fill the TLB ────────────────────
def tlb_miss():
    emat_hit = emat_tlb(TLB_TIME, MEM_TIME, 1.0)
    emat_mix = emat_tlb(TLB_TIME, MEM_TIME, HIT)
    no_tlb = 2 * MEM_TIME

    def build(W):
        wide = W > 400
        els = [
            {"id": "va", "type": "box", "x": 20 if wide else 10, "y": 50, "w": 110, "h": 44, "label": "VA: VPN 7", "tone": "accent", "fill": "accent", "mono": True, "size": 13},
            {"id": "tlb", "type": "box", "x": 170 if wide else 140, "y": 50, "w": 120, "h": 44, "label": "TLB: empty", "mono": True, "size": 13},
            {"id": "pt", "type": "box", "x": 170 if wide else 140, "y": 130, "w": 120, "h": 44, "label": "page table (memory)", "tone": "muted", "size": 12},
            {"id": "mem", "type": "box", "x": 330 if wide else 10, "y": 50 if wide else 130, "w": 130, "h": 44, "label": "main memory", "tone": "muted", "size": 12},
            {"id": "pa", "type": "box", "x": 500 if wide else 160, "y": 50, "w": 120 if wide else 170, "h": 44, "label": "PA", "tone": "muted", "mono": True, "size": 13},
            {"id": "a1", "type": "arrow", "from": "va", "to": "tlb", "label": "VPN"},
            {"id": "a2", "type": "arrow", "from": "tlb", "to": "mem", "label": "frame + offset", "tone": "muted"},
            {"id": "a3", "type": "arrow", "from": "tlb", "to": "pt", "label": "miss", "tone": "danger"},
            {"id": "a4", "type": "arrow", "from": "pt", "to": "tlb", "label": "fill TLB", "tone": "warning"},
            {"id": "a5", "type": "arrow", "from": "mem", "to": "pa"},
            {"id": "note", "type": "text", "x": W / 2, "y": 220 if wide else 210, "text": "", "anchor": "middle", "size": 14 if wide else 12},
            {"id": "ch", "type": "chart", "x": 20 if wide else 10, "y": 260 if wide else 250, "w": W - 40 if wide else W - 20, "h": 150, "bars": [{"label": "no TLB", "value": no_tlb, "tone": "danger"}, {"label": "TLB, all hit", "value": emat_hit, "tone": "success"}, {"label": f"TLB, hit {HIT}", "value": emat_mix, "tone": "accent"}], "max": no_tlb, "unit": " ns", "label": "EMAT per memory access"},
        ]
        return {"title": "A TLB miss costs one extra memory access — and fills the TLB",
                "height": 430,
                "intro": f"A reference to VPN 7 when the TLB is empty. TLB lookup {TLB_TIME} ns, memory access {MEM_TIME} ns. First the miss path, then the same page again: now it hits.",
                "elements": els, "steps": [
                    {"caption": "The CPU issues a virtual address with VPN 7. The TLB is searched in parallel on all entries: no match — a MISS (red). The translation is not lost; it has to be fetched the slow way.",
                     "patches": [{"id": "tlb", "set": {"label": "TLB: MISS", "tone": "danger", "fill": "danger"}}, {"id": "a3", "set": {"tone": "danger", "label": "miss"}}]},
                    {"caption": f"Miss path: read the page-table entry from main memory — that is memory access 1 ({MEM_TIME} ns). The page table always lives in memory; only the TLB is fast.",
                     "patches": [{"id": "pt", "set": {"tone": "warning", "fill": "warning", "label": "page table: access 1"}}, {"id": "a3", "set": {"label": "read PTE (access 1)"}}]},
                    {"caption": f"The kernel/hardware copies VPN 7 → frame 107 into the TLB (the fill). From now on this page translates without touching the page table.",
                     "patches": [{"id": "tlb", "set": {"label": "TLB: fill 7→107", "tone": "warning", "fill": "warning"}}, {"id": "a4", "set": {"tone": "warning", "label": "fill TLB"}}]},
                    {"caption": f"Then the actual word is read from memory — access 2 ({MEM_TIME} ns) — and the physical address is frame 107 + the same offset. Total for the miss: {TLB_TIME} (TLB) + {MEM_TIME} (PTE) + {MEM_TIME} (word) = {TLB_TIME + 2 * MEM_TIME} ns.",
                     "patches": [{"id": "mem", "set": {"tone": "accent", "fill": "accent", "label": "memory: access 2"}}, {"id": "pa", "set": {"label": "PA: frame 107", "tone": "accent", "fill": "accent"}}, {"id": "a2", "set": {"tone": "accent"}}, {"id": "note", "set": {"text": f"miss cost = {TLB_TIME} + {2 * MEM_TIME} = {TLB_TIME + 2 * MEM_TIME} ns"}}]},
                    {"caption": f"The next reference to VPN 7 HITS: {TLB_TIME} + {MEM_TIME} = {TLB_TIME + MEM_TIME} ns. This is why the hit ratio matters more than the miss cost: a few misses are fine, a low hit ratio is not.",
                     "patches": [{"id": "va", "set": {"label": "VA: VPN 7 again"}}, {"id": "tlb", "set": {"label": "TLB: HIT (frame 107)", "tone": "success", "fill": "success"}}, {"id": "pt", "set": {"tone": "muted", "fill": "none", "label": "page table (memory)"}}, {"id": "a3", "set": {"tone": "muted"}}, {"id": "a4", "set": {"tone": "muted"}}, {"id": "note", "set": {"text": f"hit cost = {TLB_TIME} + {MEM_TIME} = {TLB_TIME + MEM_TIME} ns — half the miss cost"}}]},
                    {"caption": f"Effective access time with hit ratio h = {HIT}: h·({TLB_TIME}+{MEM_TIME}) + (1−h)·({TLB_TIME}+{2 * MEM_TIME}) = {fmt(emat_mix)} ns, against {no_tlb} ns with no TLB at all and {emat_hit} ns if every access hit. The TLB more than halves the average even with 10 % misses.",
                     "patches": [{"id": "note", "set": {"text": f"EMAT = 0.9·{TLB_TIME + MEM_TIME} + 0.1·{TLB_TIME + 2 * MEM_TIME} = {fmt(emat_mix)} ns (no TLB: {no_tlb} ns)"}}]},
                ]}

    return responsive(build)


# ── 4. TLB internals: entries, tags, parallel search, set-associativity ──────
def tlb_structure():
    tag = tlb_tag_bits(32, 12, 128, ways=4)  # 15
    entries = [TLBEntry(v, v + 200, asid=1) for v in (0x00, 0x15, 0x2A, 0x3F)]
    rows = [["valid", "asid", "tag (15b)", "VPN", "frame"]] + [
        ["1", "1", f"0x{e.vpn >> 5:04X}", f"0x{e.vpn:05X}", str(e.frame)] for e in entries]

    def build(W):
        wide = W > 400
        els = [
            {"id": "tb", "type": "table", "x": 20 if wide else 10, "y": 60, "cellW": 108 if wide else 64, "cellH": 26, "rows": [list(r) for r in rows], "header": True, "mono": True},
            {"id": "q", "type": "text", "x": 20 if wide else 10, "y": 40, "text": "incoming VPN 0x2A…  (index = low 5 bits of VPN = set 10)", "size": 13 if wide else 11, "mono": True},
            {"id": "note", "type": "text", "x": W / 2, "y": 240 if wide else 250, "text": "", "anchor": "middle", "size": 14 if wide else 12},
            {"id": "calc", "type": "table", "x": 20 if wide else 10, "y": 280 if wide else 300, "cellW": (W - 40) / 2 if wide else (W - 20) / 2, "cellH": 26, "rows": [["quantity", "value"], ["page size 4 KB", "offset 12 b"], ["VPN bits = 32 − 12", "20 b"], ["TLB 128 entries, 4-way", "32 sets → index 5 b"], ["tag = 20 − 5", f"{tag} b"]], "header": True, "mono": True},
        ]
        return {"title": "Inside the TLB: tags, sets and a parallel search",
                "height": 420 if wide else 470,
                "intro": "A 4-way set-associative TLB with 128 entries. An incoming VPN is split into a 5-bit set index and a 15-bit tag; all 4 ways of the set are compared at once.",
                "elements": els, "steps": [
                    {"caption": "Each TLB entry holds: a valid bit, an ASID (process id), the tag, the full VPN (for verification) and the frame. The dirty bit (not shown) records whether the page was written to.",
                     "patches": [{"id": "tb", "set": {"rows": [list(r) for r in rows]}}]},
                    {"caption": "The incoming VPN 0x2A0 = 0b…00101010. Low 5 bits = 01010 = set 10. The remaining high bits are the tag that must match: 0x2A0 >> 5 = 0x15.",
                     "patches": [{"id": "q", "set": {"text": "incoming VPN 0x02A0 → set index = low 5 bits = 10, tag = 0x15"}}, {"id": "tb", "set": {"highlight": [[3, 2], [3, 3]]}}]},
                    {"caption": "Associative search: the hardware compares the tag against ALL valid entries of set 10 in ONE cycle, in parallel — not one by one. That is why the TLB is called a fully associative (content-addressable) memory within each set.",
                     "patches": [{"id": "tb", "set": {"highlight": [[1, 2], [2, 2], [3, 2], [4, 2]]}}]},
                    {"caption": "Match: entry with VPN 0x2A0 has tag 0x15 → HIT, frame 0x2A0+200 returned. A lookup is O(1) in the number of entries because the comparison is parallel, which is exactly what makes a TLB practical at all.",
                     "patches": [{"id": "tb", "set": {"highlight": [[3, 0], [3, 2], [3, 4]], "rows": [list(r) for r in rows]}}, {"id": "note", "set": {"text": "HIT: VPN 0x02A0 → frame 712, one TLB cycle, no memory access for translation"}}]},
                    {"caption": f"Tag size: page 4 KB → offset 12 bits, so VPN has 32 − 12 = 20 bits. 128 entries in 4 ways → 32 sets → 5 index bits. Tag = 20 − 5 = {tag} bits. That is the minimum tag the entry must store (GATE 2006, 2015).",
                     "patches": [{"id": "note", "set": {"text": f"tag = VPN bits − index bits = 20 − 5 = {tag} bits"}}, {"id": "calc", "set": {"highlight": [[5, 1]]}}]},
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
            {"id": "root", "type": "box", "x": 20 if wide else 10, "y": 50, "w": 150, "h": 46, "label": "memory reference", "tone": "ink", "size": 13},
            {"id": "hit", "type": "box", "x": 220 if wide else 150, "y": 40, "w": 170, "h": 46, "label": f"TLB hit (p = {h})", "tone": "success", "size": 13},
            {"id": "miss", "type": "box", "x": 220 if wide else 150, "y": 120, "w": 170, "h": 46, "label": f"TLB miss (p = {1 - h})", "tone": "danger", "size": 13},
            {"id": "ah", "type": "arrow", "from": "root", "to": "hit"},
            {"id": "am", "type": "arrow", "from": "root", "to": "miss"},
            {"id": "ch", "type": "t1", "x": 20, "y": 0, "w": 1, "h": 1, "hidden": True},
            {"id": "cost-hit", "type": "text", "x": 410 if wide else 10, "y": 52 if wide else 40, "text": "", "size": 13 if wide else 11, "mono": True},
            {"id": "cost-miss", "type": "text", "x": 410 if wide else 10, "y": 132 if wide else 120, "text": "", "size": 13 if wide else 11, "mono": True},
            {"id": "chart", "type": "chart", "x": 20 if wide else 10, "y": 200 if wide else 190, "w": W - 40 if wide else W - 20, "h": 140, "bars": [{"label": f"hit path ({tlb_t}+{mem_t})", "value": hit_cost, "tone": "success"}, {"label": f"miss path ({tlb_t}+{2 * mem_t})", "value": miss_cost, "tone": "danger"}, {"label": "EMAT", "value": emat, "tone": "accent"}], "max": miss_cost, "unit": " ms", "label": "cost per branch"},
            {"id": "note", "type": "text", "x": W / 2, "y": 370 if wide else 360, "text": "", "anchor": "middle", "size": 14 if wide else 12},
        ]
        els = [e for e in els if e["id"] != "ch"]
        return {"title": "EMAT with a TLB: two branches, one weighted average",
                "height": 400,
                "intro": f"Paging hardware with a TLB: searching the TLB takes {tlb_t} ms, accessing physical memory takes {mem_t} ms, TLB hit ratio {h}. Every reference takes exactly one of two paths.",
                "elements": els, "steps": [
                    {"caption": f"Every memory reference starts with a TLB search ({tlb_t} ms). With probability {h} the VPN is found: the physical frame is known at once.",
                     "patches": [{"id": "hit", "set": {"tone": "success", "fill": "success"}}, {"id": "ah", "set": {"tone": "success"}}]},
                    {"caption": f"Hit path: TLB {tlb_t} ms + one memory access for the word {mem_t} ms = {hit_cost} ms. The page table is NOT read.",
                     "patches": [{"id": "cost-hit", "set": {"text": f"{tlb_t} + {mem_t} = {hit_cost} ms"}}, {"id": "chart", "set": {"bars": [{"label": f"hit path", "value": hit_cost, "tone": "success"}, {"label": "miss path", "value": 0}, {"label": "EMAT", "value": 0}]}}]},
                    {"caption": f"With probability {1 - h} the TLB misses: the page-table entry must be read from memory (access 1, {mem_t} ms), then the word itself (access 2, {mem_t} ms).",
                     "patches": [{"id": "miss", "set": {"tone": "danger", "fill": "danger"}}, {"id": "am", "set": {"tone": "danger"}}, {"id": "cost-miss", "set": {"text": f"{tlb_t} + {mem_t} + {mem_t} = {miss_cost} ms"}}]},
                    {"caption": f"EMAT = h × hit path + (1−h) × miss path = {h}·{hit_cost} + {1 - h}·{miss_cost} = {fmt(h * hit_cost)} + {fmt((1 - h) * miss_cost)} = {fmt(emat)} ms. The miss costs almost twice as much, so the hit ratio dominates the average.",
                     "patches": [{"id": "chart", "set": {"bars": [{"label": "hit path", "value": hit_cost, "tone": "success"}, {"label": "miss path", "value": miss_cost, "tone": "danger"}, {"label": "EMAT", "value": emat, "tone": "accent"}]}},
                                 {"id": "note", "set": {"text": f"EMAT = 0.6·{hit_cost} + 0.4·{miss_cost} = {fmt(emat)} ms"}}]},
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
        els = [
            {"id": "chart", "type": "chart", "x": 20 if wide else 10, "y": 60, "w": W - 40 if wide else W - 20, "h": 150, "bars": [{"label": "no fault (1−p)·20", "value": base, "tone": "success"}, {"label": "fault p·10 ms", "value": add, "tone": "danger"}, {"label": "EMAT", "value": emat, "tone": "accent"}], "max": fault * p + 10, "unit": " ns", "label": "effective memory access time"},
            {"id": "note", "type": "text", "x": W / 2, "y": 250 if wide else 240, "text": "", "anchor": "middle", "size": 14 if wide else 12},
            {"id": "expl", "type": "text", "x": W / 2, "y": 290 if wide else 280, "text": "", "anchor": "middle", "size": 13 if wide else 11, "mono": True},
        ]
        return {"title": "Page faults: rare, but they dominate the average",
                "height": 330,
                "intro": f"Average memory access {mem} ns; a page fault costs {fault:,} ns (10 ms) and happens once in every 10^6 accesses (p = 10^-6).",
                "elements": els, "steps": [
                    {"caption": f"With probability 1 − p = 0.999999 the page is in memory and the access costs {mem} ns. Contribution: (1−p)·{mem} = {fmt(base)} ns.",
                     "patches": [{"id": "chart", "set": {"bars": [{"label": "no fault", "value": base, "tone": "success"}, {"label": "fault", "value": 0}, {"label": "EMAT", "value": 0}]}}]},
                    {"caption": f"With probability p = 10^-6 the access faults and costs {fault:,} ns. Contribution: p·{fault:,} = {fmt(add)} ns — as large as the normal path despite being a million times rarer. This is the trap: intuition says 'ignore it', arithmetic says it doubles the average.",
                     "patches": [{"id": "chart", "set": {"bars": [{"label": "no fault", "value": base, "tone": "success"}, {"label": "fault", "value": add, "tone": "danger"}, {"label": "EMAT", "value": 0}]}},
                                 {"id": "note", "set": {"text": f"fault share = {fmt(add)} ns of {fmt(emat)} ns total — half the average!"}}]},
                    {"caption": f"EMAT = (1−p)·{mem} + p·{fault:,} = {fmt(base)} + {fmt(add)} = {fmt(emat)} ≈ 30 ns. A '99.9999 % hit ratio' is NOT good enough when the miss costs 10 ms: the effective time is 50 % worse than the raw 20 ns. (GATE 2011; same idea in GATE 2000 with a 99.99 % ratio giving 1.9999 µs instead of 1 µs.)",
                     "patches": [{"id": "chart", "set": {"bars": [{"label": "no fault", "value": base, "tone": "success"}, {"label": "fault", "value": add, "tone": "danger"}, {"label": "EMAT", "value": emat, "tone": "accent"}]}},
                                 {"id": "expl", "set": {"text": f"EMAT = (1−{p:g})·{mem} + {p:g}·{fault:,} ≈ {fmt(emat)} ns"}}]},
                ]}

    return responsive(build)


# ── 7. Two-level page table walk with the TLB (GATE 2003 numbers) ────────────
def multilevel_walk():
    tlb_t, cache_t, mem_t = 1, 1, 10
    tlb_hit, cache_hit = 0.96, 0.90
    emat = emat_cache_tlb(tlb_t, cache_t, mem_t, tlb_hit, cache_hit, levels=2)
    va = 0x00403ABC
    l1, l2, off = (va >> 22) & 0x3FF, (va >> 12) & 0x3FF, va & 0xFFF

    def build(W):
        wide = W > 400
        els = [
            {"id": "va", "type": "box", "x": 20 if wide else 10, "y": 46, "w": 130, "h": 42, "label": "VA 0x00403ABC", "tone": "accent", "fill": "accent", "mono": True, "size": 12},
            {"id": "split", "type": "text", "x": 20 if wide else 10, "y": 100, "text": "", "size": 12 if wide else 10, "mono": True},
            {"id": "tlb", "type": "box", "x": 180 if wide else 160, "y": 46, "w": 110, "h": 42, "label": "TLB", "mono": True, "size": 13},
            {"id": "l1t", "type": "box", "x": 180 if wide else 160, "y": 120, "w": 110, "h": 42, "label": "level-1 table", "tone": "muted", "size": 12},
            {"id": "l2t", "type": "box", "x": 180 if wide else 160, "y": 194, "w": 110, "h": 42, "label": "level-2 table", "tone": "muted", "size": 12},
            {"id": "mem", "type": "box", "x": 320 if wide else 10, "y": 46 if wide else 120, "w": 120, "h": 42, "label": "main memory", "tone": "muted", "size": 12},
            {"id": "cache", "type": "box", "x": 320 if wide else 10, "y": 120 if wide else 46, "w": 120, "h": 42, "label": "cache (phys.)", "tone": "muted", "size": 12},
            {"id": "pa", "type": "box", "x": 470 if wide else 160, "y": 46, "w": 150 if wide else 170, "h": 42, "label": "PA / word", "tone": "muted", "mono": True, "size": 12},
            {"id": "a1", "type": "arrow", "from": "va", "to": "tlb"},
            {"id": "a2", "type": "arrow", "from": "tlb", "to": "l1t", "label": "miss", "tone": "danger"},
            {"id": "a3", "type": "arrow", "from": "l1t", "to": "l2t", "label": "access 1"},
            {"id": "a4", "type": "arrow", "from": "l2t", "to": "mem", "label": "access 2"},
            {"id": "a5", "type": "arrow", "from": "mem", "to": "pa"},
            {"id": "a6", "type": "arrow", "from": "tlb", "to": "mem", "label": "hit: frame", "tone": "muted"},
            {"id": "note", "type": "text", "x": W / 2, "y": 300 if wide else 300, "text": "", "anchor": "middle", "size": 13 if wide else 11},
        ]
        return {"title": "Two-level page tables + TLB + cache: counting every access",
                "height": 340,
                "intro": f"32-bit VA split 10 | 10 | 12, both page-table levels in memory. TLB hit {tlb_hit}, cache hit {cache_hit}; TLB {tlb_t} ns, cache {cache_t} ns, memory {mem_t} ns. VA 0x{va:08X} = L1 {l1}, L2 {l2}, offset 0x{off:03X}.",
                "elements": els, "steps": [
                    {"caption": f"The address 0x{va:08X} splits as L1 index {l1} (10 bits), L2 index {l2} (10 bits), offset 0x{off:03X} (12 bits). First the TLB is searched ({tlb_t} ns): with probability {tlb_hit} it holds the frame.",
                     "patches": [{"id": "split", "set": {"text": f"L1 = {l1}, L2 = {l2}, offset = 0x{off:03X}"}}]},
                    {"caption": f"TLB hit (96 %): translation done in {tlb_t} ns. Then the DATA: the cache is physically addressed, so it is searched with the physical address — hit with probability {cache_hit} ({cache_t} ns), else main memory ({mem_t} ns). Expected data time = 0.9·{cache_t} + 0.1·{mem_t} = 1.9 ns.",
                     "patches": [{"id": "tlb", "set": {"label": "TLB: hit", "tone": "success", "fill": "success"}}, {"id": "a6", "set": {"tone": "success"}}, {"id": "cache", "set": {"tone": "accent", "fill": "accent"}}, {"id": "note", "set": {"text": "hit: 1 ns TLB + data (0.9·1 + 0.1·10 = 1.9 ns)"}}]},
                    {"caption": f"TLB miss (4 %): the level-1 table is in memory — access 1 ({mem_t} ns) fetches the level-2 table's address; access 2 ({mem_t} ns) fetches the PTE with the frame. Translation alone: {tlb_t} + 2·{mem_t} = {tlb_t + 2 * mem_t} ns, then the data as before (1.9 ns).",
                     "patches": [{"id": "tlb", "set": {"label": "TLB: miss", "tone": "danger", "fill": "danger"}}, {"id": "a2", "set": {"tone": "danger"}}, {"id": "l1t", "set": {"tone": "warning", "fill": "warning"}}, {"id": "a3", "set": {"tone": "warning"}}, {"id": "l2t", "set": {"tone": "warning", "fill": "warning"}}, {"id": "a4", "set": {"tone": "warning"}}, {"id": "note", "set": {"text": f"miss: {tlb_t} + 2·{mem_t} = {tlb_t + 2 * mem_t} ns translation + 1.9 ns data"}}]},
                    {"caption": f"EMAT = 0.96·(1 + 1.9) + 0.04·(1 + 20 + 1.9) = {fmt(0.96 * 2.9)} + {fmt(0.04 * 22.9)} = {fmt(emat)} ns ≈ 4 ns. Multilevel tables make misses expensive (one memory access per level), which is exactly why the TLB exists. (GATE 2003.)",
                     "patches": [{"id": "note", "set": {"text": f"EMAT = 0.96·2.9 + 0.04·22.9 = {fmt(emat)} ns ≈ 4 ns"}}]},
                ]}

    return responsive(build)


# ── 8. Context switch: flush the TLB, or tag it with ASIDs ────────────────────
def tlb_asid():
    rows = [["valid", "ASID", "VPN", "frame"],
            ["1", "1", "5", "105"], ["1", "1", "9", "109"],
            ["1", "2", "5", "205"], ["1", "2", "7", "207"]]

    def build(W):
        wide = W > 400
        els = [
            {"id": "tb", "type": "table", "x": 20 if wide else 10, "y": 70, "cellW": 120 if wide else 78, "cellH": 26, "rows": [list(r) for r in rows], "header": True, "mono": True},
            {"id": "note", "type": "text", "x": W / 2, "y": 240 if wide else 250, "text": "", "anchor": "middle", "size": 14 if wide else 12},
            {"id": "p", "type": "box", "x": 20 if wide else 10, "y": 40, "w": 150, "h": 40, "label": "running: process 1", "tone": "accent", "fill": "accent", "size": 13},
            {"id": "mode", "type": "text", "x": 200 if wide else 180, "y": 60, "text": "TLB WITH ASIDs", "size": 13 if wide else 11, "weight": "bold"},
        ]
        return {"title": "Context switch: flush the TLB — or use ASIDs",
                "height": 300,
                "intro": "Two processes, each with VPN 5 mapped to a DIFFERENT frame (105 vs 205). Without ASIDs the whole TLB must be flushed on every context switch; with ASIDs both mappings coexist.",
                "elements": els, "steps": [
                    {"caption": "Process 1 runs; its pages 5 and 9 are in the TLB (frames 105, 109). Process 2's pages 5 and 7 are also cached (frames 205, 207). Note both processes use VPN 5 — with different frames.",
                     "patches": [{"id": "tb", "set": {"highlight": [[1, 2], [2, 2]]}}]},
                    {"caption": "A context switch to process 2 happens. Each entry is matched against the CURRENT ASID: process 2's reference to VPN 5 matches only the ASID-2 entry (frame 205), never process 1's frame 105. Correct translation with no flush.",
                     "patches": [{"id": "p", "set": {"label": "running: process 2"}}, {"id": "tb", "set": {"highlight": [[3, 1], [3, 2], [4, 2]]}}, {"id": "note", "set": {"text": "ASID 2 + VPN 5 → frame 205 (not 105): ASIDs keep processes apart"}}]},
                    {"caption": "Without ASIDs (older hardware), the OS must FLUSH the TLB on every context switch: all valid bits go to 0, and the new process pays a cold-start run of misses until its working set is cached again.",
                     "patches": [{"id": "mode", "set": {"text": "TLB WITHOUT ASIDs → FLUSH"}}, {"id": "tb", "set": {"rows": [["valid", "ASID", "VPN", "frame"], ["0", "—", "—", "—"], ["0", "—", "—", "—"], ["0", "—", "—", "—"], ["0", "—", "—", "—"]], "highlight": []}}, {"id": "note", "set": {"text": "flush: every entry invalidated; the next process starts with 0 % hit ratio"}}]},
                    {"caption": "Rule of thumb for GATE: a context switch does NOT necessarily save or flush the TLB — it need not be saved (the OS can just flush it), and with ASIDs it need not even be flushed. What must be saved is the CPU state (registers, PC); the TLB is a cache, refillable at will.",
                     "patches": [{"id": "note", "set": {"text": "TLB = cache: never saved on a context switch; flushed unless ASIDs are used"}}]},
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
}

if __name__ == "__main__":
    for name, fn in SCENES.items():
        print(save_viz(name, fn()))
