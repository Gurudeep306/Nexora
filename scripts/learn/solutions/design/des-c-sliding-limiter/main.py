import sys
from collections import defaultdict, deque


def main():
    t = sys.stdin.read().split()
    k, w, q = int(t[0]), int(t[1]), int(t[2])
    log = defaultdict(deque)          # allowed request times per user
    out = []
    for j in range(q):
        u, time = t[3 + 2 * j], int(t[4 + 2 * j])
        d = log[u]
        while d and d[0] <= time - w:     # out of the window
            d.popleft()
        if len(d) < k:
            d.append(time)
            out.append('true')
        else:
            out.append('false')
    print('\n'.join(out))


main()
