import sys
from collections import deque

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
adj = [[] for _ in range(n + 1)]
for i in range(m):
    adj[int(data[2 + 3 * i])].append((int(data[3 + 3 * i]), int(data[4 + 3 * i])))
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
                dq.appendleft(v)  # same distance: front
            else:
                dq.append(v)  # one more: back
print(' '.join(str(-1 if x == INF else x) for x in d[1:]))
