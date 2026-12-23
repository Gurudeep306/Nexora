import sys

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
adj = [[] for _ in range(n + 1)]
for i in range(m):
    adj[int(data[2 + 2 * i])].append(int(data[3 + 2 * i]))
for a in adj:
    a.sort()
WHITE, GREY, BLACK = 0, 1, 2
color = [WHITE] * (n + 1)
back = 0
for r in range(1, n + 1):
    if color[r]:
        continue
    color[r] = GREY
    stack = [[r, 0]]
    while stack:
        top = stack[-1]
        u, i = top
        if i < len(adj[u]):
            top[1] += 1
            v = adj[u][i]
            if color[v] == WHITE:
                color[v] = GREY
                stack.append([v, 0])
            elif color[v] == GREY:  # v is on the current path: a cycle closes
                back += 1
        else:
            color[u] = BLACK
            stack.pop()
print(back)
