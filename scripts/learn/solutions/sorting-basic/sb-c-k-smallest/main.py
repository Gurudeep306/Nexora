import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, k = v[0], v[1]
    print(' '.join(map(str, sorted(v[2:2 + n])[:k])))


main()
