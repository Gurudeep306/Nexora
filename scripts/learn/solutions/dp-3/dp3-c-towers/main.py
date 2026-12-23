import sys
from collections import deque

def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, k = v[0], v[1]
    c = v[2:2 + n]
    dp = [0] * n
    dq = deque()                        # dp values increase from front to back
    for i in range(n):
        while dq and dq[0] < i - k:
            dq.popleft()
        d = c[i] + (0 if i < k else dp[dq[0]])   # first tower, or after the cheapest in reach
        dp[i] = d
        while dq and dp[dq[-1]] >= d:
            dq.pop()
        dq.append(i)
    print(min(dp[n - k:]))              # the last tower is in the last k

main()
