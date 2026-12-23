import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n = v[0]
    a = v[1:1 + n]
    b = sorted(a)
    diff = sum(1 for x, y in zip(a, b) if x != y)
    print('YES' if diff in (0, 2) else 'NO')


main()
