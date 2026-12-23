import sys
from bisect import bisect_left


def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    a = sorted(map(int, v[1:1 + n]))
    m = int(v[1 + n])
    b = v[2 + n:2 + n + m]
    print(' '.join(str(bisect_left(a, int(x))) for x in b))


main()
