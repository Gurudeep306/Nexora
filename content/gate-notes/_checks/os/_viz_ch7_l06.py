"""Scenes for OS Chapter 7, Lesson 6 (protection and security), generated from
oslib_c7_06.

    python3 content/gate-notes/_checks/os/_viz_ch7_l06.py --write   # regenerate
    python3 content/gate-notes/_checks/os/_viz_ch7_l06.py           # check current
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import oslib_c7_06 as F  # noqa: E402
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


def CD(id, x, y, w, lineH, lines, current=None, marks=None, size=12):
    e = {"id": id, "type": "code", "x": x, "y": y, "w": w, "lineH": lineH,
         "lines": list(lines), "numbers": True, "size": size}
    if current is not None:
        e["current"] = current
    if marks:
        e["marks"] = marks
    return e


def BT(id, x, y, bits, cell=26, labels=None, below=None, highlight=None):
    e = {"id": id, "type": "bits", "x": x, "y": y, "bits": bits, "cell": cell}
    if labels:
        e["labels"] = labels
    if below:
        e["below"] = below
    if highlight:
        e["highlight"] = highlight
    return e


def CH(id, x, y, w, h, bars, maxv=None, unit=""):
    e = {"id": id, "type": "chart", "x": x, "y": y, "w": w, "h": h, "bars": bars}
    if maxv:
        e["max"] = maxv
    if unit:
        e["unit"] = unit
    return e


# ── 1. Protection domains ────────────────────────────────────────────────────
def domains():
    def build(W):
        wide = W > 400
        dx1 = 90 if wide else 60
        dx2 = W / 2 if wide else 180
        dx3 = W - 90 if wide else W - 38
        oy = 300 if wide else 290
        # On a phone the arrows must cross somewhere; these places keep every
        # crossing at least 20 px from any label (found by a small search).
        ox = {"report": W * 0.2 if wide else 210, "code": W * 0.45 if wide else 36,
              "printer": W * 0.7 if wide else W - 58, "D2": W * 0.92 if wide else 292}
        els = [
            ND("d1", dx1, 90, 30, "D1", "accent"),
            ND("d2", dx2, 90, 30, "D2"),
            ND("d3", dx3, 90, 30, "D3"),
            ND("report", ox["report"], oy, 26, "report", mono=True),
            ND("code", ox["code"], oy, 26, "code", mono=True),
            ND("printer", ox["printer"], oy, 26, "printer", mono=True),
            AR("a1", "d1", "report", "rw"),
            AR("a2", "d1", "code", "rw"),
            AR("a3", "d1", "printer"),
            AR("a4", "d2", "report", "r"),
            AR("a5", "d2", "code", "r"),
            AR("a6", "d2", "printer", "p"),
            AR("a7", "d3", "report", "r"),
            AR("a8", "d3", "printer", "p"),
            T("note", W / 2, 400 if wide else 380, "", 13 if wide else 11, anchor="middle"),
        ]
        return {"title": "Protection domains: who may touch what",
                "height": 430 if wide else 410,
                "intro": "A protection domain is the set of (object, rights) pairs one process may use. Three domains D1, D2, D3 and four objects; each arrow is a right the domain holds on the object.",
                "elements": els, "steps": [
                    {"caption": "Domain D1 holds rights rw on report and code, and the special right 'switch' on domain D2 — it may run AS D2. D1 has no right on printer.",
                     "patches": [{"id": "a1", "set": {"tone": "accent"}}, {"id": "a2", "set": {"tone": "accent"}},
                                 {"id": "a3", "set": {"tone": "muted", "dashed": True}},
                                 {"id": "note", "set": {"text": "D1: report rw, code rw, printer —, D2 switch"}}]},
                    {"caption": "Domain D2: read on report and code, print on printer. No switch right — D2 cannot become D1.",
                     "patches": [{"id": "a4", "set": {"tone": "accent"}}, {"id": "a5", "set": {"tone": "accent"}},
                                 {"id": "a6", "set": {"tone": "accent"}},
                                 {"id": "note", "set": {"text": "D2: report r, code r, printer p"}}]},
                    {"caption": "Domain D3: read on report, print on printer, nothing on code — D3 may not even read the code.",
                     "patches": [{"id": "a7", "set": {"tone": "accent"}}, {"id": "a8", "set": {"tone": "accent"}},
                                 {"id": "note", "set": {"text": "D3: report r, printer p, code —"}}]},
                    {"caption": "A process in D1 executes 'switch to D2'. The kernel checks the matrix: D1 holds 'switch' on D2, so the process's domain changes to D2 (green).",
                     "patches": [{"id": "d2", "set": {"tone": "success", "fill": "success"}},
                                 {"id": "d1", "set": {"tone": "muted"}},
                                 {"id": "note", "set": {"text": "switch D1->D2 allowed: D1 has switch on D2", "tone": "success"}}]},
                    {"caption": "From D2 the same call fails: D2 has NO switch right on D1, so the kernel denies it (red). Switching is itself a protected operation — a domain can only enter domains it holds 'switch' on.",
                     "patches": [{"id": "d1", "set": {"tone": "danger", "fill": "danger"}},
                                 {"id": "d2", "set": {"tone": "accent", "fill": "accent"}},
                                 {"id": "note", "set": {"text": "switch D2->D1 DENIED: no switch right", "tone": "danger"}}]},
                    {"caption": "A process in D3 asks to WRITE report. M[D3, report] = 'r' — write is not in the cell, so the kernel denies it even though D3 can read the same file.",
                     "patches": [{"id": "d3", "set": {"tone": "accent", "fill": "accent"}},
                                 {"id": "a7", "set": {"tone": "danger"}},
                                 {"id": "note", "set": {"text": "D3 write report DENIED (cell has only r)", "tone": "danger"}}]},
                    {"caption": "But the same process may PRINT: M[D3, printer] = 'p' contains the right, so the operation runs. One domain, two verdicts on two objects — that is the granularity of the matrix.",
                     "patches": [{"id": "a8", "set": {"tone": "success"}},
                                 {"id": "note", "set": {"text": "D3 print ALLOWED (cell has p)", "tone": "success"}}]},
                    {"caption": "Summary: a domain is a set of (object, right) pairs; every operation checks the current domain against the matrix; 'switch' is a right on another domain and controls migration. The matrix is the whole policy.",
                     "patches": [{"id": "note", "set": {"text": "every op = lookup(current domain, object) in the matrix", "weight": "bold", "tone": "success"}}]},
                ]}

    return responsive(build)


# ── 2. The access matrix ─────────────────────────────────────────────────────
def matrix():
    rows = [["domain", "report", "code", "printer", "D2"]]
    for d in F.DOMAINS:
        rows.append([d] + [F.MATRIX[d][o] or "—" for o in F.OBJECTS])
    trace = F.matrix_trace()
    verdicts = ["ALLOWED" if t["allowed"] else "DENIED" for t in trace]

    def build(W):
        wide = W > 400
        m = 40 if wide else 10
        cw = (W - 2 * m) / 5
        ty = 90
        ry = ty + 4 * 28 + 30
        note_y = ry + 5 * 26 + 36
        req_rows = [["request", "verdict"]] + [
            [f'{t["domain"]} {t["operation"]} {t["object"]}', "?"] for t in trace]
        els = [
            T("hd", W / 2, 40, "access matrix M[domain, object] = rights", 13 if wide else 11, anchor="middle", weight="bold"),
            TB("mx", m, ty, cw, 28, [rows[0]]),
            T("rl", m, ry - 20, "access requests, checked one by one", 12 if wide else 11, weight="bold"),
            TB("rq", m, ry, (W - 2 * m) / 2, 26, [req_rows[0]]),
            T("note", W / 2, note_y, "", 13 if wide else 11, anchor="middle"),
        ]
        steps = []
        for i, d in enumerate(F.DOMAINS):
            steps.append({
                "caption": f"Row {d}: " + ", ".join(f"{o}='{F.MATRIX[d][o] or '—'}'" for o in F.OBJECTS) +
                           ". This row is everything a process running as " + d + " is allowed to do.",
                "patches": [{"id": "mx", "set": {"rows": rows[:i + 2], "highlight": [[i + 1, c] for c in range(5)]}},
                            {"id": "note", "set": {"text": f"row {d}: {F.MATRIX[d]['report'] or '—'} / {F.MATRIX[d]['code'] or '—'} / {F.MATRIX[d]['printer'] or '—'} / {F.MATRIX[d]['D2'] or '—'}"}}]})
        for i, t in enumerate(trace):
            ok = t["allowed"]
            cell = F.MATRIX[t["domain"]][t["object"]]
            req_rows[i + 1][1] = verdicts[i]
            steps.append({
                "caption": (f"Request {i + 1}: domain {t['domain']} wants '{t['operation']}' on {t['object']}. "
                            f"Cell M[{t['domain']}, {t['object']}] = '{cell or '—'}'. "
                            + (f"'{t['operation']}' is in the cell, so the kernel ALLOWS it."
                               if ok else
                               f"'{t['operation']}' is NOT in the cell, so the kernel DENIES it — the operation never runs.")),
                "patches": [{"id": "rq", "set": {"rows": [list(r) for r in req_rows[:i + 2]],
                                                 "highlight": [[i + 1, 0], [i + 1, 1]]}},
                            {"id": "note", "set": {
                                "text": f"{t['domain']} {t['operation']} {t['object']} -> {verdicts[i]}",
                                "tone": "success" if ok else "danger",
                                "weight": "bold" if i == len(trace) - 1 else "normal"}}]})
        steps.append({
            "caption": "All five requests checked against the matrix: 3 allowed (green), 2 denied (red). The matrix IS the policy — an operation is permitted exactly when the right is in the current domain's cell.",
            "patches": [{"id": "note", "set": {"text": "3 allowed, 2 denied — the matrix decides everything", "weight": "bold", "tone": "success"}}]})
        return {"title": "The access matrix and five access requests",
                "height": int(note_y + 26),
                "intro": "The access matrix has one row per domain and one column per object; cell M[D, O] lists the rights D holds on O. Every operation is one cell lookup. Watch five requests get verdicts.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 3. Copy, owner and control rights ────────────────────────────────────────
def rights():
    _, events = F.apply_rights_operations()
    rows = [["domain", "report", "guest-domain"]]
    for d in ("admin", "editor", "guest"):
        rows.append([d, F.RIGHTS_MATRIX[d]["report"], F.RIGHTS_MATRIX[d]["guest-domain"] or "—"])

    def build(W):
        wide = W > 400
        m = 40 if wide else 10
        cw = (W - 2 * m) / 3
        ty = 90
        ry = ty + 4 * 28 + 30
        note_y = ry + len(events) * 26 + 36
        short_ops = ["copy r: ed->guest", "copy r: guest->adm", "owner grants w",
                     "control deletes w", "guest grants w"]
        ev_rows = [["event", "allowed?"]] + [[short_ops[i], "?"] for i in range(len(events))]
        els = [
            T("hd", W / 2, 40, "extended rights: * (copy), o (owner), control", 13 if wide else 11, anchor="middle", weight="bold"),
            TB("mx", m, ty, cw, 28, [rows[0]]),
            T("rl", m, ry - 20, "right operations, one by one", 12 if wide else 11, weight="bold"),
            TB("ev", m, ry, (W - 2 * m) / 2, 26, [ev_rows[0]]),
            T("note", W / 2, note_y, "", 13 if wide else 11, anchor="middle"),
        ]
        caps = [
            "admin holds 'rwo' on report: r read, w write, o OWNER — the owner may grant or take away rights on the object, and may delete it.",
            "editor holds 'r*w*' on report: the star marks the right as COPYABLE — editor may transfer r (or w) to another domain.",
            "editor copies r to guest: because r* is copyable, guest's cell becomes 'r'. Without the star the copy would be denied.",
            "guest tries to copy r to admin: guest's cell is plain 'r', no star, so the copy is DENIED (red). A copied right cannot be re-copied unless it was starred.",
            "admin, as owner (o), grants w to guest directly: owner can add rights to anyone's cell — guest's cell becomes 'rw'.",
            "admin holds 'control' on guest-domain: control lets a domain MODIFY another domain's row of the matrix — admin removes guest's w (cell back to 'r').",
            "guest cannot grant w to editor: guest has neither 'o' on report nor 'control' on any domain — denied (red).",
            "Summary: '*' = may copy the right; 'o' = owner, may grant/withdraw rights on the object; 'control' = may edit another domain's row. These three make the matrix manageable.",
        ]
        steps = []
        for i, d in enumerate(("admin", "editor", "guest")):
            steps.append({
                "caption": f"Row {d}: report='{F.RIGHTS_MATRIX[d]['report']}', guest-domain='{F.RIGHTS_MATRIX[d]['guest-domain'] or '—'}'.",
                "patches": [{"id": "mx", "set": {"rows": rows[:i + 2], "highlight": [[i + 1, 0], [i + 1, 1], [i + 1, 2]]}},
                            {"id": "note", "set": {"text": f"{d}: report {F.RIGHTS_MATRIX[d]['report']}"}}]})
        for i, e in enumerate(events):
            ok = e["allowed"]
            ev_rows[i + 1][1] = "yes" if ok else "no"
            steps.append({
                "caption": caps[2 + i],
                "patches": [{"id": "ev", "set": {"rows": [list(r) for r in ev_rows[:i + 2]], "highlight": [[i + 1, 0], [i + 1, 1]]}},
                            {"id": "note", "set": {
                                "text": f"{e['op']} -> {'ALLOWED' if ok else 'DENIED'}",
                                "tone": "success" if ok else "danger"}}]})
        steps.append({
            "caption": caps[-1],
            "patches": [{"id": "ev", "set": {"rows": [list(r) for r in ev_rows]}},
                        {"id": "note", "set": {"text": "* = copyable | o = owner | control = edit domain row", "weight": "bold", "tone": "success"}}]})
        return {"title": "Copy (*), owner (o) and control rights",
                "height": int(note_y + 26),
                "intro": "Three special rights make the access matrix usable: a star marks a right as copyable, 'o' marks the owner who may grant rights, 'control' lets one domain edit another domain's row.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 4. Access-control lists ──────────────────────────────────────────────────
def acl():
    trace = F.acl_trace()
    objs = list(F.ACL.keys())
    rows = [["object", "editor", "guest", "auditor"]]
    for o in objs:
        rows.append([o] + [F.ACL[o].get(u, "—") for u in ("editor", "guest", "auditor")])

    def build(W):
        wide = W > 400
        m = 40 if wide else 10
        cw = (W - 2 * m) / 4
        ty = 90
        ry = ty + 3 * 28 + 30
        note_y = ry + len(trace) * 26 + 36
        req_rows = [["request", "verdict"]] + [[f'{t["domain"]} {t["operation"]} {t["object"]}', "?"] for t in trace]
        els = [
            T("hd", W / 2, 40, "ACLs: one list per OBJECT (column of the matrix)", 13 if wide else 11, anchor="middle", weight="bold"),
            TB("mx", m, ty, cw, 28, [rows[0]]),
            T("rl", m, ry - 20, "requests, checked against the object's list", 12 if wide else 11, weight="bold"),
            TB("rq", m, ry, (W - 2 * m) / 2, 26, [req_rows[0]]),
            T("note", W / 2, note_y, "", 13 if wide else 11, anchor="middle"),
        ]
        steps = []
        for i, o in enumerate(objs):
            steps.append({
                "caption": f"The ACL of object '{o}': " + ", ".join(f"{u}='{F.ACL[o].get(u, '—')}'" for u in ("editor", "guest", "auditor")) +
                           ". This is one COLUMN of the access matrix, stored with the object itself.",
                "patches": [{"id": "mx", "set": {"rows": rows[:i + 2], "highlight": [[i + 1, c] for c in range(4)]}},
                            {"id": "note", "set": {"text": f"ACL of {o}: editor {F.ACL[o].get('editor','—')}, guest {F.ACL[o].get('guest','—')}, auditor {F.ACL[o].get('auditor','—')}"}}]})
        for i, t in enumerate(trace):
            ok = t["allowed"]
            entry = F.ACL[t["object"]].get(t["domain"], "—")
            req_rows[i + 1][1] = "yes" if ok else "no"
            steps.append({
                "caption": (f"Request: {t['domain']} wants '{t['operation']}' on {t['object']}. The kernel walks {t['object']}'s ACL for an entry naming {t['domain']} "
                            f"— entry '{entry}'. " + ("The right is present: ALLOWED." if ok else "The entry lacks the right (or does not exist): DENIED.")),
                "patches": [{"id": "rq", "set": {"rows": [list(r) for r in req_rows[:i + 2]], "highlight": [[i + 1, 0], [i + 1, 1]]}},
                            {"id": "note", "set": {"text": f"{t['domain']} {t['operation']} {t['object']} -> {'ALLOWED' if ok else 'DENIED'}",
                                                   "tone": "success" if ok else "danger"}}]})
        steps.append({
            "caption": "A user with NO entry in an object's ACL gets nothing — not even the empty right. Default-deny: if your name is not on the list, you have no access. That is the safe default the ACL model gives for free.",
            "patches": [{"id": "note", "set": {"text": "no entry in the list = no access (default deny)", "tone": "warning"}}]})
        steps.append({
            "caption": "ACL check = search ONE object's list for the caller's entry. That is why ACLs are stored per object: checking 'may user u touch file f' never scans other files. The matrix is the same information, stored by columns instead of by rows.",
            "patches": [{"id": "note", "set": {"text": "ACL = matrix column kept with the object", "weight": "bold", "tone": "success"}}]})
        return {"title": "Access-control lists: the matrix stored by columns",
                "height": int(note_y + 26),
                "intro": "An ACL stores, with each object, the list of (domain, rights) pairs allowed on it — exactly one column of the access matrix. Checking an access means searching that one list.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 5. Capability lists ──────────────────────────────────────────────────────
def caps():
    trace = F.capability_trace()

    def build(W):
        wide = W > 400
        cols = {"D1": 30 if wide else 8, "D2": 254 if wide else 115, "D3": 478 if wide else 230}
        qy = 110
        ry = 240 if wide else 250
        note_y = ry + len(trace) * 26 + 36
        req_rows = [["request", "verdict"]] + [
            [f'{t["domain"]} #{t["id"]} {t["operation"]} {t["object"]}', "?"] for t in trace]
        els = [T("note", W / 2, note_y, "", 13 if wide else 11, anchor="middle")]
        for d, x in cols.items():
            items = [f'#{c["id"]}:{c["rights"]}' for c in F.CAPABILITIES[d]]
            els.append(T(f"l{d}", x, qy - 24, f"{d}'s list", 12 if wide else 11, weight="bold"))
            els.append(Q(f"q{d}", x, qy, 44 if wide else 34, items, 3))
        els.append(T("rl", 40 if wide else 10, ry - 20, "requests: the domain must PRESENT the capability", 12 if wide else 11, weight="bold"))
        els.append(TB("rq", 40 if wide else 10, ry, (W - 80 if wide else W - 20) / 2, 26, [req_rows[0]]))
        steps = []
        for d in ("D1", "D2", "D3"):
            items = [f'#{c["id"]}:{c["rights"]}' for c in F.CAPABILITIES[d]]
            objs = ", ".join(f'#{c["id"]} {c["object"]}:{c["rights"]}' for c in F.CAPABILITIES[d]) or "none"
            steps.append({
                "caption": (f"Domain {d} holds a capability LIST: {objs}. "
                           "A capability is a ticket: (object, rights, unforgeable id). Possessing the ticket IS the right."),
                "patches": [{"id": f"q{d}", "set": {"items": items, "highlight": list(range(len(items)))}},
                            {"id": "note", "set": {"text": f"{d}: {len(items)} ticket(s)"}}]})
        for i, t in enumerate(trace):
            ok = t["allowed"]
            req_rows[i + 1][1] = "yes" if ok else "no"
            steps.append({
                "caption": (f"Request: {t['domain']} presents ticket #{t['id']} for '{t['operation']}' on {t['object']}. The kernel checks the ticket itself: "
                            + ("id found in the list, object matches, right present: ALLOWED." if ok else
                               "no such ticket in the list (or object/right mismatch): DENIED — the request never reaches the object.")),
                "patches": [{"id": "rq", "set": {"rows": [list(r) for r in req_rows[:i + 2]], "highlight": [[i + 1, 0], [i + 1, 1]]}},
                            {"id": "note", "set": {"text": f"{t['domain']} #{t['id']} {t['operation']} {t['object']} -> {'ALLOWED' if ok else 'DENIED'}",
                                                   "tone": "success" if ok else "danger"}}]})
        steps.append({
            "caption": "Capabilities answer the question the other way round: instead of 'what may this domain do?' the kernel asks 'does the domain hold a valid ticket for this?'. Tickets can be passed to other domains — that is delegation, next scenes.",
            "patches": [{"id": "note", "set": {"text": "capability = unforgeable ticket; possession = right", "weight": "bold", "tone": "success"}}]})
        return {"title": "Capability lists: rights as unforgeable tickets",
                "height": int(note_y + 26),
                "intro": "In a capability system each domain holds a list of tickets (id, object, rights). An operation is allowed exactly when the domain presents a valid ticket for it — no central matrix is consulted.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 6. Lock-key mechanism ────────────────────────────────────────────────────
def lock_key():
    trace = F.lock_key_trace()
    objs = list(F.LOCK_KEY_OBJECTS)

    def build(W):
        wide = W > 400
        oy = 116
        kx = W - 184 if wide else W - 176
        ry = 280 if wide else 290
        note_y = ry + len(trace) * 26 + 36
        req_rows = [["ticket", "check", "verdict"]] + [[f'{t["id"]} {t["operation"]} {t["object"]}', "?", "?"] for t in trace]
        els = [
            T("ol", 40 if wide else 10, oy - 44, "object locks (bit patterns)", 12 if wide else 11, weight="bold"),
            T("n0", 40 if wide else 10, oy + 34, "report", 11, mono=True),
            BT("b0", 40 if wide else 10, oy, f'{F.LOCK_KEY_OBJECTS["report"]:04b}', 24 if wide else 20,
               labels=["8", "4", "2", "1"]),
            T("n1", 40 if wide else 10, oy + 118, "printer", 11, mono=True),
            BT("b1", 40 if wide else 10, oy + 84, f'{F.LOCK_KEY_OBJECTS["printer"]:04b}', 24 if wide else 20,
               labels=["8", "4", "2", "1"]),
            T("cl", kx, oy - 44, "capability keys", 12 if wide else 11, weight="bold"),
            TB("ck", kx, oy, 56 if wide else 54, 26,
               [["ticket", "key", "rights"]] + [[k, f'{v["key"]:04b}', v["rights"]] for k, v in F.LOCK_KEY_CAPS.items()]),
            T("rl", 40 if wide else 10, ry - 20, "access checks: key must EQUAL the lock", 12 if wide else 11, weight="bold"),
            TB("rq", 40 if wide else 10, ry, (W - 80 if wide else W - 20) / 3, 26, [req_rows[0]]),
            T("note", W / 2, note_y, "", 13 if wide else 11, anchor="middle"),
        ]
        steps = []
        for i, o in enumerate(objs):
            steps.append({
                "caption": f"Object '{o}' is protected by a LOCK: a bit pattern {F.LOCK_KEY_OBJECTS[o]:04b}. The lock can be changed by the owner at any time — that is how revocation works here.",
                "patches": [{"id": f"b{i}", "set": {"highlight": list(range(4))}},
                            {"id": "note", "set": {"text": f"{o} lock = {F.LOCK_KEY_OBJECTS[o]:04b}"}}]})
        caps_rows = [["ticket", "key", "rights"]] + [[k, f'{v["key"]:04b}', v["rights"]] for k, v in F.LOCK_KEY_CAPS.items()]
        steps.append({
            "caption": "Each capability carries a KEY (a bit pattern) plus rights. C1 key 1011, C2 key 0011, C3 key 0110. The key is checked by EQUALITY with the object's lock — nothing else.",
            "patches": [{"id": "ck", "set": {"rows": caps_rows, "highlight": [[i, 1] for i in range(1, 4)]}},
                        {"id": "note", "set": {"text": "tickets: C1=1011 C2=0011 C3=0110"}}]})
        for i, t in enumerate(trace):
            ok = t["allowed"]
            cap = F.LOCK_KEY_CAPS[t["id"]]
            lock = F.LOCK_KEY_OBJECTS[t["object"]]
            match = cap["key"] == lock and cap["object"] == t["object"]
            req_rows[i + 1][1] = "match" if match else "no match"
            req_rows[i + 1][2] = "yes" if ok else "no"
            steps.append({
                "caption": (f"{t['id']} asks '{t['operation']}' on {t['object']}: key {cap['key']:04b} vs lock {lock:04b} -> "
                            + ("EQUAL and object matches, right present: ALLOWED." if ok else
                               f"NOT equal ({'object mismatch' if cap['object'] != t['object'] else 'key mismatch'}), so the lock does not open: DENIED.")),
                "patches": [{"id": "rq", "set": {"rows": [list(r) for r in req_rows[:i + 2]], "highlight": [[i + 1, 0], [i + 1, 1], [i + 1, 2]]}},
                            {"id": "note", "set": {"text": f"{t['id']} {t['operation']} {t['object']} -> {'ALLOWED' if ok else 'DENIED'}",
                                                   "tone": "success" if ok else "danger"}}]})
        steps.append({
            "caption": "Lock-key summary: every object has a lock (bit pattern), every capability a key; access = key equals lock AND right present. Changing an object's lock instantly invalidates ALL old keys — cheap, system-wide revocation.",
            "patches": [{"id": "note", "set": {"text": "change the lock -> all old keys die at once", "weight": "bold", "tone": "success"}}]})
        return {"title": "The lock-key mechanism",
                "height": int(note_y + 26),
                "intro": "Objects carry locks (bit patterns), capabilities carry keys. An access succeeds only when the presented key equals the object's lock and the right is included — so changing a lock revokes every old key at once.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 7. Storing the matrix: dense vs sparse ───────────────────────────────────
def storage():
    st = F.storage_stats()

    def build(W):
        wide = W > 400
        m = 40 if wide else 10
        ty = 90
        cy = ty + 6 * 28 + 40
        note_y = cy + 170
        rows = [["quantity", "value"],
                ["domains x objects", f'{st["cells"]} cells'],
                ["dense matrix", f'{st["dense_kib"]:.0f} KiB'],
                ["non-empty cells", f'{st["nonempty"]} ({st["density_percent"]:.1f}%)'],
                ["sparse list", f'{st["sparse_kib"]:.2f} KiB'],
                ["break-even", f'{st["break_even_entries"]} entries']]
        bars = [{"label": "dense", "value": st["dense_kib"], "tone": "warning"},
                {"label": "sparse", "value": st["sparse_kib"], "tone": "success"}]
        els = [
            T("hd", W / 2, 40, "how big is the access matrix?", 13 if wide else 11, anchor="middle", weight="bold"),
            TB("tb", m, ty, (W - 2 * m) / 2, 28, [rows[0]]),
            CH("ch", m, cy, W - 2 * m, 130, bars, maxv=st["dense_kib"] * 1.15, unit="KiB"),
            T("note", W / 2, note_y + 30, "", 13 if wide else 11, anchor="middle"),
        ]
        caps = [
            f"A system with {F.STORAGE_INPUT['domains']} domains and {F.STORAGE_INPUT['objects']} objects has {st['cells']} cells.",
            f"DENSE storage keeps the whole matrix in memory: {st['cells']} cells x {F.STORAGE_INPUT['cell_bytes']} B = {st['dense_bytes']} B = {st['dense_kib']:.0f} KiB, whether or not the cells are used.",
            f"But only {st['nonempty']} cells are non-empty — {st['density_percent']:.1f}% of the matrix. Real systems are extremely sparse: most domains touch few objects.",
            f"SPARSE storage keeps only the non-empty cells as (domain, object, rights) entries: {st['nonempty']} x {F.STORAGE_INPUT['entry_bytes']} B = {st['sparse_bytes']} B = {st['sparse_kib']:.2f} KiB — a {100 - st['sparse_over_dense_percent']:.1f}% saving here.",
            f"The break-even point: sparse wins while non-empty entries < {st['break_even_entries']} (dense bytes / entry bytes). Past that, the dense matrix is smaller. Hence three real implementations: one global list of triples, per-object ACLs, per-domain capability lists.",
            f"Summary: dense = {st['dense_kib']:.0f} KiB for {st['cells']} cells; sparse = {st['sparse_kib']:.2f} KiB for {st['nonempty']} entries; break-even at {st['break_even_entries']} entries. Sparsity is why ACLs and capability lists, not the raw matrix, are used in practice.",
        ]
        steps = []
        for i in range(len(rows) - 1):
            steps.append({
                "caption": caps[i] if i < len(caps) else caps[-1],
                "patches": [{"id": "tb", "set": {"rows": rows[:i + 2], "highlight": [[i + 1, 0], [i + 1, 1]]}}]})
        steps.append({
            "caption": "Real systems pick the representation that matches how they check access: systems that ask 'what may this user do?' keep per-domain lists (capabilities); systems that ask 'who may touch this file?' keep per-object lists (ACLs).",
            "patches": [{"id": "note", "set": {"text": "per-domain list vs per-object list"}}]})
        steps.append({
            "caption": caps[-2],
            "patches": [{"id": "ch", "set": {"bars": bars}},
                        {"id": "note", "set": {"text": f"dense {st['dense_kib']:.0f} KiB vs sparse {st['sparse_kib']:.2f} KiB"}}]})
        steps.append({
            "caption": caps[-1],
            "patches": [{"id": "note", "set": {"text": f"break-even: {st['break_even_entries']} entries", "weight": "bold", "tone": "success"}}]})
        return {"title": "Storing the matrix: dense table vs sparse list",
                "height": int(note_y + 56),
                "intro": f"With {F.STORAGE_INPUT['domains']} domains and {F.STORAGE_INPUT['objects']} objects the dense matrix needs {st['dense_kib']:.0f} KiB, but only {st['nonempty']} cells are non-empty. Watch the dense and sparse costs compared.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 8. Revocation: ACL vs capability generations ──────────────────────────────
def revocation():
    trace = F.revocation_trace()

    def build(W):
        wide = W > 400
        m = 40 if wide else 10
        ty = 90
        note_y = ty + (len(trace) + 1) * 28 + 40
        short_events = ["start", "remove entry", "ACL check", "ticket check",
                        "bump gen 8", "reissue gen 8", "old ticket", "new ticket"]
        rows = [["event", "ACL check", "old ticket"]] + [[short_events[i], "?", "?"] for i in range(len(trace))]
        els = [
            T("hd", W / 2, 40, "revoking guest's access: two mechanisms", 13 if wide else 11, anchor="middle", weight="bold"),
            TB("tb", m, ty, (W - 2 * m) / 3, 28, [rows[0]]),
            T("note", W / 2, note_y, "", 13 if wide else 11, anchor="middle"),
        ]
        steps = []
        for i, t in enumerate(trace):
            acl = "allowed" if t["acl_guest"] else "DENIED"
            cap = f"gen {t['generation']} " + ("valid" if t["guest_cap"] else "DEAD")
            rows[i + 1][1] = acl
            rows[i + 1][2] = cap
            steps.append({
                "caption": f"{t['event']}: the ACL answer is now '{acl}'; an old copied ticket at generation {t['generation']} is {'still accepted — capabilities cannot be revoked one by one' if t['guest_cap'] else 'rejected, because the object generation moved to 8'}.",
                "patches": [{"id": "tb", "set": {"rows": [list(r) for r in rows[:i + 2]], "highlight": [[i + 1, 0], [i + 1, 1], [i + 1, 2]]}},
                            {"id": "note", "set": {
                                "text": f"ACL: {acl} | ticket: {cap}",
                                "tone": "danger" if (not t["acl_guest"] or not t["guest_cap"]) else "ink"}}]})
        steps.append({
            "caption": "The trade-off in one line: with ACLs, deleting one entry revokes access IMMEDIATELY for everyone (but you must find every list). With capabilities, an old ticket keeps working until the object's generation is bumped — revocation is indirect and may be delayed, which is the classic capability weakness.",
            "patches": [{"id": "note", "set": {"text": "ACL: instant revoke | capability: generation bump", "weight": "bold", "tone": "success"}}]})
        return {"title": "Revocation: ACL deletion vs capability generations",
                "height": int(note_y + 26),
                "intro": "To revoke guest's read on an object: an ACL simply deletes the entry — the next check fails. A copied capability keeps working until the object's generation number is increased, which kills all old tickets at once.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 9. The confused deputy ───────────────────────────────────────────────────
def deputy():
    def build(W):
        wide = W > 400
        y = 90
        x1 = 110 if wide else 84
        x2 = W / 2
        x3 = W - 110 if wide else W - 84
        by = 300 if wide else 330
        note_y = by + 60
        els = [
            ND("user", x1, y, 30, "user prog", size=11),
            ND("comp", x2, y, 32, "compiler", size=11),
            ND("bill", x3, y, 28, "billing", mono=True, size=11),
            AR("c1", "user", "comp", "compile(src, out)", "accent"),
            AR("c2", "comp", "bill", "writes bill", None, dashed=True),
            B("out", x2 - 70, by, 140, 44, "output file", "muted", "none", True, 12),
            T("note", W / 2, note_y, "", 13 if wide else 11, anchor="middle"),
        ]
        return {"title": "The confused deputy: why ambient authority is dangerous",
                "height": 400 if wide else 430,
                "intro": "A user program calls the compiler with two file names. The compiler runs with the CALLER's authority and writes to both — including a file the caller could never open directly.",
                "elements": els, "steps": [
                    {"caption": "The user program calls compile(\"myprog.c\", \"billing\") — or a tricked argument makes the compiler open the sensitive file 'billing'. The call itself is legitimate.",
                     "patches": [{"id": "c1", "set": {"tone": "accent"}},
                                 {"id": "note", "set": {"text": "user -> compiler: compile(src, \"billing\")"}}]},
                    {"caption": "The compiler runs with the USER's authority (its protection domain), so when it opens the output file, the kernel checks the USER's rights — not the compiler's own.",
                     "patches": [{"id": "comp", "set": {"tone": "warning", "fill": "warning"}},
                                 {"id": "note", "set": {"text": "compiler uses the caller's domain for checks"}}]},
                    {"caption": "The kernel asks: may the current domain write 'billing'? In this example the user actually holds write on billing — the check passes and the compiler writes the user's data into it (red path).",
                     "patches": [{"id": "c2", "set": {"tone": "danger"}}, {"id": "bill", "set": {"tone": "danger", "fill": "danger"}},
                                 {"id": "note", "set": {"text": "write allowed -> billing overwritten", "tone": "danger"}}]},
                    {"caption": "The deputy was CONFUSED: the compiler did the writing, but the authority checked was the user's. If the user can trick the compiler into naming a file the user may not touch, the OS happily allows it.",
                     "patches": [{"id": "note", "set": {"text": "authority of caller + choice of object by callee = hole"}}]},
                    {"caption": "Fix 1 — capabilities: the compiler receives only the tickets for the two files it should touch; it has no ticket for anything else, so the kernel denies everything else no matter what name is passed.",
                     "patches": [{"id": "note", "set": {"text": "capabilities: compiler holds only 2 tickets", "tone": "success"}}]},
                    {"caption": "Fix 2 — least privilege: run the compiler in a domain with write ONLY on a scratch area, never on billing. Then the check fails even if the name is tampered.",
                     "patches": [{"id": "note", "set": {"text": "least privilege: compiler domain lacks w on billing", "tone": "success"}}]},
                    {"caption": "Fix 3 — audit: the compiler can log every file it opens along with the invoking user. If a write to 'billing' appears from an unexpected caller, the log exposes the deputy attack after the fact.",
                     "patches": [{"id": "note", "set": {"text": "audit trail: log caller + object for every open"}}]},
                    {"caption": "Summary: the confused deputy is the canonical argument for capabilities and least privilege — never let a more-privileged program choose objects using a less-privileged caller's authority.",
                     "patches": [{"id": "note", "set": {"text": "don't mix authorities: pass tickets, not domains", "weight": "bold", "tone": "success"}}]},
                ]}

    return responsive(build)


# ── 10. Principle of least privilege ─────────────────────────────────────────
def least():
    st = F.least_privilege_stats()
    rights = F.LEAST_FULL_RIGHTS

    def build(W):
        wide = W > 400
        m = 40 if wide else 10
        gy = 90
        cell = 44 if wide else 34
        cols = 3
        ny = gy + 3 * cell + 40
        note_y = ny + 110
        short = ["rMl", "wMl", "rCt", "wCt", "rFl", "wFl", "net", "ins", "adm"]
        assert len(short) == len(rights)
        bars = [{"label": "full app", "value": st["full"], "tone": "warning"},
                {"label": "component", "value": st["component"], "tone": "success"}]
        els = [
            T("hd", W / 2, 40, "one app, two components", 13 if wide else 11, anchor="middle", weight="bold"),
            GR("g", m, gy, cols, cell, short),
            CH("ch", m, ny, W - 2 * m, 100, bars, maxv=st["full"]),
            T("note", W / 2, note_y, "", 13 if wide else 11, anchor="middle"),
        ]
        steps = [
            {"caption": f"A full application would like all {st['full']} rights: read/write mail, contacts and files, network send, install, administer. Handing ALL of them to one program is dangerous.",
             "patches": [{"id": "g", "set": {"highlight": [[i // 3, i % 3] for i in range(len(short))]}},
                         {"id": "note", "set": {"text": f"full app wants {st['full']} rights"}}]},
            {"caption": f"Split the app into components. The mail-reader component needs only '{F.LEAST_COMPONENT_RIGHTS[0]}' and '{F.LEAST_COMPONENT_RIGHTS[1]}' — {st['component']} rights, not {st['full']}.",
             "patches": [{"id": "g", "set": {"highlight": [[0, 0], [2, 0]]}},
                         {"id": "note", "set": {"text": f"mail component needs only {st['component']} rights"}}]},
            {"caption": f"Least privilege: every component gets only the rights it NEEDS. The mail reader gets {st['component']} of {st['full']} — a {st['reduction_percent']:.0f}% reduction in what a bug in that component can touch.",
             "patches": [{"id": "ch", "set": {"bars": bars}},
                         {"id": "note", "set": {"text": f"{st['full']} -> {st['component']} rights ({st['reduction_percent']:.0f}% less)"}}]},
            {"caption": "The same idea per PROCESS at run time: a process that does not need root should drop root while it works (the setuid mechanism of the previous section). A browser tab rendering a web page needs no file-system write outside its sandbox.",
             "patches": [{"id": "note", "set": {"text": "per-process too: drop rights you don't need now"}}]},
            {"caption": "Concretely in Unix: a mail reader runs with the user's own rights only; the privileged helper that touches the mail spool runs setuid-root but drops to the user the moment it has opened the spool — the window of root exposure is milliseconds, not the whole run.",
             "patches": [{"id": "note", "set": {"text": "setuid helper: root only for the open, then drop"}}]},
            {"caption": "If the mail reader is compromised, the attacker gets only its component's rights — no files, no install, no admin. Damage is contained by construction, not by luck.",
             "patches": [{"id": "note", "set": {"text": "a bug can only touch what the component may touch", "tone": "success"}}]},
            {"caption": "Cost of the principle: a component must ask for a right when it needs it (dynamic elevation), which costs a little speed. That friction is the price of containment — and it is worth paying.",
             "patches": [{"id": "note", "set": {"text": "trade-off: dynamic elevation costs a little speed"}}]},
            {"caption": f"Summary: give each process the smallest set of rights that lets it work — here {st['avoided']} fewer rights ({st['reduction_percent']:.0f}% reduction). Least privilege is the single most effective protection principle.",
             "patches": [{"id": "note", "set": {"text": "least privilege: minimal rights per component", "weight": "bold", "tone": "success"}}]},
        ]
        return {"title": "The principle of least privilege",
                "height": int(note_y + 30),
                "intro": f"A full app might want {st['full']} rights (mail, contacts, files, network, install, admin). Its mail-reader component needs only {st['component']} of them. Watch the difference.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 11. Unix real / effective / saved ids ────────────────────────────────────
def unix_ids():
    states = F.UNIX_ID_STATES

    def build(W):
        wide = W > 400
        m = 40 if wide else 10
        ty = 90
        cy = ty + 5 * 28 + 40
        note_y = cy + 40
        short_calls = ["start", "exec", "euid 1000", "euid 0", "setuid"]
        rows = [["call", "real", "effective", "saved"]] + [[short_calls[i], str(s[1]), str(s[2]), str(s[3])] for i, s in enumerate(states)]
        code = ["./a.out            # all three = 1000",
                "exec(\"/bin/login\") # eff = 0 (root)",
                "seteuid(1000)      # eff = 1000",
                "seteuid(0)         # eff = 0 again",
                "setuid(1000)       # all three = 1000"]
        els = [
            T("hd", W / 2, 40, "setuid-root program: three ids, one table", 13 if wide else 11, anchor="middle", weight="bold"),
            TB("tb", m, ty, (W - 2 * m) / 4, 28, [rows[0]]),
            CD("cd", m, cy, W - 2 * m, 22, code, size=12 if wide else 11),
            T("note", W / 2, note_y + 130, "", 13 if wide else 11, anchor="middle"),
        ]
        steps = []
        caps = [
            "A normal process has real = effective = saved = 1000 (the user). All three start equal.",
            "It execs a setuid-root program: the EFFECTIVE id becomes 0 (root) while real and saved stay 1000. The kernel checks the EFFECTIVE id — the process can now do root things.",
            "seteuid(1000) drops the effective id back to 1000 temporarily — for example to open a user file safely. saved stays 0.",
            "seteuid(0) raises the effective id back to 0 — allowed because the SAVED id is still 0. A process can toggle between real and saved freely.",
            "setuid(1000) is irreversible for a non-root process: real, effective AND saved all become 1000. Root privileges are gone for good — the standard way to drop them permanently.",
        ]
        for i, s in enumerate(states):
            steps.append({
                "caption": caps[i] + f"  (real={s[1]}, effective={s[2]}, saved={s[3]})",
                "patches": [{"id": "tb", "set": {"rows": rows[:i + 2], "highlight": [[i + 1, 0], [i + 1, 1], [i + 1, 2], [i + 1, 3]]}},
                            {"id": "cd", "set": {"current": i}},
                            {"id": "note", "set": {"text": f"{s[0]}: r={s[1]} e={s[2]} s={s[3]}"}}]})
        steps.append({
            "caption": "Why three ids and not one? So a setuid-root program can DROP root while it works on untrusted input (seteuid(user)) and REGAIN it only when it must (seteuid(0)), instead of running as root the whole time.",
            "patches": [{"id": "cd", "set": {"current": 2}},
                        {"id": "note", "set": {"text": "toggle root off while handling untrusted input"}}]})
        steps.append({
            "caption": "Only the effective id is checked on each access; the real id is for accounting and the parent's identity (getuid), the saved id is the toggle slot. A non-root process calling setuid can only set ids to its own real/effective/saved values.",
            "patches": [{"id": "note", "set": {"text": "kernel checks euid; real = identity, saved = toggle"}}]})
        steps.append({
            "caption": "Summary: the kernel authorises with the EFFECTIVE id; the REAL id says who you are, the SAVED id lets a setuid program toggle back. setuid() sets all three and is irreversible without root — the permanent drop.",
            "patches": [{"id": "cd", "set": {"current": 4}},
                        {"id": "note", "set": {"text": "checks use euid; setuid() = permanent drop", "weight": "bold", "tone": "success"}}]})
        return {"title": "Unix access control: real, effective and saved ids",
                "height": int(note_y + 156),
                "intro": "Unix keeps three user ids per process. A setuid-root program gets effective id 0 while real/saved stay 1000; seteuid toggles, setuid drops permanently. Watch the table fill.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 12. Authentication factors and OTP ────────────────────────────────────────
def auth():
    st = F.authentication_stats()

    def build(W):
        wide = W > 400
        m = 40 if wide else 10
        ty = 90
        ny = ty + 5 * 28 + 40
        note_y = ny + 90
        rows = [["factor", "example", "guess chance"],
                ["knowledge", "password", "1 in N"],
                ["possession", "phone OTP", "1 in 10^6"],
                ["inherence", "fingerprint", "sensor err"],
                ["5 tries", "lockout", f'{st["five_try_percent"]:.4f}%']]
        bars = [{"label": "OTP space", "value": 6, "tone": "info"},
                {"label": "5 tries", "value": 5e-6 * 1e6 / 1e6 * 6 if False else 0.000005, "tone": "danger"}]
        els = [
            T("hd", W / 2, 40, "authenticating a user: three factor kinds", 13 if wide else 11, anchor="middle", weight="bold"),
            TB("tb", m, ty, (W - 2 * m) / 3, 28, [rows[0]]),
            T("note", W / 2, note_y, "", 13 if wide else 11, anchor="middle"),
        ]
        caps = [
            "Authentication proves WHO you are, using factors: something you KNOW (password, PIN), something you HAVE (phone, smart card), something you ARE (fingerprint, face).",
            f"A {F.OTP_DIGITS}-digit one-time password has {st['otp_possibilities']:,} possibilities (10^{F.OTP_DIGITS}). One guess succeeds with probability 1/{st['otp_possibilities']:,}.",
            f"An online attacker gets {F.OTP_ONLINE_TRIES} tries before the account locks: success probability {F.OTP_ONLINE_TRIES}/{st['otp_possibilities']:,} = {st['five_try_percent']:.4f}% — small but not zero, which is why OTPs expire and accounts lock.",
            f"Offline, a stolen password file is different: the attacker tries unlimited guesses. A {F.WORD_COUNT}-word passphrase from a {F.WORD_DICTIONARY}-word dictionary has {st['word_entropy']:.0f} bits of entropy (4 x log2(2048) = 44) — far stronger than an 8-character password.",
            "Multi-factor authentication (MFA) combines kinds: password + OTP. The attacker must beat BOTH, so the weaker factor no longer decides the security.",
            "Authentication is not authorisation: once the system KNOWS who you are, the protection mechanisms of the earlier sections decide what you may DO.",
            "Passwords specifically are weakest against OFFLINE guessing of a stolen file and against phishing; tokens and biometrics raise the cost. That is why banks moved to OTP + device binding.",
            "Session security: after login the server issues a session cookie/token; stealing it is equivalent to stealing the password, so it is sent only over HTTPS and expires.",
            f"Summary: OTP space {st['otp_possibilities']:,}, 5 online tries = {st['five_try_percent']:.4f}%, passphrase entropy {st['word_entropy']:.0f} bits. Use long passphrases and a second factor.",
        ]
        steps = []
        for i in range(len(rows) - 1):
            steps.append({
                "caption": caps[i],
                "patches": [{"id": "tb", "set": {"rows": rows[:i + 2], "highlight": [[i + 1, 0], [i + 1, 1], [i + 1, 2]]}},
                            {"id": "note", "set": {"text": rows[i + 1][0] + ": " + rows[i + 1][2][:38]}}]})
        for j, extra in enumerate(caps[4:7]):
            steps.append({
                "caption": extra,
                "patches": [{"id": "note", "set": {"text": ["MFA: beat both factors", "auth != authorisation", "sessions expire, HTTPS only"][j]}}]})
        steps.append({
            "caption": caps[-1],
            "patches": [{"id": "note", "set": {"text": f"10^6 OTP, 5 tries = {st['five_try_percent']:.4f}%, 44-bit passphrase", "weight": "bold", "tone": "success"}}]})
        return {"title": "Authentication: knowledge, possession, inherence",
                "height": int(note_y + 26),
                "intro": "Proving identity uses factors you know, have or are. A 6-digit OTP has a million possibilities; five online tries give a 0.0005% chance; a 4-word passphrase carries 44 bits of entropy.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 13. Password storage: salts and work factor ──────────────────────────────
def passwords():
    w = F.password_work()
    d0 = F.password_digest(F.PASSWORD_SALTS[0])
    d1 = F.password_digest(F.PASSWORD_SALTS[1])

    def build(W):
        wide = W > 400
        m = 40 if wide else 10
        ty = 90
        ny = ty + 4 * 28 + 40
        note_y = ny + 100
        rows = [["scheme", "hashes", "same all?"],
                ["plain hash", f'{w["unsalted_hashes"]:,}', "one table"],
                ["salted hash", f'{w["salted_hashes"]:,}', "per-user"],
                ["digest 0A", d0, "…"],
                ["digest 2B", d1, "…"]]
        bars = [{"label": "unsalted", "value": w["unsalted_hashes"], "tone": "danger"},
                {"label": "salted x100 users", "value": w["salted_hashes"], "tone": "success"}]
        els = [
            T("hd", W / 2, 40, "stolen password file: why salt", 13 if wide else 11, anchor="middle", weight="bold"),
            TB("tb", m, ty, (W - 2 * m) / 3, 28, [rows[0]]),
            CH("ch", m, ny, W - 2 * m, 100, bars, maxv=w["salted_hashes"] * 1.1),
            T("note", W / 2, note_y, "", 13 if wide else 11, anchor="middle"),
        ]
        caps = [
            f"An attacker with the password FILE tries guesses OFFLINE, unlimited. Against one unsalted hash, {w['unsalted_hashes']:,} guesses cover the dictionary once.",
            f"The same password with a per-user SALT hashes differently per user: salt 0A gives {d0}, salt 2B gives {d1} — identical passwords, different digests.",
            f"So the attacker cannot use one precomputed table for all users: with {F.PASSWORD_USERS} users, salted cracking costs {F.PASSWORD_USERS} x more — {w['salted_hashes']:,} hashes instead of {w['unsalted_hashes']:,} (factor {w['extra_factor']}x).",
            "A slow hash (PBKDF2 with many iterations — here a tiny 1000 for the demo) adds a WORK FACTOR: every guess costs real CPU time, so the whole dictionary is expensive.",
            "Password rules that follow from the maths: long beats complex (entropy grows with length), never reuse across sites (one leak should not open all), and a password manager makes long random passwords usable.",
            "Never store plain passwords and never use fast hashes (MD5/SHA-1) for them: use a slow, salted KDF such as PBKDF2, bcrypt, scrypt or Argon2.",
            "The salt is stored NEXT to the digest in the file — it is not secret. Its job is only to make every user's digest different, so one precomputed rainbow table cannot be reused.",
            f"Summary: salt defeats precomputed tables (x{w['extra_factor']} work for {F.PASSWORD_USERS} users), slow hashing raises the cost per guess. Both together make offline cracking painful.",
        ]
        steps = []
        for i in range(len(rows) - 1):
            steps.append({
                "caption": caps[i] if i < 4 else caps[3],
                "patches": [{"id": "tb", "set": {"rows": rows[:i + 2], "highlight": [[i + 1, 0], [i + 1, 1], [i + 1, 2]]}},
                            {"id": "note", "set": {"text": rows[i + 1][0] + ": " + str(rows[i + 1][1])[:38]}}]})
        for j, extra in enumerate(caps[4:7]):
            steps.append({
                "caption": extra,
                "patches": [{"id": "note", "set": {"text": ["long > complex", "use a slow salted KDF", "salt is stored, not secret"][j]}}]})
        steps.append({
            "caption": caps[-1],
            "patches": [{"id": "ch", "set": {"bars": bars}},
                        {"id": "note", "set": {"text": f"salted work x{w['extra_factor']} = {w['salted_hashes']:,} hashes", "weight": "bold", "tone": "success"}}]})
        return {"title": "Password storage: salts and work factor",
                "height": int(note_y + 26),
                "intro": f"If the password file leaks, attackers guess offline. A per-user salt makes every digest unique (0A -> {d0[:8]}…, 2B -> {d1[:8]}…); with {F.PASSWORD_USERS} users the work multiplies by {F.PASSWORD_USERS}.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 14. Buffer overflow ──────────────────────────────────────────────────────
def buffer():
    st = F.buffer_stats()
    code = ['char buf[8];', 'strcpy(buf, argv[1]);  /* unsafe */',
            'snprintf(buf, 8, "%s", argv[1]);', 'printf("needed=%zu stored=%s\\n",',
            '       strlen(argv[1]), buf);']

    def build(W):
        wide = W > 400
        m = 30 if wide else 10
        gy = 96
        cell = 44 if wide else 34
        cy = gy + 2 * cell + 40
        ny = cy + 5 * 22 + 30
        note_y = ny + 30
        els = [
            T("hd", W / 2, 40, f'writing "{F.BUFFER_INPUT}" into char buf[{st["capacity"]}]', 13 if wide else 11, anchor="middle", weight="bold"),
            T("gl", m, gy - 22, f"buf[{st['capacity']}] (8 cells)", 12 if wide else 11, weight="bold"),
            GR("g", m, gy, st["capacity"], cell, ["·"] * st["capacity"]),
            T("ovf", m + st["capacity"] * cell + 12, gy + cell / 2 + 5, "", 14, mono=True, tone="danger", weight="bold"),
            CD("cd", m, cy, W - 2 * m, 22, code, size=12 if wide else 11),
            T("note", W / 2, note_y, "", 13 if wide else 11, anchor="middle"),
        ]
        steps = [
            {"caption": f'buf is {st["capacity"]} bytes. Writing "{F.BUFFER_INPUT}" needs {st["needed"]} chars + 1 NUL = {st["unsafe_bytes"]} bytes — one byte too many.',
             "patches": [{"id": "g", "set": {"values": [["·"] * st["capacity"]]}},
                         {"id": "note", "set": {"text": f'"{F.BUFFER_INPUT}" = {st["needed"]} chars + NUL = {st["unsafe_bytes"]} B > 8 B'}}]},
            {"caption": "strcpy copies all 8 chars into buf[0..7] — that fits. The 9th byte, the terminating NUL, lands one byte PAST the buffer (red X to the right).",
             "patches": [{"id": "g", "set": {"values": [[c for c in F.BUFFER_INPUT]]}},
                         {"id": "ovf", "set": {"text": "X"}},
                         {"id": "cd", "set": {"current": 1}},
                         {"id": "note", "set": {"text": "NUL overflows past buf[7] — 1 byte over", "tone": "danger"}}]},
            {"caption": "In a real program the next byte is often the saved frame pointer or a return address. Overwriting it with attacker data redirects execution — that is the stack-smashing attack.",
             "patches": [{"id": "ovf", "set": {"text": "RIP"}},
                         {"id": "note", "set": {"text": "overwritten neighbour = saved RIP/FP", "tone": "danger"}}]},
            {"caption": f'snprintf(buf, {st["capacity"]}, ...) writes at most {st["capacity"] - 1} chars plus NUL: it stores "{st["stored"]}" ({st["stored_bytes"]} chars) and returns {st["needed"]} — the length it WOULD have needed.',
             "patches": [{"id": "g", "set": {"values": [[c for c in st["stored"]] + ["NUL"] + ["·"] * (st["capacity"] - st["stored_bytes"] - 1)]}},
                         {"id": "ovf", "set": {"text": "", "tone": "ink"}},
                         {"id": "cd", "set": {"current": 2}},
                         {"id": "note", "set": {"text": f'snprintf stores "{st["stored"]}" + NUL, returns {st["needed"]}'}}]},
            {"caption": f'The program prints: {st["c_output"]}. The file created with mode {st["mode_octal"]} (owner-only) shows the safe pattern: bounded copy + check the return value.',
             "patches": [{"id": "cd", "set": {"current": 3}},
                         {"id": "note", "set": {"text": st["c_output"]}}]},
            {"caption": "Why does this matter to the OS? The OS can only protect memory it can name: a process that overwrites its own return address escapes its domain entirely. Hardware help: the NX bit marks the stack non-executable, so injected code cannot run.",
             "patches": [{"id": "note", "set": {"text": "NX bit: stack not executable"}}]},
            {"caption": "ASLR randomises the addresses of code, stack and libraries per run, so the attacker cannot guess where to jump; stack canaries place a secret value before the return address and abort if it changed.",
             "patches": [{"id": "note", "set": {"text": "ASLR + canary: jump target unknown, overwrite detected"}}]},
            {"caption": "Summary: a buffer overflow writes past the end of an array — here 9 bytes into an 8-byte buffer. Defences: bounded functions (snprintf), canaries, NX bit, ASLR — and memory-safe languages.",
             "patches": [{"id": "cd", "set": {"current": 4}},
                         {"id": "note", "set": {"text": "overflow = 1 byte past; use snprintf + check", "weight": "bold", "tone": "success"}}]},
        ]
        return {"title": "A buffer overflow, byte by byte",
                "height": int(note_y + 26),
                "intro": f'strcpy writes "{F.BUFFER_INPUT}" (8 chars + NUL = 9 bytes) into char buf[8]: the last byte lands past the buffer. snprintf instead truncates safely and reports the needed size.',
                "elements": els, "steps": steps}

    return responsive(build)


# ── 15. Malware classification ───────────────────────────────────────────────
def malware():
    def build(W):
        wide = W > 400
        m = 30 if wide else 10
        ty = 90
        note_y = ty + (len(F.MALWARE) + 1) * 28 + 40
        short_beh = ["no self-copy", "rides hosts", "net self-copy", "date trigger",
                     "secret login", "hides itself"]
        rows = [["name", "behaviour", "class"]] + [[a, short_beh[i], "?"] for i, (a, b, _) in enumerate(F.MALWARE)]
        els = [
            T("hd", W / 2, 40, "six pieces of malware, six classes", 13 if wide else 11, anchor="middle", weight="bold"),
            TB("tb", m, ty, (W - 2 * m) / 3, 28, [rows[0]]),
            T("note", W / 2, note_y, "", 13 if wide else 11, anchor="middle"),
        ]
        caps = [
            "A TROJAN looks useful but does something harmful: FreeNotes is a 'helpful' add-on that steals data. It does NOT copy itself — the user installs it.",
            "A VIRUS attaches itself to a host file (documents, executables) and runs when the host runs: DocMacro rides inside documents.",
            "A WORM copies itself across the network to vulnerable machines, no user needed: NetBot scans for open ports and infects each host it finds.",
            "A LOGIC BOMB sleeps until a condition (a date, a trigger) and then fires: FridayWipe deletes files on the set date.",
            "A BACKDOOR is a hidden route around normal authentication: MaintDoor lets its author log in without a password.",
            "A ROOTKIT hides its own presence — processes, files, connections — from the OS's own tools: GhostKit makes itself invisible to ps and ls.",
        ]
        steps = []
        for i, (name, beh, cls) in enumerate(F.MALWARE):
            rows[i + 1][2] = cls
            steps.append({
                "caption": caps[i] + f"  -> class: {cls}.",
                "patches": [{"id": "tb", "set": {"rows": rows[:i + 2], "highlight": [[i + 1, 0], [i + 1, 1], [i + 1, 2]]}},
                            {"id": "note", "set": {"text": f"{name}: {cls}"}}]})
        steps.append({
            "caption": "How they spread decides the countermeasure: block unexpected attachments and macros (trojan/virus), patch and firewall network services (worm), keep dated backups offline (logic bomb), remove hidden accounts (backdoor), and verify with tools from a trusted boot (rootkit).",
            "patches": [{"id": "note", "set": {"text": "class decides the countermeasure"}}]})
        steps.append({
            "caption": "Summary of the classes: trojan (disguised, no self-copy), virus (needs a host file), worm (self-copying over the network), logic bomb (triggered), backdoor (hidden access), rootkit (hides itself). The class decides the defence.",
            "patches": [{"id": "tb", "set": {"rows": rows}},
                        {"id": "note", "set": {"text": "6 classes: trojan, virus, worm, bomb, backdoor, rootkit", "weight": "bold", "tone": "success"}}]})
        return {"title": "Malware: six classes by behaviour",
                "height": int(note_y + 26),
                "intro": "Malware is classified by HOW it spreads and WHAT triggers it: trojan, virus, worm, logic bomb, backdoor, rootkit. Watch each behaviour get its class.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 16. Layered defense ──────────────────────────────────────────────────────
def defense():
    def build(W):
        wide = W > 400
        m = 40 if wide else 10
        sy = 90
        cellH = 34
        ny = sy + len(F.DEFENSE_LAYERS) * cellH + 50
        els = [
            T("hd", W / 2, 40, "defense in depth: six layers", 13 if wide else 11, anchor="middle", weight="bold"),
            T("note", W / 2, ny, "", 13 if wide else 11, anchor="middle"),
        ]
        for i, (name, desc) in enumerate(F.DEFENSE_LAYERS):
            els.append(B(f"L{i}", m, sy + i * cellH, W - 2 * m, cellH - 8, f"{name}: {desc}",
                         "muted", "none", False, 12 if wide else 11))
        steps = []
        for i, (name, desc) in enumerate(F.DEFENSE_LAYERS):
            tone = ["info", "accent", "warning", "accent", "info", "success"][i]
            steps.append({
                "caption": f"Layer {i + 1} — {name}: {desc}. No single layer is enough; each one raises the cost for the attacker, and the layers back each other up.",
                "patches": [{"id": f"L{i}", "set": {"tone": tone, "fill": tone}}]})
        steps.append({
            "caption": "The layers map to the mechanisms of this whole lesson: privilege limiting is least privilege and the access matrix, run-time hardening is NX/ASLR/canaries against buffer overflow, source and observe catch malware, recover is backups.",
            "patches": [{"id": "note", "set": {"text": "layers = the mechanisms of this lesson"}}]})
        steps.append({
            "caption": "Defense in depth: verify at the source, build safely, make exploits expensive at run time, limit privilege, watch for anomalies, and be able to recover. An attack must beat ALL layers; the defender needs only one to hold.",
            "patches": [{"id": "note", "set": {"text": "attacker must beat all 6; defender needs one", "weight": "bold", "tone": "success"}}]})
        return {"title": "Defense in depth",
                "height": int(ny + 26),
                "intro": "No single defence stops every attack. Six layers — source, build, run, privilege, observe, recover — each raise the attacker's cost; the defender wins if any one layer holds.",
                "elements": els, "steps": steps}

    return responsive(build)


SCENES = {
    F.PREFIX + "domains": domains,
    F.PREFIX + "matrix": matrix,
    F.PREFIX + "rights": rights,
    F.PREFIX + "acl": acl,
    F.PREFIX + "caps": caps,
    F.PREFIX + "lock-key": lock_key,
    F.PREFIX + "storage": storage,
    F.PREFIX + "revocation": revocation,
    F.PREFIX + "deputy": deputy,
    F.PREFIX + "least": least,
    F.PREFIX + "unix-ids": unix_ids,
    F.PREFIX + "auth": auth,
    F.PREFIX + "passwords": passwords,
    F.PREFIX + "buffer": buffer,
    F.PREFIX + "malware": malware,
    F.PREFIX + "defense": defense,
}


def main(argv):
    assert set(SCENES) == set(F.SCENE_NAMES), (set(F.SCENE_NAMES) - set(SCENES), set(SCENES) - set(F.SCENE_NAMES))
    for name in F.SCENE_NAMES:
        assert len(name) <= 40, name
    write = "--write" in argv
    for name, fn in SCENES.items():
        scene = fn()
        for s in scene["steps"]:
            assert len(s["caption"]) <= 400, (name, len(s["caption"]))
        assert 8 <= len(scene["steps"]) <= 60, (name, len(scene["steps"]))
        if write:
            F.save_viz(name, scene)
        else:
            cur = pathlib.Path(F.save_viz.__defaults__[0] if False else
                               pathlib.Path(__file__).resolve().parents[2] / "os" / "viz" / f"{name}.json")
            import json
            old = json.loads(cur.read_text()) if cur.exists() else None
            assert old == scene, f"scene {name} is stale — run with --write"
    print(f"_viz_ch7_l06: {len(SCENES)} scenes {'written' if write else 'ok'}")


if __name__ == "__main__":
    main(sys.argv[1:])
