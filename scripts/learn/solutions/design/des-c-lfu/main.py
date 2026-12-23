import sys
from collections import OrderedDict, defaultdict


def main():
    t = sys.stdin.read().split()
    cap, q = int(t[0]), int(t[1])
    val, freq = {}, {}
    bucket = defaultdict(OrderedDict)     # count -> keys in order of last use
    minf = 0
    p = 2
    out = []

    def touch(k):
        nonlocal minf
        f = freq[k]
        del bucket[f][k]
        if not bucket[f]:
            del bucket[f]
            if minf == f:
                minf = f + 1
        freq[k] = f + 1
        bucket[f + 1][k] = True

    for _ in range(q):
        op, k = t[p], int(t[p + 1])
        p += 2
        if op == 'get':
            if k in val:
                touch(k)
                out.append(str(val[k]))
            else:
                out.append('-1')
            continue
        v = int(t[p])
        p += 1
        if k in val:
            val[k] = v
            touch(k)
            continue
        if len(val) == cap:                          # evict first
            old, _ = bucket[minf].popitem(last=False)
            if not bucket[minf]:
                del bucket[minf]
            del val[old], freq[old]
        val[k], freq[k] = v, 1
        bucket[1][k] = True
        minf = 1
    print('\n'.join(out) if out else 'NONE')


main()
