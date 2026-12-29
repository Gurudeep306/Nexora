"""Chapter 7, lesson 1: why instructions overlap."""
from _pipeline import clock, dependences, parse, run, time_for, total
from _practice import answer, choices
from _tricks import proves
from coalib import BANK, key

ADD, SUB = "ADD R1, R2, R3", "SUB R7, R2, R3"


def alone(delays, latch):
    """One instruction, without and with a pipeline."""
    return sum(delays), time_for(1, delays, latch)


assert 4 * 6 == 24 > 20 and round(20 / 6, 1) == 3.3  # ex-latency


@proves("trick-one", "cse-2000-a-1-8", "ex-one", "ex-equal")
def one_instruction_is_never_faster():
    """For every set of delays the pipeline takes at least the sum of the stages; equal only for even stages without latches."""
    import itertools
    for k in (2, 3, 4):
        for d in itertools.product(range(1, 6), repeat=k):
            for latch in (0, 1):
                old, new = alone(d, latch)
                assert new >= old and (new == old) == (len(set(d)) == 1 and latch == 0)
    key("cse-2000-a-1-8", "B")
    assert alone([4, 3, 5, 4], 1) == (16, 24)
    assert alone([2] * 6, 0) == (12, 12)
    assert time_for(1, [1, 1, 1, 1]) < sum([4, 3, 5, 4])  # faster circuits: the trick fails


@proves("cse-1992-a-1-iv")
def prefetching_is_a_pipeline_of_two():
    """Fetch and execute overlapped: n + 1 cycles instead of 2n. A jump that throws the fetched one away saves nothing for it."""
    assert "overlap" in BANK["cse-1992-a-1-iv"]["answer"]
    assert time_for(100, [1, 1]) == 101 < 200
    jumps = [(None, [], {}, "branch")] * 10
    assert total(run(jumps, ("F", "E"), read="F", work="E", mem="", write="E", decide="E")) == 20


@proves("ex-five")
def three_stages():
    """k + n - 1, against n times k."""
    assert (time_for(5, [1] * 3), 5 * 3) == (7, 15)
    for k in range(2, 7):
        for n in range(1, 30):
            assert time_for(n, [1] * k) == k + n - 1 and n * k / (k + n - 1) < k + 1e-9


@proves("trick-three", "cse-2002-a-31", "ex-hole", "ex-dependence", "ex-twice")
def each_cause_costs_cycles():
    """Uneven stages, a value, a shared part, a jump: each alone makes the run longer; far apart, a dependence costs nothing."""
    calm = "ADD R1, R2, R3\nADD R4, R2, R3\nSUB R7, R2, R3"
    assert total(run(parse(calm))) == 7
    slow = run(parse("ADD R1, R2, R3\nMUL R4, R5, R6\nSUB R7, R2, R3", {"MUL": 3}))
    assert [s["WB"][1] for s in slow] == [5, 8, 9]
    assert total(run(parse("ADD R1, R2, R3\nADD R4, R1, R3\nSUB R7, R2, R3"))) > 7
    four = "LOAD R1, 4(R2)\nADD R3, R4, R5\nADD R6, R4, R5\nADD R7, R4, R5"
    assert total(run(parse(four), one_memory=True)) == total(run(parse(four))) + 1
    assert run(parse(four), one_memory=True)[0]["ME"] == (4, 4)
    two = run(parse("ADD R1, R2, R3\nBEQ R1, R0, 5\nADD R4, R2, R3"), decide="EX")
    assert two[1]["ID"][0] == 5 and two[2]["IF"][0] == 7 and total(two) == 7 + 4
    far = parse("\n".join(["ADD R1, R2, R3"] + ["ADD R4, R5, R6"] * 7 + ["SUB R7, R1, R3"]))
    assert ("RAW", 1, 9, "R1") in dependences(far) and total(run(far)) == 5 + 8
    assert clock([5, 6, 11, 8]) > sum([5, 6, 11, 8]) / 4
    key("cse-2002-a-31", "D")


old, new = alone([7, 5, 9, 6], 1)
answer("nx-coa-07-01-q01", new - old)
whole, cut = [8, 8], [8, 4, 4]
answer("nx-coa-07-01-q02", choices(A=clock(cut, 1) <= clock(whole, 1), B=alone(cut, 1)[1] < alone(whole, 1)[1], C=alone(cut, 1)[1] >= alone(whole, 1)[1], D=False))
answer("nx-coa-07-01-q03", time_for(10, [1] * 6))
answer("nx-coa-07-01-q04", "B")
waits = {}
for name, gap in zip("ABCD", range(4)):
    code = parse("\n".join([ADD] + ["ADD R4, R5, R6"] * gap + ["SUB R7, R1, R3"]))
    waits[name] = total(run(code)) > 5 + len(code) - 1
answer("nx-coa-07-01-q05", choices(**waits))
