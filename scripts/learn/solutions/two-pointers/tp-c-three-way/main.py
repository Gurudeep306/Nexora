import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, p = v[0], v[1]
    a = v[2:2 + n]
    lo, mid, hi = 0, 0, n - 1
    while mid <= hi:
        if a[mid] < p:
            a[lo], a[mid] = a[mid], a[lo]
            lo += 1
            mid += 1
        elif a[mid] == p:
            mid += 1
        else:
            a[mid], a[hi] = a[hi], a[mid]
            hi -= 1
    print(lo, mid)
    print(' '.join(map(str, a)))


main()
