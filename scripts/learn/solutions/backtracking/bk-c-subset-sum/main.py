import sys

v = list(map(int, sys.stdin.read().split()))
n, T = v[0], v[1]
a = v[2:2 + n]


def go(i, left):
    if i == n:
        return 1 if left == 0 else 0
    return go(i + 1, left) + go(i + 1, left - a[i])   # skip, take


print(go(0, T))
