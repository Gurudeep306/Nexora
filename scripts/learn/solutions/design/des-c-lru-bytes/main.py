import sys
from collections import OrderedDict


def main():
    t = sys.stdin.read().split()
    B, q = int(t[0]), int(t[1])
    cache = OrderedDict()
    used = 0
    p = 2
    out = []
    for _ in range(q):
        op, k = t[p], int(t[p + 1])
        p += 2
        if op == 'get':
            if k in cache:
                cache.move_to_end(k)
                out.append(str(cache[k]))
            else:
                out.append('-1')
            continue
        sz = int(t[p])
        p += 1
        if k in cache:
            used -= cache.pop(k)          # forget the old size
        cache[k] = sz
        used += sz
        ev = 0
        while used > B:                   # evict until it fits
            _, s = cache.popitem(last=False)
            used -= s
            ev += 1
        out.append(f"evicted {ev}")
    print('\n'.join(out))


main()
