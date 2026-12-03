"""Scenes for OS Chapter 2, Lesson 1 (scheduling basics), generated from schedlib.

    python3 content/gate-notes/_checks/os/_viz_ch2_l01.py --write   # regenerate
    python3 content/gate-notes/_checks/os/_viz_ch2_l01.py           # check they are current
"""
import sys
import pathlib

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from schedlib import make, run, save_viz, fmt  # noqa: E402
from _vizkit import responsive, num, bars  # noqa: E402

def pct(x):
    return num(round(100 * x, 1))


# The lesson's running example (our own numbers).
JOBS = [("P1", 0, 5), ("P2", 1, 3), ("P3", 2, 8), ("P4", 4, 2)]


def fcfs_gantt():
    r = run(make(JOBS), "fcfs")
    g = r.gantt()
    T = num(r.makespan)

    def build(W):
        wide = W > 400
        pad = 20
        rows = [["", "AT", "BT", "start", "end", "wait"]] + [[n, str(a), str(b), "", "", ""] for n, a, b in JOBS]
        els = [
            {"id": "cpu", "type": "box", "x": pad, "y": 34, "w": 96 if wide else 84, "h": 48, "label": "CPU idle", "tone": "muted", "size": 14},
            {"id": "rq", "type": "queue", "x": (pad + 140) if wide else pad, "y": 46 if wide else 120, "cell": 46 if wide else 44, "items": [], "cap": 4, "label": "ready queue (FCFS: join at the back)", "mono": True},
            {"id": "g", "type": "gantt", "x": pad, "y": 150 if wide else 214, "w": W - 2 * pad, "h": 40, "t0": 0, "t1": T, "bars": [], "cursor": 0, "label": "Gantt chart"},
            {"id": "tb", "type": "table", "x": pad if wide else 10, "y": 240 if wide else 300, "cellW": 92 if wide else 53, "cellH": 26, "rows": rows, "header": True, "mono": True},
        ]
        return {"title": "FCFS: the Gantt chart, one dispatch at a time", "height": 400 if wide else 450,
                "intro": "Four processes arrive at times 0, 1, 2 and 4. The CPU is free and the ready queue is empty. FCFS runs them in the order they arrive, each to the end of its burst.",
                "elements": els, "steps": steps(r, g, rows)}

    return responsive(build)


def steps(r, g, rows):
    out = []
    names = [n for n, _, _ in JOBS]
    arr = {n: a for n, a, _ in JOBS}
    rows = [list(x) for x in rows]
    shown = []
    for (t, n, queue), (s, e, label) in zip([x for x in r.log], g):
        assert num(s) == num(t) and label == (n or "idle")
        if n is None:
            continue
        shown.append({"from": num(s), "to": num(e), "label": n})
        i = names.index(n) + 1
        rows[i][3], rows[i][4], rows[i][5] = fmt(s), fmt(e), fmt(r.waiting[n])
        arrived = [m for m in names if arr[m] <= s and m != n and m not in [b["label"] for b in shown]]
        assert arrived == queue, (arrived, queue)
        wait = r.waiting[n]
        why = (f"{n} arrived at {fmt(arr[n])} and starts at {fmt(s)}, so it waited {fmt(s)} − {fmt(arr[n])} = {fmt(wait)}."
               if wait else f"{n} arrived at {fmt(arr[n])} and starts at once: it waits 0.")
        q = ", ".join(queue) if queue else "nobody"
        out.append({
            "caption": f"t = {fmt(s)}: the CPU is free, so the dispatcher takes the front of the queue, {n}. {why} It runs its whole burst and ends at {fmt(e)}. Waiting behind it: {q}.",
            "patches": [
                {"id": "cpu", "set": {"label": f"CPU: {n}", "tone": "accent", "fill": "accent"}},
                {"id": "rq", "set": {"items": list(queue)}},
                {"id": "g", "set": {"bars": [dict(b) for b in shown], "cursor": num(e)}},
                {"id": "tb", "set": {"rows": [list(x) for x in rows], "highlight": [[i, 3], [i, 4], [i, 5]]}},
            ],
        })
    avg = r.avg_waiting
    out.append({
        "caption": f"All done at t = {fmt(r.makespan)}. Average waiting time = ({' + '.join(fmt(r.waiting[n]) for n in names)}) / {len(names)} = {fmt(avg)}.",
        "patches": [
            {"id": "cpu", "set": {"label": "CPU idle", "tone": "muted", "fill": "none"}},
            {"id": "tb", "set": {"highlight": [[i, 5] for i in range(1, len(names) + 1)]}},
        ],
    })
    return out



# ── 1. The CPU–I/O burst cycle ────────────────────────────────────────────────
CYCLE = [3, 4, 2, 5, 1]  # CPU, I/O, CPU, I/O, CPU (ms)


def cpu_io_cycle():
    r = run(make([("A", 0, CYCLE)]), "fcfs")
    cpu = r.gantt()
    T = num(sum(CYCLE))
    assert num(r.makespan) == T
    cpu = [x for x in cpu if x[2] != "idle"]
    io = [(e, e + n, "I/O") for (_, e, _), n in zip(cpu, CYCLE[1::2])]
    events = sorted([(s, e, "cpu", l) for s, e, l in cpu] + [(s, e, "io", l) for s, e, l in io])

    def build(W):
        wide = W > 400
        pad = 20 if wide else 14
        x0 = pad + (56 if wide else 44)
        w = W - x0 - pad
        els = [
            {"id": "lc", "type": "text", "x": pad, "y": 76, "text": "CPU", "anchor": "start", "weight": "bold", "size": 14},
            {"id": "cpu", "type": "gantt", "x": x0, "y": 56, "w": w, "h": 38, "t0": 0, "t1": T, "bars": [], "cursor": 0},
            {"id": "li", "type": "text", "x": pad, "y": 166, "text": "I/O", "anchor": "start", "weight": "bold", "size": 14},
            {"id": "io", "type": "gantt", "x": x0, "y": 146, "w": w, "h": 38, "t0": 0, "t1": T, "bars": [], "tone": "info", "fill": "info"},
            {"id": "note", "type": "text", "x": W / 2, "y": 240 if wide else 246, "text": "", "size": 14 if wide else 12},
        ]
        return {"title": "A process alternates CPU bursts and I/O bursts", "height": 270,
                "intro": "Process A computes for a while (a CPU burst), then waits for a disk or the network (an I/O burst), then computes again. The top row is time on the CPU, the bottom row is time waiting for I/O.",
                "elements": els, "steps": cycle_steps(events)}

    return responsive(build)


def cycle_steps(events):
    out, cb, ib = [], [], []
    cpu_total = sum(CYCLE[0::2])
    for k, (s, e, row, l) in enumerate(events):
        n = k // 2 + 1
        if row == "cpu":
            cb.append({"from": num(s), "to": num(e), "label": "A"})
            cap = f"CPU burst {n}: A runs from {fmt(s)} to {fmt(e)} ms ({fmt(e - s)} ms of computing)."
            if k == len(events) - 1:
                cap += " This is its last burst, so A finishes."
            patch = [{"id": "cpu", "set": {"bars": [dict(b) for b in cb], "cursor": num(e)}}]
        else:
            ib.append({"from": num(s), "to": num(e), "label": "I/O"})
            cap = f"A asks for I/O at {fmt(s)} and waits {fmt(e - s)} ms. The CPU has nothing to do for A meanwhile: these gaps are what other processes can use."
            patch = [{"id": "io", "set": {"bars": [dict(b) for b in ib]}}, {"id": "cpu", "set": {"cursor": num(e)}}]
        out.append({"caption": cap, "patches": patch})
    T = sum(CYCLE)
    out.append({"caption": f"Over {T} ms, A used the CPU for {cpu_total} ms ({fmt(100 * cpu_total / T)} %). With A alone, the CPU sits idle the rest of the time. Running other processes in those gaps is the whole point of multiprogramming, and choosing who runs next is CPU scheduling.",
                "patches": [{"id": "note", "set": {"text": f"CPU busy {cpu_total} of {T} ms = {fmt(100 * cpu_total / T)} %"}}]})
    return out


# ── 2. Scheduler and dispatcher ──────────────────────────────────────────────
DISPATCH = [
    "save registers of P1 into PCB[P1]",
    "P1.state = READY; append to queue",
    "next = scheduler()        // picks P2",
    "load registers from PCB[P2]",
    "switch to user mode",
    "jump to P2's saved PC",
]


def scheduler_dispatcher():
    def build(W):
        wide = W > 400
        if wide:
            g = {"rq": (20, 60), "cpu": (430, 44), "code": (20, 150)}
        else:
            g = {"rq": (14, 60), "cpu": (14, 128), "code": (10, 200)}
        els = [
            {"id": "rq", "type": "queue", "x": g["rq"][0], "y": g["rq"][1], "cell": 50 if wide else 46, "items": ["P2", "P3"], "cap": 5, "label": "ready queue", "mono": True},
            {"id": "cpu", "type": "box", "x": g["cpu"][0], "y": g["cpu"][1], "w": 170 if wide else 150, "h": 58, "label": "CPU: P1 (user mode)", "tone": "accent", "fill": "accent", "size": 14},
            {"id": "code", "type": "code", "x": g["code"][0], "y": g["code"][1], "w": 600 if wide else 320, "lineH": 26 if wide else 24, "lines": DISPATCH, "size": 14 if wide else 11},
        ]
        return {"title": "Scheduler and dispatcher: a context switch from P1 to P2", "height": 340 if wide else 370,
                "intro": "P1 is running. P2 and P3 wait in the ready queue. A timer interrupt arrives: the kernel takes over and switches the CPU to another process. The code on the right of the kernel is the dispatcher; one line of it, the call to scheduler(), is the scheduler.",
                "elements": els, "steps": [
                    {"caption": "The timer interrupts P1. The CPU jumps into the kernel (kernel mode) and the dispatcher first saves P1's registers and program counter into P1's PCB, so P1 can later continue exactly where it stopped.",
                     "patches": [{"id": "cpu", "set": {"label": "kernel: saving P1", "tone": "warning", "fill": "warning"}}, {"id": "code", "set": {"current": 0}}]},
                    {"caption": "P1 is still runnable, so it goes back to the tail of the ready queue.",
                     "patches": [{"id": "rq", "set": {"items": ["P2", "P3", "P1"], "highlight": [2]}}, {"id": "code", "set": {"current": 1}}]},
                    {"caption": "Now the scheduler decides who runs next. That choice is the policy (FCFS, SJF, round robin…). Here it picks P2, the front of the queue.",
                     "patches": [{"id": "rq", "set": {"highlight": [0]}}, {"id": "code", "set": {"current": 2}}]},
                    {"caption": "The dispatcher carries the decision out: it removes P2 from the queue and loads P2's saved registers from its PCB.",
                     "patches": [{"id": "rq", "set": {"items": ["P3", "P1"], "highlight": []}}, {"id": "cpu", "set": {"label": "kernel: loading P2"}}, {"id": "code", "set": {"current": 3}}]},
                    {"caption": "It switches the CPU back to user mode…",
                     "patches": [{"id": "code", "set": {"current": 4}}]},
                    {"caption": "…and jumps to the instruction where P2 last stopped. P2 now runs. The time from the interrupt to this moment is the dispatch latency: pure overhead, no process made progress.",
                     "patches": [{"id": "cpu", "set": {"label": "CPU: P2 (user mode)", "tone": "accent", "fill": "accent"}}, {"id": "code", "set": {"current": 5, "marks": [0, 1, 3, 4, 5]}}]},
                ]}

    return responsive(build)


# ── 3. When the scheduler must (or may) run ──────────────────────────────────
def when_to_schedule():
    def build(W):
        wide = W > 400
        if wide:
            pos = {"new": (60, 60), "ready": (220, 160), "run": (440, 160), "wait": (330, 300), "done": (590, 60)}
        else:
            pos = {"new": (44, 54), "ready": (58, 190), "run": (282, 190), "wait": (170, 320), "done": (296, 54)}
        r = 34 if wide else 30
        lab = {"new": "new", "ready": "ready", "run": "running", "wait": "waiting", "done": "done"}
        els = [{"id": k, "type": "node", "cx": x, "cy": y, "r": r, "label": lab[k], "size": 13 if wide else 12} for k, (x, y) in pos.items()]
        arrows = [
            ("a-admit", "new", "ready", "admitted", 0),
            ("a-disp", "ready", "run", "dispatch", 0.35),
            ("a-int", "run", "ready", "② interrupt", 0.35),
            ("a-io", "run", "wait", "① blocks", 0),
            ("a-iodone", "wait", "ready", "③ I/O done", 0),
            ("a-exit", "run", "done", "④ exit", 0),
        ]
        for i, f, t, l, c in arrows:
            a = {"id": i, "type": "arrow", "from": f, "to": t, "label": l, "tone": "muted"}
            if c:
                a["curve"] = c
            els.append(a)
        return {"title": "The four moments a scheduling decision can happen", "height": 360,
                "intro": "The life of a process as states and transitions. The scheduler can be called at four of these transitions, numbered ① to ④.",
                "elements": els, "steps": [
                    {"caption": "① The running process blocks: it asks for I/O or waits for a child. The CPU is now free, so the scheduler MUST pick someone.",
                     "patches": [{"id": "a-io", "set": {"tone": "accent"}}, {"id": "run", "set": {"tone": "accent"}}]},
                    {"caption": "④ The running process exits. Again the CPU is free and a choice is forced. A scheduler that decides only at ① and ④ is non-preemptive: once a process has the CPU it keeps it until it blocks or ends. FCFS and SJF work this way.",
                     "patches": [{"id": "a-io", "set": {"tone": "success"}}, {"id": "a-exit", "set": {"tone": "accent"}}]},
                    {"caption": "② A timer interrupt arrives while a process runs. A preemptive scheduler may take the CPU away and put the process back in the ready queue. This needs a hardware timer: without one the kernel never regains control.",
                     "patches": [{"id": "a-exit", "set": {"tone": "success"}}, {"id": "a-int", "set": {"tone": "warning"}}]},
                    {"caption": "③ A waiting process becomes ready (its I/O finished) or a new one arrives. A preemptive scheduler may now prefer it over the running process: SRTF and preemptive priority do this.",
                     "patches": [{"id": "a-iodone", "set": {"tone": "warning"}}, {"id": "a-admit", "set": {"tone": "warning"}}]},
                    {"caption": "Summary: green moments force a decision in every scheduler. Orange moments are optional, and using them is exactly what makes a scheduler preemptive.",
                     "patches": [{"id": "run", "set": {"tone": "ink"}}]},
                ]}

    return responsive(build)


# ── 5. Reading the metrics from the chart ────────────────────────────────────
def metrics():
    r = run(make(JOBS), "fcfs")
    names = [n for n, _, _ in JOBS]
    arr = {n: a for n, a, _ in JOBS}
    T = num(r.makespan)

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        x0 = pad + (40 if wide else 34)
        w = W - x0 - pad
        els = []
        for i, n in enumerate(names):
            y = 40 + i * 62
            els.append({"id": f"l{n}", "type": "text", "x": pad, "y": y + 16, "text": n, "anchor": "start", "weight": "bold", "mono": True, "size": 14})
            els.append({"id": f"g{n}", "type": "gantt", "x": x0, "y": y, "w": w, "h": 30, "t0": 0, "t1": T, "bars": [], "size": 12})
        els.append({"id": "ch", "type": "chart", "x": pad, "y": 300 if wide else 300, "w": W - 2 * pad, "h": 150, "bars": [{"label": "waiting", "value": 0}, {"label": "turnaround", "value": 0}, {"label": "response", "value": 0}], "max": 12, "label": "averages (ms)"})
        return {"title": "Waiting, turnaround and response time, read off the chart", "height": 470,
                "intro": "The same FCFS schedule, now one row per process. A dashed bar is time the process spends in the ready queue; a solid bar is time on the CPU.",
                "elements": els, "steps": metric_steps(r, names, arr)}

    return responsive(build)


def metric_steps(r, names, arr):
    out = []
    for n in names:
        a, f, c = arr[n], r.first_run[n], r.completion[n]
        bars_ = []
        if f > a:
            bars_.append({"from": num(a), "to": num(f), "label": "wait", "tone": "warning", "fill": "none"})
        bars_.append({"from": num(f), "to": num(c), "label": n})
        out.append({"caption": f"{n} arrives at {fmt(a)}, first gets the CPU at {fmt(f)} and finishes at {fmt(c)}. Waiting = {fmt(r.waiting[n])} (time in the queue), turnaround = {fmt(c)} − {fmt(a)} = {fmt(r.turnaround[n])}, response = {fmt(f)} − {fmt(a)} = {fmt(r.response[n])}.",
                    "patches": [{"id": f"g{n}", "set": {"bars": bars_, "ticks": [num(a)]}}, {"id": f"l{n}", "set": {"tone": "accent"}}] + ([{"id": f"l{names[names.index(n) - 1]}", "set": {"tone": "ink"}}] if names.index(n) else [])})
    w, t, rs = r.avg_waiting, r.avg_turnaround, r.avg_response
    out.append({"caption": f"Averages: waiting {fmt(w)}, turnaround {fmt(t)}, response {fmt(rs)}. Turnaround always equals waiting plus the burst (here {fmt(t)} = {fmt(w)} + the average burst {fmt(t - w)}). In a non-preemptive scheduler a process runs in one piece, so response equals waiting.",
                "patches": [{"id": f"l{names[-1]}", "set": {"tone": "ink"}}, {"id": "ch", "set": {"bars": [{"label": "waiting", "value": num(w), "tone": "warning"}, {"label": "turnaround", "value": num(t), "tone": "info"}, {"label": "response", "value": num(rs), "tone": "subject"}]}}]})
    return out


# ── 6. The convoy effect ─────────────────────────────────────────────────────
CONVOY_LONG = [("L", 0, 12), ("S1", 0, 2), ("S2", 0, 2), ("S3", 0, 2)]
CONVOY_SHORT = [("S1", 0, 2), ("S2", 0, 2), ("S3", 0, 2), ("L", 0, 12)]


def convoy():
    a = run(make(CONVOY_LONG), "fcfs")
    b = run(make(CONVOY_SHORT), "fcfs")
    T = num(a.makespan)
    assert a.makespan == b.makespan

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        return {"title": "The convoy effect: one long job in front", "height": 420,
                "intro": "Four jobs arrive together at time 0: one long job L (12 ms) and three short ones (2 ms each). FCFS serves them in the order they are listed. We try two orders.",
                "elements": [
                    {"id": "ga", "type": "gantt", "x": pad, "y": 40, "w": W - 2 * pad, "h": 36, "t0": 0, "t1": T, "bars": [], "label": "order L, S1, S2, S3"},
                    {"id": "gb", "type": "gantt", "x": pad, "y": 134, "w": W - 2 * pad, "h": 36, "t0": 0, "t1": T, "bars": [], "label": "order S1, S2, S3, L"},
                    {"id": "ch", "type": "chart", "x": pad + (80 if wide else 0), "y": 220, "w": W - 2 * pad - (160 if wide else 0), "h": 180, "bars": [{"label": "L first", "value": 0}, {"label": "short first", "value": 0}], "max": 12, "unit": " ms", "label": "average waiting time"},
                ],
                "steps": [
                    {"caption": f"L first: the three short jobs queue behind it like cars behind a slow truck. They wait {fmt(a.waiting['S1'])}, {fmt(a.waiting['S2'])} and {fmt(a.waiting['S3'])} ms.",
                     "patches": [{"id": "ga", "set": {"bars": bars(a.gantt(), {"L": "danger"})}}]},
                    {"caption": f"Average waiting time = (0 + {fmt(a.waiting['S1'])} + {fmt(a.waiting['S2'])} + {fmt(a.waiting['S3'])}) / 4 = {fmt(a.avg_waiting)} ms.",
                     "patches": [{"id": "ch", "set": {"bars": [{"label": "L first", "value": num(a.avg_waiting), "tone": "danger"}, {"label": "short first", "value": 0}]}}]},
                    {"caption": f"Short jobs first: each waits only for the short jobs ahead of it, and L waits {fmt(b.waiting['L'])} ms, which is small next to its own 12 ms.",
                     "patches": [{"id": "gb", "set": {"bars": bars(b.gantt(), {"L": "danger"})}}]},
                    {"caption": f"Average waiting time = (0 + 2 + 4 + {fmt(b.waiting['L'])}) / 4 = {fmt(b.avg_waiting)} ms. Same work, same finishing time {T} ms, but more than three times less waiting. This is why shortest-job-first is the next lesson.",
                     "patches": [{"id": "ch", "set": {"bars": [{"label": "L first", "value": num(a.avg_waiting), "tone": "danger"}, {"label": "short first", "value": num(b.avg_waiting), "tone": "success"}]}}]},
                ]}

    return responsive(build)


# ── 7. Overlapping I/O raises CPU utilisation ────────────────────────────────
OVERLAP = [("A", 0, [2, 6, 2, 6, 2]), ("B", 0, [5, 3, 5])]


def io_track(r, procs):
    """Each process's I/O intervals, from the end of each CPU burst."""
    out = {}
    for name, _, bursts in procs:
        mine = [(s, e) for s, e, l in r.gantt() if l == name]
        out[name] = [(e, e + io) for (s, e), io in zip(mine, bursts[1::2])]
    return out


def io_overlap():
    alone = run(make([OVERLAP[0]]), "fcfs")
    both = run(make(OVERLAP), "fcfs")
    io = io_track(both, OVERLAP)
    T = num(max(both.makespan, alone.makespan))
    ua = alone.utilisation()
    ub = both.utilisation()

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        x0 = pad + (70 if wide else 52)
        w = W - x0 - pad
        rows = [("cpu", "CPU", 50, "subject"), ("ioA", "A I/O", 116, "info"), ("ioB", "B I/O", 182, "info")]
        els = []
        for i, l, y, t in rows:
            els.append({"id": "l" + i, "type": "text", "x": pad, "y": y + 15, "text": l, "anchor": "start", "weight": "bold", "size": 13})
            els.append({"id": i, "type": "gantt", "x": x0, "y": y, "w": w, "h": 30, "t0": 0, "t1": T, "bars": [], "tone": t if t != "subject" else None, "fill": t, "size": 12})
            if t == "subject":
                del els[-1]["tone"]
        els.append({"id": "ch", "type": "chart", "x": pad + (90 if wide else 0), "y": 250, "w": W - 2 * pad - (180 if wide else 0), "h": 170, "bars": [{"label": "A alone", "value": 0}, {"label": "A and B", "value": 0}], "max": 100, "unit": " %", "label": "CPU utilisation"})
        return {"title": "Two processes keep the CPU busier than one", "height": 440,
                "intro": "A is I/O-heavy (CPU 2, I/O 6, CPU 2, I/O 6, CPU 2). B is CPU-heavy (CPU 5, I/O 3, CPU 5). Each has its own device, so I/O runs in parallel with the CPU.",
                "elements": els, "steps": [
                    {"caption": f"First A alone: the CPU works only {fmt(alone.busy())} ms out of {fmt(alone.makespan)} ms, utilisation {pct(ua)} %. While A waits for I/O, the CPU idles.",
                     "patches": [{"id": "cpu", "set": {"bars": bars(alone.gantt(), {"A": "subject"})}}, {"id": "ioA", "set": {"bars": [{"from": num(s), "to": num(e), "label": "I/O"} for s, e in io_track(alone, [OVERLAP[0]])["A"]]}},
                                 {"id": "ch", "set": {"bars": [{"label": "A alone", "value": pct(ua), "tone": "danger"}, {"label": "A and B", "value": 0}]}}]},
                    {"caption": "Now B joins. FCFS: whenever A leaves for I/O, B takes the CPU; when B leaves for I/O, A runs again.",
                     "patches": [{"id": "cpu", "set": {"bars": bars(both.gantt(), {"A": "subject", "B": "info"})}}, {"id": "ioA", "set": {"bars": [{"from": num(s), "to": num(e), "label": "I/O"} for s, e in io["A"]]}}, {"id": "ioB", "set": {"bars": [{"from": num(s), "to": num(e), "label": "I/O"} for s, e in io["B"]]}}]},
                    {"caption": f"Together the CPU is busy {fmt(both.busy())} of {fmt(both.makespan)} ms: utilisation {pct(ub)} %. Each process's I/O hides behind the other's computing. A good scheduler keeps both the CPU and the devices busy.",
                     "patches": [{"id": "ch", "set": {"bars": [{"label": "A alone", "value": pct(ua), "tone": "danger"}, {"label": "A and B", "value": pct(ub), "tone": "success"}]}}]},
                ]}

    return responsive(build)


# ── 8. Context-switch overhead ──────────────────────────────────────────────
def cs_overhead():
    r0 = run(make(JOBS), "fcfs")
    r1 = run(make(JOBS), "fcfs", cs=1)
    T = num(r1.makespan)

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        return {"title": "Context switches cost time", "height": 390,
                "intro": "The same four processes under FCFS. Above: switching is free. Below: every switch from one process to another costs 1 ms of kernel work (orange).",
                "elements": [
                    {"id": "g0", "type": "gantt", "x": pad, "y": 40, "w": W - 2 * pad, "h": 34, "t0": 0, "t1": T, "bars": [], "label": "no switching cost"},
                    {"id": "g1", "type": "gantt", "x": pad, "y": 130, "w": W - 2 * pad, "h": 34, "t0": 0, "t1": T, "bars": [], "label": "1 ms per switch"},
                    {"id": "ch", "type": "chart", "x": pad + (90 if wide else 0), "y": 210, "w": W - 2 * pad - (180 if wide else 0), "h": 165, "bars": [{"label": "free switch", "value": 0}, {"label": "1 ms switch", "value": 0}], "max": 100, "unit": " %", "label": "useful CPU utilisation"},
                ],
                "steps": [
                    {"caption": f"Without overhead the four bursts fill 0 to {fmt(r0.makespan)} ms with no gap: utilisation 100 %.",
                     "patches": [{"id": "g0", "set": {"bars": bars(r0.gantt())}}, {"id": "ch", "set": {"bars": [{"label": "free switch", "value": 100, "tone": "success"}, {"label": "1 ms switch", "value": 0}]}}]},
                    {"caption": f"With a 1 ms switch between different processes there are {sum(1 for *_, l in r1.gantt() if l == 'cs')} switches (the first dispatch is not counted here). Everything finishes at {fmt(r1.makespan)} instead of {fmt(r0.makespan)}.",
                     "patches": [{"id": "g1", "set": {"bars": bars(r1.gantt())}}]},
                    {"caption": f"Useful utilisation = useful work / total time = {fmt(r1.busy())} / {fmt(r1.makespan)} = {pct(r1.utilisation())} %. The more often a scheduler switches, the more this overhead matters: keep it in mind for round robin with a small quantum.",
                     "patches": [{"id": "ch", "set": {"bars": [{"label": "free switch", "value": 100, "tone": "success"}, {"label": "1 ms switch", "value": pct(r1.utilisation()), "tone": "warning"}]}}]},
                ]}

    return responsive(build)


SCENES = {
    "os-cpu-io-cycle": cpu_io_cycle,
    "os-scheduler-dispatcher": scheduler_dispatcher,
    "os-when-to-schedule": when_to_schedule,
    "os-fcfs-gantt": fcfs_gantt,
    "os-sched-metrics": metrics,
    "os-convoy": convoy,
    "os-io-overlap": io_overlap,
    "os-cs-overhead": cs_overhead,
}

if __name__ == "__main__":
    for name, fn in SCENES.items():
        print(save_viz(name, fn()))
