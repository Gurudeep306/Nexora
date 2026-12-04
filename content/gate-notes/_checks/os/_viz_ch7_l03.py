"""Scenes for OS Chapter 7, Lesson 3 (disk structure and disk scheduling),
generated from oslib_c7_03.

    python3 content/gate-notes/_checks/os/_viz_ch7_l03.py --write   # regenerate
    python3 content/gate-notes/_checks/os/_viz_ch7_l03.py           # check current

Every scene is named os-disk-scheduling-<something> (max 40 chars) so parallel
writers never clash. The arm's position is animated with a gantt `cursor`
(layout-independent), the pending queue with a `queue` element, and the moves
with a filling table.
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import oslib_c7_03 as F  # noqa: E402
from _vizkit import responsive, num  # noqa: E402


# ── small element constructors ───────────────────────────────────────────────
def T(id, x, y, text, size=13, anchor="start", mono=False, weight="normal", tone=None):
    e = {"id": id, "type": "text", "x": x, "y": y, "text": text, "size": size,
         "anchor": anchor, "mono": mono, "weight": weight}
    if tone:
        e["tone"] = tone
    return e


def B(id, x, y, w, h, label="", tone="ink", fill="none", size=13):
    return {"id": id, "type": "box", "x": x, "y": y, "w": w, "h": h, "label": label,
            "tone": tone, "fill": fill, "size": size}


def ND(id, cx, cy, r, label, tone="ink", fill="none", mono=False, size=13):
    return {"id": id, "type": "node", "cx": cx, "cy": cy, "r": r, "label": label,
            "tone": tone, "fill": fill, "mono": mono, "size": size}


def CI(id, cx, cy, r, tone="ink"):
    return {"id": id, "type": "circle", "cx": cx, "cy": cy, "r": r, "tone": tone}


def LN(id, x1, y1, x2, y2, tone="muted"):
    return {"id": id, "type": "line", "points": [[num(x1), num(y1)], [num(x2), num(y2)]], "tone": tone}


def TB(id, x, y, cellW, cellH, rows, highlight=None):
    e = {"id": id, "type": "table", "x": x, "y": y, "cellW": num(cellW), "cellH": cellH,
         "rows": [list(r) for r in rows], "header": True, "mono": True}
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


# ── table-walk scene (numeric PYQs): given table, filling working table, note ──
def walk(title, intro, givens, work, caps, notes):
    n = len(work) - 1
    assert len(notes) == len(caps), title

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        gy = 62
        wy = gy + len(givens) * 26 + 36
        ny = wy + (n + 1) * 26 + 32
        els = [
            T("gl", m, gy - 18, "given in the question", 12 if wide else 11, weight="bold"),
            TB("gt", m, gy, (W - 2 * m) / len(givens[0]), 26, givens),
            T("wl", m, wy - 18, "working", 12 if wide else 11, weight="bold"),
            TB("wt", m, wy, (W - 2 * m) / 2, 26, [work[0]]),
            T("note", W / 2, ny, "", 13 if wide else 11, anchor="middle"),
        ]
        steps = []
        for i in range(len(caps)):
            r = min(i + 1, n)
            patches = [
                {"id": "wt", "set": {"rows": work[:r + 1],
                                     "highlight": [[r, c] for c in range(2)]}},
                {"id": "note", "set": {"text": notes[i]}},
            ]
            if i == len(caps) - 1:
                patches.append({"id": "note", "set": {"text": notes[i], "weight": "bold", "tone": "success"}})
            steps.append({"caption": caps[i], "patches": patches})
        return {"title": title, "height": int(ny + 22), "intro": intro,
                "elements": els, "steps": steps}

    return responsive(build)


# ── arm-path scene: gantt axis + request dots + moving cursor + queue + table ──
def arm_scene(name, title, intro, head, path, order, queue0, maxcyl,
              caps=None, final_cap=None, tail=None, tot_label="total head movement"):
    pts = list(dict.fromkeys([head] + list(path)))
    served = set(order)
    steps = []
    pend = [str(c) for c in queue0]
    rows = [["#", "from", "to", "dist"]]
    tot = 0
    for i in range(1, len(path)):
        a, b = path[i - 1], path[i]
        d = abs(b - a)
        tot += d
        patches = [
            {"id": "ax", "set": {"cursor": num(b)}},
            {"id": "hcur", "set": {"text": f"head at {b}"}},
            {"id": "tot", "set": {"text": f"{tot_label} = {tot}"}},
            {"id": f"n{b}", "set": {"tone": "accent", "fill": "accent"}},
        ]
        if str(b) in pend:
            pend.remove(str(b))
            patches.append({"id": f"n{b}", "set": {"tone": "success", "fill": "success"}})
            patches.append({"id": "q", "set": {"items": list(pend)}})
            rows.append([str(i), str(a), str(b), str(d)])
            patches.append({"id": "tb", "set": {"rows": [list(r) for r in rows],
                                                "highlight": [[len(rows) - 1, c] for c in range(4)]}})
            cap = caps[i - 1] if caps else (
                f"Move {i}: the arm swings from {a} to {b} — |{b} − {a}| = {d} cylinders — and services the request at {b} "
                f"(green). Running total: {tot}.")
        else:
            rows.append([str(i), str(a), str(b), str(d)])
            patches.append({"id": "tb", "set": {"rows": [list(r) for r in rows],
                                                "highlight": [[len(rows) - 1, c] for c in range(4)]}})
            patches.append({"id": f"n{b}", "set": {"tone": "info"}})
            cap = caps[i - 1] if caps else (
                f"Move {i}: the sweep continues to {b} ({d} cylinders) — no request is waiting there. Running total: {tot}.")
        steps.append({"caption": cap, "patches": patches})
    for tcap, tpatches in (tail or []):
        steps.append({"caption": tcap, "patches": tpatches})
    fin = final_cap or (f"All requests are serviced, in the order {' → '.join(map(str, order))}. "
                        f"Total head movement = {tot} cylinders.")
    steps.append({"caption": fin, "patches": [
        {"id": "tot", "set": {"text": f"{tot_label} = {tot} cylinders", "tone": "success", "weight": "bold"}}]})
    assert 8 <= len(steps) <= 25, (name, len(steps))

    def build(W):
        wide = W > 400
        m = 26 if wide else 14
        ay = 92 if wide else 80
        gh = 26

        def X(c):
            return m + (W - 2 * m) * (c / maxcyl)

        ncell = max(len(queue0), 6)
        qcell = min(34 if wide else 29, (W - 2 * m) / ncell)
        els = [
            T("t", W / 2, 22 if wide else 18, title, 14 if wide else 12, anchor="middle", weight="bold"),
            T("hcur", W - m, 42 if wide else 34, f"head at {head}", 12 if wide else 11,
              anchor="end", weight="bold", tone="accent"),
            T("tot", W - m, 60 if wide else 52, f"{tot_label} = 0", 12 if wide else 11,
              anchor="end", weight="bold"),
            T("axl", m, ay - 12, "cylinders", 11, tone="muted"),
            {"id": "ax", "type": "gantt", "x": m, "y": ay, "w": W - 2 * m, "h": gh,
             "t0": 0, "t1": maxcyl, "bars": [], "cursor": num(head),
             "ticks": sorted(set(int(c) for c in order))},
        ]
        for p in pts:
            tone = "accent" if p == head else ("info" if p in served else "muted")
            els.append(ND(f"n{p}", X(p), ay + gh / 2, 8 if wide else 7, "",
                          tone=tone, fill="accent" if p == head else "none"))
        # Gantt tick labels sit below the axis; keep the queue heading clear of them.
        qy = ay + gh + 62
        els.append(T("ql", m, qy - 10, "pending queue (front → back)", 11, tone="muted"))
        els.append({"id": "q", "type": "queue", "x": m, "y": qy, "cell": num(qcell),
                    "items": [str(c) for c in queue0], "mono": True})
        ty = qy + 54
        els.append(T("tl", m, ty - 10, "arm moves", 11, tone="muted"))
        els.append(TB("tb", m, ty, (W - 2 * m) / 4, 22, [["#", "from", "to", "dist"]]))
        els.append(T("pw", m, ty + 22 * (len(rows) + 1) + 6, "", 12 if wide else 11, tone="info"))
        h = ty + 22 * (len(rows) + 1) + 30
        return {"title": title, "height": int(h), "intro": intro, "elements": els, "steps": steps}

    return responsive(build)


# ── 1. Anatomy of a moving-head disk ─────────────────────────────────────────
def anatomy():
    def build(W):
        wide = W > 400
        cx, cy = (130, 190) if wide else (105, 168)
        R = 92 if wide else 74
        els = [
            T("t", W / 2, 22 if wide else 18, "Anatomy of a moving-head disk", 14 if wide else 12,
              anchor="middle", weight="bold"),
            CI("c1", cx, cy, R),
            CI("c2", cx, cy, R * 0.66, tone="muted"),
            CI("c3", cx, cy, R * 0.33, tone="muted"),
            ND("hub", cx, cy, 7, "", tone="muted", fill="muted"),
            ND("hd", cx + R * 0.66, cy, 6, "head", tone="accent", fill="accent", size=9),
        ]
        for k in range(12):
            import math
            a = 2 * math.pi * k / 12
            els.append(LN(f"s{k}", cx + 8 * math.cos(a), cy + 8 * math.sin(a),
                          cx + R * math.cos(a), cy + R * math.sin(a), tone="muted"))
        tx = cx + R + 30 if wide else 20
        tw = W - tx - 10 if wide else W - 30
        lines = [
            ("l1", "platters: several disks stacked on one spindle"),
            ("l2", "each surface has one read-write head (the arm)"),
            ("l3", "tracks: concentric circles on each surface"),
            ("l4", "cylinder: the same-numbered track on every surface"),
            ("l5", "sectors: the pie slices of a track"),
            ("l6", "capacity = surfaces × tracks/surface"),
            ("l6b", "× sectors/track × bytes/sector"),
        ]
        ly = 60 if wide else 300
        for i, (lid, txt) in enumerate(lines):
            els.append(T(lid, tx if wide else 15, ly + i * 34 if wide else ly + i * 24,
                         txt, 12 if wide else 10, tone="ink"))
        els.append(T("sum", tx if wide else 15, (ly + 7 * 34 + 14) if wide else ly + 7 * 24 + 10,
                     "", 12 if wide else 11, weight="bold", tone="success"))
        h = (ly + 8 * 34 + 30) if wide else 560
        steps = [
            {"caption": "A hard disk is a stack of platters spinning on one spindle. Each platter is a metal or glass disc coated with magnetic material.",
             "patches": [{"id": "c1", "set": {"tone": "ink"}}]},
            {"caption": "Every surface carries its own read-write head, mounted on a shared arm: all heads move together, so they always sit on the same-numbered track.",
             "patches": [{"id": "hd", "set": {"tone": "accent", "fill": "accent"}},
                         {"id": "l2", "set": {"tone": "info"}}]},
            {"caption": "Each surface is divided into concentric circles called tracks — the data is written along these circles, not in a spiral.",
             "patches": [{"id": "c2", "set": {"tone": "ink"}}, {"id": "c3", "set": {"tone": "ink"}},
                         {"id": "l3", "set": {"tone": "info"}}]},
            {"caption": "The set of tracks at the same radius on all surfaces is one cylinder. Moving the arm changes cylinder; the disk is addressed by (cylinder, head/surface, sector).",
             "patches": [{"id": "l4", "set": {"tone": "info"}}]},
            {"caption": "Each track is split into sectors (the pie slices shown) — the smallest unit the disk can read or write.",
             "patches": [{"id": f"s{k}", "set": {"tone": "ink"}} for k in range(6)]},
            {"caption": "The remaining sector boundaries complete the track: a track holds a fixed number of sectors of fixed size (e.g. 512 bytes each).",
             "patches": [{"id": f"s{k}", "set": {"tone": "ink"}} for k in range(6, 12)] +
                        [{"id": "l5", "set": {"tone": "info"}}]},
            {"caption": "So the raw capacity is surfaces × tracks per surface × sectors per track × bytes per sector — formatting overhead (headers, gaps) reduces the usable part.",
             "patches": [{"id": "l6", "set": {"tone": "info", "weight": "bold"}},
                         {"id": "l6b", "set": {"tone": "info", "weight": "bold"}}]},
            {"caption": "Example: 8 surfaces, 400 tracks per surface, 20 sectors of 4000 B with 96 B overhead gives 8 × 400 × 20 × 3904 = 249,856,000 usable bytes.",
             "patches": [{"id": "sum", "set": {"text": "8 × 400 × 20 × 3904 = 249,856,000 bytes"}}]},
        ]
        return {"title": "Anatomy of a moving-head disk", "height": int(h),
                "intro": "A platter with three tracks drawn; the arm's head rides one track. Watch the parts appear, then the capacity formula.",
                "elements": els, "steps": steps}
    return responsive(build)


# ── 2. Disk access time: seek + rotational latency + transfer ────────────────
def access():
    seek, rpm, spt, sbytes = 4, 10000, 600, 512
    lat = F.avg_rotational_latency_ms(rpm)
    tr = F.transfer_time_ms(1 * sbytes, rpm, spt, sbytes)
    tot1 = F.disk_access_time_ms(seek, rpm, 1 * sbytes, spt, sbytes)
    # fixed bar widths (same in both layouts): proportional to the times, min visible
    w_sk, w_rt, w_tr = 150, 112, 8

    def build(W):
        wide = W > 400
        m = 20 if wide else 12
        y0 = 84
        els = [
            T("t", W / 2, 22 if wide else 18, "Disk access time = seek + rotation + transfer", 14 if wide else 12,
              anchor="middle", weight="bold"),
            T("f", m, 52 if wide else 44, "access time = seek time + rotational latency", 13, tone="info"),
            T("fb", m, 70 if wide else 62, "+ transfer time", 13, tone="info"),
            T("sk_l", m, y0 + 14, "seek", 12, tone="muted"),
            B("sk", m + 64, y0, 6, 20, "", tone="muted"),
            T("skv", m + 64 + w_sk + 8, y0 + 14, "4 ms", 12, tone="warning"),
            T("rt_l", m, y0 + 44, "rotation", 12, tone="muted"),
            B("rt", m + 64, y0 + 30, 6, 20, "", tone="muted"),
            T("rtv", m + 64 + w_rt + 8, y0 + 44, "3 ms", 12, tone="info"),
            T("tr_l", m, y0 + 74, "transfer", 12, tone="muted"),
            B("tr", m + 64, y0 + 60, 6, 20, "", tone="muted"),
            T("trv", m + 64 + w_tr + 8, y0 + 74, "0.01 ms", 12, tone="success"),
            T("tot", m, y0 + 104, "", 13, weight="bold"),
            T("n2", m, y0 + 132, "", 12, tone="muted"),
            T("n2b", m, y0 + 152, "", 13, tone="muted"),
        ]
        steps = [
            {"caption": "To read one 512-byte sector: first the arm must move to the right track — the seek time, here 4 ms. This is the only part the scheduling algorithms can reduce.",
             "patches": [{"id": "sk", "set": {"w": w_sk, "tone": "warning", "fill": "warning"}}]},
            {"caption": "At 10,000 rpm one revolution takes 6 ms, so on average the wanted sector is half a turn away: average rotational latency = 3 ms.",
             "patches": [{"id": "rt", "set": {"w": w_rt, "tone": "info", "fill": "info"}}]},
            {"caption": "Once the head is over the sector, the bits stream past: 600 sectors per 6 ms means one 512-byte sector passes in 0.01 ms — the transfer time.",
             "patches": [{"id": "tr", "set": {"w": w_tr, "tone": "success", "fill": "success"}}]},
            {"caption": "One sector access therefore costs 4 + 3 + 0.01 = 7.01 ms, dominated by seek and rotation — which is why the arm's path matters far more than raw streaming speed.",
             "patches": [{"id": "tot", "set": {"text": f"one sector: 4 + 3 + 0.01 = {F.fmt(tot1)} ms", "tone": "accent", "weight": "bold"}}]},
            {"caption": "GATE 2015-1-cs-48 scales this up: 2000 sectors, each needing its own seek (4 ms) and average latency (3 ms).",
             "patches": [{"id": "n2", "set": {"text": "2000 × (4 ms seek + 3 ms latency)"}},
                         {"id": "n2b", "set": {"text": "+ transfer of 2000 × 512 B"}}]},
            {"caption": "The seek part is 2000 × 4 = 8000 ms and the latency part 2000 × 3 = 6000 ms.",
             "patches": [{"id": "n2", "set": {"text": "seek total 8000 ms;"}},
                         {"id": "n2b", "set": {"text": "latency total 6000 ms"}}]},
            {"caption": "The disk streams 600 × 512 B per 6 ms = 51,200 B/ms, so 2000 sectors = 1,024,000 B take only 20 ms to transfer.",
             "patches": [{"id": "n2", "set": {"text": "transfer = 1,024,000 B / 51,200 B/ms"}},
                         {"id": "n2b", "set": {"text": "= 20 ms"}}]},
            {"caption": "Total = 8000 + 6000 + 20 = 14,020 ms — seek and rotation are 99.9% of the time; transfer is almost free. That is the GATE 2015 answer.",
             "patches": [{"id": "tot", "set": {"text": "total = 8000 + 6000 + 20 = 14020 ms", "tone": "success", "weight": "bold"}},
                         {"id": "n2", "set": {"text": "answer: 14020 ms", "tone": "success"}},
                         {"id": "n2b", "set": {"text": ""}}]},
        ]
        return {"title": "Disk access time", "height": int(y0 + 182),
                "intro": "One sector read broken into its three time parts: seek (4 ms), average rotation (3 ms), transfer (0.01 ms).",
                "elements": els, "steps": steps}
    return responsive(build)


# ── 3. CHS addressing ────────────────────────────────────────────────────────
def chs():
    t, s = 4, 8
    givens = [["given", "value"],
              ["tracks/cyl t", "4"],
              ["sectors/track s", "8"],
              ["start (c₀,t₀,s₀)", "(2,1,3)"]]
    work = [["step", "result"],
            ["N₀=(c₀·t+t₀)·s+s₀", "75"],
            ["N = N₀ + 10", "85"],
            ["c = 85 ÷ 32", "2"],
            ["85 mod 32", "21"],
            ["track = 21 ÷ 8", "2"],
            ["sector = 21 mod 8", "5"],
            ["record 10 at", "(2,2,5)"]]
    caps = [
        "A disk is addressed by cylinder, track (head) and sector. Blocks are numbered linearly: cylinder by cylinder, then track, then sector within the track.",
        "The file starts at (c₀, t₀, s₀) = (2, 1, 3), whose linear block number is N₀ = (c₀·t + t₀)·s + s₀ = (2·4 + 1)·8 + 3 = 75.",
        "Record n (with record length = sector length) sits n blocks after the start: N = 75 + 10 = 85.",
        "To go back from N to (c, track, sector): divide by the sectors per cylinder, t·s = 32. The quotient is the cylinder: 85 ÷ 32 = 2.",
        "The remainder 21 is the offset inside cylinder 2.",
        "Divide the remainder by the sectors per track: 21 ÷ 8 = 2 — that is the track.",
        "The final remainder, 21 mod 8 = 5, is the sector.",
        "So record 10 of the file lives at cylinder 2, track 2, sector 5 — the formula GATE 1998-b-77-b asks for.",
    ]
    notes = ["", "N₀ = 75", "N = 85", "c = 2", "rem = 21", "track = 2", "sector = 5", "(2, 2, 5)"]
    return walk("CHS addressing: linear block ↔ (cylinder, track, sector)",
                "Blocks on a disk are numbered 0, 1, 2, … cylinder by cylinder. This scene converts a linear block number to (cylinder, track, sector) and back.",
                givens, work, caps, notes)


# ── 4-9. The six scheduling algorithms on one teaching example ───────────────
TEACH = {"head": 65, "queue": [98, 12, 41, 130, 76, 22, 165, 53], "ncyl": 200}


def _algo_scenes():
    h, q, n = TEACH["head"], TEACH["queue"], TEACH["ncyl"]
    fc = F.fcfs(h, q)
    ss = F.sstf(h, q)
    sc = F.scan(h, q, n, up=True)
    cs = F.cscan(h, q, n, up=True)
    lk = F.look(h, q, up=True)
    cl = F.clook(h, q, up=True)

    def mk(name, title, intro, r, caps=None, final_cap=None, tail=None):
        return arm_scene(name, title, intro, h, r["path"], r["order"], q, n,
                         caps=caps, final_cap=final_cap, tail=tail)

    return {
        "os-disk-scheduling-fcfs": mk(
            "os-disk-scheduling-fcfs", "FCFS: serve the queue in arrival order",
            "Head at 65, pending queue 98, 12, 41, 130, 76, 22, 165, 53 on cylinders 0–199. FCFS serves them exactly in queue order — watch the arm zigzag.",
            fc,
            final_cap=f"FCFS services {fc['order']} in queue order; total head movement = {fc['total']} cylinders. No lookahead — hence the zigzag."),
        "os-disk-scheduling-sstf": mk(
            "os-disk-scheduling-sstf", "SSTF: always the nearest pending request",
            "Same queue, head at 65. SSTF always picks the pending cylinder nearest the head — watch the arm take the short hops first.",
            ss,
            final_cap=f"SSTF order {ss['order']}; total head movement = {ss['total']} cylinders — far less than FCFS's {fc['total']}, at the price of possible starvation."),
        "os-disk-scheduling-scan": mk(
            "os-disk-scheduling-scan", "SCAN (elevator): sweep to the disk end and back",
            "Head at 65 moving up. SCAN services everything on the way to cylinder 199, then reverses and services the rest on the way down.",
            sc,
            final_cap=f"SCAN: up to 199 servicing {sc['order'][:5]}…, then back down; total head movement = {sc['total']} cylinders. Everyone is served within one full sweep."),
        "os-disk-scheduling-cscan": mk(
            "os-disk-scheduling-cscan", "C-SCAN: sweep one way, jump back, sweep again",
            "Head at 65 moving up. C-SCAN services on the way to 199, jumps (counted) to cylinder 0, and sweeps up again servicing the rest.",
            cs,
            final_cap=f"C-SCAN: one direction only; the return jump 199 → 0 counts in the movement. Total = {cs['total']} cylinders — more than SCAN here, but wait times are more uniform."),
        "os-disk-scheduling-look": mk(
            "os-disk-scheduling-look", "LOOK: reverse at the last request, not the disk end",
            "Head at 65 moving up. LOOK is SCAN without the empty sweep: the arm reverses at cylinder 165, the last request in that direction.",
            lk,
            final_cap=f"LOOK: the arm never travels past the last request (165 up, then down to 12). Total = {lk['total']} cylinders — SCAN's {sc['total']} minus the two empty end runs."),
        "os-disk-scheduling-clook": mk(
            "os-disk-scheduling-clook", "C-LOOK: jump to the lowest request, not to 0",
            "Head at 65 moving up. C-LOOK services up to 165, then jumps straight to the lowest pending request (12) and sweeps up again.",
            cl,
            final_cap=f"C-LOOK: total = {cl['total']} cylinders. The jump goes 165 → 12 (the extreme requests), not to the physical end 0."),
    }


# ── 10. Comparison chart on the teaching example ─────────────────────────────
def compare():
    h, q, n = TEACH["head"], TEACH["queue"], TEACH["ncyl"]
    algos = [("FCFS", F.fcfs(h, q)), ("SSTF", F.sstf(h, q)), ("SCAN", F.scan(h, q, n)),
             ("C-SCAN", F.cscan(h, q, n)), ("LOOK", F.look(h, q)), ("C-LOOK", F.clook(h, q))]

    def build(W):
        wide = W > 400
        m = 20 if wide else 12
        bars0 = []
        els = [
            T("t", W / 2, 22 if wide else 18, "Total head movement: all six algorithms, same queue",
              14 if wide else 12, anchor="middle", weight="bold"),
            T("sub", W / 2, 42 if wide else 36, f"head at {h}, queue {' '.join(map(str, q[:4]))}",
              13, anchor="middle", tone="muted"),
            T("subq", W / 2, 60 if wide else 54, f"{' '.join(map(str, q[4:]))}, cylinders 0–{n - 1}",
              13, anchor="middle", tone="muted"),
            CH("c", m, 76 if wide else 80, W - 2 * m, 240 if wide else 200,
               [(nm, 0) for nm, _ in algos],
               maxv=max(r["total"] for _, r in algos) * 1.15, unit=" cyl", label="total head movement (cylinders)"),
            T("note", W / 2, (76 + 240 + 44) if wide else (80 + 200 + 40), "", 12 if wide else 11,
              anchor="middle"),
        ]
        steps = [{"caption": "The same queue and head position are run under all six algorithms; each bar is one algorithm's total head movement in cylinders.",
                  "patches": [{"id": "note", "set": {"text": "six algorithms, one queue"}}]}]
        bars = []
        for i, (nm, r) in enumerate(algos):
            bars = bars + [(nm, r["total"], "accent" if nm in ("LOOK", "SSTF") else "ink")]
            steps.append({"caption": f"{nm}: order {' → '.join(map(str, r['order']))}; total head movement = {r['total']} cylinders.",
                          "patches": [{"id": "c", "set": {"bars": [{"label": b[0], "value": b[1], "tone": b[2]} for b in bars]}},
                                      {"id": "note", "set": {"text": f"{nm}: {r['total']} cylinders"}}]})
        steps.append({"caption": f"On this queue LOOK is shortest ({F.look(h, q)['total']}), then SSTF ({F.sstf(h, q)['total']}); FCFS is worst ({F.fcfs(h, q)['total']}). SSTF is not always optimal — but it is never far off, and LOOK/C-LOOK avoid the empty end sweeps.",
                      "patches": [{"id": "note", "set": {"text": "LOOK and SSTF win here; FCFS zigzags worst", "tone": "success", "weight": "bold"}}]})
        assert 8 <= len(steps) <= 25
        return {"title": "Comparing the six algorithms", "height": int((76 + 240 + 70) if wide else (80 + 200 + 66)),
                "intro": "One request queue, six algorithms: bars grow one algorithm at a time with its total head movement.",
                "elements": els, "steps": steps}
    return responsive(build)


# ── 11. SSTF starvation ──────────────────────────────────────────────────────
def starve():
    r = F.sstf_with_arrival(50, [60, 90, 100], (1, [55]))
    caps = [
        "Head at 50; pending 60, 90, 100. SSTF picks the nearest: 60 (10 cylinders).",
        "Just after 60 is serviced, a NEW request arrives at 55 — only 5 cylinders away, nearer than 90. SSTF must turn back.",
        "90 and 100 keep waiting while close requests arrive: from 55 the nearest pending is 90 (35).",
        "Then 100 (10). Total movement is small, but the wait for far requests is unbounded in principle.",
    ]
    tail = [
        ("This is SSTF starvation: a steady stream of requests near the head can keep 90 and 100 waiting indefinitely. Total here is only 110 cylinders.",
         [{"id": "pw", "set": {"text": "starvation: far requests wait unboundedly"}}]),
        ("SCAN and LOOK fix the wait: every request is served within one sweep of the arm, so the maximum wait is bounded.",
         [{"id": "pw", "set": {"text": "SCAN/LOOK bound the wait to one sweep", "tone": "success"}}]),
        ("FCFS would have served 60, 90, 100 in order (no starvation, but 50→60→90→100 = 100 cylinders of zigzag-free travel — the trade-off is fairness vs movement).",
         [{"id": "pw", "set": {"text": "trade-off: SSTF saves movement, risks starvation"}}]),
    ]
    return arm_scene(
        "os-disk-scheduling-starve", "SSTF starvation: new close requests keep winning",
        "Head at 50 with requests 60, 90, 100. After 60 is served a new request at 55 arrives — watch SSTF turn back and leave 90 and 100 waiting.",
        50, r["path"], r["order"], [60, 90, 100], 100,
        caps=caps, tail=tail,
        final_cap=f"SSTF total = {r['total']} cylinders — shortest, but a steady stream of nearby requests can starve the far ones forever. SCAN/LOOK bound the wait.")


# ── 12-25. PYQ walkthroughs ──────────────────────────────────────────────────
def pyq1993():
    p = F.pyq1993()
    givens = [["given", "value"],
              ["tracks per surface", "200"],
              ["rotation speed", "2400 rpm"],
              ["track capacity", "62,500 bits"]]
    work = [["step", "result"],
            ["2400 ÷ 60", "40 rev/s"],
            ["60,000 ÷ 2400", "25 ms"],
            ["P = half rev", "12.5 ms"],
            ["62,500 × 40", "2.5e6 bits/s"],
            ["answer P, Q", "12.5 ms, 2.5e6"]]
    caps = [
        "GATE 1993: a disk spins at 2400 rpm with 62,500 bits per track. Find the average latency P and the transfer rate Q.",
        "2400 rpm is 2400 ÷ 60 = 40 revolutions per second.",
        "One revolution takes 60,000 ÷ 2400 = 25 ms.",
        "On average the wanted sector is half a revolution away, so P = 25 ÷ 2 = 12.5 ms.",
        "Every revolution brings the whole track past the head: 62,500 bits × 40 rev/s = 2,500,000 bits/s.",
        "So Q = 2.5 × 10⁶ bits/s — the transfer rate depends only on the track capacity and the rotation speed.",
        "P = 12.5 ms, Q = 2.5 × 10⁶ bits/s: latency is half a revolution, rate is track bits × revolutions per second.",
        "Note the pattern for every GATE disk-timing question: revolution time = 60,000/rpm ms; average latency = half of it; transfer rate = track capacity × rpm/60.",
    ]
    notes = ["40 rev/s", "25 ms", "P = 12.5 ms", "Q = 2.5e6 bits/s", "P = 12.5, Q = 2.5e6", "rev=60000/rpm", "lat = rev/2", "rate = track × rpm/60"]
    return walk("PYQ 1993: average latency and transfer rate",
                "Given 2400 rpm and 62,500 bits per track, compute the average rotational latency P in ms and the data transfer rate Q in bits/s.",
                givens, work, caps, notes)


def pyq1995b():
    p = F.pyq1995_62()
    givens = [["given", "value"],
              ["surfaces", "8"],
              ["outer/inner diam", "12/4 cm"],
              ["inter-track", "0.1 mm"],
              ["sectors per track", "20"],
              ["sector/overhead", "4000/96 B"],
              ["rotation (b)", "3600 rpm"]]
    work = [["step", "result"],
            ["(12−4)/2 = 40 mm", "40 mm"],
            ["tracks = 40 ÷ 0.1", "400"],
            ["8·400·20·4000", "256,000,000 B"],
            ["4000 − 96", "3904 B"],
            ["formatted cap.", "249,856,000 B"],
            ["rev/s = 3600 ÷ 60", "60 rev/s"],
            ["20·3904·60", "4,684,800 B/s"]]
    caps = [
        "GATE 1995-b-62: 8 surfaces, 12 cm outer and 4 cm inner diameter, 0.1 mm between tracks, 20 sectors of 4000 B with 96 B formatting overhead per sector.",
        "The usable radial span is (12 − 4) ÷ 2 = 4 cm = 40 mm.",
        "At 0.1 mm per track that gives 40 ÷ 0.1 = 400 tracks per surface.",
        "Unformatted capacity: 8 surfaces × 400 tracks × 20 sectors × 4000 B = 256,000,000 bytes.",
        "Formatting takes 96 bytes of every 4000-byte sector, leaving 3904 usable bytes per sector.",
        "Formatted capacity: 8 × 400 × 20 × 3904 = 249,856,000 bytes.",
        "At 3600 rpm the disk makes 60 revolutions per second.",
        "Each revolution delivers one formatted track: 20 × 3904 = 78,080 bytes, so the effective transfer rate is 78,080 × 60 = 4,684,800 bytes/s.",
    ]
    notes = ["40 mm", "400 tracks", "256,000,000 B", "3904 B", "249,856,000 B", "60 rev/s", "4,684,800 B/s", "rate = 78,080 × 60"]
    return walk("PYQ 1995-b-62: capacity and effective transfer rate",
                "Compute the unformatted and formatted capacity of the disk, then the effective data transfer rate at 3600 rpm (bytes of user data per second).",
                givens, work, caps, notes)


def pyq1998f():
    p = F.pyq1998_69()
    givens = [["given", "value"],
              ["rotation", "300 RPM"],
              ["sectors per track", "8"],
              ["sides", "2"],
              ["track-to-track step", "8 ms"],
              ["first sector", "3 on track 10"],
              ["sectors to read", "35"]]
    work = [["step", "result"],
            ["60,000 ÷ 300", "200 ms"],
            ["avg latency = 200 ÷ 2", "100 ms"],
            ["200 ÷ 8 per sector", "25 ms"],
            ["track 10 side 0", "6 sectors"],
            ["track 10 side 1", "8 sectors"],
            ["track 11 both sides", "16 sectors"],
            ["track 12 side 0", "5 sectors"],
            ["steps 10→11→12", "16 ms"],
            ["100+35·25+16", "991 ms"]]
    caps = [
        "GATE 1998-b-69: a 2-sided floppy at 300 RPM, 8 sectors per track, 8 ms per track step; read 35 sectors starting at sector 3 of track 10.",
        "One revolution takes 200 ms, so the average wait for sector 3 to come round is 100 ms.",
        "Each sector takes 200 ÷ 8 = 25 ms to pass under the head.",
        "From sector 3, side 0 of track 10 still holds sectors 3…8: 6 sectors.",
        "Switching to side 1 of the same track is electronic (free): 8 more sectors.",
        "Track 11 contributes both sides: 16 sectors. 6 + 8 + 16 = 30 so far.",
        "The remaining 5 sectors come from side 0 of track 12 — two track-to-track steps were needed (10→11 and 11→12).",
        "The steps cost 2 × 8 = 16 ms.",
        "Total = 100 + 35 × 25 + 16 = 991 ms: latency plus one sector-time per sector plus the track steps.",
    ]
    notes = ["200 ms", "100 ms", "25 ms", "6", "8", "16", "5", "16 ms", "991 ms"]
    return walk("PYQ 1998-b-69: reading 35 sectors on a floppy",
                "Total time to read 35 sectors starting at sector 3 of track 10 on a 300 RPM two-sided floppy with 8 sectors per track and 8 ms per track step.",
                givens, work, caps, notes)


def pyq2001b():
    p = F.pyq2001_56()
    givens = [["given", "value"],
              ["surfaces", "20"],
              ["tracks per surface", "1000"],
              ["sectors per track", "16"],
              ["data per sector", "1 KB"],
              ["rotation", "3000 rpm"]]
    work = [["step", "result"],
            ["tracks = 20 × 1000", "20,000"],
            ["20,000 × 16", "320,000"],
            ["320,000 KiB", "312.5 MiB"],
            ["× 1024 bytes", "327,680,000 B"],
            ["rev/s = 3000 ÷ 60", "50 rev/s"],
            ["per revolution", "16 KiB"],
            ["16 KiB × 50", "800 KiB/s"]]
    caps = [
        "GATE 2001-b-56: 20 surfaces, 1000 tracks per surface, 16 sectors of 1 KB, 3000 rpm. Find the total capacity.",
        "20 surfaces × 1000 tracks = 20,000 tracks in the pack.",
        "Each track has 16 sectors, so the disk holds 320,000 sectors.",
        "At 1 KiB per sector the capacity is 320,000 KiB.",
        "In bytes that is 320,000 × 1024 = 327,680,000 bytes.",
        "That is 312.5 MiB — GATE's option '320000 KB (≈ 312.5 MB)'.",
        "3000 rpm is 50 revolutions per second.",
        "One revolution brings one track — 16 KiB — past the head, so the transfer rate is 16 × 50 = 800 KiB/s (819,200 B/s).",
    ]
    notes = ["20,000", "320,000", "320,000 KiB", "327,680,000 B", "312.5 MiB", "50 rev/s", "800 KiB/s", "= 819,200 B/s"]
    return walk("PYQ 2001-b-56: capacity and transfer rate",
                "Total capacity of a 20-surface, 1000-track, 16-sector, 1 KiB-sector disk, and its data transfer rate at 3000 rpm.",
                givens, work, caps, notes)


def pyq15acc():
    p = F.pyq2015_48()
    givens = [["given", "value"],
              ["seek time", "4 ms per access"],
              ["rotation", "10,000 rpm"],
              ["sectors per track", "600"],
              ["sector size", "512 B"],
              ["file", "2000 sectors"],
              ["every access needs a seek", "yes"]]
    work = [["step", "result"],
            ["60,000 ÷ 10,000", "6 ms"],
            ["6 ÷ 2", "3 ms"],
            ["2000 × 4 ms", "8000 ms"],
            ["2000 × 3 ms", "6000 ms"],
            ["600·512/6", "51,200 B/ms"],
            ["1,024,000 ÷ 51,200", "20 ms"],
            ["8000+6000+20", "14,020 ms"]]
    caps = [
        "GATE 2015-1-cs-48: seek 4 ms, 10,000 rpm, 600 sectors of 512 B per track, a 2000-sector file, every sector access needs a seek, average latency is half a revolution.",
        "One revolution takes 60,000 ÷ 10,000 = 6 ms.",
        "Average rotational latency per access is half of that: 3 ms.",
        "Every one of the 2000 sector reads pays the 4 ms seek: 8000 ms in total.",
        "And every read also waits an average 3 ms for its sector: 6000 ms in total.",
        "While the head is on a track the disk streams 600 × 512 = 307,200 bytes per 6 ms, i.e. 51,200 bytes per ms.",
        "Reading all 2000 sectors (1,024,000 bytes) takes 1,024,000 ÷ 51,200 = 20 ms of pure transfer.",
        "Total = 8000 + 6000 + 20 = 14,020 ms — the answer. Seek and rotation dominate; transfer is negligible.",
    ]
    notes = ["6 ms", "3 ms", "8000 ms", "6000 ms", "51,200 B/ms", "20 ms", "14,020 ms", "answer 14020"]
    return walk("PYQ 2015-1-cs-48: total time to read a 2000-sector file",
                "Disk pack: 4 ms seek, 10,000 rpm, 600 sectors of 512 B per track; a 2000-sector file where every sector access necessitates a seek.",
                givens, work, caps, notes)


def pyq1995():
    p = F.pyq1995_68()
    givens = [["given", "value"],
              ["head", "55"],
              ["queue (FIFO)", "10,70,75,23,65"],
              ["disk", "0–99"]]
    work = [["step", "result"],
            ["FCFS path 55→10→…→65", "204 tracks"],
            ["FCFS: 45+60+5+52+42", "204"],
            ["SSTF: 65,70,75,23,10", "85 tracks"],
            ["SSTF: 10+5+5+52+13", "85"],
            ["answer: SSTF less", "204 vs 85"]]
    caps = [
        "GATE 1995-b-68: head at 55, queue 10, 70, 75, 23, 65. Compare FCFS and SSTF by total head movement.",
        "FCFS serves in arrival order: 55 → 10 → 70 → 75 → 23 → 65.",
        "FCFS distances: |55−10| + |10−70| + |70−75| + |75−23| + |23−65| = 45 + 60 + 5 + 52 + 42 = 204 tracks.",
        "SSTF always takes the nearest: from 55 the nearest is 65, then 70, then 75, then 23, then 10.",
        "SSTF distances: 10 + 5 + 5 + 52 + 13.",
        "SSTF total = 85 tracks.",
        "SSTF (85) needs far less movement than FCFS (204) — that is why real disks use seek-minimising policies.",
        "Method for any such question: write the arm path, sum |Δ| between consecutive positions. Never average the request distances.",
    ]
    notes = ["204", "204 tracks", "65,70,75,23,10", "85", "85 tracks", "SSTF 85 < 204", "total = Σ|Δ|", "answer: SSTF"]
    return walk("PYQ 1995-b-68: FCFS vs SSTF head movement",
                "Head at track 55, FIFO queue 10, 70, 75, 23, 65 on a 100-track disk: total head movement under FCFS and under SSTF.",
                givens, work, caps, notes)


def pyq2009():
    p = F.pyq2009()
    r = F.sstf(50, [4, 34, 10, 7, 19, 73, 2, 15, 6, 20])
    caps = [f"Move {i + 1}: {a} → {b} ({d} cyl) — service {b}." for i, (a, b, d) in enumerate(
        zip(r["path"], r["path"][1:], [abs(y - x) for x, y in zip(r["path"], r["path"][1:])]))]
    caps[-1] = (f"Last move: {r['path'][-2]} → {r['path'][-1]}. SSTF total = {r['total']} cylinders at 1 ms per cylinder = "
                f"{p['ms']} ms — option B (119 ms).")
    return arm_scene("os-disk-scheduling-pyq2009", "PYQ 2009: SSTF time in ms",
                     "Head at cylinder 50, queue 4, 34, 10, 7, 19, 73, 2, 15, 6, 20 on 100 cylinders, 1 ms per cylinder. SSTF total × 1 ms = the answer.",
                     50, r["path"], r["order"], [4, 34, 10, 7, 19, 73, 2, 15, 6, 20], 100,
                     caps=caps, tot_label="total (ms at 1 ms/cyl)",
                     final_cap=f"SSTF order {' → '.join(map(str, r['order']))}; total {r['total']} cylinders = {r['total']} ms at 1 ms per cylinder → 119 ms (option B).")


def pyq2014():
    r = F.sstf(100, [30, 85, 90, 100, 105, 110, 135, 145])
    caps = []
    for i in range(1, len(r["path"])):
        a, b = r["path"][i - 1], r["path"][i]
        extra = " — this is the 4th service, so 90 is serviced after 3 requests" if b == 90 else ""
        caps.append(f"{a} → {b} ({abs(b - a)} cyl), service {b}.{extra}")
    caps[-1] = f"Order {' → '.join(map(str, r['order']))}: cylinder 90 is serviced 4th, i.e. after 3 requests — the answer is 3."
    return arm_scene("os-disk-scheduling-pyq2014", "PYQ 2014: when is cylinder 90 serviced?",
                     "Head at 100, queue 30, 85, 90, 100, 105, 110, 135, 145 on 0–200, SSTF. How many requests are serviced before 90?",
                     100, r["path"], r["order"], [30, 85, 90, 100, 105, 110, 135, 145], 200,
                     caps=caps,
                     final_cap="SSTF order: 100, 105, 110, 90, 85, 135, 145, 30 — 90 is serviced after 3 requests. Answer: 3.")


def pyq2015():
    s = F.sstf(50, F.RUNNING["queue"])
    sc = F.scan(50, F.RUNNING["queue"], 100, up=True, sweep_end=100)

    def build(W):
        wide = W > 400
        m = 26 if wide else 14

        def X(c, w_):
            return m + (w_ - 2 * m) * (c / 100)

        els = [T("t", W / 2, 22 if wide else 18, "PYQ 2015: SSTF vs SCAN, extra distance",
                 14 if wide else 12, anchor="middle", weight="bold"),
               T("la", m, 56 if wide else 48, "SSTF", 12 if wide else 11, weight="bold", tone="accent"),
               T("lb", m, 156 if wide else 138, "SCAN (towards 100)", 12 if wide else 11, weight="bold", tone="info"),
               T("na", W - m, 56 if wide else 48, "total = 0", 12, anchor="end", weight="bold"),
               T("nb", W - m, 156 if wide else 138, "total = 0", 12, anchor="end", weight="bold")]
        for tag, r, y in (("a", s, 66), ("b", sc, 166)):
            els.append({"id": f"ax{tag}", "type": "gantt", "x": m, "y": y, "w": W - 2 * m, "h": 24,
                        "t0": 0, "t1": 100, "bars": [], "cursor": num(50),
                        "ticks": sorted(set(int(c) for c in r["order"]))})
            for p in dict.fromkeys([50] + r["path"]):
                els.append(ND(f"n{tag}{p}", X(p, W), y + 12, 7 if wide else 6, "",
                              tone="accent" if p == 50 else "info", fill="accent" if p == 50 else "none"))
        els.append(T("note", W / 2, 244, "", 12 if wide else 11, anchor="middle"))
        h = 274
        steps = []
        ta = tb = 0
        pa = list(s["path"])
        pb = list(sc["path"])
        for i in range(max(len(pa), len(pb))):
            patches = []
            cap = []
            if i < len(pa):
                a, b = pa[i - 1] if i else 50, pa[i] if i else pa[0]
                if i:
                    ta += abs(pa[i] - pa[i - 1])
                b = pa[i]
                patches += [{"id": "axa", "set": {"cursor": num(b)}},
                            {"id": f"na", "set": {"text": f"total = {s['total'] if i == len(pa)-1 else ta}"}},
                            {"id": f"na{tag if False else ''}", "set": {}}]
                patches = [p for p in patches if p["id"]]
                patches += [{"id": f"n{'a'}{b}", "set": {"tone": "success", "fill": "success"}}]
                cap.append(f"SSTF {b}")
            if i < len(pb):
                b = pb[i]
                if i:
                    tb += abs(pb[i] - pb[i - 1])
                patches += [{"id": "axb", "set": {"cursor": num(b)}},
                            {"id": "nb", "set": {"text": f"total = {tb}"}},
                            {"id": f"nb{b}", "set": {"tone": "success", "fill": "success"}}]
                cap.append(f"SCAN {b}")
            note = f"SSTF {ta} · SCAN {tb}"
            patches.append({"id": "note", "set": {"text": note}})
            steps.append({"caption": f"Step {i + 1}: {' and '.join(cap)}. SSTF running total {ta}, SCAN running total {tb}.",
                          "patches": patches})
        steps.append({"caption": f"SSTF total = {s['total']} (order {' → '.join(map(str, s['order']))}); SCAN sweeps 50 → 100 → 10 = {sc['total']}. Extra distance = {sc['total']} − {s['total']} = 10 tracks — the answer.",
                      "patches": [{"id": "note", "set": {"text": f"SCAN − SSTF = {sc['total']} − {s['total']} = 10 tracks", "tone": "success", "weight": "bold"}}]})
        assert 8 <= len(steps) <= 25
        return {"title": "PYQ 2015-1-cs-30: SSTF vs SCAN", "height": int(h),
                "intro": "Same queue (45, 20, 90, 10, 50, 60, 80, 25, 70), head at 50: SSTF on top, SCAN sweeping towards 100 below. The extra distance is the answer.",
                "elements": els, "steps": steps}
    return responsive(build)


def pyq2016():
    r = F.clook(63, [47, 38, 121, 191, 87, 11, 92, 10], up=True)
    caps = []
    for i in range(1, len(r["path"])):
        a, b = r["path"][i - 1], r["path"][i]
        if b == 10:
            caps.append(f"{a} → {b}: the big return jump (181 cylinders) to the lowest request — C-LOOK jumps to a REQUEST, not to cylinder 0.")
        else:
            caps.append(f"{a} → {b} ({abs(b - a)} cyl), service {b}.")
    caps[-1] = (f"Total = 128 (63→191) + 181 (jump 191→10) + 37 (10→47) = {r['total']} cylinders — the answer.")
    return arm_scene("os-disk-scheduling-pyq2016", "PYQ 2016: C-LOOK total head movement",
                     "C-LOOK from cylinder 63 (moving up) over 47, 38, 121, 191, 87, 11, 92, 10 on 0–199. Total head movement?",
                     63, r["path"], r["order"], [47, 38, 121, 191, 87, 11, 92, 10], 200,
                     caps=caps,
                     final_cap=f"C-LOOK: 63→191 (128), jump 191→10 (181), 10→47 (37). Total = {r['total']} cylinders. Answer: 346.")


def pyq2018():
    r = F.sstf(80, [72, 134, 20, 86, 116, 16])
    rev = 3
    tail = [
        ("Movement so far is 200 cylinders. Power for movement: 200 ÷ 100 × 20 mW = 40 mW.",
         [{"id": "pw", "set": {"text": "movement 200 cyl → 200/100 × 20 = 40 mW"}}]),
        ("The path 80→86→72→116→134→20→16 reverses direction 3 times (at 86, 116 and 134): 3 × 15 mW = 45 mW.",
         [{"id": "pw", "set": {"text": "reversals 3 → 3 × 15 = 45 mW"}}]),
        ("Total power = 40 + 45 = 85 mW — the answer. (Rotational latency and head switching cost nothing here.)",
         [{"id": "pw", "set": {"text": "total = 40 + 45 = 85 mW", "tone": "success", "weight": "bold"}}]),
    ]
    return arm_scene("os-disk-scheduling-pyq2018", "PYQ 2018: SSTF power consumption",
                     "SSTF from cylinder 80 over 72, 134, 20, 86, 116, 16. 20 mW per 100 cylinders moved, 15 mW per direction reversal. Total power?",
                     80, r["path"], r["order"], [72, 134, 20, 86, 116, 16], 200,
                     tail=tail,
                     final_cap=f"SSTF order {' → '.join(map(str, r['order']))}: movement {r['total']} cylinders, {rev} reversals → 40 + 45 = 85 mW. Answer: 85.")


def pyq2020():
    r = F.sstf(100, [155, 85, 110, 30, 115])
    tail = [
        ("Statement A: T (115) is serviced before P (155)? Order is 110, 115, 85, 30, 155 → TRUE.",
         [{"id": "pw", "set": {"text": "A: T before P — TRUE"}}]),
        ("Statement B: Q (85) is serviced after S (30) but before T? Actually 85 is serviced BEFORE 30 → FALSE.",
         [{"id": "pw", "set": {"text": "B: Q after S but before T — FALSE", "tone": "danger", "weight": "bold"}}]),
        ("Statement C: between Q (85) and P (155) the head reverses — 85 → 30 → 155, yes, one reversal in between → TRUE.",
         [{"id": "pw", "set": {"text": "C: reversal between Q and P — TRUE"}}]),
        ("Statement D: R (110) is serviced before P (155)? 110 first → TRUE. So B is the only FALSE statement — option B.",
         [{"id": "pw", "set": {"text": "D: R before P — TRUE; answer: B", "tone": "success", "weight": "bold"}}]),
    ]
    return arm_scene("os-disk-scheduling-pyq2020", "PYQ 2020: which SSTF statement is FALSE?",
                     "Head at 100, requests P 155, Q 85, R 110, S 30, T 115, SSTF. Evaluate each statement about the service order.",
                     100, r["path"], r["order"], [155, 85, 110, 30, 115], 200,
                     tail=tail,
                     final_cap=f"SSTF order {' → '.join(map(str, r['order']))}: A, C, D true; B false — Q (85) is serviced BEFORE S (30). Answer: B.")


def pyq2001():
    r = F.look(25, [32, 7, 45, 5, 10], up=True)
    tail = [
        ("The stored key reads 'elevator' as reversing at the last request (LOOK behaviour): 60 tracks × 0.2 ms = 12 ms. A strict SCAN to track 99 would give (99−25)+(99−5) = 168 tracks = 33.6 ms.",
         [{"id": "pw", "set": {"text": "key reading: LOOK-style reversal → 12 ms"}}]),
        ("Part (b) of the same question asks the worst case for 100 requests from track 0: all at 99 → 99 × 0.2 ms seek + 100 × (20 ms rotation + 0.2 ms transfer) = 2039.8 ms.",
         [{"id": "pw", "set": {"text": "worst case (b): 19.8 + 100 × 20.2 = 2039.8 ms"}}]),
    ]
    return arm_scene("os-disk-scheduling-pyq2001", "PYQ 2001-b-68: elevator seek time",
                     "100 tracks, 3000 rpm, 0.2 ms per track step. Requests 32, 7, 45, 5, 10; head at 25 moving up. Elevator (SCAN) seek time?",
                     25, r["path"], r["order"], [32, 7, 45, 5, 10], 100,
                     tail=tail,
                     final_cap=f"Path 25→32→45→10→7→5 = {r['total']} tracks × 0.2 ms = {F.fmt(r['total'] * 0.2)} ms — the stored key's 12 ms (LOOK reading; strict SCAN to 99 gives 33.6 ms).")


def pyqit04():
    pend = [30, 70, 115, 130, 110, 80, 20, 25]
    r = F.sstf(120, pend)
    changes = 0
    caps = []
    prev_dir = 1  # 90 → 120 is "up"
    pts = [90, 120] + r["order"]
    for i in range(1, len(r["path"])):
        a, b = r["path"][i - 1], r["path"][i]
        d = 1 if b > a else -1
        rev = ""
        if d != prev_dir:
            changes += 1
            rev = f" — DIRECTION CHANGE #{changes}"
        prev_dir = d
        caps.append(f"{a} → {b} ({abs(b - a)} cyl), service {b}.{rev}")
    caps.append(f"Counting the initial move 90→120 (up) against the first SSTF move (down) as a change: SSTF changes direction 3 times.")
    tail = [
        ("FCFS on the same queue (30, 70, 115, 130, 110, 80, 20, 25 from 120) zigzags 120→30→70→115→130→110→80→20→25: counting the initial up-move, it changes direction 4 times.",
         [{"id": "pw", "set": {"text": "FCFS: 4 direction changes"}}]),
    ]
    return arm_scene("os-disk-scheduling-pyqit04", "PYQ IT-2004: direction changes (SSTF vs FCFS)",
                     "Head at 120 (previous request 90), pending 30, 70, 115, 130, 110, 80, 20, 25. How many times does the head change direction under SSTF and under FCFS?",
                     120, r["path"], r["order"], pend, 200,
                     caps=caps, tail=tail,
                     final_cap="SSTF changes direction 3 times, FCFS 4 times (counting the move into 120 from 90) — option C ('3 and 4').")


# ── assemble ─────────────────────────────────────────────────────────────────
def _build_all():
    scenes = {}
    scenes["os-disk-scheduling-anatomy"] = anatomy()
    scenes["os-disk-scheduling-access"] = access()
    scenes["os-disk-scheduling-chs"] = chs()
    scenes.update(_algo_scenes())
    scenes["os-disk-scheduling-compare"] = compare()
    scenes["os-disk-scheduling-starve"] = starve()
    scenes["os-disk-scheduling-pyq1993"] = pyq1993()
    scenes["os-disk-scheduling-pyq1995"] = pyq1995()
    scenes["os-disk-scheduling-pyq1995b"] = pyq1995b()
    scenes["os-disk-scheduling-pyq1998f"] = pyq1998f()
    scenes["os-disk-scheduling-pyq2001"] = pyq2001()
    scenes["os-disk-scheduling-pyq2001b"] = pyq2001b()
    scenes["os-disk-scheduling-pyq2009"] = pyq2009()
    scenes["os-disk-scheduling-pyq2014"] = pyq2014()
    scenes["os-disk-scheduling-pyq2015"] = pyq2015()
    scenes["os-disk-scheduling-pyq2016"] = pyq2016()
    scenes["os-disk-scheduling-pyq2018"] = pyq2018()
    scenes["os-disk-scheduling-pyq2020"] = pyq2020()
    scenes["os-disk-scheduling-pyq15acc"] = pyq15acc()
    scenes["os-disk-scheduling-pyqit04"] = pyqit04()
    return scenes


SCENES = _build_all()

if __name__ == "__main__":
    for name, spec in SCENES.items():
        assert name.startswith("os-disk-scheduling-") and len(name) <= 40, name
        assert 8 <= len(spec["steps"]) <= 25, (name, len(spec["steps"]))
        for st in spec["steps"]:
            assert len(st["caption"]) <= 400, (name, st["caption"])
        F.save_viz(name, spec)
    print(f"_viz_ch7_l03: {len(SCENES)} scenes ok")
