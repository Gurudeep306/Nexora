import sys
import heapq

data = sys.stdin.buffer.read().split()
n, m, C = int(data[0]), int(data[1]), int(data[2])
price = [0] + [int(x) for x in data[3:3 + n]]
p = 3 + n
adj = [[] for _ in range(n + 1)]
for i in range(m):
    u, v, w = int(data[p + 3 * i]), int(data[p + 3 * i + 1]), int(data[p + 3 * i + 2])
    adj[u].append((v, w))
    adj[v].append((u, w))
INF = float('inf')
d = [[INF] * (C + 1) for _ in range(n + 1)]  # d[town][litres]
d[1][0] = 0
pq = [(0, 1, 0)]
ans = -1
while pq:
    c, u, f = heapq.heappop(pq)
    if c > d[u][f]:
        continue
    if u == n:
        ans = c
        break
    if f < C and c + price[u] < d[u][f + 1]:  # buy one litre
        d[u][f + 1] = c + price[u]
        heapq.heappush(pq, (c + price[u], u, f + 1))
    for v, w in adj[u]:  # drive, burning w litres
        if f >= w and c < d[v][f - w]:
            d[v][f - w] = c
            heapq.heappush(pq, (c, v, f - w))
print(ans)
