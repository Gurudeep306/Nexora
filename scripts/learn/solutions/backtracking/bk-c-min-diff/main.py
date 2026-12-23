import sys

v = list(map(int, sys.stdin.read().split()))
n = v[0]
a = v[1:1 + n]
total = sum(a)
best = total


def go(i, s):                 # s = team A's total so far
    global best
    if i == n - 1:
        best = min(best, abs(total - 2 * s))
        return
    go(i + 1, s + a[i])       # a[i] joins team A
    go(i + 1, s)              # a[i] joins team B


go(0, 0)                      # a[n-1] always in team B
print(best)
