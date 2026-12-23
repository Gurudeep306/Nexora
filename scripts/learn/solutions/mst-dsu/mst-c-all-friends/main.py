import sys

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
logs = sorted((int(data[2 + 3 * i]), int(data[3 + 3 * i]), int(data[4 + 3 * i])) for i in range(m))
parent = list(range(n + 1))


def find(x):
    while parent[x] != x:
        parent[x] = parent[parent[x]]
        x = parent[x]
    return x


groups = n
ans = 0 if n == 1 else -1
if n > 1:
    for t, a, b in logs:  # replay the log in time order
        x, y = find(a), find(b)
        if x != y:
            parent[x] = y
            groups -= 1
            if groups == 1:
                ans = t
                break
print(ans)
