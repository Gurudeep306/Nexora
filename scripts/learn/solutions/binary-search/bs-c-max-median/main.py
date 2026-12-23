import sys


def main():
    v = sys.stdin.buffer.read().split()
    n, k = int(v[0]), int(v[1])
    a = sorted(map(int, v[2:2 + n]))
    half = a[n // 2:]

    def ok(m):
        need = 0
        for x in half:
            if x >= m:
                break
            need += m - x
            if need > k:
                return False
        return True

    lo, hi = a[n // 2], a[n // 2] + k
    while lo < hi:
        mid = (lo + hi + 1) // 2
        if ok(mid):
            lo = mid
        else:
            hi = mid - 1
    print(lo)


main()
