import sys
from bisect import bisect_left

v = list(map(int, sys.stdin.buffer.read().split()))
n = v[0]
env = sorted(((v[1 + 2 * i], v[2 + 2 * i]) for i in range(n)), key=lambda e: (e[0], -e[1]))   # equal widths: tall first
tails = []
for _, h in env:                       # strict LIS on heights
    p = bisect_left(tails, h)
    if p == len(tails):
        tails.append(h)
    else:
        tails[p] = h
print(len(tails))
