import sys
from collections import deque

t = sys.stdin.read().split()
N, k = int(t[0]), int(t[1])
jump = list(range(N + 1))
for i in range(k):
    jump[int(t[2 + 2 * i])] = int(t[3 + 2 * i])
dist = [-1] * (N + 1)
dist[1] = 0
q = deque([1])
while q:
    u = q.popleft()
    for d in range(1, 7):
        if u + d > N:
            break
        v = jump[u + d]  # where you end up after any snake or ladder
        if dist[v] == -1:
            dist[v] = dist[u] + 1
            q.append(v)
print(dist[N])
