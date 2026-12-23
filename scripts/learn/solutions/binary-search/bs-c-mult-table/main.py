import sys


def main():
    n, m, k = map(int, sys.stdin.read().split())
    if n > m:
        n, m = m, n

    def count(x):
        total = 0
        for i in range(1, min(n, x) + 1):
            q = x // i
            total += m if q > m else q
        return total

    lo, hi = 1, n * m
    while lo < hi:
        mid = (lo + hi) // 2
        if count(mid) >= k:
            hi = mid
        else:
            lo = mid + 1
    print(lo)


main()
