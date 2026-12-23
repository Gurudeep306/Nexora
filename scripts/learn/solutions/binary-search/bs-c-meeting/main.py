import sys


def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    ps = [(int(v[1 + 2 * i]), int(v[2 + 2 * i])) for i in range(n)]
    lo, hi = 0.0, 2e9
    for _ in range(100):
        mid = (lo + hi) / 2
        L, R = -1e30, 1e30
        for x, s in ps:
            L = max(L, x - s * mid)
            R = min(R, x + s * mid)
        if L <= R:
            hi = mid
        else:
            lo = mid
    print(f"{hi:.6f}")


main()
