import sys

v = list(map(int, sys.stdin.buffer.read().split()))
n = v[0]
jobs = sorted(((v[2 + 2 * i], v[1 + 2 * i]) for i in range(n)))   # (deadline, time)
clock = worst = 0
for d, t in jobs:
    clock += t
    worst = max(worst, clock - d)
print(worst)
