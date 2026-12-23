import sys

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
INF = float('inf')
d = [[INF] * (n + 1) for _ in range(n + 1)]
for i in range(1, n + 1):
    d[i][i] = 0
for i in range(m):
    u, v, w = int(data[2 + 3 * i]), int(data[3 + 3 * i]), int(data[4 + 3 * i])
    if w < d[u][v]:  # keep the shortest parallel road
        d[u][v] = d[v][u] = w
for k in range(1, n + 1):  # allow k as a middle stop
    dk = d[k]
    for i in range(1, n + 1):
        dik = d[i][k]
        if dik == INF:
            continue
        di = d[i]
        for j in range(1, n + 1):
            if dik + dk[j] < di[j]:
                di[j] = dik + dk[j]
p = 2 + 3 * m
q = int(data[p])
out = []
for i in range(q):
    x = d[int(data[p + 1 + 2 * i])][int(data[p + 2 + 2 * i])]
    out.append('-1' if x == INF else str(x))
print('\n'.join(out))
