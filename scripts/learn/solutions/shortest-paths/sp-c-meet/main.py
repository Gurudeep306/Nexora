import sys
import heapq

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
adj = [[] for _ in range(n + 1)]
for i in range(m):
    u, v, w = int(data[2 + 3 * i]), int(data[3 + 3 * i]), int(data[4 + 3 * i])
    adj[u].append((v, w))
    adj[v].append((u, w))
a, b = int(data[2 + 3 * m]), int(data[3 + 3 * m])
INF = float('inf')


def dijkstra(s):
    d = [INF] * (n + 1)
    d[s] = 0
    pq = [(0, s)]
    while pq:
        du, u = heapq.heappop(pq)
        if du > d[u]:
            continue
        for v, w in adj[u]:
            if du + w < d[v]:
                d[v] = du + w
                heapq.heappush(pq, (d[v], v))
    return d


da, db = dijkstra(a), dijkstra(b)
best = min(max(da[v], db[v]) for v in range(1, n + 1))  # the later friend decides
print(-1 if best == INF else best)
