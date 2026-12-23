import sys
from collections import deque

data = sys.stdin.read().split()
r, c = int(data[0]), int(data[1])
g = data[2:2 + r]
dist = [-1] * (r * c)
q = deque()
for i in range(r):
    j = g[i].find('S')
    if j >= 0:
        dist[i * c + j] = 0
        q.append(i * c + j)
ans = -1
while q:
    cell = q.popleft()
    x, y = divmod(cell, c)
    if g[x][y] == 'T':
        ans = dist[cell]           # first arrival is the shortest
        break
    for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
        if 0 <= nx < r and 0 <= ny < c and g[nx][ny] != '#' and dist[nx * c + ny] < 0:
            dist[nx * c + ny] = dist[cell] + 1    # mark when pushed
            q.append(nx * c + ny)
print(ans)
