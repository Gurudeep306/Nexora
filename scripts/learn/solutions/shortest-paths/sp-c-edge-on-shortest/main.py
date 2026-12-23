import sys
import heapq

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
adj = [[] for _ in range(n + 1)]
edges = []
for i in range(m):
    u, v, w = int(data[2 + 3 * i]), int(data[3 + 3 * i]), int(data[4 + 3 * i])
    edges.append((u, v, w))
    adj[u].append((v, w))
    adj[v].append((u, w))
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


d1, dn = dijkstra(1), dijkstra(n)
D = d1[n]
if D == INF:
    print('0' * m)
else:  # fits on a shortest route in either direction?
    print(''.join('1' if d1[u] + w + dn[v] == D or d1[v] + w + dn[u] == D else '0' for u, v, w in edges))
