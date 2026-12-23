import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, k = v[0], v[1]
    a = sorted(v[2:2 + n])
    s = l = best = 0
    for r in range(n):
        s += a[r]
        while a[r] * (r - l + 1) - s > k:
            s -= a[l]
            l += 1
        if r - l + 1 > best:
            best = r - l + 1
    print(best)


main()
