"""Chapter 1: every practice answer, and every wrong number we explain, worked out from the words of the question."""
import json
import os
import sys
from fractions import Fraction as F
from math import sqrt

sys.path.insert(0, os.path.dirname(__file__))
from _lib_delay import any_links, any_sizes, backlog, circuit, more_than, simulate, split
from _lib_layers import BITS, OSI, ORDER, layer_of, layer_of_job, reads, walk, wrap, follow
from cnlib import ROOT

P = {q["id"][-6:]: q for q in json.load(open(os.path.join(ROOT, "content/gate-notes/cn/01-layers-and-switching/practice.json"), encoding="utf-8"))}
MS, US, M, CABLE = F(1, 1000), F(1, 10**6), 10**6, 2 * 10**8
got, wrong = {}, {}

# Lesson 1.
got["01-q01"] = "ABCD"[["physical", "data link", "network", "transport"].index(layer_of_job("routing"))]
near = {"physical", "data link"}
got["01-q02"] = [k for k, j in dict(A="bit timing", B="frame check", C="ports", D="sharing a cable").items() if layer_of_job(j) in near]
got["01-q03"] = [k for k, p in dict(A="ICMP", B="UDP", C="OSPF", D="FTP").items() if layer_of(p) == "network"]
new = set(reads(3)) - set(reads(2))
got["01-q04"] = next(k for k, what in dict(A="MAC", B="IP", C="port", D="words").items() if what in new)
got["01-q05"] = len(set(OSI) - set(ORDER))

# Lesson 2.
got["02-q01"] = wrap(300, "TCP")[-1][1]
wrong["02-q01"] = [got["02-q01"] - 4, got["02-q01"] + 8]
network, link = walk(["host", "switch", "router", "switch", "router", "host"])
got["02-q02"], wrong["02-q02"] = link, [6, network]
readers = {"A": ("MAC", 2), "B": ("IP", 3), "C": ("port", 3), "D": ("port", 7)}
got["02-q03"] = [k for k, (what, depth) in readers.items() if what in reads(depth)]
got["02-q04"] = [k for k, (a, b) in dict(A=("MAC", "IPv4"), B=("port", "TTL"), C=("IPv6", "MAC"), D=("TCP sequence number", "IPv4")).items() if BITS[a] == BITS[b]][0]
got["02-q05"] = float(F(wrap(160, "UDP")[-1][1] * 8 * 50, 1000))
wrong["02-q05"] = [160 * 8 * 50 / 1000, wrap(160, "TCP")[-1][1] * 8 * 50 / 1000]

# Lesson 3.
link = lambda size, rate, km: F(size * 8, rate) + F(km * 1000, CABLE)
ways = dict(A=link(1000, 10**9, 4000), B=link(100, 10**8, 4000), C=link(1000, 10**8, 2000), D=simulate([8000], [10**8] * 2, [10 * MS] * 2)[-1])
got["03-q01"] = min(ways, key=ways.get)
got["03-q02"] = F(20_000) / (6 * MS - F(400_000, CABLE)) / M
wrong["03-q02"] = [round(20_000 / (6 * MS) / M + 0.0, 2), F(2500) / (4 * MS) / M]
there = link(1500, 12 * M, 600)
got["03-q03"], wrong["03-q03"] = (there + F(600_000, CABLE)) / MS, [2 * there / MS, there / MS]
got["03-q04"] = (9 * MS - F(4000, M)) * 3 * 10**8 / 1000
wrong["03-q04"] = [9 * MS * 3 * 10**5, 5 * MS * 2 * 10**5]
got["03-q05"] = 10**10 * F(6_000_000, CABLE) / M
wrong["03-q05"] = [2 * got["03-q05"], got["03-q05"] / 8]
load = F(1100 * 8000, 8 * M)
assert load == F(11, 10)
got["03-q06"] = "D" if load > 1 else None

# Lesson 4. Searched, not solved: the first value that fits the story.
got["04-q01"] = next(h for h in range(1, 20) if simulate([1000] * 20, [M] * h, [0] * h)[-1] == 23 * MS) - 1
wrong["04-q01"] = [got["04-q01"] + 1]
at_first = simulate([12_000] * 8, [12 * M] * 4, [2 * MS] * 4)
second = simulate([12_000] * 8, [12 * M] * 2, [2 * MS] * 2)[-1] / MS
got["04-q02"], wrong["04-q02"] = second - 2, [at_first[-1] / MS, second]
times = {k: any_sizes(split(1200, 1200 // n, 60), 4, 1) for k, n in dict(A=2, B=4, C=8, D=20).items()}
assert times == dict(A=3300, B=2520, C=2310, D=2760)
got["04-q03"] = min(times, key=times.get)
got["04-q04"] = next(h for h in range(2, 40) if sqrt(1800 * 50 / (h - 1)) == 150)
wrong["04-q04"] = [got["04-q04"] - 1]
rates = [2 * M, M // 2, M]
got["04-q05"] = simulate([2000] * 5, rates, [0] * 3)[-1] / MS
assert got["04-q05"] == any_links(5, 2000, rates, [0] * 3) / MS
wrong["04-q05"] = [F(5 * 2000, M // 2) / MS, 5 * simulate([2000], rates, [0] * 3)[-1] / MS]
got["04-q06"], wrong["04-q06"] = simulate([4 * M], rates, [0] * 3)[-1] - F(4 * M, min(rates)), [0]

# Lesson 5. A virtual circuit stores rows, shares its links, keeps one path and carries short numbers.
got["05-q01"] = ["A", "C"]
tables = {"S1": {(1, 9): (3, 4), (2, 9): (3, 7)}, "S2": {(1, 4): (2, 11), (1, 7): (2, 9)}}
wires = {("S1", 3): ("S2", 1)}
got["05-q02"], wrong["05-q02"] = follow(tables, wires, "S1", 2, 9)[-1], [follow(tables, wires, "S1", 1, 9)[-1]]
got["05-q03"], wrong["05-q03"] = float(F(1, 2) + F(400_000, 2 * M // 20)), [float(F(1, 2) + F(400_000, 2 * M))]
whole = simulate([6000], [M] * 3, [0] * 3)[-1]
got["05-q04"] = (whole - simulate([1000] * 6, [M] * 3, [0] * 3)[-1]) / MS
wrong["05-q04"] = [(whole - F(6000, M)) / MS]
packets = simulate(split(50 * 9500, 9500, 500), [M] * 4, [0] * 4)[-1]
got["05-q05"] = (packets - circuit(50 * 9500, M, 4, 0, 0)) / MS
wrong["05-q05"] = [F(50 * 500, M) / MS]

# Lesson 6.
average = F(4, 10) * 64
got["06-q01"] = max(n for n in range(1, 200) if n * average <= 1600)
wrong["06-q01"] = [1600 // 64, got["06-q01"] + 1]
came = [7, 1, 4, 8, 0]
fits = [c for c in range(1, 20) if backlog(came, c)[-1] == 0]
got["06-q02"], wrong["06-q02"] = fits[0], [min(c for c in fits if not any(backlog(came, c))), fits[1]]
came = [t for t, n in enumerate([5, 5, 0, 5]) for _ in range(n)]
waits = [i // 3 - t for i, t in enumerate(came)]  # three leave in each tick, in order
assert min(waits) == 0
got["06-q03"], wrong["06-q03"] = max(waits), [1, max(backlog([5, 5, 0, 5], 3))]
chance = more_than(2, 4, F(1, 2))
got["06-q04"], wrong["06-q04"] = chance, [round(float(1 - chance), 2), 0.25]
got["06-q05"], wrong["06-q05"] = F(M, 4 * M // 8) / F(M, 4 * M), [1]

assert set(got) == set(P), set(got) ^ set(P)
for q, want in got.items():
    said = P[q]["answer"]
    if P[q]["type"] == "NAT" and isinstance(said, list):
        assert said[0] <= want <= said[1], (q, said, float(want))
    else:
        assert said == want, (q, said, want)
for q, numbers in wrong.items():
    assert sorted(float(w["answer"]) for w in P[q]["common_wrong"]) == sorted(map(float, numbers)), (q, list(map(float, numbers)))
nat = {q for q in P if P[q]["type"] == "NAT" and P[q]["common_wrong"]}
print(f"{len(got)} practice answers hold; wrong numbers explained: {len(wrong)} of {len(nat)}")
