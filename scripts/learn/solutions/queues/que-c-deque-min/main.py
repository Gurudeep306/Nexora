import sys
from collections import deque


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    d = deque()
    for x in map(int, data[1:1 + n]):
        if d and x < d[0]:
            d.appendleft(x)          # a smaller start: front
        else:
            d.append(x)
    print(' '.join(map(str, d)))


main()
