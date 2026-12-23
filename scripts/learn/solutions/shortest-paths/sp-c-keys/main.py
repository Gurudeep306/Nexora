import sys
from collections import deque

data = sys.stdin.read().split()
r, c = int(data[0]), int(data[1])
g = data[2:2 + r]
keys = sum(ch.islower() for row in g for ch in row)
full = (1 << keys) - 1
start = next((y, x) for y in range(r) for x in range(c) if g[y][x] == '@')
seen = {(start[0], start[1], 0)}
q = deque([(start[0], start[1], 0, 0)])
ans = -1
while q:
    y, x, mask, d = q.popleft()
    if mask == full:
        ans = d
        break
    for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
        if not (0 <= ny < r and 0 <= nx < c):
            continue
        ch = g[ny][nx]
        if ch == '#' or (ch.isupper() and not mask >> (ord(ch) - 65) & 1):  # wall, or locked without its key
            continue
        nm = mask | (1 << (ord(ch) - 97)) if ch.islower() else mask
        if (ny, nx, nm) not in seen:
            seen.add((ny, nx, nm))
            q.append((ny, nx, nm, d + 1))
print(ans)
