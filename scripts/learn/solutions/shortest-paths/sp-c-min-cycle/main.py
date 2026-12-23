import sys

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
INF = float('inf')
w = [[INF] * (n + 1) for _ in range(n + 1)]
for i in range(m):
    u, v, c = int(data[2 + 3 * i]), int(data[3 + 3 * i]), int(data[4 + 3 * i])
    if c < w[u][v]:
        w[u][v] = w[v][u] = c
d = [row[:] for row in w]
for i in range(1, n + 1):
    d[i][i] = 0
best = INF
for k in range(1, n + 1):
    wk = w[k]
    # d[i][j] still avoids k and every node above it
    for i in range(1, k):
        if wk[i] == INF:
            continue
        di = d[i]
        for j in range(i + 1, k):
            c = di[j] + wk[j] + wk[i]
            if c < best:
                best = c
    dk = d[k]
    for i in range(1, n + 1):
        dik = d[i][k]
        if dik == INF:
            continue
        di = d[i]
        for j in range(1, n + 1):
            if dik + dk[j] < di[j]:
                di[j] = dik + dk[j]
print(-1 if best == INF else best)
