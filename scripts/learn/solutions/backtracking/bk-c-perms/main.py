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
        used[i] = True; cur.append(a[i])     # choose
        go()                                 # explore
        cur.pop(); used[i] = False           # un-choose


go()
print(len(out))
print('\n'.join(out))
