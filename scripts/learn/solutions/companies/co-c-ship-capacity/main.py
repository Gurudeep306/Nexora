import sys

v = list(map(int, sys.stdin.buffer.read().split()))
n, d = v[0], v[1]
w = v[2:2 + n]


def days(cap):                     # greedy: fill each day as much as fits
    used, load = 1, 0
    for x in w:
        if load + x > cap:
            used += 1
            load = 0
        load += x
    return used


lo, hi = max(w), sum(w)
while lo < hi:                     # first capacity with days <= d
    mid = (lo + hi) // 2
    if days(mid) <= d:
        hi = mid
    else:
        lo = mid + 1
print(lo)
