import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, t = v[0], v[1]
    a = sorted(v[2:2 + n])
    lo, hi, cnt = 0, n - 1, 0
    while lo < hi:
        if a[lo] + a[hi] < t:
            cnt += hi - lo
            lo += 1
        else:
            hi -= 1
    print(cnt)


main()
