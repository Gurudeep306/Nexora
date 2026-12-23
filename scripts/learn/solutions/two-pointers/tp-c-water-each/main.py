import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n = v[0]
    h = v[1:1 + n]
    out = [0] * n
    i, j, lmax, rmax = 0, n - 1, 0, 0
    while i < j:
        if h[i] < h[j]:
            lmax = max(lmax, h[i])
            out[i] = lmax - h[i]
            i += 1
        else:
            rmax = max(rmax, h[j])
            out[j] = rmax - h[j]
            j -= 1
    print(' '.join(map(str, out)))


main()
