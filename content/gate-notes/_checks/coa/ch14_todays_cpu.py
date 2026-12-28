"""Chapter 14: every number of the lessons on today's CPU, with a second engine for the schedules of the figures."""
from math import ceil, isclose

import _practice
from _practice import all_answered, answer, choices

near = lambda a, b, rel=0.02: isclose(a, b, rel_tol=rel)

# ------------------------------------------------------- the schedules
LOAD, ADD, MUL = 4, 1, 3
FREE = [(LOAD, []), (LOAD, []), (LOAD, []), (LOAD, []), (ADD, [0, 1]), (ADD, [2, 3]), (MUL, [0, 2]), (ADD, [1, 3]), (ADD, [4, 5]), (ADD, [6, 7])]
MIXED = [(LOAD, []), (ADD, [0]), (ADD, [1, 0]), (LOAD, []), (MUL, [3]), (ADD, [4, 3]), (LOAD, []), (ADD, [6]), (ADD, [7, 6]), (ADD, [2, 5])]
CHAIN = [(LOAD, [])] + [(ADD, [i]) for i in range(9)]


def chain(code):
    end = []
    for lat, needs in code:
        end.append(lat + max([end[j] for j in needs], default=0))
    return max(end)


def cycles(code, width, window=None):
    """Cycle by cycle with sets: leave in order, start what is ready, take in. `window` None: nobody may overtake."""
    inside, started, left, clock = {}, {}, 0, 0
    taken = 0
    while left < len(code):
        clock += 1
        for _ in range(width):
            if left < len(code) and left in started and started[left] + code[left][0] <= clock:
                left += 1
        begun = 0
        for i in sorted(set(inside) - set(started)):
            if begun == width:
                break
            ready = inside[i] + 2 <= clock and all(j in started and started[j] + code[j][0] <= clock for j in code[i][1])
            if ready:
                started[i] = clock
                begun += 1
            elif window is None:
                break
        waiting = len([i for i in inside if i >= left and i not in started])
        room = 3 * width - waiting if window is None else window - (taken - left)
        for _ in range(min(width, max(0, room))):
            if taken < len(code):
                inside[taken] = clock
                taken += 1
    return clock


one_by_one = lambda code: sum(2 + lat + 1 for lat, _ in code)
assert [one_by_one(FREE), cycles(FREE, 1), cycles(FREE, 2), cycles(FREE, 4)] == [54, 17, 12, 11] and chain(FREE) == 8
assert {cycles(CHAIN, w) for w in (1, 2, 4, 8)} == {16} and chain(CHAIN) == 13
slow = [(16, [])] + MIXED[1:]
assert cycles(slow, 2) == 33 and cycles(slow, 2, 16) == 24 and 24 < cycles(slow, 2, 4) < 33

# 14-01
assert LOAD + ADD + ADD == 6 and 4 * LOAD + 3 == 19
assert [n * (n - 1) // 2 for n in (2, 8, 50)] == [1, 28, 1225]
assert 8 / 4 == 2 and near(8 / (4 * 3.2), 0.625)
answer("nx-coa-14-01-q01", "C")
pairs = {"A": ("r1", ["r1", "r5"]), "B": ("r1", ["r2", "r5"]), "C": ("r1", ["r1"]), "D": ("r6", ["r6", "r6"])}
answer("nx-coa-14-01-q02", next(k for k, (made, read) in pairs.items() if made not in read))
answer("nx-coa-14-01-q03", chain([(4, []), (4, []), (3, [0, 1]), (1, [0, 1]), (1, [2, 3])]))
answer("nx-coa-14-01-q04", 6 / (3 * 2.5))
answer("nx-coa-14-01-q05", 6 * 5 // 2)
all_answered("nx-coa-14-01-")

# 14-02
assert 512 // 6 == 85 and 300 - 85 == 215


def true_needs(code):
    last, out = {}, []
    for made, read in code:
        out.append({last[r] for r in read if r in last})
        last[made] = len(out)
    return out


assert true_needs([("r1", []), ("r2", ["r1"]), ("r1", []), ("r4", ["r1", "r2"])]) == [set(), {1}, set(), {2, 3}]
needs = true_needs([("r1", []), ("r2", ["r1"]), ("r1", []), ("r3", ["r1"])])
answer("nx-coa-14-02-q01", "B")
answer("nx-coa-14-02-q02", "C")
answer("nx-coa-14-02-q03", choices(A=1 in needs[1], B=2 in needs[2], C=3 in needs[3], D=1 in needs[3]))
answer("nx-coa-14-02-q04", 200 - 320 // 4)
answer("nx-coa-14-02-q05", len(["r1", "r1", "r2", "r1"]))
all_answered("nx-coa-14-02-")


# 14-03. Predictors.
def misses(pattern, rounds, history=0):
    """Wrong guesses in each round, with two-bit counters that start at 2, one for each past."""
    table, past, out = {}, "1" * history, []
    for _ in range(rounds):
        wrong = 0
        for o in pattern:
            n = table.get(past, 2)
            wrong += (n >= 2) != (o == "1")
            table[past] = min(3, n + 1) if o == "1" else max(0, n - 1)
            past = (past + o)[-history:] if history else ""
        out.append(wrong)
    return out


def one_bit(pattern, rounds):
    last, wrong = pattern[-1], 0
    for o in pattern * rounds:
        wrong += o != last
        last = o
    return wrong / rounds


assert set(misses("1110", 9)) == {1} and one_bit("1110", 9) == 2
assert misses("1110", 9, 3)[2:] == [0] * 7 and sum(misses("1110", 9, 3)[:2]) > 0
assert 4 * 15 == 60
total = lambda n, width, share, wrong, lost: n / width + n / share * wrong * lost
assert near(total(1000, 4, 5, 0.05, 15), 400, 1e-9) and near(total(1000, 4, 5, 0.01, 15), 280, 1e-9) and near(400 / 280, 1.43)
answer("nx-coa-14-03-q01", "B")
answer("nx-coa-14-03-q02", 100 - 100 * misses("1111111110", 9)[-1] // 10)
learnt = lambda p: misses(p, 40, 2)[-1] == 0
answer("nx-coa-14-03-q03", choices(A=learnt("10"), B=learnt("110"), C=learnt("1110"), D=learnt("1111")))
answer("nx-coa-14-03-q04", round(total(1000, 5, 4, 0.02, 16), 6))
answer("nx-coa-14-03-q05", "D")
all_answered("nx-coa-14-03-")

# 14-04. Lanes.
assert 256 // 8 == 32 and 256 // 32 == 8 and 12_000_000 / 32 == 375_000
assert near(12e6 / 3e9, 0.004) and near(375_000 / 3e9, 0.000125) and ceil(19 / 8) == 3
answer("nx-coa-14-04-q01", "B")
answer("nx-coa-14-04-q02", 512 // 16)
answer("nx-coa-14-04-q03", choices(A=True, B=False, C=True, D=False))
answer("nx-coa-14-04-q04", ceil(100 / (256 // 32)))
_practice.near("nx-coa-14-04-q05", 1 / (0.2 + 0.8 / 8))
all_answered("nx-coa-14-04-")


# 14-05. MESI as two rules: a write leaves one copy, a read shares.
def mesi(steps, cores=2):
    state, out = ["I"] * cores, []
    for core, op in steps:
        others = [s for i, s in enumerate(state) if i != core and s != "I"]
        if op == "w":
            state = ["M" if i == core else "I" for i in range(cores)]
        elif state[core] == "I":
            state = ["S" if s != "I" else "I" for s in state]
            state[core] = "S" if others else "E"
        out.append("".join(state))
    return out


assert mesi([(0, "r"), (1, "r"), (1, "w"), (0, "r")]) == ["EI", "SS", "IM", "SS"]


def ends(start, times):
    """Every value that two cores can leave behind, each adding 1 `times` times in two halves: read, write."""
    seen, todo, out = set(), [(start, (0, None), (0, None))], set()
    while todo:
        s = todo.pop()
        if s in seen:
            continue
        seen.add(s)
        mem, *cores = s
        if all(done == times for done, _ in cores):
            out.add(mem)
        for i, (done, held) in enumerate(cores):
            if done < times:
                now = list(cores)
                now[i] = (done, mem) if held is None else (done + 1, None)
                todo.append((mem if held is None else held + 1, *now))
    return out


assert ends(7, 1) == {8, 9}
answer("nx-coa-14-05-q01", "B")
answer("nx-coa-14-05-q02", {"MI": "A", "SS": "B", "ES": "C", "MS": "D"}[mesi([(0, "r"), (0, "w"), (1, "r")])[-1]])
answer("nx-coa-14-05-q03", min(ends(10, 3)))
answer("nx-coa-14-05-q04", 4 * 64)
answer("nx-coa-14-05-q05", choices(A=True, B=True, C=min(ends(0, 1)) == 2, D=True))
all_answered("nx-coa-14-05-")

# 14-06. Large and small cores: speed 1 and 0.5, power 1 W and 0.1 W.
WORK = {"open": 2, "mail": 1, "edit": 4, "save": 6, "find": 4}
large, small = sum(WORK.values()) * 1.0, sum(WORK.values()) / 0.5 * 0.1
mixed = 2 + 4 + (1 + 6 + 4) / 0.5 * 0.1
assert (large, round(small, 9), round(mixed, 9)) == (17, 3.4, 8.2) and max(2, 4) / 0.5 == 8
assert near(0.1 * 6, 0.6) and near(33 / 20, 1.65)
both = [x for a, b in zip([(12, [])] + MIXED[1:], [(8, [])] + FREE[1:]) for x in (a, b)]
twice = [(lat, [2 * j + i % 2 for j in needs]) for i, (lat, needs) in enumerate(both)]
assert (cycles([(12, [])] + MIXED[1:], 4, 32), cycles([(8, [])] + FREE[1:], 4, 32), cycles(twice, 4, 32)) == (18, 15, 20)
answer("nx-coa-14-06-q01", "C")
answer("nx-coa-14-06-q02", 4 / 0.4 * 0.25)
answer("nx-coa-14-06-q03", choices(A=True, B=False, C=True, D=False))
answer("nx-coa-14-06-q04", (30 + 24) / 36)
answer("nx-coa-14-06-q05", "B")
all_answered("nx-coa-14-06-")
