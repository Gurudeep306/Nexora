import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, t = v[0], v[1]
    a = v[2:2 + n]
    lo, hi, best = 0, n - 1, None
    while lo < hi:
        s = a[lo] + a[hi]
        if best is None or (abs(s - t), s) < (abs(best - t), best):
            best = s
        if s < t:
            lo += 1
        elif s > t:
            hi -= 1
        else:
            break
    print(best)


main()
