import sys


def main():
    v = sys.stdin.buffer.read().split()
    n, D = int(v[0]), int(v[1])
    w = list(map(int, v[2:2 + n]))

    def fits(cap):
        days, load = 1, 0
        for x in w:
            if load + x > cap:
                days += 1
                load = 0
            load += x
        return days <= D

    lo, hi = max(w), sum(w)
    while lo < hi:
        mid = (lo + hi) // 2
        if fits(mid):
            hi = mid
        else:
            lo = mid + 1
    print(lo)


main()
