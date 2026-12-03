"""Reference library for OS Chapter 1, Lesson 1 (kinds of operating systems).

Everything numeric in content/gate-notes/os/01-processes/01-kinds-of-os.md is
computed here and re-asserted in ch1_l01_kinds-of-os.py:

- simulate()   a discrete-event single-CPU multiprogramming simulator
               (FIFO ready queue, non-preemptive CPU bursts, one I/O device
               per process so I/O overlaps) returning the Gantt segments,
               makespan, busy/idle time and utilisation;
- util_model() the probabilistic CPU-utilisation model U(n) = 1 - p^n;
- spooling()   the printer-spool timeline and the CPU time it saves;
- lpt()        two-CPU load balancing (longest processing time first);
- split_work() a distributed split with communication overhead;
- rms()        rate-monotonic schedulability check and a schedule;
- battery()    phone power-state duty cycle and battery life;
- BOOT, INTERRUPT, KINDS   the step data for the boot, interrupt and
               classification scenes.
"""
from fractions import Fraction as F


# ── Multiprogramming simulator ──────────────────────────────────────────────
# A job is (name, phases) with phases alternating cpu/io, starting with cpu:
#   ("A", [("cpu", 30), ("io", 70), ("cpu", 30)])
def simulate(jobs):
    """Run jobs on one CPU. Returns (segments, makespan, busy, idle).

    segments: list of (start, end, label); label is the job name or 'idle'.
    A running job keeps the CPU for its whole CPU burst (non-preemptive);
    when it moves to I/O it is out of the ready queue until the I/O ends.
    """
    phases = {name: list(ph) for name, ph in jobs}
    idx = {name: 0 for name, _ in jobs}
    queue = [name for name, _ in jobs]
    io = {}          # name -> time its I/O ends
    t = 0
    seg = []
    done = set()
    while len(done) < len(jobs):
        if queue:
            name = queue.pop(0)
            kind, n = phases[name][idx[name]]
            assert kind == "cpu", "a job must start (and alternate) with cpu"
            seg.append((t, t + n, name))
            t += n
            idx[name] += 1
            if idx[name] < len(phases[name]):
                kind2, n2 = phases[name][idx[name]]
                assert kind2 == "io"
                io[name] = t + n2
                idx[name] += 1
            else:
                done.add(name)
        elif io:
            nxt = min(io.values())
            if nxt > t:
                seg.append((t, nxt, "idle"))
                t = nxt
            for name in [n for n, tt in io.items() if tt == nxt]:
                del io[name]
                if idx[name] < len(phases[name]):
                    queue.append(name)
                else:
                    done.add(name)
        else:
            break
    makespan = t
    busy = sum(e - s for s, e, l in seg if l != "idle")
    return seg, makespan, busy, makespan - busy


def util(seg, makespan):
    busy = sum(e - s for s, e, l in seg if l != "idle")
    return F(busy, makespan)


# The lesson's running example: one I/O-heavy job and one CPU-heavy job.
JOB_A = ("A", [("cpu", 30), ("io", 70), ("cpu", 30)])
JOB_B = ("B", [("cpu", 80), ("io", 20), ("cpu", 20)])
JOB_C = ("C", [("cpu", 10), ("io", 90), ("cpu", 10)])

# ── Probabilistic utilisation model: U(n) = 1 - p^n ─────────────────────────
def util_model(n, p):
    """CPU utilisation with n processes, each waiting for I/O a fraction p of the time."""
    return 1 - F(p) ** n


# ── Spooling ────────────────────────────────────────────────────────────────
def spooling(n_jobs, lines_per_job, printer_lines_per_min, cpu_min_per_job):
    """Jobs print lines_per_job each; the printer does printer_lines_per_min.

    Returns (cpu_busy_min, printer_busy_min, makespan, blocked_min_without_spool).
    With spooling the CPU only spends cpu_min_per_job per job; the printer
    drains the spool in the background. Without spooling the CPU blocks on the
    printer for the whole printing time.
    """
    cpu_busy = n_jobs * cpu_min_per_job
    print_min = F(n_jobs * lines_per_job, printer_lines_per_min)
    makespan = max(F(cpu_busy), print_min)
    return F(cpu_busy), print_min, makespan, print_min


# ── Multiprocessing: two CPUs, LPT assignment ───────────────────────────────
def lpt(jobs):
    """jobs: [(name, minutes)]. Assign longest-first to the less loaded CPU.
    Returns (cpu1, cpu2) as lists of (name, minutes), and the makespan."""
    cpus = [[], []]
    load = [0, 0]
    for name, m in sorted(jobs, key=lambda j: -j[1]):
        i = 0 if load[0] <= load[1] else 1
        cpus[i].append((name, m))
        load[i] += m
    return cpus[0], cpus[1], max(load)


def single_cpu_makespan(jobs):
    return sum(m for _, m in jobs)


# ── Distributed: split work over nodes with communication overhead ──────────
def split_work(total, nodes, comm_ms):
    """total ms of work split evenly over `nodes` nodes, plus comm_ms per
    message sent to each other node (one gather at the end)."""
    per = F(total, nodes)
    return per + comm_ms * (nodes - 1)


# ── Real-time: rate-monotonic check and schedule ────────────────────────────
def rms_bound(n):
    """The rate-monotonic utilisation bound n(2^(1/n) - 1)."""
    return n * (2 ** (1 / n) - 1)


def rms_schedule(tasks, horizon):
    """tasks: [(name, C, period)], rate-monotonic order (smaller period first).
    Returns (segments, missed) over [0, horizon). segments: (start, end, label);
    missed: (deadline, name) of every instance that finished after its deadline."""
    order = sorted(tasks, key=lambda t: t[2])
    released = []
    for name, c, p in order:
        k = 0
        while k * p < horizon:
            released.append([k * p, k * p + p, name, c])
            k += 1
    t = 0
    seg = []
    missed = []
    while t < horizon:
        ready = [r for r in released if r[0] <= t and r[3] > 0]
        ready.sort(key=lambda r: (r[1], r[0]))
        if not ready:
            nxt = min([r[0] for r in released if r[0] > t] + [horizon])
            if nxt > t:
                seg.append((t, nxt, "idle"))
                t = nxt
            continue
        r = ready[0]
        run = min(r[3], horizon - t)
        seg.append((t, t + run, r[2]))
        r[3] -= run
        t += run
        if r[3] == 0 and t > r[1]:
            missed.append((r[1], r[2]))
    return seg, missed


# ── Mobile: power states and battery life ───────────────────────────────────
def battery(capacity_mah, states, duty):
    """states: [(name, current_mA)], duty: matching fractions (sum to 1).
    Returns (avg_current_mA, life_hours)."""
    assert abs(sum(duty) - 1) < 1e-9
    avg = sum(F(mA) * F(d) for (_, mA), d in zip(states, duty))
    return avg, F(capacity_mah) / avg


# ── Step data for the boot and interrupt scenes ─────────────────────────────
BOOT = [
    ("power", "Power on", "The CPU starts executing at a fixed address in ROM (the reset vector)."),
    ("rom", "ROM firmware", "BIOS/UEFI firmware in ROM takes over; it knows the basic hardware."),
    ("post", "POST", "Power-on self test: memory, keyboard, devices are checked."),
    ("bootdev", "Find boot device", "Firmware reads the boot order and picks a disk/USB/network."),
    ("loader", "Bootloader", "The first sector's bootloader is loaded into memory and run."),
    ("kernel", "Kernel", "The bootloader loads the OS kernel image into memory and jumps to it."),
    ("init", "First process", "The kernel initialises drivers and starts init (PID 1): services, then the login prompt."),
]

INTERRUPT = [
    ("run", "User program running", "The CPU executes the program in user mode; the mode bit is 0."),
    ("signal", "Device raises interrupt", "A hardware line (or a trap) signals the CPU; the current instruction finishes first."),
    ("save", "Save state, enter kernel mode", "The CPU pushes the program counter and status register on the kernel stack and sets the mode bit to 1."),
    ("vector", "Jump to the ISR", "The interrupt number indexes the interrupt vector table; the CPU jumps to the handler's address."),
    ("isr", "Interrupt service routine", "The handler saves registers, talks to the device (reads data, acknowledges), and restores them."),
    ("ret", "Return from interrupt", "The saved PC and status are popped; the mode bit returns to 0 and the program resumes exactly where it stopped."),
]

KINDS = [
    ("batch", "Batch", "Jobs run one after another with no user present; the resident monitor in memory loads the next job."),
    ("multiprogramming", "Multiprogramming", "Several jobs live in memory; when one waits for I/O the CPU runs another."),
    ("time-sharing", "Time sharing", "Many interactive users share one CPU in small time slices; each feels they have the machine."),
    ("multiprocessing", "Multiprocessing", "Several CPUs in one computer; jobs are spread over them."),
    ("distributed", "Distributed", "Several whole computers connected by a network, appearing as one system."),
    ("real-time", "Real-time", "Answers must be correct by a deadline, not just eventually."),
    ("embedded", "Embedded", "A fixed job inside a device (washing machine, car ECU), often with no user at all."),
    ("mobile", "Mobile", "A full OS for a phone/tablet: touch, battery, radios, apps."),
]


def fmt(x):
    x = F(x)
    return str(x.numerator) if x.denominator == 1 else f"{x.numerator}/{x.denominator}"


def pct(x, digits=1):
    return round(float(100 * F(x)), digits)


if __name__ == "__main__":
    # Self-test on hand-checkable cases.
    seg, mk, busy, idle = simulate([JOB_A])
    assert seg == [(0, 30, "A"), (30, 100, "idle"), (100, 130, "A")]
    assert (mk, busy, idle) == (130, 60, 70) and util(seg, mk) == F(6, 13)
    seg, mk, busy, idle = simulate([JOB_A, JOB_B])
    assert seg == [(0, 30, "A"), (30, 110, "B"), (110, 140, "A"), (140, 160, "B")]
    assert (mk, busy, idle) == (160, 160, 0) and util(seg, mk) == 1
    assert [util_model(n, F(1, 2)) for n in range(1, 5)] == [F(1, 2), F(3, 4), F(7, 8), F(15, 16)]
    cpu, prt, mk, blocked = spooling(3, 300, 150, 1)
    assert (cpu, prt, mk, blocked) == (3, 6, 6, 6)
    c1, c2, mk = lpt([("A", 12), ("B", 8), ("C", 6), ("D", 4)])
    assert mk == 16 and sum(m for _, m in c1) + sum(m for _, m in c2) == 30
    assert F(30, 16) == F(15, 8)  # speedup 1.875
    assert split_work(120, 3, 8) == 56
    assert abs(rms_bound(2) - 0.8284271) < 1e-6
    seg, missed = rms_schedule([("T1", 3, 10), ("T2", 4, 20)], 20)
    assert seg == [(0, 3, "T1"), (3, 7, "T2"), (7, 10, "idle"), (10, 13, "T1"), (13, 20, "idle")] and missed == []
    seg, missed = rms_schedule([("T1", 9, 10), ("T2", 4, 20)], 40)
    assert missed == [(20, "T1"), (30, "T1")]
    avg, life = battery(4000, [("active", 200), ("idle", 20), ("sleep", F(1, 2))], [F(2, 100), F(8, 100), F(9, 10)])
    assert avg == F(121, 20) and life == F(80000, 121)  # 6.05 mA, ~661 h
    print("oslib_c1_01: ok")
