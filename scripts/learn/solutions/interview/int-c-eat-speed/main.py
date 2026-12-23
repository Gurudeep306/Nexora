import sys


def main():
    data = sys.stdin.buffer.read().split()
    n, h = int(data[0]), int(data[1])
    p = list(map(int, data[2:2 + n]))
    lo, hi = 1, max(p)
    while lo < hi:  # first speed that works
        mid = (lo + hi) // 2
        if sum((x + mid - 1) // mid for x in p) <= h:
            hi = mid
        else:
            lo = mid + 1
    print(lo)


main()
