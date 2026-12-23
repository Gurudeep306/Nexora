import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n = v[0]
    a = v[1:1 + n]
    w = 0
    for r in range(n):
        if w < 2 or a[r] != a[w - 2]:
            a[w] = a[r]
            w += 1
    print(w)
    print(' '.join(map(str, a[:w])))


main()
