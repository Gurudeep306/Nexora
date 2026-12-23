import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n = v[0]
    a = v[1:1 + n]
    a.sort(key=lambda x: (bin(x).count('1'), x))
    print(' '.join(map(str, a)))


main()
