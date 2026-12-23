import sys

v = list(map(int, sys.stdin.buffer.read().split()))
n, h = v[0], v[1:]
cost = [0] * n
for j in range(1, n):
    cost[j] = cost[j - 1] + abs(h[j] - h[j - 1])                              # from j - 1
    if j >= 2:
        cost[j] = min(cost[j], cost[j - 2] + abs(h[j] - h[j - 2]))            # from j - 2
print(cost[n - 1])
