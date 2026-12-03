"""Scenes for OS Chapter 1, Lesson 6 (threads), generated from oslib_c1_06
(the reference model every number and state comes from).

    python3 content/gate-notes/_checks/os/_viz_ch1_l06.py --write   # regenerate
    python3 content/gate-notes/_checks/os/_viz_ch1_l06.py           # check current

Scene names all start with os-threads- (max 40 chars).

Text sizes: the audit renders the wide canvas (640 units) at 487 px, so every
label on the wide canvas is >= 16 units (16 units ≈ 12.3 px on screen). Scenes
that use the engine-fixed small labels of `stack` ("← top", 12) or `chart`
(bar labels, 12) keep their whole drawing within ~455 units wide, so the fitted
viewBox scales them up past 12 px. The phone canvas (340 units) uses 11-12.
"""
import sys
import pathlib

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from schedlib import save_viz  # noqa: E402
from _vizkit import responsive, num  # noqa: E402
from oslib_c1_06 import (  # noqa: E402
    ITEMS, SHARED, PRIVATE, is_shared,
    PROC_CREATE_US, THREAD_CREATE_US, PROC_SWITCH_US, THREAD_SWITCH_US,
    create_ratio, switch_ratio, fork_page_table_bytes, page_table_entries,
    model_map, ult_block, klt_block, counter_run, good_schedule, bad_schedule,
    THREAD_CTX_SAVE, PROCESS_CTX_SAVE, saves_on_thread_switch,
)

# Short display names for the shared/private table (same order as ITEMS).
DISP = {
    "code (text) segment": "code segment",
    "data segment (global variables)": "globals (data)",
    "heap": "heap",
    "open files (file-descriptor table)": "open files",
    "address space / page table": "address space",
    "process id and signal handlers": "pid, handlers",
    "child processes": "children",
    "stack": "stack",
    "registers": "registers",
    "program counter": "program counter",
    "stack pointer": "stack pointer",
    "thread id": "thread id",
    "thread-local storage": "TLS",
    "per-thread signal mask (POSIX)": "signal mask",
}


def B(id, x, y, w, h, label, **kw):
    d = {"id": id, "type": "box", "x": num(x), "y": num(y), "w": num(w), "h": num(h), "label": label}
    d.update(kw)
    return d


def N(id, cx, cy, r, label, **kw):
    d = {"id": id, "type": "node", "cx": num(cx), "cy": num(cy), "r": num(r), "label": label}
    d.update(kw)
    return d


def T(id, x, y, text, **kw):
    d = {"id": id, "type": "text", "x": num(x), "y": num(y), "text": text}
    d.update(kw)
    return d


def A(id, frm, to, **kw):
    d = {"id": id, "type": "arrow", "from": frm, "to": to}
    d.update(kw)
    return d


def ST(id, x, y, w, cellH, items, label, cap=4, **kw):
    d = {"id": id, "type": "stack", "x": num(x), "y": num(y), "w": num(w), "cellH": num(cellH),
         "items": list(items), "cap": cap, "label": label}
    d.update(kw)
    return d


def step(caption, *patches):
    return {"caption": caption, "patches": list(patches)}


def P(id, **kw):
    return {"id": id, "set": kw}


# ── 1. One process, two threads: the layout ─────────────────────────────────
def one_process():
    def build(W):
        wide = W > 400
        if wide:
            els = [
                B("proc", 16, 36, 428, 244, "", size=16),
                T("plabel", 230, 60, "one process: one shared address space", anchor="middle", size=16),
                B("code", 30, 80, 110, 38, "code", tone="muted", size=16),
                B("data", 150, 80, 120, 38, "globals+heap", tone="muted", size=16),
                B("files", 280, 80, 150, 38, "open files", tone="muted", size=16),
                N("t1", 80, 190, 20, "T1", tone="muted", size=16),
                N("t2", 190, 190, 20, "T2", tone="muted", size=16),
                B("r1", 30, 226, 110, 34, "T1: PC+regs", tone="muted", size=16),
                B("r2", 150, 226, 110, 34, "T2: PC+regs", tone="muted", size=16),
                ST("s1", 284, 140, 52, 30, [], "T1 stack", cap=3),
                ST("s2", 398, 140, 52, 30, [], "T2 stack", cap=3),
                A("a1", "t1", "data", tone="muted"),
                A("a2", "t2", "data", tone="muted"),
                T("note", 230, 314, "", anchor="middle", size=16, weight="bold"),
            ]
            h = 336
        else:
            els = [
                B("proc", 10, 26, 320, 306, "", size=12),
                T("plabel", 170, 46, "one process: one shared address space", anchor="middle", size=11),
                B("code", 20, 62, 92, 32, "code", tone="muted", size=11),
                B("data", 120, 62, 104, 32, "globals+heap", tone="muted", size=11),
                B("files", 20, 104, 204, 32, "open files", tone="muted", size=11),
                N("t1", 70, 182, 18, "T1", tone="muted", size=12),
                N("t2", 180, 182, 18, "T2", tone="muted", size=12),
                B("r1", 20, 214, 96, 28, "T1: PC+regs", tone="muted", size=11),
                B("r2", 126, 214, 96, 28, "T2: PC+regs", tone="muted", size=11),
                ST("s1", 204, 148, 44, 24, [], "T1 stack", cap=3),
                ST("s2", 302, 148, 34, 24, [], "T2 stack", cap=3),
                A("a1", "t1", "data", tone="muted"),
                A("a2", "t2", "data", tone="muted"),
                T("note", 170, 344, "", anchor="middle", size=11, weight="bold"),
            ]
            h = 364
        return {"title": "One process, two threads: what is shared, what is private",
                "height": h,
                "intro": "A process is a container: one address space holding code, globals, heap and open files. Threads are the things that run inside it — each with its own program counter, registers and stack.",
                "elements": els,
                "steps": [
                    step("The big box is the whole process: its address space. Everything inside it belongs to the process, and every thread of the process can reach it.",
                         P("proc", tone="accent")),
                    step("The code (text) segment is shared: T1 and T2 both execute the very same instructions. There is only one copy of the program in memory.",
                         P("proc", tone="ink"), P("code", tone="success", fill="success")),
                    step("Global variables and the heap are shared too: one copy of each variable, visible to every thread. This is the threads' communication channel — no messages needed.",
                         P("code", tone="success"), P("data", tone="accent", fill="accent")),
                    step("Open files (the file-descriptor table) are shared: if T1 opens a file, T2 can read it through the same descriptor.",
                         P("data", tone="success"), P("files", tone="success", fill="success")),
                    step("Now pthread_create makes thread T1. The kernel (or the thread library) gives T1 its own thread id and its own CPU state.",
                         P("files", tone="success"), P("t1", tone="accent")),
                    step("T1 gets a private program counter and private registers — the CPU state is per thread, that is what lets T1 and T2 be at different lines at the same time.",
                         P("r1", tone="accent", fill="accent")),
                    step("And T1 gets a private stack: every function call it makes pushes a frame here. T2 will never see these frames.",
                         P("s1", items=["frame"], tone="accent")),
                    step("A second pthread_create makes T2, with its own id, its own PC and registers, and its own separate stack.",
                         P("t1", tone="ink"), P("r1", tone="muted"), P("s1", tone="ink"),
                         P("t2", tone="accent"), P("r2", tone="accent", fill="accent"), P("s2", items=["frame"], tone="accent")),
                    step("But both arrows point into the SAME data box: when T1 writes a global and T2 reads it, they are touching the same memory. That is why threads share data for free.",
                         P("t2", tone="ink"), P("r2", tone="muted"), P("s2", tone="ink"),
                         P("a1", tone="accent"), P("a2", tone="accent")),
                    step("Summary — shared: code, globals, heap, open files, the address space itself. Private: stack, registers, program counter, thread id. GATE asks exactly this split (2017, 2024, IT 2004).",
                         P("a1", tone="info"), P("a2", tone="info"),
                         P("note", text="shared: code+heap+files | private: stack+regs+PC")),
                ]}
    return responsive(build)


# ── 2. Two threads sharing data with separate stacks ────────────────────────
WORKER_SCENE_LINES = [
    "int shared = 0;",
    "void *worker(void *a) {",
    "  int id = *(int *)a;",
    "  shared += 100;",
    "  printf(...);",
    "  return NULL;",
    "}",
    "main: create+join ×2",
]


def two_stacks():
    def build(W):
        wide = W > 400
        if wide:
            els = [
                {"id": "code", "type": "code", "x": 10, "y": 36, "w": 280, "lineH": 24,
                 "lines": WORKER_SCENE_LINES, "size": 16},
                B("shr", 310, 44, 132, 44, "shared = 0", mono=True, tone="accent", size=16),
                A("aw", "code", "shr", tone="muted", curve=0.1),
                ST("s1", 310, 122, 60, 30, [], "T1 stack", cap=3),
                ST("s2", 382, 122, 60, 30, [], "T2 stack", cap=3),
                T("out1", 310, 252, "", size=16, mono=True),
                T("out2", 310, 276, "", size=16, mono=True),
                T("out3", 310, 300, "", size=16, mono=True),
                T("note", 226, 336, "", anchor="middle", size=16, weight="bold"),
            ]
            h = 356
        else:
            els = [
                {"id": "code", "type": "code", "x": 8, "y": 26, "w": 184, "lineH": 20,
                 "lines": WORKER_SCENE_LINES, "size": 11},
                B("shr", 200, 34, 128, 40, "shared = 0", mono=True, tone="accent", size=12),
                A("aw", "code", "shr", tone="muted"),
                ST("s1", 200, 108, 52, 22, [], "T1 stack", cap=3),
                ST("s2", 260, 108, 52, 22, [], "T2 stack", cap=3),
                T("out1", 200, 224, "", size=11, mono=True),
                T("out2", 200, 244, "", size=11, mono=True),
                T("out3", 200, 264, "", size=11, mono=True),
                T("note", 170, 300, "", anchor="middle", size=11, weight="bold"),
            ]
            h = 324
        return {"title": "Two threads, one shared variable, two separate stacks",
                "height": h,
                "intro": "Thread T1 and thread T2 both run worker(). Watch the shared variable change and notice that each thread pushes frames on its OWN stack — the two stacks never mix.",
                "elements": els,
                "steps": [
                    step("main() starts. The global 'shared' sits in the data segment at 0 — one copy, shared by every thread of the process.",
                         P("code", current=7)),
                    step("pthread_create makes T1 run worker(&a). T1 starts executing the function; its argument lands on T1's own stack.",
                         P("code", current=1), P("s1", items=["arg=&a"], tone="accent")),
                    step("Line 'int id = *(int *)a;' copies the argument into a local. The local lives in a stack frame of T1 only — T2 cannot see it.",
                         P("code", current=2), P("s1", items=["id=1", "arg=&a"])),
                    step("Line 'shared += 100;' reads the ONE shared variable (still 0) into T1's register...",
                         P("code", current=3)),
                    step("...adds 100 and stores it back. Now shared = 100. Both threads would read the same cell here — that is what 'shared' means.",
                         P("shr", label="shared = 100", tone="accent", fill="accent"), P("aw", tone="accent")),
                    step("T1 prints 'thread 1: shared = 100' and returns: its stack frames pop off T1's stack, which is now empty again.",
                         P("code", current=4), P("out1", text="T1: shared=100"),
                         P("s1", items=[], tone="success")),
                    step("main joins T1, then creates T2. T2 runs the same code — but pushes its frames on the OTHER stack.",
                         P("code", current=7), P("s2", items=["arg=&b"], tone="accent")),
                    step("T2's local id = 2 goes on T2's stack. T1's stack is untouched and empty — the stacks are completely separate.",
                         P("code", current=2), P("s2", items=["id=2", "arg=&b"])),
                    step("T2 does shared += 100: the same shared cell goes from 100 to 200. T1's update and T2's update accumulated in one variable.",
                         P("code", current=3), P("shr", label="shared = 200", tone="accent", fill="accent")),
                    step("T2 prints and returns; its stack empties. main then prints shared = 200 — the sum of both threads' work.",
                         P("code", current=4), P("out1", text="T1: shared=100"), P("out2", text="T2: shared=200"),
                         P("s2", items=[], tone="success")),
                    step("Final frame: shared = 200 because main joined each thread before starting the next. Two private stacks, one shared variable — the heart of threading.",
                         P("code", current=7), P("out1", text="T1: shared=100"), P("out2", text="T2: shared=200"), P("out3", text="main: shared=200"),
                         P("note", text="separate stacks, one shared variable")),
                ]}
    return responsive(build)


# ── 3. PYQ 2017 walkthrough: the shared/private table ───────────────────────
def pyq_2017():
    rows = [["item", "shared?"]] + [[DISP[name], ""] for name, _ in ITEMS]

    def build(W):
        wide = W > 400
        return {"title": "What all threads of a process share (GATE 2017 walkthrough)",
                "height": 486 if wide else 500,
                "intro": "Fill the table item by item. Shared means: one copy in the process address space, reachable by every thread. Private means: one copy per thread.",
                "elements": [
                    {"id": "tbl", "type": "table", "x": 20 if wide else 12, "y": 36,
                     "cellW": 260 if wide else 163, "cellH": 26 if wide else 25,
                     "rows": [r[:] for r in rows], "header": True, "highlight": []},
                    T("note", W / 2, 456 if wide else 482, "", anchor="middle", size=16 if wide else 12, weight="bold"),
                ],
                "steps": pyq_2017_steps()}
    return responsive(build)


def pyq_2017_steps():
    out = [step("Start with the empty table. Rule of thumb: if it lives in the address space, it is shared; if it is CPU state or a stack, it is private.")]
    for i, (name, sh) in enumerate(ITEMS):
        row = i + 1
        verdict = "yes" if sh else "no"
        why = ("lives in the process address space — one copy for all threads"
               if sh else "is per-thread state — one copy for each thread")
        rows = [["item", "shared?"]] + [[DISP[n], ""] for n, _ in ITEMS]
        for j, (n2, s2) in enumerate(ITEMS[:i + 1]):
            rows[j + 1][1] = "yes" if s2 else "no"
        out.append(step(f"{name}: {verdict} — {why}.",
                        P("tbl", rows=rows, highlight=[[row, 1]])))
    out.append(step("All rows filled. Shared: code, globals, heap, open files, the address space itself. Private: stack, registers, program counter, thread-local storage. GATE 2017-2 asks exactly four of these — only the address space is shared, key B; IT 2004 asks the reverse — the stack is NOT shared, key A; GATE 2017-1: heap and globals both shared, key D.",
                     P("note", text="shared = address space; stack/regs/PC are private")))
    return out


# ── 4. The economy of threads: create/switch costs ──────────────────────────
def create_cost():
    def mk_bars(vals):
        labels = ["fork", "thr create", "proc switch", "thr switch"]
        tones = ["danger", "success", "warning", "accent"]
        return [{"label": labels[i], "value": vals[i], "tone": tones[i]} for i in range(4)]

    vals = [PROC_CREATE_US, THREAD_CREATE_US, PROC_SWITCH_US, THREAD_SWITCH_US]

    def build(W):
        wide = W > 400
        return {"title": "Why threads are cheap: create and switch costs",
                "height": 300 if wide else 300,
                "intro": f"Illustrative typical costs: fork {PROC_CREATE_US} µs vs pthread_create {THREAD_CREATE_US} µs; switching processes {PROC_SWITCH_US} µs vs threads {THREAD_SWITCH_US} µs. Watch the ratios.",
                "elements": [
                    {"id": "ch", "type": "chart", "x": 12 if wide else 10, "y": 44 if wide else 40,
                     "w": 430 if wide else 320, "h": 190 if wide else 180, "bars": mk_bars([0, 0, 0, 0]),
                     "max": PROC_CREATE_US, "unit": " µs", "label": "cost (µs)"},
                    T("note", 12 if wide else 10, 252 if wide else 244, "", anchor="start", size=16 if wide else 11, weight="bold"),
                    T("mem", 12 if wide else 10, 284 if wide else 276, "", anchor="start", size=16 if wide else 11),
                ],
                "steps": [
                    step("Start with nothing. These are the four costs that decide between processes and threads on a busy server.",
                         P("ch", bars=mk_bars([0, 0, 0, 0]))),
                    step(f"fork() costs about {PROC_CREATE_US} µs: it allocates a new process, copies the page table ({page_table_entries()} entries × 8 B = {fork_page_table_bytes()} B here), and sets up a new address space.",
                         P("ch", bars=mk_bars([vals[0], 0, 0, 0]))),
                    step(f"pthread_create costs about {THREAD_CREATE_US} µs: just a stack and a small thread control block inside the SAME address space — no page table is copied. Creating a thread is {create_ratio()}× cheaper here.",
                         P("ch", bars=mk_bars([vals[0], vals[1], 0, 0]))),
                    step(f"Switching between processes costs about {PROC_SWITCH_US} µs: the kernel saves one PCB, loads another, and the TLB/address space changes, so caches go cold.",
                         P("ch", bars=mk_bars([vals[0], vals[1], vals[2], 0]))),
                    step(f"Switching between threads of one process costs about {THREAD_SWITCH_US} µs: save PC/registers/stack pointer, load the other thread's — the address space stays, so no TLB flush. That is {switch_ratio()}× cheaper.",
                         P("ch", bars=mk_bars(vals))),
                    step(f"So a server handling 1000 clients spends 1000 × {PROC_CREATE_US} µs = 1.000 s creating processes, but only 1000 × {THREAD_CREATE_US} µs = 0.050 s creating threads. This economy is why servers, browsers and databases are threaded.",
                         P("note", text=f"create ×{create_ratio()}, switch ×{switch_ratio()} cheaper")),
                    step(f"Memory tells the same story: fork duplicates the page table ({fork_page_table_bytes()} B for a 4 MB address space per process); threads share it, so 1000 threads cost 0 extra page-table memory.",
                         P("mem", text=f"fork copies {fork_page_table_bytes()} B page table; threads 0")),
                    step("Summary: threads win on all four costs — creation is 20× cheaper, switching 5× cheaper, and no page table is duplicated. That is why 'lightweight process' is not just a nickname.",
                         P("note", text="threads are the cheap unit of execution")),
                ]}
    return responsive(build)


# ── 5. User-level threads: one blocking call blocks everything ──────────────
def ult_block_scene():
    def build(W):
        wide = W > 400
        if wide:
            els = [
                N("u1", 160, 70, 24, "U1", tone="accent", size=16),
                N("u2", 320, 70, 24, "U2", tone="accent", size=16),
                N("u3", 480, 70, 24, "U3", tone="accent", size=16),
                T("ulab", 320, 30, "user threads (kernel sees ONE process)", anchor="middle", size=16),
                A("a1", "u1", "k"), A("a2", "u2", "k"), A("a3", "u3", "k"),
                N("k", 320, 230, 30, "K", tone="ink", size=16),
                T("klab", 320, 276, "1 kernel thread", anchor="middle", size=16),
                B("call", 60, 310, 250, 40, "U1 calls read() — blocks", tone="muted", size=16),
                A("ac", "call", "k", tone="muted"),
                T("note", 620, 336, "", anchor="end", size=16, weight="bold"),
            ]
            h = 364
        else:
            els = [
                N("u1", 70, 66, 20, "U1", tone="accent", size=12),
                N("u2", 170, 66, 20, "U2", tone="accent", size=12),
                N("u3", 270, 66, 20, "U3", tone="accent", size=12),
                T("ulab", 170, 32, "user threads (kernel sees ONE process)", anchor="middle", size=11),
                A("a1", "u1", "k"), A("a2", "u2", "k"), A("a3", "u3", "k"),
                N("k", 170, 200, 26, "K", tone="ink", size=12),
                T("klab", 170, 240, "1 kernel thread", anchor="middle", size=11),
                B("call", 40, 272, 260, 36, "U1 calls read() — blocks", tone="muted", size=11),
                A("ac", "call", "k", tone="muted"),
                T("note", 170, 332, "", anchor="middle", size=11, weight="bold"),
            ]
            h = 352
        return {"title": "User-level threads: one blocking call blocks the whole process",
                "height": h,
                "intro": "In the many-to-one model a library in user space multiplexes U1, U2, U3 onto a single kernel thread. The kernel cannot see the user threads at all.",
                "elements": els,
                "steps": [
                    step("Three user-level threads run inside one process. The thread library (not the kernel) decides which one runs — the kernel just sees one ordinary process.",
                         P("ulab", tone="accent")),
                    step("All three map to the SAME single kernel thread: the arrows show that U1, U2 and U3 all ride on one kernel entity.",
                         P("a1", tone="accent"), P("a2", tone="accent"), P("a3", tone="accent")),
                    step("Switching between U1 and U2 is done entirely in user space: save a few registers, load others. No trap into the kernel — this is why user-thread switches are fast.",
                         P("a1", tone="info"), P("a2", tone="info"), P("a3", tone="info")),
                    step("Now U1 calls read() on a socket. A system call goes into the kernel — the kernel knows only the single process/thread.",
                         P("call", tone="warning", fill="warning"), P("ac", tone="accent")),
                    step("The kernel blocks that one kernel thread until the data arrives. Since ALL user threads live on it, the whole process is blocked — U2 and U3 cannot run even if they are ready.",
                         P("k", tone="danger", fill="danger"), P("u1", tone="danger"), P("u2", tone="danger"), P("u3", tone="danger")),
                    step("This is the classic many-to-one weakness (GATE 2004, statement 2): one blocking system call blocks every user thread of the process.",
                         P("note", text="blocking call in ULT blocks ALL threads")),
                    step("A second weakness: with only one kernel thread, the process can never use more than one CPU, even on a multiprocessor machine — no true parallelism.",
                         P("call", tone="muted", label="U1 calls read()"), P("k", tone="warning")),
                    step("When the read finally completes, the kernel wakes the process and the user-space library resumes one of U1–U3. Recovery works — the damage was the waiting time.",
                         P("k", tone="success"), P("u1", tone="accent"), P("u2", tone="accent"), P("u3", tone="accent"),
                         P("note", text="ULT: fast switch, but blocking hurts")),
                ]}
    return responsive(build)


# ── 6. Kernel-level threads: a blocking call blocks only its own thread ─────
def klt_block_scene():
    def build(W):
        wide = W > 400
        pad = 20 if wide else 10
        labels = ["K1 (thread 1)", "K2 (thread 2)", "K3 (thread 3)"]
        ys = [46, 152, 258] if wide else [42, 122, 202]
        hh = 30 if wide else 26
        els = []
        for i, lab in enumerate(labels):
            els.append(T(f"rl{i}", pad, ys[i] - 22, lab, size=16 if wide else 11))
            els.append({"id": f"g{i}", "type": "gantt", "x": pad, "y": ys[i], "w": W - 2 * pad, "h": hh,
                        "t0": 0, "t1": 9, "bars": [], "cursor": 0, "size": 17 if wide else 13})
        els.append(T("note", W / 2, (ys[-1] + hh + 46) if wide else (ys[-1] + hh + 40), "", anchor="middle", size=16 if wide else 11, weight="bold"))
        return {"title": "Kernel-level threads: only the calling thread blocks",
                "height": (ys[-1] + hh + 66) if wide else (ys[-1] + hh + 58),
                "intro": "In the one-to-one model each user thread has its own kernel thread. K1 makes a blocking read at t = 2 — watch K2 and K3 keep running on the CPU.",
                "elements": els,
                "steps": [
                    step("In the one-to-one model every user thread has its own kernel thread. The kernel schedules each of them by name — here K1, K2, K3, all ready at t = 0."),
                    step("Three kernel threads K1, K2, K3 exist — the kernel itself created and schedules them (Linux pthreads, Windows threads). All start ready.",
                         P("g0", bars=[{"from": 0, "to": 2, "label": "K1", "tone": "accent", "fill": "accent"}], cursor=2),
                         P("g1", bars=[{"from": 0, "to": 2, "label": "K2"}], cursor=2),
                         P("g2", bars=[{"from": 0, "to": 2, "label": "K3"}], cursor=2)),
                    step("At t = 2, K1 calls read() and the kernel moves K1 to the blocked state. The kernel knows each thread individually, so it can block just K1.",
                         P("g0", bars=[{"from": 0, "to": 2, "label": "K1"}, {"from": 2, "to": 8, "label": "blocked", "tone": "danger", "fill": "danger"}], cursor=8)),
                    step("K2 and K3 are still ready, so the CPU keeps working: K2 runs 2–8, then K3 runs 2–8 in turn. Blocking one thread does NOT block the others (GATE 2007, statement D is FALSE).",
                         P("g1", bars=[{"from": 0, "to": 8, "label": "K2", "tone": "success", "fill": "success"}], cursor=8),
                         P("g2", bars=[{"from": 0, "to": 8, "label": "K3", "tone": "success", "fill": "success"}], cursor=8)),
                    step("At t = 8 the data arrives, K1 wakes and becomes ready again. In the one-to-one model each thread's blocking is private to it.",
                         P("g0", bars=[{"from": 0, "to": 2, "label": "K1"}, {"from": 2, "to": 8, "label": "blocked", "tone": "warning"}, {"from": 8, "to": 9, "label": "K1", "tone": "accent"}], cursor=9)),
                    step("K2 and K3 finish their work by t = 8 while K1 sits blocked — the CPU was never idle, because other threads were ready.",
                         P("g1", bars=[{"from": 0, "to": 8, "label": "K2 done", "tone": "muted"}], cursor=8),
                         P("g2", bars=[{"from": 0, "to": 8, "label": "K3 done", "tone": "muted"}], cursor=8)),
                    step("The price: every create/switch goes through the kernel (mode switch), so kernel threads are slower to create and switch than user threads — the opposite trade-off of the previous scene.",
                         P("note", text="KLT: blocking is per-thread, switches cost a kernel entry")),
                    step("Summary: one-to-one = the kernel sees each thread, blocking is private, multiprocessors give real parallelism — at the price of kernel-mode switches.",
                         P("note", text="KLT: per-thread blocking + real parallelism")),
                ]}
    return responsive(build)


# ── 7–9. The three multithreading models ────────────────────────────────────
def model_diagram(model):
    if model == "many-to-one":
        name, title, intro = ("os-threads-many-to-one", "Many-to-one model",
                              "Many user threads are multiplexed onto ONE kernel thread by a user-space library.")
    elif model == "one-to-one":
        name, title, intro = ("os-threads-one-to-one", "One-to-one model",
                              "Each user thread maps to its own kernel thread. Linux (pthreads) and Windows use this.")
    else:
        name, title, intro = ("os-threads-many-to-many", "Many-to-many model",
                              "Many user threads are multiplexed onto a smaller or equal number of kernel threads (LWPs).")

    def build(W):
        wide = W > 400
        if model == "many-to-one":
            users = ["U1", "U2", "U3"]
            kernels = ["K"]
            pairs = [("U1", "K"), ("U2", "K"), ("U3", "K")]
        elif model == "one-to-one":
            users = ["U1", "U2", "U3"]
            kernels = ["K1", "K2", "K3"]
            pairs = [("U1", "K1"), ("U2", "K2"), ("U3", "K3")]
        else:
            users = ["U1", "U2", "U3", "U4"]
            kernels = ["LWP1", "LWP2"]
            pairs = [("U1", "LWP1"), ("U2", "LWP1"), ("U3", "LWP2"), ("U4", "LWP2")]
        if wide:
            ux = {u: 90 + i * 150 for i, u in enumerate(users)}
            kx = {k: 170 + i * 220 for i, k in enumerate(kernels)}
            uy, ky = 78, 236
            els = [T("ulab", 320, 34, "user threads", anchor="middle", size=16)]
            for u in users:
                els.append(N(u, ux[u], uy, 24, u, tone="accent", size=16))
            for k in kernels:
                els.append(N(k, kx[k], ky, 26, k, tone="ink", size=16))
            els.append(T("klab", 320, ky + 48, "kernel threads / LWPs", anchor="middle", size=16))
            for u, k in pairs:
                els.append(A(f"m{u}", u, k, tone="muted"))
            els.append(T("note", 320, 322, "", anchor="middle", size=16, weight="bold"))
            h = 348
        else:
            ux = {u: 45 + i * 84 for i, u in enumerate(users)}
            kx = {k: 100 + i * 150 for i, k in enumerate(kernels)}
            uy, ky = 72, 216
            els = [T("ulab", 170, 32, "user threads", anchor="middle", size=11)]
            for u in users:
                els.append(N(u, ux[u], uy, 19, u, tone="accent", size=11))
            for k in kernels:
                els.append(N(k, kx[k], ky, 22, k, tone="ink", size=11))
            els.append(T("klab", 170, ky + 42, "kernel threads / LWPs", anchor="middle", size=11))
            for u, k in pairs:
                els.append(A(f"m{u}", u, k, tone="muted"))
            els.append(T("note", 170, 306, "", anchor="middle", size=11, weight="bold"))
            h = 330
        steps = model_steps(model, users, kernels, pairs)
        return {"title": title, "height": h, "intro": intro, "elements": els, "steps": steps}
    return name, build


def model_steps(model, users, kernels, pairs):
    if model == "many-to-one":
        return [
            step("The many-to-one model: a thread library in USER space manages U1, U2, U3; the kernel is told about none of them.",
                 *[P(u, tone="muted") for u in users]),
            step("The user-space library creates U1, U2, U3 — the kernel is told about none of them.",
                 *[P(u, tone="accent") for u in users]),
            step("All three user threads are multiplexed onto a single kernel thread K. The kernel schedules K, not U1–U3.",
                 *[P(f"m{u}", tone="accent") for u, _ in pairs], P("K", tone="accent")),
            step("Consequence 1: switching U1→U2 is pure user-space code — very fast, no kernel entry.",
                 *[P(f"m{u}", tone="info") for u, _ in pairs]),
            step("Consequence 2: if U1 blocks in a system call, K blocks and the WHOLE process stops — the kernel cannot rescue U2 or U3.",
                 P("K", tone="danger", fill="danger")),
            step("Consequence 3: with one kernel thread the process can use only one CPU — no parallelism on a multiprocessor.",
                 P("note", text="many-to-one: fast switch, blocks all, 1 CPU only")),
            step("Used by: early thread libraries (green threads, GNU Pth). Good when threads rarely block.",
                 P("K", tone="ink")),
            step("GATE tests exactly these three properties (2004, 2007, 2014). Remember: invisible to the kernel.",
                 P("note", text="ULT are transparent to the kernel")),
        ]
    if model == "one-to-one":
        return [
            step("Each pthread_create asks the KERNEL for a new thread: U1→K1, U2→K2, U3→K3, one kernel thread each.",
                 *[P(f"m{u}", tone="accent") for u, _ in pairs]),
            step("The kernel schedules K1, K2, K3 independently — a blocking call blocks only its own thread (previous scene).",
                 P("K1", tone="accent"), P("K2", tone="accent"), P("K3", tone="accent")),
            step("On a multiprocessor, K1, K2 and K3 can genuinely run at the same time on different CPUs — true parallelism.",
                 P("note", text="one-to-one: real parallelism on many CPUs")),
            step("The cost: every create and every switch is a kernel operation (mode switch), slower than user-space switching.",
                 P("note", text="but create/switch cost a kernel entry")),
            step("Also, creating too many kernel threads burdens the kernel — one kernel thread per user thread does not scale to thousands.",
                 ),
            step("Used by: Linux (pthreads), Windows, macOS. This is the model GATE means by 'kernel-supported threads'.",
                 P("K1", tone="ink"), P("K2", tone="ink"), P("K3", tone="ink")),
            step("Summary: one-to-one = kernel-managed, per-thread blocking, parallel, but each switch pays a trap into the kernel.",
                 P("note", text="Linux/Windows model")),
            step("This is the model behind pthreads on Linux and threads on Windows — when GATE says 'kernel-supported thread', this is the picture.",
                 P("K1", tone="accent"), P("K2", tone="accent"), P("K3", tone="accent")),
        ]
    return [
        step("User threads U1–U4 are managed by the library; the kernel provides a small pool of kernel threads, here LWP1 and LWP2 (light-weight processes).",
             *[P(u, tone="accent") for u in users]),
        step("The library multiplexes the user threads onto the LWPs: U1, U2 on LWP1 and U3, U4 on LWP2.",
             *[P(f"m{u}", tone="accent") for u, _ in pairs], P("LWP1", tone="accent"), P("LWP2", tone="accent")),
        step("If U1 blocks in a system call, only LWP1 blocks. The library can re-map U2 onto the free LWP2 — other threads keep running.",
             P("LWP1", tone="danger", fill="danger"), P("LWP2", tone="success", fill="success")),
        step("And with two LWPs the process can use two CPUs at once — parallelism up to the number of LWPs.",
             P("note", text="many-to-many: blocks locally, parallelism up to #LWPs")),
        step("The number of kernel threads can be tuned to the application (e.g. one LWP per CPU) without creating thousands.",
             ),
        step("Cost: the mapping needs coordination between library and kernel — more complex than one-to-one (scheduler activations in Solaris).",
             ),
        step("A variant, the two-level model, binds some user threads permanently to LWPs and multiplexes the rest.",
             ),
        step("GATE's many-to-many questions test: blocking affects only one LWP's group, and parallelism is bounded by the number of kernel threads.",
             P("LWP1", tone="ink"), P("LWP2", tone="ink"), P("note", text="many-to-many = best of both, more complex")),
    ]


# ── 10. pthread_create/join: the program runs ───────────────────────────────
PROG1_LINES = [
    "int shared = 0;",
    "void *worker(void *a) {",
    "  int id = *(int *)a;",
    "  shared += 100;",
    "  printf(...);",
    "  return NULL;",
    "}",
    "int main(void) {",
    "  create(&t1, worker, &a);",
    "  join(t1);",
    "  create(&t2, worker, &b);",
    "  join(t2);",
    "  printf(main...);",
    "}",
]


def pthread_run():
    def build(W):
        wide = W > 400
        if wide:
            els = [
                {"id": "code", "type": "code", "x": 16, "y": 32, "w": 380, "lineH": 24,
                 "lines": PROG1_LINES, "size": 18},
                B("shr", 420, 44, 130, 44, "shared = 0", mono=True, tone="accent", size=16),
                T("outlab", 420, 122, "output:", size=16, weight="bold"),
                T("out1", 420, 146, "", size=16, mono=True),
                T("out2", 420, 170, "", size=16, mono=True),
                T("out3", 420, 194, "", size=16, mono=True),
                T("note", 320, 380, "", anchor="middle", size=16, weight="bold"),
            ]
            h = 404
        else:
            els = [
                {"id": "code", "type": "code", "x": 8, "y": 24, "w": 236, "lineH": 18,
                 "lines": PROG1_LINES, "size": 11},
                B("shr", 252, 32, 82, 36, "shared = 0", mono=True, tone="accent", size=10),
                T("outlab", 252, 92, "output:", size=10, weight="bold"),
                T("out1", 252, 112, "", size=10, mono=True),
                T("out2", 252, 130, "", size=10, mono=True),
                T("out3", 252, 148, "", size=10, mono=True),
                T("note", 170, 322, "", anchor="middle", size=10, weight="bold"),
            ]
            h = 344
        return {"title": "pthread_create and pthread_join: running the program",
                "height": h,
                "intro": "A complete POSIX program. Follow the current line: create T1, join it, create T2, join it, and watch the shared variable and the printed output.",
                "elements": els,
                "steps": [
                    step("main() starts. shared is a global, so it lives in the data segment — one copy for the whole process.",
                         P("code", current=7)),
                    step("pthread_create(&t1, NULL, worker, &a) asks the thread library to run worker(&a) on a new thread T1. It returns 0 on success. The argument is a pointer — the thread reads the int it points to.",
                         P("code", current=8)),
                    step("T1 runs worker: it reads id = 1 from the argument (private to T1's stack), then shared += 100 makes the shared variable 100.",
                         P("code", current=3), P("shr", label="shared = 100")),
                    step("T1 prints 'thread 1: shared = 100' and returns — returning from the start routine ends the thread, exactly like pthread_exit.",
                         P("code", current=4), P("out1", text="T1: shared=100")),
                    step("Meanwhile main calls pthread_join(t1, NULL): it BLOCKS main until T1 finishes. This is how a thread is 'reaped' and how we get deterministic output.",
                         P("code", current=9), P("shr", tone="success", fill="success")),
                    step("Now create T2 with argument &b and join it the same way. T2 reads id = 2 and adds another 100.",
                         P("code", current=10)),
                    step("T2's shared += 100 takes the SAME variable from 100 to 200 — T1's and T2's updates accumulated in one cell.",
                         P("code", current=3), P("shr", label="shared = 200")),
                    step("T2 prints 'thread 2: shared = 200' and ends; join(t2) returns.",
                         P("code", current=4), P("out1", text="T1: shared=100"), P("out2", text="T2: shared=200")),
                    step("main prints 'main: shared = 200'. Final output, in this order because of the joins: 100, 200, 200. (Compiled with gcc -pthread and re-run in the lesson's check.)",
                         P("code", current=12), P("out1", text="T1: shared=100"), P("out2", text="T2: shared=200"), P("out3", text="main: shared=200"),
                         P("note", text="create → run → join, shared = 200")),
                ]}
    return responsive(build)


# ── 11. PYQ 2023 walkthrough: what a same-process thread switch saves ────────
def pyq_2023():
    rows_items = ["program counter", "stack pointer", "general-purpose registers",
                  "page-table base register"]

    def build(W):
        wide = W > 400
        rows = [["register / state", "saved T1→T2?"]] + [[r, ""] for r in rows_items]
        return {"title": "Context switch T1→T2 inside one process (GATE 2023 walkthrough)",
                "height": 330 if wide else 356,
                "intro": "Switching from thread T1 to thread T2 of the SAME process: the CPU state must be saved and restored; the memory state (address space) is identical, so it is NOT saved.",
                "elements": [
                    {"id": "tbl", "type": "table", "x": 20 if wide else 12, "y": 36,
                     "cellW": 260 if wide else 163, "cellH": 30 if wide else 28,
                     "rows": [r[:] for r in rows], "header": True},
                    T("note", W / 2, 226 if wide else 240, "", anchor="middle", size=16 if wide else 11, weight="bold"),
                    T("cmp", W / 2, 262 if wide else 280, "", anchor="middle", size=16 if wide else 11),
                    T("ans", W / 2, 302 if wide else 320, "", anchor="middle", size=16 if wide else 11, weight="bold"),
                ],
                "steps": pyq_2023_steps(rows_items)}
    return responsive(build)


def pyq_2023_steps(rows_items):
    out = [step("The question (GATE 2023): which of these must be saved when switching from thread T1 to thread T2 of the same process? Fill the table.")]
    for i, item in enumerate(rows_items):
        saved = saves_on_thread_switch(item)
        rows = [["register / state", "saved T1→T2?"]] + [[r, ""] for r in rows_items]
        for j, it in enumerate(rows_items[:i + 1]):
            rows[j + 1][1] = "yes" if saves_on_thread_switch(it) else "no"
        why = ("CPU state — each thread is at its own instruction with its own registers"
               if saved else "part of the ADDRESS SPACE — identical for T1 and T2, nothing to save")
        out.append(step(f"{item}: {'saved' if saved else 'NOT saved'} — {why}.",
                        P("tbl", rows=rows, highlight=[[i + 1, 1]])))
    out.append(step("Contrast: switching between PROCESSES must also save the page-table base register, because each process has a different address space. Same-process thread switch skips exactly that.",
                     P("note", text="process switch also saves page-table base; thread switch does not"),
                     P("cmp", text=f"process switch saves {len(PROCESS_CTX_SAVE)} items, thread switch {len(THREAD_CTX_SAVE)}")))
    out.append(step("Memory hook: on a PROCESS switch the page-table base register WOULD be saved, because the next process has a different address space. The same-process thread switch is exactly a process switch minus the address-space part.",
                     P("cmp", text="thread switch = process switch − address-space state")))
    out.append(step("Answer: stack pointer, program counter and general-purpose registers are saved; the page-table base register is not → options B, C, D (GATE 2023 key).",
                     P("ans", text="key: B, C, D")))
    return out


# ── 12. Two threads on a shared counter: the lost update ────────────────────
RACE_LINES = [
    "T1: r1 = shared  (load)",
    "T1: r1 = r1 + 1  (add)",
    "T1: shared = r1  (store)",
    "T2: r2 = shared  (load)",
    "T2: r2 = r2 + 1  (add)",
    "T2: shared = r2  (store)",
]


def counter_race():
    sched = bad_schedule()
    final, lost = counter_run(sched)

    def build(W):
        wide = W > 400
        if wide:
            els = [
                {"id": "code", "type": "code", "x": 16, "y": 36, "w": 340, "lineH": 26,
                 "lines": RACE_LINES, "size": 18},
                B("shr", 390, 44, 140, 44, "shared = 0", mono=True, tone="accent", size=16),
                B("r1", 390, 112, 140, 38, "r1 = 0", mono=True, tone="muted", size=16),
                B("r2", 390, 162, 140, 38, "r2 = 0", mono=True, tone="muted", size=16),
                T("note", 320, 246, "", anchor="middle", size=16, weight="bold"),
                T("res", 320, 282, "", anchor="middle", size=16, weight="bold"),
            ]
            h = 312
        else:
            els = [
                {"id": "code", "type": "code", "x": 8, "y": 28, "w": 232, "lineH": 21,
                 "lines": RACE_LINES, "size": 12},
                B("shr", 248, 34, 88, 38, "shared = 0", mono=True, tone="accent", size=11),
                B("r1", 248, 86, 88, 30, "r1 = 0", mono=True, tone="muted", size=11),
                B("r2", 248, 128, 88, 30, "r2 = 0", mono=True, tone="muted", size=11),
                T("note", 170, 208, "", anchor="middle", size=11, weight="bold"),
                T("res", 170, 238, "", anchor="middle", size=11, weight="bold"),
            ]
            h = 262
        steps = []
        line_of = {("T1", "load"): 0, ("T1", "add"): 1, ("T1", "store"): 2,
                   ("T2", "load"): 3, ("T2", "add"): 4, ("T2", "store"): 5}
        shared, r1, r2 = 0, 0, 0
        caps = {
            ("T1", "load"): "T1 loads shared (= 0) into its own register r1.",
            ("T2", "load"): "Before T1 can store, T2 ALSO loads shared — still 0 — into r2. Both registers now hold 0.",
            ("T2", "add"): "T2 computes r2 = 0 + 1 = 1.",
            ("T2", "store"): "T2 stores r2: shared becomes 1. T2's increment is safely in memory.",
            ("T1", "add"): "T1 computes r1 = 0 + 1 = 1 — from the STALE value it loaded before T2's store.",
            ("T1", "store"): "T1 stores r1: shared becomes 1 again. T2's update is overwritten — a lost update.",
        }
        for th, s in sched:
            li = line_of[(th, s)]
            if s == "load":
                if th == "T1":
                    r1 = shared
                else:
                    r2 = shared
            elif s == "add":
                if th == "T1":
                    r1 += 1
                else:
                    r2 += 1
            else:
                shared = r1 if th == "T1" else r2
            patches = [P("code", current=li),
                       P("shr", label=f"shared = {shared}"),
                       P("r1", label=f"r1 = {r1}"), P("r2", label=f"r2 = {r2}")]
            if s == "store" and th == "T1":
                patches.append(P("shr", tone="danger", fill="danger"))
            steps.append(step(caps[(th, s)], *patches))
        steps.append(step(f"Both threads did one increment each, so the correct answer would be shared = 2 — but we got {final}: {lost} update lost. Without synchronization, threads sharing a variable can silently lose work. (The fix — mutexes and semaphores — is the next chapter.)",
                          P("res", text=f"expected 2, got {final}: {lost} lost update"),
                          P("note", text="races need synchronization (next chapter)")))
        steps.append(step("With proper joining or a lock, each increment runs load→add→store atomically, and counter_run on a good schedule gives 2 with 0 lost — the check script asserts both schedules.",
                          P("res", text="with a lock: shared = 2, lost = 0", tone="success")))
        return {"title": "Two threads incrementing a shared counter: the lost update",
                "height": h,
                "intro": "Each 'shared++' is really three steps: load, add, store. Run the unlucky interleaving and watch one increment disappear.",
                "elements": els, "steps": steps}
    return responsive(build)


# ── 13–15. PYQ statement walkthroughs ───────────────────────────────────────
def pyq_statements(name, title, intro, rows, verdicts, final_cap, ans_text):
    """rows: list of short statement strings; verdicts: list of (verdict, tone)."""

    def build(W):
        wide = W > 400
        table_rows = [["statement", "verdict"]] + [[f"stmt {i + 1}", ""] for i in range(len(rows))]
        return {"title": title,
                "height": 326 if wide else 362,
                "intro": intro,
                "elements": [
                    {"id": "tbl", "type": "table", "x": 20 if wide else 10, "y": 32,
                     "cellW": 250 if wide else 163, "cellH": 46 if wide else 54,
                     "rows": [r[:] for r in table_rows], "header": True},
                    T("ans", W / 2, 292 if wide else 322, "", anchor="middle", size=16 if wide else 11, weight="bold"),
                ],
                "steps": stmt_steps(rows, verdicts, final_cap, ans_text)}
    return responsive(build)


def stmt_steps(rows, verdicts, final_cap, ans_text):
    out = [step("Read each statement and mark it TRUE or FALSE before the verdict appears — this is the PYQ walkthrough.")]
    for i, ((v, tone), r) in enumerate(zip(verdicts, rows)):
        table_rows = [["statement", "verdict"]] + [[f"stmt {j + 1}", ""] for j in range(len(rows))]
        for j, (vv, _) in enumerate(verdicts[:i + 1]):
            table_rows[j + 1][1] = vv
        out.append(step(f"Statement {i + 1} — '{r}' — is {v}. The reason is worked out in the lesson text beside this question.",
                        P("tbl", rows=table_rows, highlight=[[i + 1, 1]])))
    out.append(step("Now match the TRUE statements to the printed options — the exam asks for a set, not individual marks. Count carefully.",
                    P("tbl", highlight=[[1, 1]])))
    out.append(step("Recap the reason each verdict holds: user threads live in a library (no kernel support needed, invisible to the kernel), kernel threads are scheduled by the kernel (independent, per-thread blocking, real parallelism) — the verdicts follow from the model, not from memory.",
                    P("tbl", highlight=[[len(rows), 1]])))
    out.append(step(final_cap, P("ans", text=ans_text)))
    return out


def pyq_2004():
    rows = [
        "1 kernel switch is FASTER",
        "2 ULT: syscall blocks all",
        "3 KLT scheduled alone",
        "4 ULT hidden from kernel",
    ]
    verdicts = [("FALSE", "danger"), ("TRUE", "success"), ("TRUE", "success"), ("TRUE", "success")]
    return pyq_statements(
        "os-threads-pyq-2004", "GATE 2004 walkthrough: user vs kernel threads",
        "GATE 2004 CSE Q11: which statements about user-level and kernel-supported threads are true? Mark each one.",
        rows, verdicts,
        "Statements 2, 3 and 4 are true, statement 1 is false (a kernel switch costs a mode change, so it is SLOWER). Key: option A — 2, 3 and 4 only.",
        "key A: statements 2, 3, 4")


def pyq_2007():
    rows = [
        "A KLT switch longer than ULT",
        "B ULT need no hw support",
        "C KLT on several CPUs",
        "D blocking one KLT blocks all",
    ]
    verdicts = [("TRUE", "success"), ("TRUE", "success"), ("TRUE", "success"), ("FALSE", "danger")]
    return pyq_statements(
        "os-threads-pyq-2007", "GATE 2007 walkthrough: the FALSE statement",
        "GATE 2007 CSE Q17: which statement about user-level and kernel-level threads is FALSE?",
        rows, verdicts,
        "A, B, C are true. D is FALSE: in the one-to-one model each kernel thread blocks independently — only the calling thread blocks. Key: D.",
        "key D (the FALSE one)")


def pyq_2024():
    rows = [
        "A threads only in kernel space",
        "B each thread own fd table",
        "C all threads share one stack",
        "D no protection by default",
    ]
    verdicts = [("FALSE", "danger"), ("FALSE", "danger"), ("FALSE", "danger"), ("TRUE", "success")]
    return pyq_statements(
        "os-threads-pyq-2024", "GATE 2024 walkthrough: TRUE statements about threads",
        "GATE 2024 CSE Q14: which statements about threads are TRUE? (2014-1 Q20 is the mirror image: kernel threads DO share the code segment, so 'cannot share code' is FALSE.)",
        rows, verdicts,
        "A is false (user-level threads exist, in user space), B is false (the fd table is per-PROCESS, shared), C is false (each thread has its own stack). D is TRUE: threads share memory, so one can corrupt another — no protection by default. Key: D.",
        "key D only")


SCENES = {
    "os-threads-one-process": one_process,
    "os-threads-two-stacks": two_stacks,
    "os-threads-pyq-2017": pyq_2017,
    "os-threads-create-cost": create_cost,
    "os-threads-ult-block": ult_block_scene,
    "os-threads-klt-block": klt_block_scene,
    "os-threads-pthread": pthread_run,
    "os-threads-pyq-2023": pyq_2023,
    "os-threads-counter-race": counter_race,
    "os-threads-pyq-2004": pyq_2004,
    "os-threads-pyq-2007": pyq_2007,
    "os-threads-pyq-2024": pyq_2024,
}
for _model in ("many-to-one", "one-to-one", "many-to-many"):
    _name, _build = model_diagram(_model)
    SCENES[_name] = (lambda b=_build: responsive(b))


if __name__ == "__main__":
    for name, fn in SCENES.items():
        assert len(name) <= 40, name
        print(save_viz(name, fn()))
