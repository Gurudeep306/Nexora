"""Scenes for OS Chapter 5, Lesson 5 (multilevel, hashed and inverted page tables),
generated from memlib_05.

    python3 content/gate-notes/_checks/os/_viz_ch5_l05.py --write   # regenerate
    python3 content/gate-notes/_checks/os/_viz_ch5_l05.py           # check they are current
"""
import sys
import pathlib

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from memlib_05 import (  # noqa: E402
    save_viz, split_va, single_table_bytes, entries_per_table, entries_bits,
    tables_used, k_level_memory, levels_needed, table_base_bits, frame_bits,
    pte_free_bits, off_bits, HashedPageTable, InvertedPageTable,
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


# ── 1. Why one big page table is too large ────────────────────────────────────

def pt_size_problem():
    # (label, table MB, note)
    cases = [
        ("32-bit VA, 4 KB, 4 B", single_table_bytes(32, 4096, 4) // 2**20, "2^20 entries x 4 B = 4 MB, per process"),
        ("40-bit VA, 16 KB, 6 B", single_table_bytes(40, 16384, 6) // 2**20, "2^26 entries x 6 B = 384 MB, per process"),
        ("39-bit VA, 4 KB, 8 B", single_table_bytes(39, 4096, 8) // 2**20, "2^27 entries x 8 B = 1 GB, per process"),
    ]
    big64 = (1 << (64 - 12)) * 8  # 64-bit VA, 4 KB pages, 8 B entries

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        bars = [{"label": c[0], "value": c[1]} for c in cases]
        els = [
            {"id": "ch", "type": "chart", "x": pad + (10 if wide else 0), "y": 60, "w": W - 2 * pad - (150 if wide else 0), "h": 170,
             "bars": [{"label": cases[0][0], "value": 0}], "max": 1024, "unit": " MB", "label": "one single-level page table per process"},
            txt("note", W / 2, 270 if wide else 262, "", size=13 if wide else 11),
            txt("cap", W / 2, 36, "Page-table size = number of virtual pages x entry size", size=14 if wide else 12, weight="bold"),
        ]
        return {"title": "A single-level page table is sized by the virtual address space",
                "height": 310,
                "intro": "A page table has one entry for every virtual page, not every physical frame. The number of entries comes from the virtual address space, so a bigger virtual space means a bigger table, for every process, whether it uses the pages or not.",
                "elements": els,
                "steps": [
                    {"caption": "One entry per virtual page: with 32-bit addresses and 4 KB pages there are 2^32 / 2^12 = 2^20 = about a million pages, so the table has 2^20 entries.",
                     "patches": [{"id": "ch", "set": {"bars": [dict(bars[0], value=0)]}}]},
                    {"caption": "At 4 bytes per entry the table is 2^20 x 4 B = 4 MB — for every process, even one that uses a few pages. A machine with many processes pays this many times over.",
                     "patches": [{"id": "ch", "set": {"bars": [dict(bars[0], tone="warning")]}},
                                 {"id": "note", "set": {"text": "2^20 entries x 4 B = 4 MB per process"}}]},
                    {"caption": "A 40-bit virtual space with 16 KB pages and 48-bit entries needs 2^26 entries x 6 B = 384 MB per process — larger than many whole memories.",
                     "patches": [{"id": "ch", "set": {"bars": [dict(bars[0], tone="warning"), dict(bars[1], tone="danger")]}},
                                 {"id": "note", "set": {"text": "2^26 entries x 6 B = 384 MB per process"}}]},
                    {"caption": "A 39-bit space with 4 KB pages and 8-byte entries needs 2^27 x 8 B = 1 GB per process. And a full 64-bit space would need 2^52 x 8 B = 32 PiB per process: impossible. This is why one flat table cannot work, and why this lesson exists.",
                     "patches": [{"id": "ch", "set": {"bars": [dict(bars[0], tone="warning"), dict(bars[1], tone="danger"), dict(bars[2], tone="danger")]}},
                                 {"id": "note", "set": {"text": "64-bit VA would need 2^52 x 8 B = 32 PiB per process"}}]},
                ]}

    return responsive(build)


# ── 2. Splitting the virtual address (two-level) ─────────────────────────────

VA32 = 0x00401ABC  # L1 = 1, L2 = 1, offset = 0xABC


def va_split():
    fields = split_va(VA32, [10, 10], 4096)
    (l1n, l1b, l1v), (l2n, l2b, l2v), (ofn, ofb, ofv) = fields
    bits = bits_str(VA32, 32)

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        cw = (W - 2 * pad) / 32.0
        els = [
            {"id": "va", "type": "bits", "x": pad, "y": 60, "bits": bits, "cell": num(cw), "highlight": []},
            txt("t1", pad + cw * (l1b / 2), 44, "L1 index: bits 31-22 (10 bits)", size=12 if wide else 10),
            txt("t2", pad + cw * (l1b + l2b / 2), 44, "L2 index: bits 21-12 (10 bits)", size=12 if wide else 10),
            txt("t3", pad + cw * (l1b + l2b + ofb / 2), 44, "offset: bits 11-0 (12 bits)", size=12 if wide else 10),
            box("v1", pad, 110, num(cw * l1b), 44, f"L1 = {l1v}", tone="muted", size=13),
            box("v2", pad + num(cw * l1b) + 8, 110, num(cw * l2b), 44, f"L2 = {l2v}", tone="muted", size=13),
            box("v3", pad + num(cw * (l1b + l2b)) + 16, 110, num(cw * ofb), 44, f"offset = 0x{ofv:X}", tone="muted", size=13),
            txt("note", W / 2, 190, "", size=13 if wide else 11),
        ]
        return {"title": "Two-level paging splits the virtual address 10 | 10 | 12",
                "height": 230,
                "intro": f"A 32-bit virtual address 0x{VA32:08X} with 4 KB pages and 4-byte entries: the top 10 bits index the outer table, the next 10 bits index an inner table, the last 12 bits are the offset inside the page.",
                "elements": els,
                "steps": [
                    {"caption": f"The address 0x{VA32:08X} in binary. The page size 4 KB = 2^12 fixes the offset at 12 bits; the remaining 20 page-number bits are split equally: 10 + 10, because each table must fit in one page (4 KB / 4 B = 1024 = 2^10 entries).",
                     "patches": [{"id": "va", "set": {"highlight": list(range(0, 10))}}]},
                    {"caption": f"Top 10 bits = {l1v}: this is the index into the outer (level-1) page table.",
                     "patches": [{"id": "va", "set": {"highlight": list(range(10, 20))}},
                                 {"id": "v1", "set": {"label": f"L1 = {l1v}", "tone": "accent", "fill": "accent"}},
                                 {"id": "note", "set": {"text": f"L1 index = {l1v} -> outer page table entry {l1v}"}}]},
                    {"caption": f"Next 10 bits = {l2v}: the index into the inner (level-2) table that the outer entry points to.",
                     "patches": [{"id": "va", "set": {"highlight": list(range(20, 30))}},
                                 {"id": "v2", "set": {"label": f"L2 = {l2v}", "tone": "accent", "fill": "accent"}},
                                 {"id": "note", "set": {"text": f"L2 index = {l2v} -> inner page table entry {l2v}"}}]},
                    {"caption": f"Low 12 bits = 0x{ofv:X}: the byte offset inside the page. It is copied unchanged into the physical address.",
                     "patches": [{"id": "va", "set": {"highlight": list(range(30, 32)) + list(range(30, 32))[:0] or list(range(30, 32))}},
                                 {"id": "v3", "set": {"label": f"offset = 0x{ofv:X}", "tone": "accent", "fill": "accent"}},
                                 {"id": "note", "set": {"text": f"offset 0x{ofv:X} is not translated: physical address = frame number << 12 | 0x{ofv:X}"}}]},
                ]}

    return responsive(build)


# ── 3. The two-level walk ────────────────────────────────────────────────────

WALK_VA = 0x00401ABC
WALK_FRAME = 1837


def two_level_walk():
    l1v, l2v, ofv = split_va(WALK_VA, [10, 10], 4096)[0][2], split_va(WALK_VA, [10, 10], 4096)[1][2], split_va(WALK_VA, [10, 10], 4096)[2][2]
    pa = (WALK_FRAME << 12) | ofv

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        bw = 250 if wide else 200
        x1 = pad
        x2 = pad + bw + 60 if wide else pad + bw + 40
        x3 = pad
        x4 = pad + bw + 60 if wide else pad + bw + 40
        els = [
            {"id": "va", "type": "bits", "x": pad, "y": 46, "bits": bits_str(WALK_VA, 32), "cell": num((W - 2 * pad) / 32.0), "highlight": []},
            box("l1", x1, 110, bw, 52, f"L1 table (in frame 100)", tone="muted"),
            box("e1", x2, 110, bw, 52, f"L1[{l1v}] -> L2 table in frame 200", tone="muted"),
            box("l2", x3, 210, bw, 52, f"L2 table (in frame 200)", tone="muted"),
            box("e2", x4, 210, bw, 52, f"L2[{l2v}] -> page in frame {WALK_FRAME}", tone="muted"),
            box("pa", W / 2 - bw / 2, 310, bw, 52, f"PA = 0x{pa:08X}", tone="success", fill="success"),
            txt("acc", W / 2, 396, "memory accesses: 0", size=14, weight="bold"),
            arrow("a1", "va", "l1", "index L1", "info"),
            arrow("a2", "l1", "e1", None, "muted"),
            arrow("a3", "e1", "l2", "base + L2 index", "info"),
            arrow("a4", "l2", "e2", None, "muted"),
            arrow("a5", "e2", "pa", "frame | offset", "info"),
        ]
        return {"title": "A two-level page table walk: two table reads plus the data read",
                "height": 420,
                "intro": f"Translating 0x{WALK_VA:08X}: the MMU reads the outer entry, then the inner entry, then the data — three memory accesses when the TLB misses.",
                "elements": els,
                "steps": [
                    {"caption": f"The MMU splits 0x{WALK_VA:08X} into L1 = {l1v}, L2 = {l2v}, offset = 0x{ofv:X}. The page-table base register (PTBR) points at the outer table, kept in frame 100.",
                     "patches": [{"id": "va", "set": {"highlight": list(range(0, 10))}},
                                 {"id": "l1", "set": {"tone": "accent", "fill": "accent", "label": f"L1 table (frame 100), read entry {l1v}"}},
                                 {"id": "acc", "set": {"text": "memory accesses: 1 (L1 entry)"}}]},
                    {"caption": f"L1[{l1v}] holds the base of the inner table: frame 200. This is the first memory read.",
                     "patches": [{"id": "e1", "set": {"tone": "accent", "fill": "accent"}},
                                 {"id": "l1", "set": {"tone": "muted", "fill": "none", "label": "L1 table (in frame 100)"}}]},
                    {"caption": f"Now the MMU reads L2[{l2v}] from the inner table in frame 200 — the second memory read. It contains the frame number {WALK_FRAME}.",
                     "patches": [{"id": "va", "set": {"highlight": list(range(10, 20))}},
                                 {"id": "l2", "set": {"tone": "accent", "fill": "accent", "label": f"L2 table (frame 200), read entry {l2v}"}},
                                 {"id": "acc", "set": {"text": "memory accesses: 2 (L1 + L2 entries)"}}]},
                    {"caption": f"L2[{l2v}] = frame {WALK_FRAME}. The physical address is frame number concatenated with the unchanged offset: 0x{WALK_FRAME:X} << 12 | 0x{ofv:X} = 0x{pa:08X}.",
                     "patches": [{"id": "e2", "set": {"tone": "accent", "fill": "accent"}},
                                 {"id": "l2", "set": {"tone": "muted", "fill": "none", "label": "L2 table (in frame 200)"}},
                                 {"id": "pa", "set": {"label": f"PA = 0x{pa:08X}", "tone": "success", "fill": "success"}}]},
                    {"caption": "The CPU now reads the data at 0x%08X — the third memory access. On a TLB miss a two-level translation costs 3 memory accesses; the TLB exists to avoid the two table reads." % pa,
                     "patches": [{"id": "acc", "set": {"text": "memory accesses: 3 (L1 + L2 + data)"}}]},
                ]}

    return responsive(build)


# ── 4. How many tables does a process use? (cse-2003-cs-79 numbers) ──────────

PAGES_2003 = [0x00000000, 0x00001000, 0x00400000, 0x00401000, 0xFFFFF000]


def two_level_tables():
    vpns = [p >> 12 for p in PAGES_2003]
    l1_idx = sorted({v >> 10 for v in vpns})
    counts, total, nbytes = tables_used(vpns, [10, 10], 4096, 4)
    single = single_table_bytes(32, 4096, 4)

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        bw = 150 if wide else 118
        gap = 14 if wide else 8
        n = len(l1_idx)
        total_w = n * bw + (n - 1) * gap
        x0 = (W - total_w) / 2
        els = [
            box("outer", W / 2 - 160 if wide else W / 2 - 130, 46, 320 if wide else 260, 54,
                f"outer table: 1024 entries x 4 B = 4 KB (1 page)", tone="info"),
            txt("lbl", W / 2, 122, "", size=13),
        ]
        for i, idx in enumerate(l1_idx):
            els.append(box(f"in{i}", x0 + i * (bw + gap), 140, bw, 62,
                           f"inner table #{i}\nL1[{idx}]", tone="muted", size=12))
            els.append(arrow(f"ao{i}", "outer", f"in{i}", f"entry {idx}", "muted"))
        els.append({"id": "ch", "type": "chart", "x": pad, "y": 240, "w": W - 2 * pad - (170 if wide else 0), "h": 130,
                    "bars": [{"label": "single-level", "value": 4096, "tone": "danger"}], "max": 4096, "unit": " KB", "label": "page-table memory for this process"})
        return {"title": "A process pays only for the tables its pages actually touch",
                "height": 390,
                "intro": "Five pages of one process: two code pages at 0x0, two data pages at 0x400000, one stack page at 0xFFFFF000. They touch three outer entries, so only three inner tables exist.",
                "elements": els,
                "steps": [
                    {"caption": "The process uses 5 pages: VPNs 0, 1 (code), 1024, 1025 (data) and 1048575 (stack). A single-level table would still reserve 2^20 entries x 4 B = 4 MB.",
                     "patches": [{"id": "ch", "set": {"bars": [{"label": "single-level", "value": 4096, "tone": "danger"}]}}]},
                    {"caption": f"The outer (level-1) table always exists and is one page: 1024 entries x 4 B = 4 KB. Its entries 0, 1 and 1023 are valid — the five pages fall into exactly three outer indices: {l1_idx}.",
                     "patches": [{"id": "outer", "set": {"tone": "accent", "fill": "accent"}},
                                 {"id": "lbl", "set": {"text": f"L1 indices used: {l1_idx}  (entries 0, 1, 1023)"}},
                                 {"id": "in0", "set": {"tone": "accent", "fill": "accent", "label": f"inner table 0\nL1[0]: pages 0, 1"}},
                                 {"id": "ao0", "set": {"tone": "info"}}]},
                    {"caption": "Each valid outer entry gets one inner table (also one page, 4 KB): L1[0] covers the two code pages, L1[1] the two data pages.",
                     "patches": [{"id": "in1", "set": {"tone": "accent", "fill": "accent", "label": f"inner table 1\nL1[1]: pages 1024, 1025"}},
                                 {"id": "ao1", "set": {"tone": "info"}}]},
                    {"caption": "L1[1023] gets the third inner table, holding the single stack page. Entries that are invalid cost nothing — no table is allocated for them.",
                     "patches": [{"id": "in2", "set": {"tone": "accent", "fill": "accent", "label": "inner table 1023\nL1[1023]: page 1048575"}},
                                 {"id": "ao2", "set": {"tone": "info"}},
                                 {"id": "outer", "set": {"tone": "info", "fill": "none"}}]},
                    {"caption": f"Total: 1 outer + {counts[1]} inner = {total} tables x 4 KB = {nbytes // 1024} KB, against 4 MB for a single-level table — about 256 times smaller for this process. This is exactly why multilevel tables win.",
                     "patches": [{"id": "ch", "set": {"bars": [{"label": "single-level", "value": 4096, "tone": "danger"},
                                                                 {"label": "two-level, 5 pages", "value": nbytes // 1024, "tone": "success"}]}},
                                 {"id": "lbl", "set": {"text": f"1 + {counts[1]} tables x 4 KB = {nbytes // 1024} KB"}}]},
                ]}

    return responsive(build)


# ── 5. Three-level walk (39-bit VA, 9|9|9|12) ────────────────────────────────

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
        els = [{"id": "va", "type": "bits", "x": pad, "y": 44, "bits": bits_str(VA39, 39), "cell": num(bw / 39 * 39 / 39 * (W - 2 * pad) / 39), "highlight": []}]
        labels = ["L1 table", "L1 entry", "L2 table", "L2 entry", "L3 entry -> frame"]
        subs = [f"PTBR, read idx {l1v}", f"-> L2 base", f"read idx {l2v}", f"-> L3 base", f"L3[{l3v}] = frame {FRAME39}"]
        for i in range(5):
            els.append(box(f"b{i}", pad + i * (bw + 10), 100, bw, 64, labels[i] + "\n" + subs[i], tone="muted", size=11 if wide else 10))
            if i:
                els.append(arrow(f"a{i}", f"b{i-1}", f"b{i}", None, "muted"))
        els.append(box("pa", W / 2 - bw / 2, 210, bw, 50, f"PA = 0x{pa:09X}", tone="success", fill="success", size=12))
        els.append(arrow("a5", "b4", "pa", "frame | offset", "info"))
        els.append(txt("acc", W / 2, 300, "memory accesses: 0", size=14, weight="bold"))
        return {"title": "A three-level walk: 39-bit address, split 9 | 9 | 9 | 12",
                "height": 330,
                "intro": f"A 39-bit virtual address 0x{VA39:X} with 4 KB pages and 8-byte entries: each level's table fits in one page (4 KB / 8 B = 512 = 2^9 entries), so 9 bits index each level.",
                "elements": els,
                "steps": [
                    {"caption": f"0x{VA39:X} splits into L1 = {l1v} (bits 38-30), L2 = {l2v} (bits 29-21), L3 = {l3v} (bits 20-12) and offset 0x{ofv:X} (bits 11-0). Each table holds 512 entries, so 9 bits per level.",
                     "patches": [{"id": "va", "set": {"highlight": list(range(0, 9))}},
                                 {"id": "b0", "set": {"tone": "accent", "fill": "accent"}},
                                 {"id": "acc", "set": {"text": "memory accesses: 1 (L1 entry)"}}]},
                    {"caption": f"L1[{l1v}] gives the base of an L2 table: second memory read.",
                     "patches": [{"id": "va", "set": {"highlight": list(range(9, 18))}},
                                 {"id": "b0", "set": {"tone": "muted", "fill": "none"}},
                                 {"id": "b1", "set": {"tone": "accent", "fill": "accent"}},
                                 {"id": "b2", "set": {"tone": "accent", "fill": "accent"}},
                                 {"id": "acc", "set": {"text": "memory accesses: 2 (L1 + L2 entries)"}}]},
                    {"caption": f"L2[{l2v}] gives the base of an L3 table: third memory read.",
                     "patches": [{"id": "va", "set": {"highlight": list(range(18, 27))}},
                                 {"id": "b1", "set": {"tone": "muted", "fill": "none"}},
                                 {"id": "b3", "set": {"tone": "accent", "fill": "accent"}},
                                 {"id": "acc", "set": {"text": "memory accesses: 3 (L1 + L2 + L3 entries)"}}]},
                    {"caption": f"L3[{l3v}] = frame {FRAME39}: fourth memory read. PA = 0x{FRAME39:X} << 12 | 0x{ofv:X} = 0x{pa:X}, then the data read is the fifth access.",
                     "patches": [{"id": "va", "set": {"highlight": list(range(27, 39))}},
                                 {"id": "b2", "set": {"tone": "muted", "fill": "none"}},
                                 {"id": "b4", "set": {"tone": "accent", "fill": "accent"}},
                                 {"id": "acc", "set": {"text": "memory accesses: 4 table reads, +1 for data = 5"}}]},
                ]}

    return responsive(build)


# ── 6. Memory for a 3-level table of a 2 GB process (cse-2021-2-cs-48) ───────

def three_level_memory():
    counts, nbytes = k_level_memory(2 * 1024**3, 39, [9, 9, 9], 4096, 8)
    single = single_table_bytes(39, 4096, 8)

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        els = [
            {"id": "ch", "type": "chart", "x": pad, "y": 56, "w": W - 2 * pad - (150 if wide else 0), "h": 160,
             "bars": [{"label": "single-level, full VA", "value": single // 2**20, "tone": "danger"}], "max": 1100, "unit": " MB", "label": "page-table memory for a 2 GB process (39-bit VA)"},
            txt("note", W / 2, 250, "", size=13 if wide else 11),
            txt("cap", W / 2, 34, "Tables per level: L1 + L2 + L3", size=14 if wide else 12, weight="bold"),
        ]
        return {"title": "Three-level tables for a 2 GB process: 4108 KB, not 1 GB",
                "height": 300,
                "intro": "A process using 2 GB of a 39-bit address space (4 KB pages, 8-byte entries, 9 bits per level) needs 1 outer table, 2 level-2 tables and 1024 level-3 tables: 1027 pages = 4108 KB.",
                "elements": els,
                "steps": [
                    {"caption": "2 GB = 2^31 bytes = 2^19 pages of 4 KB. A single-level table for the whole 39-bit space would be 2^27 entries x 8 B = 1 GB per process.",
                     "patches": [{"id": "ch", "set": {"bars": [{"label": "single-level, full VA", "value": single // 2**20, "tone": "danger"}]}}]},
                    {"caption": "Each level-3 table holds 4 KB / 8 B = 512 entries, so the 2^19 used pages need 2^19 / 2^9 = 1024 level-3 tables.",
                     "patches": [{"id": "note", "set": {"text": "L3 tables = 2^19 pages / 512 = 1024"}}]},
                    {"caption": "Each level-2 table holds 512 pointers to L3 tables, so 1024 L3 tables need ceil(1024 / 512) = 2 level-2 tables; the outer level-1 table is always exactly one.",
                     "patches": [{"id": "note", "set": {"text": "L2 tables = ceil(1024 / 512) = 2,  L1 = 1"}}]},
                    {"caption": f"Total = (1 + 2 + 1024) x 4 KB = 1027 x 4 KB = {nbytes // 1024} KB — about 256 times smaller than the 1 GB single-level table.",
                     "patches": [{"id": "ch", "set": {"bars": [{"label": "single-level, full VA", "value": single // 2**20, "tone": "danger"},
                                                                 {"label": "three-level (2 GB used)", "value": nbytes // 2**20, "tone": "success"}]}},
                                 {"id": "note", "set": {"text": f"(1 + 2 + 1024) tables x 4 KB = {nbytes // 1024} KB"}}]},
                ]}

    return responsive(build)


# ── 7. Hashed page table walk with a collision ───────────────────────────────

def hashed_walk():
    h = HashedPageTable(4)
    h.insert(1, 5, 100)
    h.insert(1, 9, 101)   # collides with vpn 5 in bucket 1
    h.insert(2, 2, 50)
    reads, frame = h.lookup(1, 9)

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        rows = [["bucket", "chain (pid, vpn -> frame)"]]
        for b in range(4):
            chain = ", ".join(f"({p},{v})->{f}" for p, v, f in h.buckets[b]) or "empty"
            rows.append([f"{b}  (vpn % 4 = {b})", chain])
        els = [
            txt("cap", W / 2, 34, "hash(vpn) = vpn % 4", size=14 if wide else 12, weight="bold"),
            {"id": "tb", "type": "table", "x": pad, "y": 56, "cellW": (W - 2 * pad) / 2, "cellH": 30, "rows": rows, "header": True, "mono": True},
            txt("note", W / 2, 210, "", size=13 if wide else 11),
            txt("acc", W / 2, 244, "table reads: 0", size=14, weight="bold"),
        ]
        return {"title": "Hashed page table: hash the page number, walk the chain",
                "height": 280,
                "intro": "A hashed page table has one bucket per hash value; entries that hash to the same bucket form a chain. Looking up (pid 1, vpn 9): hash 9 % 4 = bucket 1, then walk the chain until pid and vpn match.",
                "elements": els,
                "steps": [
                    {"caption": "The table has 4 buckets here (in a real system: about the number of frames). Each entry stores (pid, vpn, frame). vpn 5 and vpn 9 of pid 1 both hash to bucket 1 — a collision — so bucket 1 is a chain of two.",
                     "patches": [{"id": "tb", "set": {"highlight": [[2, 0], [2, 1]]}}]},
                    {"caption": "Lookup of (pid 1, vpn 9): compute 9 % 4 = 1. Read bucket 1, first entry: (1, 5) -> frame 100. The vpn does not match (5 != 9), so keep walking: read 1.",
                     "patches": [{"id": "tb", "set": {"highlight": [[2, 1]]}},
                                 {"id": "note", "set": {"text": "bucket 1, entry 1: (pid 1, vpn 5) — no match"}},
                                 {"id": "acc", "set": {"text": "table reads: 1"}}]},
                    {"caption": f"Second entry of bucket 1: (1, 9) -> frame {frame}. Match after {reads} reads. The physical address is frame {frame} concatenated with the offset, then the data is read.",
                     "patches": [{"id": "tb", "set": {"highlight": [[2, 1]], "tone": "success"}},
                                 {"id": "note", "set": {"text": f"entry 2 matches: frame {frame} -> PA = {frame} << 12 | offset"}},
                                 {"id": "acc", "set": {"text": f"table reads: {reads}, +1 for data = {reads + 1} accesses"}}]},
                    {"caption": "The table's size tracks the pages actually used, not the whole virtual space. But the cost is not fixed: vpn 5 would have been found in 1 read, vpn 9 needed 2 — collisions make the access time vary.",
                     "patches": [{"id": "tb", "set": {"tone": "muted"}},
                                 {"id": "note", "set": {"text": "access time depends on the chain length (1 read for vpn 5, 2 for vpn 9)"}}]},
                ]}

    return responsive(build)


# ── 8. Inverted page table ───────────────────────────────────────────────────

def inverted_walk():
    inv = InvertedPageTable(8)
    inv.map(3, 7, 42)
    inv.map(6, 7, 43)
    reads, frame = inv.lookup(7, 43)

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        rows = [["frame", "pid", "vpn"]] + [[str(f), "-", "-"] for f in range(8)]
        for f, (p, v) in [(3, (7, 42)), (6, (7, 43))]:
            rows[f + 1] = [str(f), str(p), str(v)]
        els = [
            txt("cap", W / 2, 34, "one entry per physical frame — indexed by frame, not by page", size=13 if wide else 10, weight="bold"),
            {"id": "tb", "type": "table", "x": pad, "y": 56, "cellW": (W - 2 * pad) / 3, "cellH": 26, "rows": rows, "header": True, "mono": True},
            txt("note", W / 2, 300, "", size=13 if wide else 11),
            txt("acc", W / 2, 332, "reads: 0", size=14, weight="bold"),
        ]
        return {"title": "Inverted page table: search by (pid, vpn) over the frames",
                "height": 360,
                "intro": "An inverted page table has exactly one entry per physical frame; entry f stores which (pid, vpn) lives in frame f. Translating (pid 7, vpn 43) means scanning until the match: frame 6, after 7 reads.",
                "elements": els,
                "steps": [
                    {"caption": "Eight frames, so the table has exactly 8 entries — no matter how large the virtual address space is. Entry 3 holds (pid 7, vpn 42), entry 6 holds (pid 7, vpn 43).",
                     "patches": [{"id": "tb", "set": {"highlight": [[4, 0], [4, 1], [4, 2], [7, 0], [7, 1], [7, 2]]}}]},
                    {"caption": "Translate (pid 7, vpn 43): scan from frame 0. Frames 0, 1, 2 are empty; frame 3 has (7, 42) — pid matches but vpn does not. Reads so far: 4.",
                     "patches": [{"id": "tb", "set": {"highlight": [[1, 0], [2, 0], [3, 0], [4, 0], [4, 1], [4, 2]]}},
                                 {"id": "acc", "set": {"text": "reads: 4 (frames 0-3 scanned, no match)"}}]},
                    {"caption": f"Frames 4, 5 empty. Frame 6 holds (7, 43): match at frame {frame} after {reads} reads. The physical address is simply frame {frame} << 12 | offset — the offset is never translated.",
                     "patches": [{"id": "tb", "set": {"highlight": [[5, 0], [6, 0], [7, 0], [7, 1], [7, 2]], "tone": "success"}},
                                 {"id": "note", "set": {"text": f"match at frame {frame}: PA = {frame} << 12 | offset"}},
                                 {"id": "acc", "set": {"text": f"reads: {reads} + 1 for data = {reads + 1} accesses"}}]},
                    {"caption": "The table is small (one entry per frame, so a 2^24-frame machine needs only 2^24 entries), but the search cost is not constant: vpn 42 would be found in 4 reads, vpn 43 in 7. That is why the statement 'access time is always the same' is false for an inverted page table without associative hardware.",
                     "patches": [{"id": "tb", "set": {"tone": "muted"}},
                                 {"id": "note", "set": {"text": "4 reads for vpn 42 vs 7 for vpn 43: not constant"}}]},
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
}

if __name__ == "__main__":
    for name, fn in SCENES.items():
        print(save_viz(name, fn()))
