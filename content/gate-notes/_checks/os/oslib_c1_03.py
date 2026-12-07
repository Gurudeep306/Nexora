"""Reference library for OS Chapter 1, Lesson 3 (the process).

Everything numeric in content/gate-notes/os/01-processes/03-the-process.md is
computed here and re-asserted in ch1_l03_the-process.py:

- segments()     the process image in memory: text, data, bss, heap, stack
                 addresses from their sizes (both a 32-bit-style layout and a
                 toy 16-bit layout for exam arithmetic);
- address_space()  address-space size in bytes from the address width in bits;
- PCB_GROUPS / pcb_example()   the process control block, field by field;
- fork_loop(n)   processes created by `for (i=0; i<n; i++) fork();`;
- fork_values()  the GATE 2005 values: parent and child after fork();
- bursts()       CPU/I/O phases of a process: burst counts and CPU utilisation;
- SAVED_ON_SWITCH / NOT_SAVED_ON_SWITCH   what a context switch saves;
- save_viz()     write/check a generated scene (same convention as schedlib).
"""
import json
import pathlib
import sys as _sys, pathlib as _pl
_sys.path.insert(0, str(_pl.Path(__file__).resolve().parent.parent))
from _tidy import tidy  # noqa: E402  (float noise out of figure JSON)

ROOT = pathlib.Path(__file__).resolve().parents[4]
CONTENT = ROOT / "content" / "gate-notes" / "os"
VIZ = CONTENT / "viz"


def save_viz(name, spec):
    """Write a generated scene. Without --write, only check that the file on disk is current."""
    import sys
    path = VIZ / f"{name}.json"
    text = tidy(json.dumps(spec, indent=1, ensure_ascii=False)) + "\n"
    if path.exists() and path.read_text() == text:
        return path
    assert "--write" in sys.argv, f"{path.name} is stale or missing: re-run this generator with --write"
    VIZ.mkdir(parents=True, exist_ok=True)
    path.write_text(text)
    return path


# ── The process image in memory ──────────────────────────────────────────────
# Flat address space. Text at TEXT_BASE, then data, then bss, then the heap
# (which grows UP, towards higher addresses); the stack sits at the top and
# grows DOWN. This is the classic layout Silberschatz draws and Linux uses
# (i386: text at 0x00400000, stack top just below 0xC0000000; here a smaller
# 0x80000000 so the numbers stay readable).
TEXT_BASE = 0x00400000
STACK_TOP_32 = 0x80000000


def align_up(x, a):
    return (x + a - 1) // a * a


def segments(sizes, text_base=TEXT_BASE, stack_top=STACK_TOP_32, page=4096):
    """sizes = {"text": t, "data": d, "bss": b, "heap": h, "stack": s} in bytes.

    Returns the boundary addresses of each segment, heap start/end, the stack
    pointer after `stack` bytes are in use, and the free gap between heap and
    stack. The heap grows up from heap_start; the stack grows down from
    stack_top, so the current stack pointer is stack_top - stack. `page` is the
    alignment of the heap start (4096 on a real 4 KB-page machine; pass a small
    value for toy exam layouts).
    """
    out = {"text_base": text_base, "stack_top": stack_top}
    addr = text_base
    for name in ("text", "data", "bss"):
        n = sizes[name]
        out[name + "_start"] = addr
        out[name + "_end"] = addr + n
        addr += n
    out["heap_start"] = align_up(addr, page)  # the heap begins page-aligned
    out["heap_end"] = out["heap_start"] + sizes["heap"]
    out["sp"] = stack_top - sizes["stack"]
    out["free_gap"] = out["sp"] - out["heap_end"]
    out["used"] = sum(sizes.values())
    return out


def address_space(bits):
    """Bytes of address space for an address bus of `bits` lines."""
    return 2 ** bits


# ── The process control block ────────────────────────────────────────────────
# Grouped as Silberschatz/Tanenbaum list them. Each field: (group, field, example).
PCB_GROUPS = [
    ("identification", "process id (PID)", 4021),
    ("identification", "parent PID (PPID)", 3900),
    ("state", "process state", "running"),
    ("state", "program counter", 0x00401036),
    ("state", "CPU registers", "eax=7, ebx=…"),
    ("scheduling", "priority", 120),
    ("scheduling", "queue pointer", "queue node 17"),
    ("scheduling", "CPU time used", "3.2 s"),
    ("memory", "segment limits", "see image"),
    ("memory", "page-table base", 0x5C00),
    ("I/O", "open files", "stdin, stdout, fd 3"),
    ("accounting", "user, limits", "owner, 1 h"),
]


def pcb_example():
    return {field: val for _g, field, val in PCB_GROUPS}


# ── fork() ───────────────────────────────────────────────────────────────────
def fork_loop(n):
    """`for (i = 0; i < n; i++) fork();` creates 2^n - 1 children (2^n processes total)."""
    total = 2 ** n
    return {"children": total - 1, "total": total}


def fork_values(a0):
    """GATE 2005 pattern: child does a = a+5, parent does a = a-5 after fork().

    Each process gets a COPY of the address space, so the variable `a` has the
    SAME virtual address in both, but different values.
    """
    return {"parent_a": a0 - 5, "child_a": a0 + 5, "same_virtual_address": True,
            "parent_minus_child": (a0 - 5) - (a0 + 5)}


# ── CPU-bound vs I/O-bound ───────────────────────────────────────────────────
def bursts(phases):
    """phases: list of ("cpu", t) / ("io", t), starting with cpu.

    Returns cpu burst count, I/O burst count, total CPU time, total I/O time,
    CPU utilisation (fraction of the process's lifetime the CPU is busy with
    it, if it ran alone), and the lifetime.
    """
    cpu = [t for k, t in phases if k == "cpu"]
    io = [t for k, t in phases if k == "io"]
    assert phases[0][0] == "cpu"
    total_cpu, total_io = sum(cpu), sum(io)
    life = total_cpu + total_io
    return {
        "cpu_bursts": len(cpu), "io_bursts": len(io),
        "total_cpu": total_cpu, "total_io": total_io, "lifetime": life,
        "cpu_utilisation": total_cpu / life if life else 0,
    }


# ── Context switch ───────────────────────────────────────────────────────────
# What the kernel saves/restores into the PCB on a switch between processes.
SAVED_ON_SWITCH = ["program counter", "CPU registers", "process state",
                   "scheduling info (priority, queues)",
                   "memory info (segments, page table)", "open files", "accounting"]
# Hardware caches of translations are flushed or tagged, never saved in the PCB.
NOT_SAVED_ON_SWITCH = ["TLB entries", "CPU caches (they are flushed or left stale)"]


def context_switch_steps():
    return [
        "save the running process's PC and registers into its PCB",
        "save its state and scheduling fields in the PCB",
        "flush or ASID-tag the TLB (translations are not saved)",
        "switch the page-table base register to the next process",
        "load the next process's PC and registers from its PCB",
        "resume it where it stopped",
    ]


if __name__ == "__main__":
    # Self-test on hand-checkable cases.
    s = segments({"text": 0x2000, "data": 0x1000, "bss": 0x800, "heap": 0x3000, "stack": 0x1000})
    assert s["text_start"] == TEXT_BASE and s["text_end"] == TEXT_BASE + 0x2000
    assert s["data_start"] == s["text_end"] and s["bss_start"] == s["data_end"]
    assert s["heap_start"] == align_up(s["bss_end"], 4096)
    assert s["heap_end"] == s["heap_start"] + 0x3000
    assert s["sp"] == STACK_TOP_32 - 0x1000
    assert s["free_gap"] == s["sp"] - s["heap_end"]
    assert segments({"text": 0, "data": 0, "bss": 0, "heap": 0, "stack": 0})["heap_start"] == align_up(TEXT_BASE, 4096)
    assert address_space(16) == 65536 and address_space(32) == 2 ** 32 and address_space(64) == 2 ** 64
    assert fork_loop(3) == {"children": 7, "total": 8} and fork_loop(0) == {"children": 0, "total": 1}
    fv = fork_values(0)
    assert fv["parent_a"] == -5 and fv["child_a"] == 5 and fv["parent_minus_child"] == -10
    b = bursts([("cpu", 20), ("io", 80), ("cpu", 10)])
    assert b["cpu_bursts"] == 2 and b["io_bursts"] == 1 and b["total_cpu"] == 30
    assert b["total_io"] == 80 and b["lifetime"] == 110 and b["cpu_utilisation"] == 30 / 110
    print("oslib_c1_03: ok")
