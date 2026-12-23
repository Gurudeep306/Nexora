import sys
from collections import OrderedDict


def main():
    t = sys.stdin.read().split()
    cnt = {}
    uniq = OrderedDict()            # numbers seen exactly once, in order of arrival

    def add(x):
        c = cnt.get(x, 0) + 1
        cnt[x] = c
        if c == 1:
            uniq[x] = True
        elif c == 2:
            del uniq[x]

    n = int(t[0])
    for x in t[1:1 + n]:
        add(x)
    q = int(t[1 + n])
    p = 2 + n
    out = []
    for _ in range(q):
        if t[p] == 'add':
            add(t[p + 1])
            p += 2
        else:
            out.append(next(iter(uniq)) if uniq else '-1')
            p += 1
    print('\n'.join(out) if out else 'NONE')


main()
