import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, m = v[0], v[1]
    adj = [[] for _ in range(n + 1)]
    for i in range(m):
        a, b = v[2 + 2 * i], v[3 + 2 * i]
        adj[a].append(b)
        adj[b].append(a)
    col = [-1] * (n + 1)
    for s in range(1, n + 1):
        if col[s] >= 0:
            continue               # every part of the graph
        col[s] = 0
        q = [s]
        for u in q:
            for w in adj[u]:
                if col[w] < 0:
                    col[w] = col[u] ^ 1    # the other team
                    q.append(w)
                elif col[w] == col[u]:
                    return 'NO'            # a clash
    return 'YES'


print(main())
