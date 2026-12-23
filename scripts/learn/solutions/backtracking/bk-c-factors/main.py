import sys


def go(m, start):
    total = 0
    f = start
    while f * f <= m:
        if m % f == 0:
            total += 1 + go(m // f, f)    # f · (m/f), or f · (split m/f further)
        f += 1
    return total


print(go(int(sys.stdin.readline()), 2))
