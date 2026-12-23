import sys

n = int(sys.stdin.read().split()[0])
full = (1 << n) - 1


def go(cols, d1, d2):
    if cols == full:
        return 1                                   # a queen in every row
    cnt = 0
    free = full & ~(cols | d1 | d2)                # safe columns in this row
    while free:
        bit = free & -free                         # lowest safe column
        free ^= bit
        cnt += go(cols | bit, ((d1 | bit) << 1) & full, (d2 | bit) >> 1)   # diagonals move one column per row
    return cnt


print(go(0, 0, 0))
