"""Scenes for OS Chapter 1, Lesson 2 (kernel, modes and system calls),
generated from oslib_c1_02.

    python3 content/gate-notes/_checks/os/_viz_ch1_l02.py --write   # regenerate
    python3 content/gate-notes/_checks/os/_viz_ch1_l02.py           # check they are current
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from oslib_c1_02 import (KERNEL, USER, INSTRUCTIONS, EVENTS, VECTOR_TABLE,  # noqa: E402
                         LIBC_CALLS, STRUCTURES, syscall_sequence, vector_of,
                         event_kind, mode_switches, mode_switch_cost,
                         context_switch_cost, MODE_SWITCH_OPS, CONTEXT_SWITCH_OPS,
                         signal_flow, run_instruction, mode_name, save_viz, fmt)
from _vizkit import responsive, num  # noqa: E402

PREFIX = "os-kernel-and-system-calls-"
assert all(len(PREFIX + s) <= 40 for s in ["modes", "priv", "trap", "isr", "libc", "mono",
                                           "micro", "t1t2", "pyq97", "pyq99m", "pyq99b",
                                           "pyq01a", "pyq01b", "pyq05", "pyq21", "pyq23"])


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


def N(id, cx, cy, r, label, tone="ink", fill="none", size=13):
    return {"id": id, "type": "node", "cx": cx, "cy": cy, "r": r, "label": label,
            "tone": tone, "fill": fill, "size": size}


def AR(id, frm, to, label=None, tone=None, dashed=False, curve=None):
    e = {"id": id, "type": "arrow", "from": frm, "to": to}
    if label:
        e["label"] = label
    if tone:
        e["tone"] = tone
    if dashed:
        e["dashed"] = True
    if curve is not None:
        e["curve"] = curve
    return e


def TB(id, x, y, cellW, cellH, rows, highlight=None, mono=True):
    e = {"id": id, "type": "table", "x": x, "y": y, "cellW": num(cellW), "cellH": cellH,
         "rows": [list(r) for r in rows], "header": True, "mono": mono}
    if highlight:
        e["highlight"] = highlight
    return e


def CH(id, x, y, w, h, bars, maxv, unit="", label=None):
    e = {"id": id, "type": "chart", "x": x, "y": y, "w": w, "h": h,
         "bars": bars, "max": maxv, "unit": unit}
    if label:
        e["label"] = label
    return e


def CODE(id, x, y, w, lineH, lines, current=-1, marks=None, size=12):
    e = {"id": id, "type": "code", "x": x, "y": y, "w": w, "lineH": lineH,
         "lines": list(lines), "numbers": True, "size": size}
    if current >= 0:
        e["current"] = current
    if marks:
        e["marks"] = marks
    return e


def GT(id, x, y, w, h, t0, t1, bars, cursor=None, label=None):
    e = {"id": id, "type": "gantt", "x": x, "y": y, "w": w, "h": h,
         "t0": num(t0), "t1": num(t1), "bars": bars}
    if cursor is not None:
        e["cursor"] = num(cursor)
    if label:
        e["label"] = label
    return e


def ST(id, x, y, w, cellH, items, cap=4, label=None):
    e = {"id": id, "type": "stack", "x": x, "y": y, "w": w, "cellH": cellH,
         "items": list(items), "cap": cap}
    if label:
        e["label"] = label
    return e


def BITS(id, x, y, bits, cell, labels=None, below=None, highlight=None):
    e = {"id": id, "type": "bits", "x": x, "y": y, "bits": bits, "cell": num(cell)}
    if labels:
        e["labels"] = labels
    if below:
        e["below"] = below
    if highlight:
        e["highlight"] = highlight
    return e


def note_step(caption, note, extra=None, bold=False, tone=None):
    p = [{"id": "note", "set": {"text": note}}]
    if bold or tone:
        p[0]["set"].update({k: v for k, v in (("weight", "bold") if bold else (), ("tone", tone) if tone else ())})
    if extra:
        p += extra
    return {"caption": caption, "patches": p}


# ── 1. Two modes and the mode bit ────────────────────────────────────────────
def modes():
    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        cw = 150 if wide else 130
        els = [
            B("user", m, 60, cw, 90, "user program", "accent", "accent", False, 12 if wide else 11),
            N("cpu", W / 2, 105, 42 if wide else 36, "CPU", "ink", "none", 13),
            B("kern", W - m - cw, 60, cw, 90, "kernel (OS)", "ink", "none", False, 12 if wide else 11),
            AR("a1", "user", "cpu", "runs"),
            AR("a2", "cpu", "kern", "trap", "info", curve=0.2),
            BITS("mb", W / 2 - 15, 190 if wide else 200, "1", 30, labels=["mode bit"], highlight=[0]),
            TB("can", m, 250 if wide else 270, (W - 2 * m) / 3, 26,
               [["mode", "bit", "privileged?"], ["user", "1", "trap"], ["kernel", "0", "execute"]]),
            T("note", W / 2, 380 if wide else 400, "", 13 if wide else 11, anchor="middle"),
        ]
        return {"title": "Dual mode: the mode bit picks who is in charge",
                "height": 410 if wide else 430,
                "intro": "The CPU has one mode bit: 1 means user mode (your program), 0 means kernel mode (the OS). User code runs on the CPU; kernel code runs on the CPU only after a trap.",
                "elements": els, "steps": [
                    {"caption": "A user program is running on the CPU. The mode bit is 1: USER mode. In user mode the CPU executes only non-privileged instructions — arithmetic, loads, jumps.",
                     "patches": [{"id": "mb", "set": {"bits": "1", "highlight": [0], "labels": ["1=user"]}},
                                 {"id": "user", "set": {"tone": "accent", "fill": "accent"}},
                                 {"id": "note", "set": {"text": "user program running, mode bit = 1"}}]},
                    {"caption": "The kernel (operating system) is also code that runs on this CPU — but only with the mode bit 0. Nothing in user mode can set the bit to 0; that is the whole point of the design.",
                     "patches": [{"id": "kern", "set": {"tone": "info", "fill": "info"}},
                                 {"id": "a2", "set": {"tone": "info", "label": "trap"}},
                                 {"id": "note", "set": {"text": "kernel runs only with bit = 0"}}]},
                    {"caption": "The only way from user to kernel is a trap: a system call, an interrupt or an exception switches the bit to 0 and jumps to kernel code. There is no instruction a user program can execute to enter kernel mode directly.",
                     "patches": [{"id": "a2", "set": {"tone": "accent", "label": "trap"}},
                                 {"id": "note", "set": {"text": "trap is the only door into the kernel"}}]},
                    {"caption": "Why two modes at all? Protection. If user code could run privileged instructions (I/O, halt, clearing memory, touching the interrupt table), one buggy or malicious program could damage every other program and the OS itself.",
                     "patches": [{"id": "note", "set": {"text": "dual mode = protection for all processes"}}]},
                    {"caption": "In user mode a privileged instruction does not execute: the hardware raises a trap instead (the instruction is simply refused). Watch: the user program tries an IN (I/O) instruction.",
                     "patches": [{"id": "user", "set": {"label": "user: IN ...", "tone": "danger", "fill": "danger"}},
                                 {"id": "note", "set": {"text": "IN in user mode -> trap, not executed", "tone": "danger"}}]},
                    {"caption": "The trap transfers control to the kernel (bit becomes 0), and the kernel's handler decides what to do — typically it either performs the operation on the process's behalf or kills the process.",
                     "patches": [{"id": "mb", "set": {"bits": "0", "labels": ["0=kernel"]}},
                                 {"id": "kern", "set": {"tone": "warning", "fill": "warning", "label": "kernel ISR"}},
                                 {"id": "note", "set": {"text": "trap taken: bit = 0, kernel handles it"}}]},
                    {"caption": "In kernel mode the same IN instruction executes fine (success). Privileged instructions are allowed only with bit 0.",
                     "patches": [{"id": "kern", "set": {"label": "kernel: IN executes", "tone": "success", "fill": "success"}},
                                 {"id": "note", "set": {"text": "IN in kernel mode executes normally", "tone": "success"}}]},
                    {"caption": "Leaving kernel mode is easy and needs no interrupt: the kernel clears the bit back to 1 on the return path (e.g. return-from-trap). So control flows user -> kernel only by trap, but kernel -> user freely.",
                     "patches": [{"id": "mb", "set": {"bits": "1", "labels": ["1=user"]}},
                                 {"id": "kern", "set": {"tone": "ink", "fill": "none", "label": "kernel (OS)"}},
                                 {"id": "note", "set": {"text": "kernel returns: bit = 1 again, no trap needed"}}]},
                    {"caption": "Recap table: user mode = bit 1, privileged instructions trap; kernel mode = bit 0, they execute. This single bit is the hardware foundation of every protection question in GATE.",
                     "patches": [{"id": "can", "set": {"highlight": [[1, 0], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2]]}},
                                 {"id": "note", "set": {"text": "mode bit: 1=user (trap on privileged), 0=kernel (all allowed)", "weight": "bold", "tone": "success"}}]},
                ]}
    return responsive(build)


# ── 2. Privileged instruction classifier ─────────────────────────────────────
def priv():
    SHORT = {"ADD": "arith", "MOV": "mov", "JMP": "jump", "RDTSC": "clock",
             "IN": "io-in", "OUT": "io-out", "HLT": "halt", "CLI": "cli",
             "STI": "sti", "LIDT": "lidt", "SET_TIMER": "timer",
             "CLR_MEM": "clrmem", "IRET": "iret", "LOAD_PSW": "psw"}
    rows = [["instr", "does", "privileged?", "user mode"]]
    for m, name, p in INSTRUCTIONS:
        rows.append([m, SHORT[m], "yes" if p else "no", "trap" if p else "runs"])

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        cw = (W - 2 * m) / 4
        els = [
            TB("tb", m, 60, cw, 24, [rows[0]]),
            T("note", W / 2, 60 + len(rows) * 24 + 40, "", 13 if wide else 11, anchor="middle"),
        ]
        steps = []
        for i, (mn, name, p) in enumerate(INSTRUCTIONS):
            hl = [[i + 1, c] for c in range(4)]
            verdict = ("PRIVILEGED: in user mode the hardware refuses it and raises a trap — the instruction never executes."
                       if p else "ordinary: runs in user mode like any other instruction.")
            steps.append({"caption": f"{mn} ({name}): {'privileged' if p else 'not privileged'}. {verdict}",
                          "patches": [{"id": "tb", "set": {"rows": [list(r) for r in rows[:i + 2]], "highlight": hl}},
                                      {"id": "note", "set": {"text": f"{mn}: {'trap in user mode' if p else 'ok in user mode'}",
                                                             "tone": "danger" if p else "success"}}]})
        steps.append({"caption": f"All {len(INSTRUCTIONS)} rows in: {sum(1 for _m, _n, p in INSTRUCTIONS if p)} of {len(INSTRUCTIONS)} are privileged. The rule is not 'dangerous-looking' but 'changes machine-wide state': I/O, halt, interrupt mask, timer, memory clear, PSW/mode changes. Clock reads and arithmetic touch only the running program, so they are not privileged.",
                      "patches": [{"id": "tb", "set": {"rows": [list(r) for r in rows], "highlight": [[r, 2] for r in range(1, len(rows)) if rows[r][2] == 'yes']}},
                                  {"id": "note", "set": {"text": "privileged = changes machine-wide state", "weight": "bold"}}]})
        steps.append({"caption": "GATE pattern (1999, 2001): 'a user program tries a privileged instruction' — answer: it causes a trap to the kernel, it is not executed. And a system call exists precisely so user code can ask the kernel to do these things safely.",
                      "patches": [{"id": "note", "set": {"text": "user-mode privileged attempt = trap; system calls are the safe door", "weight": "bold", "tone": "success"}}]})
        return {"title": "Which instructions are privileged?",
                "height": 60 + len(rows) * 24 + 80,
                "intro": f"{len(INSTRUCTIONS)} real instruction classes, classified. Privileged instructions change machine-wide state (I/O, halt, interrupts, timer, memory, mode); they trap in user mode.",
                "elements": els, "steps": steps}
    return responsive(build)


# ── 3. The flagship: one system call, user -> kernel -> user ─────────────────
def trap():
    seq = syscall_sequence("read")
    ulines = ["#include <unistd.h>", "int main(void) {", "    char buf[10];",
              "    read(0, buf, 10);", "    ...", "}"]
    klines = ["vector 128: sys_read", "save PC, PSW on kstack", "dispatch table[nr]",
              "sys_read() { ... }", "iret"]

    def build(W):
        wide = W > 400
        if wide:
            els = [
                T("ul", 20, 40, "user mode", 12, weight="bold"),
                CODE("ucode", 20, 56, 210, 20, ulines, current=0, size=11),
                # The CPU sits midway, with room on both sides for the trap and iret labels.
                N("cpu", 315, 120, 30, "CPU", "ink", "none", 12),
                T("kl", 420, 40, "kernel mode", 12, weight="bold"),
                CODE("kcode", 420, 56, 200, 20, klines, current=-1, size=11),
                AR("a1", "ucode", "cpu"),
                AR("a2", "cpu", "kcode", "trap", "accent", curve=0.25),
                AR("a3", "kcode", "cpu", "iret", "success", curve=-0.25),
                ST("stk", 20, 220, 90, 22, [], cap=4, label="kernel stack"),
                BITS("mb", 300, 190, "1", 30, labels=["mode bit"]),
                TB("seq", 250, 220, 123, 22, [["#", "step", "mode"]]),
                T("note", W / 2, 470, "", 13, anchor="middle"),
            ]
            h = 500
        else:
            els = [
                T("ul", 10, 40, "user mode", 11, weight="bold"),
                CODE("ucode", 10, 56, 150, 20, ulines, current=0, size=9),
                N("cpu", 170, 205, 26, "CPU", "ink", "none", 11),
                T("kl", 180, 40, "kernel mode", 11, weight="bold"),
                CODE("kcode", 180, 56, 150, 20, klines, current=-1, size=9),
                AR("a1", "ucode", "cpu"),
                AR("a2", "cpu", "kcode", "trap", "accent", curve=0.25),
                AR("a3", "kcode", "cpu", "iret", "success", curve=-0.25),
                ST("stk", 10, 300, 80, 22, [], cap=4, label="kernel stack"),
                BITS("mb", 155, 250, "1", 30, labels=["mode bit"]),
                TB("seq", 110, 300, 73, 22, [["#", "step", "mode"]]),
                T("note", W / 2, 530, "", 11, anchor="middle"),
            ]
            h = 560
        seq0 = [["#", "step", "mode"]]
        steps = []
        # step i reveals row i of the sequence table and sets the mode bit
        for i, (s, md) in enumerate(seq):
            short = ["call wrap", "set args", "trap", "save state", "dispatch", "handler", "iret", "resume"]
            patches = [
                {"id": "seq", "set": {"rows": seq0 + [[str(j + 1), short[j], mode_name(seq[j][1])[:4]] for j in range(i + 1)],
                                     "highlight": [[i + 1, c] for c in range(3)]}},
                {"id": "mb", "set": {"bits": str(md), "labels": [f"{md}={mode_name(md)[:6]}"]}},
                {"id": "note", "set": {"text": s[:80]}},
            ]
            if i == 2:
                patches += [{"id": "ucode", "set": {"current": 3}}, {"id": "a2", "set": {"tone": "accent", "label": "trap"}}]
            if i == 3:
                patches += [{"id": "stk", "set": {"items": ["PSW", "PC"]}}, {"id": "kcode", "set": {"current": 1}}, {"id": "cpu", "set": {"tone": "accent", "fill": "accent"}}]
            if i == 4:
                patches += [{"id": "kcode", "set": {"current": 2}}]
            if i == 5:
                patches += [{"id": "kcode", "set": {"current": 3, "tone": "accent", "fill": "accent"}}]
            if i == 6:
                patches += [{"id": "kcode", "set": {"current": 4, "tone": "ink", "fill": "none"}}]
            if i == 7:
                patches += [{"id": "stk", "set": {"items": []}}, {"id": "kcode", "set": {"current": 0}},
                            {"id": "ucode", "set": {"current": 4}}, {"id": "a3", "set": {"tone": "success"}},
                            {"id": "cpu", "set": {"tone": "ink", "fill": "none"}}]
            steps.append({"caption": f"Step {i + 1}/8: {s}. Mode bit is now {md} ({mode_name(md)}).",
                          "patches": patches})
        steps.append({"caption": f"Done: one system call `read` crossed user -> kernel -> user. The mode bit flipped exactly {mode_switches('system call')} times (1->0 on the trap, 0->1 on the return). The hardware saved PC+PSW on the kernel stack during the crossing, so the user program resumes exactly where it stopped.",
                      "patches": [{"id": "note", "set": {"text": "one syscall = 2 mode flips, PC/PSW saved and restored", "weight": "bold", "tone": "success"}}]})
        steps.append({"caption": "Why this design? The user program never touches devices or kernel memory directly — it asks via the trap, and the kernel validates every argument. That is what makes a multi-user system safe: GATE 1999 asks exactly how the trap is invoked (a software interrupt), and GATE 2023 asks which events guarantee the user->kernel switch (system calls and page faults).",
                      "patches": [{"id": "note", "set": {"text": "the trap is the only safe door into the kernel"}}]})
        return {"title": "One system call: user -> kernel -> user",
                "height": h,
                "intro": "Follow read(0, buf, 10) from user code into the kernel and back: 8 steps, the mode bit flips twice, PC and PSW are saved on the kernel stack.",
                "elements": els, "steps": steps}
    return responsive(build)


# ── 4. The interrupt vector table: dispatching every event ───────────────────
def isr():
    KIND_SHORT = {"exception": "exception", "hardware interrupt": "hw irq", "software interrupt": "sw int"}
    rows = [["vector", "source", "kind"]] + [[str(v), name, KIND_SHORT[kind]] for v, name, kind in VECTOR_TABLE]

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        if wide:
            els = [
                TB("vt", m, 60, (W - 2 * m) / 3, 24, [rows[0]]),
                N("ev", m + 60, 300, 30, "event", "warning", "warning", 11),
                N("cpu", m + 200, 300, 32, "CPU", "ink", "none", 12),
                B("hdl", m + 360, 270, 200, 60, "interrupt handler", "muted", "none", False, 12),
                AR("a1", "ev", "cpu", "IRQ / trap"),
                AR("a2", "cpu", "vt", "vector"),
                AR("a3", "vt", "hdl", "jump", "accent"),
                AR("a4", "hdl", "cpu", "iret", "success"),
                ST("stk", W - m - 90, 240, 90, 22, [], cap=4, label="kernel stack"),
                T("note", W / 2, 400, "", 13, anchor="middle"),
            ]
            h = 430
        else:
            els = [
                TB("vt", m, 60, (W - 2 * m) / 3, 24, [rows[0]]),
                N("ev", m + 50, 270, 26, "event", "warning", "warning", 10),
                N("cpu", m + 160, 270, 28, "CPU", "ink", "none", 11),
                B("hdl", W - m - 130, 240, 130, 56, "interrupt handler", "muted", "none", False, 10),
                AR("a1", "ev", "cpu", "IRQ / trap"),
                AR("a2", "cpu", "vt", "vector"),
                AR("a3", "vt", "hdl", "jump", "accent"),
                AR("a4", "hdl", "cpu", "iret", "success"),
                ST("stk", m, 340, 80, 22, [], cap=4, label="kernel stack"),
                T("note", W / 2, 472, "", 11, anchor="middle"),
            ]
            h = 500
        steps = []
        for i, (v, name, kind) in enumerate(VECTOR_TABLE):
            steps.append({"caption": f"Vector {v}: {name} — a {kind}. Whether it comes from a device (IRQ line), the MMU (page fault) or the CPU itself (system-call trap), the hardware does the same thing: read the vector number.",
                          "patches": [{"id": "vt", "set": {"rows": [list(r) for r in rows[:i + 2]], "highlight": [[i + 1, c] for c in range(3)]}},
                                      {"id": "note", "set": {"text": f"vector {v}: {name} ({kind})"}}]})
        steps += [
            {"caption": "When the event fires, the hardware saves the interrupted PC and PSW on the kernel stack and sets the mode bit to 0 — the kernel takes over before the next user instruction runs.",
             "patches": [{"id": "stk", "set": {"items": ["PSW", "PC"]}}, {"id": "ev", "set": {"tone": "accent", "fill": "accent"}},
                         {"id": "note", "set": {"text": "PC+PSW saved, mode bit -> 0 (kernel)"}}]},
            {"caption": "The CPU reads the vector number and jumps to the handler address stored in the vector table (the dispatch). This is why the table is also called the interrupt descriptor table.",
             "patches": [{"id": "a2", "set": {"tone": "accent"}}, {"id": "a3", "set": {"tone": "accent"}},
                         {"id": "hdl", "set": {"tone": "accent", "fill": "accent", "label": "interrupt handler"}},
                         {"id": "note", "set": {"text": "dispatch via vector table"}}]},
            {"caption": "The handler runs in KERNEL mode — it may touch devices, memory management and other processes' state. Every event kind here (interrupt, exception, system call) flips the mode bit exactly twice: in on the event, out on IRET.",
             "patches": [{"id": "note", "set": {"text": f"every event: {mode_switches('system call')} mode flips (in + out)"}}]},
            {"caption": "When the handler finishes it executes IRET (privileged): the hardware pops PC and PSW from the kernel stack, restores the mode bit to 1, and the interrupted user program resumes exactly where it stopped.",
             "patches": [{"id": "stk", "set": {"items": []}}, {"id": "a4", "set": {"tone": "success"}},
                         {"id": "hdl", "set": {"tone": "muted", "fill": "none", "label": "interrupt handler"}},
                         {"id": "ev", "set": {"tone": "success", "fill": "success", "label": "resumed"}},
                         {"id": "note", "set": {"text": "IRET: PC/PSW restored, back to user mode", "weight": "bold", "tone": "success"}}]},
            {"caption": "GATE 2001 asks exactly this: a device, the timer and power failure all interrupt a running process (hardware IRQ lines); the scheduler process does NOT — it is just kernel code that runs after some interrupt, not an interrupt source itself.",
             "patches": [{"id": "note", "set": {"text": "device/timer/power = interrupts; scheduler = not one", "weight": "bold"}}]},
        ]
        return {"title": "The vector table dispatches every trap and interrupt",
                "height": h,
                "intro": "Six events, six vector numbers. Hardware saves PC+PSW, sets kernel mode, jumps via the table; the handler runs in kernel mode; IRET returns.",
                "elements": els, "steps": steps}
    return responsive(build)


# ── 5. The C library wrapper: printf is not a system call ─────────────────────
def libc():
    calls = ["printf", "malloc", "strlen", "exit", "sleep", "getpid"]
    rows = [["libc call", "system call?", "always?"]] + [
        [c, LIBC_CALLS[c][0] or "none", "yes" if LIBC_CALLS[c][1] else "no"] for c in calls]

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        bw = (W - 2 * m - 40) / 3 if wide else W - 2 * m
        if wide:
            els = [
                B("up", m, 50, bw, 46, "user program", "accent", "accent", False, 12),
                B("lib", m, 116, bw, 46, "C library (user mode)", "info", "info", False, 12),
                B("ker", m, 182, bw, 46, "kernel", "muted", "none", False, 12),
                AR("a1", "up", "lib"),
                AR("a2", "lib", "ker", "trap", "accent"),
                dict(CODE("code", 300, 50, 320, 20,
                     ["printf(\"hi\");", "-> format into buffer", "-> if full: write(1,...)", "write = syscall trap", "strlen(s): pure loop", "malloc: brk only if heap grows"],
                     current=-1, size=11), only="wide"),
                TB("tb", m, 250, (W - 2 * m) / 3, 24, [rows[0]]),
                T("note", W / 2, 250 + 8 * 24 + 40, "", 13, anchor="middle"),
            ]
            h = 250 + 8 * 24 + 70
        else:
            els = [
                B("up", m, 50, bw, 40, "user program", "accent", "accent", False, 10),
                B("lib", m, 100, bw, 40, "C library (user mode)", "info", "info", False, 10),
                B("ker", m, 150, bw, 40, "kernel", "muted", "none", False, 10),
                AR("a1", "up", "lib"),
                AR("a2", "lib", "ker", "trap", "accent"),
                dict(CODE("code", 300, 50, 320, 20,
                     ["printf(\"hi\");", "-> format into buffer", "-> if full: write(1,...)", "write = syscall trap", "strlen(s): pure loop", "malloc: brk only if heap grows"],
                     current=-1, size=11), only="wide"),
                TB("tb", m, 220, (W - 2 * m) / 3, 22, [rows[0]]),
                T("note", W / 2, 220 + 8 * 22 + 40, "", 11, anchor="middle"),
            ]
            h = 220 + 8 * 22 + 70
        steps = []
        for i, c in enumerate(calls):
            sc, always = LIBC_CALLS[c]
            steps.append({"caption": f"{c}(): " + (f"always a system call ({sc}) — it cannot be done in user mode." if always else
                          (f"usually NO system call — it is pure user-mode code ({sc or 'none'}), so it does not always trap." if sc is None else
                           f"a system call only when needed ({sc}); on a warm heap/buffer no trap happens, so not always.")),
                          "patches": [{"id": "tb", "set": {"rows": [list(r) for r in rows[:i + 2]], "highlight": [[i + 1, c2] for c2 in range(3)]}},
                                      {"id": "note", "set": {"text": f"{c}: " + (f"calls {sc} " + ("every time" if always else "only sometimes") if sc else "no system call")}}]})
        steps += [
            {"caption": "The layers: user program -> C library -> kernel. The library (libc) runs in USER mode; only when it must cross into the kernel does it execute the trap instruction. That is why 'printf' is not itself a system call — it formats in a user-mode buffer and calls write() only when the buffer flushes.",
             "patches": [{"id": "code", "set": {"current": 0}}, {"id": "note", "set": {"text": "libc runs in user mode; only the trap enters the kernel"}}]},
            {"caption": "So which libc calls ALWAYS invoke a system call in a single-threaded UNIX process? Only those that cannot be satisfied in user mode: exit (ends the process) and sleep (must wait on the kernel timer) — GATE 2021's answer A and C. malloc may reuse free heap blocks and strlen is a pure loop: neither always traps.",
             "patches": [{"id": "tb", "set": {"rows": [list(r) for r in rows], "highlight": [[4, c] for c in range(3)] + [[5, c] for c in range(3)]}},
                         {"id": "note", "set": {"text": "always syscall: exit, sleep (GATE 2021: A, C)", "weight": "bold", "tone": "success"}}]},
            {"caption": "Rule for the exam: a C library function always makes a system call iff there is no way to do its job in user mode. Process control (exit), waiting (sleep), identity (getpid), file I/O (open/read/write/close) — always. Pure computation (strlen, sqrt) or cached (malloc with a warm heap, printf with room in the buffer) — not always.",
             "patches": [{"id": "note", "set": {"text": "always-syscall = cannot be done in user mode", "weight": "bold"}}]},
        ]
        return {"title": "The C library wrapper sits between you and the kernel",
                "height": h,
                "intro": "printf formats in a user-mode buffer and calls write only on flush; malloc calls brk/mmap only when the heap must grow; strlen never traps. Which calls always invoke a system call?",
                "elements": els, "steps": steps}
    return responsive(build)


# ── 6. Monolithic vs layered structures ──────────────────────────────────────
def mono():
    mono_path = STRUCTURES["monolithic"]["path"]
    lay_path = STRUCTURES["layered"]["path"]
    cmp_rows = [["structure", "path", "talk"],
                ["monolithic", f"{len(mono_path)} steps", "direct calls"],
                ["layered", f"{len(lay_path)}+ hops", "next layer"]]

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        if wide:
            lw = (W - 2 * m - 30) / 2
            els = [
                T("l1", m, 40, "monolithic", 13, weight="bold"),
                B("mk", m, 56, lw, 190, "kernel: ALL services", "ink", "none", False, 12),
                B("s1", m + 12, 92, (lw - 40) / 3, 40, "file sys", "muted", "none", False, 10),
                B("s2", m + 16 + (lw - 40) / 3, 92, (lw - 40) / 3, 40, "drivers", "muted", "none", False, 10),
                B("s3", m + 20 + 2 * (lw - 40) / 3, 92, (lw - 40) / 3, 40, "VM/IPC", "muted", "none", False, 10),
                B("s4", m + 12, 146, lw - 24, 40, "scheduler + more", "muted", "none", False, 10),
                B("u1", m, 260, lw, 40, "user program", "accent", "accent", False, 11),
                AR("t1", "u1", "mk", None, "accent", curve=0.2),
                T("l2", m + lw + 30, 40, "layered", 13, weight="bold"),
                B("u2", m + lw + 30, 56, lw, 34, "user app", "accent", "accent", False, 11),
                # The layers leave a gutter on the right; the call runs down it, never through a name.
                B("l4", m + lw + 30, 100, lw - 34, 30, "layer 4: user interface", "muted", "none", False, 10),
                B("l3", m + lw + 30, 140, lw - 34, 30, "layer 3: file system", "muted", "none", False, 10),
                B("l2b", m + lw + 30, 180, lw - 34, 30, "layer 2: memory mgmt", "muted", "none", False, 10),
                B("l0", m + lw + 30, 220, lw, 30, "layer 0: hardware/kernel", "ink", "none", False, 10),
                AR("t2", [m + 2 * lw + 13, 92], [m + 2 * lw + 13, 218], None, "info"),
                TB("cmp", m, 320, (W - 2 * m) / 3, 24, cmp_rows),
                T("note", W / 2, 320 + 4 * 24 + 40, "", 13, anchor="middle"),
            ]
            h = 320 + 4 * 24 + 70
        else:
            els = [
                T("l1", m, 40, "monolithic", 12, weight="bold"),
                B("mk", m, 56, W - 2 * m, 40, "kernel: ALL services", "ink", "none", False, 10),
                B("s1", m + 8, 104, 96, 26, "file sys", "muted", "none", False, 9),
                B("s2", m + 112, 104, 96, 26, "drivers", "muted", "none", False, 9),
                B("s3", m + 216, 104, 96, 26, "VM/IPC", "muted", "none", False, 9),
                B("s4", m + 8, 136, W - 2 * m - 16, 24, "scheduler + more", "muted", "none", False, 9),
                B("u1", m, 172, W - 2 * m, 30, "user program", "accent", "accent", False, 10),
                AR("t1", "u1", "mk", None, "accent", curve=0.2),
                T("l2", m, 224, "layered", 12, weight="bold"),
                B("u2", m, 240, W - 2 * m, 26, "user app", "accent", "accent", False, 10),
                B("l4", m, 274, W - 2 * m - 30, 22, "layer 4: user interface", "muted", "none", False, 9),
                B("l3", m, 302, W - 2 * m - 30, 22, "layer 3: file system", "muted", "none", False, 9),
                B("l2b", m, 330, W - 2 * m - 30, 22, "layer 2: memory mgmt", "muted", "none", False, 9),
                B("l0", m, 358, W - 2 * m, 22, "layer 0: hardware/kernel", "ink", "none", False, 9),
                AR("t2", [W - m - 14, 268], [W - m - 14, 356], None, "info"),
                TB("cmp", m, 396, (W - 2 * m) / 3, 22, cmp_rows),
                T("note", W / 2, 396 + 4 * 22 + 36, "", 11, anchor="middle"),
            ]
            h = 396 + 4 * 22 + 66
        steps = [
            {"caption": "Two classic OS structures side by side. Watch what a system call looks like in each: in the monolithic kernel it is one direct call; in the layered OS it walks down through every layer.",
             "patches": [{"id": "note", "set": {"text": "watch the call path in each structure"}}]},
            {"caption": "Monolithic: the whole OS — file system, drivers, memory management, IPC, scheduler — is one big kernel running in kernel mode. A system call is a direct function call inside that one address space: fastest possible, path length 4 (trap, dispatcher, service, return).",
             "patches": [{"id": "mk", "set": {"tone": "info", "fill": "info"}}, {"id": "s1", "set": {"tone": "info"}}, {"id": "s2", "set": {"tone": "info"}}, {"id": "s3", "set": {"tone": "info"}}, {"id": "s4", "set": {"tone": "info"}},
                         {"id": "note", "set": {"text": "monolithic: one kernel, direct calls, fast"}}]},
            {"caption": "Monolithic cost: every service runs in kernel mode, so one buggy driver can crash or corrupt the whole system, and the kernel is huge and hard to maintain. Early UNIX and MS-DOS were like this; Linux is monolithic in spirit but loads modules (next scene).",
             "patches": [{"id": "note", "set": {"text": "risk: one bad driver crashes everything"}}]},
            {"caption": "Layered: the OS is split into layers; layer i may call only layer i-1. The user app sits on top, the hardware at the bottom. A request passes DOWN through every layer and the answer comes back UP — path length here is 6 hops down and back.",
             "patches": [{"id": "u2", "set": {"tone": "accent", "fill": "accent"}}, {"id": "t2", "set": {"tone": "accent"}},
                         {"id": "note", "set": {"text": "layered: call only to the next lower layer"}}]},
            {"caption": "Layered benefit: clean design — each layer hides the one below and is easy to test in isolation (THE operating system by Dijkstra was built exactly this way). Cost: a request crosses many layers, and layers cannot call upward, which makes some operations awkward.",
             "patches": [{"id": "l4", "set": {"tone": "info"}}, {"id": "l3", "set": {"tone": "info"}}, {"id": "l2b", "set": {"tone": "info"}},
                         {"id": "note", "set": {"text": "clean + testable, but slower and rigid"}}]},
            {"caption": "Compare: monolithic = 4-step direct path, maximum speed, least isolation. Layered = 6-hop path, best structure, less flexible. GATE asks which is which and what a call path costs — count the hops in the diagram.",
             "patches": [{"id": "cmp", "set": {"highlight": [[1, c] for c in range(3)] + [[2, c] for c in range(3)]}},
                         {"id": "note", "set": {"text": f"monolithic path {len(mono_path)} steps vs layered {len(lay_path)}", "weight": "bold", "tone": "success"}}]},
            {"caption": "Recap: monolithic = one kernel address space, direct calls, fastest but least isolated (one bug crashes all). Layered = strict downward-only calls, clean and testable, but every request crosses all layers. GATE names the structures and asks for the path or the rule (a layer may call only the layer directly below).",
             "patches": [{"id": "note", "set": {"text": "monolithic: fast, fragile | layered: clean, slower"}}]},
            {"caption": "Which real systems use which? Early UNIX and MS-DOS were monolithic; THE (Dijkstra) and early MULTICS were layered. Modern systems rarely pick one pure style — the next scene shows the compromises (microkernel, modules, hybrid).",
             "patches": [{"id": "note", "set": {"text": "real systems mix these ideas — see next scene"}}]},
        ]
        return {"title": "Monolithic vs layered kernel structures",
                "height": h,
                "intro": "Monolithic: everything in one kernel, system calls are direct calls. Layered: strict layers, a call passes down layer by layer. Watch the path length differ.",
                "elements": els, "steps": steps}
    return responsive(build)


# ── 7. Microkernel, modules, hybrid ──────────────────────────────────────────
def micro():
    mic = STRUCTURES["microkernel"]
    rows = [["structure", "in kernel", "talk by"],
            ["microkernel", "IPC+sched+VM", "messages"],
            ["modules", "core + modules", "hooks"],
            ["hybrid", "core + servers", "both"]]

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        if wide:
            els = [
                B("mk", m, 60, 200, 160, "", "ink", "none", False, 12),
                B("k1", m + 12, 104, 176, 30, "IPC + scheduling", "muted", "none", False, 10),
                B("k2", m + 12, 142, 176, 30, "low-level VM + ISRs", "muted", "none", False, 10),
                # Servers stand well clear of the kernel so the message and reply labels have room.
                B("srv1", m + 380, 116, 180, 40, "file-system server (user)", "info", "info", False, 10),
                B("srv2", m + 380, 180, 180, 40, "device drivers (user)", "info", "info", False, 10),
                B("u", m + 400, 54, 140, 36, "user app", "accent", "accent", False, 10),
                T("mkl", m, 40, "microkernel", 13, weight="bold"),
                AR("m1", "u", "mk", None),
                AR("m2", "mk", "srv1", "message", "warning", curve=0.18),
                AR("m3", "srv1", "mk", "reply", "warning", curve=0.18),
                AR("m4", "mk", "srv2", None, "warning"),
                TB("tb", m, 240, (W - 2 * m) / 3, 24, [rows[0]]),
                T("note", W / 2, 240 + 5 * 24 + 40, "", 13, anchor="middle"),
            ]
            h = 240 + 5 * 24 + 70
        else:
            els = [
                B("mk", m, 56, 150, 96, "", "ink", "none", False, 10),
                B("k1", m + 8, 86, 134, 26, "IPC + scheduling", "muted", "none", False, 9),
                B("k2", m + 8, 118, 134, 26, "low-level VM + ISRs", "muted", "none", False, 9),
                # Servers below the kernel, the user app beside it.
                B("srv1", m, 216, 150, 40, "file-system server (user)", "info", "info", False, 9),
                B("srv2", 180, 216, 150, 40, "device drivers (user)", "info", "info", False, 9),
                B("u", 180, 56, 150, 34, "user app", "accent", "accent", False, 9),
                T("mkl", m, 40, "microkernel", 12, weight="bold"),
                AR("m1", "u", "mk", None),
                AR("m2", "mk", "srv1", "message", "warning", curve=0.18),
                AR("m3", "srv1", "mk", "reply", "warning", curve=0.18),
                AR("m4", "mk", "srv2", None, "warning"),
                TB("tb", m, 280, (W - 2 * m) / 3, 22, [rows[0]]),
                T("note", W / 2, 280 + 5 * 22 + 40, "", 11, anchor="middle"),
            ]
            h = 280 + 5 * 22 + 70
        steps = [
            {"caption": "The opposite extreme of the monolithic kernel. Watch what stays inside the kernel (very little) and what moves out to user-space servers — and how they talk (messages, not calls).",
             "patches": [{"id": "note", "set": {"text": "watch what stays in the kernel"}}]},
            {"caption": "Microkernel: the kernel keeps only what MUST be privileged — inter-process communication, scheduling, low-level memory management and interrupt handling. Everything else runs as ordinary user-space processes.",
             "patches": [{"id": "mk", "set": {"tone": "info", "fill": "info"}}, {"id": "k1", "set": {"tone": "info"}}, {"id": "k2", "set": {"tone": "info"}},
                         {"id": "note", "set": {"text": "microkernel core = IPC, sched, low-level VM, ISRs"}}]},
            {"caption": "The file system, device drivers and more run as user-space SERVERS. A system call traps into the microkernel, which forwards the request as a MESSAGE to the right server and relays the reply — path length 5, and every hop is a message, not a call.",
             "patches": [{"id": "u", "set": {"tone": "accent", "fill": "accent"}}, {"id": "m1", "set": {"tone": "accent"}},
                         {"id": "note", "set": {"text": "syscall path: trap -> kernel -> msg -> server -> msg back"}}]},
            {"caption": "Microkernel benefit: reliability — if the file-server crashes, only it dies and the kernel restarts it; the rest of the system is untouched. MINIX, QNX and Mach are built this way. Cost: every service is a message round trip, so it is slower than a direct call.",
             "patches": [{"id": "m2", "set": {"tone": "warning"}}, {"id": "m3", "set": {"tone": "warning"}}, {"id": "m4", "set": {"tone": "warning"}},
                         {"id": "note", "set": {"text": "reliable but slower: message passing per service"}}]},
            {"caption": "Modules: keep the monolithic core but let drivers and services be LOADED and unloaded at runtime as kernel modules, registered through hook interfaces (Linux LKMs). They still run in kernel mode — dynamic, but a bug still crashes all.",
             "patches": [{"id": "tb", "set": {"rows": [list(r) for r in rows[:3]], "highlight": [[2, c] for c in range(3)]}},
                         {"id": "note", "set": {"text": "modules: dynamic, but still kernel mode"}}]},
            {"caption": "Hybrid: a monolithic core for the performance-critical services plus microkernel-style servers where reliability pays — macOS (XNU) and Windows NT are hybrids. Modern Linux is best described as a hybrid too: monolithic core + loadable modules.",
             "patches": [{"id": "tb", "set": {"rows": [list(r) for r in rows], "highlight": [[1, c] for c in range(3)] + [[3, c] for c in range(3)] + [[4, c] for c in range(3)]}},
                         {"id": "note", "set": {"text": "hybrid = monolithic core + user-space servers (macOS, Windows)", "weight": "bold", "tone": "success"}}]},
            {"caption": "Recap of the trade-off: microkernel moves everything possible to user space and pays with message-passing delay; modules keep everything in kernel mode and pay with fragility but gain dynamism; hybrid picks per service. GATE asks which services must stay in the kernel (IPC, scheduling, low-level VM, interrupt handling) and which can be servers (file system, drivers).",
             "patches": [{"id": "note", "set": {"text": "kernel keeps: IPC, sched, low-level VM, ISRs"}}]},
            {"caption": "Examples to remember: MINIX/QNX/Mach = microkernel; Linux LKMs/Solaris = modules; macOS XNU and Windows NT = hybrid; Linux overall = hybrid (monolithic core + modules). If a GATE option says 'the file system always runs in kernel mode', that is true for monolithic/hybrid Linux but FALSE for a pure microkernel — read the structure named in the question.",
             "patches": [{"id": "note", "set": {"text": "read the structure named in the question", "weight": "bold", "tone": "success"}}]},
        ]
        return {"title": "Microkernel, modules and hybrid structures",
                "height": h,
                "intro": "Microkernel: only IPC/scheduling/VM/ISRs stay in the kernel; file system and drivers are user-space servers reached by messages. Then modules and the hybrid compromise.",
                "elements": els, "steps": steps}
    return responsive(build)


# ── 8. Mode switch vs context switch (GATE 2011) ─────────────────────────────
def t1t2():
    t1, t2 = mode_switch_cost(), context_switch_cost()
    MS_SHORT = ["save PC+PSW", "set mode bit", "jump via vector", "restore"]
    CS_SHORT = ["save regs+PC+PSW", "save mem-map", "record accounting", "run scheduler",
                "update queues", "load new PCB", "switch addr space", "jump to new proc"]

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        els = [
            CH("ch", m, 60, W - 2 * m, 130,
               [{"label": "t1 mode switch", "value": 0, "tone": "success"},
                {"label": "t2 context switch", "value": 0, "tone": "accent"}],
               t2 + 2, " ops", "what each switch must do"),
            TB("ops", m, 220, (W - 2 * m) / 2 if wide else (W - 2 * m) / 2, 22,
               [["t1 mode switch", "t2 context switch"]] +
               [[MS_SHORT[i] if i < len(MS_SHORT) else "", CS_SHORT[i] if i < len(CS_SHORT) else ""] for i in range(len(CS_SHORT))]),
            T("note", W / 2, 220 + (len(CONTEXT_SWITCH_OPS) + 1) * 22 + 40, "", 13 if wide else 11, anchor="middle"),
        ]
        h = 220 + (len(CONTEXT_SWITCH_OPS) + 1) * 22 + 70
        steps = [
            {"caption": "GATE 2011 sets up two times: t1 = switching between user and kernel MODES, t2 = switching between two PROCESSES (context switch). The question: which is bigger? Watch what each one must save.",
             "patches": [{"id": "note", "set": {"text": "t1 = mode switch, t2 = context switch"}}]},
            {"caption": "A mode switch only saves the CPU's tiny privileged state — PC, PSW and the mode bit — and jumps through the interrupt vector: 4 small operations. No process state is touched; the same process continues afterwards.",
             "patches": [{"id": "ops", "set": {"rows": [["t1 mode switch", "t2 context switch"]] + [[MS_SHORT[i] if i < len(MS_SHORT) else "", CS_SHORT[i] if i < len(CS_SHORT) else ""] for i in range(len(CS_SHORT))], "highlight": [[i + 1, 0] for i in range(len(MODE_SWITCH_OPS))]}},
                         {"id": "ch", "set": {"bars": [{"label": "t1 mode switch", "value": t1, "tone": "success"}, {"label": "t2 context switch", "value": 0, "tone": "accent"}]}},
                         {"id": "note", "set": {"text": f"mode switch: {t1} ops (PC, PSW, mode bit, vector jump)"}}]},
            {"caption": f"A context switch must save the WHOLE process state into its PCB — {t2} operations in the right column: all registers, PC, PSW, memory-map state, accounting...",
             "patches": [{"id": "ch", "set": {"bars": [{"label": "t1 mode switch", "value": t1, "tone": "success"}, {"label": "t2 context switch", "value": t2, "tone": "accent"}]}},
                         {"id": "ops", "set": {"highlight": [[i + 1, 1] for i in range(4)]}},
                         {"id": "note", "set": {"text": f"context switch starts: {t2} ops total"}}]},
            {"caption": "...then the scheduler runs and picks the next process, kernel queues are updated, and the new PCB is loaded: registers, PC, PSW, memory state, address space (ASID/TLB). Only then does the new process run in user mode.",
             "patches": [{"id": "ops", "set": {"highlight": [[i + 1, 1] for i in range(4, len(CONTEXT_SWITCH_OPS))]}},
                         {"id": "note", "set": {"text": "scheduler + PCB load finish the switch"}}]},
            {"caption": f"Every context switch includes two mode switches inside it (kernel in, user out), but adds the full PCB save/load and the scheduler's decision. So t1 < t2, always — GATE 2011's answer C. The mode bit flips in a mode switch, but no process change happens.",
             "patches": [{"id": "note", "set": {"text": "t1 < t2 always (GATE 2011: option C)", "weight": "bold", "tone": "success"}}]},
            {"caption": "Counting for exams, step by step: a plain system call = 2 mode switches (user->kernel on the trap, kernel->user on return), 0 context switches. Total mode flips: 2.",
             "patches": [{"id": "note", "set": {"text": "plain syscall: 2 mode flips, 0 context switches"}}]},
            {"caption": "A timer interrupt that makes the scheduler pick another process = 2 mode switches (in on the IRQ, out on IRET) PLUS 1 context switch (PCB save of the old, PCB load of the new). A device interrupt for another process = 2 mode flips, 0 context switches. Count them separately — that is the whole question.",
             "patches": [{"id": "note", "set": {"text": "timer reschedule: 2 mode + 1 context switch", "weight": "bold"}}]},
            {"caption": f"Summary with the numbers: t1 does {t1} small operations, t2 does {t2} — so t1 < t2 (GATE 2011 answer C). A system call costs 2 mode flips and no context switch; only a scheduling decision on top of an interrupt adds the context switch. Mode switches are cheap; context switches are the expensive ones.",
             "patches": [{"id": "ch", "set": {"bars": [{"label": "t1 mode switch", "value": t1, "tone": "success"}, {"label": "t2 context switch", "value": t2, "tone": "danger"}]}},
                         {"id": "note", "set": {"text": f"t1={t1} ops < t2={t2} ops — mode switch is cheaper", "weight": "bold", "tone": "success"}}]},
        ]
        return {"title": "Mode switch (t1) vs context switch (t2)",
                "height": h,
                "intro": f"GATE 2011's comparison. A mode switch does {t1} small operations (PC, PSW, mode bit); a context switch does {t2} (full PCB save, scheduler, new PCB load).",
                "elements": els, "steps": steps}
    return responsive(build)


# ── generic PYQ walkthrough: options table filling with verdicts ─────────────
def pyq_walk(title, intro, options, caps, notes, final_cap, final_note, extra_els=None, extra_steps=None):
    """options: [(letter, text, verdict_bool)]. One step per option reveals its
    row with the verdict; a final step gives the answer. extra_els: extra
    elements placed above the table (e.g. a small flow)."""
    rows = [["opt", "statement", "verdict"]] + [[l, t, ""] for l, t, _v in options]

    # A phone fits a long statement on two lines in taller rows.
    long_text = max(len(t) for _l, t, _v in options) > 24

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        ty = 60 + (180 if extra_els else 0)  # table y when extras exist
        ch = 46 if (long_text and not wide) else 24
        els = list(extra_els(W, wide)) if extra_els else []
        tb = TB("tb", m, ty, (W - 2 * m) / 3, ch, [rows[0]])
        # A narrow option column, a wide statement column (the table fills W - 2m).
        tb["colW"] = [70, 380, 150] if wide else [42, 198, 80]
        els += [
            tb,
            T("note", W / 2, ty + (len(rows) + 1) * ch + 40, "", 13 if wide else 11, anchor="middle"),
        ]
        steps = [{"caption": "Read the question carefully, then watch each option get a verdict one by one. The trap in most of these is an absolute word ('always', 'never', 'only') — check it against the mechanism.",
                  "patches": [{"id": "tb", "set": {"highlight": [[0, c] for c in range(3)]}},
                              {"id": "note", "set": {"text": "evaluate every option against the mechanism"}}]}]
        for i, (l, t, v) in enumerate(options):
            rows[i + 1][2] = "yes" if v else "no"
            steps.append({"caption": caps[i],
                          "patches": [{"id": "tb", "set": {"rows": [list(r) for r in rows[:i + 2]],
                                                           "highlight": [[i + 1, c] for c in range(3)]}},
                                      {"id": "note", "set": {"text": notes[i],
                                                             "tone": "success" if v else "danger"}}]})
        steps.append({"caption": "Crossing out: the false options fail for the reason just given — usually an 'always/never' that the mechanism does not support. Only the options whose mechanism is unconditional survive.",
                      "patches": [{"id": "tb", "set": {"rows": [list(r) for r in rows],
                                                       "highlight": [[i + 1, 2] for i in range(len(options)) if not options[i][2]]}},
                                  {"id": "note", "set": {"text": "false options crossed out (verdict column)", "tone": "danger"}}]})
        steps.append({"caption": final_cap,
                      "patches": [{"id": "tb", "set": {"rows": [list(r) for r in rows],
                                                       "highlight": [[i + 1, c] for c in range(3) for i in range(len(options)) if options[i][2]]}},
                                  {"id": "note", "set": {"text": final_note, "weight": "bold", "tone": "success"}}]})
        steps.append({"caption": "GATE tip: for mode/kernel questions, always ask two things — does the event transfer control to the kernel (a trap/interrupt), and does it change WHICH process runs (a context switch)? Most wrong options confuse the two.",
                      "patches": [{"id": "note", "set": {"text": "trap vs context switch — keep them apart"}}]})
        if extra_steps:
            steps += extra_steps
        h = ty + (len(rows) + 1) * ch + 70
        return {"title": title, "height": h, "intro": intro, "elements": els, "steps": steps}
    return responsive(build)


def flow_sig(W, wide):
    """Ctrl-C -> keyboard IRQ -> kernel posts signal -> user-mode handler."""
    m = 20 if wide else 10
    y = 56
    return [
        N("kb", m + 45, y, 24, "key", "warning", "warning", 10),
        N("cpu", m + 150, y, 26, "CPU", "ink", "none", 11),
        B("ker", m + 240 if wide else 190, y - 24, 130 if wide else 130, 48, "kernel", "muted", "none", False, 10),
        B("hdl", m + 240 if wide else 190, y + 40, 130, 44, "handler", "success", "none", False, 10),
        AR("f1", "kb", "cpu", "IRQ1"),
        AR("f2", "cpu", "ker", "vec 33"),
        AR("f3", "ker", "hdl", "signal"),
        T("fl", m + 240 if wide else 190, y + 108, "handler runs in USER mode", 11 if wide else 10, tone="success", weight="bold"),
    ]


# ── 9. PYQ 1997: what the OS does on an interrupt ────────────────────────────
def pyq97():
    options = [
        ("A", "ignores the interrupt", False),
        ("B", "always blocks + schedules", False),
        ("C", "always resumes it after", False),
        ("D", "may block + schedule another", True),
    ]
    caps = [
        "Option A: ignoring is wrong — the hardware forced the CPU into the kernel precisely so the event gets handled; an ISR always runs first.",
        "Option B: 'always blocks' is too strong. A quick device interrupt (e.g. a keypress) may just be recorded and the same process resumed — blocking is a decision, not a rule.",
        "Option C: 'always resumes' is also too strong. A timer interrupt or an I/O-completion may make the kernel block the process or run the scheduler — resuming is a decision too.",
        "Option D: 'may change to blocked and schedule another' — correct. After the ISR, the OS decides: resume the interrupted process, or block it / pick another. GATE 1997 answer: D.",
    ]
    notes = ["A: false — ISR always runs", "B: false — 'always' too strong", "C: false — 'always' too strong", "D: TRUE — answer D"]
    return pyq_walk("PYQ 1997: when an interrupt occurs, an OS ...",
                    "GATE 1997: after the hardware has handed control to the kernel, what may the OS do about the interrupted process? Evaluate each option.",
                    options, caps, notes,
                    "Answer D. An interrupt transfers control to the kernel (mode bit -> 0, PC/PSW saved); what happens to the process afterwards is the OS's choice — it may block it and schedule another, or resume it.",
                    "answer: D — 'may' is the operative word")


# ── 10. PYQ 1999-a-9: abstractions and the hardware they abstract ─────────────
def pyq99m():
    pairs = [("A. Thread", "3. CPU"), ("B. Virtual address space", "2. Memory"),
             ("C. File system", "4. Disk"), ("D. Signal", "1. Interrupt")]
    options = [
        ("A", "A-2, B-4, C-3, D-1", False),
        ("B", "A-1, B-2, C-3, D-4", False),
        ("C", "A-3, B-2, C-4, D-1", True),
        ("D", "A-4, B-1, C-2, D-3", False),
    ]
    caps = [
        "A thread is the OS's abstraction of the CPU: it is a sequence of instructions the processor executes. So A pairs with 3, not 2 — option A and B both get this wrong.",
        "A virtual address space is the abstraction of MEMORY: each process gets its own private address range, backed by physical memory and the MMU. So B pairs with 2.",
        "A file system is the abstraction of the DISK: files are byte sequences the OS stores on and reads from disk blocks. So C pairs with 4.",
        "A signal is the OS's abstraction of an INTERRUPT: Ctrl-C raises a hardware interrupt, the kernel converts it into a signal delivered to the process. So D pairs with 1 — option C is the only one with all four right.",
    ]
    notes = ["A wrong: thread is not memory", "B wrong: signal is not disk", "C TRUE: A-3 B-2 C-4 D-1", "D wrong: all four mismatched"]

    def extras(W, wide):
        m = 20 if wide else 10
        els = []
        yy = 56
        for i, (a, b) in enumerate(pairs):
            els.append(T(f"p{i}", m, yy + i * 26, "", 12 if wide else 11))
        els.append(T("pl", m, yy - 20, "correct matching:", 12 if wide else 11, weight="bold"))
        return els

    def extra_steps():
        return [
            {"caption": "The four correct pairs: Thread -> CPU (3), virtual address space -> Memory (2), file system -> Disk (4), signal -> Interrupt (1). The OS exists to turn raw hardware into clean abstractions.",
             "patches": [{"id": f"p{i}", "set": {"text": f"{a}  ->  {b}", "tone": "success", "weight": "bold"}} for i, (a, b) in enumerate(pairs)] +
                        [{"id": "note", "set": {"text": "A-3, B-2, C-4, D-1 = option C", "weight": "bold", "tone": "success"}}]},
        ]
    return pyq_walk("PYQ 1999: match OS abstractions to hardware",
                    "GATE 1999 (matching): thread, virtual address space, file system, signal — which hardware does each abstract? Evaluate the four option sets.",
                    options, caps, notes,
                    "Answer C (A-3, B-2, C-4, D-1): the CPU schedules threads, memory backs virtual address spaces, the disk stores files, and interrupts become signals.",
                    "answer: C", extra_els=extras, extra_steps=extra_steps())


# ── 11. PYQ 1999-a-35: hardware a multi-user OS cannot do without ────────────
def pyq99b():
    options = [
        ("A", "Address translation", True),
        ("B", "DMA for disk transfer", False),
        ("C", "two CPU modes (priv + non-priv)", True),
        ("D", "Demand paging", False),
    ]
    caps = [
        "Address translation (MMU): REQUIRED. Without it, two users' processes could read and overwrite each other's memory — protection is impossible.",
        "DMA for disk transfer: not required for multi-user operation. DMA is a performance feature; programmed I/O works too, just slower.",
        "Dual mode: REQUIRED. Without a privileged/non-privileged split, any user program could execute I/O, halt the CPU or clear memory — no isolation between users.",
        "Demand paging: NOT required. A multi-user OS can run with swapping or even no virtual memory; paging on demand is a memory-management policy, not a protection primitive. GATE 1999 answer: A and C.",
    ]
    notes = ["A: required (memory protection)", "B: not required (performance only)", "C: required (mode protection)", "D: not required (policy, not protection)"]
    return pyq_walk("PYQ 1999: what hardware must a multi-user OS have?",
                    "GATE 1999 (MSQ): a multi-user, multi-processing OS cannot be implemented on hardware without which of these? The test: protection vs performance.",
                    options, caps, notes,
                    "Answer A, C. Multi-user protection needs address translation (isolation of memory) and dual mode (isolation of privileged instructions). DMA and demand paging are conveniences, not requirements.",
                    "answer: A, C")


# ── 12. PYQ 2001-a-12: why a processor needs a software interrupt ─────────────
def pyq01a():
    options = [
        ("A", "test the interrupt system", False),
        ("B", "implement co-routines", False),
        ("C", "get services needing privileged ops", True),
        ("D", "return from a subroutine", False),
    ]
    caps = [
        "Testing the interrupt system does not need a software interrupt — hardware interrupts already exercise it.",
        "Co-routines are a user-level construct (two stacks in one program); they need no kernel involvement and no software interrupt.",
        "Correct: user code cannot execute privileged instructions itself (they trap), so it executes a software-interrupt instruction to ask the kernel for the service — that is exactly what a system call is. GATE 2001 answer: C.",
        "Returning from a subroutine is an ordinary user-mode instruction (ret); it never touches the kernel.",
    ]
    notes = ["A: no", "B: no — user-level only", "C: TRUE — system services via trap", "D: no — plain ret"]
    return pyq_walk("PYQ 2001: a processor needs software interrupt to ...",
                    "GATE 2001: the one fundamental reason user-mode code needs the software-interrupt (trap) mechanism.",
                    options, caps, notes,
                    "Answer C: the software interrupt is the door through which user code obtains kernel services that require privileged instructions.",
                    "answer: C")


# ── 13. PYQ 2001-a-13: dropping from privileged to non-privileged mode ───────
def pyq01b():
    options = [
        ("A", "a hardware interrupt", False),
        ("B", "a software interrupt", False),
        ("C", "a privileged, non-interrupting instr", False),
        ("D", "a non-privileged non-interrupting one", True),
    ]
    caps = [
        "A hardware interrupt goes the OTHER way: it sets the mode bit to kernel (privileged). It can never drop the CPU into user mode.",
        "A software interrupt (trap) also enters kernel mode — system calls use it to go user -> kernel, not back.",
        "No privileged instruction is needed to LEAVE kernel mode. The kernel returns to user mode on its ordinary return path, restoring the saved PSW whose mode bit is 1.",
        "Correct (GATE 2001 answer D): the privileged -> non-privileged change needs no interrupt at all — a non-privileged instruction on the kernel's return path does it, because the kernel is allowed to lower its own privileges. Only entering kernel mode requires a trap.",
    ]
    notes = ["A: wrong direction", "B: wrong direction", "C: not needed", "D: TRUE — no trap needed to drop privileges"]
    return pyq_walk("PYQ 2001: privileged -> non-privileged mode change",
                    "GATE 2001: how does the CPU go from privileged mode back to non-privileged? Note the asymmetry: entering kernel mode needs a trap; leaving it does not.",
                    options, caps, notes,
                    "Answer D. Traps and interrupts only ever raise privilege (user -> kernel). Dropping back is done by the kernel itself on the return path, with no interrupt — so a non-privileged instruction suffices.",
                    "answer: D")


# ── 14. PYQ IT-2005: the mode of a signal handler ────────────────────────────
def pyq05():
    options = [
        ("A", "kernel mode", False),
        ("B", "super user mode", False),
        ("C", "privileged mode", False),
        ("D", "user mode", True),
    ]
    caps = [
        "Kernel mode is where the ISR runs — but the handler the user installed is not the ISR. The kernel only delivers the signal; it does not run the user's code.",
        "'Super user' is a user-id concept (root), not a CPU mode — the mode bit has only two values. A normal process, even root's, runs its handlers in user mode.",
        "Privileged mode is kernel mode under another name; same argument as A.",
        "Correct (IT 2005 answer D): the handler is ordinary user code. The kernel sets up the user stack, points the PC at the handler and returns to USER mode; the handler runs there and cannot execute privileged instructions.",
    ]
    notes = ["A: ISR yes, handler no", "B: not a CPU mode", "C: same as kernel", "D: TRUE — handler is user code"]
    return pyq_walk("PYQ IT-2005: a Ctrl-C signal handler runs in which mode?",
                    "IT 2005: a user process traps Ctrl-C with its own handler that saves files before exiting. The keyboard interrupt goes to the kernel — but in which mode does the HANDLER execute?",
                    options, caps, notes,
                    "Answer D: user mode. Delivery is a kernel job (interrupt + post signal), execution of the handler is the process's own user-mode code.",
                    "answer: D", extra_els=flow_sig)


# ── 15. PYQ 2021: which libc calls always invoke a system call ───────────────
def pyq21():
    options = [
        ("A", "exit", True),
        ("B", "malloc", False),
        ("C", "sleep", True),
        ("D", "strlen", False),
    ]
    caps = [
        "exit() must end the process — only the kernel can do that, so it always traps (exit_group).",
        "malloc() usually just carves a block out of the existing heap in user memory; it calls brk/mmap only when the heap must grow. Not always a system call.",
        "sleep() must wait on the kernel's timer — no user-mode code can park the process, so it always traps (nanosleep).",
        "strlen() is a pure user-mode loop over memory. It never traps. GATE 2021 answer: A and C.",
    ]
    notes = ["A: always (exit_group)", "B: only if heap grows", "C: always (nanosleep)", "D: never — pure loop"]
    return pyq_walk("PYQ 2021: which C library calls ALWAYS invoke a system call?",
                    "GATE 2021 (MSQ), single-threaded UNIX/Linux process: exit, malloc, sleep, strlen. Test each: can it be done entirely in user mode?",
                    options, caps, notes,
                    "Answer A, C: exit and sleep cannot be done in user mode, so they always trap. malloc (warm heap) and strlen (pure loop) do not.",
                    "answer: A, C")


# ── 16. PYQ 2023: what guarantees a user -> kernel mode transition ────────────
def pyq23():
    options = [
        ("A", "Function call", False),
        ("B", "malloc call", False),
        ("C", "Page fault", True),
        ("D", "System call", True),
    ]
    caps = [
        "An ordinary function call just jumps within the same user-mode code — the mode bit never changes.",
        "malloc usually runs in user mode (heap bookkeeping); it traps only sometimes, so it does not GUARANTEE a transition.",
        "A page fault is raised by the MMU itself and handled by the kernel — it always switches to kernel mode. Correct.",
        "A system call is a trap instruction: it always switches to kernel mode. Correct. GATE 2023 answer: C, D.",
    ]
    notes = ["A: stays in user mode", "B: only sometimes", "C: always (MMU trap)", "D: always (syscall trap)"]
    return pyq_walk("PYQ 2023: which options GUARANTEE user -> kernel mode?",
                    "GATE 2023 (MSQ): a function call, a malloc call, a page fault, a system call — which always force the CPU into kernel mode?",
                    options, caps, notes,
                    "Answer C, D: page faults and system calls are traps raised into the kernel by hardware design. Function calls and (usually) malloc stay in user mode.",
                    "answer: C, D")


SCENES = {
    "os-kernel-and-system-calls-modes": modes,
    "os-kernel-and-system-calls-priv": priv,
    "os-kernel-and-system-calls-trap": trap,
    "os-kernel-and-system-calls-isr": isr,
    "os-kernel-and-system-calls-libc": libc,
    "os-kernel-and-system-calls-mono": mono,
    "os-kernel-and-system-calls-micro": micro,
    "os-kernel-and-system-calls-t1t2": t1t2,
    "os-kernel-and-system-calls-pyq97": pyq97,
    "os-kernel-and-system-calls-pyq99m": pyq99m,
    "os-kernel-and-system-calls-pyq99b": pyq99b,
    "os-kernel-and-system-calls-pyq01a": pyq01a,
    "os-kernel-and-system-calls-pyq01b": pyq01b,
    "os-kernel-and-system-calls-pyq05": pyq05,
    "os-kernel-and-system-calls-pyq21": pyq21,
    "os-kernel-and-system-calls-pyq23": pyq23,
}

if __name__ == "__main__":
    for name, fn in SCENES.items():
        print(save_viz(name, fn()))
