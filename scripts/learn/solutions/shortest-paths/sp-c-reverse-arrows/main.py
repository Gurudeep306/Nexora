import sys
from collections import deque

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
adj = [[] for _ in range(n + 1)]
for i in range(m):
    u, v = int(data[2 + 2 * i]), int(data[3 + 2 * i])
    adj[u].append((v, 0))  # along the arrow: free
    adj[v].append((u, 1))  # against it: one turn
INF = float('inf')
d = [INF] * (n + 1)
d[1] = 0
dq = deque([1])
while dq:
    u = dq.popleft()
    for v, w in adj[u]:
        if d[u] + w < d[v]:
            d[v] = d[u] + w
            if w == 0:
                dq.appendleft(v)
            else:
                dq.append(v)
print(-1 if d[n] == INF else d[n])
