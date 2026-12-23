s = input().strip()
n = len(s)
D = [[0] * (n + 1) for _ in range(n + 1)]       # pieces s[i:j]
for i in range(n - 1, -1, -1):
    c = s[i]
    want = ')' if c == '(' else ']' if c == '[' else None
    for j in range(i + 1, n + 1):
        best = 1 + D[i + 1][j]                  # s[i] gets an inserted partner
        if want:
            for k in range(i + 1, j):
                if s[k] == want:                # s[i] matches s[k]
                    v = D[i + 1][k] + D[k + 1][j]
                    if v < best:
                        best = v
        D[i][j] = best
print(D[0][n])
