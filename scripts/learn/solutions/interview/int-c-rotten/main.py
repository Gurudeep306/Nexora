import sys
from collections import deque


def main():
    v = sys.stdin.buffer.read().split()
    R, C = int(v[0]), int(v[1])
    g = [list(map(int, v[2 + r * C:2 + (r + 1) * C])) for r in range(R)]
    q = deque((r, c) for r in range(R) for c in range(C) if g[r][c] == 2)  # all start at once
    fresh = sum(row.count(1) for row in g)
    minute = 0
    while q and fresh:
        minute += 1                         # one layer = one minute
        for _ in range(len(q)):
            r, c = q.popleft()
            for x, y in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                if 0 <= x < R and 0 <= y < C and g[x][y] == 1:
                    g[x][y] = 2
                    fresh -= 1
                    q.append((x, y))
    print(minute if fresh == 0 else -1)


main()
