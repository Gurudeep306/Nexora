import sys

v = list(map(int, sys.stdin.read().split()))
n, T = v[0], v[1]
a = v[2:2 + n]
best = T                      # the empty subset


def go(i, s):
    global best
    d = abs(s - T)
    if d < best:
        best = d
    if s - T >= best or i == n:   # sums only grow: no better below
        return
    go(i + 1, s + a[i])           # take a[i]
    go(i + 1, s)                  # skip a[i]


go(0, 0)
print(best)
