import sys

v = list(map(int, sys.stdin.buffer.read().split()))
n = v[0]
g, c = v[1:1 + n], v[1 + n:1 + 2 * n]
if sum(g) < sum(c):
    print(-1)                      # not enough fuel overall
else:
    start = tank = 0
    for i in range(n):
        tank += g[i] - c[i]
        if tank < 0:               # nothing in [start, i] works
            start, tank = i + 1, 0
    print(start)
