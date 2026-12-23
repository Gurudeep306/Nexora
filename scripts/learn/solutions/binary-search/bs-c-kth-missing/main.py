import sys


def main():
    v = sys.stdin.buffer.read().split()
    n, k = int(v[0]), int(v[1])
    a = list(map(int, v[2:2 + n]))
    lo, hi = 0, n
    while lo < hi:
        mid = (lo + hi) // 2
        if a[mid] - (mid + 1) >= k:
            hi = mid
        else:
            lo = mid + 1
    print(lo + k)


main()
