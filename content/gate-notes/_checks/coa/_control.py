"""A second engine for the control unit, apart from rules/control.ts: the shortest program of a data path is searched, not planned;
an equation is tried on every step and instruction; one bus runs a list of signals."""
import re
from itertools import combinations, permutations


def bits(n):
    """Bits that can name n things."""
    b = 0
    while 2**b < n:
        b += 1
    return b


def fewest(start, goal, sinks, sums=(), memory=None, latency=1, limit=8):
    """The fewest cycles from the registers `start` to `goal` over one bus, by trying everything.

    sinks: registers that may take a value from the bus. sums: {(S, T): value}, what the ALU can put on the bus.
    memory: ("read", {register: address piece}, word) or ("write", {...}, word, "done"): what the one trip does.
    """
    sums = dict(sums)
    names = sorted(set(start) | set(sinks) | set(goal) | ({memory[2][0]} if memory else set()))
    first = (tuple(start.get(n) for n in names), 0)
    seen, front = {first}, [first]
    at = names.index
    for cycle in range(1, limit + 1):
        following = []
        for regs, busy in front:
            now = dict(zip(names, regs))
            drivers = {v for v in regs if v} | {sums[k] for k in ((now.get("S"), now.get("T")), (now.get("S"), "1")) if k in sums}
            for value in [None, *drivers]:
                for size in range(0 if value is None else 1, 1 if value is None else 3):
                    for taking in combinations(sinks, size):
                        ready = memory and all(now.get(r) == v for r, v in memory[1].items())
                        works = busy + 1 if ready and not (set(taking) & set(memory[1])) else 0
                        after = list(regs)
                        for r in taking:
                            after[at(r)] = value
                        if works == latency:
                            target, word = memory[2]
                            if target in taking:
                                continue
                            after[at(target)] = word
                            works = 0
                        state = (tuple(after), works)
                        if all(after[at(r)] == v for r, v in goal.items()):
                            return cycle
                        if state not in seen:
                            seen.add(state)
                            following.append(state)
        front = following
    raise AssertionError("no way found")


def orders(steps):
    """Every order in which nothing is read before it is written. steps: {name: (reads, writes)}."""
    made = set().union(*(w for _, w in steps.values()))
    good = []
    for order in permutations(steps):
        have = set()
        for s in order:
            reads, writes = steps[s]
            if (set(reads) & made) - have:
                break
            have |= set(writes)
        else:
            good.append(order)
    return good


def lines(after):
    """Steps needed when every way exists side by side. after: {move: moves it needs}."""
    depth = {}
    for m, needs in after.items():
        depth[m] = 1 + max((depth[n] for n in needs), default=0)
    return max(depth.values())


def holds(expression, table, signal):
    """Is the expression 1 exactly in the steps where the table has the signal?"""
    text = re.sub(r"\s", "", expression).replace(".", "*")
    steps = len(next(iter(table.values())))
    for who in table:
        for k in range(steps):
            value = eval(re.sub(r"[TI]\d", lambda m: str(int(m[0] in (f"T{k + 1}", who))), text), {})
            if bool(value) != (signal in table[who][k]):
                return False
    return True


def table(text):
    """'I1: P Q | R' -> {'I1': [{'P','Q'}, {'R'}]}"""
    rows = (line.split(":") for line in text.strip().splitlines())
    return {name.strip(): [set(cell.split()) for cell in cells.split("|")] for name, cells in rows}


FETCH = ["PCout MARin Read Select1 Add Zin", "Zout PCin WMFC", "MDRout IRin"]
SUM = ["RAout Yin", "RBout SelectY Add Zin"]
ADDRESS = ["RAout Yin", "IMMout SelectY Add Zin"]
ONE_BUS = {
    "ADD": [*SUM, "Zout RDin End"],
    "LOAD": [*ADDRESS, "Zout MARin Read", "WMFC", "MDRout RDin End"],
    "STORE": [*ADDRESS, "Zout MARin", "RDout MDRin Write", "WMFC End"],
    "BEQ": ["RAout Yin", "RBout SelectY Sub Zin", "PCout Yin EndNZ", "IMMout SelectY Add Zin", "Zout PCin End"],
    "JUMP": ["IMMout PCin End"],
}


def run(steps, r, mem):
    """One bus. r holds PC MAR MDR IR Y Z RA RB RD IMM. Two drivers in a step stop it."""
    r, mem, busy, zero = dict(r), dict(mem), None, False
    for n, step in enumerate(steps, 1):
        on = step.split()
        out = [s[:-3] for s in on if s.endswith("out")]
        assert len(out) <= 1, step
        bus = r[out[0]] if out else None
        first = 1 if "Select1" in on else r["Y"] if "SelectY" in on else None
        after = dict(r)
        for s in on:
            if s.endswith("in") and s != "Zin":
                after[s[:-2]] = bus
        if "Zin" in on:
            after["Z"] = first - bus if "Sub" in on else first + bus
        if "EndNZ" in on and r["Z"] != 0:
            return after, mem, n
        if "WMFC" in on:
            if busy == "Read":
                after["MDR"] = mem[r["MAR"]]
            else:
                mem[r["MAR"]] = r["MDR"]
        busy = "Read" if "Read" in on else "Write" if "Write" in on else busy
        r = after
        if "End" in on:
            return r, mem, n
    return r, mem, len(steps)


def words(steps, groups):
    """Microinstructions of a coded form: a field names one signal of its group in a word."""
    return sum(max(1, *(len(set(s) & set(g)) for g in groups)) for s in steps)
