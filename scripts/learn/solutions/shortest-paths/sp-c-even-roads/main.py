import sys
import heapq

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
adj = [[] for _ in range(n + 1)]
for i in range(m):
    u, v, w = int(data[2 + 3 * i]), int(data[3 + 3 * i]), int(data[4 + 3 * i])
    adj[u].append((v, w))
    adj[v].append((u, w))
INF = float('inf')
d = [INF] * (2 * n + 2)  # state = 2 * town + parity of roads used so far
d[2] = 0
pq = [(0, 2)]
while pq:
    du, s = heapq.heappop(pq)
    if du > d[s]:
        continue
    u, p = divmod(s, 2)
    for v, w in adj[u]:
        t = 2 * v + (1 - p)  # every road flips the parity
        if du + w < d[t]:
            d[t] = du + w
            heapq.heappush(pq, (d[t], t))
print(-1 if d[2 * n] == INF else d[2 * n])
