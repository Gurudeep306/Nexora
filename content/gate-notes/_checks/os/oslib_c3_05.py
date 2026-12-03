"""Reference library for OS Chapter 3, Lesson 5 (precedence graphs, fork/join,
parbegin/parend).

Everything the lesson and its scenes claim is computed here:

- precedence graphs: reachability, transitive reduction, enumeration and
  counting of topological orders (the legal execution orders);
- a parbegin/parend parser that derives the precedence edges of a program;
- a fork/join simulator (GATE's countdown-latch reading of join) that derives
  the happens-before edges of a program by exploring every schedule;
- deriving edges from a cobegin/coend + semaphore program (each V(x) by Si
  creates an edge Si -> Sj for the branch that runs P(x));
- enforcing a precedence graph with semaphores (one per edge of the
  transitive reduction, initialised to 0) and a deterministic walker used by
  the scene generator;
- an explorer that enumerates all interleavings that respect a precedence
  graph, to count possible outputs and possible final values of shared
  variables;
- Bernstein's conditions (read/write sets) for whether two statements may
  run concurrently;
- series-parallel recognition (when a graph can be written with parbegin/
  parend alone);
- the lesson's POSIX C programs, compiled and run in the check script.
"""
import pathlib
import sys
from fractions import Fraction

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from schedlib import save_viz, fmt  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parents[4]
CONTENT = ROOT / "content" / "gate-notes" / "os"


# ── 1. Precedence graphs ────────────────────────────────────────────────────
def preds_succs(nodes, edges):
    preds = {n: set() for n in nodes}
    succs = {n: set() for n in nodes}
    for u, v in edges:
        preds[v].add(u)
        succs[u].add(v)
    return preds, succs


def reachability(nodes, edges):
    """node -> set of nodes reachable through a path of length >= 1."""
    _, succs = preds_succs(nodes, edges)
    reach = {}
    for n in nodes:
        seen = set()
        stack = list(succs[n])
        while stack:
            x = stack.pop()
            if x in seen:
                continue
            seen.add(x)
            stack.extend(succs[x])
        reach[n] = seen
    return reach


def is_dag(nodes, edges):
    reach = reachability(nodes, edges)
    return all(n not in reach[n] for n in nodes)


def transitive_reduction(nodes, edges):
    """The minimal edge set with the same reachability (DAGs only)."""
    assert is_dag(nodes, edges)
    reach = reachability(nodes, edges)
    _, succs = preds_succs(nodes, edges)
    tr = set()
    for u, v in edges:
        if any(w != v and v in reach[w] for w in succs[u]):
            continue  # a longer path u -> ... -> v exists
        tr.add((u, v))
    return tr


def all_topo_orders(nodes, edges, limit=200000):
    """Every linear extension (legal execution order) of the DAG."""
    assert is_dag(nodes, edges)
    preds, _ = preds_succs(nodes, edges)
    orders = []
    remaining = set(nodes)
    order = []

    def rec():
        if len(orders) >= limit:
            return
        if not remaining:
            orders.append(tuple(order))
            return
        ready = sorted(n for n in remaining if preds[n] <= set(order))
        for n in ready:
            remaining.discard(n)
            order.append(n)
            rec()
            order.pop()
            remaining.add(n)

    rec()
    return orders


def count_topo_orders(nodes, edges):
    return len(all_topo_orders(nodes, edges))


# ── 2. parbegin/parend ──────────────────────────────────────────────────────
# Grammar (the GATE notation):
#   program := seq
#   seq     := item (';' item)* ';'?
#   item    := 'parbegin' seq (';' seq)* 'parend'
#            | 'begin' seq 'end'
#            | statement            (a label like S3, or 'S2:S4' = S2; S4)
# Each item computes (firsts, lasts): the statements that may run first / last.

def _tokenize(text):
    import re
    toks = re.findall(r"[A-Za-z_][A-Za-z0-9_]*|[;:()]", text)
    out = []
    for t in toks:
        low = t.lower()
        if low in ("parbegin", "parend", "begin", "end", "cobegin", "coend"):
            out.append(low)
        elif t in ";:":
            out.append(";")
        else:
            out.append(t)
    # drop empty statements between consecutive separators
    res = []
    for t in out:
        if t == ";" and res and res[-1] == ";":
            continue
        res.append(t)
    while res and res[-1] == ";":
        res.pop()
    if res and res[0] == ";":
        res.pop(0)
    return res


class _Parser:
    def __init__(self, toks):
        self.toks = toks
        self.i = 0
        self.edges = set()
        self.nodes = []

    def peek(self):
        return self.toks[self.i] if self.i < len(self.toks) else None

    def next(self):
        t = self.toks[self.i]
        self.i += 1
        return t

    def seq(self):
        """Returns (firsts, lasts) as sets of statement ids."""
        items = []
        while self.peek() is not None and self.peek() not in ("parend", "end", "coend"):
            if self.peek() == ";":
                self.next()
                continue
            items.append(self.item())
        firsts, lasts = set(), set()
        for k, (f, l) in enumerate(items):
            if k > 0:
                for a in items[k - 1][1]:
                    for b in f:
                        self.edges.add((a, b))
        if items:
            firsts = items[0][0]
            lasts = items[-1][1]
        return firsts, lasts

    def item(self):
        t = self.peek()
        if t in ("parbegin", "cobegin"):
            self.next()
            endkw = "parend" if t == "parbegin" else "coend"
            branches = []
            while self.peek() is not None and self.peek() != endkw:
                if self.peek() == ";":
                    self.next()
                    continue
                branches.append(self.item())
            self.next()  # consume parend/coend
            firsts = set().union(*[b[0] for b in branches]) if branches else set()
            lasts = set().union(*[b[1] for b in branches]) if branches else set()
            return firsts, lasts
        if t == "begin":
            self.next()
            r = self.seq()
            assert self.next() == "end"
            return r
        # a statement label, possibly 'S2:S4' already split into S2 ; S4
        label = self.next()
        for part in label.replace(",", " ").split():
            self.nodes.append(part)
        return {label}, {label}


def parbegin_edges(text):
    """Parse a parbegin/parend (or cobegin/coend) program; returns (nodes, edges)."""
    p = _Parser(_tokenize(text))
    p.seq()
    return p.nodes, p.edges


# ── 3. fork/join (GATE 1996 semantics) ──────────────────────────────────────
# join x: x := x - 1; if the new value is NOT 0 the calling process TERMINATES;
# if it is 0 the process continues after the join. So of the k processes that
# join a counter initialised to k, exactly the last one survives.
# fork L: spawn a new process starting at label L; the parent continues.

def forkjoin_edges(code, counters):
    """code: list of (label, op) where op is one of
       ('set', var, val), ('fork', label), ('stmt', name), ('join', var),
       ('goto', label), ('end',).
    Explore every schedule; edge a->b iff in EVERY complete run some execution
    of statement a precedes the FIRST execution of statement b (happens-before
    on statements). Returns (nodes, edges, runs)."""
    labels = {}
    for idx, (lab, op) in enumerate(code):
        if lab:
            labels[lab] = idx
    start = 0

    def init2():
        return {"pc": [start], "cnt": dict(counters),
                "done": [False], "ran": set(), "order": []}

    def clone2(st):
        c = dict(st)
        c["pc"] = list(st["pc"])
        c["cnt"] = dict(st["cnt"])
        c["done"] = list(st["done"])
        c["ran"] = set(st["ran"])
        c["order"] = list(st["order"])
        return c

    def step2(st, i):
        if st["done"][i]:
            return False
        lab, op = code[st["pc"][i]]
        kind = op[0]
        if kind == "end":
            st["done"][i] = True
            return True
        if kind == "join":
            var = op[1]
            st["cnt"][var] -= 1
            if st["cnt"][var] != 0:
                st["done"][i] = True       # terminates
            else:
                st["pc"][i] += 1           # survives, continues after the join
            return True
        st["pc"][i] += 1
        if kind == "set":
            st["cnt"][op[1]] = op[2]
        elif kind == "fork":
            st["pc"].append(labels[op[1]])
            st["done"].append(False)
        elif kind == "stmt":
            st["ran"].add(op[1])
            st["order"].append(op[1])
        elif kind == "goto":
            st["pc"][i] = labels[op[1]]
        return True

    def key(st):
        return (tuple(st["pc"]), tuple(sorted(st["cnt"].items())),
                tuple(st["done"]), tuple(st["order"]))

    start_st = init2()
    seen = {key(start_st)}
    stack = [start_st]
    runs = []
    while stack:
        st = stack.pop()
        for i in range(len(st["pc"])):
            nxt = clone2(st)
            if step2(nxt, i):
                k = key(nxt)
                if k not in seen:
                    seen.add(k)
                    stack.append(nxt)
        if all(st["done"]):
            runs.append(list(st["order"]))
    stmts = sorted({op[1] for _, op in code if op[0] == "stmt"})

    def a_before_all_b(run, a, b):
        # every execution of b comes after some execution of a
        ia = [k for k, s in enumerate(run) if s == a]
        if not ia:
            return False
        for k, s in enumerate(run):
            if s == b and k < min(ia):
                return False
        return True

    edges = set()
    for a in stmts:
        for b in stmts:
            if a == b:
                continue
            if runs and all(a_before_all_b(r, a, b) for r in runs):
                edges.add((a, b))
    return stmts, edges, runs


# ── 4. Edges from a cobegin/coend semaphore program ─────────────────────────
def cobegin_sem_edges(branches, sem_init):
    """branches: list of lists of ops; op = ('P', s) | ('V', s) | ('S', name).
    Every semaphore starts at 0, so each P(x) by statement Sj waits for a V(x)
    by some Si: that creates the precedence edge Si -> Sj. Returns edge set."""
    edges = set()
    for bi, br in enumerate(branches):
        for op in br:
            if op[0] == "V":
                # find the branch that P's this semaphore
                for bj, other in enumerate(branches):
                    if bj == bi:
                        continue
                    for op2 in other:
                        if op2[0] == "P" and op2[1] == op[1]:
                            # the S statement in `other` that follows this P
                            pass
    # more precise: walk each branch; each P(x) is matched by the most recent
    # V(x) issued by another branch -> edge from that V's statement to the S
    # statement that consumes it.
    edges = set()
    for bi, br in enumerate(branches):
        for k, op in enumerate(br):
            if op[0] != "P":
                continue
            sem = op[1]
            # the statement this P gates: the next S in the same branch
            consumer = None
            for op2 in br[k + 1:]:
                if op2[0] == "S":
                    consumer = op2[1]
                    break
            if consumer is None:
                continue
            # the producer: the S right before some V(sem) in another branch
            for bj, other in enumerate(branches):
                if bj == bi:
                    continue
                prev_s = None
                for op2 in other:
                    if op2[0] == "S":
                        prev_s = op2[1]
                    elif op2[0] == "V" and op2[1] == sem and prev_s is not None:
                        edges.add((prev_s, consumer))
    return edges


# ── 5. Enforcing a precedence graph with semaphores ─────────────────────────
class Sem:
    """One counting semaphore with the standard blocking semantics (FIFO)."""

    def __init__(self, name, value):
        self.name = name
        self.value = value
        self.queue = []

    def P(self, proc):
        self.value -= 1
        if self.value < 0:
            self.queue.append(proc)
            return True
        return False

    def V(self, proc):
        self.value += 1
        woke = None
        if self.value <= 0 and self.queue:
            woke = self.queue.pop(0)
        return woke


def sem_program_for_graph(nodes, edges):
    """One binary semaphore per edge of the transitive reduction, init 0.
    Predecessor runs V after its statement; successor runs P before its
    statement. Returns (sems, procs) with procs: node -> list of ops."""
    tr = transitive_reduction(nodes, edges)
    sems = {f"e{u}_{v}": 0 for (u, v) in sorted(tr)}
    procs = {}
    for n in nodes:
        ops = []
        for (u, v) in sorted(tr):
            if v == n:
                ops.append(("P", f"e{u}_{v}"))
        ops.append(("stmt", n))
        for (u, v) in sorted(tr):
            if u == n:
                ops.append(("V", f"e{u}_{v}"))
        procs[n] = ops
    return sems, procs


def run_precedence(nodes, edges, schedule, out_prefix=""):
    """Deterministic walk of a semaphore-enforced graph. schedule: list of
    node names; each entry runs one atomic op of that node's program.
    Returns (final_state, steps) with steps[i] = (node, desc, state)."""
    sems, procs = sem_program_for_graph(nodes, edges)
    order = list(nodes)
    st = {"sem": {k: Sem(k, v) for k, v in sems.items()},
          "pc": {n: 0 for n in order}, "blocked": {n: False for n in order},
          "done": {n: False for n in order}, "out": "", "done_order": []}

    def clone(s):
        c = dict(s)
        c["sem"] = {k: Sem(k, v.value) for k, v in s["sem"].items()}
        for k in c["sem"]:
            c["sem"][k].queue = list(s["sem"][k].queue)
        c["pc"] = dict(s["pc"])
        c["blocked"] = dict(s["blocked"])
        c["done"] = dict(s["done"])
        c["out"] = s["out"]
        c["done_order"] = list(s["done_order"])
        return c

    steps = []
    for who in schedule:
        if st["done"][who] or st["blocked"][who]:
            continue
        ops = procs[who]
        pc = st["pc"][who]
        if pc >= len(ops):
            st["done"][who] = True
            continue
        op = ops[pc]
        st["pc"][who] = pc + 1
        if op[0] == "P":
            blocked = st["sem"][op[1]].P(who)
            st["blocked"][who] = blocked
            desc = f"P({op[1]})" + (" blocks" if blocked else " ok")
        elif op[0] == "V":
            woke = st["sem"][op[1]].V(who)
            if woke:
                st["blocked"][woke] = False
            desc = f"V({op[1]})" + (f" wakes {woke}" if woke else "")
        else:
            st["out"] += op[1]
            st["done_order"].append(who)
            desc = f"run {op[1]}"
        steps.append((who, desc, clone(st)))
        if st["pc"][who] >= len(ops):
            st["done"][who] = True
    return st, steps


def explore_precedence(nodes, edges, max_states=400000):
    """All interleavings of the semaphore-enforced graph: returns
    (outputs, deadlock) — outputs are the statement-order strings."""
    sems, procs = sem_program_for_graph(nodes, edges)
    names = list(nodes)

    def key(st):
        return (tuple(st["sem"][k].value for k in sorted(sems)),
                tuple(tuple(st["sem"][k].queue) for k in sorted(sems)),
                tuple(st["pc"][n] for n in names),
                tuple(st["blocked"][n] for n in names),
                tuple(st["done"][n] for n in names),
                st["out"])

    st0 = {"sem": {k: Sem(k, v) for k, v in sems.items()},
           "pc": {n: 0 for n in names}, "blocked": {n: False for n in names},
           "done": {n: False for n in names}, "out": ""}
    seen = {key(st0)}
    stack = [st0]
    outputs = set()
    deadlock = False
    while stack:
        st = stack.pop()
        moved = False
        for who in names:
            if st["done"][who] or st["blocked"][who]:
                continue
            ops = procs[who]
            pc = st["pc"][who]
            if pc >= len(ops):
                continue
            nxt = {"sem": {k: Sem(k, v.value) for k, v in st["sem"].items()},
                   "pc": dict(st["pc"]), "blocked": dict(st["blocked"]),
                   "done": dict(st["done"]), "out": st["out"]}
            for k in nxt["sem"]:
                nxt["sem"][k].queue = list(st["sem"][k].queue)
            op = ops[pc]
            nxt["pc"][who] = pc + 1
            if op[0] == "P":
                b = nxt["sem"][op[1]].P(who)
                nxt["blocked"][who] = b
            elif op[0] == "V":
                w = nxt["sem"][op[1]].V(who)
                if w:
                    nxt["blocked"][w] = False
            else:
                nxt["out"] += op[1]
            if nxt["pc"][who] >= len(ops):
                nxt["done"][who] = True
            moved = True
            k = key(nxt)
            if k not in seen:
                seen.add(k)
                stack.append(nxt)
                if len(seen) > max_states:
                    raise RuntimeError("state space too large")
        if all(st["done"][n] for n in names):
            outputs.add(st["out"])
        if not moved and not all(st["done"][n] for n in names):
            deadlock = True
    return outputs, deadlock


# ── 6. Possible outputs / final values under a precedence graph ────────────
# stmts: dict name -> op, where op is ("print", ch) or ("rmw", var, delta)
# (read and write are separate atomic micro-steps). edges: precedence.

def explore_dag(stmts, edges, vars0, max_states=400000):
    """Enumerate every interleaving that respects the precedence edges.
    Returns (outputs, final_vars, deadlock)."""
    names = list(stmts)
    preds, _ = preds_succs(names, edges)

    def key(st):
        return (frozenset(st["done"]), tuple(st["phase"][n] for n in names),
                tuple(st["rv"][n] for n in names), tuple(st["var"].values()), st["out"])

    st0 = {"done": set(), "phase": {n: 0 for n in names}, "rv": {n: None for n in names},
           "var": dict(vars0), "out": ""}
    seen = {key(st0)}
    stack = [st0]
    outputs = set()
    finals = set()
    while stack:
        st = stack.pop()
        moved = False
        for n in names:
            if n in st["done"]:
                continue
            if not preds[n] <= st["done"]:
                continue
            op = stmts[n]
            if op[0] == "print":
                nxt = {"done": set(st["done"]) | {n}, "phase": dict(st["phase"]),
                       "rv": dict(st["rv"]), "var": dict(st["var"]), "out": st["out"] + op[1]}
                nxt["phase"][n] = 1
            else:  # rmw: phase 0 = do read, phase 1 = do write
                if st["phase"][n] == 0:
                    nxt = {"done": set(st["done"]), "phase": dict(st["phase"]),
                           "rv": dict(st["rv"]), "var": dict(st["var"]), "out": st["out"]}
                    nxt["phase"][n] = 1
                    nxt["rv"][n] = st["var"][op[1]]
                else:
                    nxt = {"done": set(st["done"]) | {n}, "phase": dict(st["phase"]),
                           "rv": dict(st["rv"]), "var": dict(st["var"]), "out": st["out"]}
                    nxt["var"][op[1]] = st["rv"][n] + op[2]
                    nxt["phase"][n] = 2
            moved = True
            k = key(nxt)
            if k not in seen:
                seen.add(k)
                stack.append(nxt)
                if len(seen) > max_states:
                    raise RuntimeError("too large")
        if all(n in st["done"] for n in names):
            outputs.add(st["out"])
            finals.add(tuple(st["var"].values()))
    return outputs, finals, False


# ── 7. Bernstein's conditions ───────────────────────────────────────────────
def bernstein_ok(reads1, writes1, reads2, writes2):
    """Two statements may run concurrently iff Bernstein's conditions hold:
    I1 ∩ W2 = ∅, W1 ∩ I2 = ∅, W1 ∩ W2 = ∅."""
    return not (reads1 & writes2) and not (writes1 & reads2) and not (writes1 & writes2)


# ── 8. Series-parallel recognition ──────────────────────────────────────────
def is_series_parallel(nodes, edges):
    """Two-terminal series-parallel recognition on a DAG: add a virtual source
    feeding all sources and a virtual sink fed by all sinks, then reduce:
    series nodes (in-deg 1, out-deg 1), parallel duplicates, and single-entry
    splits. SP iff it reduces to one edge."""
    assert is_dag(nodes, edges)
    preds, succs = preds_succs(nodes, edges)
    # work on a copy with virtual S and T
    N = set(nodes) | {"@s", "@t"}
    E = set(edges)
    sources = [n for n in nodes if not preds[n]]
    sinks = [n for n in nodes if not succs[n]]
    if len(sources) == 1 and len(sinks) == 1 and sources[0] != sinks[0]:
        s, t = sources[0], sinks[0]
        work_nodes = set(nodes)
        work_edges = set(edges)
    else:
        for n in sources:
            E.add(("@s", n))
        for n in sinks:
            E.add((n, "@t"))
        s, t = "@s", "@t"
        work_nodes = N
        work_edges = E
    while True:
        P, S = preds_succs(work_nodes, work_edges)
        if work_edges == {(s, t)} and work_nodes == {s, t}:
            return True
        if len(work_nodes) == 2:
            return False
        changed = False
        # series contraction
        for v in list(work_nodes - {s, t}):
            if len(P[v]) == 1 and len(S[v]) == 1:
                u = next(iter(P[v]))
                w = next(iter(S[v]))
                work_nodes.discard(v)
                work_edges.discard((u, v))
                work_edges.discard((v, w))
                work_edges.add((u, w))
                changed = True
                break
        if changed:
            continue
        # parallel duplicates
        uniq = set(work_edges)
        if uniq != work_edges:
            work_edges = uniq
            continue
        # source with a single successor whose only pred is the source: merge
        if len(S[s]) == 1:
            v = next(iter(S[s]))
            if P[v] == {s} and v != t:
                work_nodes.discard(s)
                work_edges = {(a, b) for (a, b) in work_edges if a != s}
                work_nodes.add(v)
                s = v
                continue
        if len(P[t]) == 1:
            u = next(iter(P[t]))
            if S[u] == {t} and u != s:
                work_nodes.discard(t)
                work_edges = {(a, b) for (a, b) in work_edges if b != t}
                t = u
                continue
        return False


# ── 9. Small helpers ────────────────────────────────────────────────────────
def fmt01(x):
    return fmt(Fraction(x))


# ── 10. The lesson's POSIX programs (compiled and run in the check) ────────
# A chain S1 -> S2 -> S3 enforced with two semaphores: deterministic output.
C_PRECEDENCE_CHAIN = r"""#include <stdio.h>
#include <pthread.h>
#include <semaphore.h>

sem_t s2, s3;   /* one semaphore per precedence edge, all start at 0 */

void *st1(void *arg) {
    printf("1");
    sem_post(&s2);          /* V(s2): S1 done, release S2 */
    return NULL;
}
void *st2(void *arg) {
    sem_wait(&s2);          /* P(s2): wait for S1 */
    printf("2");
    sem_post(&s3);          /* V(s3): release S3 */
    return NULL;
}
void *st3(void *arg) {
    sem_wait(&s3);          /* P(s3): wait for S2 */
    printf("3\n");
    return NULL;
}

int main(void) {
    pthread_t a, b, c;
    sem_init(&s2, 0, 0);
    sem_init(&s3, 0, 0);
    pthread_create(&a, NULL, st1, NULL);
    pthread_create(&b, NULL, st2, NULL);
    pthread_create(&c, NULL, st3, NULL);
    pthread_join(a, NULL);
    pthread_join(b, NULL);
    pthread_join(c, NULL);
    sem_destroy(&s2);
    sem_destroy(&s3);
    return 0;
}
"""

# A diamond S1 -> S2, S1 -> S3, S2 -> S4, S3 -> S4: S2 and S3 may swap.
C_PRECEDENCE_DIAMOND = r"""#include <stdio.h>
#include <pthread.h>
#include <semaphore.h>

sem_t s2, s3, s4a, s4b;   /* one semaphore per edge of the graph */

void *st1(void *arg) {
    printf("1");
    sem_post(&s2);
    sem_post(&s3);
    return NULL;
}
void *st2(void *arg) {
    sem_wait(&s2);
    printf("2");
    sem_post(&s4a);
    return NULL;
}
void *st3(void *arg) {
    sem_wait(&s3);
    printf("3");
    sem_post(&s4b);
    return NULL;
}
void *st4(void *arg) {
    sem_wait(&s4a);         /* both S2 and S3 must finish before S4 */
    sem_wait(&s4b);
    printf("4\n");
    return NULL;
}

int main(void) {
    pthread_t a, b, c, d;
    sem_init(&s2, 0, 0);
    sem_init(&s3, 0, 0);
    sem_init(&s4a, 0, 0);
    sem_init(&s4b, 0, 0);
    pthread_create(&a, NULL, st1, NULL);
    pthread_create(&b, NULL, st2, NULL);
    pthread_create(&c, NULL, st3, NULL);
    pthread_create(&d, NULL, st4, NULL);
    pthread_join(a, NULL);
    pthread_join(b, NULL);
    pthread_join(c, NULL);
    pthread_join(d, NULL);
    return 0;
}
"""

# fork + wait: the child prints first because the parent waits for it.
C_FORK_WAIT = r"""#include <stdio.h>
#include <unistd.h>
#include <sys/wait.h>

int main(void) {
    pid_t pid = fork();
    if (pid == 0) {
        printf("child\n");   /* the forked process runs from here */
    } else {
        wait(NULL);          /* parent blocks until the child exits */
        printf("parent\n");
    }
    return 0;
}
"""
