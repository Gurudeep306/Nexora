import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n = v[0]
    a = v[1:1 + n]
    out = [0] * n
    lo, hi = 0, n - 1
    for w in range(n - 1, -1, -1):
        if abs(a[lo]) > abs(a[hi]):
            out[w] = a[lo] * a[lo]
            lo += 1
        else:
            out[w] = a[hi] * a[hi]
            hi -= 1
    print(' '.join(map(str, out)))


main()
