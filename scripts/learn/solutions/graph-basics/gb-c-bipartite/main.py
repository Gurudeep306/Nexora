import sys


def main():
    data = sys.stdin.buffer.read().split()
    n, m = int(data[0]), int(data[1])
    adj = [[] for _ in range(n + 1)]
    for i in range(m):
        u, v = int(data[2 + 2 * i]), int(data[3 + 2 * i])
        adj[u].append(v)
        adj[v].append(u)
    col = [0] * (n + 1)
    for s in range(1, n + 1):
        if col[s]:
            continue
        col[s] = 1
        q = [s]
        for u in q:
            for v in adj[u]:
                if not col[v]:
                    col[v] = 3 - col[u]  # forced: the other colour
                    q.append(v)
                elif col[v] == col[u]:  # an edge inside one colour: odd cycle
                    return 'NO'
    return 'YES'


print(main())
