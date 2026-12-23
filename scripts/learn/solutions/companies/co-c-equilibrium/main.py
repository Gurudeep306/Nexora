import sys

v = list(map(int, sys.stdin.buffer.read().split()))
a = v[1:1 + v[0]]
total, left, ans = sum(a), 0, -1          # left = sum of a[0..i-1]
for i, x in enumerate(a):
    if left == total - left - x:
        ans = i
        break
    left += x
print(ans)
