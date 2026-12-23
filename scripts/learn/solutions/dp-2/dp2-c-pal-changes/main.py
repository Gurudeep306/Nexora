import sys

t = sys.stdin.read().split()
s, k = t[0], int(t[1])
n = len(s)
cost = [[0] * n for _ in range(n)]
for length in range(2, n + 1):
    for i in range(n - length + 1):
        j = i + length - 1
        cost[i][j] = (cost[i + 1][j - 1] if length > 2 else 0) + (s[i] != s[j])   # mismatched pairs
INF = float('inf')
best = [0] + [INF] * n
for p in range(1, k + 1):
    nb = [INF] * (n + 1)
    for j in range(p, n + 1):
        nb[j] = min(best[i] + cost[i][j - 1] for i in range(p - 1, j))       # last piece s[i..j-1]
    best = nb
print(best[n])
