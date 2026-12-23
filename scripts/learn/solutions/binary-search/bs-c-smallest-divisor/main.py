import sys


def main():
    v = sys.stdin.buffer.read().split()
    n, L = int(v[0]), int(v[1])
    a = list(map(int, v[2:2 + n]))
    lo, hi = 1, max(a)
    while lo < hi:
        d = (lo + hi) // 2
        if sum((x + d - 1) // d for x in a) <= L:
            hi = d
        else:
            lo = d + 1
    print(lo)


main()
