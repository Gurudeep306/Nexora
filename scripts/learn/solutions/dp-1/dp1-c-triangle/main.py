import sys

v = list(map(int, sys.stdin.buffer.read().split()))
n = v[0]
rows, k = [], 1
for i in range(n):
    rows.append(v[k:k + i + 1])
    k += i + 1
best = rows[-1][:]                     # from the bottom row: the numbers
for i in range(n - 2, -1, -1):
    best = [rows[i][j] + min(best[j], best[j + 1]) for j in range(i + 1)]   # better child
print(best[0])
