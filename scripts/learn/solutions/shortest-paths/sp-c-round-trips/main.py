import sys
import heapq

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
fwd = [[] for _ in range(n + 1)]
rev = [[] for _ in range(n + 1)]
for i in range(m):
    u, v, w = int(data[2 + 3 * i]), int(data[3 + 3 * i]), int(data[4 + 3 * i])
    fwd[u].append((v, w))
    rev[v].append((u, w))  # the arrow turned around
INF = float('inf')


def dijkstra(adj, s):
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


there, back = dijkstra(fwd, 1), dijkstra(rev, 1)
if INF in there[1:] or INF in back[1:]:
    print(-1)
else:
    print(sum(there[1:]) + sum(back[1:]))
