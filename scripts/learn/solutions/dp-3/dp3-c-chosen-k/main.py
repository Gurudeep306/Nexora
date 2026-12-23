import sys

def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, K = v[0], v[1]
    kids = [[] for _ in range(n)]
    for i in range(1, n):
        kids[v[1 + i] - 1].append(i)
    val = v[n + 1:2 * n + 1]
    order = [0]
    for u in order:
        order.extend(kids[u])
    NEG = float('-inf')
    dp = [None] * n                     # dp[u][j]: j rooms, u open, connected
    for u in reversed(order):
        cur = [NEG, val[u]]
        for c in kids[u]:
            dc = dp[c]
            lim = min(len(cur) + len(dc) - 2, K)
            new = cur[:lim + 1] + [NEG] * (lim + 1 - len(cur))   # skip the child
            for a in range(1, len(cur)):
                ca = cur[a]
                if ca == NEG:
                    continue
                for b in range(1, min(len(dc) - 1, lim - a) + 1):
                    x = ca + dc[b]
                    if x > new[a + b]:
                        new[a + b] = x
            cur = new
            dp[c] = None
        dp[u] = cur
    print(dp[0][K])

main()
