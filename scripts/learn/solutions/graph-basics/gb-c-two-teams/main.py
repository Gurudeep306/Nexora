import sys


def main():
    data = sys.stdin.buffer.read().split()
    n, m = int(data[0]), int(data[1])
    adj = [[] for _ in range(n + 1)]
    for i in range(m):
        u, v = int(data[2 + 2 * i]), int(data[3 + 2 * i])
        adj[u].append(v)
        adj[v].append(u)
    team = [0] * (n + 1)
    for s in range(1, n + 1):  # increasing order: s is the smallest of its new group
        if team[s]:
            continue
        team[s] = 1
        q = [s]
        for u in q:
            for v in adj[u]:
                if not team[v]:
                    team[v] = 3 - team[u]
                    q.append(v)
                elif team[v] == team[u]:
                    return 'IMPOSSIBLE'
    return ' '.join(map(str, team[1:]))


print(main())
