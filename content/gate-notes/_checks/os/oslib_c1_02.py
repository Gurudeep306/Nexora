"""Reference library for OS Chapter 1, Lesson 2: the kernel, modes and system
calls (lesson id `os-structure`).

Everything the lesson and its scenes compute goes through this module: the
mode bit, privileged-instruction checking, the step sequence of a system call
(trap) and of an interrupt, event classification, mode-switch vs context-switch
costs, the C library wrapper map, OS structures (monolithic, layered,
microkernel, modules, hybrid), signal delivery, and the small POSIX C programs
the check compiles with gcc and re-runs.

    python3 content/gate-notes/_checks/os/ch1_l02_kernel-and-system-calls.py
"""
import json
import pathlib
import sys
import sys as _sys, pathlib as _pl
_sys.path.insert(0, str(_pl.Path(__file__).resolve().parent.parent))
from _tidy import tidy  # noqa: E402  (float noise out of figure JSON)

ROOT = pathlib.Path(__file__).resolve().parents[4]
VIZ = ROOT / "content" / "gate-notes" / "os" / "viz"

# ── The mode bit ─────────────────────────────────────────────────────────────
# Convention (Silberschatz 10e): the mode bit is 0 in kernel mode and 1 in
# user mode. The hardware lets KERNEL code clear it (back to user); only a
# privileged instruction executed in kernel mode can set/clear it, so user
# code can never enter kernel mode by itself.
KERNEL = 0
USER = 1


def mode_name(bit):
    return "kernel" if bit == KERNEL else "user"


# ── Instruction classification ───────────────────────────────────────────────
# (mnemonic, human name, privileged?) — the classic GATE classifier list.
INSTRUCTIONS = [
    ("ADD",  "arithmetic / logic",            False),
    ("MOV",  "data transfer (user memory)",   False),
    ("JMP",  "jump / branch / call",          False),
    ("RDTSC", "read clock / counter",         False),
    ("IN",   "I/O port read",                 True),
    ("OUT",  "I/O port write",                True),
    ("HLT",  "halt the CPU",                  True),
    ("CLI",  "disable interrupts",            True),
    ("STI",  "enable interrupts",             True),
    ("LIDT", "load interrupt descriptor table", True),
    ("SET_TIMER", "set the interval timer",    True),
    ("CLR_MEM", "clear all of memory",        True),
    ("IRET", "return from interrupt (restores PSW)", True),
    ("LOAD_PSW", "load the PSW (can change the mode bit)", True),
]


def is_privileged(mnemonic):
    for m, _name, priv in INSTRUCTIONS:
        if m == mnemonic:
            return priv
    raise KeyError(mnemonic)


def run_instruction(mnemonic, mode):
    """Execute one instruction in a mode. A privileged instruction in user
    mode does NOT execute: the hardware raises a trap instead."""
    if is_privileged(mnemonic) and mode == USER:
        return "trap"
    return "ok"


def privileged_count():
    return sum(1 for _m, _n, p in INSTRUCTIONS if p)


# ── Events: traps, interrupts, system calls ──────────────────────────────────
# event kind: 'software interrupt (system call)', 'exception (trap)',
#             'hardware interrupt'
EVENTS = {
    "system call":       ("software interrupt", "syscall/trap instruction executed by user code"),
    "page fault":        ("exception (trap)",   "MMU raises it when the page is absent"),
    "divide by zero":    ("exception (trap)",   "ALU raises it on a bad operation"),
    "timer expiry":      ("hardware interrupt", "timer chip asserts an IRQ line"),
    "disk I/O done":     ("hardware interrupt", "device controller asserts an IRQ line"),
    "keyboard input":    ("hardware interrupt", "device controller asserts an IRQ line"),
    "power failure":     ("hardware interrupt", "non-maskable IRQ line"),
}

# Interrupt vector table (our own small model; x86-like numbering).
VECTOR_TABLE = [
    (0,  "divide error",        "exception"),
    (14, "page fault",          "exception"),
    (32, "timer (IRQ0)",        "hardware interrupt"),
    (33, "keyboard (IRQ1)",     "hardware interrupt"),
    (34, "disk (IRQ2)",         "hardware interrupt"),
    (128, "system call (trap)", "software interrupt"),
]


def vector_of(event):
    for v, name, kind in VECTOR_TABLE:
        if event in name or name.startswith(event):
            return v
    head = event.split()[0]
    for v, name, kind in VECTOR_TABLE:
        if name.split()[0] == head:
            return v
    raise KeyError(event)


def event_kind(event):
    return EVENTS[event][0]


def mode_switches(event):
    """How many times the mode bit flips for one event: every entry into the
    kernel is one flip (user->kernel) and every return is one flip back. A
    hardware interrupt, an exception and a system call all enter and leave
    the kernel exactly once each."""
    return 2


# ── The system-call (trap) sequence ──────────────────────────────────────────
def syscall_sequence(call):
    """The ordered steps of one system call, with the mode bit at each step.
    Mode bit: 0 = kernel, 1 = user."""
    return [
        ("user code calls the C library wrapper",            USER),
        ("wrapper copies arguments and the syscall number into registers", USER),
        ("wrapper executes the trap instruction (e.g. syscall/int 0x80)", USER),
        ("hardware saves PC and PSW, sets mode bit to KERNEL, jumps via the vector table", KERNEL),
        ("kernel looks up the syscall number in its dispatch table", KERNEL),
        (f"kernel runs the {call} handler in kernel mode", KERNEL),
        ("handler finishes; kernel executes return-from-trap", KERNEL),
        ("hardware restores PC, PSW and the mode bit; user code continues", USER),
    ]


# ── Mode switch vs context switch ────────────────────────────────────────────
MODE_SWITCH_OPS = ["save PC + PSW", "set mode bit", "jump via vector", "restore on return"]
CONTEXT_SWITCH_OPS = [
    "save all registers + PC + PSW",
    "save memory-map state",
    "record accounting in the PCB",
    "run the scheduler",
    "update kernel queues/tables",
    "load the new PCB fully",
    "switch address space",
    "jump to the new process",
]


def mode_switch_cost():
    """A mode switch changes only the CPU's tiny privileged state (PC, PSW,
    mode bit) — no process state is touched."""
    return len(MODE_SWITCH_OPS)


def context_switch_cost():
    return len(CONTEXT_SWITCH_OPS)


# ── The C library wrapper map ────────────────────────────────────────────────
# name -> (underlying system call or None, always a system call?)
LIBC_CALLS = {
    "printf":  ("write",     False),  # usually just formats into a buffer
    "puts":    ("write",     False),
    "strlen":  (None,        False),  # pure user-space loop
    "sqrt":    (None,        False),  # pure user-space arithmetic
    "abs":     (None,        False),  # pure user-space arithmetic
    "malloc":  ("brk/mmap",  False),  # only when the heap must grow
    "free":    (None,        False),  # usually just marks a block free
    "exit":    ("exit_group", True),
    "sleep":   ("nanosleep", True),
    "getpid":  ("getpid",    True),
    "open":    ("open",      True),
    "read":    ("read",      True),
    "write":   ("write",     True),
    "close":   ("close",     True),
}


def always_syscall(name):
    return LIBC_CALLS[name][1]


def libc_syscall(name):
    return LIBC_CALLS[name][0]


# ── Signals ──────────────────────────────────────────────────────────────────
SIGNAL_HANDLER_MODE = USER  # it-2005: the handler runs in USER mode


def signal_flow(sig):
    return [
        (f"event occurs (e.g. Ctrl-C pressed) -> keyboard hardware interrupt", KERNEL),
        ("kernel ISR reads the input and posts signal " + sig + " to the process", KERNEL),
        ("kernel returns to user mode; before resuming the process it sees a pending signal", KERNEL),
        ("kernel sets up the user stack with the handler address and returns to USER mode", USER),
        ("the signal handler runs in USER mode (it cannot run privileged instructions)", USER),
        ("handler returns; the interrupted user code resumes", USER),
    ]


# ── OS structures ────────────────────────────────────────────────────────────
STRUCTURES = {
    "monolithic": {
        "services_in_kernel": "all (drivers, file system, VM, IPC, scheduling)",
        "communication": "direct function calls inside the kernel",
        "examples": "early UNIX, MS-DOS, Linux (as one big kernel)",
        "path": ["user trap", "kernel dispatcher", "service function", "return"],
        "pros": "fast: one call, no message passing",
        "cons": "one buggy driver can crash everything; hard to maintain",
    },
    "layered": {
        "services_in_kernel": "all, arranged in layers",
        "communication": "calls only to the next lower layer",
        "examples": "THE OS (Dijkstra), early MULTICS",
        "path": ["user trap", "top layer", "layer n-1", "...", "lowest layer", "return up"],
        "pros": "clean design, easy to debug layer by layer",
        "cons": "a request may cross many layers; less flexible",
    },
    "microkernel": {
        "services_in_kernel": "only the essentials: IPC, scheduling, low-level VM, interrupt handling",
        "communication": "message passing between user-space servers",
        "examples": "MINIX, QNX, Mach, L4",
        "path": ["user trap", "microkernel", "IPC to user-space server", "IPC back", "return"],
        "pros": "reliable: a crashed server restarts; easy to extend",
        "cons": "slower: every service is a message round trip",
    },
    "modules": {
        "services_in_kernel": "core in kernel; drivers/services as loadable modules",
        "communication": "module registers hooks with the core; calls go through the hook interface",
        "examples": "Linux LKMs, Solaris, modern BSD",
        "path": ["user trap", "core kernel", "module via hook", "return"],
        "pros": "dynamic: load/unload drivers without rebooting",
        "cons": "a module still runs in kernel mode, so a bug can crash all",
    },
    "hybrid": {
        "services_in_kernel": "monolithic core plus some services kept as microkernel-style servers",
        "communication": "both: direct calls in the core, messages to servers",
        "examples": "macOS (XNU), Windows NT, modern Linux",
        "path": ["user trap", "kernel core or server", "return"],
        "pros": "balance: speed of monolithic where it matters, reliability of microkernel where it pays",
        "cons": "more complex than either pure design",
    },
}


def path_length(structure):
    return len(STRUCTURES[structure]["path"])


# ── Small POSIX C programs: compiled and run by the check with gcc ───────────
C_PROGRAMS = {
    # Direct system-call wrapper, no stdio: one write() call.
    "write_direct": (
        "#include <unistd.h>\n"
        "int main(void) {\n"
        "    write(1, \"direct write syscall\\n\", 21);\n"
        "    return 0;\n"
        "}\n",
        "direct write syscall\n",
    ),
    # The C library wrapper: printf formats into a buffer and calls write.
    "printf_wrap": (
        "#include <stdio.h>\n"
        "int main(void) {\n"
        "    printf(\"printf wrapper\\n\");\n"
        "    return 0;\n"
        "}\n",
        "printf wrapper\n",
    ),
    # getpid() through the libc wrapper and through the raw syscall() entry
    # print the same number twice.
    "getpid_twice": (
        "#include <stdio.h>\n"
        "#include <unistd.h>\n"
        "#include <sys/syscall.h>\n"
        "int main(void) {\n"
        "    long a = getpid();\n"
        "    long b = syscall(SYS_getpid);\n"
        "    printf(\"wrapper=%ld raw=%ld same=%d\\n\", a, b, a == b);\n"
        "    return 0;\n"
        "}\n",
        "PATTERN:wrapper=(\\d+) raw=\\1 same=1\n",
    ),
    # A signal handler: raise(SIGUSR1) makes the kernel deliver the signal;
    # the handler runs in user mode and prints.
    "signal_user": (
        "#include <stdio.h>\n"
        "#include <signal.h>\n"
        "#include <unistd.h>\n"
        "static void handler(int s) {\n"
        "    (void)s;\n"
        "    write(1, \"handler ran in user mode\\n\", 25);\n"
        "}\n"
        "int main(void) {\n"
        "    signal(SIGUSR1, handler);\n"
        "    raise(SIGUSR1);\n"
        "    write(1, \"back in main\\n\", 13);\n"
        "    return 0;\n"
        "}\n",
        "handler ran in user mode\nback in main\n",
    ),
}


# ── Scene helpers (same pattern as the other OS chapters) ────────────────────
def save_viz(name, spec):
    """Write a generated scene. Without --write, only check that the file on
    disk is current."""
    path = VIZ / f"{name}.json"
    text = tidy(json.dumps(spec, indent=1, ensure_ascii=False)) + "\n"
    if path.exists() and path.read_text() == text:
        return path
    assert "--write" in sys.argv, f"{path.name} is stale or missing: re-run this generator with --write"
    VIZ.mkdir(parents=True, exist_ok=True)
    path.write_text(text)
    return path


def fmt(x):
    """Format a number the way the lesson prints it."""
    f = float(x)
    if f == int(f):
        return str(int(f))
    return f"{f:.4g}"


if __name__ == "__main__":
    # Self-test on hand-checked cases.
    assert mode_name(KERNEL) == "kernel" and mode_name(USER) == "user"
    assert run_instruction("ADD", USER) == "ok"
    assert run_instruction("IN", USER) == "trap"
    assert run_instruction("IN", KERNEL) == "ok"
    assert run_instruction("IRET", USER) == "trap"
    assert privileged_count() == 10
    seq = syscall_sequence("read")
    assert seq[0][1] == USER and seq[3][1] == KERNEL and seq[-1][1] == USER
    assert sum(1 for _s, m in seq if m == KERNEL) == 4
    assert mode_switches("system call") == 2
    assert vector_of("page fault") == 14 and vector_of("system call") == 128
    assert mode_switch_cost() < context_switch_cost()
    assert always_syscall("exit") and always_syscall("sleep")
    assert not always_syscall("malloc") and not always_syscall("strlen")
    assert libc_syscall("printf") == "write" and libc_syscall("strlen") is None
    assert SIGNAL_HANDLER_MODE == USER
    assert path_length("monolithic") == 4 and path_length("microkernel") == 5
    assert path_length("layered") > path_length("monolithic")
    print("oslib_c1_02: ok")
