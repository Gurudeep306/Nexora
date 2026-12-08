from collections import deque
n = 5
adj = [[] for _ in range(n)]
for u, v in [(0, 1), (0, 2), (1, 3), (2, 4)]:
    adj[u].append(v)
    adj[v].append(u)
dist = [-1] * n
q = deque([0])
dist[0] = 0
while q:
    u = q.popleft()
    for v in adj[u]:
        if dist[v] == -1:
            dist[v] = dist[u] + 1
            q.append(v)
print(dist[4])
