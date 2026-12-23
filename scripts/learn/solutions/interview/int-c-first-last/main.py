import sys
from bisect import bisect_left, bisect_right


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    a = list(map(int, data[1:1 + n]))
    q = int(data[1 + n])
    out = []
    for x in map(int, data[2 + n:2 + n + q]):
        lo, hi = bisect_left(a, x), bisect_right(a, x)  # first >= x, first > x
        out.append(f"{lo} {hi - 1}" if lo < hi else "-1 -1")
    print('\n'.join(out))


main()
