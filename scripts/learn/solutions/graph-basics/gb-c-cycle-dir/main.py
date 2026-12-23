import sys


def main():
    data = sys.stdin.buffer.read().split()
    n, m = int(data[0]), int(data[1])
    adj = [[] for _ in range(n + 1)]
    for i in range(m):
        adj[int(data[2 + 2 * i])].append(int(data[3 + 2 * i]))
    WHITE, GREY, BLACK = 0, 1, 2
    color = [WHITE] * (n + 1)
    nxt = [0] * (n + 1)  # next arrow to look at, per node
    for s in range(1, n + 1):
        if color[s] != WHITE:
            continue
        color[s] = GREY
        stack = [s]
        while stack:
            u = stack[-1]
            if nxt[u] < len(adj[u]):
                v = adj[u][nxt[u]]
                nxt[u] += 1
                if color[v] == GREY:  # an arrow back into the current path
                    return 'YES'
                if color[v] == WHITE:
                    color[v] = GREY
                    stack.append(v)
            else:
                color[u] = BLACK  # fully explored, can never be part of a new cycle
                stack.pop()
    return 'NO'


print(main())
