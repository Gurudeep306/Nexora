import sys
from collections import deque


def main():
    lines = sys.stdin.read().split('\n')
    q = int(lines[0])
    qu = deque()                      # used only as a queue: append, popleft
    out = []
    for line in lines[1:q + 1]:
        p = line.split()
        if p[0] == 'push':
            qu.append(int(p[1]))
            for _ in range(len(qu) - 1):   # rotate the older values behind x
                qu.append(qu.popleft())
        elif p[0] == 'size':
            out.append(str(len(qu)))
        elif not qu:
            out.append('EMPTY')
        elif p[0] == 'pop':
            out.append(str(qu.popleft()))
        else:
            out.append(str(qu[0]))
    print('\n'.join(out))


main()
