import sys

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
adj = [[] for _ in range(n + 1)]
for i in range(m):
    adj[int(data[2 + 2 * i])].append(int(data[3 + 2 * i]))
for a in adj:
    a.sort()
seen = [False] * (n + 1)
post = []
for r in range(1, n + 1):
    if seen[r]:
        continue
    seen[r] = True
    stack = [[r, 0]]
    while stack:
        top = stack[-1]
        u, i = top
        if i < len(adj[u]):
            top[1] += 1
            v = adj[u][i]
            if not seen[v]:
                seen[v] = True
                stack.append([v, 0])
        else:
            post.append(u)  # u finishes: everything it reaches is done
            stack.pop()
print(' '.join(map(str, reversed(post))))
