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
    total = 0
    for s in range(1, n + 1):
        if col[s]:
            continue
        col[s] = 1
        side = [0, 1, 0]  # side[1], side[2]: how many of this group got each colour
        q = [s]
        for u in q:
            for v in adj[u]:
                if not col[v]:
                    col[v] = 3 - col[u]
                    side[col[v]] += 1
                    q.append(v)
                elif col[v] == col[u]:
                    return -1
        total += max(side[1], side[2])  # flip this group so its bigger side joins team 1
    return total


print(main())
