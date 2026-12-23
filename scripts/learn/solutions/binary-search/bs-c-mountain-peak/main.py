import sys


def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    a = list(map(int, v[1:1 + n]))
    lo, hi = 0, n - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if a[mid] < a[mid + 1]:
            lo = mid + 1
        else:
            hi = mid
    print(lo)


main()
