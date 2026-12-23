import sys
from itertools import combinations

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
need = [0] * n
for i in range(m):
    u, v = int(data[2 + 2 * i]) - 1, int(data[3 + 2 * i]) - 1
    need[v] |= 1 << u
k = int(data[2 + 2 * m])
full = (1 << n) - 1
INF = 99
dp = [INF] * (1 << n)
dp[0] = 0
for mask in range(1 << n):
    if dp[mask] == INF:
        continue
    free = [x for x in range(n) if not mask >> x & 1 and need[x] & mask == need[x]]
    if len(free) <= k:
        choices = [sum(1 << x for x in free)]  # take everything that is free
    else:
        choices = [sum(1 << x for x in c) for c in combinations(free, k)]
    for c in choices:
        if dp[mask] + 1 < dp[mask | c]:
            dp[mask | c] = dp[mask] + 1
print(dp[full])
