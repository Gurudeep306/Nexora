import sys

data = sys.stdin.read().split()
n = int(data[0])
rowM = [0] * n
colM = [0] * n
cells = []
bad = False
for r in range(n):
    for c in range(n):
        v = int(data[1 + r][c])
        if v == 0:
            cells.append((r, c))
        elif rowM[r] >> v & 1 or colM[c] >> v & 1:
            bad = True
        else:
            rowM[r] |= 1 << v
            colM[c] |= 1 << v


def go(k):
    if k == len(cells):
        return 1
    r, c = cells[k]
    total = 0
    for v in range(1, n + 1):
        if rowM[r] >> v & 1 or colM[c] >> v & 1:   # already in row or column
            continue
        rowM[r] |= 1 << v; colM[c] |= 1 << v
        total += go(k + 1)
        rowM[r] &= ~(1 << v); colM[c] &= ~(1 << v)
    return total


print(0 if bad else go(0))
