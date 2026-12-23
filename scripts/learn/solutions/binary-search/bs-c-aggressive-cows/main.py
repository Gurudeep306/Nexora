import sys


def main():
    v = sys.stdin.buffer.read().split()
    n, k = int(v[0]), int(v[1])
    p = sorted(map(int, v[2:2 + n]))

    def fits(g):
        cnt, last = 1, p[0]
        for x in p:
            if x - last >= g:
                cnt += 1
                last = x
        return cnt >= k

    lo, hi = 1, p[-1] - p[0]
    while lo < hi:
        mid = (lo + hi + 1) // 2
        if fits(mid):
            lo = mid
        else:
            hi = mid - 1
    print(lo)


main()
