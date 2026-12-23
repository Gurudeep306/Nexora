import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, k = v[0], v[1]
    a = v[2:2 + n]
    s = sum(a[:k])
    out = [s]
    for r in range(k, n):
        s += a[r] - a[r - k]
        out.append(s)
    print(' '.join(map(str, out)))


main()
