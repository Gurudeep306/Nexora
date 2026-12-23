import sys

v = list(map(int, sys.stdin.buffer.read().split()))
n, W = v[0], v[1]
best = [0] * (W + 1)
for i in range(n):
    w, val = v[2 + 2 * i], v[3 + 2 * i]
    if w > W:
        continue
    # all of best[c - w] are read before any write: the item is used at most once
    best[w:] = [max(a, b + val) for a, b in zip(best[w:], best[:W + 1 - w])]
print(best[W])
