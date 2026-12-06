"""Scenes for OS Chapter 1, Lesson 3 (the process), generated from oslib_c1_03.

    python3 content/gate-notes/_checks/os/_viz_ch1_l03.py --write   # regenerate
    python3 content/gate-notes/_checks/os/_viz_ch1_l03.py           # check they are current

Every scene name starts with "os-the-process-" so parallel writers never clash.
"""
import sys
import pathlib

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from oslib_c1_03 import (  # noqa: E402
    save_viz, segments, address_space, PCB_GROUPS, fork_values,
    bursts, SAVED_ON_SWITCH, NOT_SAVED_ON_SWITCH,
)
from oslib_c1_01 import simulate  # noqa: E402
from _vizkit import responsive, num  # noqa: E402

# The sample process used across the scenes (32-bit style layout).
SIZES = {"text": 0x2000, "data": 0x1000, "bss": 0x800, "heap": 0x3000, "stack": 0x1000}
L = segments(SIZES)

# Toy 16-bit layout for the exam-style calculation scene.
TOY_SIZES = {"text": 0x200, "data": 0x100, "bss": 0x80, "heap": 0x300, "stack": 0x100}
TOY = segments(TOY_SIZES, text_base=0x0400, stack_top=0x10000, page=0x10)


def hx(x):
    return f"0x{x:08X}"


def hx16(x):
    return f"0x{x:04X}"


def step(caption, patches):
    assert len(caption) <= 400, f"caption too long ({len(caption)}): {caption[:60]}"
    return {"caption": caption, "patches": patches}


def setp(eid, **kw):
    return {"id": eid, "set": kw}


def KB(n):
    return f"{n // 1024} KB" if n % 1024 == 0 else f"{n} B"


# ── 1. The process image in memory ──────────────────────────────────────────
def image():
    def build(W):
        wide = W > 400
        ax, bw = (140, 210) if wide else (96, 150)
        bx = ax + 10
        ys = {"stack": 56, "gap": 114, "heap": 198, "bss": 256, "data": 294, "text": 332}
        hs = {"stack": 58, "gap": 84, "heap": 58, "bss": 38, "data": 38, "text": 84}
        labels = {"stack": "stack (grows down)", "gap": "free gap", "heap": "heap (grows up)",
                  "bss": "bss (zeroed globals)", "data": "data (initialised globals)", "text": "text (machine code)"}
        els = [{"id": "axis", "type": "line", "points": [[ax, 50], [ax, 422]], "tone": "muted"}]
        for name in ys:
            els.append({"id": f"b-{name}", "type": "box", "x": bx, "y": ys[name], "w": bw, "h": hs[name],
                        "label": labels[name], "size": 11, "hidden": True,
                        "dashed": name == "gap", "tone": "muted"})
        lab = [("stacktop", L["stack_top"], 56), ("sp", L["sp"], 114), ("heapend", L["heap_end"], 198),
               ("heapstart", L["heap_start"], 256), ("bssend", L["bss_end"], 294),
               ("dataend", L["data_end"], 332), ("textbase", L["text_base"], 416)]
        for name, val, y in lab:
            els.append({"id": f"a-{name}", "type": "text", "x": ax - 6, "y": y + 4, "text": hx(val),
                        "anchor": "end", "mono": True, "size": 11, "tone": "info", "hidden": True})
        tx = bx + bw + 30 if wide else 20
        ty = 64 if wide else 480
        rows = [["segment", "size"]] + [[n, KB(SIZES[n])] for n in ("text", "data", "bss", "heap", "stack")]
        els.append({"id": "tb", "type": "table", "x": tx, "y": ty, "cellW": 105 if wide else 90, "cellH": 24,
                    "rows": rows, "header": True, "mono": True})
        els.append({"id": "note", "type": "text", "x": tx, "y": (254 if wide else 452), "text": "",
                    "size": 12, "tone": "accent"})
        els.append({"id": "scale", "type": "text", "x": bx, "y": 436, "text": "not to scale",
                    "size": 11, "tone": "muted"})
        return {"title": "The process image in memory", "height": 460 if wide else 640,
                "intro": "One running program in one address space: text at the bottom (low addresses), then data, bss, the heap growing up, free space, and the stack at the top (high addresses) growing down. Every edge is labelled with its address.",
                "elements": els, "steps": image_steps()}

    return responsive(build)


def image_steps():
    order = ["text", "data", "bss", "heap", "gap", "stack"]
    why = {
        "text": "The text segment holds the program's machine code, fixed after loading (often shared read-only between processes running the same program). Here 8 KB, starting at 0x00400000.",
        "data": "The data segment holds initialised global and static variables — the values written in the source. Fixed size: 4 KB, right after the text.",
        "bss": "The bss segment holds uninitialised globals and statics. The loader only reserves and zeroes the space; no file bytes are needed. 2 KB here.",
        "heap": "The heap is where malloc/new allocate at run time. It starts page-aligned after the bss and GROWS UP towards higher addresses. 12 KB in use here.",
        "gap": "Between the heap top and the stack pointer lies the free gap. Both segments grow into it; if they ever meet, the process is out of memory.",
        "stack": "The stack holds local variables, arguments and return addresses, one frame per active call. It sits at the top of the address space and GROWS DOWN. 4 KB in use, so sp is 0x7FFFF000.",
    }
    edge = {"text": "textbase", "data": "dataend", "bss": "bssend", "heap": "heapstart",
            "gap": "heapend", "stack": "stacktop"}
    out = []
    for name in order:
        patches = [setp(f"b-{name}", hidden=False, tone="accent", fill="accent"),
                   setp(f"a-{edge[name]}", hidden=False),
                   setp("note", text=f"{name}: {KB(SIZES[name]) if name in SIZES else 'free'}")]
        if name == "stack":
            patches.append(setp("a-sp", hidden=False))
        out.append(step(why[name], patches))
    out.append(step(
        f"At run time the heap grows up: one malloc moves the heap end from {hx(L['heap_end'])} to {hx(L['heap_end'] + 0x800)}. The heap box gets taller and the free gap shrinks by the same amount.",
        [setp("b-heap", y=182, h=74, tone="warning", fill="warning"), setp("b-gap", y=114, h=68),
         setp("a-heapend", text=hx(L["heap_end"] + 0x800), y=186),
         setp("note", text="heap grows up (+2 KB)")]))
    out.append(step(
        f"And the stack grows down: a call pushes a frame, moving sp from {hx(L['sp'])} to {hx(L['sp'] - 0x400)}. Heap and stack grow towards each other into the same gap.",
        [setp("b-stack", h=74, tone="warning", fill="warning"), setp("b-gap", y=130, h=52),
         setp("a-sp", text=hx(L["sp"] - 0x400), y=134),
         setp("note", text="stack grows down (-1 KB)")]))
    out.append(step(
        f"The full image: text {KB(SIZES['text'])} at {hx(L['text_start'])}, data {KB(SIZES['data'])}, bss {KB(SIZES['bss'])}, heap from {hx(L['heap_start'])}, stack top {hx(L['stack_top'])}, sp {hx(L['sp'])}. Used {L['used']} bytes out of the 2 GiB address space; the gap is the room left for growth.",
        [setp("b-stack", tone="success", fill="success"), setp("b-heap", tone="success", fill="success"),
         setp("b-gap", tone="muted"), setp("note", text="image complete")]))
    return out


# ── 2. The PCB, field by field ───────────────────────────────────────────────
def pcb():
    rows_all = [["PCB field", "value"]] + [[f, str(v)] for _g, f, v in PCB_GROUPS]

    def build(W):
        wide = W > 400
        els = [
            {"id": "tb", "type": "table", "x": 20, "y": 60, "cellW": 175 if wide else 155, "cellH": 25,
             "rows": [rows_all[0]], "header": True},
            {"id": "cs", "type": "box", "x": 420 if wide else 20, "y": 90 if wide else 440, "w": 200 if wide else 300,
             "h": 90, "label": "context switch", "tone": "muted", "size": 13},
            {"id": "note", "type": "text", "x": 420 if wide else 20, "y": 210 if wide else 550, "text": "",
             "size": 12, "tone": "accent"},
        ]
        return {"title": "The process control block", "height": 460 if wide else 600,
                "intro": "The PCB is the kernel's record of one process: identification, CPU state, scheduling, memory, I/O, accounting. The table fills in field by field as the process is created.",
                "elements": els, "steps": pcb_steps(rows_all)}

    return responsive(build)


def pcb_steps(rows_all):
    out = []
    for i in range(1, len(rows_all)):
        group, field, val = PCB_GROUPS[i - 1]
        out.append(step(
            f"{field} ({group}), e.g. {val}. The kernel records it here — everything needed to restart the process later exactly where it stopped.",
            [setp("tb", rows=rows_all[: i + 1], highlight=[[i, 0], [i, 1]]),
             setp("note", text=f"{i} of {len(PCB_GROUPS)} fields")]))
    out.append(step(
        "Now a context switch away from this process: the program counter and ALL CPU registers go into the PCB — they are the process's execution state. Without them it could never resume.",
        [setp("tb", highlight=[[3, 0], [3, 1], [4, 0], [4, 1]]), setp("cs", tone="accent", fill="accent"),
         setp("note", text="saving PC + registers")]))
    out.append(step(
        "The memory fields matter just as much: segment limits and the page-table base say which address space is this process's. Switching the base register switches the whole address space.",
        [setp("tb", highlight=[[8, 0], [8, 1], [9, 0], [9, 1]]), setp("note", text="memory fields switch too")]))
    out.append(step(
        "Notice what is NOT in the PCB: the TLB and the CPU caches. They hold the old process's translations and data, so on a switch they are flushed or tagged — never saved and restored (this is GATE 2000's point).",
        [setp("tb", highlight=[]), setp("cs", tone="success", fill="success"), setp("note", text="TLB flushed, not saved")]))
    return out


# ── helper for node-flow scenes (creation, termination) ─────────────────────
def flow_scene(title, intro, nodes, caps, wide_h, narrow_h):
    def build(W):
        wide = W > 400
        if wide:
            pos = [(50 + (i % 3) * 210, 70 + (i // 3) * 130) for i in range(len(nodes))]
        else:
            pos = [(170, 60 + 80 * i) for i in range(len(nodes))]
        els, prev = [], None
        for i, n in enumerate(nodes):
            x, y = pos[i]
            els.append({"id": f"n{i}", "type": "node", "cx": x, "cy": y, "r": 30 if wide else 26,
                        "label": f"{i + 1}", "size": 13, "tone": "muted", "hidden": True})
            els.append({"id": f"t{i}", "type": "text", "x": x, "y": y + (48 if wide else 42),
                        "text": n, "anchor": "middle", "size": 11, "tone": "muted", "hidden": True})
            if prev is not None:
                els.append({"id": f"ar{i}", "type": "arrow", "from": f"n{prev}", "to": f"n{i}", "hidden": True})
            prev = i
        els.append({"id": "note", "type": "text", "x": 20, "y": wide_h - 30 if wide else narrow_h - 40,
                    "text": "", "size": 12, "tone": "accent"})
        out = []
        for i, c in enumerate(caps):
            patches = []
            if i < len(nodes):
                patches = [setp(f"n{i}", hidden=False, tone="accent", fill="accent"),
                           setp(f"t{i}", hidden=False, tone="ink")]
                if i > 0:
                    patches += [setp(f"ar{i}", hidden=False), setp(f"n{i - 1}", tone="success", fill="success")]
                patches.append(setp("note", text=nodes[i]))
            else:
                patches = [setp("note", text="note")]
            out.append(step(c, patches))
        out.append(step("Done — the process " + caps[-1][-60:].strip(" ."),
                        [setp(f"n{len(nodes) - 1}", tone="success", fill="success"),
                         setp("note", text="done")]))
        return {"title": title, "height": wide_h if wide else narrow_h, "intro": intro,
                "elements": els, "steps": out}

    return responsive(build)


def create():
    nodes = ["program on disk", "allocate PCB", "allocate address space", "load image",
             "init stack, set PC", "ready queue"]
    caps = [
        "The program is a passive file on disk — code and data, but nothing running. Nothing runs it by itself.",
        "A process asks the OS to run it (execve, or the shell does after fork): only the OS can create a process, in kernel mode.",
        "Step 1: the kernel allocates and initialises a PCB — a fresh PID, the caller as PPID, state = created.",
        "Step 2: it allocates an empty address space for the process: its own text/data/bss/heap/stack regions and page tables.",
        "Step 3: it loads the file — copies text and data into memory, zeroes the bss. The heap starts empty.",
        "Step 4: it builds the initial stack (arguments, environment) and sets the program counter to the entry point.",
        "Step 5: state becomes ready and the PCB joins the ready queue. When the scheduler picks it, the process runs.",
    ]
    return flow_scene("Creating a process: six steps",
                      "Process creation on a Unix-like system, from the executable file on disk to a process in the ready queue. Follow the numbered nodes.",
                      nodes, caps, 330, 600)


def terminate():
    nodes = ["running", "exit(status)", "zombie", "parent wait()", "reaped, PCB freed"]
    caps = [
        "The process is running and finishes its work (or is killed by a signal).",
        "It calls exit(status) — a system call, so the kernel does the cleanup in kernel mode.",
        "The kernel marks the PCB terminated and releases the address space, files and other resources. The exit status stays in the PCB.",
        "The process is now a zombie: dead, but its PCB keeps the exit status for the parent to collect.",
        "The parent's wait() collects the status; the kernel reaps the zombie.",
        "The PCB is freed and the PID can be reused.",
        "The process is gone completely: no memory, no PCB, no files. If the parent never called wait(), the zombie would linger — so well-behaved programs always wait for their children.",
    ]
    return flow_scene("Terminating a process",
                      "Termination is a kernel operation too: exit() frees the resources, leaves a zombie until the parent reaps it with wait(), then frees the PCB.",
                      nodes, caps, 330, 520)


# ── 5. fork(): the child gets a copy of the address space ────────────────────
FORK_CODE = [
    "int a = 0;",
    "if (fork() == 0) {",
    "    a = a + 5;",
    "    printf(\"%d,%p\", a, &a);",
    "} else {",
    "    a = a - 5;",
    "    printf(\"%d,%p\", a, &a);",
    "}",
]


def fork_copy():
    fv = fork_values(0)

    def build(W):
        wide = W > 400
        py, cy = (250, 250) if wide else (260, 440)
        px, cx = (20, 340) if wide else (20, 20)
        els = [
            {"id": "code", "type": "code", "x": 20, "y": 50, "w": 340 if wide else 310, "lineH": 22,
             "lines": FORK_CODE, "current": 0, "numbers": True, "size": 11},
            {"id": "par", "type": "box", "x": px, "y": py, "w": 280, "h": 150, "label": "parent", "tone": "muted", "size": 13},
            {"id": "chi", "type": "box", "x": cx, "y": cy, "w": 280, "h": 150, "label": "child",
             "tone": "muted", "size": 13, "hidden": True},
            {"id": "va-p", "type": "box", "x": px + 25, "y": py + 50, "w": 90, "h": 40, "label": "a = 0",
             "mono": True, "size": 13},
            {"id": "va-c", "type": "box", "x": cx + 25, "y": cy + 50, "w": 90, "h": 40, "label": "a = 0",
             "mono": True, "size": 13, "hidden": True},
            {"id": "ad-p", "type": "text", "x": px + 130, "y": py + 125, "text": "&a = ?", "mono": True, "size": 12, "tone": "info"},
            {"id": "ad-c", "type": "text", "x": cx + 130, "y": cy + 125, "text": "&a = ?", "mono": True, "size": 12,
             "tone": "info", "hidden": True},
            {"id": "note", "type": "text", "x": 20, "y": 440 if wide else 620, "text": "", "size": 12, "tone": "accent"},
        ]
        return {"title": "fork(): two processes, one copied address space", "height": 470 if wide else 660,
                "intro": "fork() duplicates the calling process. The child gets a COPY of the whole address space: same virtual addresses, independent values. Watch the variable a diverge.",
                "elements": els, "steps": fork_steps(fv)}

    return responsive(build)


def fork_steps(fv):
    return [
        step("Line 1: int a = 0 — one global variable in the parent's data segment. The program is about to fork.",
             [setp("code", current=0), setp("note", text="a = 0 in parent")]),
        step("Both processes start with a = 0 at the same virtual address. Line 2 runs fork(): the kernel creates a child and copies the parent's entire address space into it.",
             [setp("code", current=1), setp("chi", hidden=False, tone="accent", fill="accent"),
              setp("va-c", hidden=False), setp("ad-c", hidden=False), setp("note", text="fork(): child created")]),
        step("The copy is complete: same code, same layout, same a = 0 — but in the child's OWN memory. From here the two processes are independent.",
             [setp("par", tone="accent", fill="accent"), setp("note", text="address space copied")]),
        step("fork() returns 0 in the child, so line 3 runs there: a = a + 5. In the child's copy, a becomes 5 — this is x in the GATE question.",
             [setp("code", current=2), setp("va-c", label="a = 5", tone="warning", fill="warning"),
              setp("note", text="child: x = a+5 = 5")]),
        step("The parent gets the child's PID, so it runs the else branch: a = a - 5. In the parent's memory, a becomes -5 — this is u. The copies no longer agree.",
             [setp("code", current=5), setp("va-p", label="a = -5", tone="warning", fill="warning"),
              setp("note", text="parent: u = a-5 = -5")]),
        step("But &a is the VIRTUAL address of a — both processes copied the same layout, so &a is identical in parent and child (v = y), even though the physical pages behind it are now different.",
             [setp("ad-p", text="&a = 0x7FFE.."), setp("ad-c", text="&a = 0x7FFE.."),
              setp("note", text="v = y (same virtual address)")]),
        step("Lines 4 and 7 print \"%d,%p\" — the value of a and its address — in each process. The parent prints u,v; the child prints x,y.",
             [setp("code", current=3), setp("note", text="child prints x, y")]),
        step(f"So u = {fv['parent_a']}, x = {fv['child_a']}: u + 10 = x, and v = y. Exactly option C of GATE 2005: values differ by 10, virtual address is the same.",
             [setp("va-p", tone="success", fill="success"), setp("va-c", tone="success", fill="success"),
              setp("code", current=7), setp("note", text="answer: u+10 = x and v = y")]),
    ]


# ── 6. Stack and heap growing during one function call ──────────────────────
SQ_CODE = [
    "int sq(int x) {",
    "    int y = x * x;",
    "    int *p = malloc(8);",
    "    *p = y + 1;",
    "    return *p;",
    "}",
]


def stack_heap():
    def build(W):
        wide = W > 400
        my = 240 if wide else 250
        els = [
            {"id": "code", "type": "code", "x": 20, "y": 50, "w": 330 if wide else 310, "lineH": 22,
             "lines": SQ_CODE, "current": 0, "numbers": True, "size": 11},
            {"id": "mem", "type": "box", "x": 20, "y": my, "w": 600 if wide else 310, "h": 60 if wide else 112,
             "label": "memory: addresses grow left to right", "tone": "muted", "size": 11},
            {"id": "heap", "type": "box", "x": 30, "y": my + (10 if wide else 12), "w": 120, "h": 40 if wide else 36,
             "label": "heap", "tone": "accent", "fill": "accent", "size": 12},
            {"id": "stk", "type": "box", "x": 470 if wide else 205, "y": my + (10 if wide else 12), "w": 140 if wide else 115, "h": 40 if wide else 36,
             "label": "stack", "tone": "accent", "fill": "accent", "size": 12},
            {"id": "hEnd", "type": "text", "x": 150 if wide else 90, "y": my + (90 if wide else 78), "text": "heap end",
             "anchor": "middle", "size": 11, "tone": "info"},
            {"id": "sp", "type": "text", "x": 470 if wide else 260, "y": my + (90 if wide else 78), "text": "sp",
             "anchor": "middle", "size": 11, "tone": "info"},
            {"id": "note", "type": "text", "x": 20, "y": my + (120 if wide else 145), "text": "", "size": 12, "tone": "accent"},
        ]
        return {"title": "Stack grows down, heap grows up", "height": 400 if wide else 440,
                "intro": "Running sq(4): watch the current code line, the heap growing right on malloc, and the stack growing left on the call — both grow into the same memory from opposite ends.",
                "elements": els, "steps": sh_steps()}

    return responsive(build)


def sh_steps():
    out = [
        step("Program start: the heap is empty and the stack holds only the initial frame. The memory bar shows both ends of the free gap.",
             [setp("code", current=0), setp("note", text="start: empty heap, small stack")]),
        step("Line 1: sq(4) is called. A stack frame is pushed — argument x and the return address — so the stack pointer moves DOWN (left, to lower addresses).",
             [setp("code", current=0), setp("stk", x=450, w=170), setp("sp", text="sp -= frame", x=450), setp("note", text="call: push frame")]),
        step("Line 2: int y = x * x — a local variable, stored in the stack frame. The stack grows a bit more. Locals live on the stack, never in a global segment.",
             [setp("code", current=1), setp("stk", x=430, w=190), setp("sp", x=430), setp("note", text="local y on the stack")]),
        step("Line 3: malloc(8) — the heap allocates 8 bytes. The heap end moves UP (right, to higher addresses); the heap box grows. Dynamic memory lives on the heap.",
             [setp("code", current=2), setp("heap", w=160), setp("hEnd", x=190, text="heap end +8"),
              setp("note", text="malloc: heap +8 B")]),
        step("Line 4: *p = y + 1 writes through the pointer into the heap cell just allocated — a value travels from the stack (y) to the heap (*p).",
             [setp("code", current=3), setp("note", text="*p = y + 1")]),
        step("Lines 5-6: sq returns. The frame is popped and sp moves back UP; the stack shrinks to its old size. The heap keeps its allocation until free().",
             [setp("code", current=4), setp("stk", x=470, w=140), setp("sp", text="sp restored", x=470), setp("note", text="return: pop frame")]),
        step("If the programmer forgets free(p), the heap keeps growing on every call — a memory leak. The stack, by contrast, is reclaimed automatically on return.",
             [setp("note", text="leak if no free()")]),
        step("End state: heap grew by 8 bytes, stack is back to its old size. Heap and stack grew into the same free gap from opposite ends — if the gap runs out, the process fails.",
             [setp("heap", tone="success", fill="success"), setp("stk", tone="success", fill="success"),
              setp("code", current=5), setp("note", text="done")]),
    ]
    return out


# ── 7. CPU-bound vs I/O-bound on one CPU ─────────────────────────────────────
JOBS = [("A", [("cpu", 30), ("io", 10), ("cpu", 30)]), ("B", [("cpu", 5), ("io", 50), ("cpu", 5)])]
SEG, MAKESPAN, BUSY, IDLE = simulate(JOBS)
BA, BB = bursts(JOBS[0][1]), bursts(JOBS[1][1])


def cpu_io():
    def build(W):
        wide = W > 400
        gw = 600 if wide else 300
        els = [
            {"id": "g", "type": "gantt", "x": 20, "y": 70, "w": gw, "h": 44, "t0": 0, "t1": MAKESPAN,
             "bars": [], "cursor": 0, "label": "CPU timeline"},
            {"id": "io", "type": "gantt", "x": 20, "y": 172, "w": gw, "h": 34, "t0": 0, "t1": MAKESPAN,
             "bars": [], "label": "I/O (each process has its own device)"},
            {"id": "chart", "type": "chart", "x": 20, "y": 258 if wide else 262, "w": 300, "h": 140,
             "bars": [{"label": "A cpu-bound", "value": round(100 * BA["cpu_utilisation"], 1), "tone": "accent"},
                      {"label": "B io-bound", "value": round(100 * BB["cpu_utilisation"], 1), "tone": "info"}],
             "max": 100, "unit": "%", "label": "CPU share of own lifetime", "hidden": True},
            {"id": "note", "type": "text", "x": 340 if wide else 20, "y": 280 if wide else 440, "text": "",
             "size": 12, "tone": "accent"},
        ]
        return {"title": "CPU-bound vs I/O-bound", "height": 430 if wide else 480,
                "intro": f"Two processes on one CPU: A needs {BA['total_cpu']} units of CPU in {BA['cpu_bursts']} bursts; B needs only {BB['total_cpu']} units in {BB['cpu_bursts']} bursts and spends {BB['total_io']} units in I/O. Watch both timelines.",
                "elements": els, "steps": cpuio_steps()}

    return responsive(build)


def cpuio_steps():
    out, cpu_bars = [], []
    notes = {("A", 0): "A starts: 30 units of pure CPU — a CPU-bound pattern.",
             ("B", 30): "A blocks for I/O at 30, so B gets the CPU for its 5-unit burst.",
             ("idle", 35): "Both are off the CPU (A in I/O until 40, B in I/O until 85): the CPU idles 35-40.",
             ("A", 40): "A's I/O finished at 40, so A runs its last 30 units.",
             ("idle", 70): "A done at 70; B still in I/O: idle again 70-85.",
             ("B", 85): "B's I/O ends at 85; its last 5-unit burst finishes the makespan."}
    for (s, e, name) in SEG:
        cpu_bars.append({"from": num(s), "to": num(e), "label": name,
                         "tone": "muted" if name == "idle" else "accent",
                         "fill": "none" if name == "idle" else "accent"})
        key = (name, s)
        cap = f"t = {s}-{e}: " + ("nobody is ready, the CPU idles." if name == "idle" else f"the CPU runs {name}.")
        cap += " " + notes.get(key, "")
        out.append(step(cap, [setp("g", bars=[dict(b) for b in cpu_bars], cursor=num(e)),
                             setp("note", text=f"CPU: {name} {s}-{e}")]))
    out.append(step(
        f"The I/O timeline runs in parallel: A is in I/O 30-40, B 35-85. An I/O-bound process spends most of its life OFF the CPU — that is exactly what keeps the CPU free for other processes (multiprogramming).",
        [setp("io", bars=[{"from": 30, "to": 40, "label": "A", "tone": "info", "fill": "info"},
                          {"from": 35, "to": 85, "label": "B", "tone": "info", "fill": "info"}]),
         setp("note", text="I/O overlaps the CPU")]))
    out.append(step(
        f"CPU share of each process's own lifetime: A is CPU-bound ({BA['total_cpu']}/{BA['lifetime']} = {round(100 * BA['cpu_utilisation'], 1)}% CPU), B is I/O-bound ({BB['total_cpu']}/{BB['lifetime']} = {round(100 * BB['cpu_utilisation'], 1)}% CPU). Overall the CPU was busy {BUSY} of {MAKESPAN} units ({round(100 * BUSY / MAKESPAN, 1)}%).",
        [setp("chart", hidden=False), setp("note", text=f"CPU busy {round(100 * BUSY / MAKESPAN, 1)}% overall")]))
    return out


# ── 8. What a context switch saves ───────────────────────────────────────────
def context():
    where = ["CPU", "CPU", "kernel", "kernel", "MMU/PCB", "kernel", "kernel"]
    rows_all = [["saved into the PCB", "kept in"]] + [[s.split(" (")[0], w] for s, w in zip(SAVED_ON_SWITCH, where)]

    def build(W):
        wide = W > 400
        els = [
            {"id": "tb", "type": "table", "x": 20, "y": 60, "cellW": 200 if wide else 150, "cellH": 26,
             "rows": [rows_all[0]], "header": True},
            {"id": "pcbA", "type": "box", "x": 440 if wide else 20, "y": 70 if wide else 300, "w": 180, "h": 64,
             "label": "PCB of A", "tone": "accent", "fill": "accent", "size": 12},
            {"id": "pcbB", "type": "box", "x": 440 if wide else 20, "y": 160 if wide else 390, "w": 180, "h": 64,
             "label": "PCB of B", "tone": "muted", "size": 12},
            {"id": "tlb", "type": "box", "x": 440 if wide else 20, "y": 250 if wide else 480, "w": 180, "h": 56,
             "label": "TLB", "tone": "muted", "size": 12},
            {"id": "note", "type": "text", "x": 20, "y": 330 if wide else 560, "text": "", "size": 12, "tone": "accent"},
        ]
        return {"title": "A context switch: save A, load B", "height": 380 if wide else 600,
                "intro": "Switching from process A to B: the kernel saves A's execution state into A's PCB, flushes the TLB, then loads B's state from B's PCB.",
                "elements": els, "steps": context_steps(rows_all)}

    return responsive(build)


def context_steps(rows_all):
    out = [step("Process A is running on the CPU; the scheduler decides to run B instead. A context switch is about to happen.",
                [setp("note", text="switch: A -> B")]),
        step("A's PC and registers live in the CPU right now. To switch away, the kernel first copies them into A's PCB — the save half of the context switch.",
                [setp("tb", rows=rows_all[:2], highlight=[[1, 0]]), setp("note", text="save PC + registers")]),
        step("State, scheduling, memory, I/O and accounting fields are already in the PCB and are updated (state becomes ready, CPU time used grows).",
              [setp("tb", rows=rows_all[:5], highlight=[[2, 0], [3, 0], [4, 0]]), setp("note", text="update PCB fields")]),
        step("Open files and accounting are part of the PCB too — they survive the switch untouched, which is why an open file stays open across a context switch.",
              [setp("tb", rows=rows_all[:8], highlight=[[5, 0], [6, 0], [7, 0]]), setp("note", text="files stay open")]),
        step("The TLB holds A's address translations. It is NOT saved into the PCB — it is flushed or tagged with B's address-space id, because A's translations are wrong for B.",
              [setp("tlb", tone="warning", fill="warning", label="TLB flushed"), setp("note", text="TLB: flushed, not saved")]),
        step("The page-table base register is switched to B's address space: from this moment every address the CPU generates belongs to B.",
              [setp("pcbB", tone="accent", fill="accent"), setp("pcbA", tone="muted", fill="none"),
               setp("note", text="switch address space")]),
        step("The dispatcher picks B from the ready queue; B's PCB becomes the current one.",
              [setp("note", text="dispatch B")]),
        step("Finally the kernel loads B's PC and registers from B's PCB — the load half — and B resumes exactly where it was stopped.",
              [setp("tb", highlight=[[1, 0]]), setp("tlb", tone="muted", fill="none", label="TLB"),
               setp("pcbB", tone="success", fill="success"), setp("note", text="B resumes")]),
        step("Summary: everything the CPU was doing for A is in A's PCB; B's state is loaded; the TLB was flushed, not saved. The whole switch touches only the PCB and the page-table base — never the memory image itself.",
              [setp("note", text="switch complete")]),
        ]
    return out


# ── 9. Same virtual address, different physical frames ──────────────────────
def virtual():
    def build(W):
        wide = W > 400
        yA, yB = (80, 200) if wide else (70, 190)
        xV, xP = (110, 330) if wide else (95, 245)
        els = [
            {"id": "vA", "type": "node", "cx": xV, "cy": yA, "r": 42 if wide else 36, "label": "virt pg 5", "size": 11, "tone": "accent"},
            {"id": "pA", "type": "node", "cx": xP, "cy": yA, "r": 42 if wide else 36, "label": "frame 12", "size": 11, "tone": "muted"},
            {"id": "arA", "type": "arrow", "from": "vA", "to": "pA", "label": "A's page table"},
            {"id": "vB", "type": "node", "cx": xV, "cy": yB, "r": 42 if wide else 36, "label": "virt pg 5", "size": 11, "tone": "accent"},
            {"id": "pB", "type": "node", "cx": xP, "cy": yB, "r": 42 if wide else 36, "label": "frame 37", "size": 11, "tone": "muted"},
            {"id": "arB", "type": "arrow", "from": "vB", "to": "pB", "label": "B's page table", "hidden": True},
            {"id": "tA", "type": "text", "x": 20, "y": yA - 60, "text": "process A", "size": 12, "tone": "ink", "weight": "bold"},
            {"id": "tB", "type": "text", "x": 20, "y": yB - 60, "text": "process B", "size": 12, "tone": "ink", "weight": "bold"},
            # Between the two rows, right of the frames: fits the width and touches nothing.
            {"id": "addr", "type": "text", "x": xP + 60 if wide else 20, "y": ((yA + yB) // 2 + 4 if wide else yB + 60),
             "text": "same virtual address 0x00005...", "size": 11, "tone": "info", "mono": False},
            {"id": "note", "type": "text", "x": 20, "y": 300 if wide else 300, "text": "", "size": 12, "tone": "accent"},
        ]
        return {"title": "Each process has its own address space", "height": 330,
                "intro": "Processes A and B both use virtual page 5 — but each process has its own page table, so the same virtual page maps to different physical frames.",
                "elements": els, "steps": virtual_steps()}

    return responsive(build)


def virtual_steps():
    return [
        step("Every process has its OWN page table, kept in its PCB; the CPU's page-table base register says which one is active. Virtual addresses are per-process.",
             [setp("note", text="own page table each")]),
        step("Process A reads virtual page 5. A's page table maps it to physical frame 12. To A, memory at that address is its own.",
             [setp("pA", tone="accent", fill="accent"), setp("note", text="A: virt 5 -> frame 12")]),
        step("Process B reads the very same virtual page number 5 — but B's page table maps it to physical frame 37, a completely different place in RAM.",
             [setp("arB", hidden=False), setp("pB", tone="accent", fill="accent"), setp("vB", tone="accent"),
              setp("note", text="B: virt 5 -> frame 37")]),
        step("Same virtual address, different physical frames: this is what makes address spaces private. A write by A to page 5 can never be seen by B, because the page tables send them to different frames.",
             [setp("pA", tone="success", fill="success"), setp("pB", tone="success", fill="success"),
              setp("note", text="private address spaces")]),
        step("A writes to its page 5: the write lands in frame 12 only. B's frame 37 is untouched — B can never observe A's data. That is memory protection between processes.",
             [setp("note", text="writes stay private")]),
        step("A context switch changes the page-table base register, so the SAME virtual address now walks a DIFFERENT page table. Virtual addresses are per-process; physical memory is shared.",
             [setp("note", text="base register switches tables")]),
        step("Without this indirection, two processes using the same address would overwrite each other's data. The page table is what makes '0x1000' mean a different thing in every process.",
             [setp("note", text="why it matters")]),
        step("Summary: identical virtual addresses in A and B map to different physical frames because each process has its own page table. This is the hardware basis of the private address space.",
             [setp("note", text="private address spaces")]),
    ]


# ── 10-12. PYQ walkthroughs ─────────────────────────────────────────────────
def pyq_table_scene(name, title, intro, rows_all, steps_fn, wide_h=400, narrow_h=520):
    def build(W):
        wide = W > 400
        els = [
            {"id": "tb", "type": "table", "x": 20, "y": 60, "cellW": 270 if wide else 168, "cellH": 34,
             "rows": [rows_all[0]], "header": True},
            {"id": "note", "type": "text", "x": 20, "y": wide_h - 40 if wide else narrow_h - 40, "text": "",
             "size": 12, "tone": "accent"},
        ]
        return {"title": title, "height": wide_h if wide else narrow_h, "intro": intro,
                "elements": els, "steps": steps_fn(rows_all)}

    return responsive(build)


def pyq1999():
    rows = [["option — action on a switch", "verdict"],
            ["A — Save A's regs, load B's", ""],
            ["B — Switch page tables", ""],
            ["C — Swap image to disk", ""],
            ["D — Invalidate the TLB", ""]]
    verdicts = [("A", "yes — saved in PCB", "success"), ("B", "yes — base switch", "success"),
                ("C", "NO — never on a switch", "danger"), ("D", "yes — flushed", "success")]

    def steps_fn(rows_all):
        out = [step("GATE 1999 asks which actions the OS typically does NOT perform when switching context from A to B. A context switch saves the PCB state and switches address space — but it does not move memory around.",
                    [setp("tb", rows=rows_all[:2], highlight=[[1, 0]]), setp("note", text="read the options")]),
               step("Key fact: swapping a process's whole image to disk is a separate, much heavier operation (swapping), done only under memory pressure — never as part of an ordinary context switch.",
                    [setp("note", text="switch != swap")])]
        for i, (opt, verdict, tone) in enumerate(verdicts, start=1):
            rows_all[i][1] = verdict
            out.append(step(f"Option {opt}: {rows_all[i][0][4:].lower()}. Verdict: {verdict}.",
                            [setp("tb", rows=[list(r) for r in rows_all[: i + 1]], highlight=[[i, 1]]),
                             setp("note", text=f"option {opt}: {'performed' if tone == 'success' else 'NOT performed'}")]))
        out.append(step("Recap of the routine parts: registers and PC are saved in the PCB (A), the page-table base is switched so B's translations are used (B), and the TLB is invalidated or tagged (D). All three happen on every switch.",
                        [setp("tb", rows=rows_all, highlight=[[1, 1], [2, 1], [4, 1]]), setp("note", text="A, B, D are routine")]))
        out.append(step("Only option C is not performed: a context switch never swaps the whole memory image to disk (that is swapping, a much heavier operation). A, B and D are all routine parts of a switch — so the answer is C.",
                        [setp("tb", highlight=[[3, 0], [3, 1]]), setp("note", text="answer: C")]))
        return out

    return pyq_table_scene("os-the-process-pyq-1999", "GATE 1999: what a context switch does NOT do",
                           "The four options of cse-1999-a-37, judged one by one against what a context switch really does.",
                           rows, steps_fn)


def pyq2000():
    rows = [["option — item", "saved on a switch?"],
            ["A — General registers", ""],
            ["B — The TLB", ""],
            ["C — Program counter", ""],
            ["D — All of the above", ""]]
    verdicts = [("A", "yes — into the PCB", "success"), ("B", "NO — flushed, not saved", "danger"),
                ("C", "yes — into the PCB", "success"), ("D", "no — B is not saved", "danger")]

    def steps_fn(rows_all):
        out = [step("GATE 2000 asks which item need NOT necessarily be saved on a context switch between processes. The PCB holds the CPU state; the TLB is a hardware cache of translations.",
                    [setp("tb", rows=rows_all[:2], highlight=[[1, 0]]), setp("note", text="PCB vs hardware cache")]),
               step("Anything the CPU needs to resume the process (PC, registers) must be saved. A cache can always be rebuilt or flushed — so it need not be saved.",
                    [setp("note", text="caches are disposable")])]
        for i, (opt, verdict, tone) in enumerate(verdicts, start=1):
            rows_all[i][1] = verdict
            out.append(step(f"Option {opt}: {rows_all[i][0][4:].lower()}. Verdict: {verdict}.",
                            [setp("tb", rows=[list(r) for r in rows_all[: i + 1]], highlight=[[i, 1]]),
                             setp("note", text=f"option {opt}")]))
        out.append(step("So the saved set is exactly the PCB contents: PC, registers, state, scheduling, memory, I/O, accounting. Option D ('all of the above') fails because B is not saved.",
                        [setp("tb", rows=[list(r) for r in rows_all], highlight=[[1, 1], [3, 1], [4, 1]]), setp("note", text="D fails via B")]))
        out.append(step("Registers and the program counter define the process's execution state, so they MUST be saved in the PCB. The TLB is a cache of translations — it can simply be flushed, so it need not be saved. Answer: B.",
                        [setp("tb", rows=[list(r) for r in rows_all], highlight=[[2, 0], [2, 1]]), setp("note", text="answer: B")]))
        return out

    return pyq_table_scene("os-the-process-pyq-2000", "GATE 2000: what need not be saved on a context switch",
                           "The four options of cse-2000-a-1-20: the PCB saves the CPU state, but the TLB is only a cache.",
                           rows, steps_fn)


def pyq2005():
    rows = [["quantity", "value"],
            ["u = parent's a", ""],
            ["x = child's a", ""],
            ["v = parent's &a", ""],
            ["y = child's &a", ""]]

    def build(W):
        wide = W > 400
        els = [
            {"id": "code", "type": "code", "x": 20, "y": 50, "w": 340 if wide else 310, "lineH": 22,
             "lines": FORK_CODE, "current": 0, "numbers": True, "size": 11},
            {"id": "tb", "type": "table", "x": 380 if wide else 20, "y": 240 if wide else 250, "cellW": 200 if wide else 160,
             "cellH": 28, "rows": [rows[0]], "header": True},
            {"id": "note", "type": "text", "x": 380 if wide else 20, "y": 412 if wide else 430, "text": "",
             "size": 12, "tone": "accent"},
        ]
        return {"title": "GATE 2005: fork() and the address of a", "height": 440 if wide else 470,
                "intro": "The 2005 code fragment: parent and child print a and &a after fork(). Derive u, x, v, y.",
                "elements": els, "steps": steps_fn(rows)}

    def steps_fn(rows_all):
        vals = ["-5 (parent does a-5)", "+5 (child does a+5)", "0x7FFE... virtual", "0x7FFE... same!"]
        out = [step("The fragment: a global a, then fork(); the child does a+5, the parent a-5, and each prints a and &a. The question compares the printed values.",
                    [setp("code", current=0), setp("note", text="read the code")]),
               step("Line 2 calls fork(): the child gets a copy of the address space, so a starts at 0 in both, and &a has the SAME virtual value in both.",
                    [setp("code", current=1), setp("note", text="fork: copy of address space")])]
        for i in range(1, 5):
            rows_all[i][1] = vals[i - 1]
            out.append(step(f"Row {i}: {rows_all[i][0]} = {vals[i - 1]}.",
                            [setp("tb", rows=[list(r) for r in rows_all[: i + 1]], highlight=[[i, 1]]),
                             setp("code", current=[1, 5, 3, 6][i - 1]),
                             setp("note", text=f"{['u', 'x', 'v', 'y'][i - 1]} = {vals[i - 1][:12]}")]))
        out.append(step("Check the wrong options: A/B claim v != y (addresses differ) — false, virtual addresses are identical after fork. C/D differ only in u vs x direction: u = -5, x = 5, so u + 10 = x, which is C.",
                        [setp("note", text="eliminate A, B, D")]))
        out.append(step("u + 10 = -5 + 10 = 5 = x, and v = y (same virtual address, different physical page). Option C: u + 10 = x and v = y.",
                        [setp("tb", rows=[list(r) for r in rows_all], highlight=[[1, 1], [2, 1], [3, 1], [4, 1]]),
                         setp("code", current=7), setp("note", text="answer: C")]))
        return out

    return responsive(build)


# ── 13. Worked layout calculation on a 16-bit machine ───────────────────────
def layout_calc():
    rows = [["segment", "start", "end"],
            ["text", hx16(TOY["text_start"]), hx16(TOY["text_end"])],
            ["data", hx16(TOY["data_start"]), hx16(TOY["data_end"])],
            ["bss", hx16(TOY["bss_start"]), hx16(TOY["bss_end"])],
            ["heap", hx16(TOY["heap_start"]), hx16(TOY["heap_end"])],
            ["sp (stack)", "", hx16(TOY["sp"])]]

    def build(W):
        wide = W > 400
        els = [
            {"id": "tb", "type": "table", "x": 20, "y": 60, "cellW": 170 if wide else 100, "cellH": 30,
             "rows": [rows[0]], "header": True, "mono": True},
            {"id": "note", "type": "text", "x": 20, "y": 300 if wide else 320, "text": "", "size": 12, "tone": "accent"},
        ]
        return {"title": "Layout arithmetic on a 16-bit machine", "height": 330 if wide else 360,
                "intro": "A 16-bit machine (address space 0x0000-0xFFFF, 64 KB). Text loads at 0x0400; text 0x200, data 0x100, bss 0x80, heap 0x300, stack 0x100; the heap start is 0x10-aligned. Fill in every address.",
                "elements": els, "steps": calc_steps(rows)}

    return responsive(build)


def calc_steps(rows):
    caps = [
        f"text starts at the load address {hx16(TOY['text_start'])} and is 0x200 bytes: text = {hx16(TOY['text_start'])}-{hx16(TOY['text_end'])}.",
        f"data follows immediately: {hx16(TOY['data_start'])}-{hx16(TOY['data_end'])} (0x100 bytes).",
        f"bss follows data: {hx16(TOY['bss_start'])}-{hx16(TOY['bss_end'])} (0x80 bytes).",
        f"heap starts at the next 0x10 boundary after bss: align16(0x780) = {hx16(TOY['heap_start'])}; with 0x300 used it ends at {hx16(TOY['heap_end'])}.",
        f"the stack grows down from the top 0x10000: sp = 0x10000 - 0x100 = {hx16(TOY['sp'])}. Free gap = sp - heap end = {hx16(TOY['sp'] - TOY['heap_end'])} bytes.",
    ]
    out = [step(f"Given: 16-bit addresses, so the address space is 2^16 = {address_space(16)} = 0x10000 bytes (64 KB). Text loads at 0x0400. Sizes: text 0x200, data 0x100, bss 0x80, heap 0x300, stack 0x100; heap start aligned to 0x10.",
                [setp("note", text="given data")])]
    for i, c in enumerate(caps, start=1):
        out.append(step(c, [setp("tb", rows=rows[: i + 1], highlight=[[i, 0], [i, 1], [i, 2]]),
                            setp("note", text=rows[i][0])]))
    out.append(step(f"Check the gap: heap end {hx16(TOY['heap_end'])} to sp {hx16(TOY['sp'])} — free gap {hx16(TOY['sp'] - TOY['heap_end'])} bytes. Heap grows up into it, stack grows down into it.",
                    [setp("note", text="free gap computed")]))
    out.append(step(f"Done: the process uses {sum(TOY_SIZES.values())} bytes of the {address_space(16)} (0x10000) byte address space; the gap {hx16(TOY['sp'] - TOY['heap_end'])} is free for the heap and stack to grow into.",
                    [setp("tb", rows=rows, highlight=[]), setp("note", text="layout complete")]))
    return out


SCENES = {
    "os-the-process-image": image,
    "os-the-process-pcb": pcb,
    "os-the-process-create": create,
    "os-the-process-terminate": terminate,
    "os-the-process-fork-copy": fork_copy,
    "os-the-process-stack-heap": stack_heap,
    "os-the-process-cpu-io": cpu_io,
    "os-the-process-context": context,
    "os-the-process-virtual": virtual,
    "os-the-process-pyq-1999": pyq1999,
    "os-the-process-pyq-2000": pyq2000,
    "os-the-process-pyq-2005": pyq2005,
    "os-the-process-layout-calc": layout_calc,
}

if __name__ == "__main__":
    for name, fn in SCENES.items():
        print(save_viz(name, fn()))
