"""The whole machine a second time (chapter 12): the engine behind the figures is client/src/motion/computer/rules/whole.ts.

There the run is played cycle by cycle. Here every instruction gets its times by rule, and every address is followed by itself.
As a program it reads [[kind, arguments], ...] as JSON and answers with the results (tests/computer-whole.test.js).
"""
import json
import sys

CYCLE, MEMORY, TRAP, DISK, BACK = 1, 100, 2_000, 8_000_000, 2_000
PAGE, BLOCK = 4096, 16
PRICE_AT, SUM_AT, START = 0x3008, 0x3009, 0x0400


def trips(tlb, page, cache):
    """What one address meets on its way, in order. None when the three answers contradict each other."""
    if not page and (tlb or cache):
        return None
    way = [] if tlb else ["table"]
    if not page:
        way += ["disk", "table"]
    if not cache:
        way.append("block")
    return way


def cost(way):
    return CYCLE + sum(TRAP + DISK + BACK if w == "disk" else MEMORY for w in way)


def times(code):
    """code: [(writes or None, reads, is a load)]. For each instruction the first cycle in F, D, X, M and W, from 1.

    An instruction enters a stage when the one before has left it. The user of a loaded value waits until the load is through M.
    """
    out = []
    for i, (_, reads, _) in enumerate(code):
        if not out:
            f, d, x = 1, 2, 3
        else:
            before = out[-1]
            f = before[1]                      # F is free when the one before goes to D
            d = max(f + 1, before[2])
            x = max(d + 1, before[3])
            writes, _, load = code[i - 1]
            if load and writes in reads:
                x = max(x, before[3] + 1)      # the value is there after M
        out.append([f, d, x, x + 1, x + 2])
    return out


def whole_run():
    """The total time in ns, with the trips to memory counted, for LOAD, ADDI, STORE, OUT."""
    code = [(1, [5], True), (2, [1], False), (None, [2, 5], False), (None, [2], False)]
    # First try: the LOAD reaches M and finds no page. Its own fetch missed in the TLB and in the cache.
    load = times(code)[0]
    first = load[3] * CYCLE + cost(trips(False, True, False)) - CYCLE + MEMORY
    # Second try: everything from the fetch on. Code hits, the price needs table and block, the sum hits.
    second = times(code)[-1][4] * CYCLE + cost(trips(False, True, False)) - CYCLE
    return first, TRAP + DISK + BACK, second


def cycles(clock, ns, data, codeMiss, dataMiss, branches=0, wrong=0, lost=0, used=0):
    """The average CPI, counted over a million instructions."""
    n = 1_000_000
    waits = n * branches * wrong * lost + n * used + (n * codeMiss + n * data * dataMiss) * ns * clock
    return (n + waits) / n


if __name__ == "__main__":
    out = []
    for kind, args in json.load(sys.stdin):
        if kind == "path":
            way = trips(*args)
            out.append(None if way is None else [len([w for w in way if w != "disk"]), way.count("disk"), cost(way)])
        elif kind == "times":
            out.append(times(args[0]))
        elif kind == "cost":
            out.append(cycles(**args[0]))
        else:
            out.append(list(whole_run()))
    print(json.dumps(out))
