import sys
from bisect import bisect_left, bisect_right


def main():
    v = sys.stdin.buffer.read().split()
    n, q = int(v[0]), int(v[1])
    a = sorted(map(int, v[2:2 + n]))
    out = []
    p = 2 + n
    for _ in range(q):
        l, r = int(v[p]), int(v[p + 1])
        p += 2
        out.append(bisect_right(a, r) - bisect_left(a, l))
    sys.stdout.write('\n'.join(map(str, out)) + '\n')


main()
