import heapq
import sys


def main():
    data = sys.stdin.buffer.read().split()
    n, m = int(data[0]), int(data[1])
    adj = [[] for _ in range(n + 1)]
    for j in range(m):
        u, v, w = int(data[2 + 3 * j]), int(data[3 + 3 * j]), int(data[4 + 3 * j])
        adj[u].append((v, w))
        adj[v].append((u, w))
    INF = float('inf')
    best = [INF] * (n + 1)
    dist = [-1] * (n + 1)
    best[1] = 0
    h = [(0, 1)]
    while h:
        d, u = heapq.heappop(h)
        if dist[u] != -1:                         # outdated entry: u is already settled
            continue
        dist[u] = d
        for v, w in adj[u]:
            if dist[v] == -1 and d + w < best[v]:
                best[v] = d + w
                heapq.heappush(h, (best[v], v))
    print(' '.join(map(str, dist[1:])))


main()
