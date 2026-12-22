import sys

rows = sys.stdin.read().split()[:4]
rowM = [0] * 4
colM = [0] * 4
boxM = [0] * 4
cells = []
bad = False
for r in range(4):
    for c in range(4):
        d, b = int(rows[r][c]), r // 2 * 2 + c // 2
        if d == 0:
            cells.append((r, c))
        elif (rowM[r] | colM[c] | boxM[b]) >> d & 1:    # givens clash
            bad = True
        else:
            rowM[r] |= 1 << d; colM[c] |= 1 << d; boxM[b] |= 1 << d


def go(k):
    if k == len(cells):
        return 1
    r, c = cells[k]
    b = r // 2 * 2 + c // 2
    used = rowM[r] | colM[c] | boxM[b]
    total = 0
    for d in range(1, 5):
        if used >> d & 1:
            continue
        rowM[r] |= 1 << d; colM[c] |= 1 << d; boxM[b] |= 1 << d
        total += go(k + 1)
        rowM[r] &= ~(1 << d); colM[c] &= ~(1 << d); boxM[b] &= ~(1 << d)
    return total


print(0 if bad else go(0))
