import sys

v = list(map(int, sys.stdin.read().split()))
n = v[0]
a = sorted(v[1:1 + n])
used = [False] * n
cur = []
out = []


def go():
    if len(cur) == n:
        out.append(' '.join(map(str, cur)))
        return
    for i in range(n):
        if used[i]:
            continue
        if i > 0 and a[i] == a[i - 1] and not used[i - 1]:   # copies in order
            continue
        used[i] = True; cur.append(a[i])
        go()
        cur.pop(); used[i] = False


go()
print(len(out))
print('\n'.join(out))
