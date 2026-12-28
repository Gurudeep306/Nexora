"""The pipeline, a second time: the engine in the browser is client/src/motion/computer/rules/pipeline.ts, written apart from this one.
tests/computer-pipeline.test.js runs both on random programs.

    run(code, stages="IF ID EX ME WB", forward=False, ...) -> [{"IF": (1, 1), "ID": (2, 2), ...}, ...]   first and last cycle in each stage

An instruction is (writes, [reads], {stage: cycles}, kind); kind is alu, load, store or branch.
"""
import json
import re
import sys

FIVE = ("IF", "ID", "EX", "ME", "WB")


def run(code, stages=FIVE, read="ID", work="EX", mem="ME", write="WB", forward=False, split=True, decide=None, one_memory=False, buffers=False):
    """Clock tick by clock tick: in every cycle, the oldest instruction moves first, if its work is over and the next stage is free.
    buffers: whoever has finished a stage waits beside it, so the stage is free for the next one. Without them it goes on blocking the stage."""
    n = len(code)
    where = [-1] * n            # stage number; len(stages) when it has left
    left = [0] * n              # cycles of work left in the stage
    span = [{} for _ in code]
    ix = {s: k for k, s in enumerate(stages)}

    def producer(i, reg):
        return next((j for j in range(i - 1, -1, -1) if code[j][0] == reg), None)

    def may_enter(i, s, cycle):
        writes, reads, cycles, kind = code[i]
        for reg in reads:
            j = producer(i, reg)
            if j is None:
                continue
            if forward:
                made = mem if code[j][3] == "load" and mem in ix else work
                if stages[s] == work and not (made in span[j] and span[j][made][1] < cycle and (where[j] > ix[made] or left[j] == 0)):
                    return False
            elif stages[s] == read:
                got = span[j].get(write)
                if not got or not (got[0] <= cycle if split else got[1] < cycle and left[j] == 0):
                    return False
        if s == 0:
            if decide is not None:
                for j in range(i):
                    if code[j][3] == "branch" and not (decide in span[j] and span[j][decide][1] < cycle and (where[j] > ix[decide] or left[j] == 0)):
                        return False
            if one_memory and any(where[j] == ix[mem] and code[j][3] in ("load", "store") for j in range(i)):
                return False
        return True

    cycle = 0
    while any(w < len(stages) for w in where):
        cycle += 1
        assert cycle < 5000, "never ends"
        for i in range(n):
            if where[i] == len(stages) or (where[i] >= 0 and left[i] > 0):
                continue
            s = where[i] + 1
            if s < len(stages) and (any(where[j] == s and (left[j] > 0 or not buffers) for j in range(n)) or (i and where[i - 1] < s) or not may_enter(i, s, cycle)):
                continue
            where[i] = s
            if s < len(stages):
                left[i] = code[i][2].get(stages[s], 1)
                span[i][stages[s]] = (cycle, cycle)
        for i in range(n):
            if 0 <= where[i] < len(stages) and left[i] > 0:
                left[i] -= 1
                span[i][stages[where[i]]] = (span[i][stages[where[i]]][0], cycle)
    return span


def total(span):
    return max(b for s in span for _, b in s.values())


def cycles(table, stages=None, buffers=True):
    """Only times, no registers: rows of cycles for each stage. There is a buffer after every stage unless buffers=False."""
    stages = stages or [f"S{k + 1}" for k in range(len(table[0]))]
    return run([(None, [], dict(zip(stages, row)), "alu") for row in table], stages=stages, read=stages[0], work=stages[-1], mem="", write=stages[-1], buffers=buffers)


def parse(text, cyc=None, unit="EX"):
    """`ADD R1, R2, R3`, `LOAD R1, 4(R2)`, `STORE R1, 4(R2)`, `ADDI R1, R2, 5`, `LI R1, 5`, `BEQ R1, R2, name`."""
    out = []
    for line in text.strip().splitlines():
        line = re.sub(r"^\s*\w+:", "", line).strip()
        op, _, rest = line.partition(" ")
        regs = re.findall(r"R\d+", rest)
        kind = {"LOAD": "load", "STORE": "store"}.get(op, "branch" if op in ("BEQ", "BNE", "JUMP", "BRANCH") else "alu")
        times = {unit: cyc[op]} if cyc and op in cyc else {}
        out.append((None, regs, times, kind) if kind in ("store", "branch") else (regs[0] if regs else None, regs[1:], times, kind))
    return out


def dependences(code):
    """(kind, from, to, register), numbered from 1. RAW from the last writer; WAR and WAW up to the next writer."""
    out = []
    for j, (w, reads, _, _) in enumerate(code):
        for reg in dict.fromkeys(reads):
            i = next((i for i in range(j - 1, -1, -1) if code[i][0] == reg), None)
            if i is not None:
                out.append(("RAW", i + 1, j + 1, reg))
        if w is None:
            continue
        for i in range(j - 1, -1, -1):
            if w in code[i][1]:
                out.append(("WAR", i + 1, j + 1, w))
            if code[i][0] == w:
                out.append(("WAW", i + 1, j + 1, w))
                break
    return sorted(out)


def clock(delays, latch=0):
    return max(delays) + latch


def time_for(n, delays, latch=0):
    return (len(delays) + n - 1) * clock(delays, latch)


def movable(code, k, branch):
    """May instruction k (from 0) run after everything up to and including the branch? None of them may need it, feed it or overwrite it."""
    w, reads, _, kind = code[k]
    for w2, reads2, _, kind2 in code[k + 1:branch + 1]:
        if (w and (w in reads2 or w == w2)) or (w2 and w2 in reads) or {kind, kind2} in ({"load", "store"}, {"store"}):
            return False
    return True


def forbidden(table):
    """Reservation table: rows of the times (from 0) at which a stage is used."""
    return {b - a for row in table for a in row for b in row if b > a}


def mal(table):
    """Smallest average gap over every simple cycle of the state diagram. Returns (average, best cycle)."""
    f = forbidden(table)
    m = max(f, default=0)
    start = frozenset(f)
    after = lambda s, g: frozenset({x - g for x in s if x > g} | f)
    best = (m + 1, (m + 1,))

    def walk(path, gaps):
        nonlocal best
        for g in range(1, m + 2):
            if g in path[-1]:
                continue
            t = after(path[-1], g)
            if t in path:
                k = path.index(t)
                c = tuple(gaps[k:]) + (g,)
                best = min(best, (sum(c) / len(c), c), key=lambda x: (x[0], len(x[1]), x[1]))
            else:
                walk(path + [t], gaps + [g])
    walk([start], [])
    return best


if __name__ == "__main__":
    # [{code, options}] on stdin -> the spans and the dependences, for the test that compares both engines
    out = []
    for job in json.load(sys.stdin):
        code = [(w, r, t, k) for w, r, t, k in job["code"]]
        span = run(code, tuple(job["stages"]), **job["options"])
        out.append({"span": [[list(s[x]) for x in job["stages"]] for s in span], "deps": [list(d) for d in dependences(code)]})
    json.dump(out, sys.stdout)
