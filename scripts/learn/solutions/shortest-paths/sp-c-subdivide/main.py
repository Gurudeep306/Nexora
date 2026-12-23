import sys
from collections import deque

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
adj = [[] for _ in range(n + 1)]
for i in range(m):
    u, v, w = int(data[2 + 3 * i]), int(data[3 + 3 * i]), int(data[4 + 3 * i])
    prev = u
    for _ in range(w - 1):  # w - 1 new towns in the middle
        adj.append([])
        x = len(adj) - 1
        adj[prev].append(x)
        adj[x].append(prev)
        prev = x
    adj[prev].append(v)
    adj[v].append(prev)
d = [-1] * len(adj)
d[1] = 0
q = deque([1])
while q:
    u = q.popleft()
    for v in adj[u]:
        if d[v] < 0:
            d[v] = d[u] + 1
            q.append(v)
print(' '.join(map(str, d[1:n + 1])))
