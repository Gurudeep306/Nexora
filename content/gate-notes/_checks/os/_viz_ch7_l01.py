"""Scenes for OS Chapter 7, Lesson 1 (the file-system interface and
directories), generated from oslib_c7_01.

    python3 content/gate-notes/_checks/os/_viz_ch7_l01.py --write   # regenerate
    python3 content/gate-notes/_checks/os/_viz_ch7_l01.py           # check current
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import oslib_c7_01 as F  # noqa: E402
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


def Q(id, x, y, cell, items, cap, label=None):
    e = {"id": id, "type": "queue", "x": x, "y": y, "cell": cell, "items": list(items), "cap": cap}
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


# ── 1. File attributes ───────────────────────────────────────────────────────
def attrs():
    # Short cell texts (table cells are limited to 40 chars by the viz schema).
    short = [("name", "unique in its dir"),
             ("identifier", "inode no., fs-wide"),
             ("type", "file, dir, device"),
             ("location", "disk block pointers"),
             ("size", "bytes now"),
             ("protection", "who may rwx"),
             ("timestamps", "3 times"),
             ("owner", "owning user")]
    assert len(short) == len(F.FILE_ATTRS)
    rows = [["attribute", "what it records"]] + [[a, m] for a, m in short]

    def build(W):
        wide = W > 400
        m = 60 if wide else 10
        cw = (W - 2 * m) / 2
        ty = 100
        note_y = ty + len(rows) * 26 + 34
        els = [
            B("file", W / 2 - 70, 30, 140, 42, "report.pdf", "accent", "accent", True, 14),
            TB("tb", m, ty, cw, 26, [rows[0]]),
            T("note", W / 2, note_y, "", 13 if wide else 11, anchor="middle"),
        ]
        steps = []
        for i, (a, meaning) in enumerate(short):
            full = dict(F.FILE_ATTRS)[a]
            steps.append({
                "caption": f"The attribute {a} records: {full}. Together these fields are the file's metadata — everything the file system knows about the file besides its contents.",
                "patches": [
                    {"id": "tb", "set": {"rows": rows[:i + 2], "highlight": [[i + 1, 0], [i + 1, 1]]}},
                    {"id": "note", "set": {"text": f"{a}: {meaning}"}},
                ]})
        steps.append({
            "caption": f"All {len(F.FILE_ATTRS)} attributes live in the file's control block (its inode on disk, an in-memory copy while open). The identifier — the inode number — is the one that uniquely names the file inside the whole file system, not just inside a directory.",
            "patches": [
                {"id": "tb", "set": {"rows": rows, "highlight": [[1, 0], [1, 1]]}},
                {"id": "note", "set": {"text": "the identifier (inode number) names the file system-wide", "weight": "bold", "tone": "success"}},
            ]})
        return {"title": "What a file carries: its attributes",
                "height": int(note_y + 26),
                "intro": "A file is more than its bytes: the file system keeps a record of attributes for every file. Watch the record of report.pdf fill in, attribute by attribute.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 2. open(): the two open-file tables ──────────────────────────────────────
def open_tables():
    def build(W):
        wide = W > 400
        fx = 20 if wide else 10
        fw = 96 if wide else 84
        ex = 300 if wide else 150
        ew = 210 if wide else 180
        fy0 = 96 if wide else 92
        step = 42
        ey0 = 96 if wide else 92
        els = [
            T("pl", fx, fy0 - 24, "per-process table (pid 100)", 12 if wide else 11, weight="bold"),
            T("sl", ex, ey0 - 24, "system-wide open-file table", 12 if wide else 11, weight="bold"),
            B("fd3", fx, fy0, fw, 34, "fd 3", "muted", "none", True, 12),
            B("fd4", fx, fy0 + step, fw, 34, "fd 4", "muted", "none", True, 12),
            B("fdc", fx, fy0 + 2 * step, fw, 34, "kid fd 3", "muted", "none", True, 12),
            B("e0", ex, ey0, ew, 52, "FCB #7  off 0  count 1", "muted", "none", True, 12 if wide else 10),
            B("e1", ex, ey0 + 66, ew, 52, "FCB #7  off 0  count 1", "muted", "none", True, 12 if wide else 10),
            AR("a3", "fd3", "e0"),
            AR("a4", "fd4", "e1"),
            AR("ac", "fdc", "e0"),
            T("note", W / 2, ey0 + 160, "", 13 if wide else 11, anchor="middle"),
        ]
        return {"title": "open(): a file descriptor into the open-file tables",
                "height": int(ey0 + 200),
                "intro": "Process 100 opens report.pdf (FCB/inode #7). Each open() call creates its own entry in the system-wide table with its own file offset; fork() shares entries. Watch the tables fill.",
                "elements": els, "steps": [
                    {"caption": "open(\"report.pdf\") translates the name to inode #7, creates a NEW system-wide entry (FCB pointer, offset 0, open count 1) and returns the smallest free fd: 3. The per-process table maps fd 3 to that entry.",
                     "patches": [{"id": "e0", "set": {"label": "FCB #7  off 0  count 1", "tone": "accent", "fill": "accent"}},
                                 {"id": "fd3", "set": {"tone": "accent", "fill": "accent"}},
                                 {"id": "a3", "set": {"tone": "accent"}},
                                 {"id": "note", "set": {"text": "open -> fd 3 -> new entry (offset 0)"}}]},
                    {"caption": "read(fd 3, 30) moves THE ENTRY'S offset to 30. The offset belongs to the open-file description, not to the process or the fd.",
                     "patches": [{"id": "e0", "set": {"label": "FCB #7  off 30  count 1", "tone": "warning", "fill": "warning"}},
                                 {"id": "note", "set": {"text": "read 30 bytes: offset 0 -> 30"}}]},
                    {"caption": "A second open() of the SAME file makes a SECOND entry with its own offset 0 — fd 4. Two opens, two independent positions: reading one does not move the other.",
                     "patches": [{"id": "e1", "set": {"label": "FCB #7  off 0  count 1", "tone": "accent", "fill": "accent"}},
                                 {"id": "fd4", "set": {"tone": "accent", "fill": "accent"}},
                                 {"id": "a4", "set": {"tone": "accent"}},
                                 {"id": "note", "set": {"text": "second open -> fd 4 -> its own offset"}}]},
                    {"caption": "fork(): the child's fd table is a COPY of the parent's, and its fd 3 points to the SAME entry — so the open count becomes 2. Parent and child now share the offset.",
                     "patches": [{"id": "fdc", "set": {"tone": "accent", "fill": "accent"}},
                                 {"id": "ac", "set": {"tone": "accent"}},
                                 {"id": "e0", "set": {"label": "FCB #7  off 30  count 2"}},
                                 {"id": "note", "set": {"text": "fork: child shares entry, count 2"}}]},
                    {"caption": "The child reads 10 bytes from fd 3: the shared entry's offset goes 30 -> 40. A read by the parent afterwards would continue from 40, not 30 — fork shares the position.",
                     "patches": [{"id": "e0", "set": {"label": "FCB #7  off 40  count 2", "tone": "warning", "fill": "warning"}},
                                 {"id": "note", "set": {"text": "child reads 10: shared offset 30 -> 40"}}]},
                    {"caption": "The parent reads from fd 4 instead: entry 1's offset moves 0 -> 20, completely independent of entry 0. That independence is exactly why two opens differ from fork.",
                     "patches": [{"id": "e1", "set": {"label": "FCB #7  off 20  count 1", "tone": "warning", "fill": "warning"}},
                                 {"id": "note", "set": {"text": "fd 4 has its own offset: 0 -> 20"}}]},
                    {"caption": "close() in the child drops the count of entry 0 to 1; the entry survives while any fd still points to it. When the last fd closes, the entry is removed and the in-memory FCB copy is written back if modified.",
                     "patches": [{"id": "e0", "set": {"label": "FCB #7  off 40  count 1"}},
                                 {"id": "fdc", "set": {"tone": "muted", "fill": "none", "label": "closed"}},
                                 {"id": "ac", "set": {"tone": "muted", "dashed": True}},
                                 {"id": "note", "set": {"text": "close: count 2 -> 1, entry kept"}}]},
                    {"caption": "Summary: per-process table fd -> open-file description; system-wide table holds the FCB pointer, offset and open count. New open = new description (own offset); fork/dup = shared description (shared offset, count up).",
                     "patches": [{"id": "note", "set": {"text": "open: new offset each time; fork: shared offset", "weight": "bold", "tone": "success"}}]},
                ]}

    return responsive(build)


# ── 3. Access methods ────────────────────────────────────────────────────────
def access_methods():
    blocks = [f"b{i}" for i in range(12)]
    rec, recsz, bs = 20, 100, 512
    blk, off = F.direct_block(rec, recsz, bs)   # (3, 464)

    def build(W):
        wide = W > 400
        gx = 20 if wide else 10
        cell = 56 if wide else 50
        cols = 6
        hc = lambda *idx: [[i // cols, i % cols] for i in idx]
        grid_h = 2 * cell                      # 12 blocks, 6 per row
        my = 60 + grid_h + 26                  # mode label, below the grid
        iy = my + 24                           # index table
        ny = iy + 3 * 26 + 30                  # note line
        els = [
            T("ft", gx, 40, "a file of 12 disk blocks", 12 if wide else 11, weight="bold"),
            GR("g", gx, 60, cols, cell, blocks),
            T("mode", gx, my, "", 13 if wide else 11, weight="bold"),
            TB("idx", gx + 6 * cell + 30 if wide else gx, iy,
               (W - gx - 6 * cell - 50) / 2 if wide else (W - 2 * gx) / 2, 26,
               [["key", "block"], ["report", "9"]]),
            T("note", W / 2, ny, "", 13 if wide else 11, anchor="middle"),
        ]
        return {"title": "Sequential, direct and indexed access",
                "height": int(ny + 26),
                "intro": f"The same file, 12 blocks, records of {recsz} bytes in {bs}-byte blocks. Sequential access walks block by block; direct access jumps straight to the block of record {rec}; indexed access probes an index first.",
                "elements": els, "steps": [
                    {"caption": "SEQUENTIAL access: the read head moves through the file in order. To reach any record you must first pass all earlier ones — like reading a cassette tape.",
                     "patches": [{"id": "mode", "set": {"text": "sequential access"}},
                                 {"id": "g", "set": {"highlight": hc(0)}},
                                 {"id": "note", "set": {"text": "read b0, then b1, then b2, ..."}}]},
                    {"caption": "Step 2 of sequential: highlight moves to b1. Each read advances the current-file-position pointer by one record; there is no jumping.",
                     "patches": [{"id": "g", "set": {"highlight": hc(0, 1)}},
                                 {"id": "note", "set": {"text": "b1 next — every block before the target was read"}}]},
                    {"caption": "Step 3: b2. To read record 50 under sequential access you would read records 0..49 first — the cost is the number of records skipped.",
                     "patches": [{"id": "g", "set": {"highlight": hc(0, 1, 2)}},
                                 {"id": "note", "set": {"text": "b2 — position pointer advances record by record"}}]},
                    {"caption": f"DIRECT access: record {rec} starts at byte {rec * recsz} = {rec * recsz}. Block = floor({rec * recsz}/{bs}) = {blk}, offset inside the block = {rec * recsz} mod {bs} = {off}. The head JUMPS straight to b{blk}.",
                     "patches": [{"id": "mode", "set": {"text": f"direct access: record {rec} -> block {blk}"}},
                                 {"id": "g", "set": {"highlight": hc(blk)}},
                                 {"id": "note", "set": {"text": f"record {rec}: byte {rec*recsz} -> b{blk}+{off} — one seek, no scan"}}]},
                    {"caption": f"Check with the formula: block = floor(record x record_size / block_size). Record 7: byte 700 -> block {700 // bs}, offset {700 % bs}. Direct access turns 'find record k' into O(1) arithmetic instead of a scan.",
                     "patches": [{"id": "g", "set": {"highlight": hc(blk, 700 // bs)}},
                                 {"id": "note", "set": {"text": f"record 7: byte 700 -> b{700 // bs}+{700 % bs}; formula is O(1)"}}]},
                    {"caption": "The price of direct access: the caller must KNOW the record number (or key) in advance — random access into the middle of a file. Sequential access needs no such knowledge, which is why logs and tapes are read sequentially.",
                     "patches": [{"id": "note", "set": {"text": "direct needs the record number up front"}}]},
                    {"caption": "INDEXED access: keep a small index (key -> block) in memory. To find 'report', probe the index once — it says block 9 — then read block 9 directly. Cost: one index probe + one block read, regardless of file size.",
                     "patches": [{"id": "mode", "set": {"text": "indexed access: probe the index"}},
                                 {"id": "idx", "set": {"rows": [["key", "block"], ["report", "9"], ["data", "4"]], "highlight": [[1, 0], [1, 1]]}},
                                 {"id": "g", "set": {"highlight": hc(9)}},
                                 {"id": "note", "set": {"text": "index: 'report' -> b9, then read b9"}}]},
                    {"caption": "If the index itself is too big to keep in memory it can be multi-level (an index of the index) — the same idea as multilevel page tables. GATE tests the one-level cost: index probe + one block read.",
                     "patches": [{"id": "note", "set": {"text": "big index -> multi-level index, like page tables"}}]},
                    {"caption": f"Summary: sequential = scan in order (cheap per step, must pass everything before the target); direct = block {blk} for record {rec} via floor(record x {recsz} / {bs}); indexed = index probe + one block. All three give the same bytes — only the path differs.",
                     "patches": [{"id": "note", "set": {"text": "sequential: scan | direct: jump | indexed: probe+read", "weight": "bold", "tone": "success"}}]},
                ]}

    return responsive(build)


# ── 4. Single-level and two-level directories ───────────────────────────────
def dir_single_two():
    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        els = [
            T("l1", m, 56, "single-level directory: every file of every user in ONE list", 12 if wide else 11, weight="bold"),
            TB("s", m, 76, (W - 2 * m) / 3, 26, [["name"], ["notes"], ["photo"], ["notes"]]),
            T("l2", m, 250 if wide else 240, "two-level: a master directory of users, one list per user", 12 if wide else 11, weight="bold"),
            TB("mfd", m, 270 if wide else 260, (W - 2 * m) / 4, 26, [["user"], ["u1"], ["u2"]]),
            TB("u1", m + (W - 2 * m) / 4 + 20 if wide else m + (W - 2 * m) / 4 + 8,
               270 if wide else 260, (W - 2 * m) / 4, 26, [["u1 files"], ["notes"], ["photo"]]),
            TB("u2", m + 2 * ((W - 2 * m) / 4 + 20) if wide else m + 2 * ((W - 2 * m) / 4 + 8),
               270 if wide else 260, (W - 2 * m) / 4, 26, [["u2 files"], ["notes"]]),
            T("note", W / 2, 470 if wide else 440, "", 13 if wide else 11, anchor="middle"),
        ]
        return {"title": "From one flat list to two levels",
                "height": 500 if wide else 470,
                "intro": "The simplest directory is a single list of all files. It breaks the moment two users pick the same file name. The fix: a master directory of users, each with its own list.",
                "elements": els, "steps": [
                    {"caption": "SINGLE-LEVEL directory: one list for the whole system. Lookup is a scan of that list; creation must check the name is unique across ALL users.",
                     "patches": [{"id": "s", "set": {"rows": [["name"], ["notes"], ["photo"]], "highlight": [[1, 0], [2, 0]]}},
                                 {"id": "note", "set": {"text": "one list for everyone: simple, but names are global"}}]},
                    {"caption": "The clash: user A and user B both want a file called 'notes'. In a single list the second 'notes' is a duplicate — the system must reject it (red). Real users hate that.",
                     "patches": [{"id": "s", "set": {"rows": [["name"], ["notes"], ["photo"], ["notes"]], "highlight": [[1, 0], [3, 0]]}},
                                 {"id": "note", "set": {"text": "duplicate 'notes' — rejected", "tone": "danger"}}]},
                    {"caption": "TWO-LEVEL directory: a master file directory (MFD) holds one entry per user; each user has its own user file directory (UFD). Names only need to be unique INSIDE one UFD.",
                     "patches": [{"id": "mfd", "set": {"rows": [["user"], ["u1"], ["u2"]], "highlight": [[1, 0], [2, 0]]}},
                                 {"id": "note", "set": {"text": "MFD: u1, u2 — one entry per user"}}]},
                    {"caption": "u1's UFD contains notes and photo. The path to a file is now user + name: /u1/notes.",
                     "patches": [{"id": "u1", "set": {"rows": [["u1 files"], ["notes"], ["photo"]], "highlight": [[1, 0], [2, 0]]}},
                                 {"id": "note", "set": {"text": "/u1/notes and /u1/photo"}}]},
                    {"caption": "u2's UFD can ALSO contain a file called notes — /u2/notes — because uniqueness is only checked within u2's list. The clash is gone (green).",
                     "patches": [{"id": "u2", "set": {"rows": [["u2 files"], ["notes"]], "highlight": [[1, 0]]}},
                                 {"id": "note", "set": {"text": "/u2/notes coexists with /u1/notes", "tone": "success"}}]},
                    {"caption": "Cost of two levels: every lookup starts at the MFD, so a path is longer and the MFD must be searched first. Benefit: per-user namespaces and per-user quotas. This is the scheme of early personal computers.",
                     "patches": [{"id": "note", "set": {"text": "lookup: MFD first, then the UFD — longer paths, private names"}}]},
                    {"caption": "Summary: single-level = one global list (name clashes); two-level = MFD of users + one UFD each (names unique per user, paths like /u1/notes). Tree-structured directories generalise this to many levels.",
                     "patches": [{"id": "note", "set": {"text": "single-level: clashes | two-level: /user/name", "weight": "bold", "tone": "success"}}]},
                ]}

    return responsive(build)


# ── 5. Tree-structured directories: resolving a path ─────────────────────────
def dir_tree():
    def build(W):
        wide = W > 400
        cx = W / 2
        ys = [70, 140, 210, 280]
        els = [
            T("path", cx, 40, "/home/user/notes.txt", 14 if wide else 12, anchor="middle", mono=True, weight="bold"),
            ND("root", cx - 120 if wide else cx - 90, ys[0], 26, "/", mono=True),
            ND("home", cx - 120 if wide else cx - 90, ys[1], 24, "home"),
            ND("user", cx - 120 if wide else cx - 90, ys[2], 24, "user"),
            ND("notes", cx - 120 if wide else cx - 90, ys[3], 26, "notes.txt", mono=True),
            ND("etc", cx + 120 if wide else cx + 90, ys[1], 24, "etc"),
            ND("passwd", cx + 120 if wide else cx + 90, ys[2], 26, "passwd", mono=True),
            AR("a1", "root", "home"),
            AR("a2", "home", "user"),
            AR("a3", "user", "notes"),
            AR("a4", "root", "etc"),
            AR("a5", "etc", "passwd"),
            T("note", cx, 350 if wide else 340, "", 13 if wide else 11, anchor="middle"),
        ]
        return {"title": "Tree-structured directories: walking a path",
                "height": 390 if wide else 380,
                "intro": "In a tree-structured directory the root / has subdirectories, each with its own. Resolving /home/user/notes.txt means walking the tree from the root, one component at a time.",
                "elements": els, "steps": [
                    {"caption": "The path /home/user/notes.txt is ABSOLUTE: it starts at the root. Split it into components: home, user, notes.txt. The resolver starts at the root directory.",
                     "patches": [{"id": "path", "set": {"tone": "accent"}},
                                 {"id": "root", "set": {"tone": "accent", "fill": "accent"}},
                                 {"id": "note", "set": {"text": "start at /, components: home, user, notes.txt"}}]},
                    {"caption": "Component 1: 'home' — search the root's entries, find the directory 'home'. Each component is one directory search.",
                     "patches": [{"id": "home", "set": {"tone": "accent", "fill": "accent"}}, {"id": "a1", "set": {"tone": "accent"}},
                                 {"id": "note", "set": {"text": "root contains 'home': descend"}}]},
                    {"caption": "Component 2: 'user' — search home's entries, find 'user'.",
                     "patches": [{"id": "user", "set": {"tone": "accent", "fill": "accent"}}, {"id": "a2", "set": {"tone": "accent"}},
                                 {"id": "note", "set": {"text": "home contains 'user': descend"}}]},
                    {"caption": "Component 3: 'notes.txt' — search user's entries, find the file. The path resolved in 3 component lookups; the file's inode is reached and the file can be opened.",
                     "patches": [{"id": "notes", "set": {"tone": "success", "fill": "success"}}, {"id": "a3", "set": {"tone": "success"}},
                                 {"id": "note", "set": {"text": "user contains 'notes.txt': resolved, 3 lookups", "tone": "success"}}]},
                    {"caption": "A different path, /etc/passwd, walks a different branch (root -> etc -> passwd). The tree shares the root but branches immediately — that is what makes it a tree and not a list.",
                     "patches": [{"id": "etc", "set": {"tone": "info", "fill": "info"}}, {"id": "passwd", "set": {"tone": "info", "fill": "info"}},
                                 {"id": "a4", "set": {"tone": "info"}}, {"id": "a5", "set": {"tone": "info"}},
                                 {"id": "note", "set": {"text": "/etc/passwd uses the other branch"}}]},
                    {"caption": "Failure: /home/x/… — 'x' is not in home's entries, so resolution STOPS there and open() returns 'no such file'. A path is only as good as every component on it.",
                     "patches": [{"id": "home", "set": {"tone": "danger", "fill": "danger"}},
                                 {"id": "note", "set": {"text": "/home/x: component missing -> error", "tone": "danger"}}]},
                    {"caption": "Relative paths skip the root: from current directory /home/user, the path notes.txt resolves in one lookup. '..' goes up one level. Absolute paths start at /, relative at the current directory.",
                     "patches": [{"id": "note", "set": {"text": "absolute: from / | relative: from cwd, '..' = up"}}]},
                    {"caption": "Summary: a tree directory resolves a path by one directory search per component, from the root (absolute) or the current directory (relative). Cost of a lookup = path length; the tree keeps names local to each directory.",
                     "patches": [{"id": "note", "set": {"text": "lookup cost = number of components on the path", "weight": "bold", "tone": "success"}}]},
                ]}

    return responsive(build)


# ── 6. Acyclic-graph and general-graph directories ───────────────────────────
def dir_graph():
    def build(W):
        wide = W > 400
        cx = W / 2
        els = [
            ND("root", cx, 60, 24, "/", mono=True),
            ND("alice", cx - 130 if wide else -95 + cx, 140, 24, "alice"),
            ND("bob", cx + 130 if wide else 95 + cx, 140, 24, "bob"),
            ND("shared", cx, 220, 26, "shared", mono=True),
            ND("proj", cx - 130 if wide else cx - 95, 300 if wide else 290, 24, "proj"),
            AR("a1", "root", "alice"),
            AR("a2", "root", "bob"),
            AR("a3", "alice", "shared", "shares"),
            AR("a4", "bob", "shared", "shares"),
            AR("a5", "alice", "proj"),
            AR("a6", "shared", "proj", "cycle!", "danger", curve=0.25),
            T("note", cx, 380 if wide else 370, "", 13 if wide else 11, anchor="middle"),
        ]
        return {"title": "Sharing subdirectories: from tree to graph",
                "height": 420 if wide else 410,
                "intro": "A tree gives every subdirectory exactly one parent. Let two parents point at the same subdirectory and the structure becomes an acyclic graph (DAG) — sharing. Add a back edge and it is a general graph with cycles.",
                "elements": els, "steps": [
                    {"caption": "A pure TREE: / has alice and bob; alice has proj. Every node has exactly one parent, so no file can be reached by two paths.",
                     "patches": [{"id": "a5", "set": {"tone": "muted"}}, {"id": "proj", "set": {"tone": "muted"}},
                                 {"id": "note", "set": {"text": "tree: one parent per node"}}]},
                    {"caption": "ACYCLIC graph (a DAG): let alice and bob both point to the same 'shared' directory. The name /alice/shared and /bob/shared now refer to the SAME directory — that is sharing.",
                     "patches": [{"id": "shared", "set": {"tone": "accent", "fill": "accent"}},
                                 {"id": "a3", "set": {"tone": "accent"}}, {"id": "a4", "set": {"tone": "accent"}},
                                 {"id": "note", "set": {"text": "/alice/shared == /bob/shared: one directory, two paths"}}]},
                    {"caption": "Still ACYCLIC: you can never walk in a circle — every path strictly descends. Deletion needs care though: deleting via one path must not free blocks the other path still uses (link counts handle this).",
                     "patches": [{"id": "note", "set": {"text": "DAG: no cycles, but shared nodes need ref counts"}}]},
                    {"caption": "GENERAL GRAPH: add an edge shared -> proj (red). Now proj is reachable from alice directly AND via shared, and a walk can loop forever: alice -> shared -> proj -> … if proj could point back up.",
                     "patches": [{"id": "a6", "set": {"tone": "danger"}},
                                 {"id": "note", "set": {"text": "cycle possible: traversal must track visited nodes", "tone": "danger"}}]},
                    {"caption": "Why allow cycles at all? Because of LINKS: a hard or symbolic link can point 'up' or 'across' the tree, creating a cycle. The file system therefore never traverses blindly — it keeps a count of links per inode and refuses operations that would loop.",
                     "patches": [{"id": "note", "set": {"text": "links create cycles; ref counts + visited sets keep it safe"}}]},
                    {"caption": "GATE-level summary: tree = one parent, one path per file; acyclic graph = shared subdirectories, several paths per file, still no loops; general graph = links can make cycles, so algorithms must detect them.",
                     "patches": [{"id": "note", "set": {"text": "tree < DAG < general graph: sharing vs cycles", "weight": "bold", "tone": "success"}}]},
                ]}

    return responsive(build)


# ── 7. Hard links vs symbolic links ──────────────────────────────────────────
def links():
    fs = F.LinkFS()
    i1 = fs.mkfile("file1", "hobbies")
    fs.hard_link("file1", "file2")
    i3 = fs.symlink("file1", "link1")

    def build(W):
        wide = W > 400
        dx = 20 if wide else 10
        iw = 150 if wide else 130
        ix = W - iw - 20 if wide else W - iw - 10
        rows = [["name", "inode"], ["file1", "#1"], ["file2", "#1"], ["link1", "#3"]]
        els = [
            T("dl", dx, 60, "directory entries", 12 if wide else 11, weight="bold"),
            TB("dt", dx, 80, (W - 2 * dx) / 2 - 100 if wide else (W - 2 * dx) / 2, 26, [rows[0]]),
            T("il", ix if wide else dx, 60 if wide else 240, "inodes (FCBs)", 12 if wide else 11, weight="bold"),
            B("i1", ix, 80 if wide else 260, iw, 46, "#1 file  links=1", "muted", "none", True, 12 if wide else 10),
            B("i2", ix, 140 if wide else 320, iw, 46, "#2 file  links=1", "muted", "none", True, 12 if wide else 10),
            B("i3", ix, 200 if wide else 380, iw, 46, "#3 symlink -> file1", "muted", "none", True, 12 if wide else 10),
            AR("a1", "dt", "i1"),
            AR("a2", "dt", "i1"),
            AR("a3", "dt", "i3"),
            T("note", W / 2, 320 if wide else 480, "", 13 if wide else 11, anchor="middle"),
        ]
        return {"title": "Hard link vs symbolic link: two names, one inode",
                "height": 360 if wide else 510,
                "intro": "ln file1 file2 makes a HARD link: a second directory entry pointing at the SAME inode, link count 2. ln -s file1 link1 makes a SYMBOLIC link: a NEW small file whose content is the path 'file1'.",
                "elements": els, "steps": [
                    {"caption": "Create file1: directory entry file1 -> inode #1, a regular file with links = 1. The name and the inode are separate things — the name lives in the directory, the data in the inode.",
                     "patches": [{"id": "dt", "set": {"rows": rows[:2], "highlight": [[1, 0], [1, 1]]}},
                                 {"id": "i1", "set": {"label": "#1 file  links=1", "tone": "accent", "fill": "accent"}},
                                 {"id": "a1", "set": {"tone": "accent"}},
                                 {"id": "note", "set": {"text": "file1 -> inode #1, links=1"}}]},
                    {"caption": "HARD LINK: ln file1 file2 adds a second entry file2 -> inode #1 and raises the link count to 2. No data is copied; both names are equally 'real'.",
                     "patches": [{"id": "dt", "set": {"rows": rows[:3], "highlight": [[2, 0], [2, 1]]}},
                                 {"id": "i1", "set": {"label": "#1 file  links=2", "tone": "warning", "fill": "warning"}},
                                 {"id": "a2", "set": {"tone": "warning"}},
                                 {"id": "note", "set": {"text": "ln file1 file2: same inode, links 1->2"}}]},
                    {"caption": "SYMBOLIC LINK: ln -s file1 link1 creates a NEW inode #3 of type symlink whose content is the path string 'file1'. link1 -> #3 is a pointer to a pointer.",
                     "patches": [{"id": "dt", "set": {"rows": rows, "highlight": [[3, 0], [3, 1]]}},
                                 {"id": "i3", "set": {"label": "#3 symlink -> file1", "tone": "accent", "fill": "accent"}},
                                 {"id": "a3", "set": {"tone": "accent"}},
                                 {"id": "note", "set": {"text": "ln -s file1 link1: new inode #3 holding the path"}}]},
                    {"caption": "Resolving link1: the system sees #3 is a symlink, reads its content 'file1', and looks THAT name up — one hop, landing on inode #1. A chain of symlinks is followed hop by hop (with a loop limit).",
                     "patches": [{"id": "a3", "set": {"tone": "info"}},
                                 {"id": "i1", "set": {"tone": "success", "fill": "success"}},
                                 {"id": "note", "set": {"text": "link1 resolves via 'file1' to inode #1 (1 hop)"}}]},
                    {"caption": "Delete file1 (rm file1): the directory entry is removed and #1's link count drops 2 -> 1. The DATA SURVIVES because file2 still points to #1. A hard link protects the content.",
                     "patches": [{"id": "dt", "set": {"rows": [["name", "inode"], ["file2", "#1"], ["link1", "#3"]], "highlight": [[1, 0]]}},
                                 {"id": "i1", "set": {"label": "#1 file  links=1", "tone": "success", "fill": "success"}},
                                 {"id": "a1", "set": {"tone": "muted", "dashed": True}},
                                 {"id": "note", "set": {"text": "rm file1: links 2->1, data alive via file2"}}]},
                    {"caption": "But if file2 were also deleted, #1's count would hit 0 and the inode and its blocks would be freed. Meanwhile link1 would DANGLE: resolving it looks up 'file1', which no longer exists.",
                     "patches": [{"id": "i3", "set": {"tone": "danger", "fill": "danger"}},
                                 {"id": "note", "set": {"text": "symlink dangles when its target name disappears", "tone": "danger"}}]},
                    {"caption": "Summary: hard link = another directory entry for the SAME inode (count up, deletion safe while count > 0, cannot cross file systems, cannot link directories); symlink = a new file containing a path (can point anywhere, can dangle, resolved hop by hop).",
                     "patches": [{"id": "note", "set": {"text": "hard: same inode | soft: path to a name, may dangle", "weight": "bold", "tone": "success"}}]},
                ]}

    return responsive(build)


# ── 8. Mounting ──────────────────────────────────────────────────────────────
def mounting():
    m = F.MountTable()
    m.mount("/mnt/usb", "usb")

    def build(W):
        wide = W > 400
        cx = W / 2
        els = [
            ND("root", cx - 110 if wide else cx - 85, 70, 24, "/", mono=True),
            ND("home", cx - 110 if wide else cx - 85, 150, 24, "home"),
            ND("mnt", cx + 110 if wide else cx + 85, 70, 22, "mnt", mono=True),
            ND("usbmp", cx + 110 if wide else cx + 85, 150, 26, "usb", mono=True),
            B("usbfs", cx + 40 if wide else 30, 220 if wide else 210, 180 if wide else 150, 60,
              "USB file system", "ink", "none", False, 12 if wide else 10),
            T("usbfiles", cx + 130 if wide else 192, 250 if wide else 240, "pic.jpg  docs/", 12 if wide else 10, mono=True),
            AR("a1", "root", "home"),
            AR("a2", "root", "mnt"),
            AR("a3", "mnt", "usbmp", "mount point"),
            AR("a4", "usbmp", "usbfs", "mounted here", "accent"),
            T("note", cx, 340 if wide else 330, "", 13 if wide else 11, anchor="middle"),
        ]
        return {"title": "Mounting: plugging one file system into another",
                "height": 380 if wide else 370,
                "intro": "A disk, a USB stick and the cloud each carry a file system. mount() attaches one file system at a mount point of another, so /mnt/usb/pic.jpg suddenly means a file on the USB stick.",
                "elements": els, "steps": [
                    {"caption": "Before mounting: the root file system has /home and /mnt, but /mnt is just an EMPTY directory. The USB stick's own file system (pic.jpg, docs/) is invisible from the root.",
                     "patches": [{"id": "usbfs", "set": {"tone": "muted"}}, {"id": "usbfiles", "set": {"tone": "muted"}},
                                 {"id": "note", "set": {"text": "/mnt empty; USB fs not yet visible"}}]},
                    {"caption": "mount(\"/dev/sdb1\", \"/mnt/usb\", ...): the kernel records in its mount table that the subtree at /mnt/usb is served by the USB file system. The mount point is the directory /mnt/usb.",
                     "patches": [{"id": "a3", "set": {"tone": "accent"}}, {"id": "a4", "set": {"tone": "accent"}},
                                 {"id": "usbmp", "set": {"tone": "accent", "fill": "accent"}},
                                 {"id": "note", "set": {"text": "mount table: /mnt/usb -> usb fs"}}]},
                    {"caption": "Now the path /mnt/usb/pic.jpg resolves by crossing the mount point: root -> mnt -> usb (mount point) -> into the USB file system -> pic.jpg. The user sees ONE tree.",
                     "patches": [{"id": "usbfs", "set": {"tone": "success", "fill": "success"}},
                                 {"id": "usbfiles", "set": {"tone": "success"}},
                                 {"id": "note", "set": {"text": "/mnt/usb/pic.jpg -> USB's pic.jpg", "tone": "success"}}]},
                    {"caption": "Paths that do NOT cross the mount point are unaffected: /home/user/x still resolves in the root file system. The mount only redirects the subtree below the mount point.",
                     "patches": [{"id": "home", "set": {"tone": "info", "fill": "info"}},
                                 {"id": "note", "set": {"text": "/home/... still on the root fs"}}]},
                    {"caption": "umount() removes the mount-table entry; files under the mount point become invisible again (and the USB fs can be unplugged safely). Mounting is how Unix makes disks, USB sticks, network shares and even virtual files appear as one tree.",
                     "patches": [{"id": "a4", "set": {"tone": "muted", "dashed": True}},
                                 {"id": "note", "set": {"text": "umount detaches the subtree again"}}]},
                    {"caption": "The root directory itself must be findable at boot WITHOUT any mount: that is why a disk's root directory sits at a FIXED location on the disk (GATE 1993) — the kernel needs a starting point before any mount table exists.",
                     "patches": [{"id": "root", "set": {"tone": "accent", "fill": "accent"}},
                                 {"id": "note", "set": {"text": "root dir at a fixed disk location: boot needs it", "weight": "bold", "tone": "success"}}]},
                ]}

    return responsive(build)


# ── 9. The file control block (FCB / inode) ──────────────────────────────────
def fcb():
    rows = [["FCB field", "report.pdf"]] + [
        ["permissions", "644 (rw-r--r--)"],
        ["dates", "created, mod, acc"],
        ["owner/group", "user : staff"],
        ["size", "8192 bytes"],
        ["blocks", "blocks 40-41"],
    ]

    def build(W):
        wide = W > 400
        m = 60 if wide else 10
        cw = (W - 2 * m) / 2
        ty = 96
        note_y = ty + len(rows) * 26 + 34
        els = [
            T("hd", W / 2, 40, "in-memory FCB of report.pdf (inode #7)", 13 if wide else 11, anchor="middle", weight="bold"),
            TB("tb", m, ty, cw, 26, [rows[0]]),
            T("note", W / 2, note_y, "", 13 if wide else 11, anchor="middle"),
        ]
        steps = []
        for i in range(len(rows) - 1):
            steps.append({
                "caption": f"FCB field '{rows[i + 1][0]}' = {rows[i + 1][1]}. While a file is open, the kernel keeps this record in memory; on disk the same record is the file's inode.",
                "patches": [
                    {"id": "tb", "set": {"rows": rows[:i + 2], "highlight": [[i + 1, 0], [i + 1, 1]]}},
                    {"id": "note", "set": {"text": f"{rows[i+1][0]}: {rows[i+1][1][:40]}"}},
                ]})
        steps.append({
            "caption": "The FCB is THE handle the file system uses internally: open() looks the name up, then works only with the FCB/inode number. The file's NAME never appears again — only the inode number does.",
            "patches": [{"id": "tb", "set": {"rows": rows, "highlight": [[2, 0]]}},
                        {"id": "note", "set": {"text": "internally the file IS its inode number", "weight": "bold", "tone": "success"}}]})
        return {"title": "The file control block: the file's system-side identity",
                "height": int(note_y + 26),
                "intro": "The FCB (in Unix, the inode) holds everything the file system needs about a file: permissions, dates, owner, size and where its blocks live. Watch it fill in for report.pdf.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 10. Sharing and protection: permission bits ──────────────────────────────
def sharing():
    def build(W):
        wide = W > 400
        m = 40 if wide else 10
        cw = (W - 2 * m) / 5
        rows = [["class", "r", "w", "x", "mode"],
                ["owner", "1", "1", "0", "rw-"],
                ["group", "1", "0", "0", "r--"],
                ["other", "1", "0", "0", "r--"]]
        rows2 = [["class", "r", "w", "x", "755"],
                 ["owner", "1", "1", "1", "rwx"],
                 ["group", "1", "0", "1", "r-x"],
                 ["other", "1", "0", "1", "r-x"]]
        ty = 100
        note_y = ty + 4 * 26 + 40
        els = [
            T("hd", W / 2, 40, "protection bits of report.pdf", 13 if wide else 11, anchor="middle", weight="bold"),
            T("mode", W / 2, 70, "mode 644 = rw-r--r--", 13 if wide else 11, anchor="middle", mono=True),
            TB("tb", m, ty, cw, 26, [rows[0]]),
            T("note", W / 2, note_y, "", 13 if wide else 11, anchor="middle"),
        ]
        return {"title": "Who may do what: the permission bits",
                "height": int(note_y + 26),
                "intro": "Three classes — owner, group, others — each with read/write/execute bits. report.pdf has mode 644: the owner may read and write, everyone else only read. Watch the bits and the access checks.",
                "elements": els, "steps": [
                    {"caption": "Mode 644 in binary: owner rw- (110 = 6), group r-- (100 = 4), others r-- (100 = 4). Each class's three bits are one octal digit: 644.",
                     "patches": [{"id": "tb", "set": {"rows": rows, "highlight": [[1, 4], [2, 4], [3, 4]]}},
                                 {"id": "note", "set": {"text": "110 100 100 = 6 4 4"}}]},
                    {"caption": "Access check, rule: the kernel picks ONE class — the owner if the caller owns the file, else the group if the caller is in it, else others — and checks only that row's bits.",
                     "patches": [{"id": "note", "set": {"text": "one class applies: owner > group > others"}}]},
                    {"caption": "Owner wants to WRITE: owner row has w=1 -> ALLOWED (green). The other rows are not even consulted.",
                     "patches": [{"id": "tb", "set": {"highlight": [[1, 2]]}},
                                 {"id": "note", "set": {"text": "owner write: allowed", "tone": "success"}}]},
                    {"caption": "A group member wants to WRITE: group row has w=0 -> DENIED (red). She can read (r=1) but not modify — the owner keeps control of the file.",
                     "patches": [{"id": "tb", "set": {"highlight": [[2, 2]]}},
                                 {"id": "note", "set": {"text": "group write: denied (w=0)", "tone": "danger"}}]},
                    {"caption": "Others want to EXECUTE: x=0 -> DENIED. Others can read the file (r=1) — it is world-readable but not executable or writable.",
                     "patches": [{"id": "tb", "set": {"highlight": [[3, 3]]}},
                                 {"id": "note", "set": {"text": "others execute: denied (x=0)", "tone": "danger"}}]},
                    {"caption": "chmod 755 changes the bits to rwxr-xr-x: now everyone may read and traverse/execute, only the owner may write. chmod changes the FCB's permission field; it needs the owner (or root).",
                     "patches": [{"id": "tb", "set": {"rows": rows2, "highlight": [[1, 4], [2, 4], [3, 4]]}},
                                 {"id": "mode", "set": {"text": "mode 755 = rwxr-xr-x"}},
                                 {"id": "note", "set": {"text": "chmod 755: owner rwx, others r-x"}}]},
                    {"caption": "Sharing a file then means: give the readers group access (chgrp + g+r), keep writers out with w=0, and use an ACL for finer control (named users). Deleting a file is controlled by the DIRECTORY's write bit, not the file's.",
                     "patches": [{"id": "note", "set": {"text": "delete needs w on the directory, not the file"}}]},
                    {"caption": "Summary: permission = 9 bits in 3 classes, one octal digit each; the kernel checks only the caller's class; rwx per class; chmod edits the FCB; directory write bit governs create/delete inside it.",
                     "patches": [{"id": "note", "set": {"text": "644 = rw-r--r--; check one class only", "weight": "bold", "tone": "success"}}]},
                ]}

    return responsive(build)


# ── 11. PYQ 1996 walkthrough: one-level directory + FAT ─────────────────────
def pyq_1996():
    mx_files = F.pyq1996_max_files(4096, 4)
    mx_blocks = F.pyq1996_max_file_blocks(8)
    givens = [["quantity", "value"],
              ["block size", "4 KB=4096 B"],
              ["block 0", "FAT, 8-bit entries"],
              ["block 1", "dir, 32-bit entries"],
              ["blocks 2+", "data blocks"]]
    work = [["step", "working", "result"],
            ["dir entries", "4096 / 4", f"{mx_files}"],
            ["max files", "one block", f"{mx_files} files"],
            ["FAT width", "8 bits", "256 values"],
            ["max size", "chain<=2^8", f"{mx_blocks} blocks"],
            ["max bytes", f"{mx_blocks}x4 KB", f"{mx_blocks * 4} KB"]]
    caps = [
        "GATE 1996: block 0 is the FAT (one 8-bit entry per data block, giving the next block of the chain), block 1 is the one-level directory (one 32-bit entry per file), blocks 2.. are data.",
        "Part (a): the directory occupies ONE 4 KB block. A 32-bit entry is 4 bytes, so the block holds 4096 / 4 = 1024 entries — at most 1024 files, each needing one entry.",
        "So the maximum number of files is 1024: the directory block's capacity is the only limit (the disk has many more data blocks).",
        "Part (b): a FAT entry is 8 bits, so it can hold 2^8 = 256 different values — the chain of a file can name at most 256 data blocks before the pointer space runs out.",
        "The maximum file size is 256 blocks. In bytes: 256 x 4 KB = 1024 KB = 1 MB. (The exam's convention counts all 2^8 values as chain links.)",
        "GATE 1996 answer: (a) 1024 files; (b) 256 blocks. The two limits come from two different structures — the directory block limits the COUNT of files, the FAT entry width limits the SIZE of each.",
    ]
    notes = [
        "FAT entry = 8 b, dir entry = 32 b",
        "4096 / 4 = 1024 entries",
        "max files = 1024",
        "8-bit entry -> 256 values",
        "max file = 256 blocks = 1 MB",
        "answer: 1024 files, 256 blocks",
    ]
    return walk("PYQ 1996: max files and max file size in a one-level directory",
                "GATE 1996 Q71: a one-level directory on a disk with 4 KB blocks — block 0 is the FAT (8-bit entries), block 1 the directory (32-bit entries). Find (a) the max number of files and (b) the max file size in blocks.",
                givens, work, caps, notes)


# ── 12. PYQ 2021 walkthrough: linear-list directory scans ────────────────────
def pyq_2021():
    names = ["a.txt", "b.txt", "c.txt", "foo"]

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        qy = 64
        wy = 216
        note_y = wy + 6 * 26 + 40
        ops = [["operation", "scan?", "why"],
               ["create", "FULL: all 4", "uniqueness"],
               ["delete", "partial", "found early"],
               ["rename", "FULL: all 4", "new name ok"],
               ["open", "partial", "found early"]]
        els = [
            T("l1", m, 46, "directory foo: a linear list", 12 if wide else 11, weight="bold"),
            Q("q", m, qy, min(100, (W - 2 * m) / 4), names, 4, "foo"),
            T("l2", m, wy - 20, "which operations necessarily scan ALL of foo?", 12 if wide else 11, weight="bold"),
            TB("wt", m, wy, (W - 2 * m) / 3, 26, [ops[0]]),
            T("note", W / 2, note_y, "", 13 if wide else 11, anchor="middle"),
        ]
        rows_full = [[1, 1], [3, 1]]
        steps = [
            {"caption": "GATE 2021: directory foo is a linear list of nodes; each node holds the file name AND the metadata (block pointers). Question: which operations NECESSARILY require a FULL scan of foo?",
             "patches": [{"id": "q", "set": {"items": names, "highlight": [0, 1, 2, 3]}},
                         {"id": "note", "set": {"text": "foo = [a.txt, b.txt, c.txt, foo] as one list"}}]},
            {"caption": "CREATE a new file: before inserting, the system must be sure the name is not already used — and in a linear list a duplicate could be in ANY position, so the whole list must be checked. FULL scan: yes (option A).",
             "patches": [{"id": "wt", "set": {"rows": ops[:2], "highlight": rows_full[:1]}},
                         {"id": "note", "set": {"text": "create: full scan to guarantee uniqueness (A)"}}]},
            {"caption": "DELETE an existing file: the node to remove must be found — the scan stops as soon as the entry is found (here at position 3 at the latest). Not NECESSARILY full. Option B: no.",
             "patches": [{"id": "wt", "set": {"rows": ops[:3], "highlight": [[2, 1]]}},
                         {"id": "note", "set": {"text": "delete: stop when found — not necessarily full (B no)"}}]},
            {"caption": "RENAME an existing file: the NEW name must be checked for uniqueness across the whole list, exactly like create. FULL scan: yes (option C).",
             "patches": [{"id": "wt", "set": {"rows": ops[:4], "highlight": rows_full}},
                         {"id": "note", "set": {"text": "rename: new name must be unique — full scan (C yes)"}}]},
            {"caption": "OPEN an existing file: find the node (scan stops at the entry) and read its metadata from the node itself. Not necessarily a full scan. Option D: no.",
             "patches": [{"id": "wt", "set": {"rows": ops, "highlight": [[4, 1]]}},
                         {"id": "note", "set": {"text": "open: stop when found — not necessarily full (D no)"}}]},
            {"caption": "The word NECESSARILY is the key: create and rename must examine every entry to guarantee uniqueness, so they always require the full list; delete and open may stop early, so they do not NECESSARILY. GATE 2021 answer: A and C.",
             "patches": [{"id": "wt", "set": {"rows": ops, "highlight": rows_full}},
                         {"id": "note", "set": {"text": "answer: A, C (create and rename)", "weight": "bold", "tone": "success"}}]},
        ]
        return {"title": "PYQ 2021: which directory operations need a full scan?",
                "height": int(note_y + 26),
                "intro": "GATE 2021 Q15: directory foo is a linear list of nodes holding name + metadata. Which operations necessarily require a full scan of foo — create, delete, rename, open?",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 13. PYQ IT-2005 walkthrough: ln -s chain ─────────────────────────────────
def pyq_it2005():
    def build(W):
        wide = W > 400
        cx = W / 2
        y = 90
        dx = 140 if wide else 105
        els = [
            ND("f1", cx - dx, y, 30, "file1", mono=True),
            ND("f2", cx, y, 30, "file2", mono=True),
            ND("f3", cx + dx, y, 30, "file3", mono=True),
            T("d1", cx - dx, y + 56, "hobbies", 12 if wide else 10, anchor="middle", tone="success"),
            T("d2", cx, y + 56, "friends", 12 if wide else 10, anchor="middle"),
            T("d3", cx + dx, y + 56, "courses", 12 if wide else 10, anchor="middle"),
            AR("s2", "f2", "f1", None, "accent"),
            AR("s3", "f3", "f2", None, "accent"),
            T("note", cx, 220 if wide else 230, "", 13 if wide else 11, anchor="middle"),
        ]
        return {"title": "PYQ IT-2005: what does the ln -s chain destroy?",
                "height": 260 if wide else 270,
                "intro": "IT 2005 Q17: file1 (hobbies), file2 (friends), file3 (courses) exist. The student runs 'ln -s file1 file2' then 'ln -s file2 file3'. Which information is lost?",
                "elements": els, "steps": [
                    {"caption": "Start: three real files. file1 holds hobbies, file2 friends, file3 courses. Each name is a directory entry pointing to its own inode.",
                     "patches": [{"id": "f1", "set": {"tone": "accent", "fill": "accent"}},
                                 {"id": "f2", "set": {"tone": "accent", "fill": "accent"}},
                                 {"id": "f3", "set": {"tone": "accent", "fill": "accent"}},
                                 {"id": "note", "set": {"text": "file1=hobbies, file2=friends, file3=courses"}}]},
                    {"caption": "ln -s file1 file2: creates a symbolic link NAMED file2 pointing at 'file1'. In the exam's model the new link takes the name file2, REPLACING the old directory entry — the original file2 (friends) loses its name and is freed (red).",
                     "patches": [{"id": "s2", "set": {"tone": "accent"}},
                                 {"id": "f2", "set": {"tone": "danger", "fill": "danger"}},
                                 {"id": "d2", "set": {"text": "friends: LOST", "tone": "danger"}},
                                 {"id": "note", "set": {"text": "file2's old entry replaced: friends gone (II)", "tone": "danger"}}]},
                    {"caption": "ln -s file2 file3: creates a symlink NAMED file3 pointing at 'file2' — replacing file3's entry too. The original file3 (courses) is freed (red).",
                     "patches": [{"id": "s3", "set": {"tone": "accent"}},
                                 {"id": "f3", "set": {"tone": "danger", "fill": "danger"}},
                                 {"id": "d3", "set": {"text": "courses: LOST", "tone": "danger"}},
                                 {"id": "note", "set": {"text": "file3's old entry replaced: courses gone (III)", "tone": "danger"}}]},
                    {"caption": "What remains: file1 with hobbies is untouched (green). file2 and file3 are now symlinks; following file3 -> file2 -> file1 lands on hobbies.",
                     "patches": [{"id": "f1", "set": {"tone": "success", "fill": "success"}},
                                 {"id": "note", "set": {"text": "file3 -> file2 -> file1: all resolve to hobbies"}}]},
                    {"caption": "Lost information: friends (II) and courses (III) — their directory entries were replaced by the symlinks, so their inodes were unlinked. Hobbies (I) survives. IT 2005 answer: B, '(II) and (III) only'.",
                     "patches": [{"id": "note", "set": {"text": "answer B: (II) and (III) only", "weight": "bold", "tone": "success"}}]},
                    {"caption": "Note for real Linux: today's GNU 'ln -s' refuses to overwrite an existing name unless -f is given; the exam's model is the overwrite one. Either way the lesson is the same: a symlink is a NEW name, and creating it under an existing name destroys that name's old meaning.",
                     "patches": [{"id": "note", "set": {"text": "modern ln -s needs -f to overwrite (see errata)"}}]},
                ]}

    return responsive(build)


# ── 14. PYQ IT-2008 walkthrough: hard link + rm + append ─────────────────────
def pyq_it2008():
    def build(W):
        wide = W > 400
        cx = W / 2
        dx = 140 if wide else 105
        els = [
            ND("alpha", cx - dx, 90, 30, "alpha", mono=True),
            ND("beta", cx + dx, 90, 30, "beta", mono=True, tone="muted"),
            B("ino", cx - 80, 160 if wide else 170, 160, 44, "inode: links=1", "accent", "accent", True, 12 if wide else 10),
            AR("a1", "alpha", "ino"),
            AR("a2", "beta", "ino", "hard link"),
            T("out", cx, 260 if wide else 270, "", 12 if wide else 11, anchor="middle", mono=True),
            T("note", cx, 300 if wide else 310, "", 13 if wide else 11, anchor="middle"),
        ]
        return {"title": "PYQ IT-2008: ln, rm, append — what does cat beta print?",
                "height": 340 if wide else 350,
                "intro": "IT 2008 Q14: cat alpha prints Mathematics; then 'ln alpha beta', 'rm alpha', append 'Information Technology' to beta, and 'cat beta'. What is the output?",
                "elements": els, "steps": [
                    {"caption": "alpha exists with content 'Mathematics'; its directory entry points to inode I with link count 1.",
                     "patches": [{"id": "alpha", "set": {"tone": "accent", "fill": "accent"}},
                                 {"id": "ino", "set": {"label": "inode: links=1"}},
                                 {"id": "note", "set": {"text": "alpha -> inode, links=1"}}]},
                    {"caption": "ln alpha beta: a HARD link — a second directory entry 'beta' pointing at the SAME inode. Link count 1 -> 2. No data copied.",
                     "patches": [{"id": "beta", "set": {"tone": "warning", "fill": "warning"}},
                                 {"id": "a2", "set": {"tone": "warning"}},
                                 {"id": "ino", "set": {"label": "inode: links=2", "tone": "warning", "fill": "warning"}},
                                 {"id": "note", "set": {"text": "beta -> same inode: links=2"}}]},
                    {"caption": "rm alpha: removes the NAME alpha; the link count drops 2 -> 1. The inode and its data SURVIVE because beta still points to it. This is the whole point of hard links.",
                     "patches": [{"id": "alpha", "set": {"tone": "muted"}},
                                 {"id": "a1", "set": {"tone": "muted", "dashed": True}},
                                 {"id": "ino", "set": {"label": "inode: links=1", "tone": "success", "fill": "success"}},
                                 {"id": "note", "set": {"text": "rm alpha: links 2->1, data alive via beta", "tone": "success"}}]},
                    {"caption": "cat >> beta appends 'Information Technology' to the file — through beta, i.e. into the shared inode. The file now holds both lines.",
                     "patches": [{"id": "ino", "set": {"label": "inode: 2 lines"}},
                                 {"id": "note", "set": {"text": "append via beta writes the shared inode"}}]},
                    {"caption": "cat beta prints the whole file: 'Mathematics' then 'Information Technology'. The word SAME from the here-document is the shell delimiter, not file content. IT 2008 answer: B.",
                     "patches": [{"id": "out", "set": {"text": "Mathematics\\nInformation Technology"}},
                                 {"id": "note", "set": {"text": "answer B: Mathematics / Information Technology", "weight": "bold", "tone": "success"}}]},
                ]}

    return responsive(build)


SCENES = {
    "os-file-system-interface-attrs": attrs,
    "os-file-system-interface-open": open_tables,
    "os-file-system-interface-access": access_methods,
    "os-file-system-interface-dir1": dir_single_two,
    "os-file-system-interface-tree": dir_tree,
    "os-file-system-interface-graph": dir_graph,
    "os-file-system-interface-links": links,
    "os-file-system-interface-mount": mounting,
    "os-file-system-interface-fcb": fcb,
    "os-file-system-interface-share": sharing,
    "os-file-system-interface-pyq96": pyq_1996,
    "os-file-system-interface-pyq21": pyq_2021,
    "os-file-system-interface-pyqit5": pyq_it2005,
    "os-file-system-interface-pyqit8": pyq_it2008,
}

if __name__ == "__main__":
    for name, fn in SCENES.items():
        print(F.save_viz(name, fn()))
