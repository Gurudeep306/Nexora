import sys

t = sys.stdin.read().split()
n = int(t[0])
rows = t[1:1 + n]
seen = [False] * n
count = 0
for s in range(n):
    if seen[s]:
        continue
    count += 1
    seen[s] = True
    stack = [s]
    while stack:
        u = stack.pop()
        row = rows[u]
        for v in range(n):  # neighbours of u = the 1s in row u
            if row[v] == '1' and not seen[v]:
                seen[v] = True
                stack.append(v)
print(count)
