import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, a = v[0], v[1:1 + v[0]]
    order = sorted(range(n), key=lambda i: a[i])   # Python's sort is stable
    print(' '.join(str(i + 1) for i in order))


main()
