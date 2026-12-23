import sys
from collections import deque


def main():
    data = sys.stdin.buffer.read().split()
    n, k = int(data[0]), int(data[1])
    win = deque()
    tot = 0
    out = []
    for i in range(n):
        x = int(data[2 + i])
        win.append(x)
        tot += x
        if len(win) > k:              # the oldest leaves
            tot -= win.popleft()
        out.append(tot // len(win))   # Python's // already rounds toward -infinity
    print(' '.join(map(str, out)))


main()
