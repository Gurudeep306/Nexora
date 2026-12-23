import sys
from collections import deque


def main():
    data = sys.stdin.buffer.read().split()
    n, k = int(data[0]), int(data[1])
    a = list(map(int, data[2:2 + n]))
    q = deque()                       # indices of negatives in the window
    out = []
    for i, x in enumerate(a):
        if x < 0:
            q.append(i)
        if q and q[0] <= i - k:       # slid out of the window
            q.popleft()
        if i >= k - 1:
            out.append(a[q[0]] if q else 0)
    print(' '.join(map(str, out)))


main()
