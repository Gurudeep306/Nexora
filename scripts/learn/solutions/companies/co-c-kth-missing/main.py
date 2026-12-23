import sys

v = list(map(int, sys.stdin.buffer.read().split()))
n, k = v[0], v[1]
a = v[2:2 + n]
lo, hi = 0, n                      # first i with a[i] - (i+1) >= k
while lo < hi:
    mid = (lo + hi) // 2
    if a[mid] - (mid + 1) < k:
        lo = mid + 1
    else:
        hi = mid
print(lo + k)                      # lo list values sit below the answer
