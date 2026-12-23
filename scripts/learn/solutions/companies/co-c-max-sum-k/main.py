import sys

v = list(map(int, sys.stdin.buffer.read().split()))
n, k = v[0], v[1]
a = v[2:2 + n]
cur = sum(a[:k])                   # the first window
best = cur
for i in range(k, n):
    cur += a[i] - a[i - k]         # add the new value, drop the oldest
    if cur > best:
        best = cur
print(best)
