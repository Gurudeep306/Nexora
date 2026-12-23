import sys
from collections import deque


def main():
    s = sys.stdin.readline().strip()
    n = len(s)
    r = deque(i for i, c in enumerate(s) if c == 'R')   # turn positions of each party
    d = deque(i for i, c in enumerate(s) if c == 'D')
    while r and d:
        a, b = r.popleft(), d.popleft()
        if a < b:
            r.append(a + n)      # R acts first and bans b; a acts again next round
        else:
            d.append(b + n)
    print('Radiant' if r else 'Dire')


main()
