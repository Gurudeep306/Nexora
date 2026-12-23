import sys
from collections import deque

data = sys.stdin.read().split()
r, c = int(data[0]), int(data[1])
g = data[2:2 + r]
flat = ''.join(g)
src, dst = flat.index('S'), flat.index('T')
INF = float('inf')
d = [INF] * (r * c)
d[src] = 0
dq = deque([src])
while dq:
    i = dq.popleft()
    y, x = divmod(i, c)
    di = d[i]
    for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
        if 0 <= ny < r and 0 <= nx < c:
            j = ny * c + nx
            w = 1 if flat[j] == '#' else 0  # entering a wall breaks it
            if di + w < d[j]:
                d[j] = di + w
                if w == 0:
                    dq.appendleft(j)
                else:
                    dq.append(j)
print(d[dst])
