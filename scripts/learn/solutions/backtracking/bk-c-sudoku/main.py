import sys

rows = sys.stdin.read().split()[:9]
g = [[int(ch) for ch in row] for row in rows]
rowM = [0] * 9
colM = [0] * 9
boxM = [0] * 9
for r in range(9):
    for c in range(9):
        d = g[r][c]
        if d:
            rowM[r] |= 1 << d; colM[c] |= 1 << d; boxM[r // 3 * 3 + c // 3] |= 1 << d


def solve():
    best = None
    for r in range(9):
        for c in range(9):
            if g[r][c]:
                continue
            fr = ~(rowM[r] | colM[c] | boxM[r // 3 * 3 + c // 3]) & 0x3FE   # bits 1..9
            cnt = bin(fr).count('1')
            if best is None or cnt < best[0]:
                best = (cnt, r, c, fr)
    if best is None:                # no empty cell left
        return True
    cnt, r, c, fr = best
    if cnt == 0:                    # a cell with no digit: dead end
        return False
    b = r // 3 * 3 + c // 3
    for d in range(1, 10):
        if fr >> d & 1:
            g[r][c] = d; rowM[r] |= 1 << d; colM[c] |= 1 << d; boxM[b] |= 1 << d
            if solve():
                return True
            g[r][c] = 0; rowM[r] &= ~(1 << d); colM[c] &= ~(1 << d); boxM[b] &= ~(1 << d)
    return False


solve()
print('\n'.join(''.join(map(str, row)) for row in g))
