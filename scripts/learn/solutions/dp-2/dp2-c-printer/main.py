s = input().strip()
u = []
for c in s:
    if not u or u[-1] != c:                    # squeeze runs
        u.append(c)
n = len(u)
D = [[0] * n for _ in range(n)]
for i in range(n - 1, -1, -1):
    D[i][i] = 1
    for j in range(i + 1, n):
        best = D[i][j - 1] + 1                 # u[j] gets its own turn
        for k in range(i, j):
            if u[k] == u[j]:                   # stretch u[k]'s turn to j
                v = D[i][k] + (D[k + 1][j - 1] if k + 1 <= j - 1 else 0)
                if v < best:
                    best = v
        D[i][j] = best
print(D[0][n - 1])
