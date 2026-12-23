import sys


def main():
    v = sys.stdin.buffer.read().split()
    n, p = int(v[0]), int(v[1])
    t = list(map(int, v[2:2 + n]))
    lo, hi = 1, min(t) * p
    while lo < hi:
        mid = (lo + hi) // 2
        made = 0
        for x in t:
            made += mid // x
            if made >= p:
                break
        if made >= p:
            hi = mid
        else:
            lo = mid + 1
    print(lo)


main()
