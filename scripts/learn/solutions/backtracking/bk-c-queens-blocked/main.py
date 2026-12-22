import sys

data = sys.stdin.read().split()
n = int(data[0])
full = (1 << n) - 1
bad = [sum(1 << c for c in range(n) if data[1 + r][c] == '#') for r in range(n)]


def go(r, cols, d1, d2):
    if r == n:
        return 1
    total = 0
    free = full & ~(cols | d1 | d2 | bad[r])   # safe and not broken
    while free:
        b = free & -free
        free ^= b
        total += go(r + 1, cols | b, ((d1 | b) << 1) & full, (d2 | b) >> 1)
    return total


print(go(0, 0, 0, 0))
