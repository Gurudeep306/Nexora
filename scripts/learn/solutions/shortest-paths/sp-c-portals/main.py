import sys
from collections import deque

data = sys.stdin.read().split()
r, c = int(data[0]), int(data[1])
g = data[2:2 + r]
cells = {}
for y in range(r):
    for x in range(c):
        ch = g[y][x]
        if ch == 'S':
            st = (y, x)
        elif ch.islower():
            cells.setdefault(ch, []).append((y, x))
d = [[-1] * c for _ in range(r)]
d[st[0]][st[1]] = 0
q = deque([st])
ans = -1
while q:
    y, x = q.popleft()
    if g[y][x] == 'E':
        ans = d[y][x]
        break
    nxt = [(y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)]
    if g[y][x].islower():
        nxt += cells.pop(g[y][x], [])  # this letter's jumps are used up after this
    for ny, nx in nxt:
        if 0 <= ny < r and 0 <= nx < c and g[ny][nx] != '#' and d[ny][nx] < 0:
            d[ny][nx] = d[y][x] + 1
            q.append((ny, nx))
print(ans)
