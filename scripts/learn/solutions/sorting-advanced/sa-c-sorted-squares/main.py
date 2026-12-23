import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, a = v[0], v[1:1 + v[0]]
    out = [0] * n
    i, j = 0, n - 1
    for k in range(n - 1, -1, -1):
        if abs(a[i]) > abs(a[j]):
            out[k] = a[i] * a[i]; i += 1
        else:
            out[k] = a[j] * a[j]; j -= 1
    print(' '.join(map(str, out)))


main()
