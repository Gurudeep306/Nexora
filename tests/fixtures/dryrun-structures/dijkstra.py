import heapq
graph = {0: [(1, 4), (2, 1)], 1: [(3, 1)], 2: [(1, 2), (3, 5)], 3: []}
dist = {0: 0}
pq = [(0, 0)]
while pq:
    d, u = heapq.heappop(pq)
    if d > dist.get(u, 99):
        continue
    for v, w in graph[u]:
        nd = d + w
        if nd < dist.get(v, 99):
            dist[v] = nd
            heapq.heappush(pq, (nd, v))
print(dist[3])
