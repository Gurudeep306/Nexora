import sys
import heapq

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
adj = [[] for _ in range(n + 1)]
for i in range(m):
    u, v, w = int(data[2 + 3 * i]), int(data[3 + 3 * i]), int(data[4 + 3 * i])
    adj[u].append((v, w))
    adj[v].append((u, w))
p = 2 + 3 * m
k = int(data[p])
INF = float('inf')
d = [INF] * (n + 1)
pq = []
for h in data[p + 1:p + 1 + k]:
    d[int(h)] = 0  # every hospital starts in the heap
    pq.append((0, int(h)))
heapq.heapify(pq)
while pq:
    du, u = heapq.heappop(pq)
    if du > d[u]:
        continue
    for v, w in adj[u]:
        if du + w < d[v]:
            d[v] = du + w
            heapq.heappush(pq, (d[v], v))
print(' '.join(str(-1 if x == INF else x) for x in d[1:]))
