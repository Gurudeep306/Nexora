import sys
from collections import deque

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
adj = [[] for _ in range(n + 1)]
for i in range(m):
    u, v = int(data[2 + 2 * i]), int(data[3 + 2 * i])
    adj[u].append(v)
    adj[v].append(u)
INF = 10**9
best = INF
for s in range(1, n + 1):
    dist = [-1] * (n + 1)
    par = [0] * (n + 1)
    dist[s] = 0
    q = deque([s])
    while q:
        u = q.popleft()
        if 2 * dist[u] + 1 >= best:
            break  # nothing deeper can make a shorter loop
        for v in adj[u]:
            if dist[v] == -1:
                dist[v] = dist[u] + 1
                par[v] = u
                q.append(v)
            elif par[u] != v:  # two waves meet: a loop through s
                best = min(best, dist[u] + dist[v] + 1)
print(best if best < INF else -1)
