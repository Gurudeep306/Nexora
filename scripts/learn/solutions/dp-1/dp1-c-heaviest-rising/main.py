import sys

v = list(map(int, sys.stdin.buffer.read().split()))
n, a = v[0], v[1:]
best = a[:n]                           # heaviest run ending exactly at i
for i in range(n):
    ai, top = a[i], 0
    for j in range(i):
        if a[j] < ai and best[j] > top:
            top = best[j]
    best[i] = ai + top
print(max(best))
