import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, k = v[0], v[1]
    keys = [(v[2 + 2 * i] ** 2 + v[3 + 2 * i] ** 2, i + 1) for i in range(n)]
    keys.sort()
    print(' '.join(str(i) for _, i in keys[:k]))


main()
