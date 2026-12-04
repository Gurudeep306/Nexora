"""Scenes for OS Chapter 1, Lesson 1 (kinds of operating systems), generated
from oslib_c1_01 (the reference simulator every number comes from).

    python3 content/gate-notes/_checks/os/_viz_ch1_l01.py --write   # regenerate
    python3 content/gate-notes/_checks/os/_viz_ch1_l01.py           # check they are current

Scene names all start with os-kinds-of-os- (max 40 chars).
"""
import sys
import pathlib
from fractions import Fraction as F

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from schedlib import save_viz  # noqa: E402
from _vizkit import responsive, num, bars  # noqa: E402
from oslib_c1_01 import (  # noqa: E402
    simulate, util, util_model, spooling, lpt, single_cpu_makespan, split_work,
    rms_bound, rms_schedule, battery, BOOT, INTERRUPT, KINDS, JOB_A, JOB_B, JOB_C,
    fmt, pct,
)

IDLE_TONE = {"idle": "warning"}


def seg_bars(seg, tones=None):
    t = dict(IDLE_TONE)
    if tones:
        t.update(tones)
    return bars([(s, e, l) for s, e, l in seg], t)


# ── 1. The OS as the layer between programs and hardware ───────────────────
def layers():
    def build(W):
        wide = W > 400
        cx = W / 2
        els = [
            {"id": "apps", "type": "box", "x": cx - 170 if wide else cx - 140, "y": 36, "w": 340 if wide else 280, "h": 52, "label": "user programs (browser, compiler, games)", "tone": "ink", "size": 13 if wide else 12},
            {"id": "os", "type": "box", "x": cx - 170 if wide else cx - 140, "y": 150, "w": 340 if wide else 280, "h": 52, "label": "operating system (kernel)", "tone": "accent", "fill": "accent", "size": 13 if wide else 12},
            {"id": "hw", "type": "box", "x": cx - 170 if wide else cx - 140, "y": 264, "w": 340 if wide else 280, "h": 52, "label": "hardware: CPU, memory, disk, devices", "size": 13 if wide else 12},
            {"id": "down", "type": "arrow", "from": "apps", "to": "os", "label": "system call (trap)", "curve": -0.15},
            {"id": "up", "type": "arrow", "from": "hw", "to": "os", "label": "interrupts", "curve": 0.15, "tone": "info"},
            {"id": "rm", "type": "text", "x": 20 if wide else 14, "y": 340, "text": "", "size": 13 if wide else 12, "weight": "bold"},
            {"id": "em", "type": "text", "x": 20 if wide else 14, "y": 366, "text": "", "size": 13 if wide else 12},
        ]
        return {"title": "What an operating system sits between", "height": 400 if wide else 420,
                "intro": "Three layers: your programs on top, the hardware at the bottom, and the operating system in between. Programs never touch the hardware directly.",
                "elements": els,
                "steps": [
                    {"caption": "A computer is one CPU, one memory, a few devices — and many programs that all want them at once. Something has to stand in between.",
                     "patches": []},
                    {"caption": "At the top are the user programs: a browser, a compiler, a game. They only see files, windows and sockets — never the raw hardware.",
                     "patches": [{"id": "apps", "set": {"tone": "accent"}}]},
                    {"caption": "At the bottom is the hardware: one CPU, the memory, the disk, the keyboard, the network card. Only one program can use them safely at a time.",
                     "patches": [{"id": "hw", "set": {"tone": "ink"}}, {"id": "apps", "set": {"tone": "ink"}}]},
                    {"caption": "In the middle sits the operating system, the kernel. Its first job is to be the resource manager: it divides the CPU, memory and devices among all the programs fairly and safely.",
                     "patches": [{"id": "os", "set": {"tone": "accent", "fill": "accent"}}, {"id": "rm", "set": {"text": "role 1: resource manager"}}]},
                    {"caption": "A program asks the OS for hardware through a system call: open a file, send a packet, draw a pixel. The CPU traps into the kernel, does the work, and returns — the arrow downward.",
                     "patches": [{"id": "down", "set": {"tone": "accent"}}]},
                    {"caption": "The hardware talks back with interrupts: a disk finishes a read, a key is pressed, a timer fires. The arrow goes upward into the kernel.",
                     "patches": [{"id": "up", "set": {"tone": "info"}}]},
                    {"caption": "The second job of the OS is to be an extended machine: it hides the messy details (sectors, registers, interrupt vectors) behind clean abstractions like files and processes. That is why programs are portable.",
                     "patches": [{"id": "em", "set": {"text": "role 2: extended machine"}}]},
                    {"caption": "So the OS is both a referee (who gets which resource, when) and a magician (hardware looks nicer than it is). Every kind of operating system in this lesson is a different answer to: how do we share one machine among many users and jobs?",
                     "patches": []},
                ]}
    return responsive(build)


# ── 2. Batch: the resident monitor runs jobs one after another ──────────────
BATCH_JOBS = [("J1", 6), ("J2", 4), ("J3", 5), ("J4", 3)]


def batch():
    T = single_cpu_makespan(BATCH_JOBS)

    def build(W):
        wide = W > 400
        pad = 20 if wide else 14
        seg = []
        t = 0
        for n, m in BATCH_JOBS:
            seg.append((t, t + m, n))
            t += m
        els = [
            {"id": "q", "type": "queue", "x": pad, "y": 40, "cell": 44 if wide else 40, "items": [n for n, _ in BATCH_JOBS], "cap": 4, "label": "job queue (cards / tape)", "mono": True},
            {"id": "mon", "type": "box", "x": pad, "y": 130, "w": 220 if wide else 180, "h": 50, "label": "resident monitor (always in memory)", "tone": "accent", "fill": "accent", "size": 12 if wide else 11},
            {"id": "arr", "type": "arrow", "from": "q", "to": "mon"},
            {"id": "g", "type": "gantt", "x": pad, "y": 210 if wide else 224, "w": W - 2 * pad, "h": 40, "t0": 0, "t1": T, "bars": [], "cursor": 0, "label": "CPU — one job at a time, no idle"},
            {"id": "out", "type": "box", "x": pad, "y": 290 if wide else 308, "w": 150, "h": 44, "label": "line printer", "tone": "muted", "size": 12},
            {"id": "note", "type": "text", "x": W - pad, "y": 312 if wide else 368, "anchor": "end", "text": "", "size": 13 if wide else 12},
        ]
        return {"title": "Batch system: the resident monitor keeps the CPU busy", "height": 380 if wide else 430,
                "intro": f"Four jobs wait in the queue. The resident monitor — a small program that must always stay in main memory — loads the next job whenever the CPU is free. Total work {T} minutes; the CPU never idles.",
                "elements": els, "steps": batch_steps(seg, T)}
    return responsive(build)


def batch_steps(seg, T):
    out = []
    shown = []
    q = [n for n, _ in BATCH_JOBS]
    for i, (s, e, n) in enumerate(seg):
        shown.append({"from": num(s), "to": num(e), "label": n})
        rest = [m for m, _ in BATCH_JOBS[i + 1:]]
        out.append({
            "caption": f"The monitor loads {n} from the queue into memory and gives it the CPU. It runs {n} for {e - s} minutes, alone — there is nobody to switch to. Still waiting: {', '.join(rest) if rest else 'nobody'}.",
            "patches": [
                {"id": "g", "set": {"bars": [dict(b) for b in shown], "cursor": num(e)}},
                {"id": "q", "set": {"items": rest, "highlight": []}},
            ],
        })
        out.append({
            "caption": f"{n} finishes at t = {e} and its output goes to the printer. The monitor immediately loads the next job: the CPU switches directly from one job to the next, so it never sits idle.",
            "patches": [
                {"id": "g", "set": {"bars": [dict(b) for b in shown], "cursor": num(e)}},
                {"id": "out", "set": {"tone": "info", "label": f"printer: {n} done"}},
            ],
        })
    out.append({
        "caption": f"All four jobs are done at t = {T}. CPU utilisation 100 % with zero idle time — but the programmer is long gone: in a batch system nobody is watching, so the only goal is throughput. The catch: the loader/monitor itself must reside in main memory under all circumstances, which is why early GATE questions ask about it.",
        "patches": [{"id": "note", "set": {"text": f"makespan {T} min, utilisation 100 %"}},
                    {"id": "out", "set": {"tone": "muted", "label": "line printer"}}],
    })
    return out


# ── 3. Spooling: printing overlaps with computing ───────────────────────────
def spool():
    n_jobs, lines, ppm, cpu_min = 3, 300, 150, 1
    cpu_busy, print_min, mk, blocked = spooling(n_jobs, lines, ppm, cpu_min)
    cpu_seg = [(i, i + 1, f"J{i + 1}") for i in range(n_jobs)] + [(n_jobs, int(mk), "idle")]
    prt_seg = [(i * 2, i * 2 + 2, f"J{i + 1}") for i in range(n_jobs)]

    def build(W):
        wide = W > 400
        pad = 20 if wide else 14
        T = int(mk)
        els = [
            {"id": "gc", "type": "gantt", "x": pad, "y": 36, "w": W - 2 * pad, "h": 36, "t0": 0, "t1": T, "bars": [], "cursor": 0, "label": "CPU"},
            {"id": "gp", "type": "gantt", "x": pad, "y": 126 if wide else 126, "w": W - 2 * pad, "h": 36, "t0": 0, "t1": T, "bars": [], "cursor": 0, "label": "printer (150 lines/min)"},
            {"id": "disk", "type": "box", "x": pad, "y": 206 if wide else 206, "w": 210 if wide else 180, "h": 44, "label": "spool on disk", "tone": "info", "fill": "info", "size": 12},
            {"id": "l1", "type": "text", "x": pad, "y": 266 if wide else 268, "text": "each job writes its output here (a fast disk write)", "size": 12},
            {"id": "l2", "type": "text", "x": pad, "y": 288 if wide else 290, "text": "the printer drains the queue in the background", "size": 12},
            {"id": "note", "type": "text", "x": W - pad, "y": 228 if wide else 314, "anchor": "end", "text": "", "size": 13 if wide else 12, "weight": "bold"},
        ]
        return {"title": "Spooling: the printer works while the CPU does something else", "height": 324 if wide else 346,
                "intro": f"Three jobs each print {lines} lines. The printer does {ppm} lines/min, so printing takes {fmt(print_min)} min; each job needs only {cpu_min} min of CPU. With spooling, output goes to a disk buffer and the printer drains it in the background.",
                "elements": els, "steps": spool_steps(cpu_seg, prt_seg, T, int(cpu_busy), int(print_min), int(blocked))}
    return responsive(build)


def spool_steps(cpu_seg, prt_seg, T, cpu_busy, print_min, blocked):
    out = []
    cshow, pshow = [], []
    for i in range(3):
        cshow.append((i, i + 1, f"J{i + 1}"))
        out.append({
            "caption": f"J{i + 1} runs on the CPU for 1 minute. Its 300 lines of output go to the spool buffer on disk — a fast write, not the slow printer.",
            "patches": [
                {"id": "gc", "set": {"bars": seg_bars(cshow), "cursor": i + 1}},
                {"id": "disk", "set": {"tone": "accent", "fill": "accent"}},
            ],
        })
        pshow.append((i * 2, i * 2 + 2, f"J{i + 1}"))
        out.append({
            "caption": f"Meanwhile the printer drains the spool in the background: it prints J{i + 1}'s 300 lines at 150 lines/min, taking 2 minutes (bar {i * 2}–{i * 2 + 2}). The CPU never waits for it.",
            "patches": [
                {"id": "gp", "set": {"bars": seg_bars(pshow), "cursor": i * 2 + 2}},
                {"id": "disk", "set": {"tone": "info", "fill": "info"}},
            ],
        })
    out.append({
        "caption": f"After {cpu_busy} minutes the CPU has done all the computing and idles for the rest. The printer keeps draining the spool: J1 prints 0–2, J2 2–4, J3 4–6. Total makespan {T} min, but the CPU was busy only {cpu_busy} of them.",
        "patches": [{"id": "gc", "set": {"bars": seg_bars(cpu_seg), "cursor": T}},
                    {"id": "gp", "set": {"bars": seg_bars(prt_seg), "cursor": T}}],
    })
    out.append({
        "caption": f"Without spooling, the CPU would block on the slow printer for the whole {blocked} min of printing. Spooling (Simultaneous Peripheral Operations On-Line) overlaps slow I/O with computation: the printer is the classic spooled device — a terminal or a disk is not, because they are interactive or already fast.",
        "patches": [{"id": "note", "set": {"text": f"CPU busy {cpu_busy}/{T} min instead of 0/{T}"}}],
    })
    return out


# ── 4. Multiprogramming fills the CPU's idle time ───────────────────────────
def multiprog():
    sims = []
    for jobs in ([JOB_A], [JOB_A, JOB_B], [JOB_A, JOB_B, JOB_C]):
        seg, mk, busy, idle = simulate(jobs)
        sims.append((jobs, seg, mk, busy, idle))

    def build(W):
        wide = W > 400
        pad = 20 if wide else 14
        ys = [36, 116, 196] if wide else [36, 122, 208]
        labels = ["1 job in memory (A)", "2 jobs (A + B)", "3 jobs (A + B + C)"]
        els = []
        for i, (jobs, seg, mk, busy, idle) in enumerate(sims):
            els.append({"id": f"g{i}", "type": "gantt", "x": pad, "y": ys[i], "w": W - 2 * pad, "h": 34,
                        "t0": 0, "t1": mk, "bars": [], "cursor": 0, "label": labels[i]})
        els.append({"id": "note", "type": "text", "x": W / 2, "y": (286 if wide else 288), "anchor": "middle", "text": "", "size": 13 if wide else 12, "weight": "bold"})
        return {"title": "Multiprogramming: another job fills the idle time", "height": 340 if wide else 360,
                "intro": "Job A computes 30, waits for I/O 70, computes 30. Job B computes 80, waits 20, computes 20. Watch what happens to the CPU when a second (and third) job joins memory.",
                "elements": els, "steps": multiprog_steps(sims)}
    return responsive(build)


def multiprog_steps(sims):
    out = []
    for i, (jobs, seg, mk, busy, idle) in enumerate(sims):
        shown = []
        for s, e, l in seg:
            shown.append({"from": num(s), "to": num(e), "label": l})
            cap = (f"{l} runs {s}–{e}." if l != "idle" else
                   f"Nobody is ready: the CPU sits IDLE from {s} to {e} because the job(s) in memory are waiting for I/O.")
            out.append({
                "caption": cap,
                "patches": [{"id": f"g{i}", "set": {"bars": seg_bars(seg[:seg.index((s, e, l)) + 1]), "cursor": num(e)}}],
            })
        u = util(seg, mk)
        out.append({
            "caption": f"Degree of multiprogramming {len(jobs)}: makespan {mk}, CPU busy {busy}, idle {idle} — utilisation {fmt(u)} = {pct(u)} %."
                       + (" The idle gap from the single job is completely covered by the other job." if i == 1 else
                          (" One job alone: 70 of 130 minutes idle." if i == 0 else " A third, mostly-I/O job lengthens the tail: more jobs is not automatically better.")),
            "patches": [{"id": f"g{i}", "set": {"bars": seg_bars(seg)}}],
        })
    out.append({
        "caption": "The rule: whenever the running job blocks for I/O, the OS picks another job from memory instead of idling. Degree 1: 46.2 % utilisation. Degree 2: 100 %. That switch is exactly what GATE 2002 asks you to recognise as the essence of a multiprogrammed OS.",
        "patches": [{"id": "note", "set": {"text": "utilisation 46.2 % → 100 % as jobs join memory"}}],
    })
    return out


# ── 5. The utilisation curve U(n) = 1 − p^n ─────────────────────────────────
def util_curve():
    ns = list(range(1, 7))

    def build(W):
        wide = W > 400
        pad = 20 if wide else 14
        els = [
            {"id": "c1", "type": "chart", "x": pad, "y": 40, "w": W - 2 * pad, "h": 130, "bars": [{"label": f"n={n}", "value": 0} for n in ns], "max": 100, "unit": " %", "label": "CPU utilisation, each job I/O-bound 50 % of the time"},
            {"id": "c2", "type": "chart", "x": pad, "y": 220 if wide else 226, "w": W - 2 * pad, "h": 110, "bars": [{"label": f"n={n}", "value": 0} for n in ns], "max": 100, "unit": " %", "label": "each job I/O-bound 80 % of the time"},
            {"id": "f", "type": "text", "x": W / 2, "y": 368 if wide else 372, "anchor": "middle", "text": "", "size": 13 if wide else 12, "weight": "bold"},
        ]
        return {"title": "How utilisation grows with the number of jobs in memory", "height": 420 if wide else 430,
                "intro": "Model: each of the n processes spends a fraction p of its time waiting for I/O, independently. The CPU is idle only when ALL n are waiting: probability p^n. So utilisation U(n) = 1 − p^n.",
                "elements": els, "steps": util_steps(ns)}
    return responsive(build)


def util_steps(ns):
    out = [{
        "caption": "The model: each of the n processes in memory spends a fraction p of its time blocked on I/O, independently of the others. The CPU can only be idle when every one of them is blocked at the same moment.",
        "patches": []},
        {
        "caption": "Start with one process that is I/O-bound half the time (p = 0.5). The CPU is idle exactly when that process waits for I/O: 50 % of the time. Utilisation 50 %.",
        "patches": [{"id": "c1", "set": {"bars": [{"label": "n=1", "value": 50.0}] + [{"label": f"n={n}", "value": 0} for n in ns[1:]]}}],
    }]
    for i, n in enumerate(ns[1:], start=2):
        v1 = pct(util_model(n, F(1, 2)))
        v2 = pct(util_model(n, F(4, 5)))
        out.append({
            "caption": f"n = {n}: the CPU is idle only if all {n} processes happen to be in I/O at once — probability p^n = {fmt(F(1, 2) ** n)}. Utilisation 1 − p^n = {v1} %. With p = 0.8 the idle probability is {fmt(F(4, 5) ** n)}, so utilisation is only {v2} %: I/O-bound-heavy loads need many more jobs.",
            "patches": [
                {"id": "c1", "set": {"bars": [{"label": f"n={k}", "value": pct(util_model(k, F(1, 2)))} for k in ns[:i]] + [{"label": f"n={k}", "value": 0} for k in ns[i:]]}},
                {"id": "c2", "set": {"bars": [{"label": f"n={k}", "value": pct(util_model(k, F(4, 5)))} for k in ns[:i]] + [{"label": f"n={k}", "value": 0} for k in ns[i:]]}},
            ],
        })
    out.append({
        "caption": "The curve saturates: p = 0.5 gives 50, 75, 87.5, 93.8, 96.9, 98.4 % for n = 1…6 — each extra job buys less. This is why multiprogramming works and also why its gains flatten: U(n) = 1 − p^n.",
        "patches": [{"id": "f", "set": {"text": "U(n) = 1 − p^n"}}],
    })
    return out


# ── 6. Time sharing: many users, small slices ───────────────────────────────
def rr_simple(jobs, q):
    from collections import deque
    rem = {n: b for n, b in jobs}
    t = 0
    seg = []
    dq = deque(n for n, _ in jobs)
    first = {}
    while dq:
        n = dq.popleft()
        run = min(q, rem[n])
        if n not in first:
            first[n] = t
        seg.append((t, t + run, n))
        t += run
        rem[n] -= run
        if rem[n] > 0:
            dq.append(n)
    return seg, t, first


def timeshare():
    USERS = [("U1", 40), ("U2", 40), ("U3", 40)]
    Q = 20
    seg, T, first = rr_simple(USERS, Q)

    def build(W):
        wide = W > 400
        pad = 20 if wide else 14
        els = [
            {"id": "u1", "type": "node", "cx": pad + 60 if wide else pad + 46, "cy": 44, "r": 26, "label": "U1", "size": 13},
            {"id": "u2", "type": "node", "cx": W / 2 if wide else W / 2, "cy": 44, "r": 26, "label": "U2", "size": 13},
            {"id": "u3", "type": "node", "cx": (W - pad - 60) if wide else (W - pad - 46), "cy": 44, "r": 26, "label": "U3", "size": 13},
            {"id": "cpu", "type": "box", "x": W / 2 - 90, "y": 96 if wide else 92, "w": 180, "h": 42, "label": "one CPU, slices of q = 20 ms", "tone": "accent", "fill": "accent", "size": 12 if wide else 11},
            {"id": "a1", "type": "arrow", "from": "u1", "to": "cpu"},
            {"id": "a2", "type": "arrow", "from": "u2", "to": "cpu"},
            {"id": "a3", "type": "arrow", "from": "u3", "to": "cpu"},
            {"id": "g", "type": "gantt", "x": pad, "y": 170 if wide else 166, "w": W - 2 * pad, "h": 38, "t0": 0, "t1": T, "bars": [], "cursor": 0, "label": "time-shared CPU (round robin, q = 20)"},
            {"id": "note", "type": "text", "x": W / 2, "y": 246 if wide else 240, "anchor": "middle", "text": "", "size": 13 if wide else 12, "weight": "bold"},
        ]
        return {"title": "Time sharing: three users, one CPU, 20 ms slices", "height": 300 if wide else 300,
                "intro": f"Three users each need 40 ms of CPU. The OS gives each a 20 ms slice in turn (round robin). Watch the first answer reach every user quickly — the point of time sharing.",
                "elements": els, "steps": timeshare_steps(seg, T, first, Q)}
    return responsive(build)


def timeshare_steps(seg, T, first, Q):
    out = [{
        "caption": "Three users sit at terminals, each with a 40 ms job. Only one CPU exists — the slices below are how they share it.",
        "patches": [{"id": "u1", "set": {"tone": "accent"}}, {"id": "u2", "set": {"tone": "accent"}}, {"id": "u3", "set": {"tone": "accent"}}],
    }]
    shown = []
    for s, e, l in seg:
        shown.append({"from": num(s), "to": num(e), "label": l})
        tag = "first turn — this is the user's response time" if l not in [x[2] for x in seg[:seg.index((s, e, l))]] else "next slice"
        out.append({
            "caption": f"t = {s}–{e}: {l} gets the CPU for at most q = {Q} ms ({tag}; first turn at {first[l]} ms)." + (" The slice is not used up — the request is done." if e - s < Q else ""),
            "patches": [{"id": "g", "set": {"bars": [dict(b) for b in shown], "cursor": num(e)}},
                        {"id": l.lower(), "set": {"tone": "accent", "fill": "accent"}}],
        })
    out.append({
        "caption": f"All done at t = {T}. First answers (response times): U1 {first['U1']}, U2 {first['U2']}, U3 {first['U3']} ms. Nobody waited longer than (n−1)·q = 2×20 = 40 ms for a first reply — every user feels they have the machine, because each gets a turn within a bounded time.",
        "patches": [{"id": "note", "set": {"text": f"max first reply = (n−1)q = {2 * Q} ms"}},
                    {"id": "u1", "set": {"tone": "success", "fill": "none"}},
                    {"id": "u2", "set": {"tone": "success", "fill": "none"}},
                    {"id": "u3", "set": {"tone": "success", "fill": "none"}}],
    })
    return out


# ── 7. Multiprocessing: two CPUs ────────────────────────────────────────────
MP_JOBS = [("A", 12), ("B", 8), ("C", 6), ("D", 4)]


def multiproc():
    c1, c2, mk2 = lpt(MP_JOBS)
    mk1 = single_cpu_makespan(MP_JOBS)

    def cpu_seg(cpu):
        seg, t = [], 0
        for n, m in cpu:
            seg.append((t, t + m, n))
            t += m
        return seg, t

    s1, t1 = cpu_seg(MP_JOBS)
    sa, ta = cpu_seg(c1)
    sb, tb = cpu_seg(c2)

    def build(W):
        wide = W > 400
        pad = 20 if wide else 14
        els = [
            {"id": "g0", "type": "gantt", "x": pad, "y": 36, "w": W - 2 * pad, "h": 34, "t0": 0, "t1": mk1, "bars": [], "cursor": 0, "label": "one CPU"},
            {"id": "g1", "type": "gantt", "x": pad, "y": 116 if wide else 122, "w": W - 2 * pad, "h": 34, "t0": 0, "t1": mk2, "bars": [], "cursor": 0, "label": "CPU 1"},
            {"id": "g2", "type": "gantt", "x": pad, "y": 190 if wide else 202, "w": W - 2 * pad, "h": 34, "t0": 0, "t1": mk2, "bars": [], "cursor": 0, "label": "CPU 2"},
            {"id": "note", "type": "text", "x": W / 2, "y": 262 if wide else 272, "anchor": "middle", "text": "", "size": 13 if wide else 12, "weight": "bold"},
        ]
        return {"title": "Multiprocessing: the same jobs on two CPUs", "height": 320 if wide else 330,
                "intro": f"Four jobs A 12, B 8, C 6, D 4 minutes. On one CPU they take {mk1} min. The OS spreads them over two CPUs, longest job first, so the loads balance.",
                "elements": els, "steps": multiproc_steps(s1, mk1, sa, sb, mk2)}
    return responsive(build)


def multiproc_steps(s1, mk1, sa, sb, mk2):
    out = []
    shown = []
    for s, e, l in s1:
        shown.append({"from": num(s), "to": num(e), "label": l})
        out.append({
            "caption": f"One CPU runs the jobs in order: {l} from {s} to {e}.",
            "patches": [{"id": "g0", "set": {"bars": [dict(b) for b in shown], "cursor": num(e)}}],
        })
    out.append({
        "caption": f"One CPU finishes at t = {mk1}. Now two CPUs: A (12) goes to CPU 1, B (8) to CPU 2, then C (6) joins the shorter load (CPU 2, now 14), and D (4) joins CPU 1 (now 16).",
        "patches": [{"id": "g0", "set": {"bars": [dict(b) for b in shown]}}],
    })
    for seg, gid in ((sa, "g1"), (sb, "g2")):
        shown2 = []
        for s, e, l in seg:
            shown2.append({"from": num(s), "to": num(e), "label": l})
            out.append({
                "caption": f"{'CPU 1' if gid == 'g1' else 'CPU 2'}: {l} runs {s}–{e}.",
                "patches": [{"id": gid, "set": {"bars": [dict(b) for b in shown2], "cursor": num(e)}}],
            })
    sp = F(mk1, mk2)
    out.append({
        "caption": f"Both CPUs finish by t = {mk2} (CPU 1: A then D = 16, CPU 2: B then C = 14). Speedup = {mk1}/{mk2} = {fmt(sp)} = {float(sp):.3f}, not 2: the two loads cannot be split perfectly, so efficiency is {fmt(F(mk1, 2 * mk2))} = {pct(F(mk1, 2 * mk2))} %. Multiprocessing = several CPUs in one machine; the OS's job is to balance them.",
        "patches": [{"id": "note", "set": {"text": f"speedup {mk1}/{mk2} = {float(sp):.3f} (not 2)"}}],
    })
    return out


# ── 8. Distributed: several computers, one system ───────────────────────────
def distributed():
    total, nodes, comm = 120, 3, 8
    per = split_work(total, nodes, comm)

    def build(W):
        wide = W > 400
        pad = 20 if wide else 14
        cx = W / 2
        els = [
            {"id": "n1", "type": "node", "cx": cx - 150 if wide else cx - 110, "cy": 90, "r": 30, "label": "node 1", "size": 12},
            {"id": "n2", "type": "node", "cx": cx + 150 if wide else cx + 110, "cy": 90, "r": 30, "label": "node 2", "size": 12},
            {"id": "n3", "type": "node", "cx": cx, "cy": 190, "r": 30, "label": "node 3", "size": 12},
            {"id": "e12", "type": "arrow", "from": "n1", "to": "n2", "label": "messages", "tone": "info", "curve": 0.18},
            {"id": "e13", "type": "arrow", "from": "n1", "to": "n3"},
            {"id": "e23", "type": "arrow", "from": "n2", "to": "n3"},
            {"id": "work", "type": "box", "x": pad, "y": 260 if wide else 268, "w": 240 if wide else 200, "h": 46, "label": f"job: {total} ms of work", "size": 12 if wide else 11},
            {"id": "note", "type": "text", "x": W - pad if wide else pad, "y": 283 if wide else 336, "anchor": "end" if wide else "start", "text": "", "size": 13 if wide else 12, "weight": "bold"},
        ]
        return {"title": "Distributed system: three computers act as one", "height": 350 if wide else 380,
                "intro": "A distributed OS connects whole computers over a network. They share work by sending messages — which costs time, unlike sharing memory inside one machine.",
                "elements": els, "steps": [
                    {"caption": "Three complete computers, each with its own CPU, memory and disk. A distributed OS makes them behave like one system.",
                     "patches": [{"id": "n1", "set": {"tone": "accent"}}]},
                    {"caption": "Node 2 and node 3 join the system. Crucially there is NO shared memory between them.",
                     "patches": [{"id": "n2", "set": {"tone": "accent"}}, {"id": "n1", "set": {"tone": "ink"}}]},
                    {"caption": "Node 3 joins too. The only way these machines can cooperate is to send messages over the network — the arrows.",
                     "patches": [{"id": "n3", "set": {"tone": "accent"}}, {"id": "e12", "set": {"tone": "info"}}, {"id": "e13", "set": {"tone": "info"}}, {"id": "e23", "set": {"tone": "info"}}]},
                    {"caption": "A job of 120 ms of work arrives. Alone, one node would need the full 120 ms.",
                     "patches": [{"id": "work", "set": {"tone": "ink"}}, {"id": "n3", "set": {"tone": "ink"}}]},
                    {"caption": "The OS splits the job into three parts of 40 ms and sends each part to a node — the arrows are the messages carrying the work.",
                     "patches": [{"id": "work", "set": {"label": "120 ms split 3 ways", "tone": "accent"}}]},
                    {"caption": "Each node computes its 40 ms in parallel — all three run at the same time, which one machine cannot do.",
                     "patches": [{"id": "n1", "set": {"fill": "accent", "tone": "accent"}}, {"id": "n2", "set": {"fill": "accent", "tone": "accent"}}, {"id": "n3", "set": {"fill": "accent", "tone": "accent"}}]},
                    {"caption": f"Then the results are gathered back: each node sends its result onward, {comm} ms of communication per message, {comm * (nodes - 1)} ms of overhead in total.",
                     "patches": [{"id": "e12", "set": {"label": f"messages, {comm} ms each"}}]},
                    {"caption": f"Total time = 120/3 + {comm * (nodes - 1)} = {fmt(per)} ms, against 120 ms on one node: speedup 120/56 ≈ {round(float(F(120, per)), 2)}. Faster, but the network is now part of the computation — distributed systems trade shared memory for messages.",
                     "patches": [{"id": "note", "set": {"text": f"120 ms → {fmt(per)} ms (speedup ≈ {round(float(F(120, per)), 2)})"}}]},
                ]}
    return responsive(build)


# ── 9. Real-time: deadlines, not just speed ─────────────────────────────────
RT_OK = [("T1", 3, 10), ("T2", 4, 20)]
RT_BAD = [("T1", 9, 10), ("T2", 4, 20)]


def realtime():
    seg_ok, miss_ok = rms_schedule(RT_OK, 20)
    seg_bad, miss_bad = rms_schedule(RT_BAD, 40)
    u_ok = F(3, 10) + F(4, 20)
    u_bad = F(9, 10) + F(4, 20)

    def build(W):
        wide = W > 400
        pad = 20 if wide else 14
        els = [
            {"id": "g1", "type": "gantt", "x": pad, "y": 40, "w": W - 2 * pad, "h": 34, "t0": 0, "t1": 20, "bars": [], "cursor": 0, "ticks": [10, 20], "label": "feasible: T1 C=3 T=10, T2 C=4 T=20"},
            {"id": "g2", "type": "gantt", "x": pad, "y": 120 if wide else 126, "w": W - 2 * pad, "h": 34, "t0": 0, "t1": 40, "bars": [], "cursor": 0, "ticks": [10, 20, 30, 40], "label": "overloaded: T1 C=9 T=10, T2 C=4 T=20"},
            {"id": "dl", "type": "text", "x": pad, "y": 190 if wide else 200, "text": "ticks = deadlines", "size": 12 if wide else 11, "tone": "muted"},
            {"id": "note", "type": "text", "x": W / 2, "y": 224 if wide else 232, "anchor": "middle", "text": "", "size": 13 if wide else 12, "weight": "bold"},
        ]
        return {"title": "Real-time systems: the answer must arrive before the deadline", "height": 290 if wide else 300,
                "intro": "A real-time OS is judged on deadlines. Top: tasks T1 (3 ms every 10) and T2 (4 ms every 20) — rate-monotonic order, smaller period first. Bottom: T1's demand grows to 9 ms per period and deadlines start to be missed.",
                "elements": els, "steps": rt_steps(seg_ok, seg_bad, miss_bad, u_ok, u_bad)}
    return responsive(build)


def rt_steps(seg_ok, seg_bad, miss_bad, u_ok, u_bad):
    out = []
    shown = []
    for s, e, l in seg_ok:
        shown.append({"from": num(s), "to": num(e), "label": l})
        cap = (f"{l} runs {s}–{e}." if l != "idle" else f"idle {s}–{e}: both tasks are waiting for their next period.")
        cap += " Every job finishes before its deadline tick." if l != "idle" else ""
        out.append({"caption": cap, "patches": [{"id": "g1", "set": {"bars": seg_bars(seg_ok[:seg_ok.index((s, e, l)) + 1]), "cursor": num(e)}}]})
    out.append({
        "caption": f"Feasible case: utilisation 3/10 + 4/20 = {fmt(u_ok)} = {pct(u_ok)} %, below the 2-task rate-monotonic bound 2(2^(1/2)−1) ≈ 0.828. All deadlines (ticks) are met.",
        "patches": [{"id": "g1", "set": {"bars": seg_bars(seg_ok)}}],
    })
    shown = []
    for s, e, l in seg_bad:
        shown.append({"from": num(s), "to": num(e), "label": l})
        out.append({
            "caption": (f"{l} runs {s}–{e}." if l != "idle" else f"idle {s}–{e}.") + " Rate-monotonic order: the shorter period (T1, 10 ms) always goes first.",
            "patches": [{"id": "g2", "set": {"bars": seg_bars(seg_bad[:seg_bad.index((s, e, l)) + 1]), "cursor": num(e)}}],
        })
    miss = ", ".join(f"T1 at t = {d}" for d, n in miss_bad)
    out.append({
        "caption": f"Overloaded case: utilisation 9/10 + 4/20 = {fmt(u_bad)} > 0.828, so the bound warns trouble — and it happens: T1 misses its deadlines at {miss} (red). In a real-time OS a late answer is a wrong answer: deadlines are hard constraints, and the OS must guarantee them before admitting tasks.",
        "patches": [{"id": "g2", "set": {"bars": seg_bars(seg_bad)}},
                    {"id": "note", "set": {"text": f"missed deadlines: {miss}"}}],
    })
    return out


# ── 10. Embedded: one fixed job, forever ────────────────────────────────────
def embedded():
    # control loop: sample 2 ms, compute 4 ms, actuate 2 ms, every 10 ms
    cyc = [("s", 2), ("c", 4), ("a", 2)]
    seg = []
    t = 0
    for k in range(3):
        for l, m in cyc:
            seg.append((t, t + m, l))
            t += m
        seg.append((t, t + 2, "wait"))
        t += 2
    T = t

    def build(W):
        wide = W > 400
        pad = 20 if wide else 14
        els = [
            {"id": "g", "type": "gantt", "x": pad, "y": 60, "w": W - 2 * pad, "h": 40, "t0": 0, "t1": T, "bars": [], "cursor": 0, "ticks": [10, 20, 30], "label": "control loop, one cycle every 10 ms"},
            {"id": "leg", "type": "text", "x": pad, "y": 140 if wide else 148, "text": "s = read sensor (2 ms)   c = compute (4 ms)   a = actuate (2 ms)", "size": 12 if wide else 11},
            {"id": "note", "type": "text", "x": W / 2, "y": 176 if wide else 182, "anchor": "middle", "text": "", "size": 13 if wide else 12, "weight": "bold"},
        ]
        return {"title": "Embedded system: the same small loop, forever", "height": 230 if wide else 240,
                "intro": "A washing machine's controller does the same thing forever: read the water-level sensor, decide, switch the valve. Each cycle must finish within its 10 ms period.",
                "elements": els, "steps": emb_steps(seg, T)}
    return responsive(build)


def emb_steps(seg, T):
    names = {"s": "read sensor", "c": "compute control", "a": "actuate", "wait": "sleep until next tick"}
    out = []
    shown = []
    for s, e, l in seg:
        shown.append({"from": num(s), "to": num(e), "label": l})
        out.append({
            "caption": f"{s}–{e} ms: {names[l]}." + (" The loop then waits for the next 10 ms tick — the CPU is mostly idle, and that is fine: the deadline is the period, not the CPU time." if l == "wait" else ""),
            "patches": [{"id": "g", "set": {"bars": seg_bars(seg[:seg.index((s, e, l)) + 1]), "cursor": num(e)}}],
        })
    out.append({
        "caption": f"Three cycles done by t = {T}. Every cycle used 8 of its 10 ms — the embedded OS guarantees the loop always finishes in time (here with 2 ms to spare) and nothing else competes for the CPU. Embedded systems are fixed-function: there is no user, no multiprogramming, just one job that must never miss its period.",
        "patches": [{"id": "note", "set": {"text": f"8 of every 10 ms used; period met"}}],
    })
    return out


# ── 11. Mobile: battery as the real constraint ──────────────────────────────
def mobile():
    states = [("active", 200), ("idle", 20), ("sleep", F(1, 2))]
    duty = [F(2, 100), F(8, 100), F(9, 10)]
    avg, life = battery(4000, states, duty)

    def dec(x):
        x = F(x)
        return f"{float(x):g}"

    def build(W):
        wide = W > 400
        pad = 20 if wide else 14
        els = [
            {"id": "ch", "type": "chart", "x": pad, "y": 40, "w": W - 2 * pad, "h": 130, "bars": [{"label": s, "value": 0} for s, _ in states], "max": 200, "unit": " mA", "label": "current drawn in each state"},
            {"id": "tb", "type": "table", "x": pad if wide else 20, "y": 210 if wide else 216, "cellW": 150 if wide else 92, "cellH": 26, "rows": [["state", "current", "day share"]] + [[s, f"{dec(m)} mA", f"{pct(d)} %"] for (s, m), d in zip(states, duty)] + [["average", "", ""]], "header": True, "mono": True},
            {"id": "note", "type": "text", "x": W / 2, "y": 372 if wide else 380, "anchor": "middle", "text": "", "size": 13 if wide else 12, "weight": "bold"},
        ]
        return {"title": "Mobile OS: the battery decides what the OS may do", "height": 415 if wide else 425,
                "intro": "A phone battery holds 4000 mAh. The screen-on state draws 200 mA, idle 20 mA, sleep 0.5 mA. In a day the phone is active 2 %, idle 8 %, asleep 90 %. What is the average current, and how long does the battery last?",
                "elements": els, "steps": mobile_steps(states, duty, avg, life)}
    return responsive(build)


def mobile_steps(states, duty, avg, life):
    out = [{
        "caption": "The battery holds 4000 mAh. Everything the OS does is judged by how much current it draws: life = capacity / average current.",
        "patches": [{"id": "tb", "set": {"rows": [["state", "current", "share of day"]]}}],
    }]
    for i, (s, m) in enumerate(states):
        bars_ = [{"label": n, "value": (float(F(mm)) if j == i else (float(F(states[j][1])) if j < i else 0))} for j, (n, mm) in enumerate(states)]
        out.append({
            "caption": f"State “{s}” draws {fmt(m)} mA." + (" The screen and radios dominate." if s == "active" else " Idle still burns 20 mA — radios and the listening network." if s == "idle" else " Sleep current is half a milliamp: this is why a phone OS pushes everything into deep sleep."),
            "patches": [{"id": "ch", "set": {"bars": bars_}}],
        })
    def dec(x):
        x = F(x)
        return f"{float(x):g}"

    base = [["state", "current", "day share"]]
    for i, ((s, m), d) in enumerate(zip(states, duty)):
        out.append({
            "caption": f"In a typical day the phone is “{s}” for {pct(d)} % of the time.",
            "patches": [{"id": "tb", "set": {"rows": base + [[s, f"{dec(m)} mA", f"{pct(d)} %"] for (s, m), d in zip(states, duty[:i + 1])]}}],
        })
    rows = base + [[s, f"{dec(m)} mA", f"{pct(d)} %"] for (s, m), d in zip(states, duty)] + [["average", f"{float(avg):.2f} mA", "100 %"]]
    out.append({
        "caption": f"Weighted average current = 0.02×200 + 0.08×20 + 0.90×0.5 = {float(avg):.2f} mA. Battery life = 4000 / 6.05 ≈ {float(life):.0f} h ≈ {float(life) / 24:.1f} days.",
        "patches": [{"id": "tb", "set": {"rows": rows, "highlight": [[4, 1]]}},
                    {"id": "ch", "set": {"bars": [{"label": n, "value": float(F(m))} for n, m in states]}}],
    })
    out.append({
        "caption": "A mobile OS is a full time-sharing OS (apps, networking, touch) plus aggressive power management: it decides when to sleep the CPU, dim the screen and stop background apps, because battery life — not CPU utilisation — is the metric that matters on a phone.",
        "patches": [{"id": "note", "set": {"text": f"avg {float(avg):.2f} mA → ~{float(life) / 24:.1f} days"}}],
    })
    return out


# ── 12. Boot: from power button to login prompt ────────────────────────────
def boot():
    def build(W):
        wide = W > 400
        pad = 20 if wide else 14
        n = len(BOOT)
        short = ["Power on", "ROM fw", "POST", "Boot dev", "Loader", "Kernel", "Init"]
        els = []
        for i, (key, label, _) in enumerate(BOOT):
            if wide:
                bw, bh, x, y = 74, 46, pad + i * ((W - 2 * pad - 74) / (n - 1)), 100
            else:
                bw, bh, x, y = 160, 34, W / 2 - 80, 30 + i * 46
            els.append({"id": f"b{i}", "type": "box", "x": x, "y": y, "w": bw, "h": bh, "label": short[i], "size": 11, "tone": "muted"})
            if i:
                els.append({"id": f"ba{i}", "type": "arrow", "from": f"b{i - 1}", "to": f"b{i}", "tone": "muted", "hidden": True})
        els.append({"id": "note", "type": "text", "x": W / 2, "y": (196 if wide else 372), "anchor": "middle", "text": "", "size": 13 if wide else 12, "weight": "bold"})
        return {"title": "Boot: power button to login prompt in seven steps", "height": 250 if wide else 420,
                "intro": "What happens between pressing the power button and seeing the login screen? The machine builds itself up in stages, each handing control to the next.",
                "elements": els, "steps": boot_steps(wide)}
    return responsive(build)


def boot_steps(wide):
    out = []
    for i, (key, label, desc) in enumerate(BOOT):
        patches = [{"id": f"b{i}", "set": {"tone": "accent", "fill": "accent"}}]
        if i:
            patches.append({"id": f"ba{i}", "set": {"hidden": False, "tone": "accent"}})
            patches.append({"id": f"b{i - 1}", "set": {"tone": "success", "fill": "none"}})
        out.append({"caption": f"Step {i + 1}: {label}. {desc}", "patches": patches})
    out.append({
        "caption": "The chain ends at init, the first user process (PID 1): it starts the services and shows the login prompt. Notice the pattern — each stage loads the next bigger one; the OS is not present at power-on, it is built by the boot process.",
        "patches": [{"id": f"b{len(BOOT) - 1}", "set": {"tone": "success", "fill": "success"}},
                    {"id": "note", "set": {"text": "kernel up, init (PID 1) running"}}],
    })
    return out


# ── 13. Interrupt: how the hardware talks to the OS ─────────────────────────
def interrupt():
    keys = [k for k, _, _ in INTERRUPT]
    labs = ["run", "bell", "save", "jump", "ISR", "back"]

    def build(W):
        wide = W > 400
        pad = 20 if wide else 14
        if wide:
            pos = [(keys[0], 80, 80), (keys[1], 230, 80), (keys[2], 380, 80),
                   (keys[3], 520, 80), (keys[4], 380, 210), (keys[5], 160, 210)]
        else:
            pos = [(keys[i], W / 2 - 70 if i % 2 == 0 else W / 2 + 70, 40 + i * 52) for i in range(6)]
        els = [{"id": k, "type": "node", "cx": x, "cy": y, "r": 30 if wide else 24, "label": labs[i], "size": 11, "tone": "muted"}
               for i, (k, x, y) in enumerate(pos)]
        for i in range(5):
            els.append({"id": f"a{i + 1}", "type": "arrow", "from": keys[i], "to": keys[i + 1], "hidden": True,
                        "tone": "danger" if i == 0 else "muted"})
        els.append({"id": "a6", "type": "arrow", "from": keys[5], "to": keys[0], "curve": -0.25 if wide else -0.45, "hidden": True, "tone": "success"})
        els += [
            {"id": "mode", "type": "box", "x": (W - pad - 160) if wide else pad, "y": (300 if wide else 380), "w": 160, "h": 40, "label": "mode bit: 0 (user)", "tone": "info", "size": 12 if wide else 11},
            {"id": "note", "type": "text", "x": pad, "y": (322 if wide else 428), "text": "", "size": 13 if wide else 12},
        ]
        return {"title": "An interrupt: the CPU hands control to the OS and gets it back", "height": 380 if wide else 460,
                "intro": "A disk finishes a read while a user program is running. Follow the six steps the hardware and kernel perform — and watch the mode bit.",
                "elements": els, "steps": interrupt_steps()}
    return responsive(build)


def interrupt_steps():
    out = [{
        "caption": "A user program is running on the CPU in user mode (mode bit 0). Suddenly the disk raises its interrupt line: a read has finished. The CPU will finish its current instruction first.",
        "patches": [{"id": "run", "set": {"tone": "accent", "fill": "accent"}}],
    }]
    keys = [k for k, _, _ in INTERRUPT]
    for i, (key, lab, desc) in enumerate(INTERRUPT):
        patches = [{"id": key, "set": {"tone": "accent", "fill": "accent"}}]
        if i:
            patches.append({"id": f"a{i}", "set": {"hidden": False, "tone": "danger" if i == 1 else ("success" if i == 5 else "accent")}})
            patches.append({"id": keys[i - 1], "set": {"tone": "success", "fill": "none"}})
        if key == "save":
            patches.append({"id": "mode", "set": {"label": "mode bit: 1 (kernel)", "tone": "warning"}})
        if key == "ret":
            patches.append({"id": "mode", "set": {"label": "mode bit: 0 (user)", "tone": "info"}})
        out.append({"caption": f"{lab}. {desc}", "patches": patches})
    out.append({
        "caption": "Back where it started: the interrupted program resumes exactly at its next instruction, unaware anything happened. Key points: the CPU finishes the current instruction first; the OS may schedule another process instead of resuming (that is preemption); and a timer interrupt is how time sharing forces the switch.",
        "patches": [{"id": "a6", "set": {"hidden": False, "tone": "success"}},
                    {"id": keys[5], "set": {"tone": "success", "fill": "none"}},
                    {"id": "note", "set": {"text": "interrupt = the OS's doorbell"}}],
    })
    return out


# ── 14. PYQ walkthrough: what makes an OS multiprogrammed (GATE 2002) ──────
def pyq_2002():
    seg_one = simulate([("P", [("cpu", 10), ("io", 40), ("cpu", 10)])])[0]
    seg_two = simulate([("P", [("cpu", 10), ("io", 40), ("cpu", 10)]), ("Q", [("cpu", 30)])])[0]

    def build(W):
        wide = W > 400
        pad = 20 if wide else 14
        els = [
            {"id": "fa", "type": "text", "x": pad, "y": 30 if wide else 32, "text": "(a) more than one program in memory", "size": 13 if wide else 12},
            {"id": "g1", "type": "gantt", "x": pad, "y": 62, "w": W - 2 * pad, "h": 34, "t0": 0, "t1": 60, "bars": [], "cursor": 0, "label": "only (a): P waits for I/O"},
            {"id": "fb", "type": "text", "x": pad, "y": 130 if wide else 142, "text": "(a) + (b) another program runs when one waits for I/O", "size": 13 if wide else 12},
            {"id": "g2", "type": "gantt", "x": pad, "y": 162 if wide else 170, "w": W - 2 * pad, "h": 34, "t0": 0, "t1": 60, "bars": [], "cursor": 0, "label": "(a)+(b): Q fills the gap"},
            {"id": "fc", "type": "text", "x": pad, "y": 236 if wide else 246, "text": "(c) a new program starts when one terminates", "size": 13 if wide else 12},
            {"id": "note", "type": "text", "x": W / 2, "y": 268 if wide else 280, "anchor": "middle", "text": "", "size": 13 if wide else 12, "weight": "bold"},
        ]
        return {"title": "GATE 2002: what makes an OS multiprogrammed?", "height": 320 if wide else 330,
                "intro": "Which features suffice to characterise an OS as multiprogrammed: (a) several programs in memory at once, (b) if a program waits for I/O another is scheduled immediately, (c) if a program terminates another is scheduled immediately?",
                "elements": els, "steps": pyq_steps(seg_one, seg_two)}
    return responsive(build)


def pyq_steps(seg_one, seg_two):
    out = []
    shown = []
    for s, e, l in seg_one:
        shown.append({"from": num(s), "to": num(e), "label": l})
        cap = f"{l} runs {s}–{e}." if l != "idle" else f"P is in I/O from {s} to {e}: with only (a), nobody else is in memory, so the CPU sits idle — (a) alone does NOT suffice."
        out.append({"caption": cap, "patches": [{"id": "g1", "set": {"bars": seg_bars(seg_one[:seg_one.index((s, e, l)) + 1]), "cursor": num(e)}}]})
    shown = []
    for s, e, l in seg_two:
        shown.append({"from": num(s), "to": num(e), "label": l})
        cap = f"{l} runs {s}–{e}." if l != "idle" else f"idle {s}–{e}"
        if l == "Q":
            cap = f"Q runs {s}–{e}: with (b), the OS schedules Q the moment P blocks for I/O — the CPU never idles. (a)+(b) suffice."
        out.append({"caption": cap, "patches": [{"id": "g2", "set": {"bars": seg_bars(seg_two[:seg_two.index((s, e, l)) + 1]), "cursor": num(e)}}]})
    out.append({
        "caption": "(c) is about what happens when a program terminates — that is true of any system with a job queue, batch included, and is not what makes multiprogramming multiprogramming. So the answer is (a) and (b) — option B in GATE 2002. The essence: keep the CPU busy by switching to another resident program whenever one blocks.",
        "patches": [{"id": "note", "set": {"text": "answer: (a) and (b)"}}],
    })
    return out


SCENES = {
    "os-kinds-of-os-layers": layers,
    "os-kinds-of-os-batch": batch,
    "os-kinds-of-os-spool": spool,
    "os-kinds-of-os-multiprog": multiprog,
    "os-kinds-of-os-util-curve": util_curve,
    "os-kinds-of-os-timeshare": timeshare,
    "os-kinds-of-os-multiproc": multiproc,
    "os-kinds-of-os-distributed": distributed,
    "os-kinds-of-os-realtime": realtime,
    "os-kinds-of-os-embedded": embedded,
    "os-kinds-of-os-mobile": mobile,
    "os-kinds-of-os-boot": boot,
    "os-kinds-of-os-interrupt": interrupt,
    "os-kinds-of-os-pyq-2002": pyq_2002,
}

if __name__ == "__main__":
    for name, fn in SCENES.items():
        assert len(name) <= 40, name
        print(save_viz(name, fn()))
