"""Scenes for OS Chapter 5, Lesson 3 (paging), generated from memlib_03.

    python3 content/gate-notes/_checks/os/_viz_ch5_l03.py --write   # regenerate
    python3 content/gate-notes/_checks/os/_viz_ch5_l03.py           # check they are current
"""
import sys
import pathlib

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from memlib_03 import (log2i, split, join, split_bits, binstr, table_entries,  # noqa: E402
                       table_bytes, frame_number_bits, pte_spare_bits, internal_frag,
                       make_table, PTE, save_viz)
from _vizkit import responsive, num  # noqa: E402

# The lesson's running example: 16-bit virtual addresses, 1 KB pages,
# page table of 8 entries based at 0x4000, pages mapped to frames.
VA_BITS, PAGE = 16, 1024
PTBR = 0x4000
MAPPING = {0: 5, 1: 2, 2: 7, 3: 0, 4: 3, 5: 1, 6: 6, 7: 4}
PT = make_table(PTBR, MAPPING, npages=8, pte_size=8)
VA_EX = 5900  # page 5, offset 780 -> frame 1 -> PA 1804


# ── 1. Splitting a virtual address ───────────────────────────────────────────
def split_address():
    page, off, pbits, obits = split_bits(VA_EX, VA_BITS, PAGE)
    bits = binstr(VA_EX, VA_BITS)

    def build(W):
        wide = W > 400
        cell = 34 if wide else 17
        x = (W - cell * VA_BITS) / 2
        return {"title": "A virtual address splits into page number and offset", "height": 250,
                "intro": f"A 16-bit virtual address {VA_EX} ({bits}) with 1 KB pages: the low {obits} bits are the offset inside the page, the high {pbits} bits are the page number.",
                "elements": [
                    {"id": "lab", "type": "text", "x": x, "y": 46, "text": f"virtual address {VA_EX} = {bits}", "mono": True, "size": 14 if wide else 11},
                    {"id": "va", "type": "bits", "x": x, "y": 64, "bits": bits, "cell": cell,
                     "below": ["page"] * pbits + ["off"] * obits},
                    {"id": "pn", "type": "text", "x": x + pbits * cell / 2, "y": 150, "text": "", "anchor": "middle", "weight": "bold", "size": 14 if wide else 12},
                    {"id": "of", "type": "text", "x": x + (pbits + obits / 2) * cell, "y": 150, "text": "", "anchor": "middle", "weight": "bold", "size": 14 if wide else 12},
                    {"id": "note", "type": "text", "x": W / 2, "y": 210, "text": "", "anchor": "middle", "size": 14 if wide else 12},
                ],
                "steps": [
                    {"caption": f"The address {VA_EX} in binary is {bits}. Page size is 1 KB = 2^10, so the offset needs 10 bits and the page number gets the remaining 6.",
                     "patches": [{"id": "va", "set": {"highlight": list(range(pbits, VA_BITS))}}]},
                    {"caption": f"Page number = the high {pbits} bits = {bits[:pbits]} = {page}. This is the index into the page table.",
                     "patches": [{"id": "va", "set": {"highlight": list(range(pbits))}}, {"id": "pn", "set": {"text": f"page {page}", "tone": "accent"}}]},
                    {"caption": f"Offset = the low {obits} bits = {bits[pbits:]} = {off}. This is the byte's position inside the page and is copied to the physical address unchanged.",
                     "patches": [{"id": "of", "set": {"text": f"offset {off}", "tone": "info"}},
                                 {"id": "note", "set": {"text": f"{VA_EX} = {page} x {PAGE} + {off}"}}]},
                ]}

    return responsive(build)


# ── 2. The full translation walk ─────────────────────────────────────────────
def translate():
    r = PT.translate(VA_EX, PAGE, VA_BITS)
    page, off, pbits, obits = r["page"], r["offset"], r["page_bits"], r["off_bits"]
    vab, pab = binstr(VA_EX, VA_BITS), binstr(r["pa"], VA_BITS)
    rows = [["page", "frame", "V", "perm"]] + [
        [str(p), str(MAPPING[p]), "1", "r-x" if p in (0, 2) else "rw-"] for p in range(8)]

    def build(W):
        wide = W > 400
        cell = 34 if wide else 17
        x = (W - cell * VA_BITS) / 2
        return {"title": "Address translation: page table walk", "height": 470 if wide else 560,
                "intro": f"Virtual address {VA_EX} arrives at the MMU. The page table (base in PTBR = {PTBR}) maps page {page} to frame {r['frame']}; the offset {off} is copied unchanged, giving physical address {r['pa']}.",
                "elements": [
                    {"id": "va", "type": "bits", "x": x, "y": 56, "bits": vab, "cell": cell, "below": ["page"] * pbits + ["off"] * obits},
                    {"id": "vaL", "type": "text", "x": x, "y": 40, "text": f"VA {VA_EX}", "size": 13 if wide else 11},
                    {"id": "ptbr", "type": "box", "x": 20 if wide else 12, "y": 130 if wide else 120, "w": 150 if wide else 120, "h": 44, "label": f"PTBR = {PTBR}", "mono": True, "tone": "info", "size": 13 if wide else 11},
                    {"id": "tbl", "type": "table", "x": (W / 2 - 150) if wide else (W / 2 - 124), "y": 120 if wide else 180, "cellW": 75 if wide else 62, "cellH": 24 if wide else 21, "rows": rows, "header": True, "mono": True},
                    {"id": "ar1", "type": "arrow", "from": "va", "to": "tbl", "label": "page no", "tone": "accent"},
                    {"id": "pa", "type": "bits", "x": x, "y": 330 if wide else 430, "bits": pab, "cell": cell, "below": ["frame"] * pbits + ["off"] * obits},
                    {"id": "paL", "type": "text", "x": x, "y": 314 if wide else 414, "text": f"PA {r['pa']}", "size": 13 if wide else 11},
                    {"id": "ar2", "type": "arrow", "from": "tbl", "to": "pa", "label": "frame no", "tone": "success"},
                    {"id": "note", "type": "text", "x": W / 2, "y": 400 if wide else 500, "text": "", "anchor": "middle", "size": 14 if wide else 12},
                ],
                "steps": [
                    {"caption": f"The MMU receives virtual address {VA_EX} ({vab}). Page size 2^10: the low {obits} bits are the offset, the high {pbits} bits are the page number {page}.",
                     "patches": [{"id": "va", "set": {"highlight": list(range(pbits))}}]},
                    {"caption": f"PTE address = PTBR + page x entry size = {PTBR} + {page} x 8 = {r['pte_addr']}. The MMU reads that entry from memory: one extra memory access per translation.",
                     "patches": [{"id": "va", "set": {"highlight": list(range(pbits, VA_BITS))}},
                                 {"id": "tbl", "set": {"highlight": [[page + 1, 0]]}},
                                 {"id": "note", "set": {"text": f"PTE at {PTBR} + {page}*8 = {r['pte_addr']}"}}]},
                    {"caption": f"Entry {page} is valid and says: page {page} lives in frame {r['frame']}.",
                     "patches": [{"id": "tbl", "set": {"highlight": [[page + 1, 1], [page + 1, 2]]}}]},
                    {"caption": f"Physical address = frame x page size + offset = {r['frame']} x {PAGE} + {off} = {r['pa']}. The offset bits are copied unchanged; the page bits are replaced by the frame bits.",
                     "patches": [{"id": "pa", "set": {"highlight": list(range(pbits, VA_BITS)), "tone": "success"}},
                                 {"id": "note", "set": {"text": f"PA = {r['frame']}*{PAGE} + {off} = {r['pa']}  (binary {pab})"}}]},
                    {"caption": f"Done in hardware: VA {VA_EX} -> PA {r['pa']}, using one memory read for the PTE plus one for the data. The TLB (next lesson) caches these translations to skip the extra read.",
                     "patches": [{"id": "pa", "set": {"highlight": list(range(VA_BITS))}}, {"id": "tbl", "set": {"highlight": []}}]},
                ]}

    return responsive(build)


# ── 3. Traps: invalid page and protection violation ──────────────────────────
def traps():
    bad_va = 7 * 1024 + 100          # page 7 marked invalid below
    ro_va = 0 * 1024 + 200           # page 0 is read-only (r-x)
    mapping = {p: PTE(frame=MAPPING[p], valid=True, read=True, write=(p not in (0, 2)), execute=(p in (0, 2))) for p in range(8)}
    mapping[7] = PTE(frame=0, valid=False)
    pt = make_table(PTBR, mapping, npages=8)
    rows = [["page", "frame", "V", "perm"]] + [
        [str(p), "-" if not mapping[p].valid else str(mapping[p].frame),
         "1" if mapping[p].valid else "0", ("r-x" if p in (0, 2) else ("---" if not mapping[p].valid else "rw-"))] for p in range(8)]

    def build(W):
        wide = W > 400
        return {"title": "The MMU raises traps: invalid page, protection fault", "height": 400 if wide else 470,
                "intro": "Two bad accesses to the same page table: virtual address 7268 (page 7, valid bit 0) and a write to virtual address 200 (page 0 is read-only). The MMU traps both to the OS.",
                "elements": [
                    {"id": "tbl", "type": "table", "x": 20 if wide else 12, "y": 60, "cellW": 78 if wide else 64, "cellH": 24 if wide else 22, "rows": rows, "header": True, "mono": True},
                    {"id": "acc", "type": "box", "x": 20 if wide else 12, "y": 320 if wide else 380, "w": W - 40, "h": 46, "label": "access: read VA 7268", "tone": "accent", "fill": "accent", "size": 13 if wide else 11},
                    {"id": "trap", "type": "box", "x": 20 if wide else 12, "y": 380 if wide else 440, "w": W - 40, "h": 40, "label": "", "tone": "muted", "size": 13 if wide else 11, "hidden": True},
                ],
                "steps": [
                    {"caption": f"Access 1: read VA 7268 = page {7}, offset {7268 - 7 * 1024}. The MMU indexes entry 7 of the page table.",
                     "patches": [{"id": "tbl", "set": {"highlight": [[8, 0], [8, 1], [8, 2]]}}]},
                    {"caption": "Entry 7 has valid = 0: the page is not in memory (or does not exist). The MMU cannot form a physical address, so it raises a page-fault trap to the OS instead of accessing memory.",
                     "patches": [{"id": "trap", "set": {"hidden": False, "label": "page-fault trap -> OS", "tone": "danger", "fill": "danger"}},
                                 {"id": "acc", "set": {"label": "read VA 7268: page 7 invalid", "tone": "danger", "fill": "danger"}}]},
                    {"caption": "The OS handles the fault (loads the page, or kills the process). Now access 2: a WRITE to VA 200 = page 0, offset 200. Entry 0 is valid, frame 5, but permission r-x: no write.",
                     "patches": [{"id": "trap", "set": {"hidden": True}}, {"id": "acc", "set": {"label": "write VA 200: page 0 is r-x", "tone": "accent", "fill": "accent"}},
                                 {"id": "tbl", "set": {"highlight": [[1, 0], [1, 1], [1, 3]]}}]},
                    {"caption": "The MMU checks the permission bits before translating: a write to a read-only page raises a protection trap. Physical memory is never touched by a bad access.",
                     "patches": [{"id": "trap", "set": {"hidden": False, "label": "protection trap -> OS", "tone": "warning", "fill": "warning"}}]},
                    {"caption": "Summary: the MMU does three things per access — translate via the page table (B), trap when the entry is invalid (C) or the permission bits forbid the access (D). Allocating page tables is OS work, not the MMU's.",
                     "patches": [{"id": "acc", "set": {"tone": "muted", "fill": "none"}}]},
                ]}

    return responsive(build)


# ── 4. Anatomy of a page-table entry ─────────────────────────────────────────
PTE_BITS, PA_BITS, PTE_PAGE = 32, 30, 4096  # it-2004-style: 18 frame bits, 14 spare


def pte_anatomy():
    fb = frame_number_bits(PA_BITS, PTE_PAGE)
    spare = pte_spare_bits(PTE_BITS, PA_BITS, PTE_PAGE)
    fields = [(f"frame {fb}", fb, "info"), ("V", 1, "accent"), ("prot", 3, "warning"),
              ("dirty", 1, "danger"), ("ref", 1, "success"), (f"other {spare - 6}", spare - 6, "muted")]
    assert sum(f[1] for f in fields) == PTE_BITS

    def build(W):
        wide = W > 400
        total = PTE_BITS
        bw = (W - 40) / total
        x = 20
        els, x0 = [], 20
        for i, (name, n, tone) in enumerate(fields):
            els.append({"id": f"f{i}", "type": "box", "x": x0, "y": 90, "w": max(bw * n - 2, 8), "h": 54,
                        "label": name, "tone": tone, "size": 11 if wide else 8})
            els.append({"id": f"n{i}", "type": "text", "x": x0 + bw * n / 2, "y": 168, "text": str(n), "anchor": "middle", "mono": True, "size": 13 if wide else 11})
            x0 += bw * n
        els.append({"id": "cap", "type": "text", "x": W / 2, "y": 40, "text": f"a {PTE_BITS}-bit page-table entry (physical address {PA_BITS} bits, page size {PTE_PAGE})", "anchor": "middle", "size": 14 if wide else 11})
        els.append({"id": "note", "type": "text", "x": W / 2, "y": 230, "text": "", "anchor": "middle", "size": 14 if wide else 12})
        return {"title": "What a page-table entry holds", "height": 300,
                "intro": f"A {PTE_BITS}-bit PTE in a system with {PA_BITS}-bit physical addresses and {PTE_PAGE}-byte pages: {fb} bits hold the frame number, the rest are control bits.",
                "elements": els,
                "steps": [
                    {"caption": f"The essential content is the frame number: page size 4 KB = 2^12, so the offset is 12 bits and the frame number of a {PA_BITS}-bit physical address needs {PA_BITS} - 12 = {fb} bits. The page number is the index, so it is NOT stored here.",
                     "patches": [{"id": "f0", "set": {"fill": "info", "emphasis": "strong"}}, {"id": "note", "set": {"text": f"frame number: {fb} bits"}}]},
                    {"caption": "Control bits: valid (is the page in memory?), protection r/w/x (what accesses are allowed?), dirty (was the page written since it was loaded?), reference/use (was the page accessed recently?).",
                     "patches": [{"id": f"f{i}", "set": {"fill": fields[i][2], "emphasis": "strong"}} for i in range(1, 5)]},
                    {"caption": f"Everything left over is spare: {PTE_BITS} - {fb} = {spare} bits in this system, free for protection and other information (aging counters, cache disable, ...). That is exactly what GATE 2004 asked: the answer is {spare}.",
                     "patches": [{"id": "f5", "set": {"fill": "muted", "emphasis": "strong"}}, {"id": "note", "set": {"text": f"spare bits = {PTE_BITS} - {fb} = {spare}"}}]},
                ]}

    return responsive(build)


# ── 5. Page-table size vs page size ──────────────────────────────────────────
def pt_size():
    sizes = [512, 1024, 2048, 4096, 8192, 16384, 32768, 65536]
    vals = [table_bytes(32, s, 4) / 2 ** 20 for s in sizes]  # MB
    bars = [{"label": f"{s // 1024}K" if s >= 1024 else f"{s}", "value": num(v)} for s, v in zip(sizes, vals)]

    def bar(i, tone=None):
        d = {"label": bars[i]["label"], "value": num(vals[i])}
        if tone:
            d["tone"] = tone
        return d

    def build(W):
        wide = W > 400
        return {"title": "Page-table size shrinks as pages grow (32-bit VA, 4-byte entries)", "height": 380,
                "intro": "One entry per virtual page. With a 32-bit virtual address space and 4-byte entries, the table size is 2^(32 - log2(page size)) x 4 bytes, per process.",
                "elements": [
                    {"id": "ch", "type": "chart", "x": 30 if wide else 16, "y": 60, "w": W - 60, "h": 240,
                     "bars": [{"label": b["label"], "value": 0} for b in bars], "max": 32, "unit": " MB", "label": "page-table size per process"},
                    {"id": "note", "type": "text", "x": W / 2, "y": 340, "text": "", "anchor": "middle", "size": 14 if wide else 12},
                ],
                "steps": [
                    {"caption": f"With 4 KB pages there are 2^(32-12) = 2^20 = {table_entries(32, 4096):,} virtual pages, so the table is 2^20 x 4 B = {num(table_bytes(32, 4096, 4) / 2 ** 20)} MB per process — for every process, even one that uses a few KB.",
                     "patches": [{"id": "ch", "set": {"bars": [bar(3, "accent") if i == 3 else {"label": bars[i]["label"], "value": 0} for i in range(len(bars))]}},
                                 {"id": "note", "set": {"text": "4 KB pages: 4 MB per process"}}]},
                    {"caption": "Halving the page size doubles the number of pages: 1 KB pages give 2^22 entries = 16 MB, 512 B pages give 32 MB. This memory overhead of the page tables is why a single-level table is impractical for small pages (GATE 2003).",
                     "patches": [{"id": "ch", "set": {"bars": [bar(i, "danger" if i <= 2 else ("accent" if i == 3 else None)) for i in range(len(bars))]}},
                                 {"id": "note", "set": {"text": "smaller pages -> more entries -> bigger table"}}]},
                    {"caption": "Doubling the page size halves the entries: 8 KB pages give 2 MB, 64 KB pages only 512 KB. Bigger pages save page-table memory but waste more inside the last page (internal fragmentation, later in this lesson). The next lessons' multi-level tables attack this overhead differently.",
                     "patches": [{"id": "note", "set": {"text": "bigger pages -> smaller table, more internal waste"}}]},
                ]}

    return responsive(build)


# ── 6. Frames, allocation and internal fragmentation ─────────────────────────
PROC_BYTES = 10 * 1024  # a 10 KB process in 4 KB pages


def frames_frag():
    pages, waste = internal_frag(PROC_BYTES, 4096)
    alloc = [2, 5, 7]  # frames the allocator hands out (not contiguous)
    assert pages == 3 and waste == 2048

    def build(W):
        wide = W > 400
        cell = 64 if wide else 66
        gx = (W - 4 * cell) / 2
        gy = 90
        used_w = (W - 80) * (PROC_BYTES - waste) / PROC_BYTES / pages
        return {"title": "Paging: frames scattered, internal fragmentation in the last page", "height": 460 if wide else 520,
                "intro": f"Physical memory as 8 frames of 4 KB. A {PROC_BYTES} byte process needs {pages} pages; the allocator hands out frames {alloc[0]}, {alloc[1]}, {alloc[2]} — they need not be adjacent.",
                "elements": [
                    {"id": "mem", "type": "grid", "x": gx, "y": gy, "rows": 2, "cols": 4, "cell": cell,
                     "values": [[str(i) for i in range(4)], [str(i) for i in range(4, 8)]], "mono": True},
                    {"id": "memL", "type": "text", "x": gx, "y": gy - 24, "text": "physical memory (frames)", "size": 14 if wide else 12, "weight": "bold"},
                    {"id": "p0", "type": "box", "x": 40, "y": 280 if wide else 330, "w": used_w, "h": 40, "label": "page 0", "tone": "subject", "fill": "subject", "size": 12},
                    {"id": "p1", "type": "box", "x": 40 + used_w + 6, "y": 280 if wide else 330, "w": used_w, "h": 40, "label": "page 1", "tone": "subject", "fill": "subject", "size": 12},
                    {"id": "p2u", "type": "box", "x": 40 + 2 * (used_w + 6), "y": 280 if wide else 330, "w": used_w * (2048 / 4096), "h": 40, "label": "page 2", "tone": "subject", "fill": "subject", "size": 12},
                    {"id": "p2w", "type": "box", "x": 40 + 2 * (used_w + 6) + used_w / 2, "y": 280 if wide else 330, "w": used_w / 2, "h": 40, "label": "waste", "tone": "warning", "fill": "warning", "dashed": True, "size": 11},
                    {"id": "note", "type": "text", "x": W / 2, "y": 380 if wide else 440, "text": "", "anchor": "middle", "size": 14 if wide else 12},
                ],
                "steps": [
                    {"caption": f"The process needs ceil({PROC_BYTES} / 4096) = {pages} pages. The allocator gives the first free frames: {alloc[0]}, {alloc[1]}, {alloc[2]}. Paging needs no contiguous block — that is why it has no external fragmentation.",
                     "patches": [{"id": "mem", "set": {"highlight": [[0, alloc[0]], [1, alloc[1] - 4], [1, alloc[2] - 4]]}}]},
                    {"caption": f"Pages 0 and 1 are full 4 KB pages. Page 2 holds the last {PROC_BYTES - 2 * 4096} bytes of the process; the remaining {waste} bytes of the frame stay unused.",
                     "patches": [{"id": "note", "set": {"text": f"last page: {PROC_BYTES - 2 * 4096} B used, {waste} B wasted"}}]},
                    {"caption": f"That unused space is internal fragmentation: it is inside an allocated frame, so no other process can use it. On average a process wastes half a page (here {waste / 1024} KB). Free frames stay whole — there is no external fragmentation in paging.",
                     "patches": [{"id": "note", "set": {"text": f"internal waste = {waste} B; average over random sizes = page/2 = 2 KB"}}]},
                ]}

    return responsive(build)


# ── 7. Shared pages ──────────────────────────────────────────────────────────
def shared_pages():
    def build(W):
        wide = W > 400
        cw, chh = (86 if wide else 66), 22
        x1 = 20 if wide else 10
        x2 = (W / 2 + 20) if wide else 10
        y2 = 250 if wide else 300
        rows1 = [["page", "frame"]] + [["0", "4"], ["1", "6"], ["2", "1"]]
        rows2 = [["page", "frame"]] + [["0", "4"], ["1", "0"], ["2", "3"]]
        return {"title": "Shared pages: two processes, one copy of the code", "height": 440 if wide else 560,
                "intro": "Processes P1 and P2 run the same program. Their page tables are separate, but page 0 (the read-only code) points to the SAME frame 4 in both.",
                "elements": [
                    {"id": "t1", "type": "table", "x": x1, "y": 70, "cellW": cw, "cellH": chh, "rows": rows1, "header": True, "mono": True},
                    {"id": "l1", "type": "text", "x": x1, "y": 52, "text": "P1 page table", "weight": "bold", "size": 13 if wide else 11},
                    {"id": "t2", "type": "table", "x": x2, "y": y2, "cellW": cw, "cellH": chh, "rows": rows2, "header": True, "mono": True},
                    {"id": "l2", "type": "text", "x": x2, "y": y2 - 18, "text": "P2 page table", "weight": "bold", "size": 13 if wide else 11},
                    {"id": "fr", "type": "box", "x": (W / 2 - 60) if wide else (W / 2 - 50), "y": 150 if wide else 190, "w": 120 if wide else 100, "h": 44, "label": "frame 4: code", "tone": "success", "fill": "success", "size": 13 if wide else 11},
                    {"id": "a1", "type": "arrow", "from": "t1", "to": "fr", "label": "P1 p0", "tone": "success"},
                    {"id": "a2", "type": "arrow", "from": "t2", "to": "fr", "label": "P2 p0", "tone": "success"},
                    {"id": "note", "type": "text", "x": W / 2, "y": 240 if wide else 400, "text": "", "anchor": "middle", "size": 14 if wide else 12},
                ],
                "steps": [
                    {"caption": "P1 maps its page 0 to frame 4. The frame holds the program's code, marked read-only/execute-only in the PTE.",
                     "patches": [{"id": "t1", "set": {"highlight": [[1, 0], [1, 1]]}}]},
                    {"caption": "P2 runs the same program. Its page table is a separate structure, but its page 0 ALSO points to frame 4: one physical copy of the code serves both processes.",
                     "patches": [{"id": "t2", "set": {"highlight": [[1, 0], [1, 1]]}},
                                 {"id": "note", "set": {"text": "one copy of the code in memory, mapped twice"}}]},
                    {"caption": "The other pages (data, stack) point to different frames — each process has its own writable memory. Sharing works because the shared pages are read-only: if either process could write, the other would see the change. Copy-on-write handles the writable case.",
                     "patches": [{"id": "t1", "set": {"highlight": [[2, 1], [3, 1]]}}, {"id": "t2", "set": {"highlight": [[2, 1], [3, 1]]}},
                                 {"id": "note", "set": {"text": "data pages are private; code page is shared r-x"}}]},
                ]}

    return responsive(build)


# ── 8. PTBR and per-process page tables ──────────────────────────────────────
def ptbr_switch():
    def build(W):
        wide = W > 400
        rows_a = [["page", "frame"]] + [["0", "5"], ["1", "2"]]
        rows_b = [["page", "frame"]] + [["0", "7"], ["1", "0"]]
        return {"title": "The PTBR points at the running process's page table", "height": 400 if wide else 520,
                "intro": "Each process has its own page table in memory. The page-table base register (PTBR) holds the physical address of the one the MMU uses right now. VA 0 means page 0 offset 0 in both processes — but the frames differ.",
                "elements": [
                    {"id": "ptbr", "type": "box", "x": (W / 2 - 80) if wide else (W / 2 - 70), "y": 40, "w": 160 if wide else 140, "h": 46, "label": "PTBR -> PT of P1", "tone": "accent", "fill": "accent", "mono": True, "size": 13 if wide else 11},
                    {"id": "ta", "type": "table", "x": 30 if wide else 14, "y": 140, "cellW": 80 if wide else 70, "cellH": 24, "rows": rows_a, "header": True, "mono": True},
                    {"id": "la", "type": "text", "x": 30 if wide else 14, "y": 122, "text": "PT of P1 (at 0x4000)", "weight": "bold", "size": 13 if wide else 11},
                    {"id": "tb", "type": "table", "x": (W - 30 - 160) if wide else 14, "y": 140 if wide else 280, "cellW": 80 if wide else 70, "cellH": 24, "rows": rows_b, "header": True, "mono": True},
                    {"id": "lb", "type": "text", "x": (W - 30 - 160) if wide else 14, "y": 122 if wide else 262, "text": "PT of P2 (at 0x9000)", "weight": "bold", "size": 13 if wide else 11},
                    {"id": "ar", "type": "arrow", "from": "ptbr", "to": "ta", "tone": "accent"},
                    {"id": "va", "type": "text", "x": W / 2, "y": 260 if wide else 400, "text": "VA 0 -> PA 5120 (P1)", "anchor": "middle", "mono": True, "size": 14 if wide else 12},
                ],
                "steps": [
                    {"caption": "P1 is running. PTBR = 0x4000, the base of P1's page table. VA 0 splits into page 0, offset 0; entry 0 says frame 5, so PA = 5 x 1024 + 0 = 5120.",
                     "patches": [{"id": "ta", "set": {"highlight": [[1, 1]]}}, {"id": "va", "set": {"text": "P1: VA 0 -> PA 5120"}}]},
                    {"caption": "A context switch happens. The kernel saves P1's state and loads P2's — including a new PTBR value, 0x9000, pointing at P2's page table. Only the register changed; both tables stay in memory.",
                     "patches": [{"id": "ptbr", "set": {"label": "PTBR -> PT of P2", "tone": "warning", "fill": "warning"}},
                                 {"id": "ar", "set": {"to": "tb", "tone": "warning"}},
                                 {"id": "tb", "set": {"highlight": [[1, 1]]}}]},
                    {"caption": "Now the SAME virtual address 0 in P2 walks P2's table: page 0 -> frame 7 -> PA 7 x 1024 = 7168. Same VA, different PA: virtual addresses are per-process, which is what protects processes from each other.",
                     "patches": [{"id": "ptbr", "set": {"tone": "accent", "fill": "accent"}}, {"id": "ar", "set": {"to": "tb", "tone": "accent"}},
                                 {"id": "va", "set": {"text": "P2: VA 0 -> PA 7168"}}]},
                ]}

    return responsive(build)


SCENES = {
    "os-mem-split": split_address,
    "os-mem-translate": translate,
    "os-mem-traps": traps,
    "os-mem-pte": pte_anatomy,
    "os-mem-pt-size": pt_size,
    "os-mem-frames-frag": frames_frag,
    "os-mem-shared": shared_pages,
    "os-mem-ptbr": ptbr_switch,
}

if __name__ == "__main__":
    for name, fn in SCENES.items():
        print(save_viz(name, fn()))
