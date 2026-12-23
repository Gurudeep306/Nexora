import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, a = v[0], v[1:1 + v[0]]
    idx = list(range(n))
    tmp = [0] * n
    cnt = [0] * n
    w = 1
    while w < n:
        for lo in range(0, n, 2 * w):
            mid, hi = min(lo + w, n), min(lo + 2 * w, n)
            if mid >= hi:
                tmp[lo:hi] = idx[lo:hi]
                continue
            i, j, k = lo, mid, lo
            while i < mid and j < hi:
                if a[idx[i]] <= a[idx[j]]:
                    cnt[idx[i]] += j - mid
                    tmp[k] = idx[i]; i += 1
                else:
                    tmp[k] = idx[j]; j += 1
                k += 1
            while i < mid:
                cnt[idx[i]] += hi - mid
                tmp[k] = idx[i]; i += 1; k += 1
            tmp[k:k + hi - j] = idx[j:hi]
        idx, tmp = tmp, idx
        w *= 2
    print(' '.join(map(str, cnt)))


main()
