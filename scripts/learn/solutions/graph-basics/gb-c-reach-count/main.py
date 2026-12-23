import sys

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
adj = [[] for _ in range(n + 1)]
for i in range(m):
    adj[int(data[2 + 2 * i])].append(int(data[3 + 2 * i]))  # u's posts reach v
s = int(data[2 + 2 * m])
seen = [False] * (n + 1)
seen[s] = True
count = 1
stack = [s]
while stack:
    u = stack.pop()
    for v in adj[u]:
        if not seen[v]:
            seen[v] = True  # counted once, the first time they see it
            count += 1
            stack.append(v)
print(count)
