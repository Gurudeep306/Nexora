import sys
from collections import deque

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
adj = [[] for _ in range(n + 1)]
for i in range(m):
    u, v, w = int(data[2 + 3 * i]), int(data[3 + 3 * i]), int(data[4 + 3 * i])
    adj[u].append((v, w))
    adj[v].append((u, w))
INF = float('inf')
hop = [-1] * (n + 1)
cost = [INF] * (n + 1)
hop[1], cost[1] = 0, 0
q = deque([1])
while q:
    u = q.popleft()
    for v, w in adj[u]:
        if hop[v] < 0:
            hop[v] = hop[u] + 1
            q.append(v)
        if hop[v] == hop[u] + 1 and cost[u] + w < cost[v]:  # same layer: keep the cheapest
            cost[v] = cost[u] + w
print(-1 if hop[n] < 0 else f"{hop[n]} {cost[n]}")
