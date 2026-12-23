import sys
sys.setrecursionlimit(5000)
MOD = 10**9 + 7
data = sys.stdin.read().split()
r, c = int(data[0]), int(data[1])
g = data[2:2 + r]
memo = {}


def paths(i, j):
    if i < 0 or j < 0 or g[i][j] == '#':
        return 0
    if i == 0 and j == 0:
        return 1
    if (i, j) not in memo:
        memo[(i, j)] = (paths(i - 1, j) + paths(i, j - 1)) % MOD   # from above + from the left
    return memo[(i, j)]


print(paths(r - 1, c - 1))
