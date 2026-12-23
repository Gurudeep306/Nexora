import sys

n, k = map(int, sys.stdin.read().split())
cells = n * n
taken = [[False] * (n + 2) for _ in range(n + 2)]   # a border of empty squares


def go(idx, left):
    if left == 0:
        return 1
    total = 0
    i = idx
    while cells - i >= left:                          # enough cells must remain
        r, c = i // n + 1, i % n + 1
        if not any(taken[r + dr][c + dc] for dr in (-1, 0, 1) for dc in (-1, 0, 1)):
            taken[r][c] = True
            total += go(i + 1, left - 1)
            taken[r][c] = False
        i += 1
    return total


print(go(0, k))
