import sys

v = list(map(int, sys.stdin.buffer.read().split()))
r, c = v[0], v[1]
g = [v[2 + i * c:2 + (i + 1) * c] for i in range(r)]
best = [[0] * c for _ in range(r)]
for i in range(r - 1, -1, -1):         # most gold from (i, j) to the corner
    for j in range(c - 1, -1, -1):
        nxt = []
        if i + 1 < r:
            nxt.append(best[i + 1][j])
        if j + 1 < c:
            nxt.append(best[i][j + 1])
        best[i][j] = g[i][j] + (max(nxt) if nxt else 0)
path = []
i = j = 0
while (i, j) != (r - 1, c - 1):        # prefer D whenever it stays optimal
    if i + 1 < r and (j + 1 >= c or best[i + 1][j] >= best[i][j + 1]):
        path.append('D')
        i += 1
    else:
        path.append('R')
        j += 1
print(best[0][0])
print(''.join(path))
