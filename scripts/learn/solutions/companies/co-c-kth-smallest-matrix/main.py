import sys

v = list(map(int, sys.stdin.buffer.read().split()))
n, k = v[0], v[1]
g = [v[2 + i * n:2 + (i + 1) * n] for i in range(n)]


def count(x):                      # how many values are <= x (staircase walk)
    cnt, i, j = 0, n - 1, 0
    while i >= 0 and j < n:
        if g[i][j] <= x:
            cnt += i + 1           # the whole column up to row i counts
            j += 1
        else:
            i -= 1
    return cnt


lo, hi = g[0][0], g[n - 1][n - 1]
while lo < hi:
    mid = (lo + hi) // 2           # Python's // already rounds down
    if count(mid) >= k:
        hi = mid
    else:
        lo = mid + 1
print(lo)
