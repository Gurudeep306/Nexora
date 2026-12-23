import heapq
import sys


def main():
    data = sys.stdin.buffer.read().split()
    n, k = int(data[0]), int(data[1])
    mat = [list(map(int, data[2 + i * n:2 + (i + 1) * n])) for i in range(n)]
    h = [(mat[i][0], i, 0) for i in range(n)]     # one front per row
    heapq.heapify(h)
    for _ in range(k - 1):
        _, i, j = heapq.heappop(h)
        if j + 1 < n:
            heapq.heappush(h, (mat[i][j + 1], i, j + 1))
    print(h[0][0])


main()
