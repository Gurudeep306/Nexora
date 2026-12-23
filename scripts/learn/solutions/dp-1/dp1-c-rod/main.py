import sys

v = list(map(int, sys.stdin.buffer.read().split()))
n = v[0]
price = [0] + v[1:1 + n]
best = [0] * (n + 1)
for length in range(1, n + 1):
    # the last piece has length p
    best[length] = max(price[p] + best[length - p] for p in range(1, length + 1))
print(best[n])
