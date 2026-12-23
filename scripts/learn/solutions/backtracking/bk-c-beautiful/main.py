import sys

n = int(sys.stdin.readline())
used = [False] * (n + 1)
ok = [[]] + [[v for v in range(1, n + 1) if v % p == 0 or p % v == 0] for p in range(1, n + 1)]


def go(pos):
    if pos > n:
        return 1
    total = 0
    for v in ok[pos]:            # only numbers that keep the rule
        if not used[v]:
            used[v] = True
            total += go(pos + 1)
            used[v] = False
    return total


print(go(1))
