import sys
from collections import deque


def main():
    v = sys.stdin.buffer.read().split()
    n, k = int(v[0]), int(v[1])
    a = list(map(int, v[2:2 + n]))
    dq = deque()                     # indices; their values fall front to back
    out = []
    for i, x in enumerate(a):
        while dq and a[dq[-1]] <= x:
            dq.pop()                 # can never win again
        dq.append(i)
        if dq[0] <= i - k:
            dq.popleft()             # left the window
        if i >= k - 1:
            out.append(a[dq[0]])     # the front is the maximum
    print(' '.join(map(str, out)))


main()
