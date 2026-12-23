import sys
from collections import deque

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
ids = {}  # (station, line) -> node number, after the platforms 1..n
adj = [[] for _ in range(n + 1)]


def node(s, c):
    key = (s, c)
    if key not in ids:
        ids[key] = len(adj)
        adj.append([(s, 0)])  # get off: free
        adj[s].append((ids[key], 1))  # board: one ticket
    return ids[key]


for i in range(m):
    u, v, c = int(data[2 + 3 * i]), int(data[3 + 3 * i]), int(data[4 + 3 * i])
    a, b = node(u, c), node(v, c)
    adj[a].append((b, 0))  # ride along the line: free
    adj[b].append((a, 0))
INF = float('inf')
d = [INF] * len(adj)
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
