import sys
from collections import deque


def main():
    lines = sys.stdin.read().split('\n')
    q = int(lines[0])
    dq = deque()
    out = []
    for line in lines[1:q + 1]:
        p = line.split()
        if p[0] == 'enqueue':
            dq.append(int(p[1]))
        elif p[0] == 'dequeue':
            out.append(str(dq.popleft()) if dq else 'EMPTY')
        elif p[0] == 'front':
            out.append(str(dq[0]) if dq else 'EMPTY')
        else:
            out.append(str(len(dq)))
    print('\n'.join(out))


main()
