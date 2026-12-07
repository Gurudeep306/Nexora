"""Scenes for OS Chapter 1, Lesson 5 (fork, exec and wait), generated from oslib_c1_05.

    python3 content/gate-notes/_checks/os/_viz_ch1_l05.py --write   # regenerate
    python3 content/gate-notes/_checks/os/_viz_ch1_l05.py           # check they are current

Every scene name starts with "os-fork-exec-wait-" so parallel writers never clash.
"""
import sys
import pathlib

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from oslib_c1_05 import (  # noqa: E402
    save_viz, fork_loop, fork_loop_cond, fork_if_else, fork_values, cow, tree,
    pyq_2019, pyq_2024, pyq_2026,
)
from _vizkit import responsive  # noqa: E402


def step(caption, patches):
    assert len(caption) <= 400, f"caption too long ({len(caption)}): {caption[:60]}"
    return {"caption": caption, "patches": patches}


def setp(eid, **kw):
    return {"id": eid, "set": kw}


# ── shared builders ──────────────────────────────────────────────────────────
def code_el(lines, W, y=50, x=20):
    wide = W > 400
    return {"id": "code", "type": "code", "x": x, "y": y, "w": 330 if wide else 316,
            "lineH": 23, "lines": lines, "current": 0, "numbers": True, "size": 11}


def note_el(W, y):
    return {"id": "note", "type": "text", "x": 20, "y": y, "text": "", "size": 12, "tone": "accent"}


def tree_positions(n, W):
    """Heap-order positions for the 2^n nodes of tree(n)."""
    wide = W > 400
    pos = {}
    for node in range(1, 2 ** n + 1):
        level = node.bit_length() - 1
        idx = node - 2 ** level
        cnt = 2 ** level
        if wide:
            x = 320 + (idx - (cnt - 1) / 2) * (600 / cnt)
            y = 66 + level * 96
            r = 21
        else:
            x = 170 + (idx - (cnt - 1) / 2) * (308 / cnt)
            y = 56 + level * 88
            r = 15
        pos[node] = (round(x), y, r)
    return pos


def tree_elements(n, W, top=0):
    pos = tree_positions(n, W)
    els = []
    t = tree(n)
    for node in t["nodes"]:
        x, y, r = pos[node]
        els.append({"id": f"n{node}", "type": "node", "cx": x, "cy": y, "r": r,
                    "label": f"{node}", "size": 11, "tone": "muted", "hidden": True})
    for p, c in t["edges"]:
        els.append({"id": f"e{p}-{c}", "type": "arrow", "from": f"n{p}", "to": f"n{c}", "hidden": True})
    return els, t


def tree_reveal_steps(t, note_y, extra_final=None, per_level_caps=None):
    """Steps revealing the tree level by level (each fork event one step)."""
    n = len(t["nodes"]).bit_length() - 1
    out = []
    # reveal root first
    out.append(step(
        f"Start: one process, the root (node {t['root']}), about to run its first fork().",
        [setp(f"n{t['root']}", hidden=False, tone="accent", fill="accent")]))
    revealed = {t["root"]}
    for level in range(1, n + 1):
        new_nodes = [v for v in t["nodes"] if v.bit_length() - 1 == level]
        for v in new_nodes:
            p = v // 2
            cap = (per_level_caps or {}).get(level, (
                f"Every existing process runs the next fork(): node {p} creates child {v}. "
                f"Now {len(revealed) + 1} processes exist."))
            out.append(step(cap, [
                setp(f"e{p}-{v}", hidden=False),
                setp(f"n{v}", hidden=False, tone="accent", fill="accent"),
                setp(f"n{p}", tone="success", fill="success"),
            ]))
            revealed.add(v)
    total = t["total"]
    out.append(step(
        f"All {n} fork() calls are done: {total} processes in total, so {t['children']} children were created "
        f"= 2^{n} − 1. Each process is an independent copy with its own memory.",
        [setp(f"n{v}", tone="success", fill="success") for v in t["nodes"]] +
        ([setp("note", text=f"2^{n} − 1 = {t['children']} children")] if "note" else [])))
    if extra_final:
        out.append(step(extra_final[0], extra_final[1]))
    return out


# ── 1. fork(): return values and the copied address space ────────────────────
FORK_CODE = [
    "int a = 0;",
    "pid_t p = fork();",
    "if (p == 0) {",
    '    a = a + 5;  /* child */',
    '    printf("%d %p\\n", a, &a);',
    "} else {",
    '    a = a - 5;  /* parent */',
    '    printf("%d %p\\n", a, &a);',
    "}",
]


def fork_copy():
    fv = fork_values(0)

    def build(W):
        wide = W > 400
        els = [code_el(FORK_CODE, W),
               {"id": "par", "type": "box", "x": 20, "y": 300 if wide else 290, "w": 285, "h": 120,
                "label": "parent", "tone": "muted", "size": 13},
               {"id": "chi", "type": "box", "x": 335 if wide else 20, "y": 300 if wide else 425,
                "w": 285, "h": 120, "label": "child", "tone": "muted", "size": 13, "hidden": True},
               {"id": "va-p", "type": "box", "x": 45, "y": 350 if wide else 340, "w": 110, "h": 40,
                "label": "a = 0", "mono": True, "size": 13},
               {"id": "va-c", "type": "box", "x": 360 if wide else 45, "y": 350 if wide else 475,
                "w": 110, "h": 40, "label": "a = 0", "mono": True, "size": 13, "hidden": True},
               {"id": "ret-p", "type": "text", "x": 175, "y": 405 if wide else 395,
                "text": "p = ?", "mono": True, "size": 12, "tone": "info"},
               {"id": "ret-c", "type": "text", "x": 490 if wide else 175, "y": 405 if wide else 530,
                "text": "p = ?", "mono": True, "size": 12, "tone": "info", "hidden": True},
               {"id": "ad-p", "type": "text", "x": 45, "y": 435 if wide else 417,
                "text": "&a = same VA", "mono": True, "size": 11, "tone": "info"},
               {"id": "ad-c", "type": "text", "x": 360 if wide else 45, "y": 435 if wide else 560,
                "text": "&a = same VA", "mono": True, "size": 11, "tone": "info", "hidden": True},
               note_el(W, 460 if wide else 610)]
        steps = [
            step("Line 1: the parent has one variable, a = 0, in its data segment. It is the only process so far.",
                 [setp("code", current=0), setp("note", text="parent: a = 0")]),
            step("Line 2: fork() is a system call. The kernel creates a SECOND process and copies the parent's whole address space into it — code, data, heap, stack, open files — and both processes resume at line 3 with the same program counter.",
                 [setp("code", current=1), setp("chi", hidden=False, tone="accent", fill="accent"),
                  setp("va-c", hidden=False), setp("ret-c", hidden=False), setp("ad-c", hidden=False),
                  setp("par", tone="accent", fill="accent"),
                  setp("note", text="fork(): child created, address space copied")]),
            step("fork() returns TWICE, once in each process: in the parent it returns the child's pid (here 101, a positive number); in the child it returns 0. On failure it returns −1 and no child exists. This single return value is how the program tells the two apart.",
                 [setp("ret-p", text="p = 101 (> 0)"), setp("ret-c", text="p = 0"),
                  setp("note", text="parent: p = pid > 0; child: p = 0")]),
            step("Line 3 tests p == 0. The child takes the then-branch; the parent takes the else-branch. From here they are completely independent — anything one writes, the other never sees.",
                 [setp("code", current=2), setp("note", text="branch on the return value")]),
            step("Child, line 4: in the CHILD's own copy of memory, a becomes 0 + 5 = 5. The parent's a is untouched.",
                 [setp("code", current=3), setp("va-c", label="a = 5", tone="warning", fill="warning"),
                  setp("note", text="child: a = 5")]),
            step("Parent, line 7: in the PARENT's memory, a becomes 0 − 5 = −5. The child's a stays 5. Two copies, two values.",
                 [setp("code", current=6), setp("va-p", label="a = -5", tone="warning", fill="warning"),
                  setp("note", text="parent: a = -5")]),
            step("Both print a and &a (lines 5 and 8). The VALUES differ (−5 vs 5)…",
                 [setp("code", current=4), setp("note", text="child prints: 5 <addr>")]),
            step("…but &a — the VIRTUAL address — is identical in both, because fork copied the layout of the address space. Only the physical pages behind it have diverged (copy-on-write). This is exactly GATE 2005: u + 10 = x and v = y.",
                 [setp("code", current=7), setp("va-p", tone="success", fill="success"),
                  setp("va-c", tone="success", fill="success"),
                  setp("note", text="u+10 = x, v = y (same virtual address)")]),
            step(f"Summary: fork() makes a copy of the calling process. Parent gets the child's pid, child gets 0, failure gives −1. Variables start equal and then diverge; virtual addresses stay equal. {fv['parent_a']} and {fv['child_a']} differ by 10 here.",
                 [setp("par", tone="success", fill="success"), setp("chi", tone="success", fill="success"),
                  setp("note", text="fork semantics done")]),
        ]
        return {"title": "fork(): one call, two processes, two return values",
                "height": 500 if wide else 660,
                "intro": "Watch fork() split one process into two: the child gets a copy of the whole address space, the parent gets the child's pid, the child gets 0. Then the variable a diverges while its virtual address stays the same.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 2. The process tree of fork(); fork(); fork(); ───────────────────────────
def proc_tree():
    n = 3
    t = tree(n)

    def build(W):
        els, _ = tree_elements(n, W)
        els.append(note_el(W, 470 if W > 400 else 440))
        steps = tree_reveal_steps(t, None)
        short = ["1 process"] + [f"{min(2 ** (i + 1), t['total'])} processes" for i in range(n)] + [f"2^{n} − 1 = {t['children']} children"]
        steps = [step(s["caption"], s["patches"] + [setp("note", text=short[min(i, len(short) - 1)])])
                 for i, s in enumerate(steps)]
        return {"title": "Three fork() calls: a tree of 8 processes",
                "height": 480 if W > 400 else 450,
                "intro": "A process runs fork(); fork(); fork(); — three fork calls in a row. Watch the process tree grow: every existing process runs every fork, so the count doubles each time: 1 → 2 → 4 → 8.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 3. fork() in a for loop: 2^n − 1 children ────────────────────────────────
LOOP_CODE = [
    "int i;",
    "for (i = 0; i < 3; i++)",
    "    fork();",
    'printf("done\\n");',
]


def loop_count():
    n = 3
    fl = fork_loop(n)

    def build(W):
        wide = W > 400
        els = [code_el(LOOP_CODE, W),
               {"id": "chart", "type": "chart", "x": 380 if wide else 20, "y": 280 if wide else 250,
                "w": 240 if wide else 300, "h": 120, "max": 8, "unit": "",
                "bars": [{"label": "start", "value": 1, "tone": "muted"},
                         {"label": "i=0", "value": 2, "tone": "accent"},
                         {"label": "i=1", "value": 4, "tone": "accent"},
                         {"label": "i=2", "value": 8, "tone": "accent"}],
                "label": "processes alive"},
               note_el(W, 430 if wide else 400)]
        def bars_for(i, value):
            return [{"label": "start", "value": 1, "tone": "muted"},
                    {"label": "i=0", "value": 2 if i >= 0 else 0, "tone": "accent" if i == 0 else ("success" if i > 0 else "muted")},
                    {"label": "i=1", "value": 4 if i >= 1 else 0, "tone": "accent" if i == 1 else ("success" if i > 1 else "muted")},
                    {"label": "i=2", "value": value if i == 2 else 0, "tone": "accent" if i == 2 else "muted"}]

        steps = [
            step("The loop will run fork() three times (i = 0, 1, 2). Crucially, EVERY process that exists runs the whole loop again — children included. Start: 1 process.",
                 [setp("code", current=0), setp("note", text="1 process at start")]),
            step("i = 0: the loop condition 0 < 3 is true for the only process, so it reaches line 3.",
                 [setp("code", current=1), setp("note", text="i=0: condition true")]),
            step("i = 0: the only process calls fork(). It is now 2 processes, both with i = 0 done and moving to i = 1.",
                 [setp("code", current=2), setp("chart", bars=bars_for(0, 0)),
                  setp("note", text="after i=0: 2 processes")]),
            step("i = 1: BOTH processes evaluate the condition (each has its own i = 1) and both reach the fork line.",
                 [setp("code", current=1), setp("note", text="i=1: 2 processes pass the condition")]),
            step("i = 1: both processes execute fork() — each creates one child. 2 × 2 = 4 processes.",
                 [setp("code", current=2), setp("chart", bars=bars_for(1, 0)),
                  setp("note", text="after i=1: 4 processes")]),
            step("i = 2: all 4 processes pass the condition and reach the fork line.",
                 [setp("code", current=1), setp("note", text="i=2: 4 processes pass the condition")]),
            step("i = 2: all 4 processes fork again. 4 × 2 = 8 processes, and the loop ends for everyone (i = 3 fails the condition).",
                 [setp("code", current=2), setp("chart", bars=bars_for(2, 8)),
                  setp("note", text="after i=2: 8 processes")]),
            step("So 3 fork calls in a loop made 2^3 = 8 processes: the original plus 2^3 − 1 = 7 CHILDREN. The printf after the loop would run 8 times, once per process.",
                 [setp("code", current=3), setp("note", text="8 processes → 7 children, 8 printfs")]),
            step("General closed form: `for (i = 0; i < n; i++) fork();` creates 2^n processes in total, i.e. 2^n − 1 children. n = 10 gives 1023 children; n = 20 gives over a million. This is the single most asked fork pattern in GATE (2008, 2012, IT 2004).",
                 [setp("chart", bars=bars_for(3, 8)),
                  setp("note", text="children = 2^n − 1 = 7")]),
        ]
        return {"title": "fork() in a loop: the count doubles every iteration",
                "height": 460 if wide else 440,
                "intro": "for (i = 0; i < 3; i++) fork(); — every process that exists runs every iteration, so the number of processes doubles each time: 1, 2, 4, 8. The chart counts live processes after each iteration.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 4. fork() in a loop behind a condition ───────────────────────────────────
COND_CODE = [
    "int i;",
    "for (i = 0; i < 4; i++)",
    "    if (i % 2 == 0)",
    "        fork();",
]


def cond_loop():
    n, k = 4, 2
    fl = fork_loop_cond(n, k)
    counts = []
    c = 1
    for i in range(n):
        if i % k == 0:
            c *= 2
        counts.append(c)

    def build(W):
        wide = W > 400
        bars0 = [{"label": f"i={i}", "value": counts[i], "tone": "accent" if i % k == 0 else "muted"}
                 for i in range(n)]
        els = [code_el(COND_CODE, W),
               {"id": "chart", "type": "chart", "x": 380 if wide else 20, "y": 280 if wide else 240,
                "w": 240 if wide else 300, "h": 110, "max": counts[-1], "unit": "",
                "bars": [{"label": "start", "value": 1, "tone": "muted"}] + bars0,
                "label": "processes after i"},
               note_el(W, 420 if wide else 380)]
        steps = [step("A fork() hidden behind a condition: for i = 0..3, fork only when i is even. The condition is evaluated by every process with its own i — the count only doubles on even iterations.",
                     [setp("code", current=1), setp("note", text="forks only at i = 0 and i = 2")])]
        for i in range(n):
            forked = i % k == 0
            bars = [{"label": "start", "value": 1, "tone": "muted"}] + [
                {"label": f"i={j}", "value": counts[j],
                 "tone": "accent" if j == i else ("success" if j < i else "muted")}
                for j in range(n)]
            steps.append(step(
                f"i = {i}: all {counts[i]} processes evaluate the condition i % 2 == 0 — " +
                ("TRUE for every one of them." if forked else "FALSE for every one of them."),
                [setp("code", current=2), setp("chart", bars=bars),
                 setp("note", text=f"i={i}: condition {'true' if forked else 'false'}")]))
            cap = (f"i = {i}: even, so fork() RUNS. Every one of the {counts[i-1] if i else 1} processes forks: "
                   f"count doubles to {counts[i]}.") if forked else (
                   f"i = {i}: odd, nobody forks — the count stays {counts[i]}.")
            steps.append(step(cap, [setp("code", current=3 if forked else 1), setp("chart", bars=bars),
                                    setp("note", text=f"after i={i}: {counts[i]} processes")]))
        steps.append(step(
            f"Only {fl['forking_iterations']} of the {n} iterations fork (i = 0 and 2), each doubling the count: 2^{fl['forking_iterations']} = {fl['total']} processes, so {fl['children']} children = 2^ceil(n/2) − 1. GATE 2019 uses n = 10: five even iterations → 2^5 − 1 = 31 children.",
            [setp("code", current=0), setp("note", text=f"children = 2^{fl['forking_iterations']} − 1 = {fl['children']}")]))
        return {"title": "fork() behind a condition: only some iterations double the count",
                "height": 450 if wide else 410,
                "intro": "for (i = 0; i < 4; i++) if (i % 2 == 0) fork(); — the chart shows live processes after each iteration. Only the even iterations fork.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 5. How many times is printf printed? ─────────────────────────────────────
PRINT_CODE = [
    "fork();",
    "fork();",
    'printf("hello\\n");',
]


def print_count():
    def build(W):
        wide = W > 400
        els = [code_el(PRINT_CODE, W),
               {"id": "stk", "type": "stack", "x": 400 if wide else 200, "y": 290 if wide else 240,
                "w": 200 if wide else 120, "cellH": 26, "items": [], "cap": 4,
                "label": "lines printed", "mono": True},
               {"id": "cnt", "type": "text", "x": 400 if wide else 20, "y": 250 if wide else 200,
                "text": "processes at printf: 1", "size": 12, "tone": "accent"},
               note_el(W, 420 if wide else 420)]
        steps = [
            step("One process is about to run fork(); fork(); printf(\"hello\");. How many times does the printf execute? Track the number of processes that reach line 3.",
                 [setp("code", current=0), setp("note", text="1 process starts")]),
            step("First fork() (line 1): 2 processes now exist, and BOTH continue to line 2 — a child resumes at the statement after fork(), running the same code.",
                 [setp("code", current=0), setp("cnt", text="processes at printf: 2"),
                  setp("note", text="after fork #1: 2 processes")]),
            step("Both processes reach line 2 and each runs fork() — children again continue after it.",
                 [setp("code", current=1), setp("cnt", text="processes at printf: 4"),
                  setp("note", text="both fork again at line 2")]),
            step("Second fork() done: each of the 2 processes created a child, so 4 processes now reach line 3, the printf.",
                 [setp("code", current=2), setp("cnt", text="processes at printf: 4"),
                  setp("stk", items=["hello 1", "hello 2"]),
                  setp("note", text="after fork #2: 4 processes at printf")]),
            step("The printf executes once per process: the stack collects the lines — first 2 appear, then all 4. n fork() calls in a row → 2^n processes → the next statement runs 2^n times.",
                 [setp("stk", items=["hello 1", "hello 2", "hello 3", "hello 4"]),
                  setp("note", text="4 × hello")]),
            step("Each process runs printf exactly once — but the four lines can interleave in any order, and each process's copy of the program is independent from here on.",
                 [setp("code", current=2), setp("stk", highlight=[0, 1, 2, 3]),
                  setp("note", text="one printf per process")]),
            step("Trap: printf writes into a stdio BUFFER, and fork() copies that buffer too. If output goes to a pipe (fully buffered) and nothing is flushed between fork and exit, every child re-flushes the inherited buffer — you can see MORE than 2^n lines. GATE counts executions of the statement (2^n); flush with fflush(stdout) before forking to make the output match.",
                 [setp("stk", highlight=[0, 1, 2, 3]), setp("note", text="buffering trap: flush before fork")]),
            step("Summary: k consecutive fork() calls → 2^k processes → any statement after them executes 2^k times. Here 2^2 = 4 hellos.",
                 [setp("stk", items=["hello 1", "hello 2", "hello 3", "hello 4"], highlight=[]), setp("note", text="2^k prints = 4")]),
        ]
        return {"title": "fork(); fork(); printf(…): how many lines?",
                "height": 450 if wide else 470,
                "intro": "Two fork() calls then one printf. Every process that exists after the forks runs the printf once: the stack collects the printed lines, 1 → 2 → 4.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 6. exec: the image is replaced, the pid is not ───────────────────────────
EXEC_CODE = [
    "pid_t p = fork();",
    "if (p == 0) {",
    '    execl("/bin/ls", "ls", "-l", NULL);',
    '    perror("exec failed");',
    "}",
]


def exec_scene():
    def build(W):
        wide = W > 400
        els = [code_el(EXEC_CODE, W, y=50),
               # Each box's name is a caption above it, so it never sits on the box's own lines.
               {"id": "before", "type": "box", "x": 20, "y": 260 if wide else 240, "w": 275, "h": 110,
                "label": "", "tone": "accent", "fill": "accent", "size": 12},
               {"id": "bcap", "type": "text", "x": 20, "y": 250 if wide else 230, "text": "child image BEFORE exec",
                "size": 12, "tone": "accent", "weight": "bold"},
               {"id": "after", "type": "box", "x": 345 if wide else 20, "y": 260 if wide else 410,
                "w": 275, "h": 110, "label": "", "tone": "muted", "size": 12,
                "hidden": True},
               {"id": "acap", "type": "text", "x": 345 if wide else 20, "y": 250 if wide else 400,
                "text": "child image AFTER exec", "size": 12, "tone": "accent", "weight": "bold", "hidden": True},
               {"id": "b1", "type": "text", "x": 35, "y": 300 if wide else 280, "text": "pid 101 · code: parent program",
                "size": 11, "tone": "ink"},
               {"id": "b2", "type": "text", "x": 35, "y": 322 if wide else 302, "text": "a = 0 · heap · stack · open fds",
                "size": 11, "tone": "ink"},
               {"id": "a1", "type": "text", "x": 360 if wide else 35, "y": 300 if wide else 450,
                "text": "pid 101 (UNCHANGED) · code: /bin/ls", "size": 11, "tone": "ink", "hidden": True},
               {"id": "a2", "type": "text", "x": 360 if wide else 35, "y": 322 if wide else 472,
                "text": "fresh text/data/heap/stack · open fds KEPT", "size": 11, "tone": "ink", "hidden": True},
               {"id": "ar", "type": "arrow", "from": "before", "to": "after", "hidden": True,
                "label": "exec"},
               note_el(W, 440 if wide else 590)]
        steps = [
            step("The parent calls fork() (line 1). The parent gets the child's pid and skips the if; the child gets 0 and enters the branch.",
                 [setp("code", current=0), setp("note", text="fork: parent skips, child enters")]),
            step("The child (p == 0) is a copy of the parent and would run the parent's code forever. exec is how it becomes a DIFFERENT program.",
                 [setp("code", current=1), setp("note", text="child branch: p == 0")]),
            step("execl(\"/bin/ls\", \"ls\", \"-l\", NULL) is a library wrapper over the execve system call. It takes the path and the argument list (NULL-terminated): argv = {\"ls\", \"-l\"}.",
                 [setp("code", current=2), setp("note", text="execl → execve syscall")]),
            step("The kernel loads /bin/ls over the child's address space: the old text, data, heap and stack are DISCARDED and replaced by the new program's image. The exec call itself never returns on success.",
                 [setp("after", hidden=False, tone="accent", fill="accent"), setp("acap", hidden=False), setp("ar", hidden=False),
                  setp("a1", hidden=False), setp("a2", hidden=False),
                  setp("note", text="image replaced")]),
            step("But the PROCESS is not replaced: the pid stays 101, the PCB stays, and the open file descriptors (stdin/stdout/stderr, sockets) survive — that is why the new program can still print to the same terminal.",
                 [setp("note", text="pid 101 unchanged, fds kept")]),
            step("Only if exec FAILS (bad path) does it return −1, and then line 4 runs: perror prints the error. That is why the error check sits right after the exec call.",
                 [setp("code", current=3), setp("note", text="exec returns only on failure")]),
            step("The family: execl/execle take an argument list; execv/execvp take an argv vector; the p-suffixed ones (execlp, execvp) search PATH like the shell does.",
                 [setp("note", text="execl/execv/execlp/execvp")]),
            step("Underneath them all is one system call: execve(path, argv, envp) — the only exec that is a syscall; the other five are C-library wrappers that build argv/envp and call it.",
                 [setp("code", current=2), setp("note", text="one syscall: execve")]),
            step("Summary: fork makes the copy, exec replaces the copy's image (same pid, same open files), and the parent's wait collects it. fork + exec + wait = every new program on Unix.",
                 [setp("before", tone="muted"), setp("bcap", tone="muted"), setp("after", tone="success", fill="success"), setp("acap", tone="success"),
                  setp("note", text="fork + exec + wait")]),
        ]
        return {"title": "exec replaces the program image, not the process",
                "height": 470 if wide else 630,
                "intro": "In the child after fork, execl(\"/bin/ls\", …) loads a brand-new program over the old image. Watch what changes — code, memory — and what does not: the pid and the open files.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 7. The shell's fork → exec → wait cycle ──────────────────────────────────
def shell_cycle():
    def build(W):
        wide = W > 400
        if wide:
            pos = {"read": (110, 90), "fork": (330, 90), "exec": (520, 190), "wait": (330, 290), "child": (520, 90)}
        else:
            # A loop: read → fork across the top, the child down the right, wait back up the left.
            pos = {"read": (80, 80), "fork": (250, 80), "exec": (250, 300), "wait": (80, 300), "child": (250, 190)}
        labels = {"read": "read cmd", "fork": "fork()", "child": "child", "exec": "exec(cmd)",
                  "wait": "wait()"}
        els = []
        for k, (x, y) in pos.items():
            els.append({"id": f"n-{k}", "type": "node", "cx": x, "cy": y, "r": 24 if wide else 20,
                        "label": k[:4] if k in ("read", "fork", "exec", "wait") else "C",
                        "size": 11, "tone": "muted"})
            # The longer name sits beside its node, clear of the node's own label and the arrows.
            r = 24 if wide else 20
            if wide:
                tx, ty, anchor = {"read": (x - r - 8, y + 4, "end"), "fork": (x, y - r - 10, "middle"),
                                  "child": (x + r + 8, y + 4, "start"), "exec": (x + r + 8, y + 4, "start"),
                                  "wait": (x, y + r + 18, "middle")}[k]
            else:
                tx, ty, anchor = {"read": (x, y - r - 10, "middle"), "fork": (x, y - r - 10, "middle"),
                                  "child": (x + r + 8, y + 4, "start"), "exec": (x, y + r + 18, "middle"),
                                  "wait": (x, y + r + 18, "middle")}[k]
            els.append({"id": f"t-{k}", "type": "text", "x": tx, "y": ty,
                        "text": labels[k], "anchor": anchor, "size": 11, "tone": "muted"})
        arrows = [("read", "fork", "a1", 0), ("fork", "child", "a2", 0), ("child", "exec", "a3", 0),
                  ("fork", "wait", "a4", 0.15), ("wait", "read", "a5", 0.2), ("exec", "read", "a6", -0.25)]
        for a, b, aid, cv in arrows:
            els.append({"id": aid, "type": "arrow", "from": f"n-{a}", "to": f"n-{b}", "curve": cv, "hidden": False})
        els.append(note_el(W, 380 if wide else 440))
        steps = [
            step("Every command you type at a shell is run by this loop. The shell reads a command line (here: ls -l).",
                 [setp("n-read", tone="accent", fill="accent"), setp("t-read", tone="ink"),
                  setp("note", text="1. read command")]),
            step("The shell calls fork(). Now there are two copies of the shell, both at the same point.",
                 [setp("n-read", tone="success", fill="success"), setp("n-fork", tone="accent", fill="accent"),
                  setp("t-fork", tone="ink"), setp("a1", tone="accent"), setp("note", text="2. fork()")]),
            step("fork() splits the shell: both copies continue after it, but the return value sends them different ways — child gets 0, parent gets the child's pid.",
                 [setp("n-fork", tone="success", fill="success"), setp("a2", tone="accent"),
                  setp("note", text="2b. return value splits the paths")]),
            step("The CHILD calls exec(cmd): its image is replaced by the command's program. The child never returns to the shell loop — if exec fails, the child prints an error and exits instead.",
                 [setp("n-child", tone="accent", fill="accent"),
                  setp("t-child", tone="ink"), setp("n-exec", tone="accent", fill="accent"),
                  setp("t-exec", tone="ink"), setp("a3", tone="accent"), setp("note", text="3. child: exec(cmd)")]),
            step("The PARENT calls wait(): it blocks until the child terminates, collects its exit status, and reaps it — so no zombie is left behind.",
                 [setp("n-child", tone="muted"), setp("n-wait", tone="accent", fill="accent"),
                  setp("t-wait", tone="ink"), setp("a4", tone="accent"), setp("note", text="4. parent: wait()")]),
            step("The child's exit status travels back through wait(): the shell can tell whether the command succeeded (status 0) or failed — that is the $? you see after a command.",
                 [setp("n-wait", tone="accent", fill="accent"), setp("note", text="exit status → $?")]),
            step("When wait returns, the child is gone (reaped, no zombie). The shell prints the next prompt and reads the next command — the cycle repeats.",
                 [setp("n-exec", tone="success", fill="success"), setp("n-wait", tone="success", fill="success"),
                  setp("a5", tone="accent"), setp("a6", tone="info"),
                  setp("note", text="5. loop back: read next command")]),
            step("So a shell is exactly: loop { read; fork; child execs; parent waits }. fork+exec+wait together are how every new program starts on Unix.",
                 [setp("n-read", tone="accent", fill="accent"), setp("t-read", tone="ink"),
                  setp("note", text="fork + exec + wait = new program")]),
        ]
        return {"title": "How a shell runs your command: fork → exec → wait",
                "height": 410 if wide else 500,
                "intro": "The shell's main loop, step by step: read a command, fork, the child execs the command, the parent waits for it, then the loop repeats.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 8. exit() and wait(): the zombie handshake ───────────────────────────────
EW_CODE = [
    "pid_t p = fork();",
    "if (p == 0) {",
    "    work();",
    "    exit(42);",
    "}",
    "int st; wait(&st);",
    'printf("%d\\n", WEXITSTATUS(st));',
]


def exit_wait():
    def build(W):
        wide = W > 400
        els = [code_el(EW_CODE, W, y=40),
               {"id": "g", "type": "gantt", "x": 20, "y": 250 if wide else 268, "w": 600 if wide else 300,
                "h": 34, "t0": 0, "t1": 9, "cursor": 0,
                "bars": [{"from": 0, "to": 2, "label": "P", "tone": "accent", "fill": "accent"},
                         {"from": 2, "to": 5, "label": "C", "tone": "muted"},
                         {"from": 5, "to": 6, "label": "Z", "tone": "muted"},
                         {"from": 6, "to": 8, "label": "P", "tone": "muted"}],
                "label": "CPU / process state"},
               note_el(W, 330 if wide else 348)]
        bars = lambda cur, tones: [{"from": 0, "to": 2, "label": "P", "tone": tones[0], "fill": tones[0]},
                                   {"from": 2, "to": 5, "label": "C", "tone": tones[1], "fill": tones[1]},
                                   {"from": 5, "to": 6, "label": "Z", "tone": tones[2], "fill": tones[2]},
                                   {"from": 6, "to": 8, "label": "P", "tone": tones[3], "fill": tones[3]}]
        steps = [
            step("The parent (P) runs lines 1–2, then forks at t = 2. The child (C) starts at t = 2 with a copy of everything.",
                 [setp("code", current=0), setp("g", cursor=2, bars=bars(2, ["accent", "accent", "muted", "muted"])),
                  setp("note", text="t=2: fork() → P and C")]),
            step("The parent runs wait(&st) at t = 2 and BLOCKS (the child has not exited yet). While blocked it holds no CPU — the child runs 2–5.",
                 [setp("code", current=5), setp("g", cursor=2, bars=bars(2, ["warning", "accent", "muted", "muted"])),
                  setp("note", text="t=2..6: parent blocked in wait()")]),
            step("The child runs its own code: work(), then exit(42) at t = 5. exit() is a system call — the kernel frees the child's address space and files.",
                 [setp("code", current=3), setp("g", cursor=5, bars=bars(5, ["muted", "accent", "muted", "muted"])),
                  setp("note", text="t=5: child exit(42)")]),
            step("But the child cannot vanish completely: its exit status (42) must be delivered to the parent. So between t = 5 and 6 the child is a ZOMBIE — dead, but its PCB still holds the status. It holds a pid and a PCB slot.",
                 [setp("code", current=3), setp("g", cursor=5.5, bars=bars(5.5, ["muted", "muted", "warning", "muted"])),
                  setp("note", text="t=5–6: child is a ZOMBIE")]),
            step("Meanwhile the parent called wait(&st) at t = 2 and has been blocked. At t = 6 the child's exit wakes it: wait returns the child's pid and writes 42 into st.",
                 [setp("code", current=5), setp("g", cursor=6, bars=bars(6, ["muted", "muted", "warning", "accent"])),
                  setp("note", text="t=6: wait() returns child pid, st = 42")]),
            step("Reaping: the kernel now frees the zombie's PCB and the pid becomes reusable. The child is gone for good — memory freed at exit, PCB freed at wait.",
                 [setp("g", cursor=6.5, bars=bars(6.5, ["muted", "success", "success", "accent"])),
                  setp("note", text="zombie reaped, PCB freed")]),
            step("The parent prints WEXITSTATUS(st) = 42 (line 7) and continues 6–8. wait rules: wait(&st) blocks until ANY child exits and returns its pid; with no children it returns −1 (ECHILD); waitpid(pid, …, WNOHANG) polls without blocking.",
                 [setp("code", current=6), setp("g", cursor=8, bars=bars(8, ["success", "success", "success", "accent"])),
                  setp("note", text="parent prints 42")]),
            step("Summary: exit(42) → zombie (status kept in PCB) → parent's wait() collects 42 and reaps the PCB. If the parent never waits, the zombie lingers until the parent exits.",
                 [setp("note", text="exit → zombie → wait → reaped")]),
        ]
        return {"title": "exit() and wait(): the zombie handshake on a timeline",
                "height": 370 if wide else 360,
                "intro": "Parent forks, child works and calls exit(42), parent is blocked in wait(). The Gantt strip shows who holds the CPU and when the child is a zombie (Z).",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 9. Zombies and orphans ───────────────────────────────────────────────────
def zombie_orphan():
    def build(W):
        wide = W > 400
        lx, rx = 20, (340 if wide else 20)
        y0 = 80
        ry0 = y0 if wide else 300   # right panel sits below in narrow
        els = [
            {"id": "lp", "type": "node", "cx": lx + 60, "cy": y0, "r": 24, "label": "P", "size": 12, "tone": "accent", "fill": "accent"},
            {"id": "lc", "type": "node", "cx": lx + 60, "cy": y0 + 110, "r": 24, "label": "C", "size": 12, "tone": "muted"},
            {"id": "la", "type": "arrow", "from": "lp", "to": "lc"},
            {"id": "lz", "type": "box", "x": lx + 110, "y": y0 + 90, "w": 130, "h": 44, "label": "zombie PCB", "tone": "warning",
             "fill": "warning", "size": 11, "hidden": True, "dashed": True},
            {"id": "lt", "type": "text", "x": lx + 10, "y": 40, "text": "parent never waits", "size": 12, "tone": "ink", "weight": "bold"},
            {"id": "rp", "type": "node", "cx": rx + 60, "cy": ry0, "r": 24, "label": "P", "size": 12, "tone": "muted"},
            {"id": "rc", "type": "node", "cx": rx + 60, "cy": ry0 + 110, "r": 24, "label": "C", "size": 12, "tone": "accent", "fill": "accent"},
            {"id": "ra", "type": "arrow", "from": "rp", "to": "rc"},
            {"id": "ro", "type": "box", "x": rx + 110, "y": ry0 + 90, "w": 130, "h": 44, "label": "orphan → init", "tone": "info",
             "fill": "info", "size": 11, "hidden": True},
            {"id": "ri", "type": "node", "cx": rx + 60, "cy": ry0 + 200, "r": 22, "label": "init", "size": 11, "tone": "muted"},
            {"id": "ria", "type": "arrow", "from": "rc", "to": "ri", "hidden": True},
            {"id": "rt", "type": "text", "x": rx + 10, "y": ry0 - 40, "text": "parent exits first", "size": 12, "tone": "ink", "weight": "bold"},
            note_el(W, 320 if wide else 560),
        ]
        steps = [
            step("Both panels start the same way: a parent P forks a child C. What happens NEXT depends on who exits first.",
                 [setp("note", text="P forks C in both cases")]),
            step("Left case: child C finishes and calls exit(). The kernel frees C's memory and files — but must keep its PCB, because the exit status has to be delivered to the parent.",
                 [setp("lc", tone="accent", fill="accent"), setp("note", text="left: C calls exit()")]),
            step("If the parent P is still alive and never calls wait(), C becomes a ZOMBIE (dashed box): not running, not gone — it still occupies a pid and a PCB slot.",
                 [setp("lz", hidden=False), setp("lc", tone="warning", fill="warning"), setp("la", tone="muted"),
                  setp("note", text="C = zombie: PCB kept, status waiting")]),
            step("A zombie cannot be killed or scheduled; only reaping (the parent's wait, or init's after reparenting) frees the PCB. Many zombies = leaked pids and PCB slots.",
                 [setp("lz", dashed=True), setp("note", text="zombies wait for reap")]),
            step("Right case: the PARENT P exits first (exit() or killed). The child C is now an ORPHAN — its parent pid no longer exists, so it cannot ever be waited for by P.",
                 [setp("rp", tone="danger", fill="danger"), setp("ra", tone="danger"), setp("rc", tone="accent", fill="accent"),
                  setp("note", text="right: P gone, C orphaned")]),
            step("The kernel reparents the orphan to init (pid 1) — the arrow to the init node. C keeps running normally under its new parent.",
                 [setp("ro", hidden=False), setp("ri", hidden=False, tone="info", fill="info"),
                  setp("ria", hidden=False), setp("note", text="orphan adopted by init")]),
            step("init calls wait() in a loop, so when the orphan eventually exits it is reaped immediately — an orphan never stays a zombie.",
                 [setp("rc", tone="success", fill="success"), setp("note", text="init reaps the orphan")]),
            step("So: child exits first + parent never waits → ZOMBIE (until the parent exits; then init reaps it). Parent exits first → ORPHAN, adopted by init. A process is a zombie only between its own exit and someone's wait().",
                 [setp("lz", tone="warning", fill="warning"), setp("ro", tone="info", fill="info"),
                  setp("note", text="zombie vs orphan — who exits first")]),
        ]
        return {"title": "Zombie vs orphan: which one exits first decides",
                "height": 350 if wide else 620,
                "intro": "Left: the child exits while the parent lives but never waits — the child becomes a zombie. Right: the parent exits first — the child becomes an orphan and is adopted by init.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 10. Copy-on-write ────────────────────────────────────────────────────────
def cow_scene():
    pages, written = 16, 5
    c = cow(pages, written)

    def build(W):
        wide = W > 400
        els = [
            {"id": "grid", "type": "grid", "x": 20, "y": 70, "rows": 4, "cols": 4, "cell": 34 if wide else 30,
             "values": [[f"p{i}" for i in range(r * 4, r * 4 + 4)] for r in range(4)],
             "highlight": [], "mono": True},
            {"id": "gt", "type": "text", "x": 20, "y": 50, "text": "16 data pages after fork()", "size": 12, "tone": "ink", "weight": "bold"},
            {"id": "chart", "type": "chart", "x": 220 if wide else 20, "y": 240 if wide else 250, "w": 200 if wide else 300,
             "h": 110, "max": pages, "unit": " pages",
             "bars": [{"label": "no COW", "value": pages, "tone": "danger"},
                      {"label": "with COW", "value": 0, "tone": "success"}],
             "label": "pages copied at fork"},
            note_el(W, 390 if wide else 390),
        ]
        def hl(n):
            return [[i // 4, i % 4] for i in range(n)]

        steps = [
            step("fork() without copy-on-write would copy all 16 data pages at once — the red bar. Modern kernels instead mark every page SHARED read-only in both processes and copy the page table only.",
                 [setp("grid", highlight=hl(pages)), setp("note", text="all 16 pages shared (read-only)")]),
        ]
        for i in range(written):
            steps.append(step(
                f"The child writes page p{i}: the write faults (page is read-only), and NOW the kernel copies just that one page — p{i} turns private to the child. Pages written so far: {i + 1}.",
                [setp("grid", highlight=hl(i + 1)), setp("chart", bars=[
                    {"label": "no COW", "value": pages, "tone": "danger"},
                    {"label": "with COW", "value": i + 1, "tone": "warning"}],
                 ), setp("note", text=f"p{i} copied on write ({i + 1} of {pages})")]))
        steps.append(step(
            f"After 5 writes: only {c['copied']} of {c['pages']} pages were copied; {c['shared']} stay shared. fork() is cheap because the child usually execs immediately (exec throws the copy away) or writes little.",
            [setp("chart", bars=[{"label": "no COW", "value": pages, "tone": "danger"},
                                 {"label": "with COW", "value": c["copied"], "tone": "success"}]),
             setp("note", text=f"COW copied {c['copied']}, shared {c['shared']}")]))
        steps.append(step(
            "Summary: fork() + COW copies the page table and NO data pages; each page is copied only when one side writes it. That is why fork is fast enough to run for every shell command.",
            [setp("grid", highlight=hl(written)), setp("note", text="COW: copy only on write")]))
        return {"title": "Copy-on-write: fork copies nothing until someone writes",
                "height": 420 if wide else 420,
                "intro": "After fork(), all 16 data pages are shared read-only. Watch the child write 5 pages: each write copies exactly that one page. The chart compares pages copied with and without COW.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 11. PYQ 2005: parent and child values, same virtual address ─────────────
def pyq2005():
    fv = fork_values(0)

    def build(W):
        wide = W > 400
        rows = [["who", "prints", "value u/x", "address v/y"],
                ["parent", "u, v", str(fv["parent_a"]), "VA of a"],
                ["child", "x, y", str(fv["child_a"]), "same VA"]]
        els = [
            {"id": "tb", "type": "table", "x": 20, "y": 60, "cellW": 140 if wide else 78, "cellH": 26,
             "rows": [rows[0]], "header": True},
            {"id": "par", "type": "box", "x": 20, "y": 220 if wide else 260, "w": 280, "h": 90,
             "label": "parent: a = -5", "tone": "accent", "fill": "accent", "size": 12, "mono": True},
            {"id": "chi", "type": "box", "x": 330 if wide else 20, "y": 220 if wide else 370, "w": 280, "h": 90,
             "label": "child: a = +5", "tone": "muted", "size": 12, "mono": True, "hidden": True},
            {"id": "va", "type": "text", "x": 20, "y": 200 if wide else 240,
             "text": "&a is the SAME virtual address in both processes", "size": 12, "tone": "info"},
            note_el(W, 350 if wide else 500),
        ]
        steps = [
            step("GATE 2005's fragment: if (fork() == 0) { a = a+5; print a, &a; } else { a = a-5; print a, &a; }. Let u,v be the parent's printed pair and x,y the child's. What are the four values?",
                 [setp("tb", rows=rows[:1]), setp("note", text="what are u, v, x, y?")]),
            step("fork() copies the whole address space: the child starts with a = 0 at the SAME virtual address as the parent. Both processes now run the if on their own copy of the return value.",
                 [setp("chi", hidden=False, tone="muted"), setp("note", text="child = copy: a = 0, same &a")]),
            step("The child takes the then-branch (fork returned 0): a = 0 + 5 = 5 in the CHILD's memory → x = 5.",
                 [setp("chi", tone="accent", fill="accent"),
                  setp("tb", rows=rows[:3], highlight=[[2, 2]]),
                  setp("note", text="child: x = 5")]),
            step("The parent takes the else-branch (fork returned the pid): a = 0 − 5 = −5 in the PARENT's memory → u = −5. The child's a is unaffected — the copies are independent.",
                 [setp("par", tone="warning", fill="warning"),
                  setp("tb", rows=rows[:2], highlight=[[1, 2]]),
                  setp("note", text="parent: u = -5")]),
            step("Compare the values: u + 10 = −5 + 10 = 5 = x. So u + 10 = x — NOT u = x + 10 (that would need u = 15).",
                 [setp("note", text="u+10 = x, not u = x+10")]),
            step("Now the addresses: &a is the VIRTUAL address, and the copied layout puts a at the same virtual address in both processes → v = y (the physical pages behind them differ, but %p prints the virtual one).",
                 [setp("va", tone="accent"), setp("tb", rows=rows, highlight=[[1, 3], [2, 3]]),
                  setp("note", text="v = y (same virtual address)")]),
            step("Therefore u + 10 = x AND v = y — option C of GATE 2005. Options A/B (u = x + 10) get the direction of the difference wrong; D (v ≠ y) forgets that fork preserves virtual addresses.",
                 [setp("tb", highlight=[]), setp("note", text="key: C")]),
            step("Summary: after fork, values diverge (child +5, parent −5) but virtual addresses stay identical. The difference here is exactly 10 because 5 − (−5) = 10.",
                 [setp("par", tone="success", fill="success"), setp("chi", tone="success", fill="success"),
                  setp("note", text="answer: C (u+10 = x, v = y)")]),
        ]
        return {"title": "PYQ 2005 walkthrough: u + 10 = x and v = y",
                "height": 380 if wide else 540,
                "intro": "GATE 2005: after fork, the child does a+5 and the parent a−5, both print the value and the address of a. The table fills in u, v, x, y.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 12/13. PYQ tree-count walkthroughs (2008, 2012, IT 2004) ─────────────────
def pyq_tree(n, year, options, answer, note):
    t = tree(n)

    def build(W):
        wide = W > 400
        els, _ = tree_elements(n, W)
        rows = [["option", "claims"]] + [[l, txt] for l, txt in options]
        # Bottom right, under the right subtree: the tree's last level never reaches there.
        els.append({"id": "tb", "type": "table", "x": 380 if wide else 20, "y": 300 if wide else 430,
                    "cellW": 120 if wide else 150, "cellH": 24, "rows": [rows[0]], "header": True})
        els.append(note_el(W, 460 if wide else 600))
        steps = tree_reveal_steps(t, None)
        short = ["1 process"] + [f"{min(2 ** (i + 1), t['total'])} processes" for i in range(n)] + [f"2^{n} − 1 = {t['children']} children"]
        steps = [step(s["caption"], s["patches"] + [setp("note", text=short[min(i, len(short) - 1)])])
                 for i, s in enumerate(steps)]
        steps.append(step(
            f"Count: {t['total']} processes exist, so the number of CHILD processes is {t['total']} − 1 = {t['children']} = 2^{n} − 1. For general n the answer is 2^n − 1 — option {answer}. ({note})",
            [setp("tb", rows=rows, highlight=[[answer_idx(options, answer), 0], [answer_idx(options, answer), 1]]),
             setp("note", text=f"key: {answer} — 2^{n} − 1 = {t['children']}")]))
        return {"title": f"PYQ {year} walkthrough: children of {n} fork() calls",
                "height": 500 if wide else 650,
                "intro": f"GATE {year}: a process runs fork() {n} times in a loop. Watch the tree double each call, then match the count to the options.",
                "elements": els, "steps": steps}

    return responsive(build)


def answer_idx(options, answer):
    for i, (l, _t) in enumerate(options, start=1):
        if l == answer:
            return i
    raise AssertionError(answer)


# ── 14. PYQ 2019: fork only on even i ────────────────────────────────────────
PYQ19_CODE = [
    "int i;",
    "for (i = 0; i < 10; i++)",
    "    if (i % 2 == 0)",
    "        fork();",
]


def pyq2019():
    n, k = 10, 2
    fl = fork_loop_cond(n, k)
    counts, c = [], 1
    for i in range(n):
        if i % k == 0:
            c *= 2
        counts.append(c)

    def build(W):
        wide = W > 400
        els = [code_el(PYQ19_CODE, W, y=40),
               {"id": "chart", "type": "chart", "x": 20, "y": 210 if wide else 200, "w": 600 if wide else 300,
                "h": 120, "max": counts[-1], "unit": "",
                "bars": [{"label": f"i={i}", "value": counts[i], "tone": "accent" if i % 2 == 0 else "muted"}
                         for i in range(n)],
                "label": "processes alive after iteration i"},
               note_el(W, 370 if wide else 350)]
        steps = [step("GATE 2019: for (i = 0; i < 10; i++) if (i % 2 == 0) fork(); — how many children? Each process runs the loop with its own i, so fork happens on the even iterations only: i = 0, 2, 4, 6, 8.",
                     [setp("code", current=1), setp("note", text="forks at i = 0,2,4,6,8 (5 times)")])]
        for i in range(n):
            bars = [{"label": f"i={j}", "value": counts[j],
                     "tone": "accent" if j == i else ("success" if j < i else "muted")} for j in range(n)]
            cap = (f"i = {i} (even): all {counts[i-1] if i else 1} processes fork → count doubles to {counts[i]}."
                   if i % 2 == 0 else
                   f"i = {i} (odd): condition false everywhere → count stays {counts[i]}.")
            steps.append(step(cap, [setp("code", current=3 if i % 2 == 0 else 2),
                                    setp("chart", bars=bars),
                                    setp("note", text=f"after i={i}: {counts[i]} processes")]))
        steps.append(step(
            f"Five doublings: 2^5 = {fl['total']} processes, so children = 2^5 − 1 = {fl['children']} = 31. Answer: 31 (NAT).",
            [setp("code", current=0), setp("note", text="31 children = 2^5 − 1")]))
        return {"title": "PYQ 2019 walkthrough: 10 iterations, forks on even i → 31 children",
                "height": 400 if wide else 380,
                "intro": "GATE 2019 (NAT): the chart tracks live processes after each of the 10 loop iterations. Only even i fork, so the count doubles five times: 1 → 32 processes.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 15. PYQ 2024: while loop with fork, printf, wait ─────────────────────────
PYQ24_CODE = [
    "int x = 3;",
    "while (x > 0) {",
    "    fork();",
    '    printf("hello");',
    "    wait(NULL);",
    "    x--;",
    "}",
]


def pyq2024():
    r = pyq_2024()
    per_iter = [2, 4, 8]

    def build(W):
        wide = W > 400
        els = [code_el(PYQ24_CODE, W, y=40),
               {"id": "chart", "type": "chart", "x": 20, "y": 240 if wide else 250, "w": 300 if wide else 300,
                "h": 110, "max": 8, "unit": "",
                "bars": [{"label": "it1", "value": 0, "tone": "muted"},
                         {"label": "it2", "value": 0, "tone": "muted"},
                         {"label": "it3", "value": 0, "tone": "muted"}],
                "label": "printfs per while-iteration"},
               note_el(W, 390 if wide else 400)]
        steps = [step("GATE 2024-1 (NAT): int x = 3; while (x > 0) { fork(); printf(\"hello\"); wait(NULL); x--; }. EVERY process that exists runs the loop body with its own copy of x — so the print count doubles each iteration.",
                     [setp("code", current=0), setp("note", text="x = 3: three iterations")]),]
        line_seq = [2, 3, 4, 5]  # fork, printf, wait, x--
        for it in range(3):
            for li, ln in enumerate(line_seq):
                bars = [{"label": f"it{j+1}", "value": per_iter[j] if j < it else (per_iter[it] if j == it and ln >= 1 else 0),
                         "tone": "accent" if j == it else ("success" if j < it else "muted")} for j in range(3)]
                who = 2 ** it
                cap = {
                    2: f"Iteration {it+1}, fork(): the {who} process(es) with x = {3-it} each fork → {who*2} processes.",
                    3: f"Iteration {it+1}, printf: ALL {who*2} processes execute it → {who*2} hellos this round (total so far {sum(per_iter[:it+1])}).",
                    4: f"Iteration {it+1}, wait(NULL): each process reaps one child (or gets −1 if it has none). No effect on the count.",
                    5: f"Iteration {it+1}, x--: every process's own copy of x drops to {3-it-1}." + (" Loop ends for all." if it == 2 else ""),
                }[ln]
                steps.append(step(cap, [setp("code", current=ln), setp("chart", bars=bars),
                                        setp("note", text=f"iter {it+1}: {who*2} processes print")]))
        steps.append(step(
            f"Totals: iteration 1 prints 2, iteration 2 prints 4, iteration 3 prints 8 → 2 + 4 + 8 = {len(r['prints'])} = 14 printf executions. Children created: 1 + 2 + 4 = 7. Answer: 14 (NAT).",
            [setp("code", current=0), setp("chart", bars=[
                {"label": "it1", "value": 2, "tone": "success"},
                {"label": "it2", "value": 4, "tone": "success"},
                {"label": "it3", "value": 8, "tone": "success"}]),
             setp("note", text="14 hellos total")]))
        steps.append(step(
            "Trap: printf buffers its output, and fork() copies the buffer — to a pipe you may see extra duplicated lines (24 instead of 14). GATE counts executions of the printf statement: 14. fflush(stdout) after printf keeps the output honest.",
            [setp("note", text="count executions, not flushed bytes: 14")]))
        return {"title": "PYQ 2024-1 walkthrough: while + fork + printf + wait → 14 hellos",
                "height": 420 if wide else 430,
                "intro": "GATE 2024-1 (NAT): while (x > 0) { fork(); printf; wait; x--; }. The chart counts printf executions per iteration: 2, then 4, then 8.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 16. PYQ 2026: fork() == 0 → continue, else break ─────────────────────────
PYQ26_CODE = [
    "int i;",
    "for (i = 0; i < 3; i++) {",
    "    if (fork() == 0)",
    "        continue;",
    "    break;",
    "}",
    'printf("Hello!");',
]


def pyq2026():
    r = pyq_2026()
    fie = fork_if_else(3)

    def build(W):
        wide = W > 400
        els = [code_el(PYQ26_CODE, W, y=40)]
        # chain of 4 printers: right of the code when wide, below it when narrow
        cy = 90 if wide else 250
        xs = [430, 500, 570, 620] if wide else [60, 140, 220, 300]
        for j in range(4):
            els.append({"id": f"c{j}", "type": "node", "cx": xs[j], "cy": cy, "r": 18,
                        "label": f"P{j}", "size": 11, "tone": "muted", "hidden": True})
            els.append({"id": f"ca{j}", "type": "text", "x": xs[j], "y": cy + 28, "text": "prints",
                        "anchor": "middle", "size": 10, "tone": "muted", "hidden": True})
            if j:
                els.append({"id": f"ar{j}", "type": "arrow", "from": f"c{j-1}", "to": f"c{j}", "hidden": True})
        els.append({"id": "cnt", "type": "text", "x": 430 if wide else 20, "y": 150 if wide else 215,
                    "text": "printers so far: 0", "size": 12, "tone": "accent"})
        els.append(note_el(W, 250 if wide else 310))
        steps = [step("GATE 2026-1 (NAT): for (i = 0; i < 3; i++) { if (fork() == 0) continue; break; } printf(\"Hello!\"); — how many printfs? The child continues the loop; the parent breaks out and prints.",
                     [setp("code", current=1), setp("note", text="child continues, parent breaks+prints")])]
        for i in range(3):
            steps.append(step(
                f"i = {i}: the surviving process calls fork(). The CHILD (return 0) takes continue → next iteration. The PARENT (return pid) takes break → straight to the printf.",
                [setp("code", current=2), setp(f"c{i}", hidden=False, tone="accent", fill="accent"),
                 setp(f"ca{i}", hidden=False, tone="ink"),
                 *([setp(f"ar{i}", hidden=False)] if i else []),
                 setp("cnt", text=f"printers so far: {i + 1}"),
                 setp("note", text=f"i={i}: child continues, parent prints")]))
        steps.append(step(
            "After i = 2 the chain's last child increments to i = 3: the condition 3 < 3 fails, so it falls out of the loop and reaches the printf too.",
            [setp("code", current=1), setp("note", text="i=3: loop ends for the last child")]))
        steps.append(step(
            f"Printers: the 3 parents that broke out (P0, P1, P2) plus the final child = {fie['printers']} processes → {len(r['prints'])} printfs. Children created: {r['children']} = 3. Answer: 4 (NAT).",
            [setp("code", current=6), setp("c3", hidden=False, tone="accent", fill="accent"),
             setp("ca3", hidden=False, tone="ink"), setp("ar3", hidden=False),
             setp("cnt", text="printers so far: 4"), setp("note", text="4 printfs = 4")]))
        steps.append(step(
            "Trace the return values: every fork() gives the child 0 (→ continue) and the parent a pid (→ break). So exactly one chain of children survives the loop; everyone else has already printed.",
            [setp("code", current=2), setp("note", text="child: 0 → continue; parent: pid → break")]))
        steps.append(step(
            "Pattern: each iteration one process survives the loop (the chain of children) and one leaves to print. n iterations → n + 1 printers. Here n = 3 → 4.",
            [setp("code", current=0),
             *[setp(f"c{j}", tone="success", fill="success") for j in range(4)],
             setp("note", text="n iterations → n+1 printers = 4")]))
        return {"title": "PYQ 2026-1 walkthrough: fork==0 continue / break → 4 printfs",
                "height": 300 if wide else 350,
                "intro": "GATE 2026-1 (NAT): the loop forks every iteration; the child continues, the parent breaks and prints. The chain on the right shows the 4 processes that reach the printf.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 17. PYQ IT 2004: table of n → children ───────────────────────────────────
def pyq2004():
    rows = [["n", "children = 2^n − 1"]] + [[str(n), str(fork_loop(n)["children"])] for n in range(1, 6)]

    def build(W):
        wide = W > 400
        els = [{"id": "tb", "type": "table", "x": 20, "y": 70, "cellW": 200 if wide else 150, "cellH": 30,
                "rows": [rows[0]], "header": True, "mono": True},
               {"id": "fx", "type": "text", "x": 20, "y": 275 if wide else 275, "text": "", "size": 12, "tone": "accent"},
               note_el(W, 330 if wide else 330)]
        steps = [step("IT 2004: for (i = 1; i <= n; i++) fork(); — the loop runs n times (i = 1..n), exactly like i = 0..n−1, so the same closed form applies. Fill the table of children for n = 1..5.",
                     [setp("fx", text="each iteration doubles the processes"), setp("note", text="n iterations → 2^n processes")]),
                 step("Why doubling: at iteration i, EVERY process that exists runs fork() once — children included. So the count after each iteration is multiplied by 2, whatever the starting count was.",
                     [setp("fx", text="count × 2 every iteration"), setp("note", text="1 → 2 → 4 → 8 → …")])]
        for i in range(1, 6):
            steps.append(step(
                f"n = {i}: {i} iterations, each doubling: 2^{i} = {2**i} processes → children = 2^{i} − 1 = {2**i - 1}.",
                [setp("tb", rows=rows[:i + 1], highlight=[[i, 0], [i, 1]]),
                 setp("note", text=f"n={i} → {2**i - 1} children")]))
        steps.append(step(
            "The closed form is 2^n − 1 for ANY n (whether the loop is i=0..n−1 or i=1..n — same count). Options were n, n(n+1)/2, 2^n − 1, 3^n − 1: the answer is 2^n − 1, option C. n(n+1)/2 would be the count if each iteration forked only once TOTAL (a single process), ignoring that children also loop.",
            [setp("tb", rows=rows, highlight=[]), setp("fx", text="answer: 2^n − 1 (option C)"),
             setp("note", text="key: C")]))
        return {"title": "PYQ IT-2004 walkthrough: children of a 1..n fork loop",
                "height": 350 if wide else 350,
                "intro": "IT 2004: for (i = 1; i <= n; i++) fork(); — the table counts children for n = 1..5 and exposes the closed form.",
                "elements": els, "steps": steps}

    return responsive(build)


SCENES = {
    "os-fork-exec-wait-fork-copy": fork_copy,
    "os-fork-exec-wait-tree": proc_tree,
    "os-fork-exec-wait-loop-count": loop_count,
    "os-fork-exec-wait-cond-loop": cond_loop,
    "os-fork-exec-wait-print-count": print_count,
    "os-fork-exec-wait-exec": exec_scene,
    "os-fork-exec-wait-shell": shell_cycle,
    "os-fork-exec-wait-exit-wait": exit_wait,
    "os-fork-exec-wait-zombie": zombie_orphan,
    "os-fork-exec-wait-cow": cow_scene,
    "os-fork-exec-wait-pyq-2005": pyq2005,
    "os-fork-exec-wait-pyq-2008": lambda: pyq_tree(3, "2008", [("A", "n"), ("B", "2^n − 1"), ("C", "2^n"), ("D", "2^(n+1) − 1")], "B", "GATE 2008 key B"),
    "os-fork-exec-wait-pyq-2012": lambda: pyq_tree(3, "2012", [("A", "3"), ("B", "4"), ("C", "7"), ("D", "8")], "C", "GATE 2012 key C"),
    "os-fork-exec-wait-pyq-2019": pyq2019,
    "os-fork-exec-wait-pyq-2024": pyq2024,
    "os-fork-exec-wait-pyq-2026": pyq2026,
    "os-fork-exec-wait-pyq-2004": pyq2004,
}

if __name__ == "__main__":
    for name, fn in SCENES.items():
        assert name.startswith("os-fork-exec-wait-") and len(name) <= 40, name
        spec = fn()
        n_steps = len(spec["steps"])
        assert 8 <= n_steps <= 25, f"{name}: {n_steps} steps"
        print(save_viz(name, spec), n_steps, "steps")
