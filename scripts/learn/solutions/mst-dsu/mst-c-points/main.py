import sys

data = sys.stdin.buffer.read().split()
n = int(data[0])
xs = [int(data[1 + 2 * i]) for i in range(n)]
ys = [int(data[2 + 2 * i]) for i in range(n)]
INF = float('inf')
best = [INF] * n
done = [False] * n
best[0] = 0
total = 0
for _ in range(n):
    u, bu = -1, INF
    for v in range(n):
        if not done[v] and best[v] < bu:
            u, bu = v, best[v]
    done[u] = True
    total += bu
    x, y = xs[u], ys[u]
    for v in range(n):
        if not done[v]:
            c = abs(xs[v] - x) + abs(ys[v] - y)  # computed on the fly, never stored
            if c < best[v]:
                best[v] = c
print(total)
