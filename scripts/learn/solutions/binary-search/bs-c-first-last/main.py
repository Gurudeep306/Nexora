import sys
from bisect import bisect_left, bisect_right


def main():
    v = sys.stdin.buffer.read().split()
    n, q = int(v[0]), int(v[1])
    a = list(map(int, v[2:2 + n]))
    out = []
    for t in v[2 + n:2 + n + q]:
        x = int(t)
        L, R = bisect_left(a, x), bisect_right(a, x)
        out.append(f"{L} {R - 1}" if L < R else "-1 -1")
    sys.stdout.write('\n'.join(out) + '\n')


main()
