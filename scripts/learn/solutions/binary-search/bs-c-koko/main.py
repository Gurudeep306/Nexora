import sys


def main():
    v = sys.stdin.buffer.read().split()
    n, h = int(v[0]), int(v[1])
    p = list(map(int, v[2:2 + n]))
    lo, hi = 1, max(p)
    while lo < hi:
        k = (lo + hi) // 2
        if sum((x + k - 1) // k for x in p) <= h:
            hi = k
        else:
            lo = k + 1
    print(lo)


main()
