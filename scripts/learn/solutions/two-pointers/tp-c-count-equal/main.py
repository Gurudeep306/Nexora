import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, t = v[0], v[1]
    a = v[2:2 + n]
    lo, hi, cnt = 0, n - 1, 0
    while lo < hi:
        s = a[lo] + a[hi]
        if s < t:
            lo += 1
        elif s > t:
            hi -= 1
        elif a[lo] == a[hi]:
            k = hi - lo + 1
            cnt += k * (k - 1) // 2
            break
        else:
            l2, h2 = lo, hi
            while a[l2] == a[lo]:
                l2 += 1
            while a[h2] == a[hi]:
                h2 -= 1
            cnt += (l2 - lo) * (hi - h2)
            lo, hi = l2, h2
    print(cnt)


main()
