import sys

v = list(map(int, sys.stdin.read().split()))
n, k, a = v[0], v[1], v[2:]
best = [0] * (n + 1)
for j in range(1, n + 1):
    mx = 0
    b = 0
    for L in range(1, min(k, j) + 1):          # last block a[j-L .. j-1]
        x = a[j - L]
        if x > mx:
            mx = x
        c = best[j - L] + mx * L
        if c > b:
            b = c
    best[j] = b
print(best[n])
