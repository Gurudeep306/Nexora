"""Chapter 1: the open worked examples and the numbers in the text (the formulas themselves: layers_switching_plan.py)."""
import os
import sys
from fractions import Fraction as F

sys.path.insert(0, os.path.dirname(__file__))
from _lib_delay import any_sizes, backlog, circuit, equal_links, simulate, split
from _lib_layers import BITS, follow, layer_of, layer_of_job, reads, walk, wrap

MS, US, M, CABLE = F(1, 1000), F(1, 10**6), 10**6, 2 * 10**8

# Lesson 1.
assert [layer_of_job(j) for j in ("routing", "frame check", "ports")] == ["network", "data link", "transport"]
assert [layer_of(p) for p in ("DNS", "ICMP", "PPP")] == ["application", "network", "data link"]
assert reads(2) == ["MAC"] and reads(3) == ["MAC", "IP"]

# Lesson 2.
assert [u for u, _ in wrap(1, "TCP")][1:] == ["segment", "packet", "frame"]
assert walk(["host", "router", "router", "router", "host"]) == (5, 8)
assert 2 ** BITS["port"] == 65_536
size = wrap(1000, "TCP")[-1][1]
assert size == 1058 and round(100 * 1000 / size, 1) == 94.5 and round(10 * 1000 / size, 2) == 9.45

# Lesson 3.
assert F(12_000, 10**7) == F(12, 10) * MS and F(2 * M, CABLE) == 10 * MS
wire = F(M, CABLE)
assert F(8000, M) + wire == 13 * MS and F(8000, M) + wire + F(800, M) + wire == F(188, 10) * MS
assert 10**9 * wire == 5 * M == 625_000 * 8
assert F(900 * 8000, 8 * M) == F(9, 10)

# Lesson 4.
assert simulate([1000] * 4, [M] * 3, [2 * MS] * 3)[-1] == 12 * MS == equal_links(4, 3, 1000, M, 2 * MS)
assert [any_sizes(split(800, 800 // n, 50), 3, 1) for n in (1, 4)] == [2550, 1500] and 3 * 50 == 150
time = {x: any_sizes(split(200, x, 4), 3, 1) for x in range(1, 201) if 200 % x == 0}
assert min(time, key=time.get) == 20 and 200 // 20 == 10
assert simulate([1000] * 3, [M, M // 10, M], [0] * 3)[-1] == 32 * MS

# Lesson 5: a packet over four switches has one row in each and a number on each of five links.
tables = {f"S{i}": {(1, i): (2, i + 1)} for i in range(1, 5)}
wires = {(f"S{i}", 2): (f"S{i + 1}", 1) for i in range(1, 4)}
numbers = [1, *follow(tables, wires, "S1", 1, 1)]
assert sum(map(len, tables.values())) == 4 and len(set(numbers)) == 5
assert circuit(M, M, 3, 2 * MS, 100 * MS) == 1106 * MS
assert simulate(split(M, 10_000, 400), [M] * 3, [2 * MS] * 3)[-1] == F(10668, 10) * MS

# Lesson 6.
assert 60 // 6 == 10 and F(60) / (6 * F(1, 4)) == 40
left = backlog([4, 6, 1, 0, 3], 3)
assert left == [1, 4, 2, 0, 0] and F(sum(left), 5) == F(14, 10)
assert F(1, 2) ** 3 == F(125, 1000)
print("worked examples of chapter 1 hold")

# The scenes that open the lessons.
assert [n * (n - 1) // 2 for n in (2, 3, 4, 1000)] == [1, 3, 6, 499_500]
assert walk(["host", "router", "router", "host"]) == (4, 6)
assert 6 * 10 == 60 and F(30, 60) * 60 == 30 and 6 * 1 == 6
assert simulate([4], [1] * 3, [0] * 3)[-1] == 12 and simulate([1] * 4, [1] * 3, [0] * 3)[-1] == 6
assert simulate([80 * M], [10 * M] * 3, [0] * 3)[-1] == 24 and simulate([8000] * 10_000, [10 * M] * 3, [0] * 3)[-1] == F(80_016, 10_000)
