import sys
from bisect import bisect_left


def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    S = [int(v[1 + 2 * i]) for i in range(n)]
    E = sorted(int(v[2 + 2 * i]) for i in range(n))
    apart = sum(bisect_left(E, s) for s in S)
    print(n * (n - 1) // 2 - apart)


main()
