import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n = v[0]
    print('YES' if sorted(v[1:1 + n]) == sorted(v[1 + n:1 + 2 * n]) else 'NO')


main()
