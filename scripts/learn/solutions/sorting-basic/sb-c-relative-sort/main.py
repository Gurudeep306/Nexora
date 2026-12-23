import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n = v[0]
    a = v[1:1 + n]
    m = v[1 + n]
    b = v[2 + n:2 + n + m]
    rank = {x: i for i, x in enumerate(b)}
    a.sort(key=lambda x: (rank.get(x, m), x))
    print(' '.join(map(str, a)))


main()
