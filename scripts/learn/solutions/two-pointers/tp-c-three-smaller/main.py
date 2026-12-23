import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, t = v[0], v[1]
    a = sorted(v[2:2 + n])
    cnt = 0
    for i in range(n - 2):
        need = t - a[i]
        lo, hi = i + 1, n - 1
        while lo < hi:
            if a[lo] + a[hi] < need:
                cnt += hi - lo
                lo += 1
            else:
                hi -= 1
    print(cnt)


main()
