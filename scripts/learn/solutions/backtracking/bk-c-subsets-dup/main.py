import sys

v = list(map(int, sys.stdin.read().split()))
a = sorted(v[1:1 + v[0]])
cur = []
out = []


def go(start):
    if cur:
        out.append(' '.join(map(str, cur)))
    for i in range(start, len(a)):
        if i > start and a[i] == a[i - 1]:   # same value at this level
            continue
        cur.append(a[i])
        go(i + 1)
        cur.pop()


go(0)
print(len(out))
print('\n'.join(out))
