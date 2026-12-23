import sys

v = list(map(int, sys.stdin.buffer.read().split()))
n = v[0]
ch = [[] for _ in range(n)]
root = 0
for i, p in enumerate(v[1:1 + n]):
    if p < 0:
        root = i
    else:
        ch[p].append(i)
depth = [0] * n
q = [root]                         # BFS: a growing list as the queue, no recursion
for u in q:
    for w in ch[u]:
        depth[w] = depth[u] + 1
        q.append(w)
print(max(depth))
