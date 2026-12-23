import sys
from collections import deque


def main():
    line = sys.stdin.readline().rstrip('\n')
    d = deque(c.lower() for c in line if c.isascii() and c.isalnum())
    while len(d) > 1:
        if d.popleft() != d.pop():     # mirror characters differ
            print('NO')
            return
    print('YES')


main()
