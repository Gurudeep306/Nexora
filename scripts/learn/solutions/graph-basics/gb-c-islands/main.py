import sys

data = sys.stdin.read().split()
R, C = int(data[0]), int(data[1])
g = [bytearray(data[2 + r], 'ascii') for r in range(R)]
LAND = ord('1')
islands = 0
for r in range(R):
    row = g[r]
    for c in range(C):
        if row[c] != LAND:
            continue
        islands += 1  # first cell of a new island
        row[c] = 0  # sink it: overwriting doubles as the "seen" mark
        stack = [(r, c)]
        while stack:
            y, x = stack.pop()
            for ny, nx in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
                if 0 <= ny < R and 0 <= nx < C and g[ny][nx] == LAND:
                    g[ny][nx] = 0
                    stack.append((ny, nx))
print(islands)
