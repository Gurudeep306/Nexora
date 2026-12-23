import sys
from bisect import bisect_right


def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    ev = {}
    for i in range(n):
        l, r, w = int(v[1 + 3 * i]), int(v[2 + 3 * i]), int(v[3 + 3 * i])
        ev[l] = ev.get(l, 0) + w
        ev[r + 1] = ev.get(r + 1, 0) - w
    xs = sorted(ev)
    pref, run = [], 0
    for x in xs:
        run += ev[x]
        pref.append(run)
    p = 1 + 3 * n
    q = int(v[p])
    out = []
    for t in v[p + 1:p + 1 + q]:
        i = bisect_right(xs, int(t)) - 1
        out.append(pref[i] if i >= 0 else 0)
    sys.stdout.write('\n'.join(map(str, out)) + '\n')


main()
