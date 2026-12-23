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
        best = a[i - 1] if i > 0 else a[i]
        if i < n and abs(a[i] - x) < abs(best - x):
            best = a[i]
        out.append(best)
    sys.stdout.write('\n'.join(map(str, out)) + '\n')


main()
