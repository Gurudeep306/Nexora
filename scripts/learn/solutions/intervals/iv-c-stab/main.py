import sys
from bisect import bisect_left, bisect_right


def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    S = sorted(int(v[1 + 2 * i]) for i in range(n))
    E = sorted(int(v[2 + 2 * i]) for i in range(n))
    p = 1 + 2 * n
    q = int(v[p])
    out = []
    for t in v[p + 1:p + 1 + q]:
        x = int(t)
        out.append(bisect_right(S, x) - bisect_left(E, x))
    sys.stdout.write('\n'.join(map(str, out)) + '\n')


main()
