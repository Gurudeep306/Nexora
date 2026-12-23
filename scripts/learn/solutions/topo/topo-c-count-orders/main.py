import sys

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
need = [0] * n
for i in range(m):
    u, v = int(data[2 + 2 * i]) - 1, int(data[3 + 2 * i]) - 1
    need[v] |= 1 << u  # u must be placed before v
dp = [0] * (1 << n)
dp[0] = 1
for mask in range(1 << n):
    ways = dp[mask]
    if not ways:
        continue
    for x in range(n):
        if not mask >> x & 1 and need[x] & mask == need[x]:
            dp[mask | 1 << x] += ways  # place x next
print(dp[(1 << n) - 1])
