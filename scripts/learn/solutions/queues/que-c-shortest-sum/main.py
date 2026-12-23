import sys
from collections import deque


def main():
    data = sys.stdin.buffer.read().split()
    n, k = int(data[0]), int(data[1])
    P = [0] * (n + 1)
    for i in range(n):
        P[i + 1] = P[i] + int(data[2 + i])
    d = deque()                          # starts with increasing prefix sums
    best = n + 1
    for j in range(n + 1):
        while d and P[j] - P[d[0]] >= k:     # found its partner
            best = min(best, j - d.popleft())
        while d and P[d[-1]] >= P[j]:        # beaten by j: later and no larger
            d.pop()
        d.append(j)
    print(best if best <= n else -1)


main()
