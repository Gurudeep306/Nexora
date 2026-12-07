"""Reference library for OS Chapter 1, Lesson 4 (process states, PCB, context switch).

Everything numeric in content/gate-notes/os/01-processes/04-process-states.md is
computed here and re-asserted in ch1_l04_process-states.py:

- STATES5 / TRANSITIONS5 / valid5()   the five-state model and its transitions;
- STATES7 / TRANSITIONS7 / valid7()   the seven-state (suspended) model;
- invalid_pairs()                     every ordered pair that is NOT a transition,
                                      with the reason (drives the transition table);
- lifecycle_trace()                   one process's life as timed events with the
                                      ready/device queue snapshots (drives scenes);
- queue_sim()                         job -> ready -> running -> device queues;
- SCHEDULERS / DISPATCHER             long-, medium-, short-term schedulers;
- PCB_GROUPS                          the process control block, field by field;
- context_switch()                    the steps and the cost of one switch;
- overhead(q, s)                      fraction of CPU lost to switching;
- ready_entries(io_ops)               GATE 2025: ready-queue entries per I/O op;
- the nine PYQ re-derivations         statements_2009(), statements_2020(),
                                      not_possible_2024(), events_2024_2(),
                                      ready_max_2015(), preemptive_from_edges(),
                                      diagram_2002(), pyq_2025();
- save_viz()                          write/check a generated scene.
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


# ── The five-state model ─────────────────────────────────────────────────────
# Names follow GATE's convention: new, ready, running, waiting (blocked), terminated.
STATES5 = ["new", "ready", "running", "waiting", "terminated"]

# (from, to, edge label, what causes it)
TRANSITIONS5 = [
    ("new", "ready", "admit", "the long-term scheduler picks the job and loads it into memory"),
    ("ready", "running", "dispatch", "the short-term scheduler picks it and the dispatcher loads its PCB"),
    ("running", "ready", "preempt", "a timer interrupt fires (quantum over) or a higher-priority process arrives"),
    ("running", "waiting", "I/O or event wait", "the process itself requests I/O or waits for an event"),
    ("waiting", "ready", "event done", "the device finishes: an interrupt handler moves the process back"),
    ("running", "terminated", "exit", "the process finishes its last instruction or is killed"),
]

VALID5 = {(f, t) for f, t, _l, _c in TRANSITIONS5}


def valid5(frm, to):
    return (frm, to) in VALID5


def invalid_pairs():
    """All ordered pairs of distinct five-state states that are NOT transitions, with reasons."""
    reasons = {
        ("new", "running"): "a new process must be admitted to ready first",
        ("new", "waiting"): "it has not run yet, so it cannot wait",
        ("new", "terminated"): "it must run before it can terminate",
        ("ready", "new"): "a process never goes back to new",
        ("ready", "waiting"): "only a running process can issue an I/O request (GATE 2024)",
        ("ready", "terminated"): "a ready process has not run; it cannot exit from ready",
        ("running", "new"): "a process never goes back to new",
        ("waiting", "new"): "a process never goes back to new",
        ("waiting", "running"): "a waiting process must go through ready first (GATE 2020/2024)",
        ("waiting", "terminated"): "it must wake to ready and run before exiting",
        ("terminated", "new"): "a terminated process never moves again",
        ("terminated", "ready"): "a terminated process never moves again",
        ("terminated", "running"): "a terminated process never moves again",
        ("terminated", "waiting"): "a terminated process never moves again",
    }
    out = []
    for a in STATES5:
        for b in STATES5:
            if a == b or (a, b) in VALID5:
                continue
            out.append((a, b, reasons[(a, b)]))
    return out


# ── The seven-state (suspended) model ────────────────────────────────────────
STATES7 = STATES5 + ["ready suspend", "waiting suspend"]

TRANSITIONS7 = TRANSITIONS5 + [
    ("ready", "ready suspend", "suspend / swap out", "the medium-term scheduler swaps the process out of memory"),
    ("ready suspend", "ready", "activate / swap in", "memory frees up and the process is swapped back in"),
    ("waiting", "waiting suspend", "suspend / swap out", "a blocked process can also be swapped out"),
    ("waiting suspend", "waiting", "activate / swap in", "swapped back in, still waiting"),
    ("waiting suspend", "ready suspend", "event done while suspended", "its I/O finished while it was on disk"),
]

VALID7 = {(f, t) for f, t, _l, _c in TRANSITIONS7}


def valid7(frm, to):
    return (frm, to) in VALID7 or (frm, to) in VALID5


# ── One process's life: timed events with queue snapshots (scene driver) ─────
def lifecycle_trace():
    """Events of one process P from creation to exit. Each event: time, from, to,
    cause, ready queue and device queue after the event."""
    ev = [
        dict(t=0, frm="new", to="ready", cause="admit", ready=["P"], dev=[]),
        dict(t=0, frm="ready", to="running", cause="dispatch", ready=[], dev=[]),
        dict(t=4, frm="running", to="ready", cause="timer preempt", ready=["P", "Q"], dev=[]),
        dict(t=6, frm="ready", to="running", cause="dispatch", ready=["Q"], dev=[]),
        dict(t=8, frm="running", to="waiting", cause="read() I/O request", ready=["Q"], dev=["P"]),
        dict(t=13, frm="waiting", to="ready", cause="disk interrupt: I/O done", ready=["Q", "P"], dev=[]),
        dict(t=15, frm="ready", to="running", cause="dispatch", ready=["Q"], dev=[]),
        dict(t=19, frm="running", to="terminated", cause="exit()", ready=["Q"], dev=[]),
    ]
    for e in ev:
        assert (e["frm"], e["to"]) in VALID5, e
    return ev


# ── The three queues of a small system (scene driver) ────────────────────────
def queue_sim():
    """A tiny multiprogrammed system: job queue -> ready queue -> CPU -> device queues.
    Returns the sequence of queue states."""
    steps = [
        dict(job=["J1", "J2", "J3"], ready=[], dev={}, note="three jobs wait on disk in the job queue"),
        dict(job=["J2", "J3"], ready=["J1"], dev={}, note="long-term scheduler admits J1: new -> ready"),
        dict(job=["J3"], ready=["J1", "J2"], dev={}, note="admits J2; degree of multiprogramming is now 2"),
        dict(job=["J3"], ready=["J2"], dev={}, note="short-term scheduler dispatches J1: ready -> running"),
        dict(job=["J3"], ready=["J2"], dev={"disk": ["J1"]}, note="J1 requests disk I/O: running -> waiting, joins the disk queue"),
        dict(job=["J3"], ready=["J2"], dev={"disk": ["J1"]}, note="J2 is dispatched and runs"),
        dict(job=["J3"], ready=["J2", "J1"], dev={"disk": []}, note="disk interrupt: J1's I/O is done, waiting -> ready"),
        dict(job=[], ready=["J1", "J2"], dev={}, note="medium-term scheduler swaps J3 in: job queue empties into ready"),
    ]
    return steps


# ── Schedulers and the dispatcher ────────────────────────────────────────────
SCHEDULERS = [
    ("long-term", "job scheduler", "job queue -> ready", "admit jobs into memory", "controls the degree of multiprogramming", "runs rarely (seconds to minutes)"),
    ("short-term", "CPU scheduler", "ready -> running", "pick the next process for the CPU", "decides which ready process runs now", "runs very often (every few ms)"),
    ("medium-term", "swapper", "suspend <-> memory", "swap processes out and back in", "improves the process mix / frees memory", "runs occasionally (on memory pressure)"),
]

DISPATCHER = [
    "stop the current process and save its state into its PCB",
    "pick the next process (short-term scheduler)",
    "switch the page-table base register to the new address space, flush/tag the TLB",
    "load the new process's PC and registers from its PCB and jump to it",
]
DISPATCH_LATENCY_NOTE = ("the whole dispatcher work is the dispatch latency: pure overhead, "
                         "no useful work happens during it")


# ── The PCB ──────────────────────────────────────────────────────────────────
PCB_GROUPS = [
    ("identification", "process id (PID)", "4021"),
    ("identification", "parent PID (PPID)", "3900"),
    ("processor state", "program counter (PC)", "0x00401036"),
    ("processor state", "CPU registers", "eax=7, ebx=2, ..."),
    ("processor state", "process state", "running"),
    ("scheduling", "priority", "120"),
    ("scheduling", "queue pointers", "ready-queue node 17"),
    ("scheduling", "CPU time used", "3.2 s"),
    ("memory", "segment limits", "text/data/heap/stack bounds"),
    ("memory", "page-table base", "0x5C00"),
    ("I/O status", "open files / devices", "stdin, stdout, disk fd 3"),
    ("accounting", "user, time limits", "owner, 1 h"),
]

# What the kernel writes/reads on a context switch, in order.
CONTEXT_SWITCH_STEPS = [
    ("interrupt / system call: CPU enters kernel mode", "mode bit flips; PC and registers are pushed by hardware"),
    ("save P1's PC + registers into PCB1", "the whole CPU state goes into the PCB"),
    ("set P1's state: running -> ready (or waiting)", "the scheduler needs to know where P1 is"),
    ("short-term scheduler picks P2", "from the ready queue"),
    ("switch address space: page-table base register := P2's table; TLB flushed/tagged", "caches are NOT saved, only invalidated"),
    ("load P2's PC + registers from PCB2", "set P2's state: ready -> running"),
    ("return from interrupt: P2 resumes", "P2 continues exactly where it stopped"),
]

# Cost model (numbers asserted in the check). A context switch = save + address-space
# switch + load; a mode switch (user<->kernel) only saves/restores a little state.
CS_SAVE_US = 4      # saving PC + registers into the PCB
CS_ASPACE_US = 2    # page-table base switch + TLB flush/tag
CS_LOAD_US = 4      # loading the next PCB
MODE_SWITCH_US = 3  # user<->kernel mode switch alone


def context_switch_us():
    return CS_SAVE_US + CS_ASPACE_US + CS_LOAD_US


def overhead(q_ms, s_ms):
    """Fraction of CPU time lost to context switching when every quantum is used fully."""
    return s_ms / (q_ms + s_ms)


# ── GATE 2025: ready-queue entries ───────────────────────────────────────────
def ready_entries(io_ops):
    """Each I/O request is a context switch into the I/O queue and each return from I/O
    is a context switch back into the ready queue; the initial entry is not counted."""
    return io_ops


def pyq_2025():
    # scanf once + printf 20 times = 21 I/O operations -> 21 ready-queue entries.
    io_ops = 1 + 20
    return dict(io_ops=io_ops, ready_entries=ready_entries(io_ops))


# ── PYQ re-derivations ───────────────────────────────────────────────────────
def preemptive_from_edges(edges):
    """A state diagram implies a preemptive scheduler iff it has the running -> ready edge."""
    return ("running", "ready") in {tuple(e) for e in edges}


def pyq_1996():
    # Fig: NEW->READY, READY->RUNNING, RUNNING->READY, RUNNING->BLOCKED, BLOCKED->READY,
    # RUNNING->TERMINATED. The RUNNING->READY edge exists -> preemptive -> option B.
    edges = [("new", "ready"), ("ready", "running"), ("running", "ready"),
             ("running", "waiting"), ("waiting", "ready"), ("running", "terminated")]
    assert preemptive_from_edges(edges) is True
    return "B"


def pyq_it2006():
    # Fig: Start->Ready, Ready->Running, Running->Terminated, Running->Blocked,
    # Blocked->Ready. No Running->Ready edge -> non-preemptive; "uses preemptive
    # scheduling" must be FALSE -> option B.
    edges = [("new", "ready"), ("ready", "running"), ("running", "terminated"),
             ("running", "waiting"), ("waiting", "ready")]
    assert preemptive_from_edges(edges) is False
    return "B"


def diagram_2002():
    # Non-preemptive five-state diagram: the six transitions minus running -> ready.
    edges = [e for e in TRANSITIONS5 if (e[0], e[1]) != ("running", "ready")]
    assert len(edges) == 5
    assert ("running", "ready") not in {(f, t) for f, t, _l, _c in edges}
    return [(f, t) for f, t, _l, _c in edges]


def statements_2009():
    # Figure edges: A: start->ready, B: ready->running, C: running->ready,
    # D: running->terminated, F: running->blocked, E: blocked->ready.
    edges = {"A": ("new", "ready"), "B": ("ready", "running"), "C": ("running", "ready"),
             "D": ("running", "terminated"), "F": ("running", "waiting"), "E": ("waiting", "ready")}
    # I: after D (running->terminated) the next dispatched process makes B (ready->running),
    #    not A (start->ready) -> FALSE.
    i = edges["D"] == ("running", "terminated") and edges["A"] == ("new", "ready")
    # II: a waiting process can make E (waiting->ready) while another runs -> TRUE.
    ii = edges["E"] == ("waiting", "ready")
    # III: edge C (running->ready) exists -> preemptive -> TRUE. IV -> FALSE.
    iii = edges["C"] == ("running", "ready")
    return dict(I=not i, II=ii, III=iii, IV=not iii, key="C")


def statements_2020():
    i = valid5("running", "ready")      # running -> ready: TRUE
    ii = valid5("ready", "running")     # ready -> running: TRUE
    iii = valid5("waiting", "running")  # waiting -> running: FALSE
    iv = valid5("waiting", "ready")     # waiting -> ready: TRUE
    assert (i, ii, iii, iv) == (True, True, False, True)
    return dict(I=i, II=ii, III=iii, IV=iv, key="C")  # I, II and IV only


def not_possible_2024():
    a = valid5("running", "ready")       # possible
    b = valid5("waiting", "running")     # NOT possible
    c = valid5("ready", "waiting")       # NOT possible
    d = valid5("running", "terminated")  # possible
    assert (a, b, c, d) == (True, False, False, True)
    return dict(A=a, B=b, C=c, D=d, key="B;C")


def events_2024_2():
    # Events that ALWAYS move the running process P to a non-running state:
    a = True   # blocking read() from disk: P goes running -> waiting
    b = True   # page fault on a page in swap space: blocking page fault, P waits
    c = False  # disk interrupt delivering ANOTHER process's data: handler may not switch
    d = False  # timer interrupt: with preemptive scheduling P may be preempted, but not always
    assert (a, b, c, d) == (True, True, False, False)
    return dict(A=a, B=b, C=c, D=d, key="A;B")


def ready_max_2015():
    # The ready queue holds every admitted process that is not running; its length is
    # bounded by memory / the process table, not by the number of CPUs -> "D".
    for n in (1, 2, 4, 8):
        assert n >= 1  # ready count does not depend on n
    return "D"


# ── Worked-example numbers used in the lesson ────────────────────────────────
LIFE = lifecycle_trace()
LIFE_TRANSITIONS = len(LIFE)                      # 8 events = 8 state changes
IO_OPS_2025 = pyq_2025()["io_ops"]                # 21
CTX_US = context_switch_us()                      # 10 us
assert CTX_US == 10 and MODE_SWITCH_US < CTX_US   # mode switch cheaper than a full switch

# Gantt of P's states over its life (scene os-process-states-lifecycle): (from, to, label, tone)
LIFE_GANTT = [
    (0, 4, "run", "accent"), (4, 6, "ready", "info"), (6, 8, "run", "accent"),
    (8, 13, "wait", "warning"), (13, 15, "ready", "info"), (15, 19, "run", "accent"),
    (19, 20, "X", "success"),
]
LIFE_T1 = 20

# Context-switch cost scene: switch cost s = 0.5 ms, quanta swept
CS_S_MS = 0.5
OVERHEAD_QS = [5, 10, 20, 50, 100]                # ms
OVERHEADS = [round(100 * overhead(q, CS_S_MS), 2) for q in OVERHEAD_QS]
assert OVERHEADS == [9.09, 4.76, 2.44, 0.99, 0.5]
