import sys
from collections import deque


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, S = v[0], v[1]
    P = [0] * (n + 1)
    for i in range(n):
        P[i + 1] = P[i] + v[2 + i]
    dq = deque()
    best = n + 1
    for j in range(n + 1):
        pj = P[j]
        while dq and pj - P[dq[0]] >= S:
            i = dq.popleft()
            if j - i < best:
                best = j - i
        while dq and P[dq[-1]] >= pj:
            dq.pop()
        dq.append(j)
    print(-1 if best > n else best)


main()
