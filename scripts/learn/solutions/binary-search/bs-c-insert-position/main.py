import sys
from bisect import bisect_left


def main():
    v = sys.stdin.buffer.read().split()
    n, q = int(v[0]), int(v[1])
    a = list(map(int, v[2:2 + n]))
    sys.stdout.write('\n'.join(str(bisect_left(a, int(t))) for t in v[2 + n:2 + n + q]) + '\n')


main()
