"""Scenes for OS Chapter 3, Lesson 2 (Peterson's algorithm, hardware instructions
and locks), generated from oslib_c3_02.py.

    python3 content/gate-notes/_checks/os/_viz_ch3_l02.py --write   # regenerate
    python3 content/gate-notes/_checks/os/_viz_ch3_l02.py           # check they are current
"""
import sys
import pathlib

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import oslib_c3_02 as L  # noqa: E402
from _vizkit import responsive, num  # noqa: E402

# Canvas widths: the lesson reader gives a scene ~487 px, and viz-audit.mjs
# renders the wide canvas into a 487 px box, so the wide canvas must stay at
# or under that for engine-internal 12-13 px labels to render >= 12 px on
# screen.  Text we draw ourselves is >= 15 units (labels 15-16, titles 16+).
WIDE, NARROW = 430, 340


def R(build):
    return responsive(build, wide=WIDE, narrow=NARROW)


P0L = ["flag0 = true", "turn = 1", "while f1 & t=1", "  critical", "flag0 = false", "remainder"]
P1L = ["flag1 = true", "turn = 0", "while f0 & t=0", "  critical", "flag1 = false", "remainder"]


def _b(txt, tone="ink", fill="none"):
    return (txt, tone, fill)


def ev_scene(name, title, intro, lines, events, varboxes, h=430, status0=""):
    """Generic two-process interleaving player.

    lines: (lines0, lines1) code for the two processes.
    varboxes: list of box ids shown under the code; each event sets their labels.
    events: list of dicts:
      p: actor (0/1), pcs: (pc0, pc1), vars: {boxid: (text, tone, fill)},
      cs: list of processes in the CS, status: short line, caption: step caption.
    """
    lines0, lines1 = lines

    def build(W):
        wide = W > 400
        pad = 16 if wide else 8
        cw = (W - 3 * pad) / 2
        lh = 21 if wide else 18
        fs = 15 if wide else 11
        n = max(len(lines0), len(lines1))
        code_h = n * lh + 16
        vy = 30 + code_h + 14 if wide else 26 + code_h + 12
        vw = 120 if wide else (W - 3 * pad) / 2
        vh = 44
        vpos = []
        for i in range(len(varboxes)):
            if wide:
                vpos.append((pad + i * (vw + 12), vy))
            else:
                vpos.append((pad + (i % 2) * (vw + pad), vy + (i // 2) * (vh + 10)))
        csy = (vy + vh + 12) if wide else (vy + 2 * (vh + 10) + 10)
        cs_w = vw
        els = [
            {"id": "c0", "type": "code", "x": pad, "y": 30 if wide else 26, "w": cw, "lineH": lh,
             "lines": lines0, "current": 0, "size": fs, "marks": [i for i, l in enumerate(lines0) if "critical" in l]},
            {"id": "c1", "type": "code", "x": pad * 2 + cw, "y": 30 if wide else 26, "w": cw, "lineH": lh,
             "lines": lines1, "current": 0, "size": fs, "marks": [i for i, l in enumerate(lines1) if "critical" in l]},
        ]
        for bid, (bx, by) in zip(varboxes, vpos):
            els.append({"id": bid, "type": "box", "x": bx, "y": by, "w": vw, "h": vh,
                        "label": bid, "mono": True, "size": 15 if wide else 12})
        els.append({"id": "cs0", "type": "box", "x": vpos[0][0], "y": csy, "w": cs_w, "h": 36,
                    "label": "P0: outside", "size": 15 if wide else 12, "tone": "muted"})
        els.append({"id": "cs1", "type": "box", "x": vpos[0][0] + cs_w + pad, "y": csy, "w": cs_w, "h": 36,
                    "label": "P1: outside", "size": 15 if wide else 12, "tone": "muted"})
        els.append({"id": "status", "type": "text", "x": W / 2, "y": csy + 64 if wide else csy + 58,
                    "text": status0, "anchor": "middle", "size": 15 if wide else 12, "weight": "bold", "tone": "accent"})
        steps = []
        for e in events:
            patches = [
                {"id": "c0", "set": {"current": e["pcs"][0]}},
                {"id": "c1", "set": {"current": e["pcs"][1]}},
            ]
            for bid, v in e["vars"].items():
                txt, tone, fill = v
                patches.append({"id": bid, "set": {"label": txt, "tone": tone, "fill": fill}})
            for p, cid in ((0, "cs0"), (1, "cs1")):
                if p in e["cs"]:
                    patches.append({"id": cid, "set": {"label": f"P{p}: IN CS", "tone": "danger", "fill": "danger"}})
                else:
                    patches.append({"id": cid, "set": {"label": f"P{p}: outside", "tone": "muted", "fill": "none"}})
            patches.append({"id": "status", "set": {"text": e["status"]}})
            steps.append({"caption": e["caption"], "patches": patches})
        return {"title": title, "height": h if wide else h + 60, "intro": intro,
                "elements": els, "steps": steps}

    return R(build)


def run_order(progs, st0, order, cs_pc):
    """Replay an interleaving; returns list of (p, spin, cs_list, state-copy, pcs)."""
    st = {k: (list(v) if isinstance(v, list) else v) for k, v in st0.items()}
    pcs = [0] * len(progs)
    raw = []
    for p in order:
        cs = [q for q in range(len(progs)) if pcs[q] == cs_pc[q]]
        nxt = L.step_once(st, progs[p], p, pcs[p])
        if nxt is None:
            raw.append((p, True, cs, {k: (list(v) if isinstance(v, list) else v) for k, v in st.items()}, tuple(pcs)))
        else:
            st, pcs[p] = nxt
            raw.append((p, False, cs, {k: (list(v) if isinstance(v, list) else v) for k, v in st.items()}, tuple(pcs)))
    return raw


def flag_events(raw, caps, stats, fkeys=("flag",)):
    events = []
    for (p, spin, cs, sv, pcs), cap, stt in zip(raw, caps, stats):
        f = sv["flag"]
        events.append({"p": p, "pcs": pcs, "cs": cs, "caption": cap, "status": stt,
                       "vars": {"b_f0": _b(f"flag0 = {int(f[0])}", "ink", "accent" if f[0] else "none"),
                                "b_f1": _b(f"flag1 = {int(f[1])}", "ink", "accent" if f[1] else "none"),
                                "b_t": _b(f"turn = {sv['turn']}", "warning", "warning")}})
    return events


# ── 1. Peterson's entry section, one interleaving ────────────────────────────
def peterson_entry():
    progs = [L.prog_peterson(0), L.prog_peterson(1)]
    order = [0, 1, 0, 1, 0, 0, 1, 1, 0, 1, 1, 0]
    raw = run_order(progs, L.initial(2, 0), order, [3, 3])
    caps = [
        "P0 wants in: it raises its flag (flag0 = true). Nothing stops it yet.",
        "P1 also wants in: flag1 = true. Both flags are up now.",
        "P0 writes turn = 1 — politely offering the turn to P1.",
        "P1 writes turn = 0, overwriting it: the LAST write to turn wins. turn is now 0.",
        "P0 checks its guard: flag1 is true, but turn == 0, not 1 — so P0 may enter.",
        "P0 is in the critical section.",
        "P1 checks its guard: flag0 is true AND turn == 0 — P1 spins, waiting.",
        "P1 re-checks the guard; still turn == 0, still spinning.",
        "P0 leaves the CS and lowers its flag: flag0 = false.",
        "Now P1's guard clears (flag0 is false) and P1 enters the CS.",
        "P1 is in the critical section — alone. Mutual exclusion held.",
        "P1 leaves and lowers flag1. Both are outside again.",
    ]
    stats = ["P0: flag0 = 1", "P1: flag1 = 1", "P0: turn = 1", "P1: turn = 0 (last write)",
             "P0 guard: pass", "P0 in CS", "P1 guard: spin", "P1 guard: spin",
             "P0: flag0 = 0", "P1 guard: pass", "P1 in CS", "P1: flag1 = 0"]
    events = flag_events(raw, caps, stats)
    return ev_scene("os-peterson-and-locks-entry",
                    "Peterson's entry section: one interleaving",
                    "Two processes run the same code. Watch the shared variables flag0, flag1 and turn as each line executes. The process whose guard passes enters the critical section; the other spins.",
                    (P0L, P1L), events, ["b_f0", "b_f1", "b_t"], h=400,
                    status0="start: flag0 = flag1 = false, turn = 0")


# ── 2. Proof of mutual exclusion by contradiction ────────────────────────────
def peterson_proof():
    progs = [L.prog_peterson(0), L.prog_peterson(1)]
    seen, trans = L.reachable(progs, L.initial(2, 0), [3, 3], [5, 5])
    assert not L.violates_me(seen, 2, [3, 3])
    lines = [
        ("1. Assume both P0 and P1 are in the CS.", "assumption", "danger"),
        ("2. Both passed their guard, so at each", "guards", "ink"),
        ("   check: flag[other] true AND turn was", "guards", "ink"),
        ("   the OTHER process.", "guards", "ink"),
        ("3. flag[i]=true is written BEFORE the", "order of writes", "ink"),
        ("   guard; turn=j is written after it.", "order of writes", "ink"),
        ("4. Let P1 write turn LAST: turn stays 0.", "last write", "warning"),
        ("5. P0's guard ran after that: turn==0, so", "P0 passes", "accent"),
        ("   'flag1 and turn==1' was false:", "P0 passes", "accent"),
        ("   P0 passes the guard.", "P0 passes", "accent"),
        ("6. P1's guard ran after its OWN write:", "P1 spins", "danger"),
        ("   turn==0, so 'flag0 and turn==0' is", "contradiction", "danger"),
        ("   TRUE: P1 spins. Contradiction!", "contradiction", "danger"),
        ("7. Not both can be inside. Symmetric if", "proved", "success"),
        ("   P0 wrote last.", "proved", "success"),
        ("8. Machine-checked: all " + str(len(seen)) + " reachable", "proved", "success"),
        ("   states; none has both inside.", "proved", "success"),
    ]

    def build(W):
        wide = W > 400
        els = [{"id": "tag", "type": "text", "x": W / 2, "y": 38, "text": "", "anchor": "middle",
                "size": 16 if wide else 13, "weight": "bold"}]
        for i, (txt, _tag, _tone) in enumerate(lines):
            els.append({"id": f"l{i}", "type": "text", "x": 20 if wide else 10, "y": 72 + i * 28,
                        "text": txt, "size": 15 if wide else 12, "tone": "muted"})
        # The shared variables the proof reasons about, beside the proof on a
        # laptop and under it on a phone.
        names = ["flag[0]", "flag[1]", "turn", "P0", "P1"]
        if wide:
            bx, bw, bh = W - 190, 170, 40
            pos = [(bx, 72 + k * 56) for k in range(len(names))]
            base_h = 72 + len(lines) * 28 + 30
        else:
            # Two columns on a phone, so "flag[0]: true" fits its box.
            bw, bh = (W - 20 - 4) / 2, 40
            top = 72 + len(lines) * 28 + 12
            pos = [(10 + (k % 2) * (bw + 4), top + (k // 2) * (bh + 8)) for k in range(len(names))]
            base_h = top + 3 * (bh + 8) + 8
        els.append({"id": "vh", "type": "text", "x": pos[0][0], "y": pos[0][1] - 12, "text": "what the proof knows", "size": 12, "weight": "bold"})
        for k, (n, (x, y)) in enumerate(zip(names, pos)):
            els.append({"id": f"v{k}", "type": "box", "x": x, "y": y, "w": bw, "h": bh, "label": f"{n}: ?", "size": 13, "mono": True})
        def state(i):
            # line index -> (flag0, flag1, turn, P0, P1) with tones
            st = [("flag[0]: true", "info"), ("flag[1]: true", "info"), ("turn: ?", "muted"), ("P0: in CS?", "danger"), ("P1: in CS?", "danger")]
            if i >= 6:
                st[2] = ("turn: 0", "warning")
            if i >= 7:
                st[3] = ("P0: passes", "success")
            if i >= 10:
                st[4] = ("P1: spins", "danger")
            if i >= 13:
                st[3] = ("P0: inside", "success")
                st[4] = ("P1: waits", "success")
            return st
        steps = []
        for i, (txt, tag, tone) in enumerate(lines):
            steps.append({"caption": txt, "patches": [
                {"id": "tag", "set": {"text": tag, "tone": tone}},
                {"id": f"l{i}", "set": {"tone": tone}},
            ] + ([{"id": f"l{j}", "set": {"tone": "success"}} for j in range(i) if j not in (i,)] )
              + [{"id": f"v{k}", "set": {"label": lab, "tone": t}} for k, (lab, t) in enumerate(state(i))]})
        return {"title": "Why Peterson's algorithm guarantees mutual exclusion",
                "height": base_h, "intro": "", "elements": els, "steps": steps}

    # Wider than the lesson's other scenes: the proof text and its value boxes
    # sit side by side without overlapping.
    spec = responsive(build, wide=560, narrow=NARROW)
    spec["intro"] = ("Assume, for contradiction, that both processes are inside the critical section at once. "
                     "Each line derives one fact; lines 5–6 contradict each other. The claim is also machine-checked "
                     "in oslib_c3_02.py by enumerating every reachable state of the algorithm.")
    return spec


# ── 3. Bounded waiting ───────────────────────────────────────────────────────
def peterson_bounded():
    progs = [L.prog_peterson(0), L.prog_peterson(1)]
    seen, trans = L.reachable(progs, L.initial(2, 1), [3, 3], [5, 5])
    assert not L.violates_me(seen, 2, [3, 3])
    assert L.stuck_states(seen, trans, [3, 3], 2, [5, 5]) == []
    order = [1, 0, 1, 1, 0, 1, 1, 0]
    raw = run_order(progs, L.initial(2, 1), order, [3, 3])
    caps = [
        "turn = 1 at the start. P1 raises flag1 and writes turn = 0.",
        "P0 raises flag0 and writes turn = 1 (last write: turn = 1).",
        "P1's guard: flag0 true but turn == 1, not 0 — P1 passes and enters the CS.",
        "P1 is in the CS.",
        "P0's guard: flag1 true AND turn == 1 — P0 spins. It waits at most one CS.",
        "P1 leaves the CS and lowers flag1.",
        "P0's guard clears immediately (flag1 = false) and P0 enters.",
        "P0 leaves. Nobody ever waits longer than one critical section: bounded waiting holds, and no deadlock is possible.",
    ]
    stats = ["P1: flag1=1, turn=0", "P0: flag0=1, turn=1", "P1 guard: pass", "P1 in CS",
             "P0 guard: spin", "P1: flag1=0", "P0 guard: pass", "P0 in CS"]
    events = flag_events(raw, caps, stats)
    return ev_scene("os-peterson-and-locks-bound",
                    "Bounded waiting: at most one CS of waiting",
                    "turn = 1 at the start. P1 wins the turn and enters; P0 spins at its guard. The moment P1 leaves, P0's guard clears and P0 enters — no process waits more than one critical section.",
                    (P0L, P1L), events, ["b_f0", "b_f1", "b_t"], h=400, status0="turn = 1")


# ── 4. Flags only (lock 2): mutual exclusion but deadlock ────────────────────
def lock2_race():
    progs = [L.prog_lock2(0), L.prog_lock2(1)]
    seen, trans = L.reachable(progs, L.initial(2, 0), [2, 2], [4, 4])
    assert not L.violates_me(seen, 2, [2, 2])
    stuck = L.stuck_states(seen, trans, [2, 2], 2, [4, 4])
    assert any(w == [0, 1] for _, w in stuck)
    lines = (["flag0 = true", "while flag1", "  critical", "flag0 = false", "remainder"],
             ["flag1 = true", "while flag0", "  critical", "flag1 = false", "remainder"])
    order = [0, 1, 0, 1, 0, 1, 0, 1, 0, 1]
    raw = run_order(progs, L.initial(2, 0), order, [2, 2])
    caps = [
        "P0 raises flag0 = true, wanting in.",
        "P1 raises flag1 = true, wanting in.",
        "P0 checks flag1: it is true — P0 spins.",
        "P1 checks flag0: it is true — P1 spins too.",
        "P0 re-checks flag1: still true — still spinning.",
        "P1 re-checks flag0: still true — still spinning.",
        "Both spin forever: DEADLOCK. Neither can enter, because each waits for the other's flag to drop.",
        "Each retry costs a full CPU cycle (busy waiting) and changes nothing.",
        "This is the construct of GATE 2007 and GATE 2015: it guarantees mutual exclusion (verified exhaustively over all reachable states) but can deadlock.",
        "Verdict: mutual exclusion yes, progress no — exactly option D of GATE 2007 and option B of GATE 2015.",
    ]
    stats = ["P0: flag0=1", "P1: flag1=1", "P0 spins", "P1 spins", "P0 spins", "P1 spins",
             "DEADLOCK", "wasted CPU", "ME holds", "ME yes, progress no"]
    events = []
    for (p, spin, cs, sv, pcs), cap, stt in zip(raw, caps, stats):
        f = sv["flag"]
        events.append({"p": p, "pcs": pcs, "cs": cs, "caption": cap, "status": stt,
                       "vars": {"b_f0": _b(f"flag0 = {int(f[0])}", "ink", "accent" if f[0] else "none"),
                                "b_f1": _b(f"flag1 = {int(f[1])}", "ink", "accent" if f[1] else "none"),
                                "b_t": _b("no turn var", "muted")}})
    return ev_scene("os-peterson-and-locks-race", "Flags only: mutual exclusion, but deadlock",
                    "The first software attempt: each process raises its flag, then waits while the other's flag is up. Watch both flags go up and both processes spin — deadlock.",
                    lines, events, ["b_f0", "b_f1", "b_t"], h=400, status0="flags only, no turn")


# ── 5. turn written before flag: mutual exclusion broken ─────────────────────
def broken_peterson():
    progs = [L.prog_peterson_broken(0), L.prog_peterson_broken(1)]
    seen, trans = L.reachable(progs, L.initial(2, 0), [3, 3], [5, 5])
    assert L.violates_me(seen, 2, [3, 3])
    lines = (["turn = 1", "flag0 = true", "while f1 & t=1", "  critical", "flag0 = false", "remainder"],
             ["turn = 0", "flag1 = true", "while f0 & t=0", "  critical", "flag1 = false", "remainder"])
    order = [1, 0, 0, 0, 1, 1, 0, 1]
    raw = run_order(progs, L.initial(2, 0), order, [3, 3])
    caps = [
        "P1 writes turn = 0 first.",
        "P0 overwrites it with turn = 1 — the last write to turn wins, turn is now 1.",
        "P0 raises flag0 = true.",
        "P0 checks its guard: flag1 is still false, so 'flag1 and turn==1' is false — P0 passes the guard.",
        "P1 raises flag1 = true.",
        "P1 checks its guard: flag0 is true, but it spins only while turn == 0 — turn is 1, so the guard is FALSE and P1 passes too.",
        "P0 enters the critical section.",
        "P1 also enters: BOTH IN THE CS — mutual exclusion is broken. Writing turn before flag destroys the protocol (this interleaving is one of many; all reachable states were enumerated).",
    ]
    stats = ["P1: turn=0", "P0: turn=1 (last)", "P0: flag0=1", "P0 guard: pass", "P1: flag1=1",
             "P1 guard: pass (turn=1)", "P0 in CS", "P1 in CS — VIOLATION"]
    events = flag_events(raw, caps, stats)
    assert raw[-1][2] == [0, 1] or raw[-2][2] == [0, 1]
    events.append({"p": 1, "pcs": (3, 3), "cs": [0, 1],
                   "caption": "Final state: BOTH P0 and P1 are inside the critical section — mutual exclusion is broken. (All reachable states of this variant were enumerated in oslib_c3_02.py; violating states exist.)",
                   "status": "BOTH IN CS", "vars": events[-1]["vars"]})
    return ev_scene("os-peterson-and-locks-noturn", "Writing turn before flag breaks mutual exclusion",
                    "Same as Peterson, but each process writes turn BEFORE raising its flag. Follow the interleaving: both guards end up false and both processes enter the critical section.",
                    lines, events, ["b_f0", "b_f1", "b_t"], h=400, status0="turn written first")


# ── 6. Strict alternation: progress failure ──────────────────────────────────
def alternation():
    progs = [L.prog_alternation(0), L.prog_alternation(1)]
    seen2, trans2 = L.reachable(progs, L.initial(2, 0, wishing=(False, True)), [1, 1], [3, 3])
    stuck = L.stuck_states(seen2, trans2, [1, 1], 2, [3, 3])
    assert any(w == [1] for _, w in stuck)
    lines = (["while turn!=0", "  critical", "turn = 1", "remainder"],
             ["while turn!=1", "  critical", "turn = 0", "remainder"])
    events = [
        {"p": 1, "pcs": (3, 0), "cs": [], "caption": "turn = 0. P0 is in its remainder section — it does not want the CS right now. P1 arrives at its entry and wants in.",
         "status": "P1 wants in", "vars": {"b_t": _b("turn = 0", "warning", "warning"), "b_w": _b("P0: idle", "muted")}},
        {"p": 1, "pcs": (3, 0), "cs": [], "caption": "P1 checks its guard: while (turn != 1) — turn is 0, so P1 spins.",
         "status": "P1 spins", "vars": {"b_t": _b("turn = 0", "warning", "warning"), "b_w": _b("P0: idle", "muted")}},
        {"p": 1, "pcs": (3, 0), "cs": [], "caption": "P1 re-checks its guard once more: turn is still 0. The guard only clears when turn becomes 1.",
         "status": "P1 spins again", "vars": {"b_t": _b("turn = 0", "warning", "warning"), "b_w": _b("P0: idle", "muted")}},
        {"p": 1, "pcs": (3, 0), "cs": [], "caption": "P1 re-checks: turn is still 0 — still spinning. Only P0's exit statement (turn = 1) could free it.",
         "status": "P1 spins again", "vars": {"b_t": _b("turn = 0", "warning", "warning"), "b_w": _b("P0: idle", "muted")}},
        {"p": 1, "pcs": (3, 0), "cs": [], "caption": "P1 spins forever: P0 is not competing and never runs its exit. Progress is violated — this is GATE 2016-2's construct (key: violates progress).",
         "status": "P1 stuck forever", "vars": {"b_t": _b("turn = 0", "danger", "danger"), "b_w": _b("P0: idle", "muted")}},
        {"p": 0, "pcs": (0, 0), "cs": [], "caption": "If P0 later wants in, it passes at once (turn == 0) and enters — mutual exclusion holds.",
         "status": "P0 can enter", "vars": {"b_t": _b("turn = 0", "success", "success"), "b_w": _b("P0: wants in", "ink")}},
        {"p": 0, "pcs": (1, 0), "cs": [0], "caption": "P0 is in the CS. P1 still waits: after P0 exits it will set turn = 1, and only then can P1 go — strict alternation.",
         "status": "P0 in CS", "vars": {"b_t": _b("turn = 0", "ink"), "b_w": _b("P1: waits", "warning", "warning")}},
        {"p": 0, "pcs": (2, 0), "cs": [], "caption": "P0 exits and sets turn = 1 — now P1 may enter. The lock works, but only in strict alternation: ME holds, progress fails (option C of GATE 2016-2).",
         "status": "ME holds, progress fails", "vars": {"b_t": _b("turn = 1", "success", "success"), "b_w": _b("P1: can go", "success", "success")}},
    ]
    return ev_scene("os-peterson-and-locks-alt", "Strict alternation: progress fails",
                    "The turn variable alone: each process waits while it is not its turn. With turn = 0 and P0 not competing, P1 can never enter — the strict-alternation lock violates progress.",
                    lines, events, ["b_t", "b_w"], h=380, status0="turn = 0")


# ── 7. Dekker's algorithm (brief) ────────────────────────────────────────────
def dekker():
    lines = (["flag0 = true", "while flag1:", "  if turn==0:", "    flag0=false", "    wait t==0", "    flag0=true", "  critical", "turn=1; flag0=0"],
             ["flag1 = true", "while flag0:", "  if turn==1:", "    flag1=false", "    wait t==1", "    flag1=true", "  critical", "turn=0; flag1=0"])
    events = [
        {"p": 0, "pcs": (0, 7), "cs": [], "caption": "Dekker's idea: raise your flag; while the other's flag is up, look at turn. If it is the other's turn, lower your flag, wait for the turn, then raise it again.",
         "status": "P0: flag0=1", "vars": {"b_f0": _b("flag0 = 1", "ink", "accent"), "b_f1": _b("flag1 = 0", "ink"), "b_t": _b("turn = 0", "warning", "warning")}},
        {"p": 1, "pcs": (0, 0), "cs": [], "caption": "P1 raises flag1 too — both want in.", "status": "P1: flag1=1",
         "vars": {"b_f0": _b("flag0 = 1", "ink", "accent"), "b_f1": _b("flag1 = 1", "ink", "accent"), "b_t": _b("turn = 0", "warning", "warning")}},
        {"p": 0, "pcs": (2, 1), "cs": [], "caption": "P0 sees flag1 up and checks turn: turn == 0 is P0's own turn, so P0 does NOT defer — it proceeds.",
         "status": "P0 proceeds", "vars": {"b_f0": _b("flag0 = 1", "ink", "accent"), "b_f1": _b("flag1 = 1", "ink", "accent"), "b_t": _b("turn = 0", "success", "success")}},
        {"p": 0, "pcs": (6, 1), "cs": [0], "caption": "P0 is in the CS alone.", "status": "P0 in CS",
         "vars": {"b_f0": _b("flag0 = 1", "ink", "accent"), "b_f1": _b("flag1 = 1", "ink", "accent"), "b_t": _b("turn = 0", "ink")}},
        {"p": 1, "pcs": (6, 1), "cs": [0], "caption": "P1 is at its guard loop: flag0 is up, so it looks at turn — turn == 0 is not P1's turn, so P1 must defer.", "status": "P1 checks turn",
         "vars": {"b_f0": _b("flag0 = 1", "ink", "accent"), "b_f1": _b("flag1 = 1", "ink", "accent"), "b_t": _b("turn = 0", "warning", "warning")}},
        {"p": 1, "pcs": (6, 2), "cs": [0], "caption": "P1 sees flag0 up and turn == 0 (not its turn): it defers — lowers flag1 and waits for turn == 1.",
         "status": "P1 defers", "vars": {"b_f0": _b("flag0 = 1", "ink", "accent"), "b_f1": _b("flag1 = 0", "ink"), "b_t": _b("turn = 0", "warning", "warning")}},
        {"p": 0, "pcs": (7, 4), "cs": [], "caption": "P0 exits: sets turn = 1 and lowers flag0.", "status": "P0 exits",
         "vars": {"b_f0": _b("flag0 = 0", "ink"), "b_f1": _b("flag1 = 0", "ink"), "b_t": _b("turn = 1", "success", "success")}},
        {"p": 1, "pcs": (7, 5), "cs": [1], "caption": "P1 re-raises flag1, sees it is its turn, and enters. Dekker (1965) gets ME + progress + bounded waiting for two processes; Peterson's algorithm is exactly this idea compressed into three lines.",
         "status": "P1 in CS", "vars": {"b_f0": _b("flag0 = 0", "ink"), "b_f1": _b("flag1 = 1", "ink", "accent"), "b_t": _b("turn = 1", "ink", "accent")}},
    ]
    return ev_scene("os-peterson-and-locks-dekker", "Dekker's algorithm (the idea behind Peterson's)",
                    "Dekker's solution for two processes: flags plus turn, with the polite deferral. Peterson's algorithm is this idea compressed.",
                    lines, events, ["b_f0", "b_f1", "b_t"], h=430, status0="Dekker, 2 processes")


# ── 8. TAS spinlock ──────────────────────────────────────────────────────────
TAS_L0 = ["while TAS(lock)", "  spin", "  critical", "lock = 0", "remainder"]
TAS_L1 = ["while TAS(lock)", "  spin", "  critical", "lock = 0", "remainder"]


def tas_lock():
    events = [
        {"p": 0, "pcs": (0, 4), "cs": [], "caption": "lock = 0 (free). P0 calls TAS(lock): atomically it reads the old value 0 and sets lock = 1. Old value 0 means the lock was free — P0 acquired it.",
         "status": "P0 TAS: old=0 -> acquired", "vars": {"b_l": _b("lock = 1", "success", "success"), "b_r": _b("returned 0", "success")}},
        {"p": 0, "pcs": (2, 4), "cs": [0], "caption": "P0 skips the spin loop and enters the critical section.", "status": "P0 in CS",
         "vars": {"b_l": _b("lock = 1", "danger", "danger"), "b_r": _b("returned 0", "success")}},
        {"p": 1, "pcs": (2, 0), "cs": [0], "caption": "P1 calls TAS(lock): old value is 1, lock stays 1. Old value non-zero means 'held' — P1 spins.",
         "status": "P1 TAS: old=1 -> spin", "vars": {"b_l": _b("lock = 1", "danger", "danger"), "b_r": _b("returned 1", "warning")}},
        {"p": 1, "pcs": (2, 1), "cs": [0], "caption": "P1 retries TAS: still 1, still spinning (busy waiting).", "status": "P1 spins",
         "vars": {"b_l": _b("lock = 1", "danger", "danger"), "b_r": _b("returned 1", "warning")}},
        {"p": 1, "pcs": (2, 1), "cs": [0], "caption": "P1 retries again — each retry is a wasted CPU cycle until P0 releases.", "status": "P1 spins again",
         "vars": {"b_l": _b("lock = 1", "danger", "danger"), "b_r": _b("returned 1", "warning")}},
        {"p": 0, "pcs": (3, 1), "cs": [], "caption": "P0 leaves the CS and executes lock = 0 — the exit code.", "status": "P0: lock = 0",
         "vars": {"b_l": _b("lock = 0", "success", "success"), "b_r": _b("returned 0", "success")}},
        {"p": 1, "pcs": (3, 0), "cs": [1], "caption": "P1's next TAS returns 0: the lock is free, P1 enters the CS.", "status": "P1 in CS",
         "vars": {"b_l": _b("lock = 1", "danger", "danger"), "b_r": _b("returned 0", "success")}},
        {"p": 1, "pcs": (3, 3), "cs": [], "caption": "P1 exits with lock = 0. The TAS spinlock guarantees mutual exclusion (one atomic read-and-set decides) but not bounded waiting — a spinner can lose the race again and again (GATE 2002, 2009).",
         "status": "done", "vars": {"b_l": _b("lock = 0", "ink"), "b_r": _b("-", "muted")}},
    ]
    return ev_scene("os-peterson-and-locks-tas", "Test-and-set spinlock",
                    "TAS(lock) atomically copies the old value of lock to the caller and sets lock = 1. The returned old value decides: 0 = was free, enter; non-zero = held, spin.",
                    (TAS_L0, TAS_L1), events, ["b_l", "b_r"], h=390, status0="lock = 0")


# ── 9. Non-atomic TAS: both enter ────────────────────────────────────────────
def tas_race():
    lines = (["A1: y = *x", "A2: *x = 1", "A3: return y", "  critical", "x = 0"],
             ["A1: y = *x", "A2: *x = 1", "A3: return y", "  critical", "x = 0"])
    events = [
        {"p": 0, "pcs": (0, 4), "cs": [], "caption": "x = 0. P0 runs A1: reads y = 0. If TAS were atomic, A1–A3 would be one indivisible step — here it is not (this is GATE 2002 b66(iii)).",
         "status": "P0 A1: y=0", "vars": {"b_x": _b("x = 0", "ink"), "b_y": _b("y = 0", "accent", "accent")}},
        {"p": 1, "pcs": (0, 0), "cs": [], "caption": "P1 also runs A1: it too reads y = 0 — before anyone has written x = 1.",
         "status": "P1 A1: y=0", "vars": {"b_x": _b("x = 0", "ink"), "b_y": _b("y = 0", "accent", "accent")}},
        {"p": 0, "pcs": (1, 0), "cs": [], "caption": "P0 runs A2: x = 1.",
         "status": "P0 A2: x=1", "vars": {"b_x": _b("x = 1", "warning", "warning"), "b_y": _b("y = 0", "accent", "accent")}},
        {"p": 0, "pcs": (2, 0), "cs": [], "caption": "P0 runs A3: return y = 0 — P0 believes the lock was free.",
         "status": "P0 A3: ret 0", "vars": {"b_x": _b("x = 1", "warning", "warning"), "b_y": _b("y = 0", "accent", "accent")}},
        {"p": 1, "pcs": (1, 1), "cs": [], "caption": "P1 runs A2: x = 1 again.",
         "status": "P1 A2: x=1", "vars": {"b_x": _b("x = 1", "warning", "warning"), "b_y": _b("y = 0", "accent", "accent")}},
        {"p": 1, "pcs": (2, 2), "cs": [], "caption": "P1 runs A3: it too returns y = 0 — P1 also believes the lock was free.",
         "status": "P1 A3: ret 0", "vars": {"b_x": _b("x = 1", "warning", "warning"), "b_y": _b("y = 0", "accent", "accent")}},
        {"p": 0, "pcs": (3, 2), "cs": [0], "caption": "P0 enters the critical section.", "status": "P0 in CS",
         "vars": {"b_x": _b("x = 1", "danger", "danger"), "b_y": _b("y = 0", "ink")}},
        {"p": 1, "pcs": (3, 3), "cs": [0, 1], "caption": "P1 enters too: BOTH IN THE CS. Without atomicity, test-and-set is just a read followed by a write, and both can read 0. Atomicity is the whole point (GATE 2002 b66 iii).",
         "status": "BOTH IN CS", "vars": {"b_x": _b("x = 1", "danger", "danger"), "b_y": _b("y = 0", "ink")}},
    ]
    return ev_scene("os-peterson-and-locks-tasrace", "Why TAS must be atomic",
                    "Split TAS into A1 (read), A2 (write), A3 (return). Interleave two processes between A1 and A2 and both read 0 — both enter.",
                    lines, events, ["b_x", "b_y"], h=390, status0="x = 0")


# ── 10. Compare-and-swap lock ────────────────────────────────────────────────
def cas_lock():
    # The CAS call is split over two lines so it fits a phone's code panel;
    # pcs below are written for the one-line form and shifted after.
    lines = (["while !CAS(lock,", "          0, 1)", "  spin", "  critical", "lock = 0", "remainder"],
             ["while !CAS(lock,", "          0, 1)", "  spin", "  critical", "lock = 0", "remainder"])
    events = [
        {"p": 0, "pcs": (0, 4), "cs": [], "caption": "lock = 0. P0 calls CAS(lock, 0, 1): compare lock with 0 — equal, so store 1 and return TRUE. The lock was free: P0 acquired it in one atomic step.",
         "status": "P0 CAS(0->1): true", "vars": {"b_l": _b("lock = 1", "success", "success"), "b_r": _b("CAS true", "success")}},
        {"p": 0, "pcs": (2, 4), "cs": [0], "caption": "P0 enters the CS.", "status": "P0 in CS",
         "vars": {"b_l": _b("lock = 1", "danger", "danger"), "b_r": _b("CAS true", "success")}},
        {"p": 1, "pcs": (2, 0), "cs": [0], "caption": "P1 calls CAS(lock, 0, 1): lock is 1, not 0 — no swap, returns FALSE. P1 spins.",
         "status": "P1 CAS: false", "vars": {"b_l": _b("lock = 1", "danger", "danger"), "b_r": _b("CAS false", "warning")}},
        {"p": 1, "pcs": (2, 1), "cs": [0], "caption": "P1 retries: still 1, still FALSE — spinning.",
         "status": "P1 spins", "vars": {"b_l": _b("lock = 1", "danger", "danger"), "b_r": _b("CAS false", "warning")}},
        {"p": 1, "pcs": (2, 1), "cs": [0], "caption": "P1 retries once more: the compare fails again because lock is still 1.",
         "status": "P1 spins again", "vars": {"b_l": _b("lock = 1", "danger", "danger"), "b_r": _b("CAS false", "warning")}},
        {"p": 0, "pcs": (3, 1), "cs": [], "caption": "P0 exits: lock = 0 (a plain store suffices for the exit).", "status": "P0: lock=0",
         "vars": {"b_l": _b("lock = 0", "success", "success"), "b_r": _b("-", "muted")}},
        {"p": 1, "pcs": (3, 0), "cs": [1], "caption": "P1's CAS now succeeds (lock was 0): swap to 1, return TRUE — P1 enters the CS.",
         "status": "P1 in CS", "vars": {"b_l": _b("lock = 1", "danger", "danger"), "b_r": _b("CAS true", "success")}},
        {"p": 1, "pcs": (4, 0), "cs": [], "caption": "P1 exits with lock = 0. CAS gives the same guarantee as TAS — mutual exclusion via one atomic step — and is also the building block of lock-free algorithms (it can implement wait-free updates).",
         "status": "done", "vars": {"b_l": _b("lock = 0", "ink"), "b_r": _b("-", "muted")}},
    ]
    for e in events:
        e["pcs"] = tuple(pc + 1 if pc >= 1 else pc for pc in e["pcs"])
    return ev_scene("os-peterson-and-locks-cas", "Compare-and-swap lock",
                    "CAS(lock, expected, new) swaps only if lock == expected and returns whether it swapped. The lock is: while (!CAS(&lock, 0, 1)); — exit is lock = 0.",
                    lines, events, ["b_l", "b_r"], h=410, status0="lock = 0")


# ── 11. Swap / exchange lock ─────────────────────────────────────────────────
def swap_lock():
    lines = (["key = 1", "SWAP(key, lock)", "while key != 0", "  critical", "lock = 0"],
             ["key = 1", "SWAP(key, lock)", "while key != 0", "  critical", "lock = 0"])
    events = [
        {"p": 0, "pcs": (0, 4), "cs": [], "caption": "lock = 0. P0 sets its local key = 1 and calls SWAP(key, lock): atomically the two values are exchanged — key receives the old lock (0), lock receives 1.",
         "status": "P0 SWAP: key=0", "vars": {"b_l": _b("lock = 1", "success", "success"), "b_k": _b("key = 0", "success")}},
        {"p": 0, "pcs": (2, 4), "cs": [0], "caption": "key == 0, so P0 skips the wait and enters the CS.", "status": "P0 in CS",
         "vars": {"b_l": _b("lock = 1", "danger", "danger"), "b_k": _b("key = 0", "success")}},
        {"p": 1, "pcs": (2, 1), "cs": [0], "caption": "P1 swaps too: it receives the old lock value 1 into key, and lock becomes 1 again. key != 0 — P1 waits.",
         "status": "P1 SWAP: key=1, spin", "vars": {"b_l": _b("lock = 1", "danger", "danger"), "b_k": _b("key = 1", "warning")}},
        {"p": 1, "pcs": (2, 2), "cs": [0], "caption": "P1 swaps again: key still receives 1 — still waiting.",
         "status": "P1 spins", "vars": {"b_l": _b("lock = 1", "danger", "danger"), "b_k": _b("key = 1", "warning")}},
        {"p": 1, "pcs": (2, 2), "cs": [0], "caption": "And again — each swap is atomic, but the lock is held, so key keeps coming back 1.",
         "status": "P1 spins again", "vars": {"b_l": _b("lock = 1", "danger", "danger"), "b_k": _b("key = 1", "warning")}},
        {"p": 0, "pcs": (4, 2), "cs": [], "caption": "P0 exits: lock = 0.", "status": "P0: lock=0",
         "vars": {"b_l": _b("lock = 0", "success", "success"), "b_k": _b("key = 1", "warning")}},
        {"p": 1, "pcs": (4, 1), "cs": [], "caption": "P1 swaps once more: now key receives 0 — the lock was free.",
         "status": "P1 SWAP: key=0", "vars": {"b_l": _b("lock = 1", "success", "success"), "b_k": _b("key = 0", "success")}},
        {"p": 1, "pcs": (4, 3), "cs": [1], "caption": "key == 0, so P1 enters the CS. SWAP (x86 XCHG) works exactly like TAS: one atomic exchange decides the winner, then the loser spins.",
         "status": "P1 in CS", "vars": {"b_l": _b("lock = 1", "danger", "danger"), "b_k": _b("key = 0", "success")}},
    ]
    return ev_scene("os-peterson-and-locks-swap", "Swap/exchange lock",
                    "SWAP(key, lock) atomically exchanges the two values. Enter: key = 1; do SWAP(key, lock) while (key != 0). The old lock value lands in key; 0 means acquired.",
                    lines, events, ["b_l", "b_k"], h=390, status0="lock = 0")


# ── 12. Ticket lock: bounded waiting with fetch-and-add ──────────────────────
def ticket_lock():
    procs = ["P0", "P1", "P2"]
    tickets = {0: 0, 1: 1, 2: 2}
    now = 0
    seq = [("take", 0), ("take", 1), ("take", 2),
           ("enter", 0), ("exit", 0), ("enter", 1), ("exit", 1), ("enter", 2), ("exit", 2)]
    caps = {
        ("take", 0): "P0 calls Fetch_And_Add(&next, 1): it receives ticket 0 and next becomes 1. now_serving = 0, so P0 may enter immediately.",
        ("take", 1): "P1 receives ticket 1 (next becomes 2). now_serving is 0, so P1 spins.",
        ("take", 2): "P2 receives ticket 2 (next becomes 3). It spins too. Tickets are handed out in arrival order — that is the fairness.",
        ("enter", 0): "P0 (ticket 0) is in the CS.",
        ("exit", 0): "P0 leaves and does Fetch_And_Add(&now_serving, 1): now_serving becomes 1 — exactly P1's ticket.",
        ("enter", 1): "P1's spin ends (now_serving == 1): P1 enters.",
        ("exit", 1): "P1 advances now_serving to 2.",
        ("enter", 2): "P2 enters — FIFO order, so no process can be overtaken: bounded waiting is guaranteed, unlike the plain TAS lock.",
        ("exit", 2): "P2 advances now_serving to 3. All done, in ticket order 0, 1, 2.",
    }
    sts = {
        ("take", 0): "P0 ticket=0", ("take", 1): "P1 ticket=1, spins", ("take", 2): "P2 ticket=2, spins",
        ("enter", 0): "P0 in CS", ("exit", 0): "now=1", ("enter", 1): "P1 in CS",
        ("exit", 1): "now=2", ("enter", 2): "P2 in CS", ("exit", 2): "done",
    }
    csmap = {("take", 0): [], ("take", 1): [], ("take", 2): [], ("enter", 0): [0], ("exit", 0): [],
             ("enter", 1): [1], ("exit", 1): [], ("enter", 2): [2], ("exit", 2): []}
    events = []
    for kind, p in seq:
        if kind == "take":
            now_v = now
        elif kind == "enter":
            now_v = tickets[p]
        else:
            now += 1
            now_v = now
        events.append({"p": p, "cs": csmap[(kind, p)], "caption": caps[(kind, p)], "status": sts[(kind, p)],
                       "vars": {"b_next": (f"next = {max(tickets.values()) + 1}", "ink", "none"),
                                "b_now": (f"now_serving = {now_v}", "accent" if kind == "enter" else "warning",
                                          "accent" if kind == "enter" else "warning"),
                                "b_t": (f"P{p} ticket = {tickets[p]}", "success" if tickets[p] == now_v else "ink",
                                        "success" if tickets[p] == now_v else "none")}})

    def build(W):
        wide = W > 400
        pad = 16 if wide else 8
        bw = (W - 3 * pad) / 2
        els = [
            {"id": "b_next", "type": "box", "x": pad, "y": 40, "w": bw, "h": 50, "label": "next", "mono": True, "size": 15},
            {"id": "b_now", "type": "box", "x": pad + bw + pad, "y": 40, "w": bw, "h": 50, "label": "now_serving", "mono": True, "size": 15},
            {"id": "b_t", "type": "box", "x": pad, "y": 106, "w": W - 2 * pad, "h": 44, "label": "ticket", "mono": True, "size": 15},
        ]
        cw = (W - 2 * pad - 2 * (10 if wide else 8)) / 3
        for i, p in enumerate(procs):
            els.append({"id": f"cs{i}", "type": "box", "x": pad + i * (cw + (10 if wide else 8)),
                        "y": 172, "w": cw, "h": 40, "label": f"{p}: outside", "size": 15 if wide else 12, "tone": "muted"})
        els.append({"id": "status", "type": "text", "x": W / 2, "y": 246, "text": "", "anchor": "middle", "size": 15 if wide else 12, "weight": "bold", "tone": "accent"})
        steps = []
        for e in events:
            patches = [{"id": bid, "set": {"label": v[0], "tone": v[1], "fill": v[2]}} for bid, v in e["vars"].items()]
            for i in range(3):
                if i in e["cs"]:
                    patches.append({"id": f"cs{i}", "set": {"label": f"{procs[i]}: IN CS", "tone": "danger", "fill": "danger"}})
                else:
                    patches.append({"id": f"cs{i}", "set": {"label": f"{procs[i]}: outside", "tone": "muted", "fill": "none"}})
            patches.append({"id": "status", "set": {"text": e["status"]}})
            steps.append({"caption": e["caption"], "patches": patches})
        return {"title": "The ticket lock: bounded waiting via fetch-and-add", "height": 310 if wide else 380,
                "intro": "", "elements": els, "steps": steps}
    spec = R(build)
    spec["intro"] = ("Three processes share next_ticket and now_serving (both 0). To acquire: my = Fetch_And_Add(&next_ticket, 1), then spin while now_serving != my. "
                     "To release: Fetch_And_Add(&now_serving, 1). Tickets are served in the order they were taken, so waiting is bounded — first come, first served.")
    return spec


# ── 13. Busy waiting cost ────────────────────────────────────────────────────
def busy_wait():
    units = 10
    events = []
    for t in range(units + 1):
        if t < units:
            cap = (f"Time {t}: P1 is in the CS. P0's TAS returns 1 again — P0 burns one more time unit spinning "
                   f"(wasted so far: {t + 1} of {units}).") if t > 0 else \
                  "Time 0: P0 calls TAS, gets 1 (P1 holds the lock) and starts spinning. P1 is in the CS."
        else:
            cap = (f"Time {units}: P1 exits (lock = 0). P0's next TAS returns 0 and P0 enters. "
                   f"P0 wasted {units} time units of CPU spinning — that is the price of busy waiting.")
        events.append({"t": t, "cap": cap})

    def build(W):
        wide = W > 400
        pad = 16 if wide else 10
        els = [
            {"id": "ch", "type": "chart", "x": pad, "y": 40, "w": W - 2 * pad, "h": 140,
             "bars": [{"label": "0", "value": 1, "tone": "warning"}], "max": 1, "label": "P0 spinning (1 = spinning this unit)"},
            {"id": "g", "type": "gantt", "x": pad, "y": 220, "w": W - 2 * pad, "h": 34, "t0": 0, "t1": units + 1,
             "bars": [{"from": 0, "to": units, "label": "P1", "tone": "danger", "fill": "danger"},
                      {"from": units, "to": units + 1, "label": "P0", "tone": "accent", "fill": "accent"}],
             "cursor": 0, "label": "CPU"},
            {"id": "know", "type": "text", "x": W / 2, "y": 292, "text": "", "anchor": "middle", "size": 15 if wide else 12, "weight": "bold"},
        ]
        steps = []
        for e in events:
            t = e["t"]
            shown = [{"label": f"{k}", "value": 1 if k < units else 0, "tone": "warning" if k < units else "success"} for k in range(t + 1)]
            steps.append({"caption": e["cap"], "patches": [
                {"id": "ch", "set": {"bars": shown}},
                {"id": "g", "set": {"cursor": t}},
                {"id": "know", "set": {"text": f"t = {t}: P0 wasted {min(t + 1, units)} of {units} units spinning",
                                      "tone": "success" if t == units else "warning"}},
            ]})
        return {"title": "Busy waiting burns CPU", "height": 350 if wide else 370, "intro": "", "elements": els, "steps": steps}
    spec = R(build)
    spec["intro"] = ("P1 holds a TAS spinlock for 10 time units. P0 wants in and calls TAS once per unit — every call returns 1 and costs a full unit of CPU. "
                     "Watch the spinning bars pile up, then P0 enter the instant P1 releases.")
    return spec


# ── 14. Mutex lock (pthread) — real C run ────────────────────────────────────
MUTEX_C = r"""
#include <stdio.h>
#include <pthread.h>
static long counter = 0;
static pthread_mutex_t m = PTHREAD_MUTEX_INITIALIZER;
static void *work(void *arg) {
    for (int i = 0; i < 100000; i++) {
        pthread_mutex_lock(&m);
        counter++;
        pthread_mutex_unlock(&m);
    }
    return 0;
}
int main(void) {
    pthread_t a, b;
    pthread_create(&a, 0, work, 0);
    pthread_create(&b, 0, work, 0);
    pthread_join(a, 0); pthread_join(b, 0);
    printf("counter=%ld\n", counter);
    return 0;
}
"""
SPIN_C = r"""
#include <stdio.h>
#include <pthread.h>
static long counter = 0;
static volatile int lock = 0;
static void *work(void *arg) {
    for (int i = 0; i < 100000; i++) {
        while (__sync_lock_test_and_set(&lock, 1)) { /* spin */ }
        counter++;
        __sync_lock_release(&lock);
    }
    return 0;
}
int main(void) {
    pthread_t a, b;
    pthread_create(&a, 0, work, 0);
    pthread_create(&b, 0, work, 0);
    pthread_join(a, 0); pthread_join(b, 0);
    printf("counter=%ld\n", counter);
    return 0;
}
"""
CAS_C = r"""
#include <stdio.h>
#include <pthread.h>
static long counter = 0;
static volatile int lock = 0;
static void *work(void *arg) {
    for (int i = 0; i < 100000; i++) {
        while (!__sync_bool_compare_and_swap(&lock, 0, 1)) { /* spin */ }
        counter++;
        lock = 0;
    }
    return 0;
}
int main(void) {
    pthread_t a, b;
    pthread_create(&a, 0, work, 0);
    pthread_create(&b, 0, work, 0);
    pthread_join(a, 0); pthread_join(b, 0);
    printf("counter=%ld\n", counter);
    return 0;
}
"""


def mutex_lock():
    events = [
        {"cap": "Two threads are created; each will run work() once. The shared counter starts at 0. Total increments: 2 x 100000 = 200000.",
         "status": "counter = 0", "code": 0},
        {"cap": "Each work() loop iteration does counter++ — a read, an add, a write. On one core these three steps can interleave between threads.",
         "status": "counter++ is 3 steps", "code": 1},
        {"cap": "Without a lock, both threads can read the same value and both write value+1: one increment is lost. The final counter then comes out below 200000 (a race condition).",
         "status": "unlocked: increments lost", "code": 1},
        {"cap": "pthread_mutex_lock(&m) is the entry: if the mutex is held, the caller BLOCKS (sleeps) instead of spinning — no CPU is burned while waiting.",
         "status": "lock: block, not spin", "code": 2},
        {"cap": "Inside the lock, counter++ runs to completion before any other thread can touch the mutex: the critical section is protected.",
         "status": "critical section", "code": 3},
        {"cap": "pthread_mutex_unlock(&m) wakes one blocked thread, which then acquires the mutex in turn.",
         "status": "unlock wakes a waiter", "code": 4},
        {"cap": "Both threads join; the program prints the counter.",
         "status": "print counter", "code": 5},
        {"cap": "The compiled program (gcc, re-run in ch3_l02_peterson-and-locks.py) prints counter=200000 exactly. A mutex lock = spinlock + sleeping: mutual exclusion with no busy waiting.",
         "status": "counter=200000", "code": 6},
    ]
    lines = ["create t1, t2", "counter++ (racy)", "mutex_lock(&m)", "counter++", "mutex_unlock(&m)", "join; print", "output"]

    def build(W):
        wide = W > 400
        els = [
            {"id": "c", "type": "code", "x": 16 if wide else 8, "y": 36, "w": W - 32 if wide else W - 16, "lineH": 22 if wide else 18,
             "lines": lines, "current": 0, "size": 15 if wide else 12},
            {"id": "status", "type": "text", "x": W / 2, "y": 212 if wide else 176, "text": "", "anchor": "middle", "size": 16 if wide else 13, "weight": "bold", "tone": "accent"},
            {"id": "out", "type": "text", "x": W / 2, "y": 254 if wide else 216, "text": "", "anchor": "middle", "size": 16 if wide else 13, "mono": True},
        ]
        steps = []
        for e in events:
            steps.append({"caption": e["cap"], "patches": [
                {"id": "c", "set": {"current": e["code"]}},
                {"id": "status", "set": {"text": e["status"]}},
                {"id": "out", "set": {"text": "counter=200000" if e["code"] == 6 else ""}},
            ]})
        return {"title": "Mutex lock: block instead of spin", "height": 300 if wide else 300, "intro": "", "elements": els, "steps": steps}
    spec = R(build)
    spec["intro"] = ("The C program (compiled and run with gcc in the check): two threads, a shared counter, 100000 increments each, protected by a pthread mutex. "
                     "Follow the code lines; the last frame shows the real program output.")
    return spec


# ── 15. Priority inversion ───────────────────────────────────────────────────
def priority_inversion():
    gantt = [("L", 0, 2, "accent"), ("M", 2, 6, "warning"), ("L", 6, 7, "accent"), ("H", 7, 9, "danger")]
    events = [
        (0, "L (low priority) acquires the lock at t=0 and starts its critical section, which needs 3 units of CPU.", [], "L holds the lock"),
        (2, "H (high priority) arrives at t=2 and preempts L, but H's next step needs the lock, which L holds. H blocks. M (medium, needs no lock) also becomes ready at t=2.", ["M", "L", "H*"], "H blocked; M ready"),
        (3, "H is blocked, so the scheduler runs the highest READY process: M. L, which could finish its critical section and free the lock, has lower priority than M and waits.", ["L", "H*"], "M runs, L waits"),
        (4, "Halfway through M's run. L still holds the lock but never gets the CPU, so the lock cannot be freed while M runs.", ["L", "H*"], "lock stuck with L"),
        (5, "M is still running at t=5. H, the most important process, waits behind a medium-priority process that has nothing to do with the lock: that is priority inversion.", ["L", "H*"], "priority inversion!"),
        (6, "M finishes at t=6. Now L is the highest ready process; it resumes its critical section.", ["H*"], "L resumes"),
        (7, "L finishes its critical section and releases the lock at t=7. H becomes ready and preempts L at once.", ["L"], "L releases at 7"),
        (9, "H runs 7–9 and finishes. H arrived at 2 but started at 7: 4 of those 5 units were M's. Fix: priority inheritance. While L holds the lock it runs at H's priority, so M cannot preempt it; L would finish at 3 and H would start at 3.", ["L"], "H runs 7–9"),
    ]

    def build(W):
        wide = W > 400
        pad = 16 if wide else 10
        bars = [{"from": a, "to": b, "label": n, "tone": t, "fill": t} for n, a, b, t in gantt]
        els = [
            {"id": "g", "type": "gantt", "x": pad, "y": 46, "w": W - 2 * pad, "h": 40, "t0": 0, "t1": 9,
             "bars": [], "cursor": 0, "label": "CPU (one core)"},
            {"id": "rq", "type": "queue", "x": pad, "y": 142, "cell": 52 if wide else 46, "items": [], "cap": 3, "label": "ready queue (H* = blocked)", "mono": True},
            {"id": "blk", "type": "box", "x": pad, "y": 208, "w": (W - 2 * pad) / 2 - 6, "h": 46, "label": "H: blocked on lock", "tone": "danger", "fill": "danger", "size": 15 if wide else 12},
            {"id": "cs", "type": "box", "x": pad + (W - 2 * pad) / 2 + 6, "y": 208, "w": (W - 2 * pad) / 2 - 6, "h": 46, "label": "lock held by L", "tone": "warning", "fill": "warning", "size": 15 if wide else 12},
            {"id": "know", "type": "text", "x": W / 2, "y": 292, "text": "", "anchor": "middle", "size": 15 if wide else 12, "weight": "bold"},
        ]
        steps = []
        for t, cap, rq, know in events:
            shown = [dict(b, to=min(b["to"], t)) for b in bars if b["from"] < t]
            steps.append({"caption": cap, "patches": [
                {"id": "g", "set": {"bars": [dict(b) for b in shown], "cursor": t}},
                {"id": "rq", "set": {"items": rq}},
                {"id": "blk", "set": {"hidden": t < 2 or t >= 7}},
                {"id": "cs", "set": {"hidden": t >= 7}},
                {"id": "know", "set": {"text": know}},
            ]})
        return {"title": "Priority inversion", "height": 350 if wide else 380, "intro": "", "elements": els, "steps": steps}
    spec = R(build)
    spec["intro"] = ("Three processes on one core: L (low) holds a lock, H (high) arrives and blocks on it, M (medium, lock-free) then runs ahead of H. "
                     "The Gantt chart shows who actually runs; H* in the queue is blocked, not ready.")
    return spec


# ── 16. Bakery algorithm (n = 2) ─────────────────────────────────────────────
def bakery():
    me, equal, nstates = L.bakery_check(2)
    assert me and equal and nstates > 50
    lines = (["choosing0=1", "t0=pmax+1", "choosing0=0", "while c1 or", "  t1<=t0", "  critical", "t0 = 0"],
             ["choosing1=1", "t1=pmax+1", "choosing1=0", "while c0 or", "  t0<t1", "  critical", "t1 = 0"])
    events = [
        {"p": 0, "pcs": (0, 6), "cs": [], "caption": "P0 sets choosing0 = 1 — others must not read my ticket while I am picking it — then reads pmax of all tickets.",
         "status": "P0 choosing", "vars": {"b_c0": _b("choosing0=1", "warning", "warning"), "b_c1": _b("choosing1=0", "ink"), "b_t": _b("t0=-, t1=-", "ink")}},
        {"p": 0, "pcs": (1, 6), "cs": [], "caption": "P0 writes t0 = pmax + 1 = 1 and clears choosing0.", "status": "P0: t0=1",
         "vars": {"b_c0": _b("choosing0=0", "ink"), "b_c1": _b("choosing1=0", "ink"), "b_t": _b("t0=1, t1=0", "accent", "accent")}},
        {"p": 1, "pcs": (1, 0), "cs": [], "caption": "P1 chooses: t1 = pmax + 1 = 2 (it sees t0 = 1). Distinct tickets so far.", "status": "P1: t1=2",
         "vars": {"b_c0": _b("choosing0=0", "ink"), "b_c1": _b("choosing1=0", "ink"), "b_t": _b("t0=1, t1=2", "ink")}},
        {"p": 0, "pcs": (3, 3), "cs": [0], "caption": "P0's guard: P1 is not choosing and t1 = 2 > t0 = 1 — nobody is ahead. P0 enters.", "status": "P0 enters",
         "vars": {"b_c0": _b("choosing0=0", "ink"), "b_c1": _b("choosing1=0", "ink"), "b_t": _b("t0=1, t1=2", "success", "success")}},
        {"p": 1, "pcs": (3, 3), "cs": [0], "caption": "P1's guard sees t0 = 1 <= t1 = 2, so P1 waits. Lamport's bakery gives mutual exclusion for any number of processes (verified exhaustively here for n=2).", "status": "P0 in CS, P1 waits",
         "vars": {"b_c0": _b("choosing0=0", "ink"), "b_c1": _b("choosing1=0", "ink"), "b_t": _b("t0=1, t1=2", "ink")}},
        {"p": 1, "pcs": (4, 3), "cs": [0], "caption": "P1 re-checks its guard: t0 is still 1 and non-zero, so P1 keeps waiting (the tie-break (ticket, index) is what orders equal tickets).", "status": "P1 waits",
         "vars": {"b_c0": _b("choosing0=0", "ink"), "b_c1": _b("choosing1=0", "ink"), "b_t": _b("t0=1, t1=2", "warning", "warning")}},
        {"p": 0, "pcs": (6, 3), "cs": [], "caption": "P0 exits: t0 = 0 (out of the race).", "status": "P0: t0=0",
         "vars": {"b_c0": _b("choosing0=0", "ink"), "b_c1": _b("choosing1=0", "ink"), "b_t": _b("t0=0, t1=2", "ink")}},
        {"p": 1, "pcs": (6, 5), "cs": [1], "caption": "P1's guard clears (t0 = 0) and P1 enters. Caveat (GATE 2016-1): if two processes read pmax before either writes, they hold EQUAL tickets and can deadlock on each other — the code guarantees mutual exclusion, not deadlock-freedom.",
         "status": "P1 in CS", "vars": {"b_c0": _b("choosing0=0", "ink"), "b_c1": _b("choosing1=0", "ink"), "b_t": _b("t0=0, t1=2", "ink", "accent")}},
    ]
    return ev_scene("os-peterson-and-locks-bakery", "Lamport's bakery algorithm (n processes)",
                    "Each process takes a ticket = max of all tickets + 1; the smallest ticket goes first (ties broken by index). choosing[] hides half-written tickets.",
                    lines, events, ["b_c0", "b_c1", "b_t"], h=430, status0="bakery, n=2")


# ── 17. PYQ walkthrough: cse-2001-a-47 (the guard predicate) ────────────────
def pyq_2001a():
    progs = [L.prog_peterson(0), L.prog_peterson(1)]
    seen, trans = L.reachable(progs, L.initial(2, 0), [3, 3], [5, 5])
    assert not L.violates_me(seen, 2, [3, 3]) and L.stuck_states(seen, trans, [3, 3], 2, [5, 5]) == []
    variants = {
        "A": lambda st, i: st["flag"][1 - i] and st["turn"] == i,
        "C": lambda st, i: st["flag"][i] and st["turn"] == 1 - i,
        "D": lambda st, i: st["flag"][i] and st["turn"] == i,
    }
    for kind, pred in variants.items():
        L.PREDS[f"v{kind}"] = pred
        progs2 = [[("set", ("flag", 0), True), ("set", "turn", 1), ("guard", f"v{kind}", 0), ("cs",), ("set", ("flag", 0), False), ("nop", "r")],
                  [("set", ("flag", 1), True), ("set", "turn", 0), ("guard", f"v{kind}", 1), ("cs",), ("set", ("flag", 1), False), ("nop", "r")]]
        seen2, trans2 = L.reachable(progs2, L.initial(2, 0), [3, 3], [5, 5])
        assert L.violates_me(seen2, 2, [3, 3]) or L.stuck_states(seen2, trans2, [3, 3], 2, [5, 5]), f"variant {kind} should fail"
    events = [
        {"p": 0, "pcs": (0, 5), "cs": [], "caption": "GATE 2001: process i runs flag[i]=true; turn=j; while (P); CS. What must P be?",
         "status": "find P", "vars": {"b_f0": _b("flag0 = 1", "ink", "accent"), "b_f1": _b("flag1 = 0", "ink"), "b_t": _b("turn = 1", "warning", "warning")}},
        {"p": 0, "pcs": (1, 5), "cs": [], "caption": "Option A says P = flag[j] and turn == i — 'the other wants in and it is MY turn'. With turn == i the process would wait for itself: checked exhaustively, it deadlocks/stalls.",
         "status": "A fails", "vars": {"b_f0": _b("flag0 = 1", "ink", "accent"), "b_f1": _b("flag1 = 0", "ink"), "b_t": _b("turn = 1", "danger", "danger")}},
        {"p": 1, "pcs": (1, 0), "cs": [], "caption": "Option C/D use flag[i] — my own flag — which I just set, so the guard ignores the other process entirely: mutual exclusion breaks. Each variant was enumerated: A, C, D all fail.",
         "status": "C, D fail", "vars": {"b_f0": _b("flag0 = 1", "ink", "accent"), "b_f1": _b("flag1 = 1", "ink", "accent"), "b_t": _b("turn = 0", "danger", "danger")}},
        {"p": 1, "pcs": (2, 1), "cs": [], "caption": "Option B: P = flag[j] and turn == j — 'the other wants in AND it is the other's turn'. P1 sets flag1 and turn = 0.",
         "status": "B: flag[j] and turn==j", "vars": {"b_f0": _b("flag0 = 1", "ink", "accent"), "b_f1": _b("flag1 = 1", "ink", "accent"), "b_t": _b("turn = 0", "warning", "warning")}},
        {"p": 1, "pcs": (2, 2), "cs": [], "caption": "P1 spins while flag0 and turn == 0 — both true.",
         "status": "P1 spins", "vars": {"b_f0": _b("flag0 = 1", "ink", "accent"), "b_f1": _b("flag1 = 1", "ink", "accent"), "b_t": _b("turn = 0", "warning", "warning")}},
        {"p": 0, "pcs": (2, 2), "cs": [0], "caption": "P0's guard: flag1 and turn == 1 — turn is 0, so false: P0 passes and enters alone.",
         "status": "P0 enters", "vars": {"b_f0": _b("flag0 = 1", "ink", "accent"), "b_f1": _b("flag1 = 1", "ink", "accent"), "b_t": _b("turn = 0", "success", "success")}},
        {"p": 0, "pcs": (4, 2), "cs": [], "caption": "P0 leaves and clears flag0; P1's guard then clears and P1 enters. Option B gives ME + progress + bounded waiting (all verified by exhaustive enumeration).",
         "status": "B correct", "vars": {"b_f0": _b("flag0 = 0", "ink"), "b_f1": _b("flag1 = 1", "ink", "accent"), "b_t": _b("turn = 0", "success", "success")}},
        {"p": 1, "pcs": (4, 3), "cs": [1], "caption": "P1 enters. Key of GATE 2001-a-47: B — flag[j] = true and turn = j.",
         "status": "answer B", "vars": {"b_f0": _b("flag0 = 0", "ink"), "b_f1": _b("flag1 = 1", "ink", "accent"), "b_t": _b("turn = 0", "success", "success")}},
    ]
    return ev_scene("os-peterson-and-locks-p2001a", "GATE 2001: the guard predicate",
                    "Which P makes Peterson's algorithm correct? Only 'flag[j] = true and turn = j'; the other three predicates fail, each verified by exhaustive enumeration.",
                    (P0L, P1L), events, ["b_f0", "b_f1", "b_t"], h=380, status0="cse-2001-a-47")


# ── 18. PYQ walkthrough: cse-2001-b-67 (check-then-set on two resources) ─────
def pyq_2001b():
    me, dead = L.res_me_violations(False)
    assert me and dead
    me2, dead2 = L.res_me_violations(True)
    assert me2 and not dead2
    order = ["S1", "Q3", "S2", "Q4", "S3", "Q1", "S4", "Q2", "S5", "Q5", "S6", "Q7", "Q6", "Q7"]
    raw = L.res_trace(order)
    caps = [
        "P1's S1: is R1 busy? No — pass.",
        "P2's Q3: is R1 busy? Still no — pass. Both now believe R1 is free for them.",
        "P1's S2: R1 := busy.",
        "P2's Q4: R1 := busy (again).",
        "P1's S3: is R2 busy? No — pass.",
        "P2's Q1: is R2 busy? Still no — pass.",
        "P1's S4: R2 := busy.",
        "P2's Q2: R2 := busy (again).",
        "P1's S5: uses R1 and R2 — inside the 'critical section'.",
        "P2's Q5: uses R1 and R2 too — MUTUAL EXCLUSION VIOLATED. The check-then-set is two statements, not one atomic step. (The bank's stored answer for (a) says 'guaranteed' — wrong; see _errata/os.md.)",
    ]
    events = []
    for e, cap in zip(raw[:10], caps):
        R = e["R"]
        events.append({"p": 0 if e["op"][0] == "S" else 1, "pcs": (0, 0), "cs": e["cs"], "caption": cap,
                       "status": e["note"][:46],
                       "vars": {"b_r1": _b(f"R1 = {'busy' if R['R1'] else 'free'}", "danger" if R["R1"] else "success", "danger" if R["R1"] else "none"),
                                "b_r2": _b(f"R2 = {'busy' if R['R2'] else 'free'}", "danger" if R["R2"] else "success", "danger" if R["R2"] else "none")}})
    lines = (["S1 while R1 busy", "S2 R1=busy", "S3 while R2 busy", "S4 R2=busy", "S5 use both", "S6/S7 free"],
             ["Q3 while R1 busy", "Q4 R1=busy", "Q1 while R2 busy", "Q2 R2=busy", "Q5 use both", "Q6/Q7 free"])
    return ev_scene("os-peterson-and-locks-p2001b", "GATE 2001 b67: check-then-set on two resources",
                    "Each process checks a resource is free, then sets it busy — but the check and the set are separate statements. Interleave them and both processes use both resources.",
                    lines, events, ["b_r1", "b_r2"], h=390, status0="cse-2001-b-67")


# ── 19. PYQ walkthrough: cse-2002-b-66 (non-atomic TAS) ── same scene as tas_race
def pyq_2002():
    return tas_race()


# ── 20. PYQ walkthrough: cse-2012-cs-32 (fetch-and-add lock bug) ────────────
def pyq_2012():
    ev = L.faa_lock_trace()
    stats = ["L = 1 (P1 holds)", "P2 FA: old=1, L=2", "P2 body: L=1", "P2 FA again: old=1", "P1 releases: L=0 (free!)", "P2 body: L=1 — BUG", "P3 FA: old=1", "stuck forever"]

    def build(W):
        wide = W > 400
        pad = 16 if wide else 10
        bw = 200 if wide else (W - 3 * pad) / 2
        els = [
            {"id": "b_l", "type": "box", "x": pad, "y": 50, "w": bw, "h": 50, "label": "L = 1", "mono": True, "size": 16},
            {"id": "b_note", "type": "text", "x": pad + bw + pad, "y": 84, "text": "", "size": 15 if wide else 12},
            {"id": "log", "type": "stack", "x": pad, "y": 126, "w": W - 2 * pad, "cellH": 30, "items": [], "cap": 8, "label": "event log"},
            {"id": "know", "type": "text", "x": W / 2, "y": 420, "text": "", "anchor": "middle", "size": 15 if wide else 12, "weight": "bold"},
        ]
        steps = []
        for i, e in enumerate(ev):
            danger = i >= 3
            free = e["L"] == 0
            steps.append({"caption": e["note"], "patches": [
                {"id": "b_l", "set": {"label": f"L = {e['L']}", "tone": "danger" if danger else ("success" if free else "warning"),
                                     "fill": "danger" if danger else ("success" if free else "warning")}},
                {"id": "b_note", "set": {"text": e["op"]}},
                {"id": "log", "set": {"items": [str(j + 1) + ". " + ev[j]["op"] for j in range(i + 1)]}},
                {"id": "know", "set": {"text": stats[i], "tone": "danger" if danger else "ink"}},
            ]})
        return {"title": "GATE 2012: the fetch-and-add lock fails", "height": 456 if wide else 486, "intro": "", "elements": els, "steps": steps}
    spec = R(build)
    spec["intro"] = ("AcquireLock(L){ while (Fetch_And_Add(L,1)) L = 1; } ReleaseLock(L){ L = 0; }. The waiter's loop body can land AFTER the holder's release, "
                     "leaving L non-zero while the lock is actually free — no one can ever acquire again. That is option B of GATE 2012.")
    return spec


SCENES = {
    "os-peterson-and-locks-entry": peterson_entry,
    "os-peterson-and-locks-proof": peterson_proof,
    "os-peterson-and-locks-bound": peterson_bounded,
    "os-peterson-and-locks-race": lock2_race,
    "os-peterson-and-locks-noturn": broken_peterson,
    "os-peterson-and-locks-alt": alternation,
    "os-peterson-and-locks-dekker": dekker,
    "os-peterson-and-locks-tas": tas_lock,
    "os-peterson-and-locks-tasrace": tas_race,
    "os-peterson-and-locks-cas": cas_lock,
    "os-peterson-and-locks-swap": swap_lock,
    "os-peterson-and-locks-ticket": ticket_lock,
    "os-peterson-and-locks-busy": busy_wait,
    "os-peterson-and-locks-mutex": mutex_lock,
    "os-peterson-and-locks-prio": priority_inversion,
    "os-peterson-and-locks-bakery": bakery,
    "os-peterson-and-locks-p2001a": pyq_2001a,
    "os-peterson-and-locks-p2001b": pyq_2001b,
    "os-peterson-and-locks-p2002": pyq_2002,
    "os-peterson-and-locks-p2012": pyq_2012,
}

if __name__ == "__main__":
    for name, fn in SCENES.items():
        spec = fn()
        for s in spec["steps"]:
            assert len(s["caption"]) <= 400, f"{name}: caption too long ({len(s['caption'])})"
        assert 8 <= len(spec["steps"]) <= 25, f"{name}: {len(spec['steps'])} steps (need 8-25)"
        print(L.save_viz(name, spec))
