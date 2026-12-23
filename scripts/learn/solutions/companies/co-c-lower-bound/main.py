import sys

v = list(map(int, sys.stdin.buffer.read().split()))
n = v[0]
a = v[1:1 + n]
q = v[1 + n]
out = []
for x in v[2 + n:2 + n + q]:
    lo, hi = 0, n                  # before lo: < x; from hi: >= x
    while lo < hi:
        mid = (lo + hi) // 2
        if a[mid] < x:
            lo = mid + 1
        else:
            hi = mid
    out.append(lo)
print('\n'.join(map(str, out)))
