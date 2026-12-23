import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, a = v[0], v[1:1 + v[0]]
    lt, i, gt = 0, 0, n - 1
    while i <= gt:
        if a[i] == 0:
            a[lt], a[i] = a[i], a[lt]
            lt += 1; i += 1
        elif a[i] == 2:
            a[i], a[gt] = a[gt], a[i]
            gt -= 1
        else:
            i += 1
    print(' '.join(map(str, a)))


main()
