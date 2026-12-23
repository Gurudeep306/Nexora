import sys

v = list(map(int, sys.stdin.buffer.read().split()))
n = v[0]
a = v[1:1 + n]
c1 = c2 = None
k1 = k2 = 0
for x in a:                        # pass 1: two candidates
    if k1 and x == c1:
        k1 += 1
    elif k2 and x == c2:
        k2 += 1
    elif not k1:
        c1, k1 = x, 1
    elif not k2:
        c2, k2 = x, 1
    else:
        k1 -= 1                    # three different values cancel
        k2 -= 1
out = sorted({c for c in (c1, c2) if c is not None and 3 * a.count(c) > n})   # pass 2: real counts
print(' '.join(map(str, out)) if out else -1)
