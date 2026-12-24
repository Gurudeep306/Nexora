"""Chapter 4, lesson 2: ALOHA. Every number of the text, the tricks, the examples and the questions."""
import math
import random
from fractions import Fraction as F
from itertools import product

from _lib_mac import exactly_one, pure_aloha, run_aloha, slotted_aloha
from _tricks import proves
from cnlib import key

near = lambda a, b, e: abs(float(a) - float(b)) <= e
D = lambda *xs: [F(str(x)) for x in xs]
one = lambda n, p: n * F(p) * (1 - F(p)) ** (n - 1)


def by_patterns(ps):
    """Exactly one sender, counted over all patterns."""
    total = F(0)
    for sends in product((0, 1), repeat=len(ps)):
        if sum(sends) == 1:
            x = F(1)
            for s, p in zip(sends, ps):
                x *= p if s else 1 - p
            total += x
    return total


for ps in (D(0.1, 0.2, 0.3), D(0.5, 0.2, 0.2), D(0.3, 0.3), D(0.2, 0.2, 0.2)):
    assert by_patterns(ps) == exactly_one(ps)
assert by_patterns(D(0.1, 0.2, 0.3)) == F(398, 1000) and by_patterns(D(0.5, 0.2, 0.2)) == F(48, 100)  # ex-one, q01
assert 1 - F(1, 2) * F(8, 10) ** 2 == F(68, 100)


@proves("trick-odds", "cse-2015-1-cs-29")
def odds():
    """Q times the sum of the odds is the sum of the products; with a sure sender the others' silence is left."""
    r = random.Random(2)
    for _ in range(300):
        ps = [F(r.randint(0, 9), 10) for _ in range(r.randint(2, 5))]
        q = math.prod(1 - p for p in ps)
        assert q * sum(p / (1 - p) for p in ps) == by_patterns(ps)
        assert by_patterns([F(1), *ps]) == q
    ps = D(0.1, 0.2, 0.3, 0.4)
    assert math.prod(1 - p for p in ps) == F(3024, 10000) and 1 - F(3024, 10000) == F(6976, 10000)
    key("cse-2015-1-cs-29", by_patterns(ps))


@proves("trick-one-host", "it-2004-it-85")
def one_given_host():
    """0.128 against 0.384; two hosts reach 0.16 each."""
    assert F(2, 10) * F(8, 10) ** 2 == F(128, 1000) and one(3, "0.2") == F(384, 1000)
    each = lambda n: F(2, 10) * F(8, 10) ** (n - 1)
    assert max(n for n in range(1, 50) if each(n) >= F(16, 100)) == 2
    key("it-2004-it-85", "B")
    a, b, c = D(0.1, 0.2, 0.3)
    assert a * (1 - b) * (1 - c) != by_patterns([a, b, c]) / 3


@proves("cse-2007-cs-65")
def options_by_small_cases():
    """n = 1 leaves (A) and (C), n = 2 leaves (A)."""
    p = F(1, 3)
    opts = {"A": lambda n: n * p * (1 - p) ** (n - 1), "B": lambda n: (1 - p) ** (n - 1), "C": lambda n: p * (1 - p) ** (n - 1), "D": lambda n: 1 - (1 - p) ** (n - 1)}
    assert [k for k, f in opts.items() if f(1) == by_patterns([p])] == ["A", "C"]
    assert [k for k, f in opts.items() if f(2) == by_patterns([p, p])] == ["A"]
    key("cse-2007-cs-65", "A")


@proves("ex-one-two", "ex-one-given", "ex-one-idle")
def small_groups():
    """0.42, 0.49 and 0.09; 0.128 and 0.384; p from the silence."""
    assert one(2, "0.3") == F(42, 100) and F(7, 10) ** 2 == F(49, 100) and F(3, 10) ** 2 == F(9, 100)
    assert (1 - F(4, 10)) ** 2 == F(36, 100) and one(2, "0.4") == F(48, 100)


@proves("trick-one-average")
def top_at_one_sender():
    """The top over a fine grid is at 1/n, and the top value falls towards 1/e."""
    tops = []
    for n in range(2, 60):
        grid = [i / (20 * n) for i in range(1, 20 * n)]
        assert near(max(grid, key=lambda p: n * p * (1 - p) ** (n - 1)), 1 / n, 1e-9)
        tops.append((1 - 1 / n) ** (n - 1))
    assert tops == sorted(tops, reverse=True) and tops[0] == 0.5 and tops[-1] > 1 / math.e
    assert near(0.95**19, 0.377, 5e-4) and F(3, 4) ** 3 == F(421875, 10**6)


@proves("ex-best-two", "ex-best-fixed", "ex-best-eager")
def other_p():
    """0.5 for two; 9 and 10 hosts tie for p = 0.1; twice too eager loses 27%, half as eager 18%."""
    assert one(2, "0.5") == F(1, 2)
    best = max(one(n, "0.1") for n in range(1, 200))
    assert [n for n in range(1, 200) if one(n, "0.1") == best] == [9, 10] and best == F(9, 10) ** 9 and near(best, 0.387, 5e-4)
    top = one(100, "0.01")
    assert near(top, 0.370, 5e-4) and near(one(100, "0.02"), 0.271, 5e-4)
    assert near(1 - one(100, "0.02") / top, 0.27, 5e-3) and near(1 - one(100, "0.005") / top, 0.18, 5e-3)


assert F(8, 10) ** 4 == F(4096, 10**4) and near(0.8**5, 0.328, 5e-4)  # q02

# The two curves against simulated traffic, and their tops.
for G in (0.25, 0.5, 1.0, 2.0):
    assert near(run_aloha(G, 60000, False), pure_aloha(G), 0.012) and near(run_aloha(G, 60000, True), slotted_aloha(G), 0.012)
grid = [i / 1000 for i in range(1, 4000)]
assert max(grid, key=pure_aloha) == 0.5 and near(pure_aloha(0.5), 0.184, 5e-4)
assert max(grid, key=slotted_aloha) == 1 and near(slotted_aloha(1), 0.368, 5e-4)
assert near(250 * math.exp(-1), 92, 0.5) and near(pure_aloha(0.5) / 0.002, 92, 0.5)  # ex-pure


@proves("trick-survive", "cse-2021-2-cs-54")
def starts_times_survival():
    """x starts a second give x e^(-2G) frames a second: the same as S / T."""
    for x, T in ((250, 0.002), (1000, 0.001), (500, 0.0005)):
        assert near(x * math.exp(-2 * x * T), pure_aloha(x * T) / T, 1e-6)
    key("cse-2021-2-cs-54", round(1000 * math.exp(-2)))
    assert round(1000 * math.exp(-1)) == 368


def survivors(starts, slotted=False):
    s = [math.ceil(x) if slotted else x for x in starts]
    return [i for i, x in enumerate(s) if all(abs(x - y) >= 1 - 1e-9 for j, y in enumerate(s) if j != i)]


@proves("ex-pure-safe", "ex-pure-double", "ex-pure-most")
def pure_examples():
    """Frames 3 and 4; 68 frames; 919 hosts."""
    assert survivors([0, 0.8, 2.0, 3.2]) == [2, 3]
    assert round(500 * math.exp(-2), 1) == 67.7
    most = pure_aloha(0.5) / 1e-4
    assert round(most) == 1839 and int(most / 2) == 919 and near(most / 2, 919.7, 0.05)


assert round(500 * math.exp(-0.5)) == 303 and round(500 * math.exp(-0.25)) == 389 and round(pure_aloha(0.25) * 1000) == 152  # q03
assert pure_aloha(1) < pure_aloha(0.5) and all(slotted_aloha(g) > pure_aloha(g) for g in grid)  # q04
assert round(250 * math.exp(-0.5)) == 152  # ex-slotted


@proves("trick-empty", "ex-slotted-idle")
def empty_good_broken():
    """At G = 1: 36.8, 36.8 and 26.4 percent; 10% empty is G = 2.30 and S = 0.23."""
    assert near(1 - 2 / math.e, 0.264, 5e-4)
    G = math.log(10)
    assert near(G, 2.30, 5e-3) and near(slotted_aloha(G), 0.23, 5e-4) and slotted_aloha(G) < slotted_aloha(1)
    assert not near((1 - 0.5) ** 2, math.exp(-1), 0.1)  # two hosts with p = 0.5: G = 1, but 25% empty
    g = -math.log(0.6)  # q05
    assert near(slotted_aloha(g), 0.306, 5e-4) and near(1 - 0.6 - slotted_aloha(g), 0.094, 5e-4)


@proves("ex-slotted-saved", "ex-slotted-same")
def ticks():
    """Ticks save the first group and cannot save the second. What survives without slots also survives with them."""
    assert survivors([0.8, 1.2, 3.3]) == [2] and survivors([0.8, 1.2, 3.3], True) == [0, 1, 2]
    assert survivors([1.1, 1.9, 2.5]) == [] and survivors([1.1, 1.9, 2.5], True) == [2]
    r = random.Random(4)
    for _ in range(2000):
        s = sorted(r.uniform(0, 6) for _ in range(4))
        assert set(survivors(s)) <= set(survivors(s, True))


@proves("trick-ratio")
def tries_are_g_over_s():
    """G / S is e^(2G) and e^G, and a simulated frame needs 1/q tries."""
    for g in (0.2, 0.5, 1, 2):
        assert near(g / pure_aloha(g), math.exp(2 * g), 1e-9) and near(g / slotted_aloha(g), math.exp(g), 1e-9)
    r, q, total = random.Random(5), 0.4, 0
    for _ in range(100000):
        total += 1
        while r.random() >= q:
            total += 1
    assert near(total / 100000, 1 / q, 0.02) and near(math.e, 2.72, 5e-3)
    assert near(math.exp(0.4), 1.49, 5e-3) and near(math.exp(0.2), 1.22, 5e-3)  # q06


@proves("ex-tries-slots", "ex-tries-within", "ex-tries-delay")
def tries():
    """4 slots; 0.875; 19.2 ms, or 27.2 with one wait too many."""
    assert 1 / (F(1, 2) * F(1, 2)) == 4 and 1 - F(1, 2) ** 3 == F(875, 1000)
    assert near(math.e * 2 + (math.e - 1) * 8, 19.2, 0.05) and near(math.e * 10, 27.2, 0.05)
