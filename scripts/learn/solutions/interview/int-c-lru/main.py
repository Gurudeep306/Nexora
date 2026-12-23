import sys
from collections import OrderedDict


def main():
    data = sys.stdin.read().split('\n')
    cap, q = map(int, data[0].split())
    cache = OrderedDict()               # least -> most recently used
    out = []
    for k in range(q):
        p = data[1 + k].split()
        key = int(p[1])
        if p[0] == 'get':
            if key in cache:
                cache.move_to_end(key)  # a get counts as a use
                out.append(str(cache[key]))
            else:
                out.append('-1')
        else:
            if key in cache:
                cache.move_to_end(key)
            cache[key] = int(p[2])
            if len(cache) > cap:
                cache.popitem(last=False)   # forget the least recently used
    print('\n'.join(out))


main()
