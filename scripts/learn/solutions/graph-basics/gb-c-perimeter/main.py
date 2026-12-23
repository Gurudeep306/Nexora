import sys

data = sys.stdin.read().split()
R, C = int(data[0]), int(data[1])
g = data[2:2 + R]
p = 0
for r in range(R):
    for c in range(C):
        if g[r][c] != '1':
            continue
        for nr, nc in ((r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)):
            # a side faces the edge of the map or water: it is part of the outline
            if not (0 <= nr < R and 0 <= nc < C) or g[nr][nc] == '0':
                p += 1
print(p)
