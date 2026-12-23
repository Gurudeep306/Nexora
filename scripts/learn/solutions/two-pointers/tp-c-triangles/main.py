import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n = v[0]
    a = sorted(v[1:1 + n])
    cnt = 0
    for k in range(n - 1, 1, -1):
        c = a[k]
        lo, hi = 0, k - 1
        while lo < hi:
            if a[lo] + a[hi] > c:
                cnt += hi - lo
                hi -= 1
            else:
                lo += 1
    print(cnt)


main()
