"""Reference library for OS Chapter 1, Lesson 6 (threads).

Everything numeric in content/gate-notes/os/01-processes/06-threads.md is
computed here and re-asserted in ch1_l06_threads.py:

- SHARED / PRIVATE   what the threads of one process share vs keep private
                     (drives the shared/private scene and the PYQ keys);
- cost model         illustrative typical create/switch costs (µs) and the
                     page-table copy a fork pays vs a thread (computed);
- model_map()        many-to-one / one-to-one / many-to-many mappings;
- ult_block/klt_block  what a blocking system call does in each model;
- counter_run()      a two-thread shared-counter interleaving simulator
                     (the lost-update scene);
- THREAD_CTX_SAVE / PROCESS_CTX_SAVE  what a context switch must save;
- PTHREAD_PROG_*     the two POSIX programs and their exact output.
"""
from fractions import Fraction as F

# ── What threads share vs keep private ──────────────────────────────────────
# (item, shared?) — the address space is shared as a whole; the CPU state and
# the stack are per thread.
SHARED = [
    ("code (text) segment", True),
    ("data segment (global variables)", True),
    ("heap", True),
    ("open files (file-descriptor table)", True),
    ("address space / page table", True),
    ("process id and signal handlers", True),
    ("child processes", True),
]
PRIVATE = [
    ("stack", False),
    ("registers", False),
    ("program counter", False),
    ("stack pointer", False),
    ("thread id", False),
    ("thread-local storage", False),
    ("per-thread signal mask (POSIX)", False),
]
ITEMS = SHARED + PRIVATE


def is_shared(item):
    for name, sh in ITEMS:
        if name == item:
            return sh
    raise KeyError(item)


# ── Cost model (illustrative typical values used in this lesson) ────────────
# A fork() copies page tables and kernel structures; a pthread_create only
# allocates a stack and a thread control block. A process context switch also
# switches the address space (TLB flush); a same-process thread switch does not.
PROC_CREATE_US = 1000     # fork + new address space
THREAD_CREATE_US = 50     # pthread_create
PROC_SWITCH_US = 10       # context switch between processes
THREAD_SWITCH_US = 2      # context switch between threads of one process
PAGE_SIZE = 4096
PTE_BYTES = 8
PROC_ADDR_BYTES = 4 * 1024 * 1024   # a 4 MB process address space


def create_ratio():
    return F(PROC_CREATE_US, THREAD_CREATE_US)


def switch_ratio():
    return F(PROC_SWITCH_US, THREAD_SWITCH_US)


def page_table_entries(addr_bytes=PROC_ADDR_BYTES, page=PAGE_SIZE):
    return addr_bytes // page


def fork_page_table_bytes():
    """Bytes of page table a fork copies; a thread copies none."""
    return page_table_entries() * PTE_BYTES


def cost_of(n, per_us):
    return F(n * per_us, 1000)  # milliseconds


# ── Multithreading models ───────────────────────────────────────────────────
def model_map(model, n_user, n_lwp=2):
    """How many kernel-level entities serve n_user user threads."""
    if model == "many-to-one":
        return 1
    if model == "one-to-one":
        return n_user
    if model == "many-to-many":
        return min(n_user, n_lwp)
    raise ValueError(model)


def ult_block(n_user, blocking_idx):
    """Many-to-one: one user thread's blocking system call blocks the only
    kernel entity, hence the WHOLE process — all user threads."""
    return list(range(n_user))


def klt_block(n_kernel, blocking_idx):
    """One-to-one: a blocking system call blocks only its own kernel thread."""
    return [blocking_idx]


# ── Two threads on a shared counter (the lost update) ───────────────────────
# Each increment compiles to three steps: load shared->reg, add 1, store.
STEPS_OF_INCREMENT = ("load", "add", "store")


def counter_run(schedule, threads=("T1", "T2")):
    """schedule: list of (thread, step) with step in {'load','add','store'}.
    Returns (final_value_of_shared, lost_updates). Works for any thread names."""
    shared = 0
    regs = {t: 0 for t in threads}
    done = {t: 0 for t in threads}  # completed increments
    for th, step in schedule:
        if step == "load":
            regs[th] = shared
        elif step == "add":
            regs[th] += 1
        elif step == "store":
            shared = regs[th]
            done[th] += 1
    total = sum(done.values())
    return shared, total - shared  # lost updates


def good_schedule(n):
    """Each thread finishes its increment before the other starts: no loss."""
    out = []
    for th in ("T1", "T2"):
        for _ in range(n):
            for s in STEPS_OF_INCREMENT:
                out.append((th, s))
    return out


def bad_schedule():
    """The classic lost update: T1 loads, T2 loads/adds/stores, T1 adds/stores."""
    return [("T1", "load"), ("T2", "load"), ("T2", "add"), ("T2", "store"),
            ("T1", "add"), ("T1", "store")]


def bad_schedule_2():
    """Mirror image: T2 loads first, T1 loads, T1 adds/stores, then T2 — still one lost update."""
    return [("T2", "load"), ("T1", "load"), ("T1", "add"), ("T1", "store"),
            ("T2", "add"), ("T2", "store")]


def bad_schedule_3():
    """Three threads all load before any store: only the last store survives (2 lost)."""
    sched = [("T1", "load"), ("T2", "load"), ("T3", "load")]
    for th in ("T3", "T2", "T1"):
        sched += [(th, "add"), (th, "store")]
    return sched


# ── Context switch: what must be saved ──────────────────────────────────────
THREAD_CTX_SAVE = ["program counter", "stack pointer", "general-purpose registers",
                   "condition flags"]
PROCESS_CTX_SAVE = THREAD_CTX_SAVE + ["page-table base register (CR3)",
                                       "kernel stack", "address-space id"]
SAME_PROCESS_NOT_SAVED = ["page-table base register", "open-file table",
                          "signal handlers", "address space"]


def saves_on_thread_switch(item):
    """T1->T2 of the SAME process: CPU state is saved, memory state is not."""
    return item in THREAD_CTX_SAVE


# ── The two POSIX programs shown in the lesson ──────────────────────────────
PTHREAD_PROG_1 = """#include <stdio.h>
#include <pthread.h>

int shared = 0;                    /* data segment: every thread sees this */

void *worker(void *arg) {
    int id = *(int *)arg;          /* private copy: on this thread's stack */
    shared += 100;                 /* both threads update the SAME variable */
    printf("thread %d: shared = %d\\n", id, shared);
    return NULL;                   /* ending a thread: return or pthread_exit */
}

int main(void) {
    pthread_t t1, t2;
    int a = 1, b = 2;
    pthread_create(&t1, NULL, worker, &a);   /* t1 runs worker(&a) */
    pthread_join(t1, NULL);                   /* main waits for t1 to finish */
    pthread_create(&t2, NULL, worker, &b);
    pthread_join(t2, NULL);
    printf("main: shared = %d\\n", shared);
    return 0;
}
"""

PTHREAD_PROG_1_OUT = ("thread 1: shared = 100\n"
                      "thread 2: shared = 200\n"
                      "main: shared = 200\n")

PTHREAD_PROG_2 = """#include <stdio.h>
#include <pthread.h>

void *worker(void *arg) {
    int id = *(int *)arg;
    int local = id * 10;   /* a local: stored on THIS thread's own stack */
    printf("thread %d: local = %d\\n", id, local);
    return NULL;
}

int main(void) {
    pthread_t t1, t2;
    int a = 1, b = 2;
    pthread_create(&t1, NULL, worker, &a);
    pthread_join(t1, NULL);
    pthread_create(&t2, NULL, worker, &b);
    pthread_join(t2, NULL);
    printf("main: each thread used its own stack\\n");
    return 0;
}
"""

PTHREAD_PROG_2_OUT = ("thread 1: local = 10\n"
                      "thread 2: local = 20\n"
                      "main: each thread used its own stack\n")

# The lines of the worker function, used by the pthread code scene.
WORKER_LINES = [
    "int shared = 0;",
    "void *worker(void *arg) {",
    "  int id = *(int *)arg;",
    "  shared += 100;",
    "  printf(...);",
    "  return NULL;",
    "}",
]

if __name__ == "__main__":
    assert create_ratio() == 20 and switch_ratio() == 5
    assert page_table_entries() == 1024 and fork_page_table_bytes() == 8192
    assert cost_of(1000, THREAD_CREATE_US) == 50 and cost_of(1000, PROC_CREATE_US) == 1000
    assert model_map("many-to-one", 5) == 1
    assert model_map("one-to-one", 5) == 5
    assert model_map("many-to-many", 5, 2) == 2 and model_map("many-to-many", 1, 2) == 1
    assert ult_block(3, 1) == [0, 1, 2]
    assert klt_block(3, 1) == [1]
    assert counter_run(good_schedule(1)) == (2, 0)
    assert counter_run(bad_schedule()) == (1, 1)
    assert counter_run(bad_schedule_2()) == (1, 1)
    assert counter_run(bad_schedule_3(), threads=("T1", "T2", "T3")) == (1, 2)
    assert saves_on_thread_switch("program counter") and not saves_on_thread_switch("page-table base register")
    assert all(is_shared(x) for x, _ in SHARED) and not any(is_shared(x) for x, _ in PRIVATE)
    print("oslib_c1_06: ok")
