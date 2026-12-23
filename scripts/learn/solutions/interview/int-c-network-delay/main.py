import sys
import heapq


def main():
    v = sys.stdin.buffer.read().split()
    n, m, s = int(v[0]), int(v[1]), int(v[2])
    adj = [[] for _ in range(n + 1)]
    for i in range(m):
        a, b, w = int(v[3 + 3 * i]), int(v[4 + 3 * i]), int(v[5 + 3 * i])
        adj[a].append((b, w))
    dist = [-1] * (n + 1)
    pq = [(0, s)]
    while pq:
        d, u = heapq.heappop(pq)
        if dist[u] >= 0:
            continue                    # already settled more cheaply
        dist[u] = d                     # closest unsettled: final
        for b, w in adj[u]:
            if dist[b] < 0:
                heapq.heappush(pq, (d + w, b))
    if min(dist[1:]) < 0:
        print(-1)                       # some server never receives it
    else:
        print(max(dist[1:]))            # the last server to receive it


main()
