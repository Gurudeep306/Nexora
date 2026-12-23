import sys

v = list(map(int, sys.stdin.buffer.read().split()))
n, k, p = v[0], v[1], v[2:]
if k >= n // 2:                                  # the limit never binds
    print(sum(max(0, p[i] - p[i - 1]) for i in range(1, n)))
else:
    prev = [0] * n                               # best[t - 1][.]
    for _ in range(k):
        cur = [0] * n
        best_buy = prev[0] - p[0]
        for d in range(1, n):
            c, sell = cur[d - 1], p[d] + best_buy
            cur[d] = c if c > sell else sell     # rest, or sell today
            b = prev[d] - p[d]
            if b > best_buy:                     # buy on day d for a later sale
                best_buy = b
        prev = cur
    print(prev[n - 1])
