import sys
from bisect import bisect_right


def main():
    v = sys.stdin.buffer.read().split()
    n, k = int(v[0]), int(v[1])
    a = sorted(map(int, v[2:2 + n]))
    total = 0
    for i, x in enumerate(a):
        total += bisect_right(a, k - x, i + 1) - (i + 1)
    print(total)


main()
