import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, a = v[0], v[1:1 + v[0]]
    tmp = [0] * n
    cnt = 0
    w = 1
    while w < n:
        for lo in range(0, n, 2 * w):
            mid, hi = min(lo + w, n), min(lo + 2 * w, n)
            if mid >= hi:
                tmp[lo:hi] = a[lo:hi]
                continue
            j = mid
            for i in range(lo, mid):
                x = a[i]
                while j < hi and x > 2 * a[j]:
                    j += 1
                cnt += j - mid
            i, j, k = lo, mid, lo
            while i < mid and j < hi:
                if a[i] <= a[j]:
                    tmp[k] = a[i]; i += 1
                else:
                    tmp[k] = a[j]; j += 1
                k += 1
            tmp[k:k + mid - i] = a[i:mid]
            k += mid - i
            tmp[k:k + hi - j] = a[j:hi]
        a, tmp = tmp, a
        w *= 2
    print(cnt)


main()
