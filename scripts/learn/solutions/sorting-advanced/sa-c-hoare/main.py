import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, a = v[0], v[1:1 + v[0]]
    p, i, j = a[0], -1, n
    while True:
        j -= 1
        while a[j] > p:
            j -= 1
        i += 1
        while a[i] < p:
            i += 1
        if i < j:
            a[i], a[j] = a[j], a[i]
        else:
            break
    print(j)
    print(' '.join(map(str, a)))


main()
