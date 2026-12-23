import sys
from collections import OrderedDict


def main():
    v = sys.stdin.buffer.read().split()
    c, n = int(v[0]), int(v[1])
    mem = OrderedDict()
    faults = 0
    for x in v[2:2 + n]:
        if x in mem:
            mem.move_to_end(x)          # a hit is still a use
            continue
        faults += 1
        mem[x] = True
        if len(mem) > c:
            mem.popitem(last=False)     # evict the least recently used
    print(faults)


main()
