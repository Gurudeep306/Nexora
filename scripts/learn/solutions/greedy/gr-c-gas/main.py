import sys

v = list(map(int, sys.stdin.buffer.read().split()))
n = v[0]
g = v[1:1 + n]
c = v[1 + n:1 + 2 * n]
total = tank = start = 0
for i in range(n):
    d = g[i] - c[i]
    total += d
    tank += d
    if tank < 0:            # starts up to i all fail
        start = i + 1
        tank = 0
print(-1 if total < 0 else start)
