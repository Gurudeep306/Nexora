import sys

v = list(map(int, sys.stdin.read().split()))
a = v[1:1 + v[0]]
hi = lo = best = a[0]                  # largest and smallest product ending here
for x in a[1:]:
    c = (x, hi * x, lo * x)
    hi, lo = max(c), min(c)
    best = max(best, hi)
print(best)
