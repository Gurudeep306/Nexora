import sys
from collections import deque


def main():
    lines = sys.stdin.read().split('\n')
    R, C = map(int, lines[0].split())
    g = [lines[1 + r].strip() for r in range(R)]
    dist = [[-1] * C for _ in range(R)]
    q = deque()
    for r in range(R):
        for c in range(C):
            if g[r][c] == 'S':
                dist[r][c] = 0
                q.append((r, c))
    while q:
        r, c = q.popleft()
        if g[r][c] == 'E':
            print(dist[r][c])          # first time = fewest steps
            return
        for x, y in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= x < R and 0 <= y < C and g[x][y] != '#' and dist[x][y] < 0:
                dist[x][y] = dist[r][c] + 1    # mark when pushed
                q.append((x, y))
    print(-1)


main()
