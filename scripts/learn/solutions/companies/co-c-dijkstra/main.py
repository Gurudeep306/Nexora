import sys
import heapq

v = list(map(int, sys.stdin.buffer.read().split()))
n, m = v[0], v[1]
adj = [[] for _ in range(n + 1)]
for i in range(m):
    a, b, w = v[2 + 3 * i], v[3 + 3 * i], v[4 + 3 * i]
    adj[a].append((b, w))
    adj[b].append((a, w))
INF = float('inf')
dist = [INF] * (n + 1)
dist[1] = 0
h = [(0, 1)]
while h:
    d, u = heapq.heappop(h)
    if d > dist[u]:
        continue                   # an old entry: skip
    for w, c in adj[u]:
        if d + c < dist[w]:
            dist[w] = d + c
            heapq.heappush(h, (d + c, w))
print(dist[n] if dist[n] < INF else -1)
