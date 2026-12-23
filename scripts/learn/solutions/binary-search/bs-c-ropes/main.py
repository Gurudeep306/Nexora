import sys


def main():
    v = sys.stdin.buffer.read().split()
    n, k = int(v[0]), int(v[1])
    L = list(map(int, v[2:2 + n]))
    lo, hi = 0.0, float(max(L))
    for _ in range(100):
        mid = (lo + hi) / 2
        cnt = 0
        for x in L:
            cnt += int(x / mid)
        if cnt >= k:
            lo = mid
        else:
            hi = mid
    print(f"{lo:.6f}")


main()
