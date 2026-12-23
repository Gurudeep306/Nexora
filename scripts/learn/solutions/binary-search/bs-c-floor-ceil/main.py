import sys
from bisect import bisect_left, bisect_right


def main():
    v = sys.stdin.buffer.read().split()
    n, q = int(v[0]), int(v[1])
    a = list(map(int, v[2:2 + n]))
    out = []
    for t in v[2 + n:2 + n + q]:
        x = int(t)
        r = bisect_right(a, x)
        l = bisect_left(a, x)
        f = str(a[r - 1]) if r > 0 else 'none'
        c = str(a[l]) if l < n else 'none'
        out.append(f + ' ' + c)
    sys.stdout.write('\n'.join(out) + '\n')


main()
