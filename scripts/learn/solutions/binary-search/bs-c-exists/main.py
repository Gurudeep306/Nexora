import sys
from bisect import bisect_left


def main():
    v = sys.stdin.buffer.read().split()
    n, q = int(v[0]), int(v[1])
    a = list(map(int, v[2:2 + n]))
    out = []
    for t in v[2 + n:2 + n + q]:
        x = int(t)
        i = bisect_left(a, x)
        out.append('YES' if i < n and a[i] == x else 'NO')
    sys.stdout.write('\n'.join(out) + '\n')


main()
