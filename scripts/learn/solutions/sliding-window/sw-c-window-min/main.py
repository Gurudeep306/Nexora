import sys
from collections import deque


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, k = v[0], v[1]
    a = v[2:2 + n]
    dq = deque()
    out = []
    for r in range(n):
        x = a[r]
        while dq and a[dq[-1]] >= x:
            dq.pop()
        dq.append(r)
        if dq[0] == r - k:
            dq.popleft()
        if r >= k - 1:
            out.append(a[dq[0]])
    print(' '.join(map(str, out)))


main()
