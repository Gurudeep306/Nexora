import sys

data = sys.stdin.read().split()
R, C = int(data[0]), int(data[1])
g = data[2:2 + R]
safe = [bytearray(C) for _ in range(R)]
stack = []
for r in range(R):
    for c in range(C):
        # every O on the border escapes, and so does everything it can reach
        if (r == 0 or r == R - 1 or c == 0 or c == C - 1) and g[r][c] == 'O' and not safe[r][c]:
            safe[r][c] = 1
            stack.append((r, c))
while stack:
    y, x = stack.pop()
    for ny, nx in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
        if 0 <= ny < R and 0 <= nx < C and g[ny][nx] == 'O' and not safe[ny][nx]:
            safe[ny][nx] = 1
            stack.append((ny, nx))
out = []
for r in range(R):
    out.append(''.join('O' if safe[r][c] else 'X' for c in range(C)))
print('\n'.join(out))
