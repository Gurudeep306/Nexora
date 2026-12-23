import sys

n = int(sys.stdin.readline())
full = (1 << n) - 1


def go(r, cols, d1, d2):
    if r == n:
        return 1
    total = 0
    free = full & ~(cols | d1 | d2)       # squares no queen attacks
    while free:
        b = free & -free                  # lowest free column
        free ^= b
        total += go(r + 1, cols | b, ((d1 | b) << 1) & full, (d2 | b) >> 1)
    return total


print(go(0, 0, 0, 0))
