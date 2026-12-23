import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, a = v[0], v[1:1 + v[0]]
    m = sorted(a)[(n - 1) // 2]
    print(sum(abs(x - m) for x in a))


main()
