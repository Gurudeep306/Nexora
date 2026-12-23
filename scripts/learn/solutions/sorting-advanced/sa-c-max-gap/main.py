import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, a = v[0], v[1:1 + v[0]]
    a.sort()
    print(max(a[i] - a[i - 1] for i in range(1, n)))


main()
