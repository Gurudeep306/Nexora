import sys

v = list(map(int, sys.stdin.buffer.read().split()))
n, k = v[0], v[1]
a = v[2:2 + n]
prod, left, ans = 1, 0, 0
for right, x in enumerate(a):
    prod *= x
    while left <= right and prod >= k:     # shrink until the product is small
        prod //= a[left]
        left += 1
    ans += right - left + 1                # every start in [left, right] works
print(ans)
