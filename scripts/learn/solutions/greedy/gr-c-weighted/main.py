import sys
from functools import cmp_to_key

v = list(map(int, sys.stdin.buffer.read().split()))
n = v[0]
jobs = [(v[1 + 2 * i], v[2 + 2 * i]) for i in range(n)]   # (t, w)
jobs.sort(key=cmp_to_key(lambda a, b: a[0] * b[1] - b[0] * a[1]))   # Smith's rule
clock = cost = 0
for t, w in jobs:
    clock += t
    cost += w * clock
print(cost)
