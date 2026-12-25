"""Layers, switching and delay: every formula of docs/gate/cn/parts/layers-switching.md against the simulator,
every number in it, and the keys of its past questions worked out from the words of the question."""
import json
import os
import random
import re
import sys
from fractions import Fraction as F
from math import isqrt

sys.path.insert(0, os.path.dirname(__file__))
from _lib_delay import any_links, any_sizes, backlog, circuit, equal_links, more_than, simulate, split, visits

US, MS = F(1, 10**6), F(1, 1000)
r = random.Random(27)

# The formulas, against the simulator.
for _ in range(1500):
    n, h, bits = r.randint(1, 9), r.randint(1, 6), r.randint(1, 60)
    rate, prop, proc = r.randint(1, 9), r.randint(0, 9), r.randint(0, 5)
    assert simulate([bits] * n, [rate] * h, [prop] * h, proc)[-1] == equal_links(n, h, bits, rate, prop, proc)
    rates, props = [r.randint(1, 9) for _ in range(h)], [r.randint(0, 9) for _ in range(h)]
    assert simulate([bits] * n, rates, props)[-1] == any_links(n, bits, rates, props)
    sizes = [r.randint(1, 60) for _ in range(n)]
    assert simulate(sizes, [rate] * h, [prop] * h)[-1] == any_sizes(sizes, h, rate, prop)

# Best payload sqrt(M H / (h - 1)), when it divides the message: no other divisor is faster.
seen = 0
for m in range(2, 400):
    for head in range(1, 12):
        for h in range(2, 6):
            sq = F(m * head, h - 1)
            if sq.denominator == 1 and isqrt(int(sq)) ** 2 == sq and m % (d := isqrt(int(sq))) == 0:
                time = {x: any_sizes(split(m, x, head), h, 1) for x in range(1, m + 1) if m % x == 0}
                assert time[d] == min(time.values()), (m, head, h)
                seen += 1
assert seen > 100

# N packets that arrive together wait (N - 1) L / 2R on average.
for n in range(1, 40):
    assert F(sum(range(n)), n) == F(n - 1, 2)

# Worked examples of the plan.
assert F(1500 * 8, 10**7) == F(12, 10) * MS and F(2000 * 1000, 2 * 10**8) == 10 * MS
assert F(2 * 10**8, 10**9) == F(1, 5) and F(2 * 10**8, 10**7) == 20
assert 10**7 * 10 * MS == 100_000
assert [int(x) for x in simulate([1] * 4, [1] * 3, [0] * 3)] == [3, 4, 5, 6]
assert any_links(3, 1000, [10**6, 10**5, 10**6], [0] * 3) == 32 * MS == simulate([1000] * 3, [10**6, 10**5, 10**6], [0] * 3)[-1]
short = split(2500, 1000, 0)
assert short == [1000, 1000, 500] and simulate(short, [1000] * 3, [0] * 3)[-1] == F(9, 2)
assert F(1000 + 1000, 1000) + 3 * F(500, 1000) == F(7, 2)
assert [any_sizes(split(1600, d, 100), 5, 1) for d in (100, 200, 400)] == [4000, 3600, 4000]
assert circuit(10**6, 10**6, 3, 2 * MS, 100 * MS) == 1106 * MS
assert equal_links(100, 3, 10_000 + 400, 10**6, 2 * MS) == F(10668, 10) * MS
assert backlog([4, 6, 1, 0, 3], 3) == [1, 4, 2, 0, 0]
p = more_than(10, 30, F(1, 10))
assert 11_000 < 1 / p < 11_500  # about 1 in 11,000

# The big scene: three packets of 10,000 bits over 10, 2 and 10 Mbps, with 1, 10 and 2 ms of wire.
rates, props = [10**7, 2 * 10**6, 10**7], [1 * MS, 10 * MS, 2 * MS]
ms = lambda ts: [t / MS for t in ts]
at_r1 = ms(simulate([10_000] * 3, rates[:1], props[:1]))
assert at_r1 == [2, 3, 4] and [2 + 5 * i - t for i, t in enumerate(at_r1)] == [0, 4, 8]
assert ms(simulate([10_000] * 3, rates[:2], props[:2])) == [17, 22, 27]
assert ms(simulate([10_000] * 3, rates, props)) == [20, 25, 30] == [any_links(n, 10_000, rates, props) / MS for n in (1, 2, 3)]
assert 1250 - (20 + 20 + 18) == 1192 and 3 * 1192 == 3576
assert rates[1] * props[1] == 20_000
assert 2 * sum(props) + F(30_000, rates[1]) + sum(props) == 54 * MS
busy = [2 + 5 * k for k in range(1, 6)]  # R1 at 2 ms: two strangers, then our three
assert [t + 10 + 1 + 2 for t in busy[2:]] == [30, 35, 40]
assert F(1000, 1000 + 20 + 20 + 18) == F(500, 529) and round(100 * 500 / 529, 1) == 94.5
for k in range(8):
    assert visits(k) == (k + 2, 2 * k + 2)

# Past questions, worked out from their words.
bank = {q["id"]: q for q in json.load(open("src/gate/questions.json"))["questions"]}
proved = {}


def key(qid, want):
    assert str(bank[qid]["answer"]) == want, (qid, bank[qid]["answer"], want)
    proved[qid] = want


# Questions of fact: the key we teach, compared with the bank. The plan gives the reasons.
key("cse-2004-cs-15", "A")
key("cse-2025-1-cs-6", "B")
key("cse-2014-3-cs-23", "B")
key("cse-2007-cs-70", "B")
key("cse-2012-cs-10", "C")
key("cse-2018-cs-13", "C")
key("cse-2005-cs-23", "B")
key("it-2004-it-22", "B")
assert visits(2) == (4, 6)
key("cse-2013-cs-14", "C")

assert min((1, 3, 4, 6), key=lambda d: any_sizes(split(24, d, 3), 3, 1)) + 3 == 9
key("cse-2005-cs-73", "D")
t1, t2, t3 = (simulate(split(1000, 1000 // k, 100), [10**6] * 3, [0] * 3)[-1] / US for k in (1, 10, 20))
assert (t1, t2, t3) == (3300, 2400, 3300)
key("cse-2014-2-cs-26", "D")
assert simulate([5000] * 2, [10**7] * 2, [20 * US] * 2, 35 * US)[-1] / US == 1575
key("cse-2015-3-cs-36", "1575")
assert simulate([8000] * 1000, [10**6] * 2, [0] * 2)[-1] == F(8008, 1000)
key("cse-2024-1-cs-26", "B")
assert F(4 * 10**6 * 8, min(2 * 10**6, 500_000, 10**6)) == 64
key("cse-2026-2-cs-11", "B")
assert simulate([1000] * 1000, [10**6] * 3, [F(10**5, 10**8)] * 3)[-1] == 1005 * MS
key("cse-2012-cs-44", "A")
assert (F(50_000 * 8, 10**6), F(10**7, 2 * 10**8)) == (400 * MS, 50 * MS)
key("cse-2017-2-cs-35", "D")
assert F(707, 100) <= (F(8000, 10**8) + F(2_100_000, 3 * 10**8)) / MS <= F(709, 100)
key("cse-2022-cs-49", "7.07 to 7.09")
given = [6, 9, 3, 7, 2, 2, 2, 3, 4, 6, 1, 10, 7, 5, 8, 3, 6, 2, 9, 5]
assert F(sum(backlog(given, 5)), 20) == F(445, 100)
key("it-2007-cs-62", "B")
assert 100 // 10 == 10 and F(100) / (10 * F(1, 1 + 2)) == 30
key("it-2006-cs-67", "A")

plan = open("docs/gate/cn/parts/layers-switching.md", encoding="utf-8").read()
listed = re.findall(r"`((?:cse|it)-\d{4}-[a-z0-9-]+)`", plan.split("## Lessons")[1].split("## Left to other parts")[0])
assert sorted(listed) == sorted(proved), (set(listed) ^ set(proved), "or one is listed twice")
print(f"formulas hold on 1500 random networks; {len(proved)} past questions")
