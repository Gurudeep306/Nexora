import sys
from bisect import bisect_right


def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    S = [int(v[1 + 2 * i]) for i in range(n)]
    E = [int(v[2 + 2 * i]) for i in range(n)]
    p = 1 + 2 * n
    q = int(v[p])
    out = []
    for t in v[p + 1:p + 1 + q]:
        x = int(t)
        i = bisect_right(S, x) - 1
        out.append(f"{S[i]} {E[i]}" if i >= 0 and x <= E[i] else '-1')
    sys.stdout.write('\n'.join(out) + '\n')


main()
