import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, lim = v[0], v[1]
    a = sorted(v[2:2 + n])
    lo, hi, boats = 0, n - 1, 0
    while lo <= hi:
        if a[lo] + a[hi] <= lim:
            lo += 1
        hi -= 1
        boats += 1
    print(boats)


main()
