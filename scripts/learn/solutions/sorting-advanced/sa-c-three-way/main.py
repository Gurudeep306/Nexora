import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, a = v[0], v[1:1 + v[0]]
    piv, lt, i, gt = a[0], 0, 0, n - 1
    while i <= gt:
        x = a[i]
        if x < piv:
            a[lt], a[i] = a[i], a[lt]
            lt += 1; i += 1
        elif x > piv:
            a[i], a[gt] = a[gt], a[i]
            gt -= 1
        else:
            i += 1
    print(lt, gt)
    print(' '.join(map(str, a)))


main()
