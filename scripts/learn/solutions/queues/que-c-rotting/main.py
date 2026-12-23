import sys
from collections import deque


def main():
    data = sys.stdin.read().split()
    r, c = int(data[0]), int(data[1])
    g = [list(row) for row in data[2:2 + r]]
    q = deque()                                 # (row, col, minute)
    fresh = 0
    for i in range(r):
        for j in range(c):
            if g[i][j] == '2':
                q.append((i, j, 0))
            elif g[i][j] == '1':
                fresh += 1
    last = 0
    while q:
        i, j, t = q.popleft()
        last = t
        for a, b in ((i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1)):
            if 0 <= a < r and 0 <= b < c and g[a][b] == '1':
                g[a][b] = '2'                   # mark when enqueuing
                fresh -= 1
                q.append((a, b, t + 1))
    print(-1 if fresh else last)


main()
