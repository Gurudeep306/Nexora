import sys

data = sys.stdin.buffer.read().split()
n = int(data[0])
a = [list(map(int, data[1 + i * n:1 + (i + 1) * n])) for i in range(n)]
INF = float('inf')
d = [INF] * n
used = [False] * n
d[0] = 0
for _ in range(n):
    u = -1
    for i in range(n):  # scan for the closest unfinished town
        if not used[i] and (u < 0 or d[i] < d[u]):
            u = i
    if d[u] == INF:
        break
    used[u] = True
    du, row = d[u], a[u]
    for v in range(n):
        if row[v] >= 0 and du + row[v] < d[v]:
            d[v] = du + row[v]
print(' '.join(str(-1 if x == INF else x) for x in d))
