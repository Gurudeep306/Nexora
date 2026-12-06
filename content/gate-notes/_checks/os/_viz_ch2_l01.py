"""Scenes for OS Chapter 2, Lesson 1 (scheduling basics), generated from schedlib.

    python3 content/gate-notes/_checks/os/_viz_ch2_l01.py --write   # regenerate
    python3 content/gate-notes/_checks/os/_viz_ch2_l01.py           # check they are current

14 scenes, each 8-25 steps: every procedure, every worked example with steps and
every PYQ of the lesson gets its own animated walkthrough.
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


# ── 1. FCFS: arrivals and dispatches on one chart (the running example) ──────
def fcfs_gantt():
    r = run(make(JOBS), "fcfs")
    g = r.gantt()
    T = num(r.makespan)
    names = [n for n, _, _ in JOBS]
    arr = {n: a for n, a, _ in JOBS}
    rows = [["", "AT", "BT", "start", "end", "wait"]] + [[n, str(a), str(b), "", "", ""] for n, a, b in JOBS]

    def build(W):
        wide = W > 400
        pad = 20 if wide else 10
        els = [
            {"id": "cpu", "type": "box", "x": pad, "y": 28, "w": 104 if wide else 96, "h": 42, "label": "CPU idle", "tone": "muted", "size": 13},
            {"id": "rq", "type": "queue", "x": (pad + 150) if wide else (pad + 140), "y": 36, "cell": 46 if wide else 42, "items": [], "cap": 4, "label": "ready queue", "mono": True},
            {"id": "know", "type": "text", "x": pad, "y": 90 if wide else 100, "text": "nothing yet", "size": 13 if wide else 12},
            {"id": "g", "type": "gantt", "x": pad, "y": 126 if wide else 138, "w": W - 2 * pad, "h": 38, "t0": 0, "t1": T, "bars": [], "cursor": 0, "label": "Gantt chart"},
            {"id": "tb", "type": "table", "x": pad, "y": 196 if wide else 202, "cellW": 96 if wide else 53, "cellH": 26 if wide else 24, "rows": [list(x) for x in rows], "header": True, "mono": True},
            {"id": "avg", "type": "text", "x": pad, "y": 356 if wide else 362, "text": "", "size": 13 if wide else 12, "weight": "bold"},
        ]
        return {"title": "FCFS: arrivals, queue and Gantt chart together", "height": 400 if wide else 406,
                "intro": "Four processes arrive at times 0, 1, 2 and 4 with bursts 5, 3, 8 and 2. FCFS runs them in arrival order, each to the end of its burst. Watch the ready queue, the Gantt chart and the table grow together.",
                "elements": els, "steps": fcfs_steps(r, g, rows, names, arr)}

    return responsive(build)


def fcfs_steps(r, g, rows, names, arr):
    out = []
    rows = [list(x) for x in rows]
    shown = []
    # step 1: t=0, P1 arrives and is dispatched at once.
    n = names[0]
    s, e, _ = g[0]
    shown.append({"from": num(s), "to": num(e), "label": n})
    rows[1][3], rows[1][4], rows[1][5] = fmt(s), fmt(e), fmt(r.waiting[n])
    out.append({
        "caption": f"t = {fmt(s)}: P1 arrives and the ready queue is empty, so the dispatcher gives it the CPU at once (waiting 0). It runs its whole burst of {fmt(e - s)} and ends at {fmt(e)}.",
        "patches": [
            {"id": "cpu", "set": {"label": "CPU: P1", "tone": "accent", "fill": "accent"}},
            {"id": "know", "set": {"text": "P1 running 0-5; nobody waiting"}},
            {"id": "g", "set": {"bars": [dict(b) for b in shown], "cursor": num(e)}},
            {"id": "tb", "set": {"rows": [list(x) for x in rows], "highlight": [[1, 3], [1, 4], [1, 5]]}},
        ],
    })
    # arrival steps for P2, P3, P4
    q = []
    for n in names[1:]:
        q.append(n)
        out.append({
            "caption": f"t = {fmt(arr[n])}: {n} arrives and joins the back of the ready queue ({', '.join(q)}). FCFS never overtakes: it must wait behind everyone already queued.",
            "patches": [
                {"id": "rq", "set": {"items": list(q)}},
                {"id": "know", "set": {"text": f"queue: {', '.join(q)} — all waiting"}},
            ],
        })
    # dispatch steps for P2..P4
    for (t, n, queue), (s, e, label) in zip([x for x in r.log if x[1] is not None][1:], g[1:]):
        assert num(s) == num(t) and label == n
        shown.append({"from": num(s), "to": num(e), "label": n})
        i = names.index(n) + 1
        rows[i][3], rows[i][4], rows[i][5] = fmt(s), fmt(e), fmt(r.waiting[n])
        why = (f"{n} arrived at {fmt(arr[n])} and starts at {fmt(s)}, so it waited {fmt(s)} − {fmt(arr[n])} = {fmt(r.waiting[n])}."
               if r.waiting[n] else f"{n} starts at once: it waited 0.")
        out.append({
            "caption": f"t = {fmt(s)}: the CPU is free, the dispatcher takes the front of the queue, {n}. {why} It runs to {fmt(e)}. Still waiting: {', '.join(queue) if queue else 'nobody'}.",
            "patches": [
                {"id": "cpu", "set": {"label": f"CPU: {n}", "tone": "accent", "fill": "accent"}},
                {"id": "rq", "set": {"items": list(queue)}},
                {"id": "know", "set": {"text": f"{n} running {fmt(s)}-{fmt(e)}; wait {fmt(r.waiting[n])}"}},
                {"id": "g", "set": {"bars": [dict(b) for b in shown], "cursor": num(e)}},
                {"id": "tb", "set": {"rows": [list(x) for x in rows], "highlight": [[i, 3], [i, 4], [i, 5]]}},
            ],
        })
    out.append({
        "caption": f"t = {fmt(r.makespan)}: all four are done and the CPU idles. The wait column is complete: 0, 4, 6, 12.",
        "patches": [
            {"id": "cpu", "set": {"label": "CPU idle", "tone": "muted", "fill": "none"}},
            {"id": "rq", "set": {"items": []}},
            {"id": "know", "set": {"text": "all done at t = 18"}},
            {"id": "tb", "set": {"highlight": [[i, 5] for i in range(1, 5)]}},
        ],
    })
    out.append({
        "caption": f"Average waiting time = (0 + 4 + 6 + 12) / 4 = {fmt(r.avg_waiting)}. Average turnaround = {fmt(r.avg_turnaround)} and average response = {fmt(r.avg_response)} (FCFS is non-preemptive, so response = waiting here).",
        "patches": [{"id": "avg", "set": {"text": f"avg WT = {fmt(r.avg_waiting)}, avg TAT = {fmt(r.avg_turnaround)}, avg RT = {fmt(r.avg_response)}"}}],
    })
    out.append({
        "caption": f"Throughput = 4 processes / {fmt(r.makespan)} time units and the CPU never idled, so utilisation = 100 %. The numbers in the table are the answer to every FCFS question: draw the chart, fill the table.",
        "patches": [{"id": "avg", "set": {"text": f"throughput 4/{fmt(r.makespan)}, utilisation 100%"}}],
    })
    return out


# ── 2. The CPU–I/O burst cycle ────────────────────────────────────────────────
CYCLE = [3, 4, 2, 5, 1]  # CPU, I/O, CPU, I/O, CPU (ms)


def cpu_io_cycle():
    r = run(make([("A", 0, CYCLE)]), "fcfs")
    cpu = [x for x in r.gantt() if x[2] != "idle"]
    T = num(sum(CYCLE))
    assert num(r.makespan) == T
    io = [(e, e + n, "I/O") for (_, e, _), n in zip(cpu, CYCLE[1::2])]
    events = sorted([(s, e, "cpu") for s, e, _ in cpu] + [(s, e, "io") for s, e, _ in io])

    def build(W):
        wide = W > 400
        pad = 20 if wide else 10
        x0 = pad + (52 if wide else 42)
        w = W - x0 - pad
        els = [
            {"id": "lc", "type": "text", "x": pad, "y": 66 if wide else 60, "text": "CPU", "anchor": "start", "weight": "bold", "size": 13},
            {"id": "cpu", "type": "gantt", "x": x0, "y": 46 if wide else 42, "w": w, "h": 34, "t0": 0, "t1": T, "bars": [], "cursor": 0},
            {"id": "li", "type": "text", "x": pad, "y": 150 if wide else 138, "text": "I/O", "anchor": "start", "weight": "bold", "size": 13},
            {"id": "io", "type": "gantt", "x": x0, "y": 130 if wide else 120, "w": w, "h": 34, "t0": 0, "t1": T, "bars": [], "tone": "info", "fill": "info"},
            {"id": "state", "type": "text", "x": pad, "y": 210 if wide else 196, "text": "A arrives at t = 0", "size": 13 if wide else 12},
            {"id": "note", "type": "text", "x": W / 2, "y": 244 if wide else 232, "text": "", "anchor": "middle", "size": 13 if wide else 12},
        ]
        return {"title": "A process alternates CPU bursts and I/O bursts", "height": 280 if wide else 260,
                "intro": "Process A computes for a while (a CPU burst, top row), then waits for a disk or the network (an I/O burst, bottom row), then computes again. Two rows share one time axis.",
                "elements": els, "steps": cycle_steps(events)}

    return responsive(build)


def cycle_steps(events):
    out, cb, ib = [], [], []
    cpu_total = sum(CYCLE[0::2])
    out.append({"caption": "A is created at t = 0 and enters the ready queue; with nobody else present it gets the CPU immediately. Watch the state line: it alternates between running and waiting for I/O.",
                "patches": [{"id": "state", "set": {"text": "A arrives at t = 0"}}]})
    for k, (s, e, row) in enumerate(events):
        n = k // 2 + 1
        if row == "cpu":
            cb.append({"from": num(s), "to": num(e), "label": "A"})
            cap = f"CPU burst {n}: A runs from {fmt(s)} to {fmt(e)} ms — {fmt(e - s)} ms of pure computing."
            if k == len(events) - 1:
                cap += " This is its last burst, so A terminates at " + fmt(e) + "."
            out.append({"caption": cap, "patches": [
                {"id": "cpu", "set": {"bars": [dict(b) for b in cb], "cursor": num(e)}},
                {"id": "state", "set": {"text": f"A running (CPU burst {n}, {fmt(s)}-{fmt(e)})"}},
            ]})
        else:
            ib.append({"from": num(s), "to": num(e), "label": "I/O"})
            cap = f"A requests I/O at {fmt(s)} and waits {fmt(e - s)} ms (bottom row). During this gap A needs no CPU — this is the time another process can use."
            out.append({"caption": cap, "patches": [
                {"id": "io", "set": {"bars": [dict(b) for b in ib]}},
                {"id": "cpu", "set": {"cursor": num(e)}},
                {"id": "state", "set": {"text": f"A waiting for I/O ({fmt(s)}-{fmt(e)})"}},
            ]})
    T = sum(CYCLE)
    out.append({"caption": f"Over {T} ms A used the CPU for {cpu_total} ms: utilisation {fmt(100 * cpu_total / T)} %. With A alone the CPU idles the other {fmt(T - cpu_total)} ms.",
                "patches": [{"id": "note", "set": {"text": f"CPU busy {cpu_total} of {T} ms = {fmt(100 * cpu_total / T)} %"}}]})
    out.append({"caption": f"Filling those gaps with another process's computing is multiprogramming, and choosing which process runs in each gap is exactly CPU scheduling. Most real processes have many short bursts like this one.",
                "patches": [{"id": "note", "set": {"text": "the I/O gaps are what scheduling fills"}}]})
    return out


# ── 3. Scheduler and dispatcher ──────────────────────────────────────────────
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
            rq, cpu, code, st, tm = (20, 34), (440, 30), (20, 128), (470, 128), (20, 316)
            cw, cc, sc, sz, lh = 46, 400, 100, 13, 26
        else:
            rq, cpu, code, st, tm = (14, 28), (14, 96), (10, 176), (150, 24), (10, 330)
            cw, cc, sc, sz, lh = 40, 320, 100, 10, 22
        els = [
            {"id": "rq", "type": "queue", "x": rq[0], "y": rq[1], "cell": cw, "items": ["P2", "P3"], "cap": 3, "label": "ready queue", "mono": True},
            {"id": "cpu", "type": "box", "x": cpu[0], "y": cpu[1], "w": 180 if wide else 150, "h": 52, "label": "CPU: P1 (user mode)", "tone": "accent", "fill": "accent", "size": 13},
            {"id": "code", "type": "code", "x": code[0], "y": code[1], "w": cc, "lineH": lh, "lines": DISPATCH, "size": sz},
            {"id": "st", "type": "stack", "x": st[0], "y": st[1], "w": sc, "cellH": 30 if wide else 20, "items": [], "cap": 3, "label": "kernel stack"},
            {"id": "tm", "type": "text", "x": tm[0], "y": tm[1], "text": "t = 12.0 ms", "size": 13 if wide else 12, "mono": True},
        ]
        return {"title": "Scheduler and dispatcher: a context switch from P1 to P2", "height": 360 if wide else 380,
                "intro": "P1 is running; P2 and P3 wait in the ready queue. A timer interrupt arrives at t = 12 ms. The kernel stack (right) grows as the interrupt is handled; the code is the dispatcher, and one line of it calls the scheduler.",
                "elements": els, "steps": [
                    {"caption": "The hardware timer interrupts P1 at t = 12 ms. The CPU jumps into the kernel (kernel mode) and the interrupt handler is pushed on the kernel stack. No user process runs now.",
                     "patches": [{"id": "cpu", "set": {"label": "kernel: interrupt", "tone": "warning", "fill": "warning"}}, {"id": "st", "set": {"items": ["timer ISR"]}}]},
                    {"caption": "The dispatcher starts: it saves P1's registers and program counter into P1's PCB, so P1 can later continue exactly where it stopped. The dispatcher frame goes on the stack.",
                     "patches": [{"id": "st", "set": {"items": ["timer ISR", "dispatcher"]}}, {"id": "code", "set": {"current": 0}}]},
                    {"caption": "P1 is still runnable, so its state becomes READY and it joins the tail of the ready queue, behind P2 and P3.",
                     "patches": [{"id": "rq", "set": {"items": ["P2", "P3", "P1"], "highlight": [2]}}, {"id": "code", "set": {"current": 1}}]},
                    {"caption": "Now the scheduler decides who runs next — this one line is the whole policy (FCFS, SJF, round robin…). Here it picks P2, the front of the queue. The scheduler frame is pushed and popped inside this call.",
                     "patches": [{"id": "rq", "set": {"highlight": [0]}}, {"id": "st", "set": {"items": ["timer ISR", "dispatcher", "scheduler"]}}, {"id": "code", "set": {"current": 2}}]},
                    {"caption": "The choice is made. The dispatcher removes P2 from the queue and loads P2's saved registers from its PCB — the context switch itself.",
                     "patches": [{"id": "st", "set": {"items": ["timer ISR", "dispatcher"]}}, {"id": "rq", "set": {"items": ["P3", "P1"], "highlight": []}}, {"id": "cpu", "set": {"label": "kernel: loading P2"}}, {"id": "code", "set": {"current": 3}}]},
                    {"caption": "The CPU mode bit switches back to user mode…",
                     "patches": [{"id": "code", "set": {"current": 4}}]},
                    {"caption": "…and the CPU jumps to the instruction where P2 last stopped. P2 now runs. The kernel stack is empty again.",
                     "patches": [{"id": "cpu", "set": {"label": "CPU: P2 (user mode)", "tone": "accent", "fill": "accent"}}, {"id": "st", "set": {"items": []}}, {"id": "code", "set": {"current": 5, "marks": [0, 1, 3, 4, 5]}}]},
                    {"caption": "From the interrupt at t = 12.0 to P2 actually running at t = 12.4, no process made progress: those 0.4 ms are the dispatch latency, pure overhead that every switch pays.",
                     "patches": [{"id": "tm", "set": {"text": "t = 12.0 → 12.4 ms (dispatch latency 0.4 ms)"}}]},
                    {"caption": "Summary: the scheduler only chooses (policy); the dispatcher saves, loads, switches mode and jumps (mechanism). Separating the two is why the same dispatcher serves every policy.",
                     "patches": [{"id": "tm", "set": {"text": "policy = scheduler(); mechanism = dispatcher"}}]},
                ]}

    return responsive(build)


# ── 4. When the scheduler must (or may) run ──────────────────────────────────
def when_to_schedule():
    def build(W):
        wide = W > 400
        if wide:
            pos = {"new": (60, 60), "ready": (230, 170), "run": (450, 170), "wait": (340, 310), "done": (600, 60)}
            r = 34
        else:
            pos = {"new": (40, 50), "ready": (60, 180), "run": (270, 180), "wait": (165, 310), "done": (290, 50)}
            r = 30
        lab = {"new": "new", "ready": "ready", "run": "running", "wait": "waiting", "done": "done"}
        els = [{"id": k, "type": "node", "cx": x, "cy": y, "r": r, "label": lab[k], "size": 13 if wide else 12} for k, (x, y) in pos.items()]
        arrows = [
            ("a-admit", "new", "ready", "admitted", 0),
            ("a-disp", "ready", "run", "dispatch", 0.35),
            ("a-int", "run", "ready", "② interrupt", 0.35),
            ("a-io", "run", "wait", "① blocks", -0.15),  # labels outside the triangle
            ("a-iodone", "wait", "ready", "③ I/O done", -0.15),
            ("a-exit", "run", "done", "④ exit", 0),
        ]
        for i, f, t, l, c in arrows:
            a = {"id": i, "type": "arrow", "from": f, "to": t, "label": l, "tone": "muted"}
            if c:
                a["curve"] = c
            els.append(a)
        els.append({"id": "verdict", "type": "text", "x": 20, "y": 390 if wide else 380, "text": "watch the numbered transitions", "size": 14 if wide else 13, "weight": "bold"})
        return {"title": "The four moments a scheduling decision can happen", "height": 420,
                "intro": "The life of a process as states and transitions. The scheduler can act at four of them, numbered ① to ④. Green means every scheduler must decide; orange means only a preemptive scheduler may.",
                "elements": els, "steps": [
                    {"caption": "A created process is admitted into memory and becomes ready: new → ready. The ready queue is where every waiting PCB sits.",
                     "patches": [{"id": "a-admit", "set": {"tone": "info"}}, {"id": "verdict", "set": {"text": "admission: no CPU decision needed yet"}}]},
                    {"caption": "The dispatcher moves one process from ready to running: ready → running. This happens after every scheduling decision.",
                     "patches": [{"id": "a-disp", "set": {"tone": "info"}}, {"id": "verdict", "set": {"text": "dispatch: the result of a decision"}}]},
                    {"caption": "① The running process blocks (it calls read(), waits on a semaphore). The CPU is left with nobody, so the scheduler MUST pick a new process.",
                     "patches": [{"id": "a-io", "set": {"tone": "success"}}, {"id": "run", "set": {"tone": "accent"}}, {"id": "verdict", "set": {"text": "① blocks: scheduler MUST run"}}]},
                    {"caption": "④ The running process exits. Again the CPU is free and a choice is forced. A scheduler that decides only at ① and ④ is non-preemptive: once a process has the CPU it keeps it until it blocks or ends. FCFS and SJF work this way.",
                     "patches": [{"id": "a-io", "set": {"tone": "muted"}}, {"id": "run", "set": {"tone": "ink"}}, {"id": "a-exit", "set": {"tone": "success"}}, {"id": "verdict", "set": {"text": "④ exit: scheduler MUST run — ①④ = non-preemptive"}}]},
                    {"caption": "② A timer interrupt arrives while a process runs. A preemptive scheduler MAY take the CPU away and send the process back to ready. This needs a hardware timer: without one the kernel never regains control from a running program.",
                     "patches": [{"id": "a-exit", "set": {"tone": "muted"}}, {"id": "a-int", "set": {"tone": "warning"}}, {"id": "verdict", "set": {"text": "② interrupt: MAY run — needs a timer"}}]},
                    {"caption": "③ A waiting process's I/O finishes (or a new process arrives): waiting → ready. A preemptive scheduler MAY now prefer it over the running process — SRTF and preemptive priority do exactly this.",
                     "patches": [{"id": "a-int", "set": {"tone": "muted"}}, {"id": "a-iodone", "set": {"tone": "warning"}}, {"id": "a-admit", "set": {"tone": "warning"}}, {"id": "verdict", "set": {"text": "③ becomes ready: MAY run (preemptive)"}}]},
                    {"caption": "Summary: green transitions force a decision in every scheduler; orange ones are optional and using them is exactly what makes a scheduler preemptive.",
                     "patches": [{"id": "a-iodone", "set": {"tone": "muted"}}, {"id": "a-admit", "set": {"tone": "muted"}}, {"id": "verdict", "set": {"text": "forced: ①④   optional: ②③"}}]},
                    {"caption": "Why it matters in GATE: the statement 'implementing preemptive scheduling needs hardware support' is TRUE — the support is the timer interrupt. Preemption also creates race conditions on shared data, which Chapter 3 handles.",
                     "patches": [{"id": "verdict", "set": {"text": "preemption = timer + race conditions"}}]},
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
        pad = 20 if wide else 10
        x0 = pad + (40 if wide else 34)
        w = W - x0 - pad
        els = []
        for i, n in enumerate(names):
            y = 40 + i * (58 if wide else 54)
            els.append({"id": f"l{n}", "type": "text", "x": pad, "y": y + 16, "text": n, "anchor": "start", "weight": "bold", "mono": True, "size": 14})
            els.append({"id": f"g{n}", "type": "gantt", "x": x0, "y": y, "w": w, "h": 28, "t0": 0, "t1": T, "bars": [], "size": 12})
        els.append({"id": "ch", "type": "chart", "x": pad, "y": 286 if wide else 272, "w": W - 2 * pad, "h": 150, "bars": [{"label": "waiting", "value": 0}, {"label": "turnaround", "value": 0}, {"label": "response", "value": 0}], "max": 12, "label": "averages (ms)"})
        els.append({"id": "idline", "type": "text", "x": pad, "y": 452 if wide else 436, "text": "", "size": 13 if wide else 12})
        return {"title": "Waiting, turnaround and response time, read off the chart", "height": 480,
                "intro": "The same FCFS schedule, one row per process. An outlined bar is time in the ready queue (waiting); a solid bar is time on the CPU. Everything is read off the two bar edges.",
                "elements": els, "steps": metric_steps(r, names, arr)}

    return responsive(build)


def metric_steps(r, names, arr):
    out = [{
        "caption": "How to read one row: the left edge of the outlined bar is the arrival time, the right edge is the first run on the CPU, and the end of the solid bar is the completion time. Everything else is a subtraction.",
        "patches": [],
    }]
    for n in names:
        a, f, c = arr[n], r.first_run[n], r.completion[n]
        bars_ = []
        if f > a:
            bars_.append({"from": num(a), "to": num(f), "label": "wait", "tone": "warning", "fill": "none"})
        bars_.append({"from": num(f), "to": num(c), "label": n})
        prev = names[names.index(n) - 1] if names.index(n) else None
        patches = [{"id": f"g{n}", "set": {"bars": bars_, "ticks": [num(a)]}}, {"id": f"l{n}", "set": {"tone": "accent"}}]
        if prev:
            patches.append({"id": f"l{prev}", "set": {"tone": "ink"}})
        out.append({"caption": f"{n} arrives at {fmt(a)}, first runs at {fmt(f)}, finishes at {fmt(c)}. Waiting = {fmt(f)} − {fmt(a)} = {fmt(r.waiting[n])}; turnaround = {fmt(c)} − {fmt(a)} = {fmt(r.turnaround[n])}; response = {fmt(f)} − {fmt(a)} = {fmt(r.response[n])}.",
                    "patches": patches})
    w, t, rs = r.avg_waiting, r.avg_turnaround, r.avg_response
    out.append({"caption": f"Averages: waiting {fmt(w)} ms, turnaround {fmt(t)} ms, response {fmt(rs)} ms — shown as the three bars below.",
                "patches": [{"id": f"l{names[-1]}", "set": {"tone": "ink"}}, {"id": "ch", "set": {"bars": [{"label": "waiting", "value": num(w), "tone": "warning"}, {"label": "turnaround", "value": num(t), "tone": "info"}, {"label": "response", "value": num(rs), "tone": "subject"}]}}]})
    out.append({"caption": f"Check the identity: average turnaround − average waiting = {fmt(t)} − {fmt(w)} = {fmt(t - w)}, which is exactly the average burst (18/4). TAT = WT + burst holds for every process, so WT = CT − AT − BT always.",
                "patches": [{"id": "idline", "set": {"text": f"TAT = WT + burst: {fmt(t)} = {fmt(w)} + {fmt(t - w)}"}}]})
    out.append({"caption": "Because FCFS is non-preemptive, each process runs in one piece, so its response time equals its waiting time (both 0, 4, 6, 12 here). With a preemptive policy that would not hold — use WT = CT − AT − BT there.",
                "patches": [{"id": "idline", "set": {"text": "non-preemptive: RT = WT; preemptive: use WT = CT − AT − BT"}}]})
    return out


# ── 6. The convoy effect ─────────────────────────────────────────────────────
CONVOY_LONG = [("L", 0, 12), ("S1", 0, 2), ("S2", 0, 2), ("S3", 0, 2)]
CONVOY_SHORT = [("S1", 0, 2), ("S2", 0, 2), ("S3", 0, 2), ("L", 0, 12)]


def convoy():
    a = run(make(CONVOY_LONG), "fcfs")
    b = run(make(CONVOY_SHORT), "fcfs")
    T = num(a.makespan)
    assert a.makespan == b.makespan
    ga, gb = a.gantt(), b.gantt()

    def build(W):
        wide = W > 400
        pad = 20 if wide else 10
        return {"title": "The convoy effect: one long job in front of short ones", "height": 440 if wide else 400,
                "intro": "Four jobs arrive together at time 0: one long job L (12 ms) and three short ones (2 ms each). Top chart: FCFS in the listed order. Bottom chart: the same jobs with the short ones first.",
                "elements": [
                    {"id": "rq", "type": "queue", "x": pad, "y": 26, "cell": 40 if wide else 36, "items": ["L", "S1", "S2", "S3"], "cap": 4, "label": "ready queue (listed order)", "mono": True},
                    {"id": "ga", "type": "gantt", "x": pad, "y": 88 if wide else 82, "w": W - 2 * pad, "h": 34, "t0": 0, "t1": T, "bars": [], "label": "order L, S1, S2, S3"},
                    {"id": "gb", "type": "gantt", "x": pad, "y": 170 if wide else 166, "w": W - 2 * pad, "h": 34, "t0": 0, "t1": T, "bars": [], "label": "order S1, S2, S3, L"},
                    {"id": "ch", "type": "chart", "x": pad + (110 if wide else 0), "y": 240 if wide else 226, "w": W - 2 * pad - (130 if wide else 0), "h": 170, "bars": [{"label": "L first", "value": 0}, {"label": "short first", "value": 0}], "max": 12, "unit": " ms", "label": "average waiting time"},
                ],
                "steps": convoy_steps(a, b, ga, gb, T)}

    return responsive(build)


def convoy_steps(a, b, ga, gb, T):
    out = [{
        "caption": "All four jobs are in the queue at t = 0 in the listed order L, S1, S2, S3. FCFS takes them exactly like this: nobody is overtaken.",
        "patches": [{"id": "rq", "set": {"items": ["L", "S1", "S2", "S3"], "highlight": [0]}}],
    }]
    shown = []
    for (s, e, l) in ga:
        bar = {"from": num(s), "to": num(e), "label": l}
        if l == "L":
            bar["tone"] = "danger"
            bar["fill"] = "danger"
        shown.append(bar)
        q = [x[2] for x in ga[ga.index((s, e, l)) + 1:]]
        out.append({
            "caption": f"t = {fmt(s)}: {l} runs {fmt(s)}–{fmt(e)}. Its waiting time is {fmt(a.waiting[l])} ms — the short jobs queue behind the long one like cars behind a slow truck.",
            "patches": [
                {"id": "ga", "set": {"bars": [dict(x) for x in shown]}},
                {"id": "rq", "set": {"items": q if q else [], "highlight": []}},
            ],
        })
    out.append({
        "caption": f"L first: average waiting = (0 + 12 + 14 + 16) / 4 = {fmt(a.avg_waiting)} ms. The three short jobs wait 12–16 ms for a 2 ms burst.",
        "patches": [{"id": "ch", "set": {"bars": [{"label": "L first", "value": num(a.avg_waiting), "tone": "danger"}, {"label": "short first", "value": 0}]}}],
    })
    out.append({
        "caption": "Now the same four jobs with the short ones first: queue S1, S2, S3, L. Same total work, same finishing time — only the order changed.",
        "patches": [{"id": "rq", "set": {"items": ["S1", "S2", "S3", "L"], "highlight": [3]}}],
    })
    shown = []
    for (s, e, l) in gb:
        bar = {"from": num(s), "to": num(e), "label": l}
        if l == "L":
            bar["tone"] = "danger"
            bar["fill"] = "danger"
        shown.append(bar)
        out.append({
            "caption": f"t = {fmt(s)}: {l} runs {fmt(s)}–{fmt(e)}, waiting {fmt(b.waiting[l])} ms. The short jobs barely wait; only L waits, and 6 ms is small next to its own 12 ms burst.",
            "patches": [{"id": "gb", "set": {"bars": [dict(x) for x in shown]}}],
        })
    out.append({
        "caption": f"Short first: average waiting = (0 + 2 + 4 + 6) / 4 = {fmt(b.avg_waiting)} ms — more than three times less, with the same makespan {T} ms. This is the convoy effect, and it is why shortest-job-first is the next lesson.",
        "patches": [{"id": "ch", "set": {"bars": [{"label": "L first", "value": num(a.avg_waiting), "tone": "danger"}, {"label": "short first", "value": num(b.avg_waiting), "tone": "success"}]}}],
    })
    return out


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
        pad = 20 if wide else 10
        x0 = pad + (64 if wide else 50)
        w = W - x0 - pad
        rows = [("cpu", "CPU", 40 if wide else 36, None), ("ioA", "A I/O", 100 if wide else 92, "info"), ("ioB", "B I/O", 160 if wide else 148, "info")]
        els = []
        for i, l, y, t in rows:
            els.append({"id": "l" + i, "type": "text", "x": pad, "y": y + 15, "text": l, "anchor": "start", "weight": "bold", "size": 13})
            g = {"id": i, "type": "gantt", "x": x0, "y": y, "w": w, "h": 28, "t0": 0, "t1": T, "bars": [], "size": 12}
            if t:
                g["tone"] = t
                g["fill"] = t
            els.append(g)
        els.append({"id": "ch", "type": "chart", "x": pad + (100 if wide else 0), "y": 236 if wide else 216, "w": W - 2 * pad - (120 if wide else 0), "h": 160, "bars": [{"label": "A alone", "value": 0}, {"label": "A and B", "value": 0}], "max": 100, "unit": " %", "label": "CPU utilisation"})
        return {"title": "Two processes keep the CPU busier than one", "height": 430 if wide else 400,
                "intro": "A is I/O-heavy (CPU 2, I/O 6, CPU 2, I/O 6, CPU 2). B is CPU-heavy (CPU 5, I/O 3, CPU 5). Each has its own device, so I/O runs in parallel with the CPU. First A alone, then both together.",
                "elements": els, "steps": overlap_steps(alone, both, io, ua, ub)}

    return responsive(build)


def overlap_steps(alone, both, io, ua, ub):
    T = num(both.makespan)
    out = [{
        "caption": f"First A alone: it runs 0–2, waits for I/O 2–8, runs 8–10, waits 10–16, runs 16–18. The CPU is busy only {fmt(alone.busy())} of {fmt(alone.makespan)} ms.",
        "patches": [
            {"id": "cpu", "set": {"bars": bars(alone.gantt(), {"A": "subject"})}},
            {"id": "ioA", "set": {"bars": [{"from": num(s), "to": num(e), "label": "I/O"} for s, e in io_track(alone, [OVERLAP[0]])["A"]]}},
            {"id": "ch", "set": {"bars": [{"label": "A alone", "value": pct(ua), "tone": "danger"}, {"label": "A and B", "value": 0}]}},
        ],
    }]
    out.append({
        "caption": f"A alone: utilisation {pct(ua)} %. While A waits for its device, the CPU has nothing to do — the gaps are wasted.",
        "patches": [{"id": "ch", "set": {"bars": [{"label": "A alone", "value": pct(ua), "tone": "danger"}, {"label": "A and B", "value": 0}]}}],
    })
    cpu_b, ioa_b, iob_b = [], [], []
    for (s, e, l) in both.gantt():
        cpu_b.append({"from": num(s), "to": num(e), "label": l})
        cap = {
            "A": f"t = {fmt(s)}: A runs {fmt(s)}–{fmt(e)} on the CPU.",
            "B": f"t = {fmt(s)}: A is in I/O, so B takes the CPU and runs {fmt(s)}–{fmt(e)}.",
            "idle": f"t = {fmt(s)}: both processes are in I/O, so the CPU idles {fmt(s)}–{fmt(e)} — a small gap.",
        }[l]
        if l == "A" or l == "B":
            ioa_b = [{"from": num(s2), "to": num(e2), "label": "I/O"} for s2, e2 in io["A"] if e2 <= e]
            iob_b = [{"from": num(s2), "to": num(e2), "label": "I/O"} for s2, e2 in io["B"] if e2 <= e]
        out.append({"caption": cap, "patches": [
            {"id": "cpu", "set": {"bars": [dict(x) for x in cpu_b]}},
            {"id": "ioA", "set": {"bars": [dict(x) for x in ioa_b]}},
            {"id": "ioB", "set": {"bars": [dict(x) for x in iob_b]}},
        ]})
    out.append({
        "caption": f"Together the CPU is busy {fmt(both.busy())} of {fmt(both.makespan)} ms: utilisation {pct(ub)} %. Each process's I/O hides behind the other's computing — exactly what multiprogramming is for.",
        "patches": [{"id": "ch", "set": {"bars": [{"label": "A alone", "value": pct(ua), "tone": "danger"}, {"label": "A and B", "value": pct(ub), "tone": "success"}]}}],
    })
    return out


# ── 8. Context-switch overhead ──────────────────────────────────────────────
def cs_overhead():
    r0 = run(make(JOBS), "fcfs")
    r1 = run(make(JOBS), "fcfs", cs=1)
    T = num(r1.makespan)

    def build(W):
        wide = W > 400
        pad = 20 if wide else 10
        return {"title": "Context switches cost time",
                "intro": "The same four processes under FCFS. Top chart: switching is free. Bottom chart: every switch from one process to another costs 1 ms of kernel work (orange).",
                "elements": [
                    {"id": "g0", "type": "gantt", "x": pad, "y": 40 if wide else 36, "w": W - 2 * pad, "h": 32, "t0": 0, "t1": T, "bars": [], "label": "no switching cost"},
                    {"id": "g1", "type": "gantt", "x": pad, "y": 122 if wide else 112, "w": W - 2 * pad, "h": 32, "t0": 0, "t1": T, "bars": [], "label": "1 ms per switch"},
                    {"id": "ch", "type": "chart", "x": pad + (100 if wide else 0), "y": 182 if wide else 186, "w": W - 2 * pad - (120 if wide else 0), "h": 150, "bars": [{"label": "free switch", "value": 0}, {"label": "1 ms switch", "value": 0}], "max": 100, "unit": " %", "label": "useful CPU utilisation"},
                    {"id": "note", "type": "text", "x": pad, "y": 356 if wide else 360, "text": "", "size": 13 if wide else 12},
                ],
                "steps": cs_steps(r0, r1, T),
                "height": 400 if wide else 384}

    return responsive(build)


def cs_steps(r0, r1, T):
    out = [{
        "caption": f"Without overhead the four bursts fill 0 to {fmt(r0.makespan)} ms with no gap: utilisation 100 %.",
        "patches": [{"id": "g0", "set": {"bars": bars(r0.gantt())}}, {"id": "ch", "set": {"bars": [{"label": "free switch", "value": 100, "tone": "success"}, {"label": "1 ms switch", "value": 0}]}}],
    }]
    shown = []
    for (s, e, l) in r1.gantt():
        shown.append({"from": num(s), "to": num(e), "label": l})
        if l == "cs":
            cap = f"t = {fmt(s)}: context switch {fmt(s)}–{fmt(e)}. The kernel saves and loads state; no process runs, so this is pure overhead."
        else:
            cap = f"t = {fmt(s)}: {l} runs {fmt(s)}–{fmt(e)} after the switch. Its waiting time includes the 1 ms switch that dispatched it."
        out.append({"caption": cap, "patches": [{"id": "g1", "set": {"bars": [dict(x) for x in shown]}}]})
    out.append({
        "caption": f"There were 3 switches (one per change of process), so everything finishes at {fmt(r1.makespan)} instead of {fmt(r0.makespan)}. Useful utilisation = {fmt(r1.busy())} / {fmt(r1.makespan)} = {pct(r1.utilisation())} %.",
        "patches": [{"id": "ch", "set": {"bars": [{"label": "free switch", "value": 100, "tone": "success"}, {"label": "1 ms switch", "value": pct(r1.utilisation()), "tone": "warning"}]}}],
    })
    out.append({
        "caption": f"The cost also lands in the processes: average waiting time rises from {fmt(r0.avg_waiting)} to {fmt(r1.avg_waiting)} ms because WT = TAT − BT still holds and TAT grew. The more often a scheduler switches, the more this matters — remember it for round robin with a tiny quantum.",
        "patches": [{"id": "note", "set": {"text": f"avg WT {fmt(r0.avg_waiting)} → {fmt(r1.avg_waiting)} ms; U = {fmt(r1.busy())}/{fmt(r1.makespan)} = {pct(r1.utilisation())} %"}}],
    })
    return out


# ── 9. Worked example with an idle gap ───────────────────────────────────────
IDLE = [("P1", 0, 3), ("P2", 5, 4), ("P3", 6, 2)]


def idle_gap():
    r = run(make(IDLE), "fcfs")
    g = r.gantt()
    T = num(r.makespan)
    names = [n for n, _, _ in IDLE]
    arr = {n: a for n, a, _ in IDLE}
    rows = [["", "AT", "BT", "start", "end", "wait"]] + [[n, str(a), str(b), "", "", ""] for n, a, b in IDLE]

    def build(W):
        wide = W > 400
        pad = 20 if wide else 10
        els = [
            {"id": "rq", "type": "queue", "x": pad, "y": 24, "cell": 42 if wide else 38, "items": [], "cap": 3, "label": "ready queue", "mono": True},
            {"id": "g", "type": "gantt", "x": pad, "y": 94 if wide else 94, "w": W - 2 * pad, "h": 34, "t0": 0, "t1": T, "bars": [], "cursor": 0, "label": "Gantt chart"},
            {"id": "tb", "type": "table", "x": pad, "y": 162 if wide else 158, "cellW": 96 if wide else 53, "cellH": 26 if wide else 24, "rows": [list(x) for x in rows], "header": True, "mono": True},
            {"id": "note", "type": "text", "x": pad, "y": 292 if wide else 268, "text": "", "size": 13 if wide else 12},
        ]
        return {"title": "FCFS with an idle gap: a process cannot run before it arrives", "height": 322 if wide else 304,
                "intro": "P1 arrives at 0 (burst 3), P2 at 5 (burst 4), P3 at 6 (burst 2). Between P1's end and P2's arrival the CPU has nobody to run: it idles.",
                "elements": els, "steps": idle_steps(r, g, rows, names, arr, T)}

    return responsive(build)


def idle_steps(r, g, rows, names, arr, T):
    out = []
    rows = [list(x) for x in rows]
    shown = []
    disp = {n: s for (t, n, q), (s, e, l) in zip([x for x in r.log if x[1] is not None], g)}
    idle_seg = next((s, e) for s, e, l in r.segments if l == "idle")
    events = sorted([(a, "arr", n) for n, a, _ in IDLE] + [(t, "run", n) for (t, n, q) in r.log if n is not None],
                    key=lambda x: (x[0], 0 if x[1] == "run" else 1))
    for (t, kind, n) in events:
        if kind == "arr":
            queue = [m for m, a2, _ in IDLE if a2 <= t and (m not in disp or disp[m] >= t)]
            out.append({
                "caption": f"t = {fmt(t)}: {n} arrives and joins the back of the ready queue ({', '.join(queue)}).",
                "patches": [{"id": "rq", "set": {"items": queue}}],
            })
            continue
        s, e, l = next(x for x in g if x[0] == t and x[2] == n)
        shown.append({"from": num(s), "to": num(e), "label": l if l != "idle" else "idle"})
        i = names.index(n) + 1
        rows[i][3], rows[i][4], rows[i][5] = fmt(s), fmt(e), fmt(r.waiting[n])
        cap = f"t = {fmt(s)}: {n} runs {fmt(s)}–{fmt(e)} (waiting {fmt(r.waiting[n])})."
        if s == idle_seg[1]:
            cap = (f"t = {fmt(idle_seg[0])}: P1 is done and nobody else has arrived, so the CPU idles "
                   f"{fmt(idle_seg[0])}–{fmt(idle_seg[1])} (dashed bar). A process cannot start before it arrives, "
                   f"even when the CPU is free. Then at t = {fmt(s)}, {n} runs {fmt(s)}–{fmt(e)} (waiting {fmt(r.waiting[n])}).")
            shown.append({"from": num(idle_seg[0]), "to": num(idle_seg[1]), "label": "idle"})
            shown.sort(key=lambda b: b["from"])
        out.append({
            "caption": cap,
            "patches": [
                {"id": "rq", "set": {"items": [m for m, a2, _ in IDLE if a2 <= s and m != n and (m not in disp or disp[m] > s)]}},
                {"id": "g", "set": {"bars": [dict(x) for x in shown], "cursor": num(e)}},
                {"id": "tb", "set": {"rows": [list(x) for x in rows], "highlight": [[i, 5]]}},
            ],
        })
    out.append({
        "caption": f"Waiting times are 0, 0 and {fmt(r.waiting['P3'])}: average {fmt(r.avg_waiting)}. The idle gap does not count as anyone's waiting time.",
        "patches": [{"id": "note", "set": {"text": f"waits 0, 0, {fmt(r.waiting['P3'])}; average {fmt(r.avg_waiting)}"}}],
    })
    out.append({
        "caption": f"Utilisation = busy / total = {fmt(r.busy())} / {fmt(r.makespan)} = {pct(r.utilisation())} %. The idle interval counts in the time but not in the work — that is why idle time lowers utilisation.",
        "patches": [{"id": "note", "set": {"text": f"U = {fmt(r.busy())}/{fmt(r.makespan)} = {pct(r.utilisation())} %"}}],
    })
    return out


# ── 10. Worked example: two kinds of periodic jobs ───────────────────────────
PERIODIC = sorted([(f"X{i}", 6 * (i - 1), 4) for i in (1, 2, 3)] + [(f"Y{i}", 6 * (i - 1) + 1, 5) for i in (1, 2, 3)], key=lambda x: x[1])


def periodic_jobs():
    r = run(make(PERIODIC), "fcfs")
    g = r.gantt()
    T = num(r.makespan)
    names = [n for n, _, _ in PERIODIC]
    arr = {n: a for n, a, _ in PERIODIC}
    rows = [["job", "AT", "BT", "start", "wait"]] + [[n, str(a), str(b), "", ""] for n, a, b in PERIODIC]

    def build(W):
        wide = W > 400
        pad = 20 if wide else 10
        els = [
            {"id": "rq", "type": "queue", "x": pad, "y": 24, "cell": 40 if wide else 36, "items": [], "cap": 3, "label": "ready queue", "mono": True},
            {"id": "g", "type": "gantt", "x": pad, "y": 80 if wide else 72, "w": W - 2 * pad, "h": 34, "t0": 0, "t1": T, "bars": [], "cursor": 0, "label": "Gantt chart"},
            {"id": "tb", "type": "table", "x": pad, "y": 148 if wide else 136, "cellW": 76 if wide else 62, "cellH": 24 if wide else 22, "rows": [list(x) for x in rows], "header": True, "mono": True},
            {"id": "note", "type": "text", "x": pad, "y": 336 if wide else 320, "text": "", "size": 13 if wide else 12},
        ]
        return {"title": "Periodic jobs under FCFS: X every 6 s, Y every 6 s + 1", "height": 370 if wide else 350,
                "intro": "Jobs X1, X2, X3 need 4 s and arrive at t = 0, 6, 12. Jobs Y1, Y2, Y3 need 5 s and arrive at t = 1, 7, 13. FCFS serves them strictly in arrival order; there is never an idle gap.",
                "elements": els, "steps": periodic_steps(r, g, rows, names, arr, T)}

    return responsive(build)


def periodic_steps(r, g, rows, names, arr, T):
    out = []
    rows = [list(x) for x in rows]
    shown = []
    done = set()
    for (t, n, queue), (s, e, label) in zip([x for x in r.log if x[1] is not None], g):
        assert num(s) == num(t) and label == n
        shown.append({"from": num(s), "to": num(e), "label": n})
        i = names.index(n) + 1
        rows[i][3], rows[i][4] = fmt(s), fmt(r.waiting[n])
        arrived = ", ".join(m for m, a2, _ in PERIODIC if a2 <= s and m not in done and m != n)
        out.append({
            "caption": f"t = {fmt(s)}: {n} (arrived {fmt(arr[n])}, burst {fmt(e - s)}) starts and runs to {fmt(e)}. Waiting = {fmt(s)} − {fmt(arr[n])} = {fmt(r.waiting[n])}. Arrived meanwhile and still queued: {arrived or 'nobody'}.",
            "patches": [
                {"id": "rq", "set": {"items": list(queue)}},
                {"id": "g", "set": {"bars": [dict(x) for x in shown], "cursor": num(e)}},
                {"id": "tb", "set": {"rows": [list(x) for x in rows], "highlight": [[i, 3], [i, 4]]}},
            ],
        })
        done.add(n)
    out.append({
        "caption": f"All six done at t = {fmt(r.makespan)}. Waits in dispatch order: 0, 3, 3, 6, 6, 9. Average = 27/6 = {fmt(r.avg_waiting)} s.",
        "patches": [{"id": "tb", "set": {"highlight": [[i, 4] for i in range(1, 7)]}}],
    })
    out.append({
        "caption": f"Notice the pattern: each 6 s period brings 9 s of work (4 + 5), so the queue grows and the waits climb by 3 s every period. Average waiting = {fmt(r.avg_waiting)} s. The method is always the same: sort by arrival, fill the table.",
        "patches": [{"id": "note", "set": {"text": f"avg WT = 27/6 = {fmt(r.avg_waiting)} s; waits grow by 3 s per period"}}],
    })
    return out


# ── 11. PYQ walkthrough: GATE 2026 (FCFS, 10 processes, NAT 9.5) ─────────────
PYQ26 = sorted([(f"A{i}", 10 * i, 6) for i in range(1, 6)] + [(f"C{i}", 11 * i, 8) for i in range(1, 6)], key=lambda x: x[1])


def pyq_2026():
    r = run(make(PYQ26), "fcfs")
    g = r.gantt()
    names = [n for n, _, _ in PYQ26]
    arr = {n: a for n, a, _ in PYQ26}
    rows = [["job", "AT", "BT", "start", "wait"]] + [[n, str(a), str(b), "", ""] for n, a, b in PYQ26]
    T = num(r.makespan)

    def build(W):
        wide = W > 400
        pad = 20 if wide else 10
        els = [
            {"id": "rq", "type": "queue", "x": pad, "y": 22, "cell": 38 if wide else 34, "items": [], "cap": 4, "label": "ready queue", "mono": True},
            {"id": "g", "type": "gantt", "x": pad, "y": 76 if wide else 68, "w": W - 2 * pad, "h": 32, "t0": 10, "t1": T, "bars": [], "cursor": 10, "label": "Gantt chart (FCFS)"},
            {"id": "tb", "type": "table", "x": pad, "y": 140 if wide else 128, "cellW": 76 if wide else 62, "cellH": 24 if wide else 21, "rows": [list(x) for x in rows], "header": True, "mono": True},
            {"id": "note", "type": "text", "x": pad, "y": 424 if wide else 386, "text": "", "size": 13 if wide else 12},
        ]
        return {"title": "PYQ walkthrough — GATE 2026: FCFS with 10 processes", "height": 460 if wide else 420,
                "intro": "Actuator jobs A1–A5 need 6 s and arrive at t = 10, 20, 30, 40, 50. Controller jobs C1–C5 need 8 s and arrive at t = 11, 22, 33, 44, 55. The first A starts at t = 10. FCFS. The question asks the average waiting time of all 10 (NAT, one decimal).",
                "elements": els, "steps": pyq26_steps(r, [x for x in g if x[2] != "idle"], rows, names, arr, T)}

    return responsive(build)


def pyq26_steps(r, g, rows, names, arr, T):
    out = [{
        "caption": "Sort all 10 jobs by arrival: A1@10, C1@11, A2@20, C2@22, A3@30, C3@33, A4@40, C4@44, A5@50, C5@55. FCFS dispatches them in exactly this order. The clock starts at the first arrival, t = 10.",
        "patches": [],
    }]
    rows = [list(x) for x in rows]
    shown = []
    for (t, n, queue), (s, e, label) in zip([x for x in r.log if x[1] is not None], g):
        assert num(s) == num(t) and label == n
        shown.append({"from": num(s), "to": num(e), "label": n})
        i = names.index(n) + 1
        rows[i][3], rows[i][4] = fmt(s), fmt(r.waiting[n])
        out.append({
            "caption": f"t = {fmt(s)}: {n} starts (arrived {fmt(arr[n])}, burst {fmt(e - s)}), runs to {fmt(e)}. Waiting = {fmt(s)} − {fmt(arr[n])} = {fmt(r.waiting[n])} s. Still queued: {', '.join(queue) if queue else 'nobody'}.",
            "patches": [
                {"id": "rq", "set": {"items": list(queue)}},
                {"id": "g", "set": {"bars": [dict(x) for x in shown], "cursor": num(e)}},
                {"id": "tb", "set": {"rows": [list(x) for x in rows], "highlight": [[i, 3], [i, 4]]}},
            ],
        })
    waits = [r.waiting[n] for n in names]
    out.append({
        "caption": f"All 10 finish at t = {fmt(r.makespan)} with no idle gap — each job arrives before the previous one ends. Waits: {' + '.join(fmt(w) for w in waits)} = {fmt(sum(waits))} s.",
        "patches": [{"id": "tb", "set": {"highlight": [[i, 4] for i in range(1, 11)]}}],
    })
    out.append({
        "caption": f"Average waiting time = {fmt(sum(waits))} / 10 = {fmt(r.avg_waiting)} s, rounded to one decimal place: 9.5. That is the NAT answer. Note the waits grow steadily — every 11 s of arrivals brings 14 s of work, so the queue never empties.",
        "patches": [{"id": "note", "set": {"text": f"avg WT = {fmt(sum(waits))}/10 = {fmt(r.avg_waiting)} → 9.5"}}],
    })
    return out


# ── 12. PYQ walkthrough: GATE 2003 (utilisation, FCFS vs RR q=5) ─────────────
B2003 = [10, 90] * 6 + [10]


def pyq_2003():
    f = run(make([("P1", 0, B2003), ("P2", 0, B2003)]), "fcfs")
    q5 = run(make([("P1", 0, B2003), ("P2", 0, B2003)]), "rr", quantum=5)

    def period(r):
        g = r.gantt()
        idle = [s for s, _, l in g if l == "idle"]
        return idle[3] - idle[2]

    pf, pq = period(f), period(q5)
    uf, uq = 20 / pf, 20 / pq

    def build(W):
        wide = W > 400
        pad = 20 if wide else 10
        els = [
            {"id": "gF", "type": "gantt", "x": pad, "y": 48 if wide else 44, "w": W - 2 * pad, "h": 34, "t0": 0, "t1": 120, "bars": [], "label": "FCFS (options A, B, C): one period 0–100"},
            {"id": "gR", "type": "gantt", "x": pad, "y": 140 if wide else 126, "w": W - 2 * pad, "h": 34, "t0": 0, "t1": 120, "bars": [], "label": "round robin q=5 (option D)"},
            {"id": "ch", "type": "chart", "x": pad + (100 if wide else 0), "y": 218 if wide else 198, "w": W - 2 * pad - (120 if wide else 0), "h": 150, "bars": [{"label": "FCFS etc.", "value": 0}, {"label": "RR q=5", "value": 0}], "max": 25, "unit": " %", "label": "long-run CPU utilisation"},
            {"id": "note", "type": "text", "x": pad, "y": 392 if wide else 372, "text": "", "size": 13 if wide else 12},
        ]
        return {"title": "PYQ walkthrough — GATE 2003: which policy wastes the CPU most?", "height": 424 if wide else 404,
                "intro": "Two processes, each alternating a 10 ms CPU burst with a 90 ms I/O burst, both created at nearly the same time; their I/O proceeds in parallel. Compare FCFS / SRTF / priority (all equivalent here) with round robin, quantum 5 ms.",
                "elements": els, "steps": pyq03_steps(f, q5, pf, pq, uf, uq)}

    return responsive(build)


def pyq03_steps(f, q5, pf, pq, uf, uq):
    gf = [x for x in f.gantt() if x[1] <= 120]
    gr = [x for x in q5.gantt() if x[1] <= 120]
    out = [{
        "caption": "Both processes repeat: 10 ms of CPU, then 90 ms of I/O. Each 10 ms of CPU work is followed by 90 ms where that process needs no CPU. The I/O of both runs in parallel, and context switches are free.",
        "patches": [],
    }]
    out.append({
        "caption": f"FCFS (same for SRTF and static priority here, since both bursts are 10 ms): P1 runs 0–10, then P2 runs 10–20. Both bursts are done by t = 20.",
        "patches": [{"id": "gF", "set": {"bars": bars([x for x in gf if x[2] != "idle"])}}],
    })
    out.append({
        "caption": "Now both processes are in I/O (P1 until t = 100, P2 until t = 110), so the CPU idles from 20 to 100. The whole pattern repeats every 100 ms: 20 ms of work per period.",
        "patches": [{"id": "gF", "set": {"bars": bars(gf)}}],
    })
    out.append({
        "caption": f"FCFS long-run utilisation = 20 / {fmt(pf)} = {pct(uf)} %. SRTF and static priority give the same 100 ms period here, because both bursts have equal length.",
        "patches": [],
    })
    out.append({
        "caption": "Round robin with q = 5 slices each burst into two halves: P1 0–5, P2 5–10, P1 10–15, P2 15–20. No switch costs anything, yet the bursts now finish at 15 and 20, not 10 and 20.",
        "patches": [{"id": "gR", "set": {"bars": bars([x for x in gr if x[2] != "idle"])}}],
    })
    out.append({
        "caption": "Because P1's burst ends at 15 instead of 10, its I/O ends at 105 instead of 100. The CPU therefore idles from 20 all the way to 105: the idle gap grew by 5 ms.",
        "patches": [{"id": "gR", "set": {"bars": bars(gr)}}],
    })
    out.append({
        "caption": f"Round robin's period is now {fmt(pq)} ms with the same 20 ms of work: utilisation = 20 / {fmt(pq)} ≈ {pct(uq)} %. Slicing the bursts delayed the start of each process's I/O, stretched the cycle, and lowered utilisation even with free switches.",
        "patches": [{"id": "ch", "set": {"bars": [{"label": "FCFS etc.", "value": pct(uf), "tone": "info"}, {"label": "RR q=5", "value": pct(uq), "tone": "danger"}]}}],
    })
    out.append({
        "caption": f"Least CPU utilisation: round robin with quantum 5 ms ({pct(uq)} % against {pct(uf)} %). Answer D. The trap is thinking a smaller quantum is harmless when switches are free — it still delays I/O.",
        "patches": [{"id": "note", "set": {"text": f"answer D: RR q=5 gives the least utilisation ({pct(uq)} % < {pct(uf)} %)"}}],
    })
    return out


# ── 13. PYQ walkthrough: GATE 2021 (MSQ on the criteria) ─────────────────────
def pyq_2021():
    header = ["statement", "verdict"]
    stmts = ["A: TAT includes WT", "B: max util, min thr.", "C: RR needs no BT", "D: preempt needs HW"]
    verdicts = ["true", "false", "true", "true"]
    whys = ["TAT = WT + burst + I/O — waiting is inside TAT",
            "we maximise throughput, never minimise it",
            "RR only needs a quantum, not burst times",
            "preemption needs the timer interrupt"]
    caps = [
        "A: TRUE. Turnaround time is completion − arrival, and it includes the time spent waiting in the ready queue: TAT = WT + burst + I/O. Waiting time is part of turnaround by definition.",
        "B: FALSE. The goals are to MAXIMISE CPU utilisation and throughput, and to MINIMISE turnaround, waiting and response time. 'Minimise throughput' contradicts the definition of a good schedule.",
        "C: TRUE. Round robin gives each process the CPU for one time quantum in turn; it never needs to know any burst time in advance. That is exactly why it suits time-sharing systems.",
        "D: TRUE. To preempt a running process the kernel must regain control, which a hardware timer interrupt provides. Without a timer, a process in an infinite loop would keep the CPU forever.",
    ]

    def make_steps():
        cur = [header] + [[s, ""] for s in stmts]
        out = [{"caption": "Four statements to judge. Work through them one at a time, from the definitions: turnaround, the goals of scheduling, what round robin needs to know, and what preemption needs.",
                "patches": []}]
        for i in range(4):
            cur[i + 1][1] = verdicts[i]
            out.append({"caption": caps[i], "patches": [
                {"id": "tb", "set": {"rows": [list(r) for r in cur], "highlight": [[i + 1, 1]]}},
                {"id": "why", "set": {"text": whys[i]}},
            ]})
        out.append({"caption": "A, C and D are correct; B is wrong. MSQ answer: A, C, D.",
                    "patches": [{"id": "ans", "set": {"text": "Answer: A, C, D"}}]})
        out.append({"caption": "The two traps in this question: thinking turnaround excludes waiting (it does not), and thinking preemption needs a multiprocessor or burst-time knowledge (it needs only a timer).",
                    "patches": [{"id": "why", "set": {"text": "traps: TAT ≠ WT alone; preemption ≠ multiprocessor"}}]})
        out.append({"caption": "Recap of the definitions that decided it: TAT = WT + burst + I/O; goals are max utilisation/throughput, min TAT/WT/RT; RR is preemptive and needs no burst times; preemption needs a hardware timer.",
                    "patches": [{"id": "ans", "set": {"text": "A; C; D"}}]})
        return out

    steps = make_steps()

    def build(W):
        wide = W > 400
        pad = 20 if wide else 10
        return {"title": "PYQ walkthrough — GATE 2021: which statements are correct?", "height": 330 if wide else 330,
                "intro": "MSQ: which statements are correct in the context of CPU scheduling? Evaluate each statement against the definitions from this lesson.",
                "elements": [
                    {"id": "tb", "type": "table", "x": pad, "y": 40, "cellW": 290 if wide else 165, "cellH": 36 if wide else 38, "rows": [header] + [[s, ""] for s in stmts], "header": True},
                    {"id": "why", "type": "text", "x": pad, "y": 250 if wide else 252, "text": "", "size": 13 if wide else 12},
                    {"id": "ans", "type": "text", "x": pad, "y": 292 if wide else 296, "text": "", "size": 15 if wide else 14, "weight": "bold"},
                ],
                "steps": steps}

    return responsive(build)


# ── 14. PYQ walkthrough: GATE 1995 (which policy for a time-shared OS?) ──────
def pyq_1995():
    header = ["option", "policy", "time-share?"]
    opts = [("A", "SJF"), ("B", "round robin"), ("C", "FCFS"), ("D", "elevator")]
    verdicts = {"D": "no: disk algo", "C": "no: convoy", "A": "no: needs BT", "B": "yes"}
    order = ["D", "C", "A", "B"]
    caps = [
        "D (elevator) is a disk-scheduling algorithm, not a CPU policy at all. Eliminated.",
        "C (FCFS) runs each process to the end of its burst. A user behind one long job waits a long time for their first response — the convoy effect. Poor for time-sharing. Eliminated.",
        "A (SJF) needs burst times in advance (unknown for interactive work) and can starve long jobs. It minimises average waiting time, but time-sharing cares about response time, not averages. Eliminated.",
        "B (round robin) gives every process one quantum of CPU in turn, then moves it to the back of the queue. Every user gets a first slice quickly, nobody starves, and no burst times are needed. This is the standard answer for time-sharing.",
    ]

    def make_steps():
        cur = [header] + [[o, p, ""] for o, p in opts]
        row_of = {o: i + 1 for i, (o, _) in enumerate(opts)}
        out = [{"caption": "What does a time-shared OS need? Many interactive users each expect the machine to react quickly to them. So the policy must give every process a first slice of the CPU soon: low response time for all, and no starvation.",
                "patches": [{"id": "why", "set": {"text": "need: quick first response for every user"}}]}]
        for k, o in enumerate(order):
            i = row_of[o]
            cur[i][2] = verdicts[o]
            patch = [{"id": "tb", "set": {"rows": [list(r) for r in cur], "highlight": [[i, 2]]}}]
            if o == "B":
                patch.append({"id": "why", "set": {"text": "RR: a slice for everyone, in turn"}})
            out.append({"caption": caps[k], "patches": patch})
        out.append({"caption": "Answer: B, round robin. The reasoning: time-sharing is judged by response time, and only a preemptive round-robin-style policy guarantees each process a quick first turn.",
                    "patches": [{"id": "ans", "set": {"text": "Answer: B — round robin"}}]})
        out.append({"caption": "Where the others fit instead: FCFS and SJF suit batch systems (throughput and average turnaround matter there, and batch jobs' lengths are roughly known). Real-time systems need deadline guarantees (beyond GATE).",
                    "patches": [{"id": "why", "set": {"text": "batch → FCFS/SJF; time-sharing → RR"}}]})
        out.append({"caption": "Summary: match the policy to what the system is judged on — batch: throughput/TAT; interactive: response time → round robin. Answer B.",
                    "patches": [{"id": "ans", "set": {"text": "B"}}]})
        return out

    steps = make_steps()

    def build(W):
        wide = W > 400
        pad = 20 if wide else 10
        return {"title": "PYQ walkthrough — GATE 1995: best policy for a time-shared OS", "height": 340 if wide else 340,
                "intro": "MCQ (1 mark): which scheduling policy is most suitable for a time-shared operating system? A time-shared system has many users at terminals, each waiting for a quick reaction.",
                "elements": [
                    {"id": "tb", "type": "table", "x": pad, "y": 40, "cellW": 190 if wide else 106, "cellH": 34 if wide else 36, "rows": [header] + [[o, p, ""] for o, p in opts], "header": True, "mono": True},
                    {"id": "why", "type": "text", "x": pad, "y": 246 if wide else 250, "text": "", "size": 13 if wide else 12},
                    {"id": "ans", "type": "text", "x": pad, "y": 288 if wide else 294, "text": "", "size": 15 if wide else 14, "weight": "bold"},
                ],
                "steps": steps}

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
    "os-idle-gap": idle_gap,
    "os-periodic-jobs": periodic_jobs,
    "os-fcfs-pyq-2026": pyq_2026,
    "os-util-pyq-2003": pyq_2003,
    "os-criteria-pyq-2021": pyq_2021,
    "os-policy-pyq-1995": pyq_1995,
}

if __name__ == "__main__":
    for name, fn in SCENES.items():
        print(save_viz(name, fn()))
