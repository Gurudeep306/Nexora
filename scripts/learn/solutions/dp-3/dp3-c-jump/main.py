import sys
from collections import deque

def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, k = v[0], v[1]
    a = v[2:2 + n]
    dp = [0] * n
    dp[0] = a[0]
    dq = deque([0])                     # dp values decrease from front to back
    for i in range(1, n):
        while dq[0] < i - k:            # too far back to reach i
            dq.popleft()
        d = a[i] + dp[dq[0]]
        dp[i] = d
        while dq and dp[dq[-1]] <= d:   # i is newer and as good
            dq.pop()
        dq.append(i)
    print(dp[n - 1])

main()
