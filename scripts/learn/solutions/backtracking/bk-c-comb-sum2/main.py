import sys

v = list(map(int, sys.stdin.read().split()))
n, T = v[0], v[1]
a = sorted(v[2:2 + n])
cur = []
out = []


def go(start, left):
    if left == 0:
        out.append(' '.join(map(str, cur)))
        return
    for i in range(start, n):
        if a[i] > left:                         # sorted: the rest are bigger
            break
        if i > start and a[i] == a[i - 1]:      # same value at this level
            continue
        cur.append(a[i])
        go(i + 1, left - a[i])                  # each position once
        cur.pop()


go(0, T)
print(f"{len(out)}\n" + '\n'.join(out) if out else 0)
