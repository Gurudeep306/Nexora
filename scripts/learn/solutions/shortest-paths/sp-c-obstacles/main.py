import sys
from collections import deque

data = sys.stdin.read().split()
r, c, k = int(data[0]), int(data[1]), int(data[2])
g = data[3:3 + r]
best = [[-1] * c for _ in range(r)]  # most blasts left on arrival so far
best[0][0] = k
q = deque([(0, 0, k, 0)])
ans = -1
while q:
    y, x, left, steps = q.popleft()
    if y == r - 1 and x == c - 1:
        ans = steps
        break
    for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
        if 0 <= ny < r and 0 <= nx < c:
            nl = left - (g[ny][nx] == '1')
            if nl >= 0 and nl > best[ny][nx]:  # only an arrival with more blasts left is worth keeping
                best[ny][nx] = nl
                q.append((ny, nx, nl, steps + 1))
print(ans)
