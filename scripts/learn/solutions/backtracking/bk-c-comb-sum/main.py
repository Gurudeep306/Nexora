import sys

v = list(map(int, sys.stdin.read().split()))
n, T = v[0], v[1]
c = sorted(v[2:2 + n])
cur = []
out = []


def go(start, left):
    if left == 0:
        out.append(' '.join(map(str, cur)))
        return
    for i in range(start, n):
        if c[i] > left:            # sorted: all later ones too big
            break
        cur.append(c[i])
        go(i, left - c[i])         # i again: reuse allowed
        cur.pop()


go(0, T)
print(f"{len(out)}\n" + '\n'.join(out) if out else 0)
