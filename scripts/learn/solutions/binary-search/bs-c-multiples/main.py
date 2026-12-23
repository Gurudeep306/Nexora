import sys
from math import gcd


def main():
    a, b, k = map(int, sys.stdin.read().split())
    l = a // gcd(a, b) * b
    lo, hi = 1, k * min(a, b)
    while lo < hi:
        mid = (lo + hi) // 2
        if mid // a + mid // b - mid // l >= k:
            hi = mid
        else:
            lo = mid + 1
    print(lo)


main()
