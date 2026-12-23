import sys
from bisect import bisect_left


def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    a = [int(x) for x in v[1:1 + n]]
    u = sorted(set(a))
    print(' '.join(str(bisect_left(u, x)) for x in a))


main()
