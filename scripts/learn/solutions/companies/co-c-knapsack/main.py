import sys

v = list(map(int, sys.stdin.buffer.read().split()))
n, W = v[0], v[1]
best = [0] * (W + 1)
for i in range(n):
    w, val = v[2 + 2 * i], v[3 + 2 * i]
    for c in range(W, w - 1, -1):          # downwards: each item at most once
        t = best[c - w] + val              # take it
        if t > best[c]:
            best[c] = t
print(best[W])
