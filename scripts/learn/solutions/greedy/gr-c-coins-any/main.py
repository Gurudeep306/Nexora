import sys

v = list(map(int, sys.stdin.buffer.read().split()))
k, x = v[0], v[1]
coins = v[2:2 + k]
INF = float('inf')
best = [0] + [INF] * x
for a in range(1, x + 1):
    for c in coins:
        if c <= a and best[a - c] + 1 < best[a]:   # c is the last coin
            best[a] = best[a - c] + 1
print(best[x] if best[x] < INF else -1)
