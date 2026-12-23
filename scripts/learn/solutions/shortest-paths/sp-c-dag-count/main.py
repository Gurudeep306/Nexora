import sys

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
adj = [[] for _ in range(n + 1)]
indeg = [0] * (n + 1)
for i in range(m):
    u, v, w = int(data[2 + 3 * i]), int(data[3 + 3 * i]), int(data[4 + 3 * i])
    adj[u].append((v, w))
    indeg[v] += 1
order = [v for v in range(1, n + 1) if indeg[v] == 0]
for u in order:  # Kahn's algorithm (the list grows while we scan it)
    for v, w in adj[u]:
        indeg[v] -= 1
        if indeg[v] == 0:
            order.append(v)
MOD = 10 ** 9 + 7
INF = float('inf')
d = [INF] * (n + 1)
cnt = [0] * (n + 1)
d[1], cnt[1] = 0, 1
for u in order:
    if d[u] == INF:
        continue  # not reachable from 1
    for v, w in adj[u]:
        nd = d[u] + w
        if nd < d[v]:
            d[v], cnt[v] = nd, cnt[u]
        elif nd == d[v]:
            cnt[v] = (cnt[v] + cnt[u]) % MOD
print(-1 if d[n] == INF else f"{d[n]} {cnt[n]}")
