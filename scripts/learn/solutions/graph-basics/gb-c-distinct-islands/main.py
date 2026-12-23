import sys

data = sys.stdin.read().split()
R, C = int(data[0]), int(data[1])
g = [bytearray(data[2 + r], 'ascii') for r in range(R)]
LAND = ord('1')
shapes = set()
for r in range(R):
    for c in range(C):
        if g[r][c] != LAND:
            continue
        g[r][c] = 0
        stack = [(r, c)]
        cells = []
        while stack:
            y, x = stack.pop()
            cells.append((y - r, x - c))  # offset from the island's first cell
            for ny, nx in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
                if 0 <= ny < R and 0 <= nx < C and g[ny][nx] == LAND:
                    g[ny][nx] = 0
                    stack.append((ny, nx))
        shapes.add(tuple(sorted(cells)))  # sorted: independent of the flood's order
print(len(shapes))
