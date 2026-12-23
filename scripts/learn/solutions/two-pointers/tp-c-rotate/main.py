import sys


def rev(a, i, j):
    while i < j:
        a[i], a[j] = a[j], a[i]
        i, j = i + 1, j - 1


def main():
    v = sys.stdin.buffer.read().split()
    n, k = int(v[0]), int(v[1]) % int(v[0])
    a = v[2:2 + n]
    rev(a, 0, n - 1)
    rev(a, 0, k - 1)
    rev(a, k, n - 1)
    print(b' '.join(a).decode())


main()
