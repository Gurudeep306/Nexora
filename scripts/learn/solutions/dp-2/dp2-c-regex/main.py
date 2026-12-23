import sys

t, p = sys.stdin.read().split()
n, m = len(t), len(p)
M = [[False] * (n + 1) for _ in range(m + 1)]
M[0][0] = True
for i in range(1, m + 1):
    c = p[i - 1]
    row = M[i]
    if c == '*':
        x, two = p[i - 2], M[i - 2]
        row[0] = two[0]                                   # x* matches nothing
        for j in range(1, n + 1):
            row[j] = two[j] or (row[j - 1] and (x == '.' or x == t[j - 1]))
    else:
        up = M[i - 1]
        for j in range(1, n + 1):
            row[j] = up[j - 1] and (c == '.' or c == t[j - 1])
print('YES' if M[m][n] else 'NO')
