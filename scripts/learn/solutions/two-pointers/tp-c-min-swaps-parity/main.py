import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n = v[0]
    a = v[1:1 + n]
    lo, hi, swaps = 0, n - 1, 0
    while lo < hi:
        while lo < hi and a[lo] % 2 == 0:
            lo += 1
        while lo < hi and a[hi] % 2 == 1:
            hi -= 1
        if lo < hi:
            a[lo], a[hi] = a[hi], a[lo]
            swaps += 1
    print(swaps)


main()
