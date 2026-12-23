import sys

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
INF = float('inf')
d = [[INF] * (n + 1) for _ in range(n + 1)]
for i in range(1, n + 1):
    d[i][i] = 0
for i in range(m):
    u, v, w = int(data[2 + 3 * i]), int(data[3 + 3 * i]), int(data[4 + 3 * i])
    if w < d[u][v]:
        d[u][v] = d[v][u] = w
L = int(data[2 + 3 * m])
for k in range(1, n + 1):
    dk = d[k]
    for i in range(1, n + 1):
        dik = d[i][k]
        if dik == INF:
            continue
        di = d[i]
        for j in range(1, n + 1):
            if dik + dk[j] < di[j]:
                di[j] = dik + dk[j]
best, who = INF, -1
for i in range(1, n + 1):
    cnt = sum(1 for j in range(1, n + 1) if j != i and d[i][j] <= L)
    if cnt <= best:  # "<=" lets the largest number win ties
        best, who = cnt, i
print(who)
