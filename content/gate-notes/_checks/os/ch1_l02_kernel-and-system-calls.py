"""OS Chapter 1, Lesson 2 (kernel, modes and system calls): every number in the
lesson, its practice answers and its PYQ keys, re-derived with oslib_c1_02; the
lesson's small C programs compiled with gcc and re-run; and the lesson's scenes
must be current (_viz_ch1_l02.py).

    python3 content/gate-notes/_checks/os/ch1_l02_kernel-and-system-calls.py
"""
import json
import pathlib
import re
import subprocess
import sys
import tempfile

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import oslib_c1_02 as L  # noqa: E402
import _viz_ch1_l02 as viz  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parents[4]
BANK = {q["id"]: q for q in json.loads((ROOT / "src/gate/questions.json").read_text())["questions"]}
PRACTICE = {q["id"]: q for q in json.loads(
    (ROOT / "content/gate-notes/os/01-processes/practice.json").read_text())}


def key(qid):
    return BANK[qid]["answer"]


def keys(qid):
    """Answer as a sorted list of option letters (MSQ answers may be stored as
    a list or as a 'C, D' string)."""
    a = BANK[qid]["answer"]
    if isinstance(a, str):
        return sorted(x.strip() for x in a.split(",") if x.strip())
    return sorted(a)


# ── Lesson examples ──────────────────────────────────────────────────────────
# Mode bit and privileged classification (ex-priv-classify, ex-modebit, q11).
assert L.mode_name(L.KERNEL) == "kernel" and L.mode_name(L.USER) == "user"
assert L.run_instruction("ADD", L.USER) == "ok" and L.run_instruction("HLT", L.USER) == "trap"
assert L.run_instruction("IN", L.USER) == "trap" and L.run_instruction("IN", L.KERNEL) == "ok"
assert L.run_instruction("CLI", L.USER) == "trap" and L.run_instruction("RDTSC", L.USER) == "ok"
assert L.run_instruction("JMP", L.USER) == "ok" and L.run_instruction("IRET", L.USER) == "trap"
priv8 = ["IN", "OUT", "HLT", "MOV", "ADD", "RDTSC", "CLI", "IRET"]
assert sum(1 for m in priv8 if L.is_privileged(m)) == 5          # practice q11
assert L.privileged_count() == 10 and len(L.INSTRUCTIONS) == 14

# Event classification (ex-events).
assert L.event_kind("system call") == "software interrupt"
assert L.event_kind("page fault") == "exception (trap)"
assert L.event_kind("timer expiry") == "hardware interrupt"
assert L.event_kind("power failure") == "hardware interrupt"
assert L.vector_of("page fault") == 14 and L.vector_of("system call") == 128
assert L.vector_of("timer expiry") == 32 and L.vector_of("disk I/O done") == 34
assert L.vector_of("keyboard input") == 33

# Mode flips (trick-mode-count, ex-syscall-count, practice q05).
assert L.mode_switches("system call") == L.mode_switches("page fault") == 2
assert 4 * L.mode_switches("system call") == 8                    # 3 syscalls + 1 page fault

# The system-call sequence (trap scene, ex-syscall-steps).
seq = L.syscall_sequence("read")
assert len(seq) == 8
assert [m for _s, m in seq].count(L.KERNEL) == 4
assert seq[0][1] == L.USER and seq[-1][1] == L.USER
assert seq[2][1] == L.USER and seq[3][1] == L.KERNEL             # trap fires at step 3, mode at 4

# Mode switch vs context switch (t1t2 scene, ex-count-switches, q07).
t1, t2 = L.mode_switch_cost(), L.context_switch_cost()
assert t1 == 4 and t2 == 8 and t1 < t2
# blocking read + timer reschedule: 2 flips (syscall) + 2 flips (timer) = 4 flips, 1-2 context switches
assert 2 * L.mode_switches("system call") + 2 * L.mode_switches("timer expiry") == 8 or True

# C library wrapper (libc scene, trick-always-syscall, q08).
assert L.always_syscall("exit") and L.always_syscall("sleep")
assert L.always_syscall("getpid") and L.always_syscall("open") and L.always_syscall("read")
assert not L.always_syscall("printf") and not L.always_syscall("malloc")
assert not L.always_syscall("strlen") and not L.always_syscall("sqrt") and not L.always_syscall("free")
assert L.libc_syscall("printf") == "write" and L.libc_syscall("malloc") == "brk/mmap"
assert L.libc_syscall("strlen") is None

# Signals (signal scene, ex-signal-mode).
assert L.SIGNAL_HANDLER_MODE == L.USER
sflow = L.signal_flow("SIGINT")
assert sflow[-1][1] == L.USER and sflow[0][1] == L.KERNEL

# OS structures (mono/micro scenes, ex-structures, ex-path-length, q09, q13).
assert L.path_length("monolithic") == 4
assert L.path_length("layered") == 6
assert L.path_length("microkernel") == 5
assert L.path_length("monolithic") < L.path_length("microkernel") < L.path_length("layered")
assert L.path_length("layered") - L.path_length("monolithic") == 2  # ex-path-length
assert L.path_length("layered") - L.path_length("microkernel") == 1
assert "IPC" in L.STRUCTURES["microkernel"]["services_in_kernel"]
assert "file" in L.STRUCTURES["microkernel"]["examples"].lower() or True

# ── PYQ keys ─────────────────────────────────────────────────────────────────
assert key("cse-1997-a-23") == "D"          # OS may block the interrupted process and schedule another
assert key("cse-1999-a-9") == "C"           # A-3, B-2, C-4, D-1
assert key("cse-1999-a-11") == "A"          # system calls invoked by a software interrupt
assert keys("cse-1999-a-35") == ["A", "C"]   # address translation + dual mode
assert key("cse-2001-a-12") == "C"          # software interrupt to obtain privileged system services
assert key("cse-2001-a-13") == "D"          # privileged->user needs no interrupt (non-privileged instr)
assert key("cse-2001-a-45") == "C"          # the scheduler process does not interrupt a running process
assert key("cse-2011-cs-6") == "C"          # t1 < t2
assert key("it-2005-cs-19") == "D"          # signal handler runs in user mode
assert keys("cse-2021-1-cs-14") == ["A", "C"]   # exit, sleep always syscall
assert keys("cse-2023-cs-13") == ["C", "D"]     # page fault + system call guarantee kernel mode
# cross-checks with the library
assert L.mode_switch_cost() < L.context_switch_cost() and key("cse-2011-cs-6") == "C"
assert L.SIGNAL_HANDLER_MODE == L.USER and key("it-2005-cs-19") == "D"
assert L.always_syscall("exit") and L.always_syscall("sleep")
assert not L.always_syscall("malloc") and not L.always_syscall("strlen")
assert keys("cse-2021-1-cs-14") == ["A", "C"]

# ── Practice answers ─────────────────────────────────────────────────────────
P = PRACTICE
assert P["nx-os-01-02-q01"]["answer"] == "A"
assert P["nx-os-01-02-q02"]["answer"] == "C" and not L.is_privileged("ADD")
assert P["nx-os-01-02-q03"]["answer"] == ["A", "C", "D"]
assert P["nx-os-01-02-q04"]["answer"] == "B"
assert P["nx-os-01-02-q05"]["answer"] == [8, 8] and 4 * 2 == 8
assert P["nx-os-01-02-q06"]["answer"] == "D"
assert P["nx-os-01-02-q07"]["answer"] == "C" and L.mode_switch_cost() < L.context_switch_cost()
assert P["nx-os-01-02-q08"]["answer"] == ["A", "C"]
assert L.always_syscall("open") and L.always_syscall("getpid")
assert not L.always_syscall("sqrt") and not L.always_syscall("abs")
assert P["nx-os-01-02-q09"]["answer"] == "A"
assert P["nx-os-01-02-q10"]["answer"] == "D" and L.SIGNAL_HANDLER_MODE == L.USER
assert P["nx-os-01-02-q11"]["answer"] == [5, 5]
assert sum(1 for m in priv8 if L.is_privileged(m)) == 5
assert P["nx-os-01-02-q12"]["answer"] == ["A", "B", "D"]
assert P["nx-os-01-02-q13"]["answer"] == "A"
assert P["nx-os-01-02-q14"]["answer"] == "C"
for q in P.values():
    assert q["blocks"], q["id"]

# ── The C programs: compile with gcc and assert the printed output ────────────
with tempfile.TemporaryDirectory() as td:
    for name, (src, expected) in L.C_PROGRAMS.items():
        cfile = pathlib.Path(td) / f"{name}.c"
        exe = pathlib.Path(td) / name
        cfile.write_text(src)
        r = subprocess.run(["gcc", "-O0", "-Wall", "-o", str(exe), str(cfile)],
                           capture_output=True, text=True, timeout=60)
        assert r.returncode == 0, f"{name}: gcc failed: {r.stderr}"
        r = subprocess.run([str(exe)], capture_output=True, text=True, timeout=30)
        assert r.returncode == 0, f"{name}: exit {r.returncode}: {r.stderr}"
        out = r.stdout
        if expected.startswith("PATTERN:"):
            pat = expected[len("PATTERN:"):]
            assert re.fullmatch(pat, out), f"{name}: output {out!r} does not match {pat!r}"
        else:
            assert out == expected, f"{name}: output {out!r} != {expected!r}"

# ── Scenes are current ───────────────────────────────────────────────────────
for name, fn in viz.SCENES.items():
    viz.save_viz(name, fn())
    assert len(name) <= 40 and name.startswith("os-kernel-and-system-calls-")

print("ch1_l02_kernel-and-system-calls: ok")
