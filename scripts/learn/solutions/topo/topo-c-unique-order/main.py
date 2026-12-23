import sys

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
adj = [[] for _ in range(n + 1)]
ind = [0] * (n + 1)
for i in range(m):
    u, v = int(data[2 + 2 * i]), int(data[3 + 2 * i])
    adj[u].append(v)
    ind[v] += 1
free = [x for x in range(1, n + 1) if ind[x] == 0]
many = False
done = 0
while free:
    if len(free) > 1:  # two choices for the next place: two orders
        many = True
    u = free.pop()
    done += 1
    for v in adj[u]:
        ind[v] -= 1
        if ind[v] == 0:
            free.append(v)
print('IMPOSSIBLE' if done < n else 'MANY' if many else 'UNIQUE')
