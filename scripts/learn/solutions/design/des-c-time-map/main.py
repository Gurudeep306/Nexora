import sys
from bisect import bisect_right


def main():
    t = sys.stdin.read().split()
    q = int(t[0])
    times, vals = {}, {}
    p = 1
    out = []
    for _ in range(q):
        op, key = t[p], t[p + 1]
        if op == 'set':
            times.setdefault(key, []).append(int(t[p + 3]))   # stays sorted
            vals.setdefault(key, []).append(t[p + 2])
            p += 4
        else:
            ts = times.get(key, [])
            i = bisect_right(ts, int(t[p + 2])) - 1           # last time <= t
            out.append(vals[key][i] if i >= 0 else '-')
            p += 3
    print('\n'.join(out) if out else 'NONE')


main()
