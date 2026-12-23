import sys


def main():
    v = sys.stdin.buffer.read().split()
    n, m = int(v[0]), int(v[1])
    h = list(map(int, v[2:2 + n]))
    lo, hi = 0, max(h)
    while lo < hi:
        mid = (lo + hi + 1) // 2
        if sum(x - mid for x in h if x > mid) >= m:
            lo = mid
        else:
            hi = mid - 1
    print(lo)


main()
