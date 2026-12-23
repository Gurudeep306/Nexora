import sys

data = sys.stdin.read().split()
R, C = int(data[0]), int(data[1])
g = [bytearray(data[2 + r], 'ascii') for r in range(R)]
LAND = ord('1')
total = sum(row.count(LAND) for row in g)
escaped = 0
stack = []
for r in range(R):
    for c in range(C):
        if (r == 0 or r == R - 1 or c == 0 or c == C - 1) and g[r][c] == LAND:
            g[r][c] = 0  # land on the border: you can walk off from here
            stack.append((r, c))
while stack:
    y, x = stack.pop()
    escaped += 1
    for ny, nx in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
        if 0 <= ny < R and 0 <= nx < C and g[ny][nx] == LAND:
            g[ny][nx] = 0
            stack.append((ny, nx))
print(total - escaped)
