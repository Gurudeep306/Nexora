import sys

v = list(map(int, sys.stdin.buffer.read().split()))
r, c = v[0], v[1]
INF = float('inf')
row = [INF] * c
row[0] = 0
k = 2
for i in range(r):
    for j in range(c):
        frm = row[j] if j == 0 else min(row[j], row[j - 1])   # above, or left
        row[j] = v[k] + frm
        k += 1
print(row[-1])
