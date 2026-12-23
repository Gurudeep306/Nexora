import sys
from collections import deque

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
adj = [[] for _ in range(n + 1)]
for i in range(m):
    u, v = int(data[2 + 2 * i]), int(data[3 + 2 * i])
    adj[u].append(v)
    adj[v].append(u)
s = int(data[2 + 2 * m])
for a in adj:
    a.sort()  # neighbours in increasing order
seen = [False] * (n + 1)
seen[s] = True
q = deque([s])
order = []
while q:
    u = q.popleft()
    order.append(u)
    for v in adj[u]:
        if not seen[v]:
            seen[v] = True  # mark on push, never twice in the queue
            q.append(v)
print(' '.join(map(str, order)))
