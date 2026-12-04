"""Scenes for OS Chapter 7, Lesson 2 (file allocation: contiguous, linked,
indexed and inodes; free-space management), generated from oslib_c7_02.

    python3 content/gate-notes/_checks/os/_viz_ch7_l02.py --write   # regenerate
    python3 content/gate-notes/_checks/os/_viz_ch7_l02.py           # check current
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import oslib_c7_02 as F  # noqa: E402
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


def ND(id, cx, cy, r, label, tone="ink", fill="none", mono=False, size=13):
    return {"id": id, "type": "node", "cx": cx, "cy": cy, "r": r, "label": label,
            "tone": tone, "fill": fill, "mono": mono, "size": size}


def AR(id, frm, to, label=None, tone=None, dashed=False, curve=None, head="end"):
    e = {"id": id, "type": "arrow", "from": frm, "to": to, "head": head}
    if label:
        e["label"] = label
    if tone:
        e["tone"] = tone
    if dashed:
        e["dashed"] = True
    if curve is not None:
        e["curve"] = curve
    return e


def TB(id, x, y, cellW, cellH, rows, highlight=None, header=True, mono=True):
    e = {"id": id, "type": "table", "x": x, "y": y, "cellW": num(cellW), "cellH": cellH,
         "rows": [list(r) for r in rows], "header": header, "mono": mono}
    if highlight:
        e["highlight"] = highlight
    return e


def GR(id, x, y, cols, cell, values, highlight=None, label=None):
    flat = list(values)
    rows = [flat[i:i + cols] for i in range(0, len(flat), cols)]
    e = {"id": id, "type": "grid", "x": x, "y": y, "rows": len(rows),
         "cols": cols, "cell": cell, "values": rows, "mono": True}
    if highlight:
        e["highlight"] = [[i // cols, i % cols] for i in highlight]
    if label:
        e["label"] = label
    return e


def BI(id, x, y, bits, cell=26, labels=None, below=None, highlight=None):
    e = {"id": id, "type": "bits", "x": x, "y": y, "bits": bits, "cell": cell}
    if labels:
        e["labels"] = labels
    if below:
        e["below"] = below
    if highlight:
        e["highlight"] = highlight
    return e


def CH(id, x, y, w, h, bars, maxv=None, unit="", label=None):
    e = {"id": id, "type": "chart", "x": x, "y": y, "w": w, "h": h,
         "bars": [{"label": b[0], "value": b[1], **({"tone": b[2]} if len(b) > 2 else {})} for b in bars]}
    if maxv:
        e["max"] = maxv
    if unit:
        e["unit"] = unit
    if label:
        e["label"] = label
    return e


def walk(title, intro, givens, work, caps, notes, lab2="working"):
    """Standard PYQ walkthrough: a 'given' table on top, a 'working' table that
    fills one row per step, and a running note line. work[0] is the header."""
    n = len(work) - 1
    assert len(notes) == len(caps), title

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        gy = 66
        wy = gy + len(givens) * 26 + 38
        ny = wy + (n + 1) * 26 + 34
        els = [
            T("gl", m, gy - 20, "given in the question", 12 if wide else 11, weight="bold"),
            TB("gt", m, gy, (W - 2 * m) / len(givens[0]), 26, givens),
            T("wl", m, wy - 20, lab2, 12 if wide else 11, weight="bold"),
            TB("wt", m, wy, (W - 2 * m) / len(work[0]), 26, [work[0]]),
            T("note", W / 2, ny, "", 13 if wide else 11, anchor="middle"),
        ]
        steps = []
        for i in range(len(caps)):
            r = min(i + 1, n)
            patches = [
                {"id": "wt", "set": {"rows": work[:r + 1],
                                     "highlight": [[r, c] for c in range(len(work[0]))]}},
                {"id": "note", "set": {"text": notes[i]}},
            ]
            if i == len(caps) - 1:
                patches.append({"id": "note", "set": {"text": notes[i], "weight": "bold", "tone": "success"}})
            steps.append({"caption": caps[i], "patches": patches})
        return {"title": title, "height": int(ny + 24), "intro": intro,
                "elements": els, "steps": steps}

    return responsive(build)


# ── 1. Contiguous allocation on a 20-block disk ──────────────────────────────
def contiguous():
    d = F.ContiguousDisk(20)
    sA = d.allocate("A", 4)
    sB = d.allocate("B", 6)
    sC = d.allocate("C", 5)
    sD = d.allocate("D", 2)
    sE = d.allocate("E", 3)
    assert (sA, sB, sC, sD, sE) == (0, 4, 10, 15, 17)
    d.blocks[4:10] = [None] * 6      # delete B
    d.blocks[15:17] = [None] * 2     # delete D
    free_n = d.free_space()          # 8
    largest = d.largest_free_run()   # 6
    frag = d.external_fragmentation()  # 2

    def cells():
        return ["·" if b is None else b for b in d.blocks]

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        cols = 10
        cell = (W - 2 * m) / cols
        gy = 76
        ny = gy + 2 * cell + 40
        els = [
            T("hd", W / 2, 40, "a disk of 20 blocks, first-fit placement", 13 if wide else 11,
              anchor="middle", weight="bold"),
            GR("g", m, gy, cols, num(cell), [str(i) for i in range(20)]),
            T("note", W / 2, ny, "", 13 if wide else 11, anchor="middle"),
        ]
        steps = [
            ("All 20 blocks are free. The file system keeps a list of free runs; a new file is placed in the FIRST run that is large enough.",
             [("g", {"values": [["·"] * 10, ["·"] * 10]})], "20 free blocks, one run of 20"),
            ("File A needs 4 blocks: first fit places it at blocks 0-3. The directory entry stores the start block 0 and the length 4.",
             [("g", {"values": [["A"] * 4 + ["·"] * 6, ["·"] * 10], "highlight": [[0, i] for i in range(4)]})],
             "A at 0-3: entry = (start 0, length 4)"),
            ("File B needs 6 blocks: the first run big enough is 4-19, so B goes to 4-9.",
             [("g", {"values": [["A"] * 4 + ["B"] * 6, ["·"] * 10], "highlight": [[0, i] for i in range(4, 10)]})],
             "B at 4-9"),
            ("File C needs 5 blocks: placed at 10-14. File D needs 2: placed at 15-16.",
             [("g", {"values": [["A"] * 4 + ["B"] * 6, ["C"] * 5 + ["D"] * 2 + ["·"] * 3],
                     "highlight": [[1, i] for i in range(5)] + [[1, 5], [1, 6]]})],
             "C at 10-14, D at 15-16; free: 17-19"),
            ("File E needs 3 blocks and fits exactly into 17-19. The disk is now full.",
             [("g", {"values": [["A"] * 4 + ["B"] * 6, ["C"] * 5 + ["D"] * 2 + ["E"] * 3],
                     "highlight": [[1, i] for i in range(7, 10)]})],
             "E at 17-19: disk full"),
            (f"Now delete B and D: 8 blocks are free ({free_n}), but they sit in two runs — 4-9 (6 blocks) and 15-16 (2 blocks). The largest run is {largest}.",
             [("g", {"values": [["A"] * 4 + ["·"] * 6, ["C"] * 5 + ["·"] * 2 + ["E"] * 3]})],
             f"8 free blocks, largest run {largest}"),
            (f"A new file needing 7 blocks CANNOT be placed, even though 8 blocks are free: no single run of 7 exists. The 2 free blocks outside the largest run are external fragmentation ({frag} blocks wasted).",
             [("g", {"values": [["A"] * 4 + ["·"] * 6, ["C"] * 5 + ["·"] * 2 + ["E"] * 3],
                     "highlight": [[1, 5], [1, 6]]})],
             f"external fragmentation = {free_n} - {largest} = {frag} blocks"),
            ("Reading any block of A is ONE disk access: the FCB holds the start block, so block k of the file is at disk block start + k — no list is followed.",
             [("g", {"highlight": [[0, 2]]})],
             "contiguous: block k at start+k -> 1 access, any k"),
            (f"Summary: contiguous = one run per file, start+length in the FCB. Fast (1 access per block), supports direct access, but suffers external fragmentation: here {frag} of {free_n} free blocks are unusable for a 7-block file.",
             [("g", {"highlight": [[0, i] for i in range(4)]})],
             (f"contiguous: fast, but {frag} blocks fragmented", "success")),
        ]
        st = []
        for cap, patches, note in steps:
            tone = note[1] if isinstance(note, tuple) and len(note) > 1 else None
            p = [{"id": i, "set": s} for i, s in patches]
            p.append({"id": "note", "set": {"text": note[0]}})
            if tone:
                p[-1]["set"]["tone"] = tone
                p[-1]["set"]["weight"] = "bold"
            st.append({"caption": cap, "patches": p})
        return {"title": "Contiguous allocation: one run per file",
                "height": int(ny + 26),
                "intro": "A disk of 20 blocks. Watch files A-E take contiguous runs under first-fit placement, then watch deletion split the free space and create external fragmentation.",
                "elements": els, "steps": st}

    return responsive(build)


# ── 2. Linked allocation: scattered blocks chained by pointers ───────────────
def linked():
    ld = F.LinkedDisk(50)
    chain = ld.chain(ld.allocate_chain("f", 5, [7, 3, 19, 42, 8]))
    assert chain == [7, 3, 19, 42, 8]

    def build(W):
        wide = W > 400
        pos = {7: (60, 90), 3: (240, 80), 19: (420, 95), 42: (150, 200), 8: (370, 210)}
        if not wide:
            pos = {7: (45, 78), 3: (150, 66), 19: (255, 82), 42: (60, 195), 8: (250, 195)}
        els = [
            T("hd", W / 2, 40, "one file in 5 scattered blocks, chained by pointers", 13 if wide else 11,
              anchor="middle", weight="bold"),
            ND("fcb", W / 2, 40, 0, "", "ink"),  # placeholder removed below
        ]
        els = els[:1]
        for b in chain:
            x, y = pos[b]
            els.append(ND(f"n{b}", x, y, 24, f"b{b}", "ink", "none", True, 13))
        for a, b in zip(chain, chain[1:]):
            els.append(AR(f"a{a}", f"n{a}", f"n{b}"))
        els.append(B("fcb", (W - 150) / 2, 268 if wide else 250, 150, 34,
                     "FCB: head = b7", "accent", "accent", True, 12 if wide else 11))
        els.append(AR("ah", "fcb", "n7"))  # the FCB box already says "head = b7"
        els.append(T("note", W / 2, 340 if wide else 330, "", 13 if wide else 11, anchor="middle"))
        acc = [F.linked_accesses_to_block(k) for k in range(5)]
        steps = []
        intro_caps = [
            "The file's 5 data blocks are scattered anywhere on the disk: 7, 3, 19, 42, 8. The directory entry (FCB) stores only the HEAD block, b7.",
            "Each data block stores its data plus a pointer to the next block. To follow the file you read a block, take its pointer, read the next block, and so on.",
            "To READ the 1st data block (b7) you need 1 disk access — just read b7.",
            "To reach the 2nd block (b3) you must first read b7 to learn the pointer: 2 accesses.",
            "3rd block (b19): read b7, b3, then b19 — 3 accesses. The k-th block costs k accesses: random access is O(k), there is no jumping.",
            "4th block (b42): 4 accesses. 5th block (b8): 5 accesses — the whole chain was read to get the last block.",
            "Linked allocation has NO external fragmentation: any free block can be used, so free space is one big scattered set, never split runs.",
            "The price is inside the blocks: each block reserves space for the pointer (e.g. 4 bytes), and the last block is usually partly empty — internal fragmentation.",
            "Summary: linked = FCB holds head only; block k costs k+1 accesses; no external fragmentation, but internal fragmentation and no direct access.",
        ]
        for i, cap in enumerate(intro_caps):
            patches = []
            if 2 <= i <= 5:
                hl = [f"n{b}" for b in chain[:i - 1]]
                for nid in hl:
                    patches.append({"id": nid, "set": {"tone": "accent", "fill": "accent"}})
                patches.append({"id": f"n{chain[i-1]}", "set": {"tone": "warning", "fill": "warning"}})
                patches.append({"id": "note", "set": {"text": f"accesses to block {i}: {acc[i-1]} reads"}})
            elif i == 0:
                patches.append({"id": "note", "set": {"text": "FCB -> head b7; blocks scattered: 7,3,19,42,8"}})
            elif i == 1:
                patches.append({"id": "note", "set": {"text": "each block: data + next pointer"}})
            elif i == 6:
                patches.append({"id": "note", "set": {"text": "any free block usable: no external fragmentation", "tone": "success"}})
            elif i == 7:
                patches.append({"id": "note", "set": {"text": "pointer space inside blocks: internal fragmentation", "tone": "warning"}})
            else:
                patches.append({"id": "note", "set": {"text": "block k costs k+1 accesses; no direct access", "weight": "bold", "tone": "success"}})
            if 2 <= i <= 5:
                patches.append({"id": "note", "set": dict(patches[-1]["set"], tone="warning" if i < 5 else "danger")})
            steps.append({"caption": cap, "patches": patches})
        return {"title": "Linked allocation: following the chain",
                "height": 370 if wide else 360,
                "intro": "One file stored in 5 scattered blocks chained by pointers inside the blocks. Watch how many disk accesses it takes to reach each block of the file.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 3. FAT: the pointer chain in one table ───────────────────────────────────
def fat():
    fat_tab = {0: 5, 5: 9, 9: -1, 2: 4, 4: -1}
    chain = F.fat_chain(fat_tab, 0)
    assert chain == [0, 5, 9]

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        rows = [["block", "next"], ["0", "5"], ["5", "9"], ["9", "EOF"], ["2", "4"], ["4", "EOF"]]
        ty = 90
        ny = ty + len(rows) * 26 + 40
        els = [
            T("hd", W / 2, 40, "FAT: all next-pointers in one table on disk", 13 if wide else 11,
              anchor="middle", weight="bold"),
            T("dl", m, ty - 22, "directory entry: report -> start block 0", 12 if wide else 11, weight="bold"),
            TB("t", m, ty, (W - 2 * m) / 2, 26, [rows[0]]),
            T("note", W / 2, ny, "", 13 if wide else 11, anchor="middle"),
        ]
        caps = [
            "Linked allocation keeps each next-pointer inside its data block. The FAT (file allocation table) moves ALL the pointers into one table at a fixed place on the disk.",
            "The directory entry for a file stores just the START block (here: report -> block 0). The chain lives in the FAT: block 0's entry says the next block is 5.",
            "Block 5's entry says 9; block 9's entry is EOF. The file report is the chain 0 -> 5 -> 9: three blocks, found by 3 FAT lookups.",
            "While the FAT is in memory (the usual case), following the chain costs NO disk access for pointers — reading block k of the file is still just 1 data-block access after the lookup.",
            "The FAT also makes free-space management trivial: an entry of 0 marks a FREE block — the free list is built into the table.",
            "The cost of a FAT: one entry PER BLOCK of the whole disk. With e-bit entries the largest chain a file can have is 2^e blocks — the entry width caps the maximum file size.",
            "Example: 8-bit entries allow chains of at most 2^8 = 256 blocks; 32-bit entries allow 2^32 blocks. (GATE 2014-2 turns the FAT's own size into the max file size — see its walkthrough.)",
            "Summary: FAT = linked allocation with the pointers collected in one table. Entry 0 = free block; chain follows the table; max chain = 2^(entry bits).",
        ]
        notes = [
            "FAT holds every next-pointer; dir entry: start block only",
            "report -> block 0",
            "chain 0 -> 5 -> 9 (EOF): 3 blocks",
            "FAT in memory: pointer lookups cost no disk access",
            "entry 0 = free block: free list built in",
            "e-bit entry -> max chain 2^e blocks",
            "8-bit entries -> max 256 blocks per file",
            "FAT: fast chains, free list built in, entry width caps file size",
        ]
        steps = []
        for i, cap in enumerate(caps):
            hl = [[1, 1], [2, 1], [3, 1]] if i in (1, 2) else ([[4, 1], [5, 1]] if i == 4 else None)
            patches = [{"id": "t", "set": {"rows": rows[:i + 2] if i < 6 else rows,
                                           **({"highlight": hl} if hl else {})}}]
            if i == 2:
                patches.append({"id": "t", "set": {"rows": rows[:4], "highlight": [[1, 1], [2, 1], [3, 1]]}})
            if i == len(caps) - 1:
                patches.append({"id": "note", "set": {"text": notes[i], "weight": "bold", "tone": "success"}})
            else:
                patches.append({"id": "note", "set": {"text": notes[i]}})
            steps.append({"caption": cap, "patches": patches})
        return {"title": "The FAT: one table holds every pointer",
                "height": int(ny + 26),
                "intro": "A directory entry stores only the file's start block; the FAT (one table on disk) holds the next-pointer of every block. Watch the chain 0 -> 5 -> 9 resolve.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 4. Indexed allocation ────────────────────────────────────────────────────
def indexed():
    apb = F.addrs_per_block(1024, 4)  # 256

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        iy = 84
        dy = 210
        cellw = (W - 2 * m) / 8
        ny = dy + 2 * cellw + 36
        els = [
            T("hd", W / 2, 40, "indexed allocation: one index block holds all pointers", 13 if wide else 11,
              anchor="middle", weight="bold"),
            B("idx", (W - 220) / 2, iy, 220, 40, "index block (1 block)", "accent", "accent", True, 12 if wide else 11),
            GR("g", m, dy, 8, num((W - 2 * m) / 8), [f"b{i}" for i in range(8)] + ["…", "…", "…"]),
            T("note", W / 2, ny, "", 13 if wide else 11, anchor="middle"),
        ]
        for i in range(8):
            els.append(AR(f"p{i}", "idx", f"g", None, "muted"))
        caps = [
            "Contiguous and linked both store the block list inside the data blocks or the FCB. Indexed allocation puts ALL the block pointers in ONE separate index block.",
            f"With 1 KiB blocks and 4-byte addresses, one index block holds {apb} pointers — so a single index block can address {apb} data blocks = {apb} KiB of file.",
            "The FCB now stores just the address of the index block. To read data block k: read the index block (1 access), take pointer k, read the data block (1 access) — 2 accesses, for ANY k.",
            "That is direct access restored: no chain is followed, block k is reached in 2 disk accesses no matter how large the file is.",
            "The maximum file size is: (number of index blocks) x (addresses per block) x (block size). GATE 2002: it depends on the block size, the NUMBER of index blocks, and the address size — all three.",
            "If one index block is not enough, use several (the FCB lists them), or a two-level index: an index block of pointers to index blocks. Two levels address apb^2 data blocks; the access cost becomes 3 reads.",
            f"Two levels here address {apb}^2 = {apb**2} blocks = {apb**2} KiB. Three levels: {apb**3} blocks. Each extra level adds one disk access but multiplies the reach by {apb}.",
            "Summary: indexed = all pointers in one (or a tree of) index block(s). 1+levels accesses per block; no external fragmentation; max size = index blocks x apb x block size.",
        ]
        notes = [
            "FCB -> index block only",
            f"1 index block = {apb} pointers = {apb} KiB",
            "block k: index read + data read = 2 accesses, any k",
            "direct access restored: no chain",
            "max size = #index blocks x apb x block size",
            "multi-level index: levels multiply the reach",
            f"2 levels: {apb**2} blocks; +1 access per level",
            f"indexed: 1+levels accesses; max = idx blocks x apb x bs",
        ]
        steps = []
        for i, cap in enumerate(caps):
            patches = [{"id": "note", "set": {"text": notes[i]}}]
            if i == 1:
                patches.append({"id": "g", "set": {"highlight": [[0, j] for j in range(8)]}})
            if i == 2:
                patches.append({"id": "g", "set": {"highlight": [[0, 3]]}})
                patches.append({"id": "p3", "set": {"tone": "accent"}})
            if i == 3:
                patches.append({"id": "g", "set": {"highlight": [[0, 3]]}})
            if i == len(caps) - 1:
                patches[-1]["set"].update({"weight": "bold", "tone": "success"})
            steps.append({"caption": cap, "patches": patches})
        return {"title": "Indexed allocation: the pointer list in its own block",
                "height": int(ny + 26),
                "intro": "Instead of scattering pointers, put all of a file's block pointers in one index block. Watch the reach grow from one level to two.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 5. The Unix inode: direct + indirect blocks ──────────────────────────────
def inode():
    nd, apb = 10, 256
    ranges = [("direct", f"0..{nd-1}", 1), ("single", f"{nd}..{nd+apb-1}", 2),
              ("double", f"{nd+apb}..{nd+apb+apb**2-1}", 3),
              ("triple", f"{nd+apb+apb**2}..", 4)]

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        ty = 84
        ny = ty + 5 * 26 + 40
        rows = [["block k range", "kind", "reads"]] + [
            [r[1], r[0], str(r[2])] for r in ranges] + [["total", "Σ", "16843018"]]
        els = [
            T("hd", W / 2, 40, "a Unix inode: 10 direct + single + double + triple indirect", 13 if wide else 11,
              anchor="middle", weight="bold"),
            TB("t", m, ty, (W - 2 * m) / 3, 26, [rows[0]]),
            B("ino", (W - 190) / 2, ny - 6, 190, 36, "inode (in memory)", "accent", "accent", True, 12 if wide else 11),
            T("note", W / 2, ny + 56, "", 13 if wide else 11, anchor="middle"),
        ]
        caps = [
            "Unix does not choose one scheme: the inode (FCB) holds 10 DIRECT block pointers, plus one SINGLE-indirect, one DOUBLE-indirect and one TRIPLE-indirect pointer.",
            "Direct pointers point straight at data blocks: block k (k < 10) is reached with ONE disk read.",
            "The single-indirect pointer addresses a block that holds 256 more data-block pointers (1 KiB block, 4 B address): blocks 10..265 cost 2 reads (indirect block, then data).",
            "The double-indirect pointer addresses a block of 256 pointers to indirect blocks: blocks 266..65801 cost 3 reads.",
            "The triple-indirect adds one more level: blocks 65802 and beyond cost 4 reads — the most any block of the file can cost.",
            "So the number of disk accesses to reach a block is 1, 2, 3 or 4 depending on which pointer range the block index falls in — never more than 4, no matter the file size.",
            "The maximum file size is the sum of all ranges: 10 + 256 + 256^2 + 256^3 = 16,843,018 blocks = 16,843,018 KiB ≈ 16.06 GiB — just over 2^34 bytes.",
            "Summary: the inode mixes the schemes — small files stay in the direct pointers (1 read), huge files pay at most 4 reads. Max size = direct + apb + apb^2 + apb^3 blocks.",
        ]
        notes = [
            "10 direct + 3 indirect pointers in the inode",
            "k < 10: direct -> 1 read",
            "10..265: single indirect -> 2 reads",
            "266..65801: double -> 3 reads",
            "65802+: triple -> 4 reads max",
            "1-4 reads depending on the range, never more",
            "max = 10+256+65536+16777216 blocks ~ 2^34 B",
            "inode: small files 1 read, huge files at most 4",
        ]
        steps = []
        for i, cap in enumerate(caps):
            hl = [[i + 1, c] for c in range(3)] if i < 5 else None
            patches = [{"id": "t", "set": {"rows": rows[:i + 2] if i < 5 else rows,
                                           **({"highlight": hl} if hl else {})}}]
            if i == len(caps) - 1:
                patches.append({"id": "note", "set": {"text": notes[i], "weight": "bold", "tone": "success"}})
            else:
                patches.append({"id": "note", "set": {"text": notes[i]}})
            steps.append({"caption": cap, "patches": patches})
        return {"title": "The inode: which pointer reaches block k?",
                "height": int(ny + 86),
                "intro": "A Unix inode has 10 direct pointers and single/double/triple indirect pointers (1 KiB blocks, 4 B addresses -> 256 per block). Watch which range each block index falls into.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 6. Max file size of an inode: the contributions ──────────────────────────
def maxsize():
    nd, apb, bs = 10, 256, 1024
    lay = F.inode_layout(nd, apb)
    total_blocks = F.inode_max_blocks(nd, 1, 1, 1, apb)
    total_bytes = total_blocks * bs

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        ty = 84
        ny = ty + 6 * 26 + 40
        rows = [["level", "blocks", "bytes"]] + [
            [k, F.fmt(c), F.fmt(c * bs)] for k, c in lay] + [
            ["total", F.fmt(total_blocks), F.fmt(total_bytes)]]
        els = [
            T("hd", W / 2, 40, "maximum file size of the inode, level by level", 13 if wide else 11,
              anchor="middle", weight="bold"),
            TB("t", m, ty, (W - 2 * m) / 3, 26, [rows[0]]),
            T("note", W / 2, ny, "", 13 if wide else 11, anchor="middle"),
        ]
        caps = [
            f"The inode of this example: {nd} direct pointers, one each of single/double/triple indirect; block {bs} B, address 4 B, so {apb} addresses fit in one block.",
            f"Direct pointers address {nd} blocks = {nd * bs} bytes — small files never leave the inode.",
            f"The single indirect block holds {apb} pointers: {apb} blocks = {apb * bs} bytes = {apb} KiB.",
            f"The double indirect: {apb} x {apb} = {apb**2} blocks = {apb**2 * bs} bytes = {apb**2} KiB = 64 MiB.",
            f"The triple indirect: {apb}^3 = {apb**3} blocks = {apb**3} KiB = 16 GiB — it dwarfs all the rest.",
            f"Total: {total_blocks} blocks x {bs} B = {total_bytes} bytes. Compare with powers of two: 2^34 = 17,179,869,184 and 2^35 = 34,359,738,368 — the total lies between them, so the answer is 2^34 bytes (option C of GATE 2004).",
            "The 48-bit integers in that question are a distractor: the ADDRESS is 32 bits, so each block holds only 256 addresses — the integer type used in the program does not widen the disk address.",
            f"Summary: max file = (direct + apb + apb^2 + apb^3) x block size = {total_bytes} bytes ≈ 2^34. Each level multiplies the reach by apb and adds one disk read.",
        ]
        notes = [
            f"{nd} direct + 3 indirect; apb = {apb}",
            f"direct: {nd} blocks = {nd*bs} B",
            f"single: {apb} blocks = {apb} KiB",
            f"double: {apb**2} blocks = 64 MiB",
            f"triple: {apb**3} blocks = 16 GiB",
            f"total {total_bytes} B, between 2^34 and 2^35",
            "address is 32-bit: 256 per block, not 2^48",
            f"max = (10+256+65536+16777216) x 1 KiB ~ 2^34 B",
        ]
        steps = []
        for i, cap in enumerate(caps):
            patches = [{"id": "t", "set": {"rows": rows[:i + 2] if i < 6 else rows,
                                           "highlight": [[min(i + 1, 5), c] for c in range(3)]}}]
            if i == len(caps) - 1:
                patches.append({"id": "note", "set": {"text": notes[i], "weight": "bold", "tone": "success"}})
            else:
                patches.append({"id": "note", "set": {"text": notes[i]}})
            steps.append({"caption": cap, "patches": patches})
        return {"title": "Maximum file size of an inode",
                "height": int(ny + 26),
                "intro": "Add up what each pointer level of an inode can address: direct, single, double, triple indirect (1 KiB blocks, 4 B addresses).",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 7. Inserting a block in the middle: contiguous vs linked ─────────────────
def insert():
    n, pos = 10, 5
    nA = F.contiguous_insert_accesses(n, pos)   # 11
    nB = F.linked_insert_accesses(pos)          # 7

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        cols = 12
        cell = (W - 2 * m) / cols
        gy = 90
        ny = gy + cell + 60
        els = [
            T("hd", W / 2, 40, "insert one block between the 5th and 6th of a 10-block file", 13 if wide else 11,
              anchor="middle", weight="bold"),
            T("l1", m, gy - 22, "contiguous", 12 if wide else 11, weight="bold"),
            GR("gc", m, gy, cols, num(cell), ["1", "2", "3", "4", "5", "·", "6", "7", "8", "9", "10", "·"]),
            T("l2", m, ny - 18, "linked (chain 1->2->…->10)", 12 if wide else 11, weight="bold"),
            GR("gl", m, ny, cols, num(cell), ["1", "2", "3", "4", "5", "·", "6", "7", "8", "9", "10", "·"]),
            T("note", W / 2, ny + cell + 34, "", 13 if wide else 11, anchor="middle"),
        ]
        caps = [
            "Both file systems store a 10-block file; we insert one new block between the 5th and 6th. The FCBs are already in memory; free blocks exist at the end.",
            f"CONTIGUOUS: the file is one run, so blocks 6..10 must each move one slot up to make room. That is 5 reads + 5 writes, then 1 write of the new block: {nA} disk accesses.",
            "Each shifted block is read and rewritten — the cost grows linearly with the distance from the insertion point to the end of the file.",
            f"LINKED: no block moves. Read blocks 1..5 to reach the 5th (5 reads), rewrite the 5th's pointer (1 write), write the new block with its pointer (1 write): {nB} accesses.",
            "The new block in the linked case points to block 6, and block 5 now points to the new block — two pointer updates, no data movement.",
            f"So for this 10-block file: contiguous {nA} accesses vs linked {nB}. GATE 2022 asks the same with 100 blocks inserted after the 50th: contiguous 101, linked 52, sum 153 (see the PYQ walkthrough).",
            "Note the FCB is in memory in both cases, so reading it costs nothing; only data-block reads and writes count as disk accesses.",
            "Summary: contiguous insertion rewrites the tail of the file (2 x shifted + 1 accesses); linked insertion only rewrites one pointer (pos + 2 accesses) — independent of the file size beyond reaching the spot.",
        ]
        notes = [
            "insert between 5th and 6th block",
            f"contiguous: 5 reads + 5 writes + 1 = {nA}",
            "cost grows with distance to the end",
            f"linked: 5 reads + 2 writes = {nB}",
            "only the 5th block's pointer changes",
            "GATE 2022: 100 blocks -> 101 and 52, sum 153",
            "FCB in memory: only data reads/writes count",
            f"contiguous {nA} vs linked {nB}: no shifting in linked",
        ]
        steps = []
        for i, cap in enumerate(caps):
            patches = [{"id": "note", "set": {"text": notes[i]}}]
            if i == 1:
                patches.append({"id": "gc", "set": {"highlight": [[0, j] for j in range(6, 11)]}})
            if i == 2:
                patches.append({"id": "gc", "set": {"highlight": [[0, j] for j in range(6, 11)], "values": [["1", "2", "3", "4", "5", "new", "6", "7", "8", "9", "10", "·"]]}})
            if i == 3:
                patches.append({"id": "gl", "set": {"highlight": [[0, j] for j in range(5)]}})
            if i == 4:
                patches.append({"id": "gl", "set": {"values": [["1", "2", "3", "4", "5", "new", "6", "7", "8", "9", "10", "·"]], "highlight": [[0, 5], [0, 4]]}})
            if i == len(caps) - 1:
                patches[-1]["set"].update({"weight": "bold", "tone": "success"})
            steps.append({"caption": cap, "patches": patches})
        return {"title": "Inserting a block in the middle of a file",
                "height": int(ny + cell + 60),
                "intro": "Insert one block between the 5th and 6th of a 10-block file in a contiguous file system and in a linked one. Count the disk accesses each way needs.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 8. Free space as a bit vector ────────────────────────────────────────────
def bitmap():
    n = 16

    def build(W):
        wide = W > 400
        m = 40 if wide else 14
        cell = (W - 2 * m) / n
        by = 110
        ny = by + cell + 50  # clear of the block numbers under the bits
        els = [
            T("hd", W / 2, 40, "free-space management: the bit vector (bit map)", 13 if wide else 11,
              anchor="middle", weight="bold"),
            BI("bits", m, by, "0" * n, num(cell), below=[format(i, "X") for i in range(n)]),
            T("note", W / 2, ny, "", 13 if wide else 11, anchor="middle"),
        ]
        caps = [
            f"A disk of {n} blocks is represented by ONE bit per block: 1 = allocated, 0 = free. All {n} bits together are the bit vector — here {n} bits = {n // 8} bytes.",
            "Initially every block is free: the whole vector is zeros.",
            "Allocate blocks 0-3 to a file: flip their bits to 1. Finding a free block is a scan for a 0 — fast in memory.",
            "Allocate blocks 8 and 9: two more bits flip.",
            "Free block 1 (the file shrank): its bit flips back to 0. Allocation and freeing are O(1) bit operations once the vector is in memory.",
            "The vector is usually kept in memory (it is small: one bit per block) and written back to disk periodically — so free-space queries cost no disk access at all.",
            f"Space cost: exactly {n} bits for {n} blocks, no matter how many are free. The alternative, a linked free list, stores one ADDRESS per free block instead — the comparison is GATE 1998's question.",
            f"Summary: bit vector = 1 bit per block ({n} bits here), O(1) allocate/free in memory, and finding k consecutive free blocks is a scan of the vector.",
        ]
        b0 = "0" * n
        b1 = "1111" + "0" * 12
        b2 = "1111" + "0" * 4 + "11" + "0" * 6
        b3 = "1" + "0" + "11" + "0" * 4 + "11" + "0" * 6
        seq = [b0, b0, b1, b2, b3, b3, b3, b3]
        hls = [None, None, [0, 1, 2, 3], [8, 9], [1], None, None, None]
        notes = [
            f"{n} bits = {n//8} bytes for {n} blocks",
            "all free: all zeros",
            "allocate 0-3: bits -> 1",
            "allocate 8,9 too",
            "free block 1: bit -> 0",
            "vector kept in memory: no disk access",
            f"cost: exactly {n} bits regardless of free count",
            f"bit vector: {n} bits, O(1) ops in memory",
        ]
        steps = []
        for i, cap in enumerate(caps):
            patches = [{"id": "bits", "set": {"bits": seq[i], **({"highlight": hls[i]} if hls[i] else {})}}]
            if i == len(caps) - 1:
                patches.append({"id": "note", "set": {"text": notes[i], "weight": "bold", "tone": "success"}})
            else:
                patches.append({"id": "note", "set": {"text": notes[i]}})
            steps.append({"caption": cap, "patches": patches})
        return {"title": "Free space as a bit vector",
                "height": int(ny + 26),
                "intro": f"One bit per disk block: 1 = used, 0 = free. Watch the {n}-bit vector change as blocks are allocated and freed.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 9. Free-space methods compared ───────────────────────────────────────────
def free_compare():
    B, D, Fr, runs, gsize = 1000, 16, 100, 20, 100
    bmp = F.bitmap_bits(B)
    fl = F.free_list_bits(Fr, D)
    grp = F.grouping_counts(Fr, gsize) * 32  # bits, count fits in one address
    cnt = F.counting_pairs(runs) * D
    assert (bmp, fl) == (1000, 1600)

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        cy = 90
        ch = 200
        ny = cy + ch + 50
        els = [
            T("hd", W / 2, 40, "four ways to track free space: bits used", 13 if wide else 11,
              anchor="middle", weight="bold"),
            CH("c", m, cy, W - 2 * m, ch,
               [("bit vector", bmp), ("free list", fl, "danger"), ("grouping", grp, "info"), ("counting", cnt, "info")],
               maxv=fl, unit=" bits", label="disk: 1000 blocks, 100 free, 16-bit addresses"),
            T("note", W / 2, ny, "", 13 if wide else 11, anchor="middle"),
        ]
        caps = [
            f"Sample disk: {B} blocks, addresses need D = {D} bits, F = {Fr} blocks free in {runs} runs. Four classic structures, compared by the space they need.",
            f"BIT VECTOR: one bit per block — {bmp} bits ({bmp/8:.0f} bytes), no matter how many blocks are free. Allocate/free are O(1) in memory; finding a run of k free blocks is a scan.",
            f"LINKED LIST of free blocks: one address per free block — F x D = {Fr} x {D} = {fl} bits. Here it is BIGGER than the bit vector, but when almost all blocks are free (F close to B) it wins.",
            f"GROUPING: one block stores up to {gsize-1} free block numbers plus a pointer to the next group block; the first block of a group also stores its count. Needs about ceil({Fr}/{gsize-1}) = {F.grouping_counts(Fr, gsize)} group blocks = {grp} bits here.",
            f"COUNTING: each run of free blocks is stored as (first address, run length) — {runs} runs x 2 addresses x {D} bits = {cnt} bits. Wins when free space is in long runs.",
            f"GATE 1998's condition: the free list beats the bit vector exactly when F x D < B (here {fl} < {bmp} is false — the bit vector wins on this disk).",
            "The reverse case: on a nearly empty disk (F close to B), F x D approaches B x D which is far MORE than B bits — so there the free list would lose badly; the bit vector's fixed cost is its strength.",
            "Summary: bit vector is fixed-size and fast; the list/grouping/counting trade pointer space for the free count — pick by how full the disk is and how fragmented free space is.",
        ]
        notes = [
            f"B={B}, D={D}, F={Fr}, runs={runs}",
            f"bit vector: {bmp} bits fixed",
            f"free list: {fl} bits > {bmp}: loses here",
            f"grouping: {F.grouping_counts(Fr, gsize)} blocks = {grp} bits",
            f"counting: {runs} runs -> {cnt} bits",
            f"free list wins iff F*D < B: {fl} < {bmp}? no",
            "nearly empty disk: list costs ~B*D bits, much worse",
            "choose by fullness and fragmentation of free space",
        ]
        steps = []
        for i, cap in enumerate(caps):
            patches = [{"id": "note", "set": {"text": notes[i]}}]
            if i == len(caps) - 1:
                patches[-1]["set"].update({"weight": "bold", "tone": "success"})
            steps.append({"caption": cap, "patches": patches})
        return {"title": "Bit vector vs linked list vs grouping vs counting",
                "height": int(ny + 26),
                "intro": f"Same disk (1000 blocks, 100 free, 16-bit addresses): compare the space each free-space structure needs, in bits.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 10-18. PYQ walkthroughs ──────────────────────────────────────────────────
def pyq1998():
    givens = [["quantity", "value"],
              ["blocks on disk B", "13"],
              ["bits per address D", "D"],
              ["free blocks F", "F"]]
    work = [["structure", "space (bits)", "working"],
            ["bit map", "B = 13", "1 bit/block"],
            ["free list", "F x D", "1 addr/free blk"],
            ["smaller?", "F x D < 13", "iff F*D < B"],
            ["general", "F x D < B", "for B blocks"],
            ["F=4,D=3", "12 < 13: yes", "list wins"],
            ["F=5,D=3", "15 > 13: no", "map wins"]]
    caps = [
        "GATE 1998 Q77(a): free disk space can be tracked by a free list or a bit map. Disk addresses need D bits; the disk has 13 blocks, F of them free. When does the free list use LESS space than the bit map?",
        "The bit map needs one bit per block: B bits = 13 bits, always, no matter how many blocks are free.",
        "The free list stores the ADDRESS of each free block: F addresses x D bits each = F*D bits.",
        "The free list is smaller exactly when F*D < B — with B = 13: F*D < 13. In general, for a disk of B blocks, the condition is F*D < B.",
        "Why the bit map's cost is fixed: it reserves a bit for EVERY block, free or not. The free list pays only for the free ones.",
        "Check with numbers: F = 4 free blocks, D = 3-bit addresses gives 4x3 = 12 < 13, so the free list (12 bits) beats the bit map (13 bits).",
        "With F = 5 free blocks, 5x3 = 15 > 13, so the bit map (13 bits) wins — on a nearly full disk the list is the worse choice.",
        "Answer: the free list uses less space than the bit map iff F*D < B (here F*D < 13).",
    ]
    notes = ["bit map: 13 bits", "free list: F*D bits", "condition: F*D < B", "F*D < 13 -> free list smaller", "fixed cost: bit per block", "F=4: 12 < 13, list wins", "F=5: 15 > 13, map wins", "answer: F*D < B"]
    return walk("PYQ 1998: free list vs bit map — F*D < B",
                "GATE 1998 Q77(a): a disk with 13 blocks, addresses need D bits, F blocks are free. State the condition under which the free list uses less space than the bit map.",
                givens, work, caps, notes)


def pyq2004():
    p = F.pyq2004_cs49()
    givens = [["quantity", "value"],
              ["direct pointers", "10"],
              ["indirect", "single+double+triple"],
              ["block size", "1 KiB = 1024 B"],
              ["address", "32-bit -> 256/block"]]
    work = [["level", "blocks", "working"],
            ["addr/block", "256", "1024/4"],
            ["direct", "10", "10 in the inode"],
            ["single", "256", "1 indirect blk"],
            ["double", "65536", "256^2"],
            ["triple", "16777216", "256^3"],
            ["total", str(p["blocks"]), f"= {p['blocks']}"],
            ["bytes", F.fmt(p["bytes"]), "blocks x 1024"],
            ["power of two", "2^34", "2^34 < t < 2^35"]]
    caps = [
        "GATE 2004 Q49: a Unix-style inode has 10 direct pointers, one single, one double and one triple indirect pointer. Block = 1 KiB, block address = 32 bits, 48-bit integers are used. What is the maximum possible file size?",
        "A 32-bit address is 4 bytes, so one 1 KiB block holds 1024/4 = 256 addresses. (The 48-bit integers are a distractor — the disk address is 32 bits.)",
        "Direct pointers address 10 blocks — they sit in the inode itself.",
        "The single indirect pointer addresses one block of 256 pointers: +256 blocks.",
        "The double indirect block points to 256 indirect blocks, each with 256 pointers: 256^2 = 65,536 blocks.",
        "The triple indirect: 256^3 = 16,777,216 blocks — it dominates the total.",
        f"Total blocks = 10 + 256 + 65,536 + 16,777,216 = {p['blocks']}. In bytes: x 1024 = {p['bytes']} bytes.",
        f"Compare with the options: 2^32 = 4.29e9, 2^34 = 17.18e9, 2^48 = 2.8e14. The total {p['bytes']} = 1.7247e10 lies between 2^34 and 2^35, so the maximum file size is 2^34 bytes — option C.",
        "Answer: option C, 2^34 bytes.",
    ]
    notes = ["256 addresses per block", "direct 10", "single +256", "double: 256^2 = 65536", "triple: 256^3 = 16777216", f"total {p['blocks']} blocks", f"{p['bytes']} bytes", "between 2^34 and 2^35 -> C", "answer: C"]
    return walk("PYQ 2004: inode maximum file size = 2^34 bytes",
                "GATE 2004 Q49: 10 direct + single + double + triple indirect pointers, 1 KiB blocks, 32-bit block addresses. Find the maximum file size.",
                givens, work, caps, notes)


def pyq2012():
    p = F.pyq2012_cs41()
    givens = [["quantity", "value"],
              ["direct pointers", "8"],
              ["indirect", "1 single, 1 double"],
              ["block size", "128 B"],
              ["address", "8 B -> 16 per block"]]
    work = [["level", "blocks", "working"],
            ["addr/block", "16", "128/8"],
            ["direct", "8", "8 pointers"],
            ["single", "16", "1 indirect block"],
            ["double", "256", "16^2"],
            ["total", "280", "8+16+256"],
            ["bytes", "35840", "280 x 128"],
            ["KB", "35 KB", "35840 / 1024"]]
    caps = [
        "GATE 2012 Q41: a file descriptor has 8 direct block addresses, 1 indirect and 1 doubly-indirect address. Block = 128 B, block address = 8 B. Maximum file size? (The 300 GB disk is a distractor — the descriptor's pointers cap the file, not the disk.)",
        "An 8-byte address fills 1/16 of a 128-byte block, so one block holds 128/8 = 16 addresses.",
        "Direct pointers: 8 blocks. Single indirect: one block of 16 pointers = 16 blocks.",
        "Double indirect: 16 indirect blocks x 16 pointers = 16^2 = 256 blocks.",
        "Total = 8 + 16 + 256 = 280 blocks; in bytes 280 x 128 = 35,840 B.",
        "35,840 B = 35 KB exactly — option B (3 KB, 35 KB, 280 KB, or 'depends on the disk').",
        "The answer does NOT depend on the 300 GB disk size: the file descriptor's pointers are the binding limit, so option D is wrong.",
        "Answer: option B, 35 KB.",
    ]
    notes = ["16 addresses per block", "direct 8", "single 16", "double 16^2 = 256", "total 280 blocks", "280 x 128 = 35840 B", "= 35 KB -> B, disk size irrelevant", "answer: B"]
    return walk("PYQ 2012: inode maximum file size = 35 KB",
                "GATE 2012 Q41: 8 direct + 1 single + 1 double indirect, 128-byte blocks, 8-byte addresses, 300 GB disk. Maximum file size?",
                givens, work, caps, notes)


def pyq2014():
    p = F.pyq2014_2_cs20()
    givens = [["quantity", "value"],
              ["disk size", "100 x 10^6 B"],
              ["data block", "10^3 B"],
              ["FAT entry", "4 B each"]]
    work = [["step", "working", "result"],
            ["blocks", "10^8/10^3", "10^5"],
            ["FAT entries", "1 per block", "10^5"],
            ["FAT size", "10^5 x 4 B", "4 x 10^5 B"],
            ["max file", "10^8 - 4x10^5", "99.6 x 10^6 B"],
            ["units 10^6 B", "99.6x10^6 / 10^6", "99.6"],
            ["check", "99.6 in [99.6, 99.61]", "NAT ok"]]
    caps = [
        "GATE 2014-2 Q20: a FAT-based file system on a 100x10^6-byte disk, data blocks of 10^3 bytes, FAT entries of 4 bytes. The maximum file size, in units of 10^6 bytes, is ___ (NAT).",
        "The disk holds 100x10^6 / 10^3 = 10^5 blocks.",
        "The FAT needs one entry per block: 10^5 entries.",
        "The FAT itself lives on the disk: 10^5 x 4 B = 4x10^5 bytes of the disk are the table, not data.",
        "The largest possible file is the whole disk minus the FAT: 100x10^6 - 4x10^5 = 99.6x10^6 bytes.",
        "In units of 10^6 bytes that is 99.6 — the NAT answer (accepted range 99.6 to 99.61).",
        "The FAT's own overhead, not the chain width, is what caps the file here: a 32-bit entry could address 2^32 blocks, far more than the disk has.",
        "Answer: 99.6.",
    ]
    notes = ["10^5 blocks", "10^5 FAT entries", "FAT = 4x10^5 B", "max = 99.6x10^6 B", "99.6 in units of 10^6", "accepted 99.6-99.61", "overhead caps the file", "answer: 99.6"]
    return walk("PYQ 2014-2: FAT — maximum file size 99.6",
                "GATE 2014-2 Q20: FAT file system, 100x10^6-byte disk, 10^3-byte blocks, 4-byte FAT entries. Maximum file size in units of 10^6 bytes?",
                givens, work, caps, notes)


def pyq2019():
    p = F.pyq2019_cs42()
    givens = [["quantity", "value"],
              ["direct pointers", "12"],
              ["indirect", "1 single, 1 double"],
              ["block size", "4 kB = 4096 B"],
              ["address", "32-bit -> 1024/block"]]
    work = [["level", "blocks", "working"],
            ["addr/block", "1024", "4096/4"],
            ["direct", "12", "12 pointers"],
            ["single", "1024", "1 indirect blk"],
            ["double", "1048576", "1024^2"],
            ["total", "1049612", "12+1024+1048576"],
            ["bytes", F.fmt(p["bytes"]), "1049612 x 4096"],
            ["GB", f"{p['gb']:.4f} GiB", "bytes / 2^30"],
            ["rounded", "4.0 GB", "1 decimal place"]]
    caps = [
        "GATE 2019 Q42: a Unix-like inode has 12 direct, one single-indirect and one double-indirect pointer. Block = 4 kB, block address = 32 bits. Maximum file size in GB, rounded to 1 decimal? (NAT)",
        "A 32-bit address is 4 bytes; a 4 kB block holds 4096/4 = 1024 addresses.",
        "Direct pointers: 12 blocks. Single indirect: 1024 blocks.",
        "Double indirect: 1024 x 1024 = 1,048,576 blocks.",
        f"Total = 12 + 1024 + 1,048,576 = {p['blocks']} blocks. In bytes: x 4096 = {p['bytes']} bytes.",
        f"In GB (GiB, 2^30): {p['bytes']} / 2^30 = {p['gb']:.4f}.",
        "Rounded to one decimal place: 4.0 GB — the NAT answer is 4.0.",
        "Answer: 4.0.",
    ]
    notes = ["1024 addresses per block", "direct 12", "single 1024", "double 1024^2", f"total {p['blocks']} blocks", f"{p['bytes']} bytes", f"{p['gb']:.4f} GiB", "rounded: 4.0 -> answer 4.0"]
    return walk("PYQ 2019: inode maximum file size 4.0 GB",
                "GATE 2019 Q42: 12 direct + single + double indirect pointers, 4 kB blocks, 32-bit addresses. Maximum file size in GB (1 decimal)?",
                givens, work, caps, notes)


def pyq2022():
    p = F.pyq2022_cs53()
    givens = [["quantity", "value"],
              ["file size", "100 blocks"],
              ["insert after", "50th block"],
              ["free blocks at end", "yes"],
              ["FCBs", "already in memory"]]
    work = [["system", "working", "accesses"],
            ["A contig", "shift 51..100", "50 blks"],
            ["A shifts", "50R + 50W", "100"],
            ["A + new", "+ 1 write", f"{p['n_A']}"],
            ["B linked", "read 1..50", "50 reads"],
            ["B + writes", "2 writes", f"{p['n_B']}"],
            ["sum", "n_A + n_B", f"{p['sum']}"],
            ["check", "FCB in memory", "0 extra"]]
    caps = [
        "GATE 2022 Q53: file systems A (contiguous) and B (linked) each store a 100-block file. Insert a new block between the 50th and 51st; free blocks exist at the end; FCBs are in memory. If n_A and n_B are the disk accesses, n_A + n_B = ? (NAT)",
        "A is contiguous: the file is one run, so blocks 51..100 (50 blocks) must each shift one slot toward the end to open a gap.",
        "Each shift is one read + one write: 50 reads + 50 writes = 100 accesses.",
        "Then write the new block into the gap: +1 access. n_A = 100 + 1 = 101.",
        "B is linked: blocks never move. Read blocks 1..50 to arrive at the 50th block (50 reads).",
        "Rewrite the 50th block with its new pointer (1 write), and write the new block pointing at old block 51 (1 write): n_B = 50 + 2 = 52.",
        "n_A + n_B = 101 + 52 = 153. The NAT answer is 153.",
        "The FCBs are already in memory, so reading them costs no disk access — only data-block reads and writes count.",
        "Answer: 153. The lesson: contiguous insertion rewrites the tail (2 x shifted + 1); linked insertion touches only one pointer (pos + 2).",
    ]
    notes = ["shift 51..100: 50 blocks", "50R + 50W = 100", "100 + 1 write = 101", "read 50 blocks", "50 + 2 writes = 52", "101 + 52 = 153", "FCB in memory: free", "sum = 153", "answer: 153"]
    return walk("PYQ 2022: insert in the middle — 101 + 52 = 153",
                "GATE 2022 Q53: contiguous vs linked allocation, 100-block file, insert between the 50th and 51st block. Find n_A + n_B.",
                givens, work, caps, notes)


def pyq2025():
    p = F.pyq2025_1_cs41()
    usable = 2 ** 16 - 4
    givens = [["quantity", "value"],
              ["block size", "64 KiB = 65536 B"],
              ["pointer per block", "4 B"],
              ["usable per block", "65532 B"],
              ["file size", "1 MiB = 1048576 B"]]
    work = [["step", "working", "result"],
            ["usable/block", "65536 - 4", "65532 B"],
            ["16 blocks", "16 x 65532", "1048512 < file"],
            ["blocks", "ceil(1048576/65532)", f"{p['blocks']}"],
            ["space", f"{p['blocks']} x 65532", f"{p['blocks']*usable} B"],
            ["internal frag", "allocated - file", f"{p['frag']} B"],
            ["pointer", "4 B per block", "not waste"]]
    caps = [
        "GATE 2025-1 Q41: linked allocation on a disk with 64 KiB blocks; each data block reserves 4 bytes for the next pointer (the last block's NULL pointer also takes 4 bytes). A 1 MiB file is stored. Space wasted by internal fragmentation? (NAT, integer)",
        "Each block can hold 65536 - 4 = 65,532 bytes of file data; the 4-byte pointer is bookkeeping, not fragmentation.",
        "Could 16 blocks hold the file? 16 x 65,532 = 1,048,512 < 1,048,576 — no, the file misses by just 64 bytes.",
        "Blocks needed: ceil(1,048,576 / 65,532) = ceil(16.0009…) = 17 blocks.",
        f"Data space given to the file: 17 x 65,532 = {17 * usable} bytes. The file itself is 1,048,576 bytes.",
        f"Wasted inside the allocated blocks: {17 * usable} - 1,048,576 = {p['frag']} bytes — almost a whole extra block, because the file just missed fitting into 16.",
        "The 4-byte-per-block pointer overhead (17 x 4 = 68 bytes) is bookkeeping, not internal fragmentation, so it is not counted.",
        "NAT answer: 65468.",
    ]
    notes = ["65532 B usable per block", "16 blocks: 1048512 < file", "need 17 blocks", f"17 x 65532 = {17*usable} B", f"waste = {p['frag']} B", "pointer overhead not counted", "sum: 65468", "answer: 65468"]
    return walk("PYQ 2025-1: linked allocation internal fragmentation 65468",
                "GATE 2025-1 Q41: linked allocation, 64 KiB blocks with a 4-byte pointer in each, 1 MiB file. Bytes wasted by internal fragmentation?",
                givens, work, caps, notes)


def pyq2026():
    p = F.pyq2026_2_cs43()
    givens = [["quantity", "value"],
              ["disk", "16 GB = 2^34 B"],
              ["block size", "2 KB = 2^11 B"],
              ["block numbers", "32-bit (4 B)"],
              ["list ptr", "4 B"]]
    work = [["step", "working", "result"],
            ["disk bytes", "16 x 2^30", "2^34 B"],
            ["blocks", "2^34/2^11", "2^23=8388608"],
            ["bytes/nums", "2048 - 4", "2044 B"],
            ["nums/block", "2044 / 4", "511"],
            ["511x16416", "product", "8388576"],
            ["remainder", "diff", "32"],
            ["list blocks", "16416 + 1", f"{p['list_blocks']}"]]
    caps = [
        "GATE 2026-2 Q43: free space kept as a LINKED LIST of blocks. Disk = 16 GB, block = 2 KB, block numbers are 32-bit, and each list block uses a 4-byte pointer to the next list block. How many blocks hold the free block numbers? (NAT)",
        "Disk size in bytes: 16 GiB = 16 x 2^30 = 2^34 bytes.",
        "The disk has 2^34 / 2^11 = 2^23 = 8,388,608 blocks, so that many block numbers must be stored.",
        "Each list block dedicates 4 bytes to the next-pointer, leaving 2048 - 4 = 2044 bytes for numbers.",
        "Numbers per list block: 2044 / 4 = 511 (a 32-bit number is 4 bytes).",
        "511 x 16,416 = 8,388,576 — that many numbers fit in 16,416 blocks, but 8,388,608 - 8,388,576 = 32 remain.",
        "So one more block is needed: ceil(8,388,608 / 511) = 16,417. NAT answer: 16417.",
        "Answer: 16417.",
    ]
    notes = ["2^34 bytes", "2^23 = 8388608 blocks", "2044 B for numbers", "511 per list block", "511 x 16416 = 8388576", "32 left over", "16417 blocks", "answer: 16417"]
    return walk("PYQ 2026-2: free-list blocks 16417",
                "GATE 2026-2 Q43: 16 GB disk, 2 KB blocks, 32-bit block numbers, linked-list free space with a 4-byte next pointer per list block. Number of blocks required?",
                givens, work, caps, notes)


def pyq_it2004():
    p = F.pyq_it2004_it67()
    givens = [["quantity", "value"],
              ["block size", "1024 B"],
              ["direct pointers", "10"],
              ["indirect", "single, double, triple"],
              ["addresses/block", "128 (8 B each)"]]
    work = [["level", "blocks", "working"],
            ["addr/block", "128", "1024/8"],
            ["direct", "10", "10 pointers"],
            ["single", "128", "1 indirect block"],
            ["double", "16384", "128^2"],
            ["triple", "2097152", "128^3"],
            ["total", str(p["blocks"]), "10+128+16384+2097152"],
            ["bytes", F.fmt(p["bytes"]), "x 1024"],
            ["GB", f"{p['gb']:.3f} GiB", "~ 2 GB -> option B"]]
    caps = [
        "IT 2004 Q67: each data block is 1024 B; each inode has 10 direct addresses plus single, double and triple indirect; each block holds 128 addresses. Approximately the maximum file size?",
        "One block holds 128 block addresses (8-byte addresses in a 1024-byte block).",
        "Direct: 10 blocks. Single indirect: +128 blocks.",
        "Double indirect: 128 x 128 = 16,384 blocks.",
        "The triple indirect adds 128^3 = 2,097,152 blocks — over 99% of the total.",
        f"Total = 10 + 128 + 16,384 + 2,097,152 = {p['blocks']} blocks; in bytes x 1024 = {p['bytes']} bytes = {p['gb']:.3f} GiB.",
        "Options are 512 MB, 2 GB, 8 GB, 16 GB: 2.016 GiB is closest to 2 GB — option B. ('Approximately' makes B the answer.)",
        "Answer: option B, 2 GB.",
    ]
    notes = ["128 addresses per block", "direct 10", "single 128", "double 128^2 = 16384", "triple 128^3 = 2097152", f"total {p['blocks']} blocks", f"{p['bytes']} B = 2.016 GiB", "closest option: 2 GB (B) -> answer B"]
    return walk("PYQ IT-2004: inode maximum file size ~ 2 GB",
                "IT 2004 Q67: 1024-byte blocks, 10 direct + single/double/triple indirect pointers, 128 addresses per block. Approximately the maximum file size?",
                givens, work, caps, notes)


SCENES = {
    "os-file-allocation-contiguous": contiguous,
    "os-file-allocation-linked": linked,
    "os-file-allocation-fat": fat,
    "os-file-allocation-indexed": indexed,
    "os-file-allocation-inode": inode,
    "os-file-allocation-maxsize": maxsize,
    "os-file-allocation-insert": insert,
    "os-file-allocation-bitmap": bitmap,
    "os-file-allocation-free": free_compare,
    "os-file-allocation-pyq1998": pyq1998,
    "os-file-allocation-pyq2004": pyq2004,
    "os-file-allocation-pyq2012": pyq2012,
    "os-file-allocation-pyq2014": pyq2014,
    "os-file-allocation-pyq2019": pyq2019,
    "os-file-allocation-pyq2022": pyq2022,
    "os-file-allocation-pyq2025": pyq2025,
    "os-file-allocation-pyq2026": pyq2026,
    "os-file-allocation-pyqit04": pyq_it2004,
}


if __name__ == "__main__":
    for name, fn in SCENES.items():
        spec = fn()
        assert 8 <= len(spec["steps"]) <= 25, (name, len(spec["steps"]))
        assert len(name) <= 40, name
        for s in spec["steps"]:
            assert len(s["caption"]) <= 400, (name, len(s["caption"]))
        if "--write" in sys.argv:
            F.save_viz(name, spec)
            print(f"wrote {name}.json ({len(spec['steps'])} steps)")
        else:
            F.save_viz(name, spec)
            print(f"ok {name}.json")
