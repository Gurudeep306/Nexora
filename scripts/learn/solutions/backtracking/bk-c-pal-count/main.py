import sys

s = sys.stdin.readline().strip()
n = len(s)
pal = [[False] * n for _ in range(n)]
for i in range(n - 1, -1, -1):
    for j in range(i, n):
        pal[i][j] = s[i] == s[j] and (j - i < 2 or pal[i + 1][j - 1])
ends = [[j for j in range(i, n) if pal[i][j]] for i in range(n)]


def go(i):
    if i == n:
        return 1
    return sum(go(j + 1) for j in ends[i])     # first piece s[i..j], then cut the rest


print(go(0))
