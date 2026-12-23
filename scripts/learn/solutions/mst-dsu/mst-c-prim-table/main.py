import sys

data = sys.stdin.buffer.read().split()
n = int(data[0])
a = [list(map(int, data[1 + i * n:1 + (i + 1) * n])) for i in range(n)]
INF = float('inf')
best = [INF] * n
done = [False] * n
best[0] = 0
total = 0
for _ in range(n):
    u, bu = -1, INF
    for v in range(n):  # the cheapest building to attach next
        if not done[v] and best[v] < bu:
            u, bu = v, best[v]
    done[u] = True
    total += bu
    row = a[u]
    for v in range(n):
        if not done[v] and row[v] < best[v]:
            best[v] = row[v]
print(total)
