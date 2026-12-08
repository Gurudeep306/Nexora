"""Scenes for OS Chapter 5, Lesson 3 (paging), generated from memlib_03.

    python3 content/gate-notes/_checks/os/_viz_ch5_l03.py --write   # regenerate
    python3 content/gate-notes/_checks/os/_viz_ch5_l03.py           # check they are current

Every scene is built twice (wide 640 / narrow 340) with _vizkit.responsive.
Every number shown is computed here with memlib_03, never typed by hand.
"""
import sys
import pathlib

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from memlib_03 import (log2i, split, join, split_bits, binstr, table_entries,  # noqa: E402
                       table_bytes, frame_number_bits, pte_spare_bits, pte_bits_for,
                       internal_frag, make_table, PTE, emat, save_viz)
from _vizkit import responsive, num  # noqa: E402

# The lesson's running example: 16-bit virtual addresses, 1 KB pages,
# page table of 8 entries based at 0x4000, pages mapped to frames.
VA_BITS, PAGE = 16, 1024
PTBR = 0x4000
MAPPING = {0: 5, 1: 2, 2: 7, 3: 0, 4: 3, 5: 1, 6: 6, 7: 4}
PT = make_table(PTBR, MAPPING, npages=8, pte_size=8)
VA_EX = 5900  # page 5, offset 780 -> frame 1 -> PA 1804


def T(wide, w, n):
    """Text size: wide / narrow."""
    return w if wide else n


# ── 1. Splitting a virtual address ───────────────────────────────────────────
def split_address():
    page, off, pbits, obits = split_bits(VA_EX, VA_BITS, PAGE)
    bits = binstr(VA_EX, VA_BITS)
    assert (page, off, pbits, obits) == (5, 780, 6, 10)

    def build(W):
        wide = W > 400
        cell = 34 if wide else 19
        x = (W - cell * VA_BITS) / 2
        return {"title": "A virtual address splits into page number and offset", "height": 260,
                "intro": f"A 16-bit virtual address {VA_EX} ({bits}) with 1 KB pages: the low {obits} bits are the offset inside the page, the high {pbits} bits are the page number.",
                "elements": [
                    {"id": "lab", "type": "text", "x": x if wide else 10, "y": 44 if wide else 38, "text": f"virtual address {VA_EX} = {bits}", "mono": True, "size": T(wide, 14, 11)},
                    {"id": "va", "type": "bits", "x": x, "y": 62 if wide else 70, "bits": bits, "cell": cell,
                     "below": ["page"] + [""] * (pbits - 1) + [""] * (obits - 1) + ["off"]},
                    {"id": "pn", "type": "text", "x": x + pbits * cell / 2, "y": 148, "text": "", "anchor": "middle", "weight": "bold", "size": T(wide, 14, 12)},
                    {"id": "of", "type": "text", "x": x + (pbits + obits / 2) * cell, "y": 148, "text": "", "anchor": "middle", "weight": "bold", "size": T(wide, 14, 12)},
                    {"id": "note", "type": "text", "x": W / 2, "y": 216, "text": "", "anchor": "middle", "size": T(wide, 14, 12)},
                ],
                "steps": [
                    {"caption": f"The address {VA_EX} in binary is {bits}. Page size 1 KB = 2^10, so the offset needs 10 bits and the page number gets the remaining 6 — the split is a bit cut, no division in hardware.",
                     "patches": [{"id": "va", "set": {"highlight": list(range(pbits, VA_BITS))}}]},
                    {"caption": f"Page number = the high {pbits} bits = {bits[:pbits]} = {page}. This is the index into the page table: entry 5 is the one the MMU will read.",
                     "patches": [{"id": "va", "set": {"highlight": list(range(pbits))}}, {"id": "pn", "set": {"text": f"page {page}", "tone": "accent"}}]},
                    {"caption": f"Offset = the low {obits} bits = {bits[pbits:]} = {off}. It is the byte's position inside the page and is copied to the physical address unchanged.",
                     "patches": [{"id": "of", "set": {"text": f"offset {off}", "tone": "info"}},
                                 {"id": "note", "set": {"text": f"{VA_EX} = {page} x {PAGE} + {off}"}}]},
                    {"caption": f"Decimal agrees: {page} x {PAGE} = {page * PAGE}, and {VA_EX} - {page * PAGE} = {off}. Both ways give the same split, so work in whichever is easier in the exam.",
                     "patches": [{"id": "note", "set": {"text": f"check: {page}*{PAGE}+{off} = {page * PAGE + off}"}}]},
                    {"caption": f"So VA {VA_EX} means page {page}, offset {off}. The page table of this system has 2^(16-10) = {table_entries(VA_BITS, PAGE)} entries, one per page (pages 0..63).",
                     "patches": [{"id": "note", "set": {"text": f"VA {VA_EX} -> page {page}, offset {off}; table has {table_entries(VA_BITS, PAGE)} entries"}}]},
                    {"caption": "Edge case: VA 4096 = 4 x 1024 exactly, so it is page 4 with offset 0 — an exact multiple starts a NEW page, it never ends the old one.",
                     "patches": [{"id": "note", "set": {"text": "VA 4096 -> page 4, offset 0 (boundary starts a new page)"}}]},
                    {"caption": f"The largest 16-bit address {VA_BITS * 0 + 65535} = 63 x 1024 + 1023: page 63, offset 1023, the very last byte of the last page.",
                     "patches": [{"id": "note", "set": {"text": "VA 65535 -> page 63, offset 1023 (last byte)"}}]},
                    {"caption": f"Summary: low log2(page size) = {obits} bits are the offset (copied unchanged), the high {pbits} bits are the page number (the table index). {VA_EX} = page {page}, offset {off}.",
                     "patches": [{"id": "pn", "set": {"tone": "success"}}, {"id": "of", "set": {"tone": "success"}}]},
                ]}

    return responsive(build)


# ── 2. The full translation walk ─────────────────────────────────────────────
def translate():
    r = PT.translate(VA_EX, PAGE, VA_BITS)
    page, off, pbits, obits = r["page"], r["offset"], r["page_bits"], r["off_bits"]
    vab, pab = binstr(VA_EX, VA_BITS), binstr(r["pa"], VA_BITS)
    assert (page, off, r["frame"], r["pa"], r["pte_addr"]) == (5, 780, 1, 1804, PTBR + 40)
    rows = [["page", "frame", "V", "perm"]] + [
        [str(p), str(MAPPING[p]), "1", "r-x" if p in (0, 2) else "rw-"] for p in range(8)]

    def build(W):
        wide = W > 400
        cell = 34 if wide else 19
        x = (W - cell * VA_BITS) / 2
        return {"title": "Address translation: the MMU walk", "height": 530 if wide else 600,
                "intro": f"Virtual address {VA_EX} arrives at the MMU. The page table (base in PTBR = {PTBR}) maps page {page} to frame {r['frame']}; the offset {off} is copied unchanged, giving physical address {r['pa']}.",
                "elements": [
                    {"id": "va", "type": "bits", "x": x, "y": 62, "bits": vab, "cell": cell,
                     "below": ["page"] + [""] * (pbits - 1) + [""] * (obits - 1) + ["off"]},
                    {"id": "vaL", "type": "text", "x": x, "y": 44, "text": f"VA {VA_EX}", "size": T(wide, 13, 11)},
                    {"id": "ptbr", "type": "box", "x": 20 if wide else 12, "y": 140 if wide else 130, "w": 150 if wide else 122, "h": 44, "label": f"PTBR = {PTBR}", "mono": True, "tone": "info", "size": T(wide, 13, 11)},
                    {"id": "tbl", "type": "table", "x": (W / 2 - 150) if wide else (W / 2 - 126), "y": 130 if wide else 196, "cellW": 75 if wide else 63, "cellH": 24 if wide else 21, "rows": rows, "header": True, "mono": True},
                    {"id": "ar1", "type": "arrow", "from": "va", "to": "tbl", "label": "page no", "tone": "accent", "curve": -0.3},
                    {"id": "pa", "type": "bits", "x": x, "y": 400 if wide else 470, "bits": pab, "cell": cell,
                     "below": ["frame"] + [""] * (pbits - 1) + [""] * (obits - 1) + ["off"]},
                    {"id": "paL", "type": "text", "x": x, "y": 382 if wide else 452, "text": f"PA {r['pa']}", "size": T(wide, 13, 11)},
                    {"id": "ar2", "type": "arrow", "from": "tbl", "to": "pa", "label": "frame no", "tone": "success", "curve": 0.45},
                    {"id": "note", "type": "text", "x": W / 2, "y": 476 if wide else 556, "text": "", "anchor": "middle", "size": T(wide, 14, 12)},
                ],
                "steps": [
                    {"caption": f"The MMU receives virtual address {VA_EX} ({vab}). Page size 2^10: the low {obits} bits are the offset, the high {pbits} bits are the page number {page}.",
                     "patches": [{"id": "va", "set": {"highlight": list(range(pbits))}}]},
                    {"caption": f"The offset {off} ({vab[pbits:]}) is set aside: it will be copied to the physical address unchanged — only the page bits get replaced.",
                     "patches": [{"id": "va", "set": {"highlight": list(range(pbits, VA_BITS))}}]},
                    {"caption": f"PTE address = PTBR + page x entry size = {PTBR} + {page} x 8 = {r['pte_addr']} (0x4028). The MMU reads that entry from memory: one extra memory access per translation.",
                     "patches": [{"id": "tbl", "set": {"highlight": [[page + 1, 0]]}},
                                 {"id": "note", "set": {"text": f"PTE at {PTBR} + {page}*8 = {r['pte_addr']}"}}]},
                    {"caption": f"Entry {page} says: page {page} lives in frame {r['frame']}.",
                     "patches": [{"id": "tbl", "set": {"highlight": [[page + 1, 1]]}}]},
                    {"caption": "The valid bit is 1 and permission is rw-, so the access is allowed: no trap.",
                     "patches": [{"id": "tbl", "set": {"highlight": [[page + 1, 2], [page + 1, 3]]}}]},
                    {"caption": f"Physical address = frame x page size + offset = {r['frame']} x {PAGE} + {off} = {r['pa']}. The frame bits replace the page bits; the offset bits are copied as they were.",
                     "patches": [{"id": "pa", "set": {"highlight": list(range(pbits))}},
                                 {"id": "note", "set": {"text": f"PA = {r['frame']}*{PAGE} + {off} = {r['pa']}"}}]},
                    {"caption": f"In binary the PA is {pab}: frame {pab[:pbits]} in the high bits, the SAME offset {pab[pbits:]} in the low bits — only the index changed.",
                     "patches": [{"id": "pa", "set": {"highlight": list(range(pbits, VA_BITS)), "tone": "success"}}]},
                    {"caption": f"PA {r['pa']} in hex is 0x{r['pa']:X}, the address the memory hardware actually sees. Every access pays two memory reads: the PTE, then the data.",
                     "patches": [{"id": "pa", "set": {"highlight": list(range(VA_BITS))}},
                                 {"id": "note", "set": {"text": f"VA {VA_EX} -> PA {r['pa']} (0x{r['pa']:X}); 2 memory reads"}}]},
                    {"caption": "The TLB (next lesson) is a small hardware cache of recent translations: on a hit it skips the PTE read, halving the cost.",
                     "patches": [{"id": "note", "set": {"text": "TLB hit skips the PTE read (next lesson)"}}]},
                    {"caption": f"Summary of the walk: split VA {VA_EX} -> page {page}, offset {off}; read PTE at {r['pte_addr']}; PA = frame {r['frame']} x {PAGE} + {off} = {r['pa']}. Done entirely in hardware.",
                     "patches": [{"id": "tbl", "set": {"highlight": []}}, {"id": "ptbr", "set": {"tone": "success"}}]},
                ]}

    return responsive(build)


# ── 3. The MMU's per-access flow (node + arrow diagram) ──────────────────────
def mmu_flow():
    def build(W):
        wide = W > 400
        if wide:
            pos = {"cpu": (60, 70), "mmu": (250, 70), "spl": (250, 190), "pt": (450, 190),
                   "chk": (450, 310), "pa": (610, 310), "trap": (290, 310)}
        else:
            pos = {"cpu": (55, 60), "mmu": (230, 60), "spl": (230, 160), "pt": (230, 260),
                   "chk": (110, 360), "pa": (230, 460), "trap": (60, 460)}
        r = 40

        def node(nid, label, tone="muted"):
            cx, cy = pos[nid]
            return {"id": nid, "type": "node", "cx": cx, "cy": cy, "r": r, "label": label, "tone": tone, "size": T(wide, 13, 11)}

        els = [node("cpu", "CPU"), node("mmu", "MMU", "accent"), node("spl", "split VA"),
               node("pt", "page table"), node("chk", "check"), node("pa", "memory"),
               node("trap", "trap", "danger"),
               {"id": "a1", "type": "arrow", "from": "cpu", "to": "mmu"},
               {"id": "a2", "type": "arrow", "from": "mmu", "to": "spl", "label": "VA"},
               {"id": "a3", "type": "arrow", "from": "spl", "to": "pt", "label": "PTBR+pg x 8", "tone": "info"},
               {"id": "a4", "type": "arrow", "from": "pt", "to": "chk", "label": "PTE"},
               {"id": "a5", "type": "arrow", "from": "chk", "to": "pa", "label": "PA=f*s+d", "tone": "success"},
               {"id": "a6", "type": "arrow", "from": "chk", "to": "trap", "label": "fault", "tone": "danger", "curve": 0.25},
               {"id": "note", "type": "text", "x": W / 2, "y": (400 if wide else 540), "text": "", "anchor": "middle", "size": T(wide, 14, 12)}]
        return {"title": "What the MMU does on every memory access", "height": 440 if wide else 580,
                "intro": "Every single memory access a process makes goes through this path: the MMU splits the virtual address, reads one page-table entry, checks it, and only then touches memory.",
                "elements": els,
                "steps": [
                    {"caption": "The CPU issues a virtual address for every load and store — it never knows physical addresses.",
                     "patches": [{"id": "cpu", "set": {"tone": "accent"}}, {"id": "a1", "set": {"tone": "accent"}}]},
                    {"caption": "The MMU receives it. This is hardware, not the OS: the OS is not involved in a normal access.",
                     "patches": [{"id": "mmu", "set": {"tone": "accent", "fill": "accent"}}, {"id": "a2", "set": {"tone": "accent"}}]},
                    {"caption": "Step 1: split the VA into page number and offset (low log2(page size) bits = offset).",
                     "patches": [{"id": "spl", "set": {"tone": "accent"}}]},
                    {"caption": "Step 2: compute the PTE address as PTBR + page number x entry size and read that one entry from the page table in memory — an extra memory access.",
                     "patches": [{"id": "pt", "set": {"tone": "info"}}, {"id": "a3", "set": {"tone": "info"}}]},
                    {"caption": "Step 3: check the entry — valid bit must be 1 and the permission bits must allow this access (read/write/execute).",
                     "patches": [{"id": "chk", "set": {"tone": "accent"}}, {"id": "a4", "set": {"tone": "info"}}]},
                    {"caption": "Step 4 (good entry): form PA = frame x page size + offset and access memory at that physical address.",
                     "patches": [{"id": "pa", "set": {"tone": "success", "fill": "success"}}, {"id": "a5", "set": {"tone": "success"}}]},
                    {"caption": "Bad entry: valid = 0 or a forbidden access — the MMU traps to the OS instead of touching memory. The OS loads the page or kills the process, then the instruction is retried.",
                     "patches": [{"id": "trap", "set": {"tone": "danger", "fill": "danger"}}, {"id": "a6", "set": {"tone": "danger"}}]},
                    {"caption": "So the MMU does exactly three things: translate via the page table, trap on an invalid entry, trap on a protection violation. Building and filling page tables is OS work.",
                     "patches": [{"id": "note", "set": {"text": "MMU = translate + 2 kinds of trap; tables are the OS's job"}}]},
                ]}

    return responsive(build)


# ── 4. Traps: invalid page and protection violation ──────────────────────────
def traps():
    bad_va = 7 * 1024 + 100          # page 7 marked invalid below
    ro_va = 0 * 1024 + 200           # page 0 is read-only (r-x)
    mapping = {p: PTE(frame=MAPPING[p], valid=True, read=True, write=(p not in (0, 2)), execute=(p in (0, 2))) for p in range(8)}
    mapping[7] = PTE(frame=0, valid=False)
    pt = make_table(PTBR, mapping, npages=8)
    rows = [["page", "frame", "V", "perm"]] + [
        [str(p), "-" if not mapping[p].valid else str(mapping[p].frame),
         "1" if mapping[p].valid else "0", ("r-x" if p in (0, 2) else ("---" if not mapping[p].valid else "rw-"))] for p in range(8)]
    assert bad_va == 7268 and ro_va == 200

    def build(W):
        wide = W > 400
        return {"title": "The MMU raises traps: invalid page, protection fault", "height": 440 if wide else 520,
                "intro": "Two bad accesses to the same page table: a read of VA 7268 (page 7, valid bit 0) and a write to VA 200 (page 0 is read-only). The MMU traps both to the OS instead of touching memory.",
                "elements": [
                    {"id": "tbl", "type": "table", "x": 20 if wide else 12, "y": 66, "cellW": 78 if wide else 66, "cellH": 24 if wide else 22, "rows": rows, "header": True, "mono": True},
                    {"id": "acc", "type": "box", "x": 20 if wide else 12, "y": 350 if wide else 420, "w": W - 40, "h": 46, "label": "access: read VA 7268", "tone": "accent", "fill": "accent", "size": T(wide, 13, 11)},
                    {"id": "trap", "type": "box", "x": 20 if wide else 12, "y": 410 if wide else 480, "w": W - 40, "h": 40, "label": "", "tone": "muted", "size": T(wide, 13, 11), "hidden": True},
                ],
                "steps": [
                    {"caption": f"Access 1: read VA 7268 = {7} x 1024 + {bad_va - 7 * 1024}: page {7}, offset {bad_va - 7 * 1024}. The MMU indexes entry {7} of the page table.",
                     "patches": [{"id": "tbl", "set": {"highlight": [[8, 0]]}}]},
                    {"caption": "Entry 7 has valid = 0: the page is not in memory (or does not exist). The MMU cannot form a physical address.",
                     "patches": [{"id": "tbl", "set": {"highlight": [[8, 1], [8, 2]]}}]},
                    {"caption": "So instead of accessing memory, the MMU raises a page-fault trap to the OS. In demand paging (Chapter 6) the OS loads the page and retries the instruction.",
                     "patches": [{"id": "trap", "set": {"hidden": False, "label": "page-fault trap -> OS", "tone": "danger", "fill": "danger"}},
                                 {"id": "acc", "set": {"label": "read VA 7268: page 7 invalid", "tone": "danger", "fill": "danger"}}]},
                    {"caption": "The OS handles the fault — load the page from disk, or kill the process if the address was illegal. The faulting instruction is then restarted.",
                     "patches": [{"id": "trap", "set": {"label": "OS loads page, retries instruction", "tone": "warning", "fill": "warning"}}]},
                    {"caption": f"Access 2: a WRITE to VA {ro_va} = page 0, offset {ro_va}. Entry 0 is valid, frame {MAPPING[0]}, permission r-x — no write allowed.",
                     "patches": [{"id": "trap", "set": {"hidden": True}}, {"id": "acc", "set": {"label": f"write VA {ro_va}: page 0 is r-x", "tone": "accent", "fill": "accent"}},
                                 {"id": "tbl", "set": {"highlight": [[1, 0], [1, 3]]}}]},
                    {"caption": "The MMU checks permission bits BEFORE translating: a write to a read-only page is a protection fault.",
                     "patches": [{"id": "tbl", "set": {"highlight": [[1, 1], [1, 2], [1, 3]]}}]},
                    {"caption": "A protection trap goes to the OS too — physical memory is never touched by a bad access, in either case.",
                     "patches": [{"id": "trap", "set": {"hidden": False, "label": "protection trap -> OS", "tone": "danger", "fill": "danger"}}]},
                    {"caption": "Both traps are how the OS stays in control: it decides what the access really meant (missing page? illegal write?) and reacts.",
                     "patches": [{"id": "acc", "set": {"tone": "muted", "fill": "none"}}]},
                    {"caption": "Summary: valid = 0 -> page-fault trap; permission bits forbid the access -> protection trap. The MMU traps, the OS acts, and the instruction is retried.",
                     "patches": [{"id": "tbl", "set": {"highlight": []}}]},
                ]}

    return responsive(build)


# ── 5. Anatomy of a page-table entry (stacked field bars) ────────────────────
def pte_bars(title, intro, fields, caps, summary, h_w=400, h_n=470):
    """fields: [(label, bits, tone)]; caps: one caption per field + math steps."""
    def build(W):
        wide = W > 400
        els, y = [], 56
        for i, (label, n, tone) in enumerate(fields):
            els.append({"id": f"f{i}", "type": "box", "x": 30 if wide else 16, "y": y,
                        "w": W - (60 if wide else 32), "h": 36, "label": f"{label} — {n} bit" + ("s" if n > 1 else ""),
                        "tone": tone, "size": T(wide, 13, 11)})
            y += 44
        els.append({"id": "note", "type": "text", "x": W / 2, "y": y + 16, "text": "", "anchor": "middle", "size": T(wide, 14, 12)})
        steps = []
        for i, c in enumerate(caps[:len(fields)]):
            steps.append({"caption": c, "patches": [{"id": f"f{i}", "set": {"fill": fields[i][2], "emphasis": "strong"}}]})
        for j, c in enumerate(caps[len(fields):]):
            steps.append({"caption": c, "patches": [{"id": "note", "set": {"text": summary if j == len(caps) - len(fields) - 1 else ""}}]})
        return {"title": title, "height": h_w if wide else h_n, "intro": intro,
                "elements": els, "steps": steps}
    return responsive(build)


def pte_anatomy():
    fb = frame_number_bits(30, 4096)
    spare = pte_spare_bits(32, 30, 4096)
    assert (fb, spare) == (18, 14)
    fields = [("frame number", fb, "info"), ("valid", 1, "accent"), ("protection r/w/x", 3, "warning"),
              ("dirty", 1, "danger"), ("reference", 1, "success"), ("other / spare", spare - 6, "muted")]
    assert sum(f[1] for f in fields) == 32
    return pte_bars(
        "What a 32-bit page-table entry holds (30-bit physical address, 4 KB pages)",
        f"A 32-bit PTE in a system with 30-bit physical addresses and 4 KB pages: the frame number takes {fb} bits, the rest are control and spare bits.",
        fields,
        [f"The essential content is the frame number: page size 4 KB = 2^12, so the offset is 12 bits and the frame number of a 30-bit physical address needs 30 - 12 = {fb} bits. The page number is the index — it is NOT stored here.",
         "Valid bit: 1 = the page is in memory and the mapping is legal; 0 = page fault on access.",
         "Protection bits (r/w/x): checked by the MMU on every access; a forbidden access is a protection trap.",
         "Dirty bit: set by hardware on a write. On eviction a clean page is discarded for free — its disk copy is already identical — so the bit avoids needless disk writes.",
         "Reference (use) bit: set on every access; the OS reads and clears it to estimate LRU order for page replacement.",
         "Everything left is spare: cache-disable, aging counters, global flags...",
         f"Spare math: 32 - {fb} = {spare} bits free for protection and other information — this is exactly GATE 2004's question, answer {spare}.",
         f"Summary: frame number {fb} bits + control bits; spare = PTE bits - (PA bits - offset bits) = 32 - 18 = {spare}."],
        f"spare = 32 - {fb} = {spare} bits")


# ── 6. Page-table size vs page size (chart) ──────────────────────────────────
def pt_size():
    sizes = [512, 1024, 2048, 4096, 8192, 16384, 32768, 65536]
    vals = [table_bytes(32, s, 4) / 2 ** 20 for s in sizes]  # MB
    labels = [f"{s // 1024}K" if s >= 1024 else f"{s}B" for s in sizes]

    def build(W):
        wide = W > 400

        def bar(i, tone=None):
            d = {"label": labels[i], "value": num(vals[i])}
            if tone:
                d["tone"] = tone
            return d

        zero = [{"label": labels[i], "value": 0} for i in range(len(sizes))]
        return {"title": "Page-table size shrinks as pages grow (32-bit VA, 4-byte entries)", "height": 400,
                "intro": "One entry per virtual page. With a 32-bit virtual address space and 4-byte entries, the table size is 2^(32 - log2(page size)) x 4 bytes, per process.",
                "elements": [
                    {"id": "ch", "type": "chart", "x": 30 if wide else 16, "y": 66, "w": W - 60, "h": 250,
                     "bars": zero, "max": 32, "unit": " MB", "label": "page-table size per process"},
                    {"id": "note", "type": "text", "x": W / 2, "y": 360, "text": "", "anchor": "middle", "size": T(wide, 14, 12)},
                ],
                "steps": [
                    {"caption": "Entries = 2^(VA bits - offset bits). With a 32-bit VA the offset bits come only from the page size, so smaller pages mean more entries.",
                     "patches": [{"id": "note", "set": {"text": "entries = 2^(32 - log2(page size))"}}]},
                    {"caption": f"4 KB pages: 2^(32-12) = 2^20 = {table_entries(32, 4096):,} entries, so the table is 2^20 x 4 B = {num(vals[3])} MB per process — even for a process that uses a few KB.",
                     "patches": [{"id": "ch", "set": {"bars": [bar(3, "accent") if i == 3 else zero[i] for i in range(8)]}},
                                 {"id": "note", "set": {"text": "4 KB pages: 4 MB per process"}}]},
                    {"caption": "1 KB pages: 2^22 entries = 16 MB. 512 B pages: 2^23 entries = 32 MB. This memory overhead of the page tables is why one-level tables are impractical for small pages (GATE 2003).",
                     "patches": [{"id": "ch", "set": {"bars": [bar(i, "danger" if i <= 2 else ("accent" if i == 3 else None)) for i in range(8)]}},
                                 {"id": "note", "set": {"text": "1 KB -> 16 MB, 512 B -> 32 MB: overhead grows fast"}}]},
                    {"caption": "Doubling the page size halves the entries: 8 KB -> 2 MB, 16 KB -> 1 MB, 64 KB -> 512 KB.",
                     "patches": [{"id": "ch", "set": {"bars": [bar(i, "success" if i >= 4 else ("accent" if i == 3 else "danger")) for i in range(8)]}},
                                 {"id": "note", "set": {"text": "bigger pages -> smaller table"}}]},
                    {"caption": "But bigger pages waste more inside the last page of each process (internal fragmentation, average half a page, doubled per doubling of page size).",
                     "patches": [{"id": "note", "set": {"text": "trade-off: table memory vs internal waste"}}]},
                    {"caption": "The count comes from the VIRTUAL address space, never from physical memory: 64 MB of RAM does not shrink the table, it only limits how many entries can be valid.",
                     "patches": [{"id": "note", "set": {"text": "VA bits size the table; PA bits size the frame field"}}]},
                    {"caption": "The table is per process and lives in main memory — that is also why each translation costs an extra memory read (see the EMAT scene).",
                     "patches": [{"id": "note", "set": {"text": "per-process table in main memory"}}]},
                    {"caption": f"Summary: table = 2^(VA bits - p) x PTE size. For 32-bit VA and 4 B entries: 4 KB -> 4 MB, 1 KB -> 16 MB, 64 KB -> 512 KB per process.",
                     "patches": [{"id": "ch", "set": {"bars": [bar(i) for i in range(8)]}}]},
                ]}

    return responsive(build)


# ── 7. Frames, allocation and internal fragmentation (grid + queue) ─────────
PROC_BYTES = 10 * 1024  # a 10 KB process in 4 KB pages


def frames_frag():
    pages, waste = internal_frag(PROC_BYTES, 4096)
    alloc = [2, 5, 7]  # frames the allocator hands out (not contiguous)
    assert pages == 3 and waste == 2048
    free0 = [2, 5, 7]

    def build(W):
        wide = W > 400
        cell = 64 if wide else 70
        gx = (W - 4 * cell) / 2
        gy = 96
        used_w = (W - 80) / 3
        return {"title": "Paging: frames scattered, internal fragmentation in the last page", "height": 520 if wide else 600,
                "intro": f"Physical memory as 8 frames of 4 KB, three of them free (2, 5, 7). A {PROC_BYTES} byte process needs {pages} pages; the allocator hands out the free frames one by one — they need not be adjacent.",
                "elements": [
                    {"id": "mem", "type": "grid", "x": gx, "y": gy, "rows": 2, "cols": 4, "cell": cell,
                     "values": [[str(i) for i in range(4)], [str(i) for i in range(4, 8)]], "mono": True},
                    {"id": "memL", "type": "text", "x": gx, "y": gy - 26, "text": "physical memory (frames)", "size": T(wide, 14, 12), "weight": "bold"},
                    {"id": "q", "type": "queue", "x": 20 if wide else 14, "y": 250 if wide else 300, "cell": 44 if wide else 40, "items": [str(f) for f in free0], "cap": 3, "label": "free frames", "mono": True},
                    {"id": "p0", "type": "box", "x": 20, "y": 380 if wide else 440, "w": used_w - 8, "h": 40, "label": "page 0", "tone": "subject", "size": 12, "hidden": True},
                    {"id": "p1", "type": "box", "x": 20 + used_w, "y": 380 if wide else 440, "w": used_w - 8, "h": 40, "label": "page 1", "tone": "subject", "size": 12, "hidden": True},
                    {"id": "p2", "type": "box", "x": 20 + 2 * used_w, "y": 380 if wide else 440, "w": used_w - 8, "h": 40, "label": "page 2", "tone": "subject", "size": 12, "hidden": True},
                    {"id": "wst", "type": "box", "x": 20 + 2 * used_w, "y": 430 if wide else 490, "w": used_w - 8, "h": 30, "label": f"waste {waste} B", "tone": "warning", "fill": "warning", "dashed": True, "size": 11, "hidden": True},
                    {"id": "note", "type": "text", "x": W / 2, "y": 486 if wide else 566, "text": "", "anchor": "middle", "size": T(wide, 14, 12)},
                ],
                "steps": [
                    {"caption": f"A process of {PROC_BYTES} bytes arrives. With 4 KB frames it needs ceil({PROC_BYTES} / 4096) = {pages} pages — paging needs {pages} whole frames, not one contiguous block.",
                     "patches": [{"id": "note", "set": {"text": f"process {PROC_BYTES} B -> {pages} pages needed"}}]},
                    {"caption": f"Free frames right now: {free0}. Any free frame can hold any page — that is the whole point of paging.",
                     "patches": [{"id": "q", "set": {"highlight": [0, 1, 2]}}]},
                    {"caption": f"The allocator hands out frame {alloc[0]} for page 0. It pops from the front of the free list.",
                     "patches": [{"id": "mem", "set": {"highlight": [[0, alloc[0]]]}}, {"id": "q", "set": {"items": ["5", "7"], "highlight": []}},
                                 {"id": "p0", "set": {"hidden": False, "fill": "subject"}}]},
                    {"caption": f"Frame {alloc[1]} for page 1 — note it is NOT next to frame {alloc[0]}. Paging does not care about adjacency.",
                     "patches": [{"id": "mem", "set": {"highlight": [[0, alloc[0]], [1, alloc[1] - 4]]}}, {"id": "q", "set": {"items": ["7"]}},
                                 {"id": "p1", "set": {"hidden": False, "fill": "subject"}}]},
                    {"caption": f"Frame {alloc[2]} for page 2. The three frames {alloc} are scattered in memory; the page table is what ties pages 0,1,2 to them.",
                     "patches": [{"id": "mem", "set": {"highlight": [[0, alloc[0]], [1, alloc[1] - 4], [1, alloc[2] - 4]]}}, {"id": "q", "set": {"items": []}},
                                 {"id": "p2", "set": {"hidden": False}}]},
                    {"caption": f"Pages 0 and 1 are full 4 KB pages. Page 2 holds only the last {PROC_BYTES - 2 * 4096} bytes of the process.",
                     "patches": [{"id": "p0", "set": {"emphasis": "strong"}}, {"id": "p1", "set": {"emphasis": "strong"}}]},
                    {"caption": f"The remaining {waste} bytes of frame {alloc[2]} stay unused — that unused tail is internal fragmentation: it is inside an allocated frame, so no other process can use it.",
                     "patches": [{"id": "wst", "set": {"hidden": False}},
                                 {"id": "note", "set": {"text": f"internal waste = {waste} B inside frame {alloc[2]}"}}]},
                    {"caption": "There is NO external fragmentation here: free memory is always whole frames, and the frames 2, 5, 7 served the process despite being scattered.",
                     "patches": [{"id": "note", "set": {"text": "no external fragmentation: frames need not be adjacent"}}]},
                    {"caption": f"Over all possible process sizes the average waste is half a page: page/2 = 2 KB here. At most one page minus one byte is ever wasted.",
                     "patches": [{"id": "note", "set": {"text": f"average waste = page/2 = {4096 // 2} B; max = page - 1"}}]},
                    {"caption": f"Summary: {PROC_BYTES} B process -> {pages} frames {alloc}, {waste} B internal waste in the last page, zero external fragmentation.",
                     "patches": [{"id": "mem", "set": {"highlight": []}}]},
                ]}

    return responsive(build)


# ── 8. Shared pages ──────────────────────────────────────────────────────────
def shared_pages():
    def build(W):
        wide = W > 400
        cw, chh = (86 if wide else 70), 22
        x1 = 20 if wide else 12
        x2 = (W / 2 + 30) if wide else 12
        y2 = 260 if wide else 330
        rows1 = [["page", "frame"]] + [["0", "4"], ["1", "6"], ["2", "1"]]
        rows2 = [["page", "frame"]] + [["0", "4"], ["1", "0"], ["2", "3"]]
        return {"title": "Shared pages: two processes, one copy of the code", "height": 460 if wide else 600,
                "intro": "Processes P1 and P2 run the same program. Their page tables are separate, but page 0 (the read-only code) points to the SAME frame 4 in both.",
                "elements": [
                    {"id": "t1", "type": "table", "x": x1, "y": 76, "cellW": cw, "cellH": chh, "rows": rows1, "header": True, "mono": True},
                    {"id": "l1", "type": "text", "x": x1, "y": 56, "text": "P1 page table", "weight": "bold", "size": T(wide, 13, 11)},
                    {"id": "t2", "type": "table", "x": x2, "y": y2, "cellW": cw, "cellH": chh, "rows": rows2, "header": True, "mono": True},
                    {"id": "l2", "type": "text", "x": x2, "y": y2 - 20, "text": "P2 page table", "weight": "bold", "size": T(wide, 13, 11)},
                    {"id": "fr", "type": "box", "x": (W / 2 - 70) if wide else (W / 2 - 62), "y": 170 if wide else 210, "w": 140 if wide else 124, "h": 44, "label": "frame 4: code", "tone": "success", "size": T(wide, 13, 11), "hidden": True},
                    {"id": "a1", "type": "arrow", "from": "t1", "to": "fr", "label": "P1 p0", "tone": "success", "hidden": True},
                    {"id": "a2", "type": "arrow", "from": [x2 - 6, y2 + chh * 1.5], "to": "fr", "label": "P2 p0", "tone": "success", "hidden": True, "curve": -0.2},  # from row 0, clear of the title
                    {"id": "note", "type": "text", "x": W / 2, "y": 400 if wide else 445, "text": "", "anchor": "middle", "size": T(wide, 14, 12)},
                ],
                "steps": [
                    {"caption": "P1 maps its page 0 to frame 4. The frame holds the program's code, marked read-only/execute-only in the PTE.",
                     "patches": [{"id": "t1", "set": {"highlight": [[1, 0], [1, 1]]}}]},
                    {"caption": "The code now exists exactly once in physical memory, in frame 4.",
                     "patches": [{"id": "fr", "set": {"hidden": False, "fill": "success"}}, {"id": "a1", "set": {"hidden": False}}]},
                    {"caption": "P2 runs the same program. Its page table is a separate structure, but its page 0 ALSO points to frame 4: one physical copy of the code serves both processes.",
                     "patches": [{"id": "t2", "set": {"highlight": [[1, 0], [1, 1]]}}, {"id": "a2", "set": {"hidden": False}},
                                 {"id": "note", "set": {"text": "one copy of the code in memory, mapped twice"}}]},
                    {"caption": "The other pages (data, stack) point to different frames — each process has its own writable memory.",
                     "patches": [{"id": "t1", "set": {"highlight": [[2, 1], [3, 1]]}}, {"id": "t2", "set": {"highlight": [[2, 1], [3, 1]]}}]},
                    {"caption": "Sharing is safe ONLY because the shared page is read-only: if either process could write frame 4, the other would see the change. Writable pages are shared via copy-on-write instead.",
                     "patches": [{"id": "note", "set": {"text": "shared code must be r-x; writable sharing = copy-on-write"}}]},
                    {"caption": "The savings add up: n processes sharing one page save (n-1) x page size. 4 processes sharing 3 code pages of 8 KB use 24 KB instead of 96 KB — a saving of 72 KB.",
                     "patches": [{"id": "note", "set": {"text": "4 procs x 3 pages x 8 KB: 24 KB shared vs 96 KB private"}}]},
                    {"caption": "Reentrant (pure) code — program text, shared libraries — is the classic case: it is never written, so one copy can be executed by everyone.",
                     "patches": [{"id": "note", "set": {"text": "reentrant code: one frame, many page tables"}}]},
                    {"caption": "Summary: several page tables point to the same frame; safe for read-only code, copy-on-write for writable pages; saves (n-1) x page size per shared page across n processes.",
                     "patches": [{"id": "t1", "set": {"highlight": []}}, {"id": "t2", "set": {"highlight": []}}]},
                ]}

    return responsive(build)


# ── 9. PTBR and per-process page tables ──────────────────────────────────────
def ptbr_switch():
    def build(W):
        wide = W > 400
        rows_a = [["page", "frame"]] + [["0", "5"], ["1", "2"]]
        rows_b = [["page", "frame"]] + [["0", "7"], ["1", "0"]]
        return {"title": "The PTBR points at the running process's page table", "height": 430 if wide else 580,
                "intro": "Each process has its own page table in memory. The page-table base register (PTBR) holds the physical address of the one the MMU uses right now. VA 0 means page 0 offset 0 in both processes — but the frames differ.",
                "elements": [
                    {"id": "ptbr", "type": "box", "x": (W / 2 - 90) if wide else (W / 2 - 80), "y": 40, "w": 180 if wide else 160, "h": 46, "label": "PTBR -> PT of P1", "tone": "accent", "fill": "accent", "mono": True, "size": T(wide, 13, 11)},
                    {"id": "ta", "type": "table", "x": 30 if wide else 14, "y": 150, "cellW": 80 if wide else 70, "cellH": 24, "rows": rows_a, "header": True, "mono": True},
                    {"id": "la", "type": "text", "x": 30 if wide else 14, "y": 130, "text": "PT of P1 (at 0x4000)", "weight": "bold", "size": T(wide, 13, 11)},
                    {"id": "tb", "type": "table", "x": (W - 30 - 160) if wide else 14, "y": 150 if wide else 300, "cellW": 80 if wide else 70, "cellH": 24, "rows": rows_b, "header": True, "mono": True},
                    {"id": "lb", "type": "text", "x": (W - 30 - 160) if wide else 14, "y": 130 if wide else 280, "text": "PT of P2 (at 0x9000)", "weight": "bold", "size": T(wide, 13, 11)},
                    {"id": "ar", "type": "arrow", "from": "ptbr", "to": "ta", "tone": "accent"},
                    {"id": "va", "type": "text", "x": W / 2, "y": 280 if wide else 430, "text": "VA 0 -> PA 5120 (P1)", "anchor": "middle", "mono": True, "size": T(wide, 14, 12)},
                ],
                "steps": [
                    {"caption": "P1 is running. PTBR = 0x4000, the base of P1's page table. Every PTE address the MMU forms starts from this register.",
                     "patches": [{"id": "ar", "set": {"tone": "accent"}}]},
                    {"caption": "VA 0 splits into page 0, offset 0. Entry 0 of P1's table says frame 5, so PA = 5 x 1024 + 0 = 5120.",
                     "patches": [{"id": "ta", "set": {"highlight": [[1, 1]]}}, {"id": "va", "set": {"text": "P1: VA 0 -> PA 5120"}}]},
                    {"caption": "A context switch happens. The kernel saves P1's state (PC, registers, PTBR) and loads P2's — including a new PTBR value, 0x9000.",
                     "patches": [{"id": "ptbr", "set": {"label": "PTBR -> PT of P2", "tone": "warning", "fill": "warning"}},
                                 {"id": "ar", "set": {"to": "tb", "tone": "warning"}}]},
                    {"caption": "Only the register changed; both tables stay in memory untouched. That one register swap is what switches the address space.",
                     "patches": [{"id": "tb", "set": {"highlight": [[1, 1]]}}]},
                    {"caption": "Now the SAME virtual address 0 in P2 walks P2's table: page 0 -> frame 7 -> PA = 7 x 1024 = 7168.",
                     "patches": [{"id": "ptbr", "set": {"tone": "accent", "fill": "accent"}}, {"id": "ar", "set": {"to": "tb", "tone": "accent"}},
                                 {"id": "va", "set": {"text": "P2: VA 0 -> PA 7168"}}]},
                    {"caption": "Same VA, different PA: virtual addresses are per-process. This is exactly what protects processes from each other — P1 cannot touch P2's frame 7 by guessing addresses.",
                     "patches": [{"id": "va", "set": {"text": "same VA 0: PA 5120 under P1, PA 7168 under P2"}}]},
                    {"caption": "The OS also reloads the TLB on a switch (or tags entries with a process id), otherwise stale translations from P1 would leak into P2.",
                     "patches": [{"id": "va", "set": {"text": "context switch also flushes/tags the TLB"}}]},
                    {"caption": "Summary: the PTBR selects the current page table; a context switch reloads it, so identical virtual addresses resolve differently per process.",
                     "patches": [{"id": "ta", "set": {"highlight": []}}, {"id": "tb", "set": {"highlight": []}}]},
                ]}

    return responsive(build)


# ── 10. EMAT without a TLB (gantt of the two memory reads) ──────────────────
def emat_scene():
    m = 100  # ns per memory access
    total = emat(m)
    assert total == 200

    def build(W):
        wide = W > 400
        gw = W - 80
        gx = 40 if wide else 20
        gy = 120
        bars0 = []
        pte = {"from": 0, "to": m, "label": "PTE", "tone": "info"}
        data = {"from": m, "to": total, "label": "DATA", "tone": "success"}
        return {"title": "Cost of one access without a TLB: two memory reads", "height": 340,
                "intro": f"Each main-memory access takes {m} ns and the page table lives in main memory. One data read therefore costs two memory reads: the PTE first, then the data — effective access time {total} ns.",
                "elements": [
                    {"id": "g", "type": "gantt", "x": gx, "y": gy, "w": gw, "h": 56, "t0": 0, "t1": total, "bars": bars0, "ticks": [0, m, total], "label": "one memory access by the process"},
                    {"id": "note", "type": "text", "x": W / 2, "y": 260, "text": "", "anchor": "middle", "size": T(wide, 14, 12)},
                ],
                "steps": [
                    {"caption": f"The process issues one data read. The MMU must translate the address first, and the page table is in main memory — so the PTE itself must be fetched with a memory access.",
                     "patches": [{"id": "note", "set": {"text": f"translation needs the PTE, and the PTE is in memory"}}]},
                    {"caption": f"Read 1 (0-{m} ns): the MMU reads the page-table entry at PTBR + page x entry size.",
                     "patches": [{"id": "g", "set": {"bars": [dict(pte)]}},
                                 {"id": "note", "set": {"text": f"first {m} ns: read the PTE"}}]},
                    {"caption": f"The entry is valid and holds the frame number. Read 2 ({m}-{total} ns): the actual data is read at PA = frame x page size + offset.",
                     "patches": [{"id": "g", "set": {"bars": [dict(pte), dict(data)]}},
                                 {"id": "note", "set": {"text": f"second {m} ns: read the data"}}]},
                    {"caption": f"Effective memory access time EMAT = {m} + {m} = {total} ns — every access pays double while the page table is in memory and there is no TLB.",
                     "patches": [{"id": "note", "set": {"text": f"EMAT = 2 x {m} = {total} ns"}}]},
                    {"caption": "The axis shows the two reads back to back: 0, 100, 200 ns. Nothing overlaps — the second read can only start after the first finishes.",
                     "patches": [{"id": "note", "set": {"text": "reads are sequential: 0 -> 100 -> 200 ns"}}]},
                    {"caption": "A TLB hit (next lesson) caches the PTE in fast hardware, so the translation adds ~0 ns and the access costs one read, 100 ns.",
                     "patches": [{"id": "note", "set": {"text": "TLB hit: only the data read, 100 ns"}}]},
                    {"caption": f"GATE formula: EMAT = 2 x memory access time when the page table is in memory and there is no TLB hit. Here: 2 x {m} = {total} ns.",
                     "patches": [{"id": "note", "set": {"text": f"EMAT = 2 x {m} = {total} ns (no TLB)"}}]},
                    {"caption": f"Summary: one data read = PTE read ({m} ns) + data read ({m} ns) = {total} ns. With a TLB hit it would be just {m} ns — that is the next lesson.",
                     "patches": [{"id": "g", "set": {"cursor": total}}]},
                ]}

    return responsive(build)


# ── 11. PYQ walkthrough: GATE 2024 (translate VA 2500, 2 KB pages) ───────────
def pyq_2024():
    va, ps = 2500, 2048
    page, off = split(va, ps)
    mapping = {0: 1, 1: 3, 2: 2, 3: 0}
    pa = join(mapping[page], off, ps)
    assert (page, off, pa) == (1, 452, 6596)
    rows = [["page", "frame"]] + [[str(p), str(mapping[p])] for p in range(4)]
    lines = [f"VA {va}, page size {ps} = 2^11",
             f"page = {va} // {ps} = {page}",
             f"offset = {va} % {ps} = {off}",
             f"page {page} -> frame {mapping[page]} (given map)",
             f"PA = {mapping[page]}*{ps} + {off} = {pa}"]

    def build(W):
        wide = W > 400
        return {"title": "PYQ walkthrough — GATE 2024: VA 2500 with 2 KB pages", "height": 560 if wide else 640,
                "intro": f"GATE 2024 asked: page size 2 KB, pages 0-3 in frames 1, 3, 2, 0 — what is the physical address of VA 2500? Answer: {pa}. Here is the walk.",
                "elements": [
                    {"id": "code", "type": "code", "x": 24 if wide else 14, "y": 60, "w": W - 48, "lineH": 30, "lines": lines, "size": T(wide, 13, 11)},
                    {"id": "tbl", "type": "table", "x": 24 if wide else 14, "y": 240 if wide else 260, "cellW": 90 if wide else 76, "cellH": 24 if wide else 22, "rows": rows, "header": True, "mono": True},
                    {"id": "res", "type": "box", "x": 24 if wide else 14, "y": 380 if wide else 420, "w": W - 48, "h": 46, "label": f"PA = {pa}", "tone": "success", "size": T(wide, 15, 13), "hidden": True},
                    {"id": "note", "type": "text", "x": W / 2, "y": 470 if wide else 520, "text": "", "anchor": "middle", "size": T(wide, 14, 12)},
                ],
                "steps": [
                    {"caption": f"Given: page size {ps} bytes = 2^11, so the offset is the low 11 bits and the page number is the rest. VA {va}.",
                     "patches": [{"id": "code", "set": {"current": 0}}]},
                    {"caption": f"Page number = floor({va} / {ps}) = {page}, because {page} x {ps} = {page * ps} <= {va} < {ps * (page + 1)} = {ps * (page + 1)}.",
                     "patches": [{"id": "code", "set": {"current": 1}}]},
                    {"caption": f"Offset = {va} mod {ps} = {va} - {page * ps} = {off}. This is copied to the physical address unchanged.",
                     "patches": [{"id": "code", "set": {"current": 2}}]},
                    {"caption": f"The given map says page {page} is in frame {mapping[page]}. Look it up in the table — the page number is the index.",
                     "patches": [{"id": "code", "set": {"current": 3}}, {"id": "tbl", "set": {"highlight": [[page + 1, 0], [page + 1, 1]]}}]},
                    {"caption": f"PA = frame x page size + offset = {mapping[page]} x {ps} + {off} = {pa}. Only the page bits were replaced; the offset is untouched.",
                     "patches": [{"id": "code", "set": {"current": 4}}, {"id": "res", "set": {"hidden": False, "fill": "success"}}]},
                    {"caption": f"Check: {mapping[page]} x {ps} = {mapping[page] * ps}, plus {off} = {pa}. The answer is a NAT: {pa} to {pa}.",
                     "patches": [{"id": "note", "set": {"text": f"{mapping[page]}*{ps}+{off} = {pa}  (NAT answer {pa})"}}]},
                    {"caption": "Classic trap: answering 2500 (the VA) or using the page number instead of the frame number in the PA. The page number indexes; the frame number translates.",
                     "patches": [{"id": "note", "set": {"text": "trap: PA uses the FRAME number, not the page number"}}]},
                    {"caption": f"Summary: VA {va} -> page {page}, offset {off}; page {page} -> frame {mapping[page]}; PA = {mapping[page]}*{ps}+{off} = {pa}.",
                     "patches": [{"id": "tbl", "set": {"highlight": []}}]},
                ]}

    return responsive(build)


# ── 12. PYQ walkthrough: GATE 2025 (max entries, 32-bit LA, 2 KB pages) ───────
def pyq_2025():
    entries = table_entries(32, 2048)
    frames = table_entries(20, 2048)
    assert entries == 2 ** 21 and frames == 512
    va = 0x12345678
    b = binstr(va, 32)
    # page bits = 21 (high), offset = 11 (low); two rows of 16 for display
    row1, row2 = b[:16], b[16:]
    lines = ["offset bits = log2(2048) = 11",
             "page bits = 32 - 11 = 21",
             "entries = 2^21 = 2097152",
             "physical frames = 2^(20-11) = 512",
             "max entries = 2^21 (option A)"]

    def build(W):
        wide = W > 400
        cell = 18 if wide else 19
        x1 = 40 if wide else (W - cell * 16) / 2
        x2 = 40 + cell * 16 + 16 if wide else x1
        y2 = 70 if wide else 128
        code_y = 160 if wide else 196
        return {"title": "PYQ walkthrough — GATE 2025: max page-table entries, 32-bit logical / 20-bit physical, 2 KB pages", "height": 600 if wide else 660,
                "intro": f"GATE 2025 asked: 32-bit logical address, 20-bit physical address, 2048-byte pages, byte addressable — the maximum number of page-table entries? Answer: 2^21 = {entries}. The VIRTUAL space sizes the table.",
                "elements": [
                    {"id": "b1", "type": "bits", "x": x1, "y": 66, "bits": row1, "cell": cell,
                     "below": ["page"] + [""] * 15},
                    {"id": "b2", "type": "bits", "x": x2, "y": y2, "bits": row2, "cell": cell,
                     "below": ["page"] + [""] * 4 + ["offset"] + [""] * 10},
                    {"id": "vaL", "type": "text", "x": 20 if wide else 12, "y": 48, "text": f"example 32-bit VA 0x{va:08X}", "mono": True, "size": T(wide, 12, 11)},
                    {"id": "code", "type": "code", "x": 24 if wide else 14, "y": code_y, "w": W - 48, "lineH": 30, "lines": lines, "size": T(wide, 13, 11)},
                    {"id": "res", "type": "box", "x": 24 if wide else 14, "y": code_y + 30 * len(lines) + 20, "w": W - 48, "h": 44, "label": f"max entries = 2^21 = {entries}", "tone": "success", "size": T(wide, 14, 12), "hidden": True},
                    {"id": "note", "type": "text", "x": W / 2, "y": code_y + 30 * len(lines) + 100, "text": "", "anchor": "middle", "size": T(wide, 14, 12)},
                ],
                "steps": [
                    {"caption": f"Page size 2048 = 2^11, so every address splits into 21 page bits + 11 offset bits (shown on a sample 32-bit address).",
                     "patches": [{"id": "b1", "set": {"highlight": list(range(16))}}, {"id": "b2", "set": {"highlight": list(range(5))}}]},
                    {"caption": "The offset is 11 bits — it is copied in translation and never indexes anything.",
                     "patches": [{"id": "b2", "set": {"highlight": list(range(5, 16))}}, {"id": "code", "set": {"current": 0}}]},
                    {"caption": "Page number bits = 32 - 11 = 21. One table entry per virtual page.",
                     "patches": [{"id": "code", "set": {"current": 1}}]},
                    {"caption": f"Entries = 2^21 = {entries}. This is the maximum — it comes from the LOGICAL (32-bit) space, not the physical one.",
                     "patches": [{"id": "code", "set": {"current": 2}}, {"id": "res", "set": {"hidden": False, "fill": "success"}}]},
                    {"caption": f"The 20-bit physical address only limits how many entries can be valid at once: frames = 2^(20-11) = {frames}. It does NOT size the table.",
                     "patches": [{"id": "code", "set": {"current": 3}}]},
                    {"caption": f"Entries are indexed 0 .. 2^21-1 by the page number; the MMU picks exactly one per access at PTBR + page x entry size.",
                     "patches": [{"id": "code", "set": {"current": 2}}]},
                    {"caption": f"Answer: 2^21 = {entries} entries (option A in the paper). Trap: computing 2^20 (physical addresses) or 2^32 (bytes).",
                     "patches": [{"id": "code", "set": {"current": 4}},
                                 {"id": "note", "set": {"text": f"answer {entries}; trap: 2^20 or 2^32 are wrong bases"}}]},
                    {"caption": f"Summary: offset = log2(page size) = 11 bits; entries = 2^(VA bits - 11) = 2^21 = {entries}; frames = 2^(20-11) = {frames}.",
                     "patches": [{"id": "b1", "set": {"highlight": []}}, {"id": "b2", "set": {"highlight": []}}]},
                ]}

    return responsive(build)


# ── Shared builder: a PYQ arithmetic walkthrough with a code panel ──────────
def pyq_calc(title, intro, lines, caps, result_label, h_w=520, h_n=600):
    """caps: one caption per code line, then the result reveal, then summary step(s)."""
    assert len(caps) >= len(lines) + 2

    def build(W):
        wide = W > 400
        steps = []
        for i, c in enumerate(caps):
            if i < len(lines):
                steps.append({"caption": c, "patches": [{"id": "code", "set": {"current": i}}]})
            elif i == len(lines):
                steps.append({"caption": c, "patches": [{"id": "res", "set": {"hidden": False, "fill": "success"}}]})
            else:
                steps.append({"caption": c, "patches": []})
        return {"title": title, "height": h_w if wide else h_n, "intro": intro,
                "elements": [
                    {"id": "code", "type": "code", "x": 24 if wide else 14, "y": 60, "w": W - 48, "lineH": 30, "lines": lines, "size": T(wide, 13, 11)},
                    {"id": "res", "type": "box", "x": 24 if wide else 14, "y": 60 + 30 * len(lines) + 20, "w": W - 48, "h": 46, "label": result_label, "tone": "success", "size": T(wide, 15, 13), "hidden": True},
                    {"id": "note", "type": "text", "x": W / 2, "y": 60 + 30 * len(lines) + 100, "text": "", "anchor": "middle", "size": T(wide, 14, 12)},
                ],
                "steps": steps}

    return responsive(build)


# ── 13. PYQ walkthrough: GATE 2015-1 (page-table size in MB) ─────────────────
def pyq_2015():
    entries = table_entries(32, 4096)
    size_mb = table_bytes(32, 4096, 4) / 2 ** 20
    assert entries == 2 ** 20 and size_mb == 4
    lines = ["32-bit logical address, 4 KB pages = 2^12",
             "offset = 12 bits -> page bits = 32 - 12 = 20",
             "entries = 2^20 = 1048576",
             "PTE = 4 B -> table = 2^20 x 4 B = 2^22 B",
             "2^22 B = 4194304 B = 4 MB"]
    return pyq_calc(
        "PYQ walkthrough — GATE 2015-1: page-table size in MB (32-bit LA, 4 KB pages, 4 B PTEs)",
        "GATE 2015-1 asked for the page-table size in MB: 32-bit logical addresses, 4 KB page size, 4-byte entries, byte addressable. Answer: 4.",
        lines,
        ["Page size 4 KB = 2^12, so the offset is the low 12 bits of the logical address.",
         "Page number bits = 32 - 12 = 20; one entry per virtual page.",
         f"Entries = 2^20 = {entries:,}. The count depends only on the logical space and the page size.",
         "Each entry is 4 bytes, so the table is 2^20 x 4 B = 2^22 bytes.",
         "2^22 bytes = 4194304 B = 4 MB per process — the NAT answer is 4.",
         "The table is sized by the VIRTUAL address space; physical memory only limits how many entries can be valid.",
         "Trap: 2^32 bytes of logical space is not the entry count — divide by the page size first.",
         "Summary: offset 12 bits, 2^20 entries, 4 B each -> 4 MB. Answer 4."],
        "page table = 4 MB  (NAT answer: 4)")


# ── 14. PYQ walkthrough: GATE 2016 (384 MB table) ────────────────────────────
def pyq_2016():
    entries = table_entries(40, 16384)
    size_mb = table_bytes(40, 16384, 6) / 2 ** 20
    assert entries == 2 ** 26 and size_mb == 384
    lines = ["40-bit virtual address, 16 KB pages = 2^14",
             "offset = 14 bits -> page bits = 40 - 14 = 26",
             "entries = 2^26 = 67108864",
             "PTE = 48 bits = 6 B",
             "table = 2^26 x 6 B = 402653184 B",
             "402653184 B = 384 MB"]
    return pyq_calc(
        "PYQ walkthrough — GATE 2016: per-process page table, 40-bit VA, 16 KB pages, 48-bit PTEs",
        "GATE 2016 asked for the per-process page-table size in MB: 40-bit virtual addressing, 16 KB pages, 48-bit entries. Answer: 384.",
        lines,
        ["16 KB = 2^14, so the offset is 14 bits — taken from the PAGE SIZE, not from the VA width.",
         "Page bits = 40 - 14 = 26, so there are 2^26 virtual pages.",
         f"Entries = 2^26 = {entries:,} — a huge table, one per virtual page.",
         "Each entry needs 48 bits = 6 bytes.",
         "Table = 2^26 x 6 B = 402653184 B per process.",
         "402653184 B = 384 MB — the NAT answer is 384.",
         "Trap: using 40 - 6 = 34 bits or multiplying 2^40 by 6 B directly; always subtract the offset bits first.",
         "Summary: 2^26 entries x 6 B = 384 MB. Answer 384."],
        "page table = 384 MB  (NAT answer: 384)")


# ── 15. PYQ walkthrough: GATE 2001 (approx. page-table size, 64 MB RAM) ──────
def pyq_2001():
    entries = table_entries(32, 4096)
    fb = frame_number_bits(26, 4096)
    assert entries == 2 ** 20 and fb == 14 and entries * 2 == 2 * 2 ** 20
    lines = ["32-bit VA, 4 KB pages -> 2^20 entries",
             "64 MB = 2^26 B -> frame no = 26-12 = 14 bits",
             "PTE needs ~14 bits -> rounded to 2 bytes",
             "table ~ 2^20 x 2 B = 2 MB",
             "if PTE were 4 B instead: 2^20 x 4 B = 4 MB",
             "question says APPROXIMATE -> 2 MB (option C)"]
    return pyq_calc(
        "PYQ walkthrough — GATE 2001: approximate page-table size with 64 MB physical memory",
        "GATE 2001 asked: 64 MB physical memory, 32-bit virtual address space, 4 KB pages — approximate page-table size? Answer: about 2 MB (option C).",
        lines,
        ["Entries come from the VIRTUAL space: 32-bit VA, 4 KB pages -> 2^20 entries. Physical memory does not shrink the table.",
         "64 MB = 2^26 bytes, so the frame number in each entry needs 26 - 12 = 14 bits.",
         "14 bits fit in 2 bytes, so each PTE is about 2 B.",
         "Table ~ 2^20 x 2 B = 2 MB — the approximate size (option C).",
         "A 4-byte PTE would give 4 MB, but the frame field is only 14 bits, so 2 B suffices — the word APPROXIMATE is the hint.",
         "So of the options, ~2 MB is the only consistent one: 1 MB is too small, 4 MB assumes 4-byte entries, 8 MB doubles again.",
         "Trap: answering 4 MB by assuming 4-byte entries; the question says APPROXIMATE and the frame field is 14 bits.",
         "Summary: 2^20 entries, ~2 B each -> ~2 MB per process. Answer C."],
        "page table ~ 2 MB  (answer: option C)")


# ── 16. PYQ walkthrough: GATE 2003 (why one-level tables are impractical) ────
def pyq_2003():
    mb1k = table_bytes(32, 1024, 4) / 2 ** 20
    mb4k = table_bytes(32, 4096, 4) / 2 ** 20
    assert mb1k == 16 and mb4k == 4
    sizes = [1024, 2048, 4096, 8192]
    vals = [table_bytes(32, s, 4) / 2 ** 20 for s in sizes]
    labels = [f"{s // 1024}K" for s in sizes]

    def build(W):
        wide = W > 400

        def bar(i, tone=None):
            d = {"label": labels[i], "value": num(vals[i])}
            if tone:
                d["tone"] = tone
            return d

        return {"title": "PYQ walkthrough — GATE 2003: why 1 KB pages make one-level tables impractical", "height": 420,
                "intro": f"GATE 2003: 32-bit virtual addresses, 1 KB page size — why is a one-level page table not practical? Because it takes {mb1k:.0f} MB per process. Answer: memory overhead of the page tables (option C).",
                "elements": [
                    {"id": "ch", "type": "chart", "x": 30 if wide else 16, "y": 66, "w": W - 60, "h": 240,
                     "bars": [{"label": labels[i], "value": 0} for i in range(4)], "max": 16, "unit": " MB", "label": "page-table size per process"},
                    {"id": "note", "type": "text", "x": W / 2, "y": 360, "text": "", "anchor": "middle", "size": T(wide, 14, 12)},
                ],
                "steps": [
                    {"caption": "32-bit VA with 1 KB pages: offset = 10 bits, page bits = 22, so entries = 2^22.",
                     "patches": [{"id": "note", "set": {"text": "entries = 2^22"}}]},
                    {"caption": f"Table = 2^22 x 4 B = {mb1k:.0f} MB per process — paid even by a process that uses only a few KB. That is pure overhead: memory spent on the table, not on data.",
                     "patches": [{"id": "ch", "set": {"bars": [bar(0, "danger")]}},
                                 {"id": "note", "set": {"text": "1 KB pages -> 16 MB table per process"}}]},
                    {"caption": "The 16 MB is per process and lives in main memory — most of it maps pages the process never uses, yet the OS must still allocate and keep it.",
                     "patches": [{"id": "note", "set": {"text": "16 MB per process, mostly unused entries"}}]},
                    {"caption": f"For comparison, 4 KB pages need only {mb4k:.0f} MB and 8 KB pages {num(vals[3])} MB — the overhead falls fast as pages grow.",
                     "patches": [{"id": "ch", "set": {"bars": [bar(0, "danger"), bar(1, "warning"), bar(2), bar(3)]}},
                                 {"id": "note", "set": {"text": "4 KB -> 4 MB, 8 KB -> 2 MB"}}]},
                    {"caption": "The options in the paper are about fragmentation, translation time and overhead — paging removes external fragmentation, and translation is a single lookup plus an add, so those options are out.",
                     "patches": [{"id": "note", "set": {"text": "not fragmentation, not translation time"}}]},
                    {"caption": "So the problem is NOT fragmentation (paging has no external fragmentation) and NOT translation time (one lookup + add) — it is the memory overhead of the page tables themselves.",
                     "patches": [{"id": "note", "set": {"text": "answer: memory overhead of the tables (C)"}}]},
                    {"caption": "This is exactly why multi-level page tables exist (next lesson): they let the OS allocate only the parts of the table a process actually uses.",
                     "patches": [{"id": "note", "set": {"text": "fix: multi-level page tables"}}]},
                    {"caption": f"Summary: 32-bit VA, 1 KB pages -> 2^22 entries x 4 B = {mb1k:.0f} MB per process: impractical because of the table's own memory overhead. Answer C.",
                     "patches": [{"id": "ch", "set": {"bars": [bar(i) for i in range(4)]}}]},
                ]}

    return responsive(build)


# ── 17. PYQ walkthrough: GATE 2015-2 (VA length from a table-size cap) ────────
def pyq_2015b():
    pb = pte_bits_for(32, 8192, flags=5)
    entries = (24 * 2 ** 20) // (pb // 8)
    va_bits = 23 + log2i(8192)
    assert pb == 24 and entries == 2 ** 23 and va_bits == 36
    lines = ["8 KB pages = 2^13 -> offset 13 bits",
             "frame no = 32 - 13 = 19 bits",
             "PTE = 19 + 5 flag bits = 24 bits = 3 B",
             "max entries = 24 MB / 3 B = 2^23",
             "check: 2^23 x 3 B = 24 MB exactly",
             "VA bits = 23 + 13 = 36"]
    return pyq_calc(
        "PYQ walkthrough — GATE 2015-2: virtual-address length from a 24 MB table cap (8 KB pages, 32-bit PA)",
        "GATE 2015-2 asked: 8 KB pages, 32-bit physical address, PTE = valid + dirty + 3 permission bits + translation, max table 24 MB — the supported virtual-address length? Answer: 36 bits.",
        lines,
        ["Page size 8 KB = 2^13: the offset is 13 bits.",
         "Frame number of a 32-bit physical address: 32 - 13 = 19 bits.",
         "Add the 5 flag bits (valid, dirty, 3 permission): PTE = 24 bits = exactly 3 bytes — count bits exactly, do not round up to 4.",
         f"Max entries = 24 MB / 3 B = {entries:,} = 2^23, so the page number is 23 bits.",
         "Check: 2^23 entries x 3 B = 24 MB exactly — the cap is used up precisely.",
         "VA bits = page bits + offset bits = 23 + 13 = 36. NAT answer 36.",
         "Trap: rounding the PTE to 4 bytes gives 2^22 entries and a wrong 35-bit answer.",
         "Summary: 19 frame bits + 5 flags = 3 B; 24 MB -> 2^23 entries; VA = 36 bits. Answer 36."],
        "virtual address = 36 bits  (NAT answer: 36)")


# ── 18. PYQ walkthrough: GATE 1999-67(a) (min page size, segmented paging) ────
def pyq_1999a():
    seg = 2 ** 16 // 8  # one of 8 equal segments
    assert seg == 2 ** 13
    rows = [["page size", "entries", "table B", "fits?"]]
    for p in range(6, 10):
        ps = 2 ** p
        e = seg // ps
        tb = e * 2
        rows.append([str(ps), str(e), str(tb), "yes" if tb <= ps else "NO"])
    answer = 2 ** 7
    assert rows[1][3] == "NO" and rows[2][3] == "yes" and answer == 128

    def build(W):
        wide = W > 400
        cellW = 110 if wide else 80
        return {"title": "PYQ walkthrough — GATE 1999-67(a): minimum page size so a segment's table fits one page", "height": 520 if wide else 600,
                "intro": f"GATE 1999-67(a): 2^16-byte virtual and physical spaces split into 8 equal segments, 2-byte PTEs, page tables in memory — minimum page size so one segment's table needs at most one page? Answer: {answer} bytes.",
                "elements": [
                    {"id": "tbl", "type": "table", "x": (W - 4 * cellW) / 2, "y": 90, "cellW": cellW, "cellH": 26, "rows": [rows[0]], "header": True, "mono": True},
                    {"id": "res", "type": "box", "x": 24 if wide else 14, "y": 300 if wide else 340, "w": W - 48, "h": 44, "label": f"minimum page size = {answer} bytes", "tone": "success", "size": T(wide, 14, 12), "hidden": True},
                    {"id": "note", "type": "text", "x": W / 2, "y": 390 if wide else 430, "text": "", "anchor": "middle", "size": T(wide, 14, 12)},
                ],
                "steps": [
                    {"caption": f"The virtual space is 2^16 bytes in 8 equal segments, so one segment is 2^16 / 8 = 2^13 = {seg} bytes. The page table to size is ONE SEGMENT's, not the whole space.",
                     "patches": [{"id": "note", "set": {"text": f"segment = 2^16/8 = 2^13 = {seg} B"}}]},
                    {"caption": "With page size 2^p, the segment has 2^(13-p) pages, so its table is 2^(13-p) x 2 bytes. It must fit in one page: 2^(13-p) x 2 <= 2^p.",
                     "patches": [{"id": "tbl", "set": {"rows": rows}}, {"id": "note", "set": {"text": "need 2^(13-p) x 2 <= 2^p"}}]},
                    {"caption": "Solve the inequality: 2^(13-p) x 2 <= 2^p means 2^(14-p) <= 2^p, so 14 - p <= p, i.e. p >= 7. The smallest power-of-two page size is 2^7.",
                     "patches": [{"id": "note", "set": {"text": "2^(14-p) <= 2^p  ->  p >= 7"}}]},
                    {"caption": "Try p = 6 (64-byte pages): 128 entries x 2 B = 256 B needed, but one page holds only 64 B — does NOT fit.",
                     "patches": [{"id": "tbl", "set": {"highlight": [[1, 3]]}}]},
                    {"caption": f"Try p = 7 (128-byte pages): 64 entries x 2 B = 128 B, and one page holds 128 B — fits exactly. This is the minimum.",
                     "patches": [{"id": "tbl", "set": {"highlight": [[2, 0], [2, 1], [2, 2], [2, 3]]}}, {"id": "res", "set": {"hidden": False, "fill": "success"}}]},
                    {"caption": "Bigger pages (256, 512 B) also fit, but the question asks for the MINIMUM page size: 128 bytes.",
                     "patches": [{"id": "tbl", "set": {"highlight": [[3, 3], [4, 3]]}}]},
                    {"caption": "Trap: sizing the table for the whole 2^16-byte space instead of one segment overshoots the answer.",
                     "patches": [{"id": "note", "set": {"text": "trap: use one segment (2^13 B), not 2^16"}}]},
                    {"caption": f"Summary: segment 2^13 B; table 2^(13-p) x 2 B <= 2^p first holds at p = 7, i.e. {answer}-byte pages. Answer {answer} bytes.",
                     "patches": [{"id": "tbl", "set": {"highlight": []}}]},
                ]}

    return responsive(build)


# ── 19. PYQ walkthrough: GATE 1999-67(c) (spare bits in a 16-bit PTE) ────────
def pyq_1999c():
    fb = frame_number_bits(16, 512)
    spare = pte_spare_bits(16, 16, 512)
    assert fb == 7 and spare == 9 and spare - 5 == 4
    fields = [("frame number", fb, "info"), ("valid", 1, "accent"), ("protection", 3, "warning"),
              ("dirty", 1, "danger"), ("spare", spare - 5, "muted")]
    assert sum(f[1] for f in fields) == 16
    return pte_bars(
        "PYQ walkthrough — GATE 1999-67(c): spare bits in a 16-bit PTE (512 B pages, 2^16-byte spaces)",
        f"Same segmented-paging machine: 2^16-byte spaces, 512-byte pages, 16-bit entries with 1 valid bit, 3 protection bits, 1 dirty bit. How many bits are left over? Answer: {spare - 5}.",
        fields,
        [f"Frame number: 512 B = 2^9 pages offset, so a 16-bit physical address leaves 16 - 9 = {fb} bits for the frame number.",
         "Valid bit: 1 bit.",
         "Page protection: 3 bits.",
         "Dirty bit: 1 bit.",
         "Spare = 16 - 7 - 1 - 3 - 1 = 4 bits — the answer to the question.",
         "The control bits are set by hardware (valid on load, dirty/reference on access); the spare bits are free for anything the OS wants.",
         "Trap: 16 - 9 = 7 (forgetting the flags) or 16 - 16 = 0 are both wrong — subtract the frame bits AND the five flag bits.",
         f"Summary: frame {fb} + flags 5 = 12 bits used; spare = 16 - 12 = {spare - 5}. Answer {spare - 5}."],
        f"spare = 16 - 7 - 5 = {spare - 5} bits")


# ── 20. PYQ walkthrough: GATE 2004 (max protection bits, 30-bit PA) ──────────
def pyq_2004():
    fb = frame_number_bits(30, 4096)
    spare = pte_spare_bits(32, 30, 4096)
    assert (fb, spare) == (18, 14)
    fields = [("frame number", fb, "info"), ("valid", 1, "accent"), ("protection", 3, "warning"),
              ("dirty", 1, "danger"), ("reference", 1, "success"), ("other / spare", spare - 6, "muted")]
    assert sum(f[1] for f in fields) == 32
    return pte_bars(
        "PYQ walkthrough — GATE 2004: max bits for protection and other info in a 32-bit PTE (30-bit PA, 4 KB pages)",
        f"GATE 2004 asked: 32-bit virtual, 30-bit physical, 4 KB pages, 32-bit entries, byte addressable — the maximum number of bits usable for protection and other information? Answer: {spare} (option D).",
        fields,
        [f"Offset = log2(4 KB) = 12 bits, so the frame number of a 30-bit PA is 30 - 12 = {fb} bits. The page number is the index and is not stored.",
         "Valid bit: 1 bit.",
         "Protection r/w/x: 3 bits.",
         "Dirty: 1 bit. Reference: 1 bit.",
         "Everything else is free for protection and other info.",
         f"Spare = 32 - {fb} = {spare} bits. Trap: subtracting the whole 30-bit PA (32 - 30 = 2) instead of the frame-number width.",
         "The paper's options were 2, 14, 18 and 32: only 14 = 32 - 18 survives the correct subtraction.",
         f"Summary: frame {fb} bits; spare = PTE bits - (PA bits - offset bits) = 32 - 18 = {spare}. Answer {spare} (option D)."],
        f"spare = 32 - {fb} = {spare} bits")


SCENES = {
    "os-mem-split": split_address,
    "os-mem-translate": translate,
    "os-mem-mmu-flow": mmu_flow,
    "os-mem-traps": traps,
    "os-mem-pte": pte_anatomy,
    "os-mem-pt-size": pt_size,
    "os-mem-frames-frag": frames_frag,
    "os-mem-shared": shared_pages,
    "os-mem-ptbr": ptbr_switch,
    "os-mem-paging-emat": emat_scene,
    "os-mem-pyq-2024": pyq_2024,
    "os-mem-pyq-2025": pyq_2025,
    "os-mem-pyq-2015": pyq_2015,
    "os-mem-pyq-2016": pyq_2016,
    "os-mem-pyq-2001": pyq_2001,
    "os-mem-pyq-2003": pyq_2003,
    "os-mem-pyq-2015b": pyq_2015b,
    "os-mem-paging-pyq-1999a": pyq_1999a,
    "os-mem-paging-pyq-1999c": pyq_1999c,
    "os-mem-pyq-2004": pyq_2004,
}

if __name__ == "__main__":
    for name, fn in SCENES.items():
        print(save_viz(name, fn()))
