import heapq
import sys
from collections import defaultdict


def main():
    lines = sys.stdin.read().split('\n')
    q = int(lines[0])
    h, out = [], []
    dead = defaultdict(int)                       # value -> deletions not yet carried out
    for line in lines[1:1 + q]:
        p = line.split()
        if p[0] == 'add':
            heapq.heappush(h, int(p[1]))
        elif p[0] == 'del':
            dead[int(p[1])] += 1
        else:
            while h and dead[h[0]]:
                dead[h[0]] -= 1
                heapq.heappop(h)
            out.append(str(h[0]) if h else 'EMPTY')
    print('\n'.join(out))


main()
