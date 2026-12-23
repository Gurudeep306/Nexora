import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n = v[0]
    a = sorted(v[1:1 + n])
    print(max(a[i] + a[n - 1 - i] for i in range(n // 2)))


main()
