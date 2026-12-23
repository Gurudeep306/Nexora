import sys
sys.setrecursionlimit(5000)
out = []


def go(n):
    if n == 0:
        return
    out.append(n)      # on the way down
    go(n - 1)
    out.append(n)      # on the way back up


go(int(input()))
print(' '.join(map(str, out)))
