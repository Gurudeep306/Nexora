"""Chapter 3, "Clock, CPI and time": every time and every CPI, worked out from the definition."""
from fractions import Fraction as F

from _practice import all_answered, answer, choices
from _tricks import finish, proves
from coalib import key, options


def cycles(kinds):
    """[(how many, cycles each), …]"""
    return sum(F(str(n)) * F(str(c)) for n, c in kinds)


def cpi(kinds):
    return cycles(kinds) / sum(F(str(n)) for n, _ in kinds)


def stalled(ideal, miss_i, share, miss_d, penalty):
    """Counted out for 10^6 instructions: work, then every miss."""
    n = 10**6
    misses = n * F(str(miss_i)) + n * F(str(share)) * F(str(miss_d))
    return (n * F(str(ideal)) + misses * penalty) / n


T = lambda n, c, ghz: F(str(n)) * F(str(c)) / F(str(ghz))

# fig-walk, fig-bar, fig-mix, fig-race, fig-stall and the open examples
assert 600 * 2 == 20 * 60 and round(400 * 4 / 60, 1) == 26.7
assert T(4, 3, 1) == 12 and cpi([(5, 1), (3, 4), (2, 2)]) == F("2.1")
assert T(2, 1.5, 3) == 1
assert round(float(T(10, 4, 3) / T(10, 2, 2)), 2) == 1.33
assert stalled(2, 0.01, 0.3, 0.1, 50) == 4 and stalled(1, 0, 0.2, 0.05, 40) == F("1.4")


@proves("trick-cycles", "ex-half", "ex-words", "ex-missing", "cse-2004-cs-64", "cse-2025-2-cs-51")
def one_program():
    """CPI, time and cycle time from the total cycles."""
    assert F(21, 10) == F("2.1") and round(7 / 21, 2) == 0.33
    assert cpi([(50, 1), (50, 5)]) == 3 and cpi([(90, 1), (10, 5)]) == F("1.4")
    assert 2 * (2 + 1 + 2) == 10 and 10 + 3 + 1 + 3 == 17
    assert cpi([(70, 1), (10, 3), (20, 6)]) == F("2.2") == F("1.1") * 2
    words, trips = [2, 1, 1, 2, 1], [3, 3, 1, 3, 0]
    total = 2 * sum(words) + sum(trips)
    key("cse-2004-cs-64", next(k for k, t in options("cse-2004-cs-64").items() if t == str(total)))
    kinds = [(2.25, 2), (1.2, 5), (1.65, 4), (1.3, 3)]
    assert sum(F(str(n)) for n, _ in kinds) == F("6.4") and cycles(kinds) == 21
    key("cse-2025-2-cs-51", float(F("6.3") / cycles(kinds) * 10))  # 10^-8 s are 10 ns


@proves("trick-ratio", "ex-fewer", "ex-ratio", "ex-compiler", "cse-2014-1-cs-55")
def two_machines():
    """Ratios with the old machine as 1, checked against machines with real numbers."""
    clock = lambda cyc, t: F(str(cyc)) / F(str(t))
    assert clock(0.5, 0.25) == 2 and clock(1.5, 0.75) == 2
    for n in (1, 7):
        for c in (1, 3):
            old = T(n, c, 1)
            assert T(n, c * F("1.2"), F("1.6")) == F("0.75") * old
    assert T(6, 3, 2) / T(12, 1, 2) == F("1.5")
    before, after = [(40, 1), (60, 2)], [(20, 1), (60, 2)]
    assert (cpi(before), cpi(after)) == (F("1.6"), F("1.75")) and round(float(cycles(before) / cycles(after)), 2) == 1.14
    key("cse-2014-1-cs-55", float(clock(1.2, 0.75)))


@proves("trick-hundred", "ex-data", "ex-perfect", "ex-faster-clock", "cse-2024-1-cs-46")
def memory():
    """Misses counted for each access; a doubled clock doubles the penalty in cycles."""
    assert stalled(1, 0.02, 0.3, 0.1, 100) - 1 == 5  # 5 misses in 100 instructions, 100 cycles each
    assert stalled(1, 0, 0.4, 0.04, 50) == F("1.8") and stalled(1, 0, 0.4, 0.02, 50) == F("1.4")
    assert stalled(1.5, 0.01, 0.4, 0.05, 50) / F("1.5") == 2
    assert round(float(T(1, 2, 1) / T(1, 1 + 2 * 1, 2)), 2) == 1.33
    key("cse-2024-1-cs-46", float(stalled(2, 0.02, 0.25, 0.08, 100) / 2))


answer("nx-coa-03-01-q01", float(T(200, cpi([(50, 1), (30, 4), (20, 2)]), 2.5)))  # 10^6 ÷ 10^9 s = ms
answer("nx-coa-03-01-q02", 4000 / 1600)
gain = T(5, 1.2, 2) / T(4, 2, 3)
answer("nx-coa-03-01-q03", choices(A=1 / gain == F("1.11"), B=gain == F("1.5"), C=gain == F("1.125"), D=gain == 1)[0])
answer("nx-coa-03-01-q04", float(F("1.5") / 2 * F("2.6")))
answer("nx-coa-03-01-q05", float(stalled(1.2, 0.02, 0.35, 0.06, 80)))
answer("nx-coa-03-01-q06", float((3 - F("1.2")) + F("1.2") * 100 / 60))
all_answered("nx-coa-03-01-")
finish("03-performance/01-clock-and-cpi")
