"""Reference library for OS Chapter 1, Lesson 5 (fork, exec and wait).

Everything numeric in content/gate-notes/os/01-processes/05-fork-exec-wait.md is
computed here and re-asserted in ch1_l05_fork-exec-wait.py:

- fork_loop(n)            `for (i = 0; i < n; i++) fork();` → 2^n − 1 children;
- fork_loop_cond(n, k)    forks only when i % k == 0 → 2^ceil(n/k) − 1 children;
- simulate(program, …)    a tiny interpreter for straight-line fork programs
                          (fork / forkif / print / wait / arithmetic / jumps),
                          used to re-derive every "how many times is this
                          printed / how many children" PYQ;
- tree(n)                 the process tree of n fork() calls (nodes + edges);
- fork_values(a0)         the GATE 2005 pattern (child a+5, parent a−5, same
                          virtual address);
- cow(pages, written)     copy-on-write: which pages end up copied;
- EXEC_FAMILY, WAIT_RULES  the exec family and wait() return rules;
- save_viz()              write/check a generated scene (same convention as
                          the other oslib files).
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


# ── Closed forms for fork in loops ───────────────────────────────────────────
def fork_loop(n):
    """`for (i = 0; i < n; i++) fork();` — every process runs every iteration.

    Total processes after n iterations: 2^n (each doubles), children 2^n − 1.
    """
    assert n >= 0
    total = 2 ** n
    return {"children": total - 1, "total": total}


def fork_loop_cond(n, k):
    """`for (i = 0; i < n; i++) if (i % k == 0) fork();` — only the iterations with
    i % k == 0 fork. There are ceil(n / k) such iterations, each doubling the
    process count, so children = 2^ceil(n/k) − 1. (GATE 2019: n=10, k=2 → 2^5 − 1 = 31.)
    """
    import math
    assert n >= 0 and k >= 1
    m = math.ceil(n / k)
    total = 2 ** m
    return {"forking_iterations": m, "children": total - 1, "total": total}


def fork_if_else(n):
    """`for (i = 0; i < n; i++) { if (fork() == 0) continue; break; }` (GATE 2026-1).

    Every iteration: each live process forks; the child continues the loop, the
    parent breaks out. One chain survives, so the processes that reach the end
    are n + 1 and each prints once; children created: n.
    """
    assert n >= 0
    return {"printers": n + 1, "children": n, "total": n + 1}


# ── A tiny interpreter for fork programs ─────────────────────────────────────
# Instructions (tuples):
#   ("label", name)                no-op, jump target
#   ("set", var, val)              var = val
#   ("inc", var) / ("dec", var)    var ±= 1
#   ("fork",)                      split: child continues at pc+1, parent gets child pid
#   ("forkif", var, tlabel, flabel)  like fork but child gets var=0 → tlabel,
#                                  parent gets var=child_pid → flabel
#   ("print", text)                append text to this process's output
#   ("wait",)                      reap one child if any (else returns −1: no-op)
#   ("if", var, op, val, label)    jump to label if vars[var] op val
#   ("ifmod0", var, k, label)      jump if vars[var] % k == 0
#   ("goto", label)
#   ("end",)                       process exits
OPS = {"==", "!=", "<", "<=", ">", ">="}


def simulate(program, init_vars=None, max_steps=100000):
    """Run a fork program. Returns {"prints": [...], "children": total forked,
    "total": processes that ran, "tree": {pid: parent_pid}}.

    Scheduling is round-robin over runnable processes; every op is atomic and
    memory is private per process, so the print/children counts do not depend
    on the schedule.
    """
    labels = {}
    for i, ins in enumerate(program):
        if ins[0] == "label":
            labels[ins[1]] = i

    procs = {}          # pid → dict(pc, vars, children, parent, alive, out)
    ready = []          # pids, round-robin
    next_pid = [1]

    def spawn(pc, vars_, parent):
        pid = next_pid[0]
        next_pid[0] += 1
        procs[pid] = {"pc": pc, "vars": dict(vars_), "children": [], "parent": parent,
                      "alive": True, "out": []}
        ready.append(pid)
        return pid

    root = spawn(0, dict(init_vars or {}), 0)
    tree = {root: 0}
    total_forks = 0
    steps = 0
    while ready:
        steps += 1
        assert steps <= max_steps, "runaway program (missing end?)"
        pid = ready.pop(0)
        p = procs[pid]
        if not p["alive"]:
            continue
        ins = program[p["pc"]]
        op = ins[0]
        npc = p["pc"] + 1
        if op == "label":
            pass
        elif op == "set":
            p["vars"][ins[1]] = ins[2]
        elif op == "inc":
            p["vars"][ins[1]] += 1
        elif op == "dec":
            p["vars"][ins[1]] -= 1
        elif op == "fork":
            child = spawn(npc, p["vars"], pid)
            p["children"].append(child)
            tree[child] = pid
            total_forks += 1
        elif op == "forkif":
            _, var, tlabel, flabel = ins
            child = spawn(labels[tlabel], p["vars"], pid)
            procs[child]["vars"][var] = 0
            p["children"].append(child)
            tree[child] = pid
            p["vars"][var] = child
            total_forks += 1
            npc = labels[flabel]
        elif op == "print":
            p["out"].append(ins[1])
        elif op == "wait":
            if p["children"]:
                p["children"].pop(0)   # reap one zombie
        elif op == "if":
            _, var, o, val, label = ins
            assert o in OPS
            lhs = p["vars"][var]
            ok = {"==": lhs == val, "!=": lhs != val, "<": lhs < val,
                  "<=": lhs <= val, ">": lhs > val, ">=": lhs >= val}[o]
            if ok:
                npc = labels[label]
        elif op == "ifmod0":
            _, var, k, label = ins
            if p["vars"][var] % k == 0:
                npc = labels[label]
        elif op == "goto":
            npc = labels[ins[1]]
        elif op == "end":
            p["alive"] = False
        else:
            raise ValueError(f"bad op {ins}")
        p["pc"] = npc
        if p["alive"]:
            ready.append(pid)
    prints = []
    for pid in sorted(procs):
        prints.extend(procs[pid]["out"])
    return {"prints": prints, "children": total_forks, "total": len(procs),
            "tree": tree, "n_procs": len(procs)}


# The exact programs of the PYQs, as instruction lists.
def pyq_2019(n=10):
    # for (i=0; i<10; i++) if (i%2 == 0) fork();
    return simulate([
        ("set", "i", 0),
        ("label", "loop"),
        ("if", "i", ">=", n, "done"),
        ("ifmod0", "i", 2, "dofork"),
        ("goto", "cont"),
        ("label", "dofork"),
        ("fork",),
        ("label", "cont"),
        ("inc", "i"),
        ("goto", "loop"),
        ("label", "done"),
        ("end",),
    ])


def pyq_2024(x0=3):
    # int x = 3; while (x > 0) { fork(); printf("hello"); wait(NULL); x--; }
    return simulate([
        ("set", "x", x0),
        ("label", "loop"),
        ("if", "x", "<=", 0, "done"),
        ("fork",),
        ("print", "hello"),
        ("wait",),
        ("dec", "x"),
        ("goto", "loop"),
        ("label", "done"),
        ("end",),
    ])


def pyq_2026(n=3):
    # for (i = 0; i < 3; i++){ if (fork() == 0){ continue; } break; } printf("Hello!");
    return simulate([
        ("set", "i", 0),
        ("label", "loop"),
        ("if", "i", ">=", n, "done"),
        ("forkif", "f", "child", "parent"),
        ("label", "child"),
        ("goto", "cont"),
        ("label", "parent"),
        ("goto", "done"),
        ("label", "cont"),
        ("inc", "i"),
        ("goto", "loop"),
        ("label", "done"),
        ("print", "Hello!"),
        ("end",),
    ])


def pyq_print_after_forks(n):
    # fork(); … n times in a row; then printf("x");
    prog = [("fork",)] * n + [("print", "x"), ("end",)]
    return simulate(prog)


# ── The process tree of n fork() calls ───────────────────────────────────────
def tree(n):
    """Process tree of `fork();` repeated n times, nodes numbered like a heap:
    root = 1, children of p are 2p and 2p+1. Total 2^n nodes, 2^n − 1 edges.
    """
    assert n >= 0
    total = 2 ** n
    edges = []
    for p in range(1, total + 1):
        for c in (2 * p, 2 * p + 1):
            if c <= total:
                edges.append((p, c))
    return {"nodes": list(range(1, total + 1)), "edges": edges, "root": 1,
            "children": total - 1, "total": total}


# ── fork() return values / GATE 2005 ─────────────────────────────────────────
def fork_values(a0):
    """if (fork() == 0) a = a+5; else a = a−5; — child and parent values.

    The child gets a COPY of the address space: a has the same VIRTUAL address in
    both, but the values diverge after the branches run.
    """
    return {"parent_a": a0 - 5, "child_a": a0 + 5, "same_virtual_address": True,
            "parent_plus_10_eq_child": (a0 - 5) + 10 == a0 + 5}


# ── Copy-on-write ────────────────────────────────────────────────────────────
def cow(pages, written):
    """After fork with COW on an address space of `pages` data pages, the child
    writes `written` of them. Data pages are copied only when written; the page
    table itself is always duplicated. Returns per-page state and totals.
    """
    assert 0 <= written <= pages
    state = ["cow-shared"] * pages
    for i in range(written):
        state[i] = "copied"
    return {"pages": pages, "written": written, "copied": written,
            "shared": pages - written, "state": state,
            "without_cow_copied": pages}


# ── The exec family and wait rules ───────────────────────────────────────────
EXEC_FAMILY = [
    ("execl", "execl(path, arg0, …, NULL)", "argument list"),
    ("execle", "execle(path, arg0, …, NULL, envp)", "list + own environment"),
    ("execv", "execv(path, argv)", "argument vector"),
    ("execve", "execve(path, argv, envp)", "the system call underneath all of them"),
    ("execlp", "execlp(file, arg0, …, NULL)", "searches PATH, like the shell"),
    ("execvp", "execvp(file, argv)", "PATH search + vector"),
]

WAIT_RULES = [
    ("wait(&status)", "blocks until ANY child terminates; returns its pid",
     "status read with WIFEXITED / WEXITSTATUS / WIFSIGNALED"),
    ("waitpid(pid, &status, 0)", "blocks until THAT child terminates; returns pid",
     "pid = −1 waits for any child, like wait()"),
    ("waitpid(pid, &status, WNOHANG)", "returns 0 at once if the child still runs",
     "the non-blocking poll"),
    ("wait(…) with no children", "returns −1 at once, errno = ECHILD", "nothing to reap"),
]


if __name__ == "__main__":
    # Self-test on hand-checkable cases.
    assert fork_loop(3) == {"children": 7, "total": 8}
    assert fork_loop(4)["children"] == 15
    assert fork_loop(0) == {"children": 0, "total": 1}
    assert fork_loop_cond(10, 2) == {"forking_iterations": 5, "children": 31, "total": 32}
    assert fork_loop_cond(4, 2)["children"] == 3
    assert fork_if_else(3) == {"printers": 4, "children": 3, "total": 4}
    assert fork_if_else(0)["printers"] == 1
    r = pyq_2019()
    assert r["children"] == 31 and r["total"] == 32, r
    r = pyq_2024()
    assert r["prints"] == ["hello"] * 14 and r["children"] == 7 and r["total"] == 8, r
    r = pyq_2026()
    assert r["prints"] == ["Hello!"] * 4 and r["children"] == 3, r
    assert len(pyq_print_after_forks(2)["prints"]) == 4
    assert len(pyq_print_after_forks(3)["prints"]) == 8
    t = tree(3)
    assert t["total"] == 8 and t["children"] == 7 and len(t["edges"]) == 7
    assert tree(0)["nodes"] == [1] and tree(0)["edges"] == []
    fv = fork_values(0)
    assert fv["parent_a"] == -5 and fv["child_a"] == 5 and fv["parent_plus_10_eq_child"]
    c = cow(16, 5)
    assert c["copied"] == 5 and c["shared"] == 11 and c["without_cow_copied"] == 16
    print("oslib_c1_05: ok")
