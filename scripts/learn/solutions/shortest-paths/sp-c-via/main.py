import sys
import heapq

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
adj = [[] for _ in range(n + 1)]
for i in range(m):
    u, v, w = int(data[2 + 3 * i]), int(data[3 + 3 * i]), int(data[4 + 3 * i])
    adj[u].append((v, w))
    adj[v].append((u, w))
k = int(data[2 + 3 * m])
INF = float('inf')
d = [INF] * (n + 1)
d[k] = 0
pq = [(0, k)]
while pq:
    du, u = heapq.heappop(pq)
    if du > d[u]:
        continue
    for v, w in adj[u]:
        if du + w < d[v]:
            d[v] = du + w
            heapq.heappush(pq, (d[v], v))
print(-1 if d[1] == INF or d[n] == INF else d[1] + d[n])  # 1 -> k plus k -> n
