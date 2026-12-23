import sys
from collections import deque


def main():
    data = sys.stdin.read().split()
    r, c = int(data[0]), int(data[1])
    g = ''.join(data[2:2 + r])               # cell i*c + j
    INF = float('inf')
    dist = [INF] * (r * c)
    dist[0] = 1 if g[0] == '#' else 0
    d = deque([0])
    while d:
        cell = d.popleft()
        i, j = divmod(cell, c)
        for a, b in ((i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1)):
            if 0 <= a < r and 0 <= b < c:
                nxt = a * c + b
                w = 1 if g[nxt] == '#' else 0
                if dist[cell] + w < dist[nxt]:
                    dist[nxt] = dist[cell] + w
                    if w:
                        d.append(nxt)        # one more wall: back
                    else:
                        d.appendleft(nxt)    # free step: same distance, front
    print(dist[-1])


main()
