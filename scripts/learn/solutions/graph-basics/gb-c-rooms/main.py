import sys

t = sys.stdin.buffer.read().split()
n = int(t[0])
keys = []
p = 1
for _ in range(n):
    k = int(t[p])
    keys.append([int(x) for x in t[p + 1:p + 1 + k]])  # key v in room u: arrow u -> v
    p += 1 + k
opened = [False] * n
opened[0] = True
stack = [0]
while stack:
    u = stack.pop()
    for v in keys[u]:
        if not opened[v]:
            opened[v] = True
            stack.append(v)
print('YES' if all(opened) else 'NO')
