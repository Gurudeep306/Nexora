"""Chapter 7, lesson 5: parts that several want at once."""
import random
from itertools import accumulate, cycle, islice
from math import ceil

from _pipeline import forbidden, mal, parse, run, total
from _practice import answer, choices, near
from _tricks import proves
from coalib import key

ADD = "ADD R6, R4, R5"


def lost(lines):
    code = parse("\n".join(lines))
    return total(run(code, one_memory=True)) - total(run(code))


def share(jobs, *steps):
    """Every job goes to the unit that is free first; steps are (time, units). Both kinds take jobs in order."""
    free = [[0] * u for _, u in steps]
    done = []
    for _ in range(jobs):
        t = 0
        for k, (time, _) in enumerate(steps):
            u = min(range(len(free[k])), key=lambda i: free[k][i])
            t = free[k][u] = max(t, free[k][u]) + time
        done.append(t)
    return max(done)


def allowed(table, gaps, starts=30):
    """Lay the table down at every start and look whether two marks meet."""
    at = [0, *accumulate(islice(cycle(gaps), starts))]
    return all(len({s + t for s in at for t in row}) == len(at) * len(row) for row in table)


def table(*rows):
    return [[t - 1 for t in row] for row in rows]


def smallest(tab):
    """The MAL from the states, and its rhythm tried out on paper."""
    mean, gaps = mal(tab)
    assert allowed(tab, gaps) and abs(sum(gaps) / len(gaps) - mean) < 1e-9 and mean >= max(map(len, tab))
    return mean


long = ["LOAD R1, 4(R2)"] + [ADD] * 5
s = run(parse("\n".join(long)), one_memory=True)
assert (s[3]["IF"][0], total(s), total(run(parse("\n".join(long))))) == (5, 11, 10)  # ex-onedoor
assert share(8, (2, 2), (5, 2)) == 22 and smallest(table([1, 2], [3])) == 2


@proves("trick-door", "ex-pairs", "ex-mulunit", "ex-split")
def each_trip_costs_a_fetch():
    """Random programs with enough left to fetch lose one cycle for each LOAD and STORE; at the very end nothing."""
    rnd = random.Random(5)
    for _ in range(300):
        body = [rnd.choice(["LOAD R1, 4(R2)", "STORE R3, 4(R2)", ADD, ADD]) for _ in range(rnd.randint(1, 10))]
        assert lost(body + [ADD] * 12) == sum(x[0] in "LS" for x in body)
    assert lost([ADD] * 5 + ["LOAD R1, 4(R2)"]) == 0
    pair = run(parse(f"LOAD R1, 4(R2)\nLOAD R3, 8(R2)\n{ADD}\nADD R7, R4, R5"), one_memory=True)
    assert pair[3]["IF"][0] == 6
    mul = run(parse("MUL R1, R2, R3\nMUL R4, R5, R6\nADD R7, R2, R3", {"MUL": 2}))
    assert [x["EX"] for x in mul] == [(3, 4), (5, 6), (7, 7)] and total(mul) == 7 + 2
    hundred = (["LOAD R1, 4(R2)"] * 3 + [ADD] * 7) * 10
    assert lost(hundred + [ADD] * 12) == 30 and round(1.3 / 1.1, 2) == 1.18


@proves("cse-2003-cs-10")
def value_way_part():
    """Each of the three makes neighbours wait."""
    calm = total(run(parse(f"{ADD}\n{ADD}")))
    value = total(run(parse("ADD R1, R2, R3\nADD R4, R1, R5")))
    way = total(run(parse(f"BEQ R1, R2, 5\n{ADD}"), decide="EX"))
    part = total(run(parse(f"MUL R1, R2, R3\n{ADD}", {"MUL": 2})))
    assert min(value, way, part) > calm
    key("cse-2003-cs-10", "D")


@proves("trick-narrow", "ex-narrow", "ex-buy", "ex-late", "cse-2016-2-cs-30")
def the_narrow_kind_decides():
    """The short rule holds for all jobs, times and units under its condition, and is never later than the real end otherwise."""
    for n in range(1, 11):
        for ua in range(1, 4):
            for ub in range(1, 4):
                for ta in range(1, 7):
                    for tb in range(1, 7):
                        end = share(n, (ta, ua), (tb, ub))
                        first, second = ceil(n / ua) * ta + tb, ta + ceil(n / ub) * tb
                        short, narrow = (first, ua) if ta / ua >= tb / ub else (second, ub)
                        assert end >= max(first, second)
                        if ua == ub or narrow == 1:
                            assert end == short
    assert share(4, (4, 2), (2, 2)) == 10
    assert [share(6, (2, g), (4, f)) for g, f in ((1, 2), (1, 3), (2, 2))] == [16, 16, 14]
    key("cse-2016-2-cs-30", share(10, (3, 2), (5, 2)))


@proves("trick-distance", "ex-row", "ex-mixed", "ex-bound", "cse-2015-3-cs-51")
def push_the_table():
    """A gap is forbidden exactly when it is a distance inside a row; a constant gap works when none of its multiples is."""
    rnd = random.Random(3)
    for _ in range(200):
        tab = [sorted(rnd.sample(range(6), rnd.randint(1, 3))) for _ in range(3)]
        for g in range(1, 8):
            assert allowed(tab, [g], 1) == (g not in forbidden(tab))
            assert allowed(tab, [g]) == (not any(g * k in forbidden(tab) for k in range(1, 7)))
        smallest(tab)
    row = table([1, 3], [2])
    assert forbidden(row) == {2} and smallest(row) == 2 and allowed(row, [1, 3])
    mixed = table([1, 4], [2], [3, 5])
    assert forbidden(mixed) == {2, 3} and smallest(mixed) == 2.5 and [g for g in range(1, 7) if allowed(mixed, [g])][0] == 4
    three = table([1, 2, 5], [3])
    assert forbidden(three) == {1, 3, 4} and smallest(three) == 3.5 and allowed(three, [2, 5])
    asked = table([1, 5], [2, 4], [3])
    assert forbidden(asked) == {2, 4} and allowed(asked, [1, 5])
    key("cse-2015-3-cs-51", int(smallest(asked)))


prog = [ADD] * 12
prog[1] = prog[4] = "LOAD R1, 4(R2)"
prog[10] = "STORE R3, 4(R2)"
answer("nx-coa-07-05-q01", total(run(parse("\n".join(prog)), one_memory=True)))
answer("nx-coa-07-05-q02", share(12, (4, 2), (3, 1)))
answer("nx-coa-07-05-q03", share(7, (2, 1), (6, 3)))
t4 = table([1, 3, 6], [2])
answer("nx-coa-07-05-q04", choices(**{k: allowed(t4, [g], 1) for k, g in zip("ABCD", (1, 3, 4, 5))}))
near("nx-coa-07-05-q05", smallest(table([1, 6], [2, 4], [3])))
