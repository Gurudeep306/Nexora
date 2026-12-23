import sys
from collections import OrderedDict


def main():
    t = sys.stdin.read().split()
    cap, q = int(t[0]), int(t[1])
    cache = OrderedDict()      # a hash map whose keys sit in a doubly linked list
    p = 2
    out = []
    for _ in range(q):
        op, k = t[p], int(t[p + 1])
        p += 2
        if op == 'get':
            if k in cache:
                cache.move_to_end(k)            # most recent at the back
                out.append(str(cache[k]))
            else:
                out.append('-1')
        else:
            v = int(t[p])
            p += 1
            if k in cache:
                cache.move_to_end(k)
            cache[k] = v
            if len(cache) > cap:
                cache.popitem(last=False)       # evict the front
    print('\n'.join(out) if out else 'NONE')


main()
