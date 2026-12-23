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
dn = [INF] * (n + 1)  # distance to n
dn[n] = 0
pq = [(0, n)]
while pq:
    du, u = heapq.heappop(pq)
    if du > dn[u]:
        continue
    for v, w in adj[u]:
        if du + w < dn[v]:
            dn[v] = du + w
            heapq.heappush(pq, (dn[v], v))
if dn[1] == INF:
    print(-1)
else:
    route = [1]
    u = 1
    while u != n:
        u = min(v for v, w in adj[u] if dn[v] + w == dn[u])  # still on a shortest route
        route.append(u)
    print(dn[1])
    print(len(route))
    print(' '.join(map(str, route)))
