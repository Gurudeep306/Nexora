import sys
import heapq

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
adj = [[] for _ in range(n + 1)]
for i in range(m):
    a, b, c, k = (int(x) for x in data[2 + 4 * i:6 + 4 * i])
    adj[a].append((b, c, k))
    adj[b].append((a, c, k))
INF = float('inf')
t = [INF] * (n + 1)
t[1] = 0
pq = [(0, 1)]
while pq:
    T, u = heapq.heappop(pq)
    if T > t[u]:
        continue
    for v, c, k in adj[u]:
        leave = (T + k - 1) // k * k  # the next train at or after T
        if leave + c < t[v]:
            t[v] = leave + c
            heapq.heappush(pq, (t[v], v))
print(-1 if t[n] == INF else t[n])
