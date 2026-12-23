import sys

v = list(map(int, sys.stdin.buffer.read().split()))
n, k = v[0], v[1]
h = v[2:2 + n]
cost = [0] * n
for j in range(1, n):
    hj = h[j]
    # the last jump came from some i in the window of k stones
    cost[j] = min(cost[i] + abs(hj - h[i]) for i in range(max(0, j - k), j))
print(cost[n - 1])
