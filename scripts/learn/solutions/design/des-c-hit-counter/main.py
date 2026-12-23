import sys
from collections import deque


def main():
    t = sys.stdin.read().split()
    q = int(t[0])
    hits = deque()
    out = []
    for j in range(q):
        op, time = t[1 + 2 * j], int(t[2 + 2 * j])
        if op == 'hit':
            hits.append(time)
            continue
        while hits and hits[0] <= time - 300:   # too old, forever
            hits.popleft()
        out.append(str(len(hits)))
    print('\n'.join(out) if out else 'NONE')


main()
