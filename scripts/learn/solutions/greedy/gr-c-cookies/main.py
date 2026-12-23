import sys

v = sys.stdin.buffer.read().split()
n, m = int(v[0]), int(v[1])
g = sorted(map(int, v[2:2 + n]))
s = sorted(map(int, v[2 + n:2 + n + m]))
i = 0                                   # least greedy child still unhappy
for size in s:
    if i < n and size >= g[i]:
        i += 1                          # smallest cookie that is enough
print(i)
