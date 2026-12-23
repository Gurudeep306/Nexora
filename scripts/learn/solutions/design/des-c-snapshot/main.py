import sys
from bisect import bisect_right


def main():
    t = sys.stdin.read().split()
    n, q = int(t[0]), int(t[1])
    ids = [[-1] for _ in range(n)]     # per cell: snapshot ids of its changes
    vals = [['0'] for _ in range(n)]   # and the values
    snap = 0
    p = 2
    out = []
    for _ in range(q):
        op = t[p]
        if op == 'set':
            i, v = int(t[p + 1]), t[p + 2]
            if ids[i][-1] == snap:
                vals[i][-1] = v          # same snapshot: overwrite
            else:
                ids[i].append(snap)
                vals[i].append(v)
            p += 3
        elif op == 'snap':
            out.append(str(snap))
            snap += 1
            p += 1
        else:
            i, s = int(t[p + 1]), int(t[p + 2])
            out.append(vals[i][bisect_right(ids[i], s) - 1])   # last change at or before s
            p += 3
    print('\n'.join(out) if out else 'NONE')


main()
