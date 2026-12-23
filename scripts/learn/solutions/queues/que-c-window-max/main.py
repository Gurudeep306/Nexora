import sys
from collections import deque


def main():
    data = sys.stdin.buffer.read().split()
    n, k = int(data[0]), int(data[1])
    a = list(map(int, data[2:2 + n]))
    d = deque()                          # indices, values decreasing front to back
    out = []
    for i, x in enumerate(a):
        while d and a[d[-1]] <= x:       # dominated: can never be the maximum
            d.pop()
        d.append(i)
        if d[0] <= i - k:                # the front left the window
            d.popleft()
        if i >= k - 1:
            out.append(a[d[0]])
    print(' '.join(map(str, out)))


main()
