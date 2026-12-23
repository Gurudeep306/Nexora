import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, val = v[0], v[1]
    a = v[2:2 + n]
    w = 0
    for r in range(n):
        if a[r] != val:
            a[w] = a[r]
            w += 1
    print(w)
    if w:
        print(' '.join(map(str, a[:w])))


main()
