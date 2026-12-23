import sys
from collections import deque

data = sys.stdin.read().split()
R, C = int(data[0]), int(data[1])
g = ''.join(data[2:2 + R])  # cell (r, c) at index r * C + c
start = g.index('S')
goal = g.index('E')
dist = [-1] * (R * C)
dist[start] = 0
q = deque([start])
ans = -1
while q:
    u = q.popleft()
    if u == goal:
        ans = dist[u]  # first time E leaves the queue = fewest moves
        break
    r, c = divmod(u, C)
    for ok, v in ((r > 0, u - C), (r < R - 1, u + C), (c > 0, u - 1), (c < C - 1, u + 1)):
        if ok and g[v] != '#' and dist[v] == -1:
            dist[v] = dist[u] + 1
            q.append(v)
print(ans)
