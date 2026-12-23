import sys

data = sys.stdin.read().split()
R, C = int(data[0]), int(data[1])
g = [data[2 + r * C:2 + (r + 1) * C] for r in range(R)]
p = 2 + R * C
sr, sc, x = int(data[p]), int(data[p + 1]), data[p + 2]
old = g[sr][sc]
if old != x:  # same colour: nothing to do, and filling would never stop
    g[sr][sc] = x  # recolouring doubles as the "seen" mark
    stack = [(sr, sc)]
    while stack:
        r, c = stack.pop()
        for nr, nc in ((r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)):
            if 0 <= nr < R and 0 <= nc < C and g[nr][nc] == old:
                g[nr][nc] = x
                stack.append((nr, nc))
print('\n'.join(' '.join(row) for row in g))
