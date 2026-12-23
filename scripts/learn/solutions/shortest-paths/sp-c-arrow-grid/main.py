import sys
from collections import deque

data = sys.stdin.read().split()
r, c = int(data[0]), int(data[1])
g = data[2:2 + r]
moves = (('R', 0, 1), ('L', 0, -1), ('D', 1, 0), ('U', -1, 0))
INF = float('inf')
d = [INF] * (r * c)
d[0] = 0
dq = deque([0])
while dq:
    i = dq.popleft()
    y, x = divmod(i, c)
    for ch, dy, dx in moves:
        ny, nx = y + dy, x + dx
        if 0 <= ny < r and 0 <= nx < c:
            w = 0 if g[y][x] == ch else 1  # follow the sign, or change it
            j = ny * c + nx
            if d[i] + w < d[j]:
                d[j] = d[i] + w
                if w == 0:
                    dq.appendleft(j)
                else:
                    dq.append(j)
print(d[r * c - 1])
