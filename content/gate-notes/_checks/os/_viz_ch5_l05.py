"""Scenes for OS Chapter 5, Lesson 5 (multilevel, hashed and inverted page tables),
generated from memlib_05.

    python3 content/gate-notes/_checks/os/_viz_ch5_l05.py --write   # regenerate
    python3 content/gate-notes/_checks/os/_viz_ch5_l05.py           # check they are current

Sixteen scenes, each 8-25 steps. Every number is computed from memlib_05; the
PYQ walkthrough scenes (os-mem-pyq-*) re-derive the numeric GATE keys.
"""
import math
import sys
import pathlib

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from memlib_05 import (  # noqa: E402
    save_viz, split_va, single_table_bytes, entries_per_table, entries_bits,
    tables_used, k_level_memory, levels_needed, table_base_bits, frame_bits,
    pte_free_bits, off_bits, emat, HashedPageTable, InvertedPageTable,
)
from _vizkit import responsive, num  # noqa: E402


def box(id, x, y, w, h, label, tone=None, fill=None, size=13, **kw):
    e = {"id": id, "type": "box", "x": x, "y": y, "w": w, "h": h, "label": label, "size": size}
    if tone:
        e["tone"] = tone
    if fill:
        e["fill"] = fill
    e.update(kw)
    return e


def txt(id, x, y, text, size=13, anchor="middle", tone=None, weight=None, **kw):
    e = {"id": id, "type": "text", "x": x, "y": y, "text": text, "size": size, "anchor": anchor}
    if tone:
        e["tone"] = tone
    if weight:
        e["weight"] = weight
    e.update(kw)
    return e


def arrow(id, frm, to, label=None, tone="muted", curve=None):
    e = {"id": id, "type": "arrow", "from": frm, "to": to, "tone": tone}
    if label:
        e["label"] = label
    if curve:
        e["curve"] = curve
    return e


def bits_str(va, nbits):
    return format(va, f"0{nbits}b")


def table_el(id, x, y, cellW, cellH, rows, **kw):
    e = {"id": id, "type": "table", "x": x, "y": y, "cellW": cellW, "cellH": cellH,
         "rows": rows, "header": True, "mono": True}
    e.update(kw)
    return e


# ── 1. Why one big page table is too large (chart) ───────────────────────────

def pt_size_problem():
    mb32 = single_table_bytes(32, 4096, 4) // 2**20        # 4 MB    (cse-2015-1-cs-12)
    mb40 = single_table_bytes(40, 16384, 6) // 2**20        # 384 MB  (cse-2016-1-cs-47)
    mb39 = single_table_bytes(39, 4096, 8) // 2**20         # 1 GB
    mb32_2b = single_table_bytes(32, 4096, 2) // 2**20      # 2 MB    (cse-2001-a-46)

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        cw = W - 2 * pad - (170 if wide else 0)
        return {"title": "A single-level page table is sized by the virtual address space",
                "height": 320 if wide else 360,
                "intro": "A page table has one entry for every virtual page, not every physical frame. The entry count comes from the virtual address space, so a bigger virtual space means a bigger table, for every process, whether it uses the pages or not.",
                "elements": [
                    {"id": "ch", "type": "chart", "x": pad, "y": 62, "w": cw, "h": 180,
                     "bars": [{"label": "32-bit", "value": 0}], "max": 1024, "unit": " MB",
                     "label": "one single-level page table per process"},
                    txt("cap", W / 2, 34, "table size = 2^(v-o) entries x e bytes", size=14 if wide else 12, weight="bold"),
                    txt("note", W / 2, 300, "", size=13 if wide else 11),
                ],
                "steps": [
                    {"caption": "The offset is fixed by the page size and the entry count by the virtual space: with 32-bit addresses and 4 KB pages (o = 12) there are 2^32 / 2^12 = 2^20 entries. The physical memory size does not appear.",
                     "patches": [{"id": "note", "set": {"text": "32-bit VA, 4 KB pages: 2^20 entries"}}]},
                    {"caption": f"At 4 bytes per entry the table is 2^20 x 4 B = {mb32} MB, contiguous, for every process - even one that uses a handful of pages. (GATE 2015, 1 mark: the answer is 4 MB.)",
                     "patches": [{"id": "ch", "set": {"bars": [{"label": "32-bit", "value": mb32, "tone": "warning"}]}},
                                 {"id": "note", "set": {"text": f"2^20 x 4 B = {mb32} MB per process"}}]},
                    {"caption": f"A 40-bit virtual space with 16 KB pages and 6-byte entries needs 2^26 x 6 B = {mb40} MB per process - larger than many entire memories. (GATE 2016: answer 384.)",
                     "patches": [{"id": "ch", "set": {"bars": [{"label": "32-bit", "value": mb32, "tone": "warning"},
                                                                  {"label": "40-bit", "value": mb40, "tone": "danger"}]}},
                                 {"id": "note", "set": {"text": f"2^26 x 6 B = {mb40} MB per process"}}]},
                    {"caption": f"A 39-bit space with 4 KB pages and 8-byte entries needs 2^27 x 8 B = {mb39} MB = 1 GB per process. The table alone dwarfs the memory it maps.",
                     "patches": [{"id": "ch", "set": {"bars": [{"label": "32-bit", "value": mb32, "tone": "warning"},
                                                                  {"label": "40-bit", "value": mb40, "tone": "danger"},
                                                                  {"label": "39-bit", "value": mb39, "tone": "danger"}]}},
                                 {"id": "note", "set": {"text": "2^27 x 8 B = 1 GB per process"}}]},
                    {"caption": "A full 64-bit space would need 2^52 x 8 B = 32 PiB per process - impossible. That is why one flat table cannot work and why this lesson exists.",
                     "patches": [{"id": "note", "set": {"text": "64-bit VA: 2^52 x 8 B = 32 PiB - impossible"}}]},
                    {"caption": f"Shrinking the entry helps only a little: with 64 MB of physical memory a frame number needs 14 bits, so 2-byte entries suffice and the 32-bit table is still 2^20 x 2 B = {mb32_2b} MB. (GATE 2001: answer about 2 MB.)",
                     "patches": [{"id": "note", "set": {"text": f"GATE 2001: 64 MB RAM -> 2 B entries -> {mb32_2b} MB table"}}]},
                    {"caption": "And every process pays its own table: 100 processes on the 32-bit machine means 100 x 4 MB = 400 MB spent on page tables alone, most describing pages nobody uses.",
                     "patches": [{"id": "note", "set": {"text": "100 processes x 4 MB = 400 MB of tables"}}]},
                    {"caption": f"Summary: a single-level table is 2^(v-o) entries of e bytes each, contiguous and per process, sized by the virtual space - {mb32} MB already at 32-bit/4 KB/4 B. The fix is to split it into a tree and pay only for what is used.",
                     "patches": [{"id": "ch", "set": {"bars": [{"label": "32-bit", "value": mb32, "tone": "warning"},
                                                                  {"label": "40-bit", "value": mb40, "tone": "danger"},
                                                                  {"label": "39-bit", "value": mb39, "tone": "danger"}]}},
                                 {"id": "note", "set": {"text": "size = 2^(v-o) x e; virtual space, per process"}}]},
                ]}

    return responsive(build)


# ── 2. Splitting the virtual address 10 | 10 | 12 (bits + boxes) ─────────────

VA32 = 0x00401ABC  # L1 = 1, L2 = 1, offset = 0xABC


def va_split():
    (l1n, l1b, l1v), (l2n, l2b, l2v), (ofn, ofb, ofv) = split_va(VA32, [10, 10], 4096)
    bits = bits_str(VA32, 32)

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        cw = (W - 2 * pad) / 32.0
        x2 = pad + num(cw * l1b) + 8
        x3 = pad + num(cw * (l1b + l2b)) + 16
        return {"title": "Two-level paging splits the virtual address 10 | 10 | 12",
                "height": 240 if wide else 250,
                "intro": f"A 32-bit virtual address 0x{VA32:08X} with 4 KB pages and 4-byte entries: the top 10 bits index the outer table, the next 10 bits index an inner table, the last 12 bits are the offset inside the page.",
                "elements": [
                    {"id": "va", "type": "bits", "x": pad, "y": 64, "bits": bits, "cell": num(cw), "highlight": []},
                    txt("t1", pad + cw * (l1b / 2), 46, "L1: bits 31-22", size=12 if wide else 11),
                    txt("t2", pad + cw * (l1b + l2b / 2), 46, "L2: bits 21-12", size=12 if wide else 11),
                    txt("t3", pad + cw * (l1b + l2b + ofb / 2), 46, "offset: bits 11-0", size=12 if wide else 11),
                    box("v1", pad, 116, num(cw * l1b), 46, f"L1 = {l1v}", tone="muted", size=13),
                    box("v2", x2, 116, num(cw * l2b), 46, f"L2 = {l2v}", tone="muted", size=13),
                    box("v3", x3, 116, num(cw * ofb), 46, f"off = 0x{ofv:X}", tone="muted", size=13),
                    txt("note", W / 2, 200, "", size=13 if wide else 11),
                ],
                "steps": [
                    {"caption": f"The address 0x{VA32:08X} in binary. The page size 4 KB = 2^12 fixes the offset at 12 bits; the remaining 20 page-number bits split 10 + 10 because each table must fit in one page: 4 KB / 4 B = 1024 = 2^10 entries.",
                     "patches": [{"id": "va", "set": {"highlight": list(range(0, l1b))}}]},
                    {"caption": f"Top 10 bits = {l1v}: the index into the outer (level-1) page table. Extracted by shifting: p1 = VA >> 22.",
                     "patches": [{"id": "v1", "set": {"label": f"L1 = {l1v}", "tone": "accent", "fill": "accent"}},
                                 {"id": "note", "set": {"text": f"p1 = VA >> 22 = {l1v} -> outer table entry {l1v}"}}]},
                    {"caption": f"Next 10 bits = {l2v}: the index into the inner (level-2) table that the outer entry points to. Extracted by p2 = (VA >> 12) mod 2^10.",
                     "patches": [{"id": "va", "set": {"highlight": list(range(l1b, l1b + l2b))}},
                                 {"id": "v2", "set": {"label": f"L2 = {l2v}", "tone": "accent", "fill": "accent"}},
                                 {"id": "note", "set": {"text": f"p2 = (VA >> 12) % 1024 = {l2v} -> inner entry {l2v}"}}]},
                    {"caption": f"Low 12 bits = 0x{ofv:X}: the byte offset inside the page. It is never translated - it is copied unchanged into the physical address.",
                     "patches": [{"id": "va", "set": {"highlight": list(range(l1b + l2b, 32))}},
                                 {"id": "v3", "set": {"label": f"off = 0x{ofv:X}", "tone": "accent", "fill": "accent"}},
                                 {"id": "note", "set": {"text": f"d = VA % 4096 = 0x{ofv:X}, copied unchanged"}}]},
                    {"caption": "All three fields extracted at once. The physical address will be: frame number (20 bits) concatenated with this same 12-bit offset.",
                     "patches": [{"id": "v1", "set": {"tone": "info", "fill": "info"}},
                                 {"id": "v2", "set": {"tone": "info", "fill": "info"}},
                                 {"id": "v3", "set": {"tone": "info", "fill": "info"}},
                                 {"id": "note", "set": {"text": "PA = frame << 12 | offset"}}]},
                    {"caption": "Why equal 10-bit levels here? Because 4 KB pages / 4 B entries = 1024 = 2^10 entries per table, so one level indexes exactly 10 bits. With 8-byte entries it would be 512 = 2^9, i.e. 9 bits per level.",
                     "patches": [{"id": "note", "set": {"text": "entries per table = page size / entry size = 2^10 -> 10 bits/level"}}]},
                    {"caption": "The split need not be equal: GATE 2008 uses 2 | 9 | 9 | 12 on purpose. Always read the given bit ranges first; assume equal only when the question says so or the arithmetic forces it.",
                     "patches": [{"id": "note", "set": {"text": "unequal splits exist (GATE 2008: 2|9|9|12) - read the givens"}}]},
                    {"caption": f"Summary: VA 0x{VA32:08X} splits as L1 = {l1v}, L2 = {l2v}, offset = 0x{ofv:X}. Ten seconds of shifting, no table needed yet - the walk comes next.",
                     "patches": [{"id": "note", "set": {"text": f"0x{VA32:08X} -> L1={l1v}, L2={l2v}, off=0x{ofv:X}"}},
                                 {"id": "va", "set": {"highlight": []}}]},
                ]}

    return responsive(build)


# ── 3. The two-level walk (bits + node/arrow diagram) ────────────────────────

WALK_VA = 0x00401ABC
WALK_FRAME = 1837


def two_level_walk():
    f = split_va(WALK_VA, [10, 10], 4096)
    l1v, l2v, ofv = f[0][2], f[1][2], f[2][2]
    pa = (WALK_FRAME << 12) | ofv

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        bw = 270 if wide else 148
        x1 = pad
        x2 = W - pad - bw
        els = [
            {"id": "va", "type": "bits", "x": pad, "y": 48, "bits": bits_str(WALK_VA, 32),
             "cell": num((W - 2 * pad) / 32.0), "highlight": []},
            box("l1", x1, 108, bw, 54, "L1 table (frame 100)", tone="muted", size=12),
            box("e1", x2, 108, bw, 54, f"L1[{l1v}] -> L2", tone="muted", size=12),
            box("l2", x1, 214, bw, 54, "L2 table (frame 200)", tone="muted", size=12),
            box("e2", x2, 214, bw, 54, f"L2[{l2v}] -> frame", tone="muted", size=12),
            {"id": "pa", "type": "bits", "x": pad, "y": 322, "bits": bits_str(pa, 32),
             "cell": num((W - 2 * pad) / 32.0), "highlight": []},
            # The caption sits under the address bits: the arrow comes in from above.
            txt("pat", W / 2, 362, f"physical address 0x{pa:08X}: frame bits | offset", size=12 if wide else 11),
            txt("acc", W / 2, 404, "memory accesses: 0", size=14, weight="bold"),
            arrow("a1", "va", "l1", "index L1", "info"),
            arrow("a2", "l1", "e1", None, "muted"),
            arrow("a3", "e1", "l2", "base + L2 index", "info"),
            arrow("a4", "l2", "e2", None, "muted"),
            arrow("a5", "e2", "pa", None, "info"),
        ]
        return {"title": "A two-level page table walk: two table reads plus the data read",
                "height": 430,
                "intro": f"Translating 0x{WALK_VA:08X}: the MMU reads the outer entry, then the inner entry, then the data - three memory accesses when the TLB misses.",
                "elements": els,
                "steps": [
                    {"caption": f"The MMU splits 0x{WALK_VA:08X} into L1 = {l1v}, L2 = {l2v}, offset = 0x{ofv:X}. The page-table base register (PTBR) points at the outer table in frame 100, and the first memory read fetches entry L1[{l1v}].",
                     "patches": [{"id": "va", "set": {"highlight": list(range(0, 10))}},
                                 {"id": "l1", "set": {"tone": "accent", "fill": "accent", "label": f"L1 table, read idx {l1v}"}},
                                 {"id": "acc", "set": {"text": "memory accesses: 1 (L1 entry)"}}]},
                    {"caption": f"L1[{l1v}] holds the base of the inner table: frame 200. That was the first of the two table reads.",
                     "patches": [{"id": "e1", "set": {"tone": "accent", "fill": "accent", "label": f"L1[{l1v}] -> L2 frame 200"}},
                                 {"id": "l1", "set": {"tone": "muted", "fill": "none", "label": "L1 table (frame 100)"}}]},
                    {"caption": f"Now the MMU reads L2[{l2v}] from the inner table in frame 200 - the second memory read.",
                     "patches": [{"id": "va", "set": {"highlight": list(range(10, 20))}},
                                 {"id": "l2", "set": {"tone": "accent", "fill": "accent", "label": f"L2 table, read idx {l2v}"}},
                                 {"id": "acc", "set": {"text": "memory accesses: 2 (L1 + L2 entries)"}}]},
                    {"caption": f"L2[{l2v}] = frame {WALK_FRAME}: the inner entry gives the frame number of the data page.",
                     "patches": [{"id": "e2", "set": {"tone": "accent", "fill": "accent", "label": f"L2[{l2v}] -> frame {WALK_FRAME}"}},
                                 {"id": "l2", "set": {"tone": "muted", "fill": "none", "label": "L2 table (frame 200)"}}]},
                    {"caption": f"The offset 0x{ofv:X} is copied unchanged. The physical address is the frame number concatenated with the offset: 0x{WALK_FRAME:X} << 12 | 0x{ofv:X} = 0x{pa:08X}.",
                     "patches": [{"id": "va", "set": {"highlight": list(range(20, 32))}},
                                 {"id": "pa", "set": {"highlight": list(range(0, 20))}}]},
                    {"caption": f"The 20 highlighted bits of the physical address are the frame number {WALK_FRAME}; the low 12 bits are the same offset 0x{ofv:X} from the virtual address. Nothing in the offset was translated.",
                     "patches": [{"id": "pa", "set": {"highlight": list(range(20, 32)), "tone": "accent"}},
                                 {"id": "e2", "set": {"tone": "success", "fill": "success"}}]},
                    {"caption": f"The CPU now reads the data word at 0x{pa:08X} - the third memory access. On a TLB miss, a two-level translation costs exactly 3 memory accesses.",
                     "patches": [{"id": "acc", "set": {"text": "memory accesses: 3 (L1 + L2 + data)"}}]},
                    {"caption": "General rule: a k-level walk reads one entry per level plus the data, so k+1 accesses on a TLB miss (here k = 2, so 3). A single-level table needs 2. The TLB exists to skip the table reads.",
                     "patches": [{"id": "acc", "set": {"text": "k levels -> k+1 accesses on a miss"}}]},
                ]}

    return responsive(build)


# ── 4. PYQ walkthrough: how many tables a process uses (cse-2003-cs-79) ─────

PAGES_2003 = [0x00000000, 0x00001000, 0x00400000, 0x00401000, 0xFFFFF000]


def two_level_tables():
    vpns = [p >> 12 for p in PAGES_2003]
    l1_idx = sorted({v >> 10 for v in vpns})
    counts, total, nbytes = tables_used(vpns, [10, 10], 4096, 4)
    single_kb = single_table_bytes(32, 4096, 4) // 1024
    names = ["code", "code", "data", "data", "stack"]

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        rows = [["page", "kind", "VPN", "L1 idx"]]
        for p, v, nm in zip(PAGES_2003, vpns, names):
            rows.append([f"{p:08X}", nm, str(v), str(v >> 10)])
        if wide:
            tx, ty, tcw, tch = pad, 52, 92, 27
            ox, oy, ow, oh = 400, 52, 220, 50
            iy, iw, igap = 160, 68, 8
            chx, chy, chw, chh = pad, 280, W - 2 * pad, 110
            lbl_y = 240
        else:
            tx, ty, tcw, tch = pad, 48, 79, 24
            ox, oy, ow, oh = pad, 210, W - 2 * pad, 44
            iy, iw, igap = 288, 96, 10
            chx, chy, chw, chh = pad, 380, W - 2 * pad, 110
            lbl_y = 368
        x0 = ox + (ow - (3 * iw + 2 * igap)) / 2
        els = [
            table_el("tb", tx, ty, tcw, tch, rows),
            box("outer", ox, oy, ow, oh, "outer table: 1024 x 4 B = 4 KB", tone="info", size=12 if wide else 11),
            txt("lbl", W / 2, lbl_y, "", size=13 if wide else 11),
        ]
        for i, idx in enumerate(l1_idx):
            els.append(box(f"in{i}", num(x0 + i * (iw + igap)), iy, iw, 56,
                           "L1[" + str(idx) + "]", tone="muted", size=11))
            els.append(arrow(f"ao{i}", "outer", f"in{i}", str(idx), "muted"))
        els.append({"id": "ch", "type": "chart", "x": chx, "y": chy, "w": chw, "h": chh,
                    "bars": [{"label": "single", "value": single_kb, "tone": "danger"}],
                    "max": single_kb, "unit": " KB", "label": "page-table memory, this process"})
        return {"title": "PYQ 2003: a process pays only for the tables its pages touch",
                "height": 410 if wide else 510,
                "intro": "Five pages of one process: two code pages at 0x0, two data pages at 0x400000, one stack page at 0xFFFFF000. They touch three outer entries, so only three inner tables exist: 4 tables x 4 KB = 16 KB.",
                "elements": els,
                "steps": [
                    {"caption": "The process uses exactly 5 pages. A single-level table would still reserve 2^20 entries x 4 B = 4 MB = 4096 KB for this process, no matter how few pages it uses.",
                     "patches": [{"id": "ch", "set": {"bars": [{"label": "single", "value": single_kb, "tone": "danger"}]}}]},
                    {"caption": "Look at the L1 index of each page (VPN >> 10). The two code pages, VPN 0 and 1, both give L1 index 0 - they share one inner table.",
                     "patches": [{"id": "tb", "set": {"highlight": [[1, 3], [2, 3]]}}]},
                    {"caption": "The two data pages, VPN 1024 and 1025, both give L1 index 1 - another single inner table.",
                     "patches": [{"id": "tb", "set": {"highlight": [[3, 3], [4, 3]]}}]},
                    {"caption": "The stack page, VPN 1048575, gives L1 index 1023 - a third inner table. So the five pages touch exactly three distinct outer indices: 0, 1 and 1023.",
                     "patches": [{"id": "tb", "set": {"highlight": [[5, 3]]}},
                                 {"id": "lbl", "set": {"text": "L1 indices used: " + str(l1_idx)}}]},
                    {"caption": "The outer (level-1) table always exists and is exactly one page: 1024 entries x 4 B = 4 KB. Only its valid entries get an inner table.",
                     "patches": [{"id": "outer", "set": {"tone": "accent", "fill": "accent"}}]},
                    {"caption": "L1[0] gets one inner table holding the two code pages. Inner tables are also one page each (4 KB).",
                     "patches": [{"id": "in0", "set": {"tone": "accent", "fill": "accent", "label": "L1[0]\n2 pages"}},
                                 {"id": "ao0", "set": {"tone": "info"}}]},
                    {"caption": "L1[1] gets one inner table holding the two data pages.",
                     "patches": [{"id": "in1", "set": {"tone": "accent", "fill": "accent", "label": "L1[1]\n2 pages"}},
                                 {"id": "ao1", "set": {"tone": "info"}}]},
                    {"caption": "L1[1023] gets one inner table holding the single stack page. Entries that are invalid cost nothing - no table is allocated for them, which is the whole economy of the scheme.",
                     "patches": [{"id": "in2", "set": {"tone": "accent", "fill": "accent", "label": "L1[1023]\n1 page"}},
                                 {"id": "ao2", "set": {"tone": "info"}},
                                 {"id": "outer", "set": {"tone": "info", "fill": "none"}}]},
                    {"caption": f"Total: 1 outer + {counts[1]} inner = {total} tables x 4 KB = {nbytes // 1024} KB, against {single_kb} KB single-level - 256 times smaller. GATE 2003 answer: 16 KB (option C).",
                     "patches": [{"id": "ch", "set": {"bars": [{"label": "single", "value": single_kb, "tone": "danger"},
                                                                   {"label": "two-level", "value": nbytes // 1024, "tone": "success"}]}},
                                 {"id": "lbl", "set": {"text": f"1 + {counts[1]} tables x 4 KB = {nbytes // 1024} KB"}}]},
                ]}

    return responsive(build)


# ── 5. Three-level walk, 39-bit VA 9|9|9|12 (chain diagram) ─────────────────

VA39 = 0x123456789
FRAME39 = 987654


def three_level_walk():
    f = split_va(VA39, [9, 9, 9], 4096)
    l1v, l2v, l3v, ofv = f[0][2], f[1][2], f[2][2], f[3][2]
    pa = (FRAME39 << 12) | ofv

    def build(W):
        wide = W > 400
        pad = 20 if wide else 10
        n = 5
        bw = (W - 2 * pad - (n - 1) * 10) / n
        els = [{"id": "va", "type": "bits", "x": pad, "y": 46, "bits": bits_str(VA39, 39),
                "cell": num((W - 2 * pad) / 39), "highlight": []}]
        labels = ["L1 read", "L1 entry", "L2 read", "L2 entry", "L3 entry"]
        subs = [f"idx {l1v}", "-> L2 base", f"idx {l2v}", "-> L3 base", str(FRAME39)]
        if wide:
            pos = [(num(pad + i * (bw + 10)), 104, num(bw), 66) for i in range(5)]
            pay, accy, hh = 216, 312, 340
        else:
            pos = [(10, 104, 150, 60), (180, 104, 150, 60), (10, 178, 150, 60),
                   (180, 178, 150, 60), (95, 252, 150, 60)]
            pay, accy, hh = 336, 398, 430
        for i in range(5):
            els.append(box(f"b{i}", pos[i][0], pos[i][1], pos[i][2], pos[i][3],
                           labels[i] + "\n" + subs[i], tone="muted", size=11 if wide else 10))
            if i:
                els.append(arrow(f"a{i}", f"b{i-1}", f"b{i}", None, "muted"))
        els.append(box("pa", num(W / 2 - 75), pay, 150, 50, f"PA = 0x{pa:X}", tone="success", fill="success", size=12))
        els.append(arrow("a5", "b4", "pa", None, "info"))
        els.append(txt("acc", W / 2, accy, "memory accesses: 0", size=14, weight="bold"))
        return {"title": "A three-level walk: 39-bit address, split 9 | 9 | 9 | 12",
                "height": hh,
                "intro": f"A 39-bit virtual address 0x{VA39:X} with 4 KB pages and 8-byte entries: each level's table fits in one page (4 KB / 8 B = 512 = 2^9 entries), so 9 bits index each level. On a TLB miss the walk costs 3 table reads + 1 data read.",
                "elements": els,
                "steps": [
                    {"caption": f"0x{VA39:X} splits into L1 = {l1v} (bits 38-30), L2 = {l2v} (bits 29-21), L3 = {l3v} (bits 20-12) and offset 0x{ofv:X} (bits 11-0). Each table holds 4096/8 = 512 = 2^9 entries, so 9 bits per level.",
                     "patches": [{"id": "va", "set": {"highlight": list(range(0, 9))}},
                                 {"id": "b0", "set": {"tone": "accent", "fill": "accent"}}]},
                    {"caption": f"The PTBR points at the L1 table. First memory read: entry L1[{l1v}].",
                     "patches": [{"id": "b1", "set": {"tone": "accent", "fill": "accent"}},
                                 {"id": "acc", "set": {"text": "memory accesses: 1 (L1 entry)"}}]},
                    {"caption": f"L1[{l1v}] gives the base of an L2 table. Second memory read: entry L2[{l2v}] from that table.",
                     "patches": [{"id": "va", "set": {"highlight": list(range(9, 18))}},
                                 {"id": "b0", "set": {"tone": "muted", "fill": "none"}},
                                 {"id": "b1", "set": {"tone": "muted", "fill": "none"}},
                                 {"id": "b2", "set": {"tone": "accent", "fill": "accent", "label": f"L2 read\nidx {l2v}"}},
                                 {"id": "b3", "set": {"tone": "accent", "fill": "accent"}},
                                 {"id": "acc", "set": {"text": "memory accesses: 2 (L1 + L2 entries)"}}]},
                    {"caption": f"L2[{l2v}] gives the base of an L3 table. Third memory read: entry L3[{l3v}].",
                     "patches": [{"id": "va", "set": {"highlight": list(range(18, 27))}},
                                 {"id": "b2", "set": {"tone": "muted", "fill": "none", "label": "L2 read"}},
                                 {"id": "b3", "set": {"tone": "muted", "fill": "none"}},
                                 {"id": "b4", "set": {"tone": "accent", "fill": "accent"}},
                                 {"id": "acc", "set": {"text": "memory accesses: 3 (L1 + L2 + L3 entries)"}}]},
                    {"caption": f"L3[{l3v}] = frame {FRAME39}. The innermost entry holds the frame number of the data page.",
                     "patches": [{"id": "b4", "set": {"label": f"L3 entry\n{FRAME39}", "tone": "success", "fill": "success"}}]},
                    {"caption": f"Physical address = frame concatenated with the unchanged offset: 0x{FRAME39:X} << 12 | 0x{ofv:X} = 0x{pa:X}.",
                     "patches": [{"id": "va", "set": {"highlight": list(range(27, 39))}},
                                 {"id": "pa", "set": {"label": f"PA = 0x{pa:X}", "tone": "accent", "fill": "accent"}}]},
                    {"caption": f"The CPU reads the data at 0x{pa:X}: the fourth memory access. Three levels therefore cost 3 + 1 = 4 accesses on a TLB miss - the k+1 rule.",
                     "patches": [{"id": "acc", "set": {"text": "memory accesses: 4 (3 table reads + data)"}},
                                 {"id": "pa", "set": {"tone": "success", "fill": "success"}}]},
                    {"caption": "Each extra level costs exactly one more memory read on a miss. That is why the TLB (next lesson) matters: a TLB hit collapses this whole walk into a single data read.",
                     "patches": [{"id": "acc", "set": {"text": "k levels -> k+1 accesses; TLB hit -> 1"}}]},
                ]}

    return responsive(build)

# ── 6. PYQ walkthrough: 3-level memory of a 2 GB process (cse-2021-2-cs-48) ──

def three_level_memory():
    counts, nbytes = k_level_memory(2 * 1024**3, 39, [9, 9, 9], 4096, 8)
    single_kb = single_table_bytes(39, 4096, 8) // 1024
    n_pages = (2 * 1024**3) // 4096
    epb = entries_per_table(4096, 8)

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        rows = [["level", "per table", "tables"],
                ["L1 outer", str(epb), str(counts[0])],
                ["L2", str(epb), str(counts[1])],
                ["L3", str(epb), str(counts[2])],
                ["total", "", str(sum(counts))]]
        return {"title": "PYQ 2021: three-level tables for a 2 GB process - 4108 KB, not 1 GB",
                "height": 400 if wide else 430,
                "intro": "A process using 2 GB of a 39-bit address space (4 KB pages, 8-byte entries, 9 bits per level) needs 1 outer table, 2 level-2 tables and 1024 level-3 tables: 1027 pages = 4108 KB. GATE 2021 answer: 4108.",
                "elements": [
                    table_el("tb", pad, 56, (W - 2 * pad) / 3, 28, rows),
                    {"id": "ch", "type": "chart", "x": pad, "y": 230 if wide else 250, "w": W - 2 * pad, "h": 120,
                     "bars": [{"label": "single", "value": single_kb, "tone": "danger"}],
                     "max": single_kb, "unit": " KB", "label": "page-table memory for a 2 GB process"},
                    txt("note", W / 2, 216 if wide else 236, "", size=13 if wide else 11),
                ],
                "steps": [
                    {"caption": f"2 GB = 2^31 bytes = {n_pages} = 2^19 pages of 4 KB. A single-level table for the whole 39-bit space would be 2^27 entries x 8 B = 1 GB = {single_kb} KB per process - absurd for a 2 GB process.",
                     "patches": [{"id": "ch", "set": {"bars": [{"label": "single", "value": single_kb, "tone": "danger"}]}},
                                 {"id": "note", "set": {"text": f"2 GB = 2^19 pages; single-level table = {single_kb} KB"}}]},
                    {"caption": f"Each level-3 table holds 4 KB / 8 B = {epb} = 2^9 entries, so the 2^19 used pages need 2^19 / 2^9 = {counts[2]} level-3 tables.",
                     "patches": [{"id": "tb", "set": {"highlight": [[3, 2]]}},
                                 {"id": "note", "set": {"text": f"L3 tables = 2^19 / 2^9 = {counts[2]}"}}]},
                    {"caption": f"Each level-2 table holds {epb} pointers to L3 tables, so {counts[2]} L3 tables need ceil({counts[2]} / {epb}) = {counts[1]} level-2 tables.",
                     "patches": [{"id": "tb", "set": {"highlight": [[2, 2]]}},
                                 {"id": "note", "set": {"text": f"L2 tables = ceil({counts[2]} / {epb}) = {counts[1]}"}}]},
                    {"caption": "The outer level-1 table always exists and is exactly one table - it is the root the PTBR points at.",
                     "patches": [{"id": "tb", "set": {"highlight": [[1, 2]]}},
                                 {"id": "note", "set": {"text": "L1 = 1 (always)"}}]},
                    {"caption": f"Every table is one page (4 KB). Total = (1 + {counts[1]} + {counts[2]}) x 4 KB = {sum(counts)} x 4 KB = {nbytes // 1024} KB - about 256 times smaller than the 1 GB single-level table.",
                     "patches": [{"id": "tb", "set": {"highlight": [[4, 2]]}},
                                 {"id": "ch", "set": {"bars": [{"label": "single", "value": single_kb, "tone": "danger"},
                                                                 {"label": "3-level", "value": nbytes // 1024, "tone": "success"}]}},
                                 {"id": "note", "set": {"text": f"({sum(counts)}) x 4 KB = {nbytes // 1024} KB vs {single_kb} KB"}}]},
                    {"caption": f"GATE 2021 (2 marks) asks exactly this: minimum page-table memory = {nbytes // 1024} KB. Answer: 4108.",
                     "patches": [{"id": "note", "set": {"text": "answer: 4108 KB"}}]},
                    {"caption": "Why minimum? We assumed the 2 GB of used pages are contiguous, so they pack into as few L3 tables as possible. Scattered pages would need more tables.",
                     "patches": [{"id": "note", "set": {"text": "contiguous pages -> minimum; scattered -> more"}}]},
                    {"caption": "The pattern generalises: at each level, tables = ceil(tables below / entries per table), and the outer level is always 1. Count from the bottom up.",
                     "patches": [{"id": "tb", "set": {"tone": "muted"}},
                                 {"id": "note", "set": {"text": "count bottom-up: L3, then L2 = ceil(L3/512), L1 = 1"}}]},
                ]}

    return responsive(build)


# ── 7. Hashed page table walk with a collision (table) ───────────────────────

def hashed_walk():
    h = HashedPageTable(4)
    h.insert(1, 5, 100)
    h.insert(1, 9, 101)   # collides with vpn 5 in bucket 1
    h.insert(2, 2, 50)
    reads, frame = h.lookup(1, 9)
    reads5, frame5 = h.lookup(1, 5)

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        rows = [["bucket", "chain"]]
        for b in range(4):
            chain = ",".join(f"({p},{v})>{f}" for p, v, f in h.buckets[b]) or "empty"
            rows.append([str(b), chain])
        return {"title": "Hashed page table: hash the page number, walk the chain",
                "height": 300 if wide else 330,
                "intro": "A hashed page table has one bucket per hash value; entries that hash to the same bucket form a chain. Looking up (pid 1, vpn 9): hash 9 % 4 = bucket 1, then walk the chain until pid and vpn match.",
                "elements": [
                    txt("cap", W / 2, 34, "hash(vpn) = vpn % 4;  chain = (pid,vpn)>frame", size=13 if wide else 11, weight="bold"),
                    table_el("tb", pad, 56, (W - 2 * pad) / 2, 30, rows),
                    txt("note", W / 2, 240 if wide else 262, "", size=13 if wide else 11),
                    txt("acc", W / 2, 274 if wide else 296, "table reads: 0", size=14, weight="bold"),
                ],
                "steps": [
                    {"caption": "The table has 4 buckets here (in a real system: about one bucket per frame). Each entry stores (pid, vpn, frame) - the page number and process id are stored because several entries can share a bucket.",
                     "patches": [{"id": "tb", "set": {"highlight": [[2, 0], [2, 1]]}}]},
                    {"caption": "vpn 5 and vpn 9 of pid 1 both hash to bucket 1 (5 % 4 = 9 % 4 = 1) - a collision - so bucket 1 is a chain of two entries. vpn 2 of pid 2 sits alone in bucket 2.",
                     "patches": [{"id": "tb", "set": {"highlight": [[2, 1], [3, 1]]}}]},
                    {"caption": "Lookup of (pid 1, vpn 9): compute 9 % 4 = 1. Read the first entry of bucket 1: (1, 5) -> frame 100. The vpn does not match (5 != 9), so keep walking. Read count: 1.",
                     "patches": [{"id": "tb", "set": {"highlight": [[2, 1]]}},
                                 {"id": "note", "set": {"text": "bucket 1, entry 1: (pid 1, vpn 5) - no match"}},
                                 {"id": "acc", "set": {"text": "table reads: 1"}}]},
                    {"caption": f"Second entry of bucket 1: (1, 9) -> frame {frame}. Match after {reads} reads. The physical address is frame {frame} << 12 | offset, then the data read.",
                     "patches": [{"id": "tb", "set": {"highlight": [[2, 1]], "tone": "success"}},
                                 {"id": "note", "set": {"text": f"entry 2 matches: frame {frame}"}},
                                 {"id": "acc", "set": {"text": f"table reads: {reads}, +1 data = {reads + 1} accesses"}}]},
                    {"caption": f"Compare: looking up vpn 5 in the same bucket takes only {reads5} read, because it sits first in the chain. Two addresses that hash to the same bucket can cost different amounts - access time is not constant.",
                     "patches": [{"id": "tb", "set": {"tone": "muted"}},
                                 {"id": "note", "set": {"text": f"vpn 5: {reads5} read vs vpn 9: {reads} reads - varies"}}]},
                    {"caption": "The pid is compared too, so two processes can use the same vpn: an entry of another process in the chain is skipped, not matched.",
                     "patches": [{"id": "note", "set": {"text": "(pid, vpn) both compared - processes share the table safely"}}]},
                    {"caption": "Size tracks pages actually mapped, not the virtual space: B buckets with chains totalling one entry per mapped page. No address splitting is needed - any hash works.",
                     "patches": [{"id": "note", "set": {"text": "size ~ mapped pages; VA is not split into fields"}}]},
                    {"caption": f"Summary: hash -> bucket -> walk the chain comparing (pid, vpn). vpn 9 here cost {reads} table reads + 1 data read; the cost is the chain position, so it varies with collisions.",
                     "patches": [{"id": "acc", "set": {"text": f"chain walk: {reads} reads for vpn 9"}}]},
                ]}

    return responsive(build)


# ── 8. Inverted page table scan (table) ──────────────────────────────────────

def inverted_walk():
    inv = InvertedPageTable(8)
    inv.map(3, 7, 42)
    inv.map(6, 7, 43)
    reads42, frame42 = inv.lookup(7, 42)
    reads43, frame43 = inv.lookup(7, 43)

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        rows = [["frame", "pid", "vpn"]] + [[str(f), "-", "-"] for f in range(8)]
        rows[4] = ["3", "7", "42"]
        rows[7] = ["6", "7", "43"]
        return {"title": "Inverted page table: search by (pid, vpn) over the frames",
                "height": 380 if wide else 416,
                "intro": "An inverted page table has exactly one entry per physical frame; entry f stores which (pid, vpn) lives in frame f. Translating (pid 7, vpn 43) means scanning until the match: frame 6, after 7 reads.",
                "elements": [
                    txt("cap", W / 2, 34, "one entry per physical frame", size=14 if wide else 12, weight="bold"),
                    table_el("tb", pad, 56, (W - 2 * pad) / 3, 27, rows),
                    txt("note", W / 2, 316 if wide else 326, "", size=13 if wide else 11),
                    txt("acc", W / 2, 348 if wide else 380, "reads: 0", size=14, weight="bold"),
                ],
                "steps": [
                    {"caption": "Eight frames, so the table has exactly 8 entries - no matter how large the virtual address space is or how many processes run. Entry 3 holds (pid 7, vpn 42), entry 6 holds (pid 7, vpn 43).",
                     "patches": [{"id": "tb", "set": {"highlight": [[4, 0], [4, 1], [4, 2], [7, 0], [7, 1], [7, 2]]}}]},
                    {"caption": "Translate (pid 7, vpn 43): scan from frame 0. Frames 0, 1, 2 are empty; frame 3 has (7, 42) - the pid matches but the vpn does not. Reads so far: 4.",
                     "patches": [{"id": "tb", "set": {"highlight": [[1, 0], [2, 0], [3, 0], [4, 0], [4, 1], [4, 2]]}},
                                 {"id": "acc", "set": {"text": "reads: 4 (frames 0-3, no match)"}}]},
                    {"caption": "Frames 4 and 5 are empty. Continue the scan.",
                     "patches": [{"id": "tb", "set": {"highlight": [[5, 0], [6, 0]]}},
                                 {"id": "acc", "set": {"text": "reads: 6 (frames 0-5, no match)"}}]},
                    {"caption": f"Frame 6 holds (7, 43): match at frame {frame43} after {reads43} reads. The frame number found IS the answer - the physical address is frame {frame43} << 12 | offset, and the offset is never translated.",
                     "patches": [{"id": "tb", "set": {"highlight": [[7, 0], [7, 1], [7, 2]], "tone": "success"}},
                                 {"id": "note", "set": {"text": f"match at frame {frame43}: PA = {frame43} << 12 | offset"}},
                                 {"id": "acc", "set": {"text": f"reads: {reads43} + 1 data = {reads43 + 1} accesses"}}]},
                    {"caption": f"Contrast: (pid 7, vpn 42) would have been found at frame {frame42} after only {reads42} reads. Same table, same process, different cost - so the access time is NOT the same for all addresses.",
                     "patches": [{"id": "tb", "set": {"tone": "muted"}},
                                 {"id": "note", "set": {"text": f"vpn 42: {reads42} reads vs vpn 43: {reads43} - not constant"}}]},
                    {"caption": "This is exactly GATE 2022's false statement: 'access time with an inverted page table is always the same' is false for a linear scan; it becomes constant only with fully associative (parallel) hardware.",
                     "patches": [{"id": "note", "set": {"text": "GATE 2022: 'always the same' is FALSE without associative search"}}]},
                    {"caption": "Size: one entry per frame. A machine with 2^24 frames needs only 2^24 entries total, shared by ALL processes - no per-process tables at all. That is the inverted table's great strength.",
                     "patches": [{"id": "note", "set": {"text": "size = 2^(p-o) entries, shared by all processes"}}]},
                    {"caption": f"Summary: scan frames until (pid, vpn) matches; the index of the match is the frame number. vpn 43 cost {reads43} reads here, vpn 42 would cost {reads42} - position decides the cost.",
                     "patches": [{"id": "acc", "set": {"text": f"scan cost varies: {reads42} vs {reads43} reads"}}]},
                ]}

    return responsive(build)


# ── 9. PYQ walkthrough: min/max tables for 2000 pages (cse-2024-2-cs-54) ─────

def pyq_2024():
    epb = entries_per_table(4096, 4)          # 1024 pages per inner table
    n = 2000
    inner_min = math.ceil(n / epb)             # 2
    inner_max = min(n, epb)                    # 1024 (outer table has only 1024 entries)
    X = 1 + inner_min
    Y = 1 + inner_max
    total = X + Y                              # 1028

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        rows = [["case", "inner", "total"],
                ["min packed", f"ceil = {inner_min}", f"X = {X}"],
                ["max scatter", f"cap = {inner_max}", f"Y = {Y}"]]
        return {"title": "PYQ 2024: 2000 unique pages - minimum 3 tables, maximum 1025",
                "height": 360 if wide else 410,
                "intro": "A 10|10|12 two-level scheme, 2000 unique pages, inner tables allocated only when they have a valid entry. Packed tightly the pages need 2 inner tables (X = 3 total); scattered one-per-table they need 1024 (Y = 1025). X + Y = 1028 - the GATE 2024 answer.",
                "elements": [
                    table_el("tb", pad, 52, (W - 2 * pad) / 3, 30, rows),
                    {"id": "ch", "type": "chart", "x": pad, "y": 190 if wide else 230, "w": W - 2 * pad, "h": 110,
                     "bars": [{"label": "min X", "value": 0}], "max": Y, "unit": " tables",
                     "label": "total page tables of the process"},
                    txt("note", W / 2, 176 if wide else 216, "", size=13 if wide else 11),
                ],
                "steps": [
                    {"caption": f"Each inner table holds 4 KB / 4 B = {epb} entries, so it covers {epb} pages. The outer table is one page with {epb} entries and always exists.",
                     "patches": [{"id": "note", "set": {"text": f"inner table covers {epb} pages; outer always 1"}}]},
                    {"caption": f"Minimum: pack the {n} pages as tightly as possible - ceil({n}/{epb}) = {inner_min} inner tables suffice. Total X = 1 outer + {inner_min} = {X} tables.",
                     "patches": [{"id": "tb", "set": {"highlight": [[1, 1], [1, 2]]}},
                                 {"id": "ch", "set": {"bars": [{"label": "min X", "value": X, "tone": "success"}]}},
                                 {"id": "note", "set": {"text": f"X = 1 + ceil({n}/{epb}) = {X}"}}]},
                    {"caption": f"Maximum: spread the pages so each inner table has just one valid entry. You would like {n} inner tables, but the outer table has only {epb} entries, so at most {epb} inner tables can exist: min({n}, {epb}) = {inner_max}.",
                     "patches": [{"id": "tb", "set": {"highlight": [[2, 1], [2, 2]]}},
                                 {"id": "note", "set": {"text": f"cap: outer has only {epb} entries -> max {inner_max} inner"}}]},
                    {"caption": f"Total Y = 1 outer + {inner_max} inner = {Y} tables.",
                     "patches": [{"id": "ch", "set": {"bars": [{"label": "min X", "value": X, "tone": "success"},
                                                                 {"label": "max Y", "value": Y, "tone": "warning"}]}},
                                 {"id": "note", "set": {"text": f"Y = 1 + {inner_max} = {Y}"}}]},
                    {"caption": f"GATE 2024 asks for X + Y = {X} + {Y} = {total}. Answer: 1028 (NAT).",
                     "patches": [{"id": "note", "set": {"text": f"X + Y = {X} + {Y} = {total} -> answer 1028"}}]},
                    {"caption": "The trap: answering 1 + 2000 = 2001 ignores that the outer table caps the number of inner tables at 1024. The outer table is one page, so it has exactly 1024 entries.",
                     "patches": [{"id": "note", "set": {"text": "trap: 1 + 2000 forgets the outer cap of 1024"}}]},
                    {"caption": f"Memory check: X tables use {X} x 4 KB = {4 * X} KB; Y tables use {Y} x 4 KB = {4 * Y} KB. Both far below the 4 MB single-level table - the scheme wins either way.",
                     "patches": [{"id": "note", "set": {"text": f"{X} x 4 KB = {4 * X} KB vs {Y} x 4 KB = {4 * Y} KB vs 4096 KB single"}}]},
                    {"caption": f"Summary: minimum {X} tables (packed), maximum {Y} (one page per inner table, capped by the 1024 outer entries), X + Y = {total}. Count distinct outer indices - never assume all inner tables exist.",
                     "patches": [{"id": "tb", "set": {"tone": "muted"}},
                                 {"id": "note", "set": {"text": f"answer: X+Y = {total}"}}]},
                ]}

    return responsive(build)


# ── 10. PYQ walkthrough: outer index width b = 11 (cse-2025-2-cs-48) ────────

def pyq_2025():
    epb = entries_per_table(4096, 8)     # 512
    eb = entries_bits(4096, 8)           # 9
    b = 32 - off_bits(4096) - eb         # 11

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        cw = (W - 2 * pad) / 32.0
        return {"title": "PYQ 2025: the outer index b = 11 when inner entries are 8 bytes",
                "height": 250 if wide else 260,
                "intro": "A 2^32-byte logical space, 4096-byte pages, two-level paging, 8-byte inner entries, every table one 4096-byte page. The inner table holds 4096/8 = 512 = 2^9 entries, so 9 bits index it and b = 32 - 12 - 9 = 11. GATE 2025 answer: 11.",
                "elements": [
                    {"id": "va", "type": "bits", "x": pad, "y": 64, "bits": bits_str(0xABCD1234, 32),
                     "cell": num(cw), "highlight": []},
                    txt("t1", pad + cw * (b / 2), 46, "outer b bits", size=12 if wide else 11),
                    txt("t2", pad + cw * (b + eb / 2), 46, "inner 9 bits", size=12 if wide else 11),
                    txt("t3", pad + cw * (b + eb + 6), 46, "offset 12", size=12 if wide else 11),
                    box("v1", pad, 116, num(cw * b), 46, f"b = {b}", tone="muted", size=13),
                    box("v2", num(pad + cw * b + 8), 116, num(cw * eb), 46, f"inner = {eb}", tone="muted", size=13),
                    box("v3", num(pad + cw * (b + eb) + 16), 116, num(cw * 12), 46, "off = 12 bits", tone="muted", size=13),
                    txt("note", W / 2, 200, "", size=13 if wide else 11),
                ],
                "steps": [
                    {"caption": "The page size 4096 = 2^12 fixes the offset at 12 bits - the low 12 bits of the logical address.",
                     "patches": [{"id": "va", "set": {"highlight": list(range(32 - 12, 32))}},
                                 {"id": "v3", "set": {"tone": "accent", "fill": "accent"}},
                                 {"id": "note", "set": {"text": "offset = 12 bits (4096-byte pages)"}}]},
                    {"caption": f"All pages, including page tables, are 4096 bytes, and inner entries are 8 bytes: the inner table holds 4096/8 = {epb} = 2^{eb} entries - so the inner index is {eb} bits.",
                     "patches": [{"id": "va", "set": {"highlight": list(range(b, b + eb))}},
                                 {"id": "v2", "set": {"tone": "accent", "fill": "accent", "label": f"inner = {eb}"}},
                                 {"id": "note", "set": {"text": f"inner table: 4096/8 = {epb} = 2^{eb} entries -> {eb} bits"}}]},
                    {"caption": f"The remaining bits form the outer index: b = 32 - 12 - {eb} = {b}.",
                     "patches": [{"id": "va", "set": {"highlight": list(range(0, b))}},
                                 {"id": "v1", "set": {"tone": "accent", "fill": "accent", "label": f"b = {b}"}},
                                 {"id": "note", "set": {"text": f"b = 32 - 12 - {eb} = {b}"}}]},
                    {"caption": f"Check the total: b + inner + offset = {b} + {eb} + 12 = 32 bits - consistent.",
                     "patches": [{"id": "note", "set": {"text": f"{b} + {eb} + 12 = 32 - consistent"}}]},
                    {"caption": f"GATE 2025 (2 marks) asks for b: the answer is {b} (NAT).",
                     "patches": [{"id": "v1", "set": {"tone": "success", "fill": "success"}},
                                 {"id": "note", "set": {"text": f"answer: b = {b}"}}]},
                    {"caption": "Contrast: if the inner entries were 4 bytes (as in GATE 2002), the inner table would hold 1024 = 2^10 entries and the split would be the equal 10 | 10 | 12. Entry size changes the split - always recompute.",
                     "patches": [{"id": "note", "set": {"text": "4 B entries -> 2^10 per table -> 10|10|12 (GATE 2002)"}}]},
                    {"caption": "Do not assume an equal split: the question defines b as whatever bits remain after the offset and the inner index. Reading the givens beats pattern-matching to 10|10|12.",
                     "patches": [{"id": "note", "set": {"text": "read the question's definition of b - no equal-split assumption"}}]},
                    {"caption": f"Summary: offset 12 (page size), inner {eb} (page size / entry size), outer b = 32 - 12 - {eb} = {b}. Three divisions, no guessing - answer {b}.",
                     "patches": [{"id": "va", "set": {"highlight": []}},
                                 {"id": "note", "set": {"text": f"b = {b}; split {b}|{eb}|12"}}]},
                ]}

    return responsive(build)

# ── 11. PYQ walkthrough: PTE bit budgets 25/25/24 (cse-2008-cs-67) ───────────

def pyq_2008():
    tb = table_base_bits(36, 2048)   # 25
    fb = frame_bits(36, 4096)        # 24
    l2size = (1 << 9) * 4                     # 2^9 entries x 4 B = 2 KB (9-bit levels in 2|9|9|12)

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        rows = [["entry", "points at", "size", "bits"],
                ["L1", "L2 table", "2 KB", str(tb)],
                ["L2", "L3 table", "2 KB", str(tb)],
                ["L3", "frame", "4 KB", str(fb)]]
        return {"title": "PYQ 2008: bits in each entry - 25, 25 and 24 (option D)",
                "height": 360 if wide else 410,
                "intro": "36-bit physical addresses, 4 KB frames, 4-byte entries, VA split 2|9|9|12. A level-2/3 table has 2^9 x 4 B = 2 KB, stored 2 KB-aligned, so its base needs 36 - 11 = 25 bits; a frame needs 36 - 12 = 24 bits. GATE 2008 answer: D (25, 25, 24).",
                "elements": [
                    {"id": "pa", "type": "bits", "x": pad, "y": 60, "bits": bits_str(0, 36), "cell": num((W - 2 * pad) / 36), "highlight": []},
                    txt("t1", pad + (W - 2 * pad) * (tb / 72.0), 44, "25 bits: base of a 2 KB table", size=12 if wide else 11),
                    table_el("tb", pad, 100, (W - 2 * pad) / 4, 30, rows),
                    txt("note", W / 2, 290 if wide else 320, "", size=13 if wide else 11),
                ],
                "steps": [
                    {"caption": "A 36-bit physical address. The question: how many bits must an entry hold to point at the next-level table (or the frame)?",
                     "patches": [{"id": "note", "set": {"text": "36-bit PA; entries are 4 B; split 2|9|9|12"}}]},
                    {"caption": f"A level-2 or level-3 table has 2^9 entries of 4 B = {l2size} B = 2 KB. It is stored aligned to its own size (2 KB), so its base address has 11 low bits zero.",
                     "patches": [{"id": "tb", "set": {"highlight": [[1, 2], [2, 2]]}},
                                 {"id": "note", "set": {"text": f"L2/L3 table size = 2^9 x 4 B = 2 KB, 2 KB-aligned"}}]},
                    {"caption": f"A 2 KB-aligned base in a 36-bit space needs 36 - log2(2048) = 36 - 11 = {tb} bits. So L1 and L2 entries need {tb} bits each.",
                     "patches": [{"id": "pa", "set": {"highlight": list(range(0, tb))}},
                                 {"id": "tb", "set": {"highlight": [[1, 3], [2, 3]]}},
                                 {"id": "note", "set": {"text": f"36 - 11 = {tb} bits for a 2 KB table base"}}]},
                    {"caption": f"A level-3 entry points at a page frame: 4 KB-aligned, so it needs 36 - 12 = {fb} bits - that is exactly the frame number.",
                     "patches": [{"id": "pa", "set": {"highlight": list(range(0, fb))}},
                                 {"id": "tb", "set": {"highlight": [[3, 3]]}},
                                 {"id": "note", "set": {"text": f"36 - 12 = {fb} bits for a 4 KB frame (frame number)"}}]},
                    {"caption": f"The highlighted ranges on the 36-bit address show both: {tb} bits reach any 2 KB block, {fb} bits reach any 4 KB frame.",
                     "patches": [{"id": "note", "set": {"text": f"{tb} bits -> 2 KB granularity; {fb} bits -> 4 KB frames"}}]},
                    {"caption": f"Answer: L1 = {tb}, L2 = {tb}, L3 = {fb} bits - GATE 2008 option D.",
                     "patches": [{"id": "tb", "set": {"tone": "success"}},
                                 {"id": "note", "set": {"text": f"answer: {tb}, {tb}, {fb} (option D)"}}]},
                    {"caption": "General rule: an entry pointing at an s-byte aligned target in a p-bit physical space needs p - log2(s) bits. A frame is the special case s = page size.",
                     "patches": [{"id": "note", "set": {"text": "bits = p - log2(target size); frame -> p - o"}}]},
                    {"caption": "Trap: using the virtual width (32) instead of the physical width (36) gives 21/20 - wrong. The entry holds a physical address.",
                     "patches": [{"id": "note", "set": {"text": "trap: use physical width p, not the VA width"}}]},
                ]}

    return responsive(build)


# ── 12. PYQ walkthrough: how many levels for a 57-bit VA (cse-2023-cs-48) ────

def pyq_2023():
    eb = entries_bits(4096, 8)          # 9
    pn = 57 - off_bits(4096)             # 45
    L = levels_needed(57, 4096, 8)       # 5
    rows = [["level", "bits used", "left"]]
    c = 0
    for i in range(1, L + 1):
        c += eb
        rows.append([f"L{i}", str(c), str(max(pn - c, 0))])

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        note_y = 52 + 28 * (L + 1) + 26
        return {"title": "PYQ 2023: a 57-bit VA needs 5 levels (answer 5)",
                "height": note_y + 30 if wide else note_y + 40,
                "intro": f"57-bit virtual addresses, 4 KB pages, 8-byte entries: each table holds 512 = 2^{eb} entries, so one level consumes {eb} page-number bits. The 45 page-number bits need ceil(45/{eb}) = {L} levels. GATE 2023 answer: 5.",
                "elements": [
                    table_el("tb", pad, 52, (W - 2 * pad) / 3, 28, rows),
                    txt("note", W / 2, note_y, "", size=13 if wide else 11),
                ],
                "steps": [
                    {"caption": f"Page size 4 KB = 2^12, so the page number has 57 - 12 = {pn} bits. The offset is never part of the walk.",
                     "patches": [{"id": "note", "set": {"text": f"page-number bits = 57 - 12 = {pn}"}}]},
                    {"caption": f"Each table is one page: 4 KB / 8 B = 512 = 2^{eb} entries, so each level indexes {eb} bits.",
                     "patches": [{"id": "tb", "set": {"highlight": [[1, 1]]}},
                                 {"id": "note", "set": {"text": f"entries per table = 512 = 2^{eb} -> {eb} bits per level"}}]},
                    {"caption": f"After L1: {eb} bits consumed, {pn - eb} left. After L2: {2 * eb} consumed. After L3: {3 * eb}.",
                     "patches": [{"id": "tb", "set": {"highlight": [[2, 1], [3, 1], [4, 1]]}},
                                 {"id": "note", "set": {"text": f"cumulative: {eb}, {2 * eb}, {3 * eb} bits"}}]},
                    {"caption": f"After L4: {4 * eb} bits consumed, only {pn - 4 * eb} left - not enough for the {pn} page-number bits.",
                     "patches": [{"id": "tb", "set": {"highlight": [[5, 1]]}},
                                 {"id": "note", "set": {"text": f"4 levels cover only {4 * eb} of {pn} bits"}}]},
                    {"caption": f"After L5: {5 * eb} bits consumed >= {pn}, so all page-number bits are indexed. L = ceil({pn}/{eb}) = {L}.",
                     "patches": [{"id": "tb", "set": {"highlight": [[6, 1], [6, 2]], "tone": "success"}},
                                 {"id": "note", "set": {"text": f"L = ceil({pn}/{eb}) = {L} levels"}}]},
                    {"caption": f"GATE 2023 (2 marks) asks for the number of levels L: the answer is {L} (NAT).",
                     "patches": [{"id": "note", "set": {"text": f"answer: L = {L}"}}]},
                    {"caption": f"Cost check: {L} levels mean {L + 1} memory accesses on a TLB miss. Each extra level is one more memory read - the reason 64-bit chips cap the effective width.",
                     "patches": [{"id": "note", "set": {"text": f"{L} levels -> {L + 1} accesses on a miss"}}]},
                    {"caption": f"Summary: bits per level = log2(page size / entry size) = {eb}; L = ceil(page-number bits / bits per level) = ceil({pn}/{eb}) = {L}.",
                     "patches": [{"id": "tb", "set": {"tone": "muted"}},
                                 {"id": "note", "set": {"text": f"L = ceil({pn}/{eb}) = {L} -> answer {L}"}}]},
                ]}

    return responsive(build)


# ── 13. PYQ walkthrough: 24 MB cap -> 36-bit VA (cse-2015-2-cs-47) ──────────

def pyq_2015():
    fb = frame_bits(32, 8192)                     # 19
    flags = 5
    pte_bits = fb + flags                          # 24
    pte_bytes = pte_bits // 8                      # 3
    entries = (24 * 2**20) // pte_bytes            # 2^23
    ebits = entries.bit_length() - 1               # 23
    va_bits = ebits + off_bits(8192)               # 36
    lines = [
        f"frame bits = 32 - 13 = {fb}",
        f"flags = 1 valid + 1 dirty + 3 perm = {flags}",
        f"PTE = {fb} + {flags} = {pte_bits} bits = {pte_bytes} B",
        f"entries = 24 MB / {pte_bytes} B = 2^{ebits}",
        f"VA = entries x 8 KB = 2^{ebits + 13}",
        f"VA bits = {va_bits}  -> answer",
    ]

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        return {"title": "PYQ 2015-2: a 24 MB page-table cap implies a 36-bit VA (answer 36)",
                "height": 330 if wide else 360,
                "intro": "8 KB pages, 32-bit physical space, each entry carries valid + dirty + 3 permission bits plus the translation, and no process's table may exceed 24 MB. Working line by line gives a 36-bit virtual address. GATE 2015 answer: 36.",
                "elements": [
                    {"id": "code", "type": "code", "x": pad, "y": 52, "w": W - 2 * pad, "lineH": 34,
                     "lines": lines, "current": 0, "numbers": True, "size": 13 if wide else 11},
                    txt("note", W / 2, 290 if wide else 316, "", size=13 if wide else 11),
                ],
                "steps": [
                    {"caption": f"The entry must hold the frame number. With 8 KB pages (2^13) and a 32-bit physical space that is 32 - 13 = {fb} bits. Use the physical width, not the virtual one.",
                     "patches": [{"id": "code", "set": {"current": 0}},
                                 {"id": "note", "set": {"text": f"frame number = 32 - 13 = {fb} bits"}}]},
                    {"caption": f"Add the mandatory flags: 1 valid + 1 dirty + 3 permission = {flags} bits.",
                     "patches": [{"id": "code", "set": {"current": 1}},
                                 {"id": "note", "set": {"text": f"flags = {flags} bits"}}]},
                    {"caption": f"So each entry is {fb} + {flags} = {pte_bits} bits = {pte_bytes} bytes.",
                     "patches": [{"id": "code", "set": {"current": 2}},
                                 {"id": "note", "set": {"text": f"PTE = {pte_bits} bits = {pte_bytes} B"}}]},
                    {"caption": f"A 24 MB table cap then allows 24 MB / {pte_bytes} B = 2^{ebits} entries.",
                     "patches": [{"id": "code", "set": {"current": 3}},
                                 {"id": "note", "set": {"text": f"entries = 24 MB / {pte_bytes} B = 2^{ebits}"}}]},
                    {"caption": f"Virtual space = entries x page size = 2^{ebits} x 2^13 = 2^{va_bits} bytes.",
                     "patches": [{"id": "code", "set": {"current": 4}},
                                 {"id": "note", "set": {"text": f"VA space = 2^{ebits} x 2^13 = 2^{va_bits}"}}]},
                    {"caption": f"So the virtual address is {va_bits} bits. GATE 2015 (2 marks) answer: 36 (NAT).",
                     "patches": [{"id": "code", "set": {"current": 5}},
                                 {"id": "note", "set": {"text": f"answer: {va_bits}-bit VA"}}]},
                    {"caption": f"Reverse check: a {va_bits}-bit VA with 8 KB pages has 2^{ebits} pages; at {pte_bytes} B per entry the table is exactly 24 MB - the cap is tight, as 'maximum' says.",
                     "patches": [{"id": "note", "set": {"text": f"check: 2^{ebits} pages x {pte_bytes} B = 24 MB exactly"}}]},
                    {"caption": f"Summary: frame bits {fb} + flags {flags} -> {pte_bytes} B entries -> 2^{ebits} entries in 24 MB -> VA = {va_bits} bits. Answer 36.",
                     "patches": [{"id": "code", "set": {"current": 5, "marks": [5]}},
                                 {"id": "note", "set": {"text": f"answer: {va_bits}"}}]},
                ]}

    return responsive(build)


# ── 14. PYQ walkthrough: hashed vs inverted access time (cse-2022-cs-28) ────

def pyq_2022():
    h = HashedPageTable(4)
    h.insert(1, 5, 100)
    h.insert(1, 9, 101)
    h.insert(2, 2, 50)
    r5, _ = h.lookup(1, 5)
    r9, _ = h.lookup(1, 9)
    inv = InvertedPageTable(8)
    inv.map(3, 7, 42)
    inv.map(6, 7, 43)
    r42, _ = inv.lookup(7, 42)
    r43, _ = inv.lookup(7, 43)

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        return {"title": "PYQ 2022: neither hashed nor inverted access time is constant",
                "height": 330 if wide else 380,
                "intro": f"GATE 2022 asks which statement is true. The data: in the inverted table vpn 42 sits at frame 3 ({r42} reads) and vpn 43 at frame 6 ({r43} reads); in the hashed table vpn 5 costs {r5} read and vpn 9 costs {r9} reads. Both structures vary - 'always the same' is false for both.",
                "elements": [
                    {"id": "ch", "type": "chart", "x": pad, "y": 56, "w": W - 2 * pad, "h": 150,
                     "bars": [{"label": "inv 42", "value": 0}], "max": r43, "unit": " reads",
                     "label": "table reads before the match"},
                    txt("note", W / 2, 252 if wide else 272, "", size=13 if wide else 11),
                    txt("verdict", W / 2, 284 if wide else 306, "", size=14 if wide else 12, weight="bold"),
                ],
                "steps": [
                    {"caption": f"Inverted table (one entry per frame): vpn 42 is found at frame 3 after {r42} reads.",
                     "patches": [{"id": "ch", "set": {"bars": [{"label": "inv 42", "value": r42, "tone": "warning"}]}},
                                 {"id": "note", "set": {"text": f"inverted: (7,42) at frame 3 -> {r42} reads"}}]},
                    {"caption": f"Same table, vpn 43 sits at frame 6: {r43} reads. Position in the table decides the cost - the scan cannot know where the match is.",
                     "patches": [{"id": "ch", "set": {"bars": [{"label": "inv 42", "value": r42, "tone": "warning"},
                                                                  {"label": "inv 43", "value": r43, "tone": "danger"}]}},
                                 {"id": "note", "set": {"text": f"inverted: (7,43) at frame 6 -> {r43} reads"}}]},
                    {"caption": f"Hashed table: vpn 5 is first in its bucket chain - {r5} read.",
                     "patches": [{"id": "ch", "set": {"bars": [{"label": "inv 42", "value": r42, "tone": "warning"},
                                                                  {"label": "inv 43", "value": r43, "tone": "danger"},
                                                                  {"label": "hash 5", "value": r5, "tone": "info"}]}},
                                 {"id": "note", "set": {"text": f"hashed: vpn 5 first in chain -> {r5} read"}}]},
                    {"caption": f"vpn 9 shares the bucket with vpn 5 and sits second: {r9} reads. Two addresses with the same hash value cost different amounts - 'same hash -> same time' is false too.",
                     "patches": [{"id": "ch", "set": {"bars": [{"label": "inv 42", "value": r42, "tone": "warning"},
                                                                  {"label": "inv 43", "value": r43, "tone": "danger"},
                                                                  {"label": "hash 5", "value": r5, "tone": "info"},
                                                                  {"label": "hash 9", "value": r9, "tone": "accent"}]}},
                                 {"id": "note", "set": {"text": f"hashed: vpn 9 second in chain -> {r9} reads"}}]},
                    {"caption": "So: inverted access time depends on the entry's position (4 vs 7 reads here); hashed access time depends on the chain position (1 vs 2 reads). Neither is constant.",
                     "patches": [{"id": "note", "set": {"text": "both vary with position - neither is constant"}}]},
                    {"caption": "GATE 2022's false statement was 'memory access time using an inverted page table is always the same for all virtual addresses' - false, as the 4-vs-7 reads show. It is true only with fully associative parallel search.",
                     "patches": [{"id": "verdict", "set": {"text": "'always the same' = FALSE for inverted (and hashed)"}},
                                 {"id": "note", "set": {"text": "GATE 2022: constant-time claim is false without associative HW"}}]},
                    {"caption": "What IS true (the correct option): in a hashed page table, two addresses mapping to the same hash value CAN take different times (different chain positions) - exactly the vpn 5 vs vpn 9 case.",
                     "patches": [{"id": "verdict", "set": {"text": "same hash value CAN mean different times - TRUE"}}]},
                    {"caption": f"Summary: inverted cost {r42} vs {r43} reads by position; hashed cost {r5} vs {r9} reads by chain position. Variable cost is the price both structures pay for their small size.",
                     "patches": [{"id": "ch", "set": {"bars": [{"label": "inv 42", "value": r42, "tone": "warning"},
                                                                  {"label": "inv 43", "value": r43, "tone": "danger"},
                                                                  {"label": "hash 5", "value": r5, "tone": "success"},
                                                                  {"label": "hash 9", "value": r9, "tone": "success"}]}},
                                 {"id": "verdict", "set": {"text": "access time varies in both structures"}}]},
                ]}

    return responsive(build)


# ── 15. EMAT with a TLB: hit vs miss timelines (gantt + chart) ───────────────

def emat_scene():
    h, k, ttlb, tm = 0.9, 2, 10, 100
    e2 = emat(h, 2, ttlb, tm)     # 130
    e3 = emat(h, 3, ttlb, tm)     # 140
    e0 = emat(0.0, 2, ttlb, tm)   # 300
    hit_total = ttlb + tm                       # 110
    miss_total = ttlb + (k + 1) * tm            # 310

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        gw = W - 2 * pad
        return {"title": "EMAT: TLB hit vs miss on a two-level table - 130 ns",
                "height": 430 if wide else 470,
                "intro": f"Two-level paging, TLB hit ratio {h}, TLB access {ttlb} ns, memory access {tm} ns. Hit: {hit_total} ns. Miss: {miss_total} ns (TLB + 2 table reads + data). EMAT = {h} x {hit_total} + {round(1 - h, 6):g} x {miss_total} = {e2} ns.",
                "elements": [
                    txt("cap1", pad, 40, "TLB hit (90%):", size=13 if wide else 11, anchor="start", weight="bold"),
                    {"id": "g1", "type": "gantt", "x": pad, "y": 50, "w": gw, "h": 34, "t0": 0, "t1": hit_total,
                     "bars": []},
                    txt("cap2", pad, 122, "TLB miss (10%):", size=13 if wide else 11, anchor="start", weight="bold"),
                    {"id": "g2", "type": "gantt", "x": pad, "y": 132, "w": gw, "h": 34, "t0": 0, "t1": miss_total,
                     "bars": []},
                    {"id": "ch", "type": "chart", "x": pad, "y": 216, "w": gw, "h": 120,
                     "bars": [{"label": "hit part", "value": 0}], "max": e2, "unit": " ns",
                     "label": "EMAT = 0.9 x 110 + 0.1 x 310"},
                    txt("note", W / 2, 396 if wide else 412, "", size=13 if wide else 11),
                ],
                "steps": [
                    {"caption": f"On a TLB hit the frame number comes straight from the TLB: {ttlb} ns TLB access + {tm} ns for the one data read = {hit_total} ns total.",
                     "patches": [{"id": "g1", "set": {"bars": [{"from": 0, "to": ttlb, "label": "TLB", "tone": "info"},
                                                                  {"from": ttlb, "to": hit_total, "label": "data", "tone": "success"}]}}]},
                    {"caption": f"On a TLB miss the MMU walks both levels first: TLB {ttlb} ns + L1 read {tm} + L2 read {tm} + data read {tm} = {miss_total} ns - three memory accesses, the k+1 rule.",
                     "patches": [{"id": "g2", "set": {"bars": [{"from": 0, "to": ttlb, "label": "", "tone": "info"},
                                                                  {"from": ttlb, "to": ttlb + tm, "label": "L1", "tone": "warning"},
                                                                  {"from": ttlb + tm, "to": ttlb + 2 * tm, "label": "L2", "tone": "warning"},
                                                                  {"from": ttlb + 2 * tm, "to": miss_total, "label": "data", "tone": "success"}]}}]},
                    {"caption": f"EMAT = {h} x {hit_total} + {round(1 - h, 6):g} x {miss_total} = {h * hit_total} + {round((1 - h) * miss_total, 1)} = {e2} ns. The hit path contributes {h * hit_total} ns, the miss path {round((1 - h) * miss_total, 1)} ns.",
                     "patches": [{"id": "ch", "set": {"bars": [{"label": "hit part", "value": round(h * hit_total, 1), "tone": "success"},
                                                                  {"label": "miss part", "value": round((1 - h) * miss_total, 1), "tone": "warning"}]}},
                                 {"id": "note", "set": {"text": f"EMAT = {e2} ns"}}]},
                    {"caption": f"Every extra level adds one memory read on the miss path only: with 3 levels the miss is {ttlb + 4 * tm} ns and EMAT = {e3} ns - the TLB absorbs 90% of that penalty.",
                     "patches": [{"id": "note", "set": {"text": f"3 levels: miss {ttlb + 4 * tm} ns, EMAT {e3} ns"}}]},
                    {"caption": f"Without any TLB (hit ratio 0) the two-level EMAT would be {e0} ns = 3 memory accesses every time - the walk is the whole cost.",
                     "patches": [{"id": "note", "set": {"text": f"h=0: EMAT = {e0} ns = k+1 accesses"}}]},
                    {"caption": "General formula: EMAT = h(t_tlb + t_m) + (1-h)(t_tlb + (k+1) t_m). Plug in h, k, t_tlb, t_m - nothing else.",
                     "patches": [{"id": "note", "set": {"text": "EMAT = h(ttlb+tm) + (1-h)(ttlb+(k+1)tm)"}}]},
                    {"caption": f"Summary: hit {hit_total} ns, miss {miss_total} ns, EMAT = {h} x {hit_total} + {round(1 - h, 6):g} x {miss_total} = {e2} ns. GATE-style questions give h, k and the two times - compute both paths and mix.",
                     "patches": [{"id": "note", "set": {"text": f"answer: EMAT = {e2} ns"}},
                                 {"id": "ch", "set": {"bars": [{"label": "EMAT", "value": e2, "tone": "accent"}]}}]},
                ]}

    return responsive(build)


# ── 16. PTE bit layout: 32-bit and 16-bit entries (segmented bars) ──────────

def pte_layout():
    fb32 = frame_bits(32, 4096)                       # 20
    free32 = pte_free_bits(32, fb32)                  # 12  (cse-2002-b-67-c)
    fb16 = frame_bits(16, 512)                        # 7
    flags16 = 1 + 3 + 1                               # 5
    age16 = pte_free_bits(16, fb16 + flags16)         # 4   (cse-1999-b-67-c)

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        bw = W - 2 * pad
        s1a = bw * fb32 / 32.0
        s2a = bw * fb16 / 16.0
        s2b = bw * flags16 / 16.0
        return {"title": "What fits in a page-table entry: frame number plus flags",
                "height": 300 if wide else 330,
                "intro": f"A 32-bit entry with 4 KB pages and a 32-bit physical space: {fb32} bits of frame number leave {free32} bits for flags (GATE 2002: 12). A 16-bit entry with 512-byte pages: 7 frame bits + 5 flag bits leave {age16} aging bits (GATE 1999: 4).",
                "elements": [
                    txt("cap1", pad, 44, "32-bit PTE (4 KB pages, 32-bit PA):", size=13 if wide else 11, anchor="start", weight="bold"),
                    box("f1", pad, 56, num(s1a), 44, f"frame {fb32}", tone="info", size=12 if wide else 11),
                    box("x1", num(pad + s1a), 56, num(bw - s1a), 44, f"flags/free {free32}", tone="muted", size=12 if wide else 11),
                    txt("cap2", pad, 146, "16-bit PTE (512 B pages, 2^16 space):", size=13 if wide else 11, anchor="start", weight="bold"),
                    box("f2", pad, 158, num(s2a), 44, f"frame {fb16}", tone="info", size=12 if wide else 11),
                    box("g2", num(pad + s2a), 158, num(s2b), 44, f"flags {flags16}", tone="warning", size=12 if wide else 11),
                    box("x2", num(pad + s2a + s2b), 158, num(bw - s2a - s2b), 44, f"aging {age16}", tone="muted", size=12 if wide else 11),
                    txt("note", W / 2, 252 if wide else 276, "", size=13 if wide else 11),
                ],
                "steps": [
                    {"caption": f"A last-level entry must hold the frame number: physical bits minus offset bits = 32 - 12 = {fb32} bits.",
                     "patches": [{"id": "f1", "set": {"tone": "accent", "fill": "accent"}},
                                 {"id": "note", "set": {"text": f"frame number = p - o = 32 - 12 = {fb32} bits"}}]},
                    {"caption": f"Everything left in the 32-bit entry is free for flags: 32 - {fb32} = {free32} bits. GATE 2002 asks exactly this - answer 12.",
                     "patches": [{"id": "x1", "set": {"tone": "success", "fill": "success"}},
                                 {"id": "note", "set": {"text": f"free = 32 - {fb32} = {free32} bits (GATE 2002: 12)"}}]},
                    {"caption": f"Second layout (GATE 1999): 2^16-byte spaces, 512-byte pages. Frame number = 16 - 9 = {fb16} bits.",
                     "patches": [{"id": "f2", "set": {"tone": "accent", "fill": "accent"}},
                                 {"id": "note", "set": {"text": f"frame = 16 - 9 = {fb16} bits"}}]},
                    {"caption": f"Mandatory flags: 1 valid + 3 protection + 1 dirty = {flags16} bits.",
                     "patches": [{"id": "g2", "set": {"tone": "warning", "fill": "warning"}},
                                 {"id": "note", "set": {"text": f"flags = 1 + 3 + 1 = {flags16} bits"}}]},
                    {"caption": f"What remains for aging: 16 - {fb16} - {flags16} = {age16} bits. GATE 1999 answer: 4.",
                     "patches": [{"id": "x2", "set": {"tone": "success", "fill": "success"}},
                                 {"id": "note", "set": {"text": f"aging = 16 - {fb16} - {flags16} = {age16} bits (GATE 1999: 4)"}}]},
                    {"caption": "Rule: free bits = entry width - (p - o) - mandatory flags, always using the PHYSICAL width p. Using the virtual width is the classic wrong answer.",
                     "patches": [{"id": "note", "set": {"text": "free = width - (p - o) - flags; p = physical bits"}}]},
                    {"caption": f"Summary: 32-bit PTE -> {free32} free bits (answer 12); 16-bit PTE -> {age16} aging bits (answer 4). Subtract the frame number first, flags second, whatever is left is yours.",
                     "patches": [{"id": "note", "set": {"text": f"answers: {free32} and {age16}"}},
                                 {"id": "f1", "set": {"tone": "info", "fill": "none"}},
                                 {"id": "x1", "set": {"tone": "muted", "fill": "none"}},
                                 {"id": "f2", "set": {"tone": "info", "fill": "none"}},
                                 {"id": "g2", "set": {"tone": "muted", "fill": "none"}},
                                 {"id": "x2", "set": {"tone": "muted", "fill": "none"}}]},
                ]}

    return responsive(build)


SCENES = {
    "os-mem-pt-size-problem": pt_size_problem,
    "os-mem-va-split": va_split,
    "os-mem-2level-walk": two_level_walk,
    "os-mem-2level-tables": two_level_tables,
    "os-mem-3level-walk": three_level_walk,
    "os-mem-3level-memory": three_level_memory,
    "os-mem-hashed-walk": hashed_walk,
    "os-mem-inverted-walk": inverted_walk,
    "os-mem-ml-pyq-2024": pyq_2024,
    "os-mem-ml-pyq-2025": pyq_2025,
    "os-mem-pyq-2008": pyq_2008,
    "os-mem-pyq-2023": pyq_2023,
    "os-mem-ml-pyq-2015": pyq_2015,
    "os-mem-pyq-2022": pyq_2022,
    "os-mem-ml-emat": emat_scene,
    "os-mem-pte-layout": pte_layout,
}

if __name__ == "__main__":
    for name, fn in SCENES.items():
        print(save_viz(name, fn()))
