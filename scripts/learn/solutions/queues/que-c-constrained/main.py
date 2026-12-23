import sys
from collections import deque


def main():
    data = sys.stdin.buffer.read().split()
    n, k = int(data[0]), int(data[1])
    a = list(map(int, data[2:2 + n]))
    best = [0] * n
    d = deque()                                   # indices, best values decreasing
    for i in range(n):
        if d and d[0] < i - k:
            d.popleft()
        best[i] = a[i] + (max(0, best[d[0]]) if d else 0)   # extend, or start fresh
        while d and best[d[-1]] <= best[i]:
            d.pop()
        d.append(i)
    print(max(best))


main()
