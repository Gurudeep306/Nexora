import sys

data = sys.stdin.buffer.read().split()
n = int(data[0])
a = list(map(int, data[1:1 + n]))


def best(lo, hi):
    if lo == hi:
        return a[lo]
    mid = (lo + hi) // 2
    s, L = 0, -10**30
    for i in range(mid, lo - 1, -1):      # best suffix of the left half
        s += a[i]
        L = max(L, s)
    s, R = 0, -10**30
    for i in range(mid + 1, hi + 1):      # best prefix of the right half
        s += a[i]
        R = max(R, s)
    return max(best(lo, mid), best(mid + 1, hi), L + R)


print(best(0, n - 1))
