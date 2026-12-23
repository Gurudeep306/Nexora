import sys

n, k = map(int, sys.stdin.read().split())
cur = []
out = []


def go(start):
    if len(cur) == k:
        out.append(' '.join(map(str, cur)))
        return
    for x in range(start, n - (k - len(cur)) + 2):   # leave room for the rest
        cur.append(x)
        go(x + 1)
        cur.pop()


go(1)
print(len(out))
print('\n'.join(out))
