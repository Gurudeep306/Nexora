import sys

v = list(map(int, sys.stdin.buffer.read().split()))
r, c = v[0], v[1]
g = [v[2 + i * c:2 + (i + 1) * c] for i in range(r)]
row0 = 0 in g[0]
col0 = any(g[i][0] == 0 for i in range(r))
for i in range(1, r):
    for j in range(1, c):
        if g[i][j] == 0:
            g[i][0] = g[0][j] = 0          # marks in the first row and column
for i in range(1, r):
    for j in range(1, c):
        if g[i][0] == 0 or g[0][j] == 0:
            g[i][j] = 0
if row0:                                   # the first row and column last
    g[0] = [0] * c
if col0:
    for i in range(r):
        g[i][0] = 0
print('\n'.join(' '.join(map(str, row)) for row in g))
