import sys

k, T = map(int, sys.stdin.read().split())
cur = []
out = []


def go(start, left):
    if len(cur) == k:
        if left == 0:
            out.append(' '.join(map(str, cur)))
        return
    for d in range(start, 10):
        if d > left:               # digits only grow
            break
        cur.append(d)
        go(d + 1, left - d)
        cur.pop()


go(1, T)
print(f"{len(out)}\n" + '\n'.join(out) if out else 0)
