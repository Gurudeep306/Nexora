import sys
from collections import deque

def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, k = v[0], v[1]
    a = v[2:2 + n]
    dp = [0] * n
    dq = deque()
    best = None
    for i in range(n):
        while dq and dq[0] < i - k:
            dq.popleft()
        top = dp[dq[0]] if dq else 0
        d = a[i] + (top if top > 0 else 0)   # extend the best, or start at i
        dp[i] = d
        while dq and dp[dq[-1]] <= d:
            dq.pop()
        dq.append(i)
        if best is None or d > best:
            best = d
    print(best)

main()
