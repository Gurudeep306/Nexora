import sys
from collections import deque

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
adj = [[] for _ in range(n + 1)]
for i in range(m):
    u, v = int(data[2 + 2 * i]), int(data[3 + 2 * i])
    adj[u].append(v)
    adj[v].append(u)
# distances measured FROM n, so every step can check "is this one closer?"
d = [-1] * (n + 1)
d[n] = 0
q = deque([n])
while q:
    u = q.popleft()
    for v in adj[u]:
        if d[v] == -1:
            d[v] = d[u] + 1
            q.append(v)
if d[1] == -1:
    print(-1)
else:
    path = [1]
    u = 1
    while u != n:
        u = min(v for v in adj[u] if d[v] == d[u] - 1)  # smallest step that stays shortest
        path.append(u)
    print(d[1])
    print(' '.join(map(str, path)))
