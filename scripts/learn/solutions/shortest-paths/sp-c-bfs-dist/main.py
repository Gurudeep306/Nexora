import sys
from collections import deque

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
adj = [[] for _ in range(n + 1)]
for i in range(m):
    adj[int(data[2 + 2 * i])].append(int(data[3 + 2 * i]))  # one-way
d = [-1] * (n + 1)
d[1] = 0
q = deque([1])
while q:
    u = q.popleft()
    for v in adj[u]:
        if d[v] < 0:  # first visit = fewest flights
            d[v] = d[u] + 1
            q.append(v)
print(' '.join(map(str, d[1:])))
