import sys

v = list(map(int, sys.stdin.buffer.read().split()))
n, W = v[0], v[1]
best = [0] * (W + 1)
for i in range(n):
    w, val = v[2 + 2 * i], v[3 + 2 * i]
    for c in range(w, W + 1):          # upward: copies of this kind allowed
        if best[c - w] + val > best[c]:
            best[c] = best[c - w] + val
print(best[W])
