"""Scenes for OS Chapter 7, Lesson 5 (RAID levels 0/1/4/5/6/10, XOR parity,
parity rebuild, crash consistency, fsck, journaling, log-structured file
systems), generated from oslib_c7_05.

    python3 content/gate-notes/_checks/os/_viz_ch7_l05.py --write   # regenerate
    python3 content/gate-notes/_checks/os/_viz_ch7_l05.py           # check current
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import oslib_c7_05 as F  # noqa: E402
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
         "cols": cols, "cell": num(cell), "values": rows, "mono": True}
    if highlight:
        e["highlight"] = [[i // cols, i % cols] for i in highlight]
    if label:
        e["label"] = label
    return e


def BI(id, x, y, bits, cell=26, labels=None, below=None, highlight=None):
    e = {"id": id, "type": "bits", "x": x, "y": y, "bits": bits, "cell": num(cell)}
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


def GT(id, x, y, w, h, t0, t1, bars, cursor=None, label=None):
    e = {"id": id, "type": "gantt", "x": x, "y": y, "w": w, "h": h,
         "t0": t0, "t1": t1, "bars": [{"from": num(a), "to": num(b), "label": l} for a, b, l in bars]}
    if cursor is not None:
        e["cursor"] = cursor
    if label:
        e["label"] = label
    return e


def ST(id, x, y, w, cellH, items, cap=None, label=None):
    e = {"id": id, "type": "stack", "x": x, "y": y, "w": w, "cellH": cellH, "items": list(items)}
    if cap:
        e["cap"] = cap
    if label:
        e["label"] = label
    return e


def walk(title, intro, givens, work, caps, notes):
    """Standard PYQ walkthrough: a 'given' table on top, a 'working' table that
    fills one row per step, and a running note line."""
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
            T("wl", m, wy - 20, "working", 12 if wide else 11, weight="bold"),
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
                patches[-1]["set"].update({"weight": "bold", "tone": "success"})
            steps.append({"caption": caps[i], "patches": patches})
        return {"title": title, "height": int(ny + 24), "intro": intro,
                "elements": els, "steps": steps}

    return responsive(build)


# ── 1. The RAID level map ────────────────────────────────────────────────────
def levels():
    info = [("0", "n×d", "striping only: fastest, no redundancy"),
            ("1", "d", "mirroring: every write goes to 2 disks"),
            ("4", "(n−1)×d", "stripes + one dedicated parity disk"),
            ("5", "(n−1)×d", "stripes + parity rotated over all disks"),
            ("6", "(n−2)×d", "two parity blocks P and Q: survives 2 failures"),
            ("10", "(n/2)×d", "stripes of mirror pairs: fast and safe")]

    def build(W):
        wide = W > 400
        if wide:
            cx, cy = W / 2, 78
            # One row: every arrow from RAID reaches its level without passing another.
            pos = {lv: (70 + i * 100, 200) for i, lv in enumerate(["0", "1", "4", "5", "6", "10"])}
        else:
            cx, cy = W / 2, 66
            pos = {"0": (85, 160), "1": (255, 160), "4": (85, 268),
                   "5": (255, 268), "6": (85, 376), "10": (255, 376)}
        els = [T("hd", W / 2, 34, "the six standard RAID levels", 13 if wide else 12,
                 anchor="middle", weight="bold"),
               ND("raid", cx, cy, 30 if wide else 26, "RAID", "accent", "accent", True)]
        for lv, cap, _ in info:
            x, y = pos[lv]
            els.append(ND("l" + lv, x, y, 24 if wide else 21, "R" + lv, "ink", "none", True, 12))
            els.append(AR("a" + lv, "raid", "l" + lv, None, "muted"))
            els.append(T("c" + lv, x, y + (38 if wide else 34), cap, 12 if wide else 11,
                         anchor="middle", mono=True))
        ny = (290 if wide else 448)
        els.append(T("note", W / 2, ny, "", 13 if wide else 11, anchor="middle"))
        caps = [
            "RAID = Redundant Array of Independent (Inexpensive) Disks: many disks act as one. The LEVEL decides how data and redundancy are laid out across them.",
            "RAID 0 STRIPES the data: chunk i goes to disk i mod n. Capacity is n×d (all disks), speed is n× — but zero redundancy: one dead disk loses everything.",
            "RAID 1 MIRRORS: every block is written to two disks. Capacity is just one disk's worth, every write costs 2 — but one failure per mirror pair is survived.",
            "RAID 4 stripes like RAID 0 but keeps all parity on ONE dedicated parity disk. Capacity (n−1)×d, survives one failure — but every write also writes that parity disk: a bottleneck.",
            "RAID 5 rotates the parity block across all disks, one per stripe. Same capacity (n−1)×d and one-failure tolerance as RAID 4, but no single parity disk to bottleneck writes.",
            "RAID 6 adds a second parity block (Q, Reed-Solomon over GF(2^8)) next to P. Capacity (n−2)×d, and it survives TWO simultaneous disk failures.",
            "RAID 10 = stripe OF mirror pairs: chunk i goes to pair i mod (n/2), written to both disks of the pair. Capacity (n/2)×d, fast, survives one failure per pair.",
            "Summary: RAID 0 for speed only, 1 for safety of small data, 5 for the best capacity/safety balance, 6 when rebuild-window risk matters, 10 for speed + safety.",
        ]
        notes = ["six levels, one idea: stripe, mirror, or add parity",
                 "R0: n×d capacity, speed n×, 0 failures tolerated",
                 "R1: capacity d, every write ×2, 1 failure per pair",
                 "R4: (n−1)×d, 1 failure, parity disk bottleneck",
                 "R5: (n−1)×d, 1 failure, parity spread over all disks",
                 "R6: (n−2)×d, TWO failures survived (P and Q)",
                 "R10: (n/2)×d, fast, one failure per mirror pair",
                 "choose by capacity vs fault tolerance vs speed"]
        steps = []
        for i, cap in enumerate(caps):
            patches = [{"id": "note", "set": {"text": notes[i]}}]
            if 1 <= i <= 6:
                lv = info[i - 1][0]
                patches.append({"id": "l" + lv, "set": {"tone": "accent", "fill": "accent"}})
                patches.append({"id": "a" + lv, "set": {"tone": "accent"}})
                patches.append({"id": "c" + lv, "set": {"tone": "accent", "weight": "bold"}})
            if i == len(caps) - 1:
                patches[-1]["set"].update({"weight": "bold", "tone": "success"})
            steps.append({"caption": cap, "patches": patches})
        return {"title": "The RAID level map",
                "height": int(ny + 26),
                "intro": "Six standard RAID levels. Watch each one light up with its capacity rule and its fault tolerance.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 2. RAID 0: striping across 4 disks ──────────────────────────────────────
def stripe():
    n_disks, n_chunks = 4, 8
    mapping = F.stripe_chunk_map(n_disks, n_chunks)
    t_par = F.parallel_read_time(n_disks, 4, 10)
    t_one = F.single_disk_read_time(4, 10)

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        cols = n_disks
        cell = (W - 2 * m) / cols
        gy = 96
        ny = gy + 2 * cell + 44
        vals = [str(c) for c, _ in mapping]
        els = [T("hd", W / 2, 34, "RAID 0: chunk i goes to disk i mod 4", 13 if wide else 11,
                 anchor="middle", weight="bold")]
        for d in range(n_disks):
            els.append(T(f"dl{d}", m + d * cell + cell / 2, gy - 14, f"disk {d}",
                         12 if wide else 11, anchor="middle", weight="bold"))
        els.append(GR("g", m, gy, cols, num(cell), vals))
        els.append(T("note", W / 2, ny, "", 13 if wide else 11, anchor="middle"))
        caps = [
            f"Eight chunks (0-7) are striped round-robin over {n_disks} disks: chunk i lands on disk i mod 4. Each disk holds 2 chunks, so the array stores 8 chunks in the space of 4.",
            "Chunk 0 -> disk 0, chunk 1 -> disk 1, chunk 2 -> disk 2, chunk 3 -> disk 3: the first stripe uses all four disks.",
            "Chunks 4-7 form the second stripe, again one chunk per disk — every disk holds exactly 2 chunks.",
            f"Reading chunks 0-3: all four disks read IN PARALLEL, one chunk each, so the read takes the time of ONE chunk ({t_par} ms), not four ({t_one} ms). That is where RAID 0's speed comes from.",
            "A read of 5 chunks needs ceil(5/4) = 2 rounds: chunks 0-3 in round 1, chunk 4 in round 2 — 20 ms instead of 50 ms on one disk.",
            "The chunk (stripe unit) size matters: big chunks amortise seeks but a small request touches only one disk; small chunks spread every request over all disks but add per-chunk overhead.",
            "The price: NO redundancy. If any one disk dies, every stripe loses a chunk and the whole array's data is gone (fault tolerance 0).",
            f"Summary: RAID 0 = pure striping. Capacity n×d, read/write speed up to n×, but zero fault tolerance — never for data you cannot lose.",
        ]
        notes = ["chunks striped round-robin over 4 disks",
                 "stripe 1: chunks 0-3, one per disk",
                 "stripe 2: chunks 4-7, one per disk",
                 f"read 0-3: parallel, {t_par} ms not {t_one} ms",
                 "5 chunks: 2 rounds = 20 ms vs 50 ms",
                 "chunk size trades seek cost vs parallelism",
                 "no redundancy: 1 dead disk = total loss",
                 "RAID 0: speed n×, capacity n×d, 0 failures"]
        hls = [None, [0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 2, 3], [4], None, None, None]
        steps = []
        for i, cap in enumerate(caps):
            patches = [{"id": "note", "set": {"text": notes[i]}}]
            if hls[i]:
                patches.append({"id": "g", "set": {"highlight": [[c // cols, c % cols] for c in hls[i]]}})
            if i == 1:
                patches.append({"id": "g", "set": {"highlight": [[0, 0], [0, 1], [0, 2], [0, 3]]}})
            if i == len(caps) - 1:
                patches[-1]["set"].update({"weight": "bold", "tone": "success"})
            steps.append({"caption": cap, "patches": patches})
        return {"title": "RAID 0: striping across four disks",
                "height": int(ny + 26),
                "intro": "Eight chunks striped over four disks, round-robin. Watch a 4-chunk read happen in the time of one chunk.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 3. RAID 1: mirroring ────────────────────────────────────────────────────
def mirror():
    def build(W):
        wide = W > 400
        bw = 190 if wide else 145
        bh = 130
        x1 = (W - 2 * bw - 60) / 2 if wide else (W - 2 * bw - 24) / 2
        y0 = 96
        els = [T("hd", W / 2, 34, "RAID 1: every write lands on BOTH disks", 13 if wide else 11,
                 anchor="middle", weight="bold"),
               B("d0", x1, y0, bw, bh, "", "ink", "none"),
               B("d1", x1 + bw + (60 if wide else 24), y0, bw, bh, "", "ink", "none"),
               T("l0", x1 + bw / 2, y0 - 12, "disk 0", 12 if wide else 11, anchor="middle", weight="bold"),
               T("l1", x1 + bw + (60 if wide else 24) + bw / 2, y0 - 12, "disk 1", 12 if wide else 11,
                 anchor="middle", weight="bold"),
               T("c0a", x1 + bw / 2, y0 + 40, "", 14 if wide else 12, anchor="middle", mono=True),
               T("c1a", x1 + bw + (60 if wide else 24) + bw / 2, y0 + 40, "", 14 if wide else 12,
                 anchor="middle", mono=True),
               T("c0b", x1 + bw / 2, y0 + 88, "", 14 if wide else 12, anchor="middle", mono=True),
               T("c1b", x1 + bw + (60 if wide else 24) + bw / 2, y0 + 88, "", 14 if wide else 12,
                 anchor="middle", mono=True),
               T("note", W / 2, y0 + bh + 40, "", 13 if wide else 11, anchor="middle")]
        caps = [
            "RAID 1 mirrors: the array is pairs of disks, and every block is stored twice — once on each disk of the pair.",
            "Write block A: the controller sends it to disk 0 AND disk 1. Both copies now hold A.",
            "Write block B: again both disks get a copy — the two disks hold identical data at all times.",
            "A read can be served from EITHER disk — the controller picks the one whose head is closer, so reads can be faster than one disk.",
            "Now disk 1 dies (marked X): every block still exists on disk 0, so all reads succeed — the array survives one failure per pair.",
            "The cost: capacity is HALF the raw space (2 disks hold 1 disk's data) and every write does 2× the work.",
            "Recovery is simple: plug in a replacement disk and the controller copies the survivor onto it, block by block — no parity maths needed.",
            "Summary: RAID 1 = mirroring. Capacity d per pair, survives 1 failure per pair, reads can be parallel — at 2× write cost and ½ capacity.",
        ]
        notes = ["pairs of disks, every block stored twice",
                 "write A -> disk 0 AND disk 1",
                 "write B -> both disks again",
                 "read from either disk (nearest head)",
                 "disk 1 dead: all data still on disk 0",
                 "capacity halved, writes cost 2×",
                 "replace the dead disk: copy survivor onto it",
                 "RAID 1: safe, capacity d, 1 failure per pair"]
        steps = []
        for i, cap in enumerate(caps):
            patches = [{"id": "note", "set": {"text": notes[i]}}]
            if i == 1:
                patches += [{"id": "c0a", "set": {"text": "A", "tone": "accent"}},
                            {"id": "c1a", "set": {"text": "A", "tone": "accent"}}]
            if i == 2:
                patches += [{"id": "c0b", "set": {"text": "B", "tone": "accent"}},
                            {"id": "c1b", "set": {"text": "B", "tone": "accent"}}]
            if i == 4:
                patches += [{"id": "d1", "set": {"tone": "danger", "fill": "danger"}},
                            {"id": "l1", "set": {"text": "disk 1 DEAD", "tone": "danger"}},
                            {"id": "c1a", "set": {"text": "X", "tone": "danger"}},
                            {"id": "c1b", "set": {"text": "X", "tone": "danger"}}]
            if i == 3:
                patches += [{"id": "d0", "set": {"tone": "success"}},
                            {"id": "c0a", "set": {"text": "A", "tone": "success"}}]
            if i == len(caps) - 1:
                patches[-1]["set"].update({"weight": "bold", "tone": "success"})
            steps.append({"caption": cap, "patches": patches})
        return {"title": "RAID 1: mirrored writes",
                "height": int(y0 + bh + 70),
                "intro": "Two disks, one mirrored copy of every block. Watch a write go to both, then kill one disk and see reads still work.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 4. XOR parity computed bit by bit ───────────────────────────────────────
def parity():
    data = ["11010011", "10110101", "01101100"]
    p = F.parity_block(data)
    n = len(data[0])

    def build(W):
        wide = W > 400
        m = 64 if wide else 34
        cell = (W - 2 * m) / n
        y0 = 96
        rh = 44
        els = [T("hd", W / 2, 34, "parity = XOR of all data blocks, column by column", 13 if wide else 11,
                 anchor="middle", weight="bold")]
        labels = ["D0", "D1", "D2", "P"]
        for i, row in enumerate(data + ["0" * n]):
            els.append(T(f"lb{i}", m - 10, y0 + i * rh + 16, labels[i], 12 if wide else 11,
                         anchor="end", weight="bold"))
            els.append(BI(f"b{i}", m, y0 + i * rh, row, num(cell)))
        ty = y0 + 4 * rh + 46
        els.append(TB("xt", m, ty, num(cell * 2), 26,
                      [["a", "b", "a⊕b"], ["0", "0", "0"], ["0", "1", "1"], ["1", "0", "1"], ["1", "1", "0"]]))
        els.append(T("xtl", m, ty - 16, "XOR truth table", 12 if wide else 11, weight="bold"))
        ny = ty + 5 * 26 + 34
        els.append(T("note", W / 2, ny, "", 13 if wide else 11, anchor="middle"))
        caps = [
            f"Three data blocks D0, D1, D2 of {n} bits each. The parity block P is computed so that the XOR of ALL FOUR blocks is zero — that is what makes one lost block recoverable.",
            "XOR (⊕) is addition without carry: 0⊕0=0, 0⊕1=1, 1⊕0=1, 1⊕1=0, as the truth table shows. It is its own inverse: a⊕b⊕b = a.",
            "Bit column 0: 1 ⊕ 1 ⊕ 0 = 0. P[0] = 0.",
            "Bit column 1: 1 ⊕ 0 ⊕ 1 = 0. P[1] = 0.",
            "Bit column 2: 0 ⊕ 1 ⊕ 1 = 0. P[2] = 0.",
            "Bit column 3: 1 ⊕ 1 ⊕ 0 = 0. P[3] = 0.",
            "Bit column 4: 0 ⊕ 0 ⊕ 1 = 1. P[4] = 1.",
            "Bit columns 5, 6, 7: 0⊕1⊕1=0, 1⊕0⊕0=1, 1⊕1⊕0=0.",
            f"The full parity block is P = {p}. Check: XOR of D0, D1, D2 and P is {'0' * n} — every column XORs to 0, so any ONE missing block equals the XOR of the other three.",
            "Summary: P[j] = D0[j] ⊕ D1[j] ⊕ … ⊕ Dk[j], computed independently per bit column; that single block lets the array rebuild any one failed disk.",
        ]
        notes = ["P makes XOR of all blocks = 0",
                 "XOR truth table; a⊕b⊕b = a",
                 "col 0: 1⊕1⊕0 = 0", "col 1: 1⊕0⊕1 = 0", "col 2: 0⊕1⊕1 = 0",
                 "col 3: 1⊕1⊕0 = 0", "col 4: 0⊕0⊕1 = 1",
                 "cols 5-7: 0, 1, 0",
                 f"P = {p}; all columns XOR to 0",
                 "any ONE lost block = XOR of the rest"]
        steps = []
        cols_range = list(range(n))
        for i, cap in enumerate(caps):
            patches = [{"id": "note", "set": {"text": notes[i]}}]
            if 2 <= i <= 7:  # columns 0..5 individually, then 6-7 together
                j = cols_range[i - 2] if i <= 6 else None
                hl = [j] if j is not None else [6, 7]
                for r in range(4):
                    patches.append({"id": f"b{r}", "set": {"highlight": hl}})
            if i == 8:
                patches.append({"id": "b3", "set": {"bits": p, "tone": "accent", "fill": "accent"}})
                for r in range(3):
                    patches.append({"id": f"b{r}", "set": {"tone": "success"}})
            if i == len(caps) - 1:
                patches[-1]["set"].update({"weight": "bold", "tone": "success"})
            steps.append({"caption": cap, "patches": patches})
        return {"title": "XOR parity, bit by bit",
                "height": int(ny + 26),
                "intro": "Three 8-bit data blocks. Watch each bit column XOR down to one parity bit, giving P.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 5. RAID 5: rotating parity ──────────────────────────────────────────────
def raid5():
    rows = [["d", "d", "d", "P0"],
            ["d", "d", "P1", "d"],
            ["d", "P2", "d", "d"]]
    flat = [c for r in rows for c in r]

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        cols = 4
        cell = min((W - 2 * m) / cols, 74)
        gy = 96
        ny = gy + 3 * cell + 44
        els = [T("hd", W / 2, 34, "RAID 5: one parity block per stripe, rotating across disks",
                 13 if wide else 11, anchor="middle", weight="bold")]
        for d in range(cols):
            els.append(T(f"dl{d}", m + d * cell + cell / 2, gy - 14, f"D{d}", 12 if wide else 11,
                         anchor="middle", weight="bold"))
        els.append(GR("g", m, gy, cols, num(cell), flat))
        els.append(T("note", W / 2, ny, "", 13 if wide else 11, anchor="middle"))
        caps = [
            "RAID 5 stripes data over all disks AND stores one parity block per stripe, so every stripe can survive the loss of any one disk.",
            "Stripe 0: three data blocks on D0-D2 and parity P0 on D3. XOR of the stripe's four blocks is zero.",
            "Stripe 1: parity P1 sits on D2 — the parity block ROTATES one disk to the left each stripe.",
            "Stripe 2: parity P2 sits on D1. Over many stripes every disk holds a fair share of parity.",
            "That rotation is the whole difference from RAID 4, where ALL parity sits on one disk and every write must update it — the parity disk becomes the bottleneck.",
            "Capacity: one disk's worth of every n is parity, so usable = (n−1)×d. Fault tolerance: exactly 1 disk.",
            "A small write costs 4 accesses: read old data + old parity, compute, write new data + new parity (the 'read-modify-write' penalty). Large streaming writes just write full stripes and skip the reads.",
            "Summary: RAID 5 = striping + rotating XOR parity. Capacity (n−1)×d, survives 1 failure, no parity bottleneck, but small writes pay 2 reads + 2 writes.",
        ]
        notes = ["one parity block per stripe",
                 "stripe 0: parity P0 on D3",
                 "stripe 1: parity P1 on D2 (rotates)",
                 "stripe 2: parity P2 on D1",
                 "vs RAID 4: parity never sits on one disk",
                 "usable (n−1)×d, survives 1 disk",
                 "small write: 2 reads + 2 writes",
                 "RAID 5: (n−1)×d, 1 failure, no bottleneck"]
        phl = [None, [3], [6], [9], None, None, None, None]
        steps = []
        for i, cap in enumerate(caps):
            patches = [{"id": "note", "set": {"text": notes[i]}}]
            if phl[i]:
                patches.append({"id": "g", "set": {"highlight": [[c // cols, c % cols] for c in phl[i]],
                                                   "values": rows}})
            if i == len(caps) - 1:
                patches[-1]["set"].update({"weight": "bold", "tone": "success"})
            steps.append({"caption": cap, "patches": patches})
        return {"title": "RAID 5: parity rotates across the disks",
                "height": int(ny + 26),
                "intro": "Three stripes on four disks. Watch the parity block P0, P1, P2 move one disk left per stripe.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 6. Parity rebuild after a disk failure ───────────────────────────────────
def rebuild():
    data = ["1101", "1011", "0110"]          # D0, D1, D2
    p = F.parity_block(data)
    lost = 1                                   # D1 dies
    rec = F.recover_block(data + [p], lost)
    rb_s = F.rebuild_seconds(4 * 10 ** 12, 200 * 10 ** 6)
    rb_h = F.rebuild_window_hours(4 * 10 ** 12, 200 * 10 ** 6)
    n = 4

    def build(W):
        wide = W > 400
        cell = 40  # a row of 4 bits; each row is one cell high, so rows never overlap
        m = (W - n * cell) / 2
        y0 = 100
        rh = cell + 8
        els = [T("hd", W / 2, 34, "disk 1 fails — rebuild D1 = D0 ⊕ D2 ⊕ P", 13 if wide else 11,
                 anchor="middle", weight="bold")]
        rows = [("D0", data[0], "ink"), ("D1", "XXXX", "danger"), ("D2", data[2], "ink"),
                ("P", p, "info"), ("new", "0000", "accent")]
        for i, (lab, bits, tone) in enumerate(rows):
            els.append(T(f"lb{i}", m - 10, y0 + i * rh + 15, lab, 12 if wide else 11,
                         anchor="end", weight="bold", tone=tone if lab in ("D1", "new") else None))
            els.append(BI(f"b{i}", m, y0 + i * rh, bits, num(cell),
                          highlight=[lost] if lab == "D1" else None))
        ny = y0 + 5 * rh + 112
        els.append(T("note", W / 2, ny, "", 13 if wide else 11, anchor="middle"))
        caps = [
            "A RAID 5 stripe holds D0, D1, D2 and parity P with D0⊕D1⊕D2⊕P = 0000. Disk 1 dies, so D1 = XXXX is unreadable.",
            f"Because XOR is its own inverse, the lost block is just the XOR of the survivors: D1 = D0 ⊕ D2 ⊕ P.",
            "Bit 0: 1 ⊕ 0 ⊕ " + p[0] + " = " + F.xor_bit(F.xor_bit("1", "0"), p[0]) + " — matches D1's lost bit 1.",
            "Bit 1: 1 ⊕ 1 ⊕ " + p[1] + " = " + F.xor_bit(F.xor_bit("1", "1"), p[1]) + ".",
            "Bit 2: 0 ⊕ 1 ⊕ " + p[2] + " = " + F.xor_bit(F.xor_bit("0", "1"), p[2]) + ".",
            "Bit 3: 1 ⊕ 0 ⊕ " + p[3] + " = " + F.xor_bit(F.xor_bit("1", "0"), p[3]) + ".",
            f"Recovered D1 = {rec} — bit for bit the original. The replacement disk is rewritten by XORing every surviving stripe, then the array is healthy again.",
            f"Rebuild is not instant: rewriting a 4 TB disk at 200 MB/s takes {rb_s:.0f} s ≈ {rb_h:.1f} hours. During that whole window the array runs degraded — a SECOND failure loses everything.",
            "Summary: one parity block rebuilds any single failed disk, at the price of a long degraded window (here ≈ 5.6 h) in which the array is one failure from total loss.",
        ]
        notes = ["D1 lost; survivors D0, D2, P",
                 "D1 = D0 ⊕ D2 ⊕ P (XOR self-inverse)",
                 f"bit0: 1⊕0⊕{p[0]}", f"bit1: 1⊕1⊕{p[1]}", f"bit2: 0⊕1⊕{p[2]}", f"bit3: 1⊕0⊕{p[3]}",
                 f"recovered D1 = {rec} ✓", f"4 TB @200 MB/s = {rb_s:.0f} s ≈ {rb_h:.1f} h degraded",
                 "rebuild works, but the degraded window is the real risk"]
        steps = []
        for i, cap in enumerate(caps):
            patches = [{"id": "note", "set": {"text": notes[i]}}]
            if 2 <= i <= 5:
                j = i - 2
                for r in (0, 2, 3):
                    patches.append({"id": f"b{r}", "set": {"highlight": [j]}})
                patches.append({"id": "b4", "set": {"highlight": [j]}})
            if i == 6:
                patches.append({"id": "b4", "set": {"bits": rec, "tone": "success", "fill": "success"}})
                patches.append({"id": "b1", "set": {"bits": rec, "tone": "success"}})
            if i == len(caps) - 1:
                patches[-1]["set"].update({"weight": "bold", "tone": "success"})
            steps.append({"caption": cap, "patches": patches})
        return {"title": "Rebuilding a failed disk from parity",
                "height": int(ny + 26),
                "intro": "Disk 1 fails in a RAID 5 stripe. Watch the surviving blocks XOR back the lost D1, bit by bit.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 7. Usable capacity per level (4 disks of 2 TB) ───────────────────────────
def capacity():
    n = 4
    bars = [(f"R{lv}", F.raid_usable_bytes(lv, n, 2 * 10 ** 12) / 10 ** 12) for lv in F.RAID_LEVELS]

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        cy, chh = 92, 210
        ny = cy + chh + 46
        els = [T("hd", W / 2, 34, "usable capacity: 4 disks × 2 TB, by RAID level", 13 if wide else 11,
                 anchor="middle", weight="bold"),
               CH("c", m, cy, W - 2 * m, chh, [bars[0]], maxv=8, unit=" TB",
                  label="raw = 8 TB"),
               T("note", W / 2, ny, "", 13 if wide else 11, anchor="middle")]
        caps = [
            f"Raw capacity of 4 disks × 2 TB = 8 TB. How much of that can actually hold data depends on the level.",
            f"RAID 0 stripes everything: all {bars[0][1]:.0f} TB usable — but zero fault tolerance.",
            f"RAID 1 mirrors: the second disk is a copy, so usable = {bars[1][1]:.0f} TB (one disk's worth per pair).",
            f"RAID 4 and RAID 5 spend one disk on parity: usable = (n−1)×d = {bars[2][1]:.0f} TB.",
            f"RAID 6 spends two disks on P and Q: usable = (n−2)×d = {bars[4][1]:.0f} TB.",
            f"RAID 10 stripes mirror pairs: half the disks are copies, usable = (n/2)×d = {bars[5][1]:.0f} TB.",
            "Pattern: redundancy always costs capacity. 0 → all, 1 → ½ per pair, 4/5 → (n−1)/n, 6 → (n−2)/n, 10 → ½.",
            "Summary: with 4×2 TB — R0 8 TB, R1 2 TB, R4/R5 6 TB, R6 4 TB, R10 4 TB. More safety, less space; pick the level that matches the data.",
        ]
        notes = ["raw 8 TB; level decides usable share",
                 f"R0: {bars[0][1]:.0f} TB (all)", f"R1: {bars[1][1]:.0f} TB (mirror halves it)",
                 f"R4/R5: {bars[2][1]:.0f} TB (one parity disk)", f"R6: {bars[4][1]:.0f} TB (two parity)",
                 f"R10: {bars[5][1]:.0f} TB (half are copies)",
                 "redundancy costs capacity", "R0 8, R1 2, R4/5 6, R6 4, R10 4 TB"]
        steps = []
        nbars = [1, 2, 3, 4, 5, 6, 6, 6]
        for i, cap in enumerate(caps):
            patches = [{"id": "note", "set": {"text": notes[i]}},
                       {"id": "c", "set": {"bars": [{"label": b[0], "value": b[1]} for b in bars[:nbars[i]]]}}]
            if i == len(caps) - 1:
                patches[0]["set"].update({"weight": "bold", "tone": "success"})
            steps.append({"caption": cap, "patches": patches})
        return {"title": "Usable capacity by RAID level (4 × 2 TB)",
                "height": int(ny + 26),
                "intro": "Four 2 TB disks, 8 TB raw. Watch each RAID level's usable capacity grow bar by bar.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 8. Fault tolerance per level ─────────────────────────────────────────────
def failures():
    rows = [["level", "usable", "survives", "write"]]
    data = [("0", "n×d", "0 any", "1 write"),
            ("1", "d/pair", "1 per pair", "2 writes"),
            ("4", "(n−1)×d", "1", "2R+2W fix"),
            ("5", "(n−1)×d", "1", "2R+2W rot"),
            ("6", "(n−2)×d", "2", "2R+3W"),
            ("10", "(n/2)×d", "1 per pair", "2 writes")]
    for r in data:
        rows.append(list(r))

    def build(W):
        wide = W > 400
        m = 20 if wide else 8
        ty = 92
        ny = ty + 7 * 26 + 40
        els = [T("hd", W / 2, 34, "what each level survives (n = 4 disks)", 13 if wide else 11,
                 anchor="middle", weight="bold"),
               TB("t", m, ty, (W - 2 * m) / 4, 26, [rows[0]]),
               T("note", W / 2, ny, "", 13 if wide else 11, anchor="middle")]
        caps = [
            "The same 4 disks, six levels: the table fills in what each level guarantees — usable capacity, how many dead disks it survives, and what a small write costs.",
            "RAID 0 survives ZERO failures: one dead disk and every stripe is broken.",
            "RAID 1 survives one failure per mirror pair; a small write costs 2 writes (one per disk).",
            "RAID 4 survives one failure but its dedicated parity disk takes every write: 2 reads + 2 writes, all hitting that one disk.",
            "RAID 5 also survives one failure, with the same 2R+2W small-write cost — but the parity work is spread over all disks.",
            "RAID 6 survives TWO failures (P and Q); a small write is 2 reads + 3 writes.",
            "RAID 10 survives one failure per pair; writes cost 2 (both disks of the pair), reads can use either copy.",
            "Summary: 0→0 failures, 1/4/5→1, 6→2, 10→1 per pair. The more redundancy, the more failures you survive and the more capacity you give up.",
        ]
        notes = ["level: usable / failures / write cost",
                 "R0: 0 failures — any disk kills it",
                 "R1: 1 per pair, writes ×2",
                 "R4: 1 failure, parity-disk bottleneck",
                 "R5: 1 failure, parity spread out",
                 "R6: 2 failures (P and Q)",
                 "R10: 1 per pair, writes ×2",
                 "redundancy buys survivability, costs capacity"]
        steps = []
        for i, cap in enumerate(caps):
            r = min(i, 6)
            patches = [{"id": "t", "set": {"rows": rows[:r + 1],
                                           "highlight": [[r, c] for c in range(4)] if i >= 1 else None}},
                       {"id": "note", "set": {"text": notes[i]}}]
            if i == 0:
                patches[0]["set"] = {"rows": rows[:1]}
            if i == len(caps) - 1:
                patches[1]["set"].update({"weight": "bold", "tone": "success"})
            steps.append({"caption": cap, "patches": patches})
        return {"title": "Fault tolerance and write cost by level",
                "height": int(ny + 26),
                "intro": "Four disks, six levels: watch the guarantee table fill in — capacity, failures survived, small-write cost.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 9. RAID 10: stripes of mirror pairs ─────────────────────────────────────
def raid10():
    rows = [["0", "0", "1", "1"], ["2", "2", "3", "3"]]
    flat = [c for r in rows for c in r]

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        cols = 4
        cell = min((W - 2 * m) / cols, 74)
        gy = 110
        ny = gy + 2 * cell + 44
        els = [T("hd", W / 2, 34, "RAID 10: pairs (D0,D1) and (D2,D3) are mirrors; stripes go across pairs",
                 12 if wide else 10, anchor="middle", weight="bold")]
        labs = ["D0", "D1 = mirror", "D2", "D3 = mirror"]
        for d in range(cols):
            els.append(T(f"dl{d}", m + d * cell + cell / 2, gy - 14, labs[d], 11 if wide else 10,
                         anchor="middle", weight="bold"))
        els.append(GR("g", m, gy, cols, num(cell), flat))
        els.append(T("note", W / 2, ny, "", 13 if wide else 11, anchor="middle"))
        caps = [
            "RAID 10 combines levels: D0 and D1 are a mirror pair, D2 and D3 are another. Chunks are striped across the PAIRS.",
            "Chunk 0 goes to pair A — written to BOTH D0 and D1. Chunk 1 goes to pair B — written to both D2 and D3.",
            "Chunk 2 goes back to pair A, chunk 3 to pair B: stripes alternate between the pairs, so every pair holds a copy of its chunks.",
            "A write of chunk 0 costs 2 writes (D0 and D1) — mirroring's price — but reads of different chunks use different pairs in parallel.",
            "Kill D1: pair A still serves chunk 0 and 2 from D0. Kill D3 as well: pair B still serves 1 and 3 from D2 — one failure per pair is survived.",
            "Kill D0 AND D1 (both of pair A): chunks 0 and 2 are gone — the array fails. So RAID 10 tolerates one failure per pair, not any two.",
            "Capacity: half the disks are copies, so with 4 disks usable = (n/2)×d.",
            "Summary: RAID 10 = stripe of mirrors. Fast like RAID 0 (parallel pairs), safe like RAID 1 (one failure per pair), at half capacity.",
        ]
        notes = ["pairs (D0,D1) and (D2,D3) mirror each other",
                 "chunk 0 -> pair A (D0+D1), chunk 1 -> pair B",
                 "chunks 2,3 alternate pairs",
                 "write chunk 0: 2 writes; reads parallel across pairs",
                 "D1 dead: pair A serves from D0",
                 "both of pair A dead -> array lost",
                 "usable = (n/2)×d",
                 "R10: fast + safe, half capacity"]
        steps = []
        hls = [None, [0, 1], [2, 3], None, [1], [0, 1], None, None]
        for i, cap in enumerate(caps):
            patches = [{"id": "note", "set": {"text": notes[i]}}]
            if hls[i]:
                patches.append({"id": "g", "set": {"highlight": [[c // cols, c % cols] for c in hls[i]]}})
            if i == 4:
                patches.append({"id": "g", "set": {"highlight": [[0, 1]], "values": [["0", "X", "1", "1"], ["2", "X", "3", "3"]]}})
            if i == 5:
                patches.append({"id": "g", "set": {"values": [["X", "X", "1", "1"], ["X", "X", "3", "3"]],
                                                   "highlight": [[0, 0], [0, 1], [1, 0], [1, 1]]}})
            if i == len(caps) - 1:
                patches[-1]["set"].update({"weight": "bold", "tone": "success"})
            steps.append({"caption": cap, "patches": patches})
        return {"title": "RAID 10: mirrored pairs, striped across pairs",
                "height": int(ny + 26),
                "intro": "Four disks in two mirror pairs. Watch chunks stripe across the pairs and survive one dead disk per pair.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 10. Crash consistency: the torn update ───────────────────────────────────
def crash():
    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        gy = 92
        gw = W - 2 * m
        ty = gy + 96
        ny = ty + 5 * 26 + 40
        els = [T("hd", W / 2, 34, "append a block to a file: 3 writes, and a crash mid-way", 13 if wide else 11,
                 anchor="middle", weight="bold"),
               GT("g", m, gy, gw, 40, 0, 3, [(0, 1, "inode"), (1, 2, "bitmap"), (2, 3, "data")],
                  cursor=0, label="disk writes in order"),
               T("cl", m + gw * 2 / 3, gy + 74, "", 12 if wide else 11, anchor="middle",
                 tone="danger", weight="bold"),
               TB("t", m, ty, gw / 3, 26, [["structure", "after crash", "ok?"]]),
               T("note", W / 2, ny, "", 13 if wide else 11, anchor="middle")]
        state = [["structure", "after crash", "ok?"],
                 ["inode", "size 1, blk 5", "yes"],
                 ["bitmap", "blk 5 FREE", "NO"],
                 ["data blk", "not written", "NO"],
                 ["dir", "hello->ino0", "yes"]]
        caps = [
            "Appending one block to a file touches three on-disk structures: the inode (size, block list), the data bitmap (block 5 now used) and the data block itself.",
            "Write 1 lands: the inode is updated to 'size 1, block 5'. The disk now claims block 5 belongs to the file.",
            "Write 2 lands: the bitmap marks block 5 used. So far so good.",
            "CRASH at t=2, before write 3: the data block was never written. Worse, in other orderings the bitmap could be updated while the inode is not — every partial order leaves SOME inconsistency.",
            "A crash after only write 1 leaves a different clash: the inode claims block 5, but the bitmap still says free AND the data was never written. A crash after write 2 leaves block 5 marked used but holding garbage.",
            "State after this crash: the inode says block 5 is used, but the data bitmap says block 5 is FREE. Two structures disagree — the file system is inconsistent.",
            "Reads of the file return garbage for block 5 (the old contents of a free block); worse, the allocator may hand block 5 to another file — two files share one block.",
            "Summary: without crash protection, a multi-write update can be torn by a power cut, leaving metadata that contradicts itself. The next sections build the fixes: fsck (detect and repair) and journaling (never tear).",
        ]
        notes = ["3 writes: inode, bitmap, data block",
                 "inode updated: size 1, block 5",
                 "bitmap updated: block 5 used",
                 "CRASH before write 3!",
                 "other crash points leave other clashes",
                 "inode says used, bitmap says FREE",
                 "block 5 garbage; may be double-allocated",
                 "crash tears multi-write updates"]
        steps = []
        for i, cap in enumerate(caps):
            patches = [{"id": "note", "set": {"text": notes[i]}}]
            if i == 1:
                patches += [{"id": "g", "set": {"cursor": 1}},
                            {"id": "t", "set": {"rows": state[:2], "highlight": [[1, 1]]}}]
            if i == 2:
                patches += [{"id": "g", "set": {"cursor": 2}},
                            {"id": "t", "set": {"rows": state[:3], "highlight": [[2, 1]]}}]
            if i == 3:
                patches += [{"id": "g", "set": {"cursor": 2, "bars": [{"from": 0, "to": 1, "label": "inode"},
                                                                      {"from": 1, "to": 2, "label": "bitmap"},
                                                                      {"from": 2, "to": 3, "label": "data", "tone": "danger"}]}},
                            {"id": "cl", "set": {"text": "crash!"}},
                            {"id": "t", "set": {"rows": state[:4]}}]
            if i == 5:
                patches += [{"id": "t", "set": {"rows": state, "highlight": [[2, 1], [2, 2]]}}]
            if i == len(caps) - 1:
                patches.append({"id": "t", "set": {"rows": state, "highlight": [[2, 1], [2, 2], [3, 1], [3, 2]]}})
                patches[0]["set"].update({"weight": "bold", "tone": "success"})
            steps.append({"caption": cap, "patches": patches})
        return {"title": "A crash mid-update tears the file system",
                "height": int(ny + 26),
                "intro": "Appending one block needs three disk writes. A crash after two leaves the inode and the bitmap contradicting each other.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 11. fsck: scan everything, repair ────────────────────────────────────────
def fsck():
    fs = F.MiniFS(16, 8)
    fs.crash_after("hello", 5, 3)   # inode written, data bitmap NOT
    ib = "".join(str(b) for b in fs.inode_bitmap)
    db = "".join(str(b) for b in fs.data_bitmap)

    def build(W):
        wide = W > 400
        m = 56 if wide else 40
        cell = (W - 2 * m) / 16
        y0 = 100
        els = [T("hd", W / 2, 34, "fsck after the crash: scan, find, repair", 13 if wide else 11,
                 anchor="middle", weight="bold"),
               T("li", m, y0 - 12, "inode bitmap (8 inodes)", 12 if wide else 11, weight="bold"),
               BI("ib", m, y0, ib, num(cell), below=[str(i) for i in range(len(ib))]),
               # Each title and line sits below the numbers that hang under the bitmap above it.
               T("ld", m, y0 + cell + 40, "data bitmap (16 blocks)", 12 if wide else 11, weight="bold"),
               BI("db", m, y0 + cell + 52, db, num(cell), below=[format(i, "X") for i in range(len(db))]),
               T("ino", m, y0 + 2 * cell + 88, "inode 0: size 1, blocks [5]", 12 if wide else 11, weight="bold"),
               T("dir", m, y0 + 2 * cell + 112, "directory: hello -> inode 0", 12 if wide else 11),
               T("note", W / 2, y0 + 2 * cell + 152, "", 13 if wide else 11, anchor="middle")]
        caps = [
            "After the crash the structures disagree: the inode bitmap says inode 0 is allocated, the inode says it owns block 5 — but the data bitmap still says block 5 is FREE.",
            "At boot, fsck scans EVERY structure — bitmaps, inodes, directory entries — because it cannot know which write was lost.",
            "Check 1: every allocated inode must have its bitmap bit set. Inode 0 is allocated and its bit IS set — OK.",
            "Check 2: every block an inode references must be marked used in the data bitmap. Inode 0 references block 5, but the data bitmap's bit 5 is 0 — INCONSISTENT.",
            "When two structures disagree, fsck must pick a source of truth: it trusts the inode table, because the inode is the authoritative record of which blocks a file owns.",
            "Repair: set data bitmap bit 5 to 1, matching the inode. The structures now agree.",
            "fsck also fixes the mirror-image cases: a block marked used but referenced by no inode gets freed; a directory entry pointing at an unallocated inode gets removed; an allocated-but-empty inode gets freed.",
            "Summary: fsck makes the disk consistent again by scanning everything and repairing contradictions — correct, but it reads the WHOLE disk, which is why booting after a crash is slow.",
        ]
        notes = ["inode 0 owns block 5; bitmap bit 5 = 0: clash",
                 "fsck scans every structure at boot",
                 "inode bitmap vs inodes: OK",
                 "inode 0 -> block 5, but bitmap[5] = 0: BAD",
                 "trust the inode table",
                 "repair: set data bitmap bit 5 = 1",
                 "also frees orphan blocks, dangling entries",
                 "fsck repairs, but scans the whole disk"]
        steps = []
        for i, cap in enumerate(caps):
            patches = [{"id": "note", "set": {"text": notes[i]}}]
            if i == 2:
                patches.append({"id": "ib", "set": {"highlight": [0]}})
            if i == 3:
                patches += [{"id": "db", "set": {"highlight": [5], "tone": "danger"}},
                            {"id": "ino", "set": {"tone": "warning"}}]
            if i == 5:
                patches += [{"id": "db", "set": {"bits": db[:5] + "1" + db[6:], "highlight": [5],
                                                "tone": "success", "fill": "success"}}]
            if i == len(caps) - 1:
                patches[0]["set"].update({"weight": "bold", "tone": "success"})
            steps.append({"caption": cap, "patches": patches})
        return {"title": "fsck repairs the contradiction",
                "height": int(y0 + 2 * cell + 182),
                "intro": "The crashed state: inode 0 claims block 5, the data bitmap says it is free. Watch fsck find the clash and repair it.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 12. Journaling: write-ahead log ──────────────────────────────────────────
def journal():
    plan = F.journal_write_plan("ordered")

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        jw = 170 if wide else 118
        jx = m
        jy = 116
        jh = 150
        bx = m + jw + (70 if wide else 40)
        bw = W - bx - m
        els = [T("hd", W / 2, 34, "ordered journaling: data first, metadata to the log, commit, checkpoint",
                 12 if wide else 10, anchor="middle", weight="bold"),
               T("jl", jx + jw / 2, jy - 12, "journal (log)", 12 if wide else 11, anchor="middle",
                 weight="bold"),
               B("j", jx, jy, jw, jh, "", "info", "none", False, 12 if wide else 11),
               ST("js", jx + 12, jy + 18, jw - 24, 26, [], cap=4, label=None),
               B("bi", bx, jy, bw, 44, "inode", "ink", "none", True, 12 if wide else 11),
               B("bb", bx, jy + 56, bw, 44, "data bitmap", "ink", "none", True, 12 if wide else 11),
               B("bd", bx, jy + 112, bw, 44, "data block", "ink", "none", True, 12 if wide else 11),
               T("note", W / 2, jy + jh + 36, "", 13 if wide else 11, anchor="middle")]
        caps = [
            "Ordered (metadata) journaling protects every update with a write-ahead log. Appending a block: first write the DATA block to its final place — one direct write.",
            "Then write a transaction-begin marker TxB into the journal. Nothing is final until the commit record exists.",
            "Write the new inode and the new bitmap INTO THE JOURNAL — not yet to their final locations.",
            "Write the commit record TxE: the transaction is now committed. A crash before TxE means the whole transaction is ignored on recovery.",
            "Checkpoint: copy the committed inode and bitmap from the journal to their real locations. After this the journal entries can be freed.",
            "If a crash hits anywhere in steps 1-4, recovery replays only COMMITTED transactions: the metadata is never torn. (The data block may be old, but the bitmap/inode stay consistent — that is 'ordered' mode.)",
            f"Count the writes for this append: 1 data + {plan['journal']} journal + {plan['checkpoint']} checkpoint = {plan['total']} total, versus 3 without journaling — crash safety costs extra writes.",
            "Summary: journal = write intent first, commit, then apply. A crash replays the committed log, so the on-disk structures are never left contradicting each other.",
        ]
        notes = ["1) write data block directly",
                 "2) TxB -> journal", "3) inode, bitmap -> journal", "4) TxE commit -> journal",
                 "5) checkpoint: copy to final places", "crash before TxE: transaction ignored",
                 f"total writes: 1 + {plan['journal']} + {plan['checkpoint']} = {plan['total']} (vs 3)",
                 "WAL: commit first, apply after — never torn"]
        seq = [[], ["TxB"], ["TxB", "I"], ["TxB", "I", "B"], ["TxB", "I", "B", "TxE"],
               ["TxB", "I", "B", "TxE"], ["TxB", "I", "B", "TxE"], ["TxB", "I", "B", "TxE"]]
        steps = []
        for i, cap in enumerate(caps):
            patches = [{"id": "note", "set": {"text": notes[i]}},
                       {"id": "js", "set": {"items": seq[i]}}]
            if i == 0:
                patches.append({"id": "bd", "set": {"tone": "accent", "fill": "accent", "label": "data block ✓"}})
            if i == 3:
                patches.append({"id": "j", "set": {"tone": "success", "fill": "success"}})
            if i == 4:
                patches += [{"id": "bi", "set": {"tone": "success", "fill": "success"}},
                            {"id": "bb", "set": {"tone": "success", "fill": "success"}}]
            if i == len(caps) - 1:
                patches[0]["set"].update({"weight": "bold", "tone": "success"})
            steps.append({"caption": cap, "patches": patches})
        return {"title": "Journaling: commit to the log before applying",
                "height": int(jy + jh + 66),
                "intro": "Ordered journaling of one append: data block direct, metadata into the log, commit record, then checkpoint.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 13. Journaling modes compared ────────────────────────────────────────────
def journal2():
    plans = {m: F.journal_write_plan(m) for m in ("none", "ordered", "data")}

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        cy, chh = 92, 200
        ny = cy + chh + 46
        bars_all = [("none", plans["none"]["total"], "danger"),
                    ("ordered", plans["ordered"]["total"], "warning"),
                    ("data", plans["data"]["total"], "success")]
        els = [T("hd", W / 2, 34, "writes per appended block, by journaling mode", 13 if wide else 11,
                 anchor="middle", weight="bold"),
               CH("c", m, cy, W - 2 * m, chh, [bars_all[0]], maxv=8, unit=" writes",
                  label="append one block to a file"),
               T("note", W / 2, ny, "", 13 if wide else 11, anchor="middle")]
        caps = [
            "Appending one block touches the inode, the data bitmap and the data block. Without journaling that is 3 direct writes — a crash between them tears the disk.",
            f"Ordered (metadata) journaling: write the data first, log the metadata (TxB, I, B, TxE = 4), then checkpoint I and B (2) — {plans['ordered']['total']} writes. On crash, metadata is replayed from the log; the data block may be stale but nothing contradicts.",
            f"Data journaling (full): log EVERYTHING including the data (TxB, I, B, D, TxE = 5), then checkpoint I, B, D (3) — {plans['data']['total']} writes. After recovery even the data block is exactly as intended.",
            "Recovery rule: a crash BEFORE the commit record TxE lands → the whole transaction is ignored; a crash AFTER → the log is replayed. Either way the disk is consistent.",
            "Trade-off in one line: none = 3 writes but tearable; ordered = 7 writes, metadata always consistent; data = 8 writes, everything consistent.",
            "Real systems also batch: one commit record can cover many updates (group commit), so the per-write overhead shrinks as the transaction grows.",
            "Performance note: the journal is a small sequential region, so logging is one fast append — much cheaper than the random seeks a torn multi-write update would need to repair.",
            "Summary: journaling turns 'hope the crash misses' into 'replay what was committed'. The cost is extra writes; the gain is a file system that is always consistent after a crash.",
        ]
        notes = ["none: 3 writes, tearable",
                 f"ordered: {plans['ordered']['total']} writes, metadata safe",
                 f"data: {plans['data']['total']} writes, all safe",
                 "before TxE: ignore; after TxE: replay",
                 "3 vs 7 vs 8 — safety costs writes",
                 "batching amortises the commit record",
                 "log appends are sequential: cheap",
                 "replay committed log: always consistent"]
        steps = []
        for i, cap in enumerate(caps):
            patches = [{"id": "note", "set": {"text": notes[i]}},
                       {"id": "c", "set": {"bars": [{"label": b[0], "value": b[1], "tone": b[2]} for b in bars_all[:i + 1]]}}]
            if i == len(caps) - 1:
                patches[0]["set"].update({"weight": "bold", "tone": "success"})
            steps.append({"caption": cap, "patches": patches})
        return {"title": "No journal vs ordered vs data journaling",
                "height": int(ny + 26),
                "intro": "Writes needed to append one block under each mode: no journal (3), ordered (7), full data journaling (8).",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 14. Log-structured file system ───────────────────────────────────────────
def lfs():
    ops1 = [f"{x}#1" for x in F.lfs_append_ops(5)]
    ops2 = [f"{x}#2" for x in F.lfs_append_ops(5)]

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        sw = 250 if wide else 190
        sx = (W - sw) / 2
        y0 = 116
        sh = 240
        ny = y0 + sh + 40
        els = [T("hd", W / 2, 34, "log-structured FS: every write appends to the log", 13 if wide else 11,
                 anchor="middle", weight="bold"),
               T("ll", sx + sw / 2, y0 - 12, "the log (append-only)", 12 if wide else 11,
                 anchor="middle", weight="bold"),
               B("log", sx, y0, sw, sh, "", "info", "none", False, 12 if wide else 11),
               ST("ls", sx + 14, y0 + 16, sw - 28, 26, [], cap=8),
               T("note", W / 2, ny, "", 13 if wide else 11, anchor="middle")]
        caps = [
            "A log-structured file system (LFS) never overwrites in place: ALL writes — data and metadata — are appended to the end of an append-only log.",
            "Write block 5 of a file: append four fresh blocks to the log — the inode-map entry, the new inode, the new bitmap, and the data block itself.",
            "The old copies of the inode, bitmap and block 5 still sit earlier in the log, but they are now stale — the inode map points at the NEW versions.",
            "A later write to the same block appends ANOTHER fresh copy; the previous one becomes garbage. The log is a history of every version of everything.",
            "Writes are always sequential appends, so the disk head never seeks — that is why LFS gives great write performance on disks.",
            "Crash safety comes free: whatever is in the log is consistent, because each write appended all the pieces it touched. Recovery is just 'replay the log'.",
            "The problem is garbage: old versions pile up. A cleaner periodically copies live blocks into new segments and frees the old ones (segment cleaning).",
            "Summary: LFS = write everything to an append-only log, keep an inode map pointing at the newest version, clean garbage in the background. Simple, crash-safe, fast sequential writes.",
        ]
        notes = ["append-only log; no in-place writes",
                 "write block 5: append imap, inode, bitmap, data",
                 "old versions stay but are stale",
                 "next write appends yet another copy",
                 "sequential appends: no seeks, fast writes",
                 "crash-safe: log is always consistent",
                 "cleaner frees garbage segments",
                 "LFS: append everything, map to newest"]
        seq = [[], ops1, ops1, ops1 + ops2[:2], ops1 + ops2[:2], ops1 + ops2[:2], ops1 + ops2[:2], ops1 + ops2]
        steps = []
        for i, cap in enumerate(caps):
            patches = [{"id": "note", "set": {"text": notes[i]}},
                       {"id": "ls", "set": {"items": seq[i]}}]
            if i == 2:
                patches.append({"id": "ls", "set": {"items": seq[i], "highlight": [0, 1, 2, 3]}})
            if i == 3:
                patches.append({"id": "ls", "set": {"items": seq[i], "highlight": [4, 5]}})
            if i == len(caps) - 1:
                patches[0]["set"].update({"weight": "bold", "tone": "success"})
            steps.append({"caption": cap, "patches": patches})
        return {"title": "Log-structured file system: append, never overwrite",
                "height": int(ny + 26),
                "intro": "An append-only log. Watch a write append imap + inode + bitmap + data, leaving older copies stale.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 15. PYQ walkthrough: GATE 1999 ───────────────────────────────────────────
def pyq1999():
    givens = [["question", "value"],
              ["GATE 1999 Q43", "RAID provides?"],
              ["A, B", "fault-tol, speed"],
              ["C, D", "density, none"]]
    work = [["opt", "verdict", "why"],
            ["A", "CORRECT", "parity saves"],
            ["B", "CORRECT", "stripe speed"],
            ["C", "WRONG", "disk hardware"],
            ["D", "WRONG", "A,B both true"],
            ["key", "A, B", "MSQ"]]
    caps = [
        "GATE 1999 Q43 (MSQ): 'RAID configurations of disks are used to provide …' — A fault-tolerance, B high speed, C high data density, D none of the above.",
        "Option A: RAID 1 mirrors every block and RAID 4/5/6 keep parity, so the array keeps serving data after disk failures — fault tolerance is the primary purpose. CORRECT.",
        "Option B: RAID 0/5/10 stripe data across disks and the disks work in parallel, so large transfers are up to n× faster — high speed is the other purpose. CORRECT.",
        "Option C: data density is a property of each disk's platters — RAID does not change it, and redundancy actually REDUCES usable capacity. WRONG.",
        "Option D: since A and B are both provided, 'none of the above' is WRONG.",
        "Map the two purposes to the levels: mirroring and parity (RAID 1, 4, 5, 6, 10) provide fault tolerance; striping across disks (RAID 0, 5, 10) provides the speed.",
        "Note what RAID is NOT: a backup. It survives a dead disk, not a deleted or corrupted file — the copies hold the same bytes.",
        "Answer: A and B — RAID provides fault tolerance and high speed (via redundancy and parallelism), never higher per-disk density.",
    ]
    notes = ["options A-D listed", "A: redundancy survives failures ✓",
             "B: striping = parallel speed ✓", "C: density is hardware, not RAID ✗",
             "D: A and B both true ✗", "levels: parity/mirror = safe, stripes = fast",
             "RAID is not a backup", "key: A, B"]
    return walk("PYQ 1999: what RAID provides — A and B",
                "GATE 1999 Q43: RAID configurations of disks are used to provide — fault-tolerance? high speed? high data density? none?",
                givens, work, caps, notes)


SCENES = {
    "os-raid-and-journaling-levels": levels,
    "os-raid-and-journaling-stripe": stripe,
    "os-raid-and-journaling-mirror": mirror,
    "os-raid-and-journaling-parity": parity,
    "os-raid-and-journaling-raid5": raid5,
    "os-raid-and-journaling-rebuild": rebuild,
    "os-raid-and-journaling-capacity": capacity,
    "os-raid-and-journaling-failures": failures,
    "os-raid-and-journaling-raid10": raid10,
    "os-raid-and-journaling-crash": crash,
    "os-raid-and-journaling-fsck": fsck,
    "os-raid-and-journaling-journal": journal,
    "os-raid-and-journaling-journal2": journal2,
    "os-raid-and-journaling-lfs": lfs,
    "os-raid-and-journaling-pyq1999": pyq1999,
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
