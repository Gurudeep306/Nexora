import sys

data = sys.stdin.read().split()
R, C = int(data[0]), int(data[1])
g = data[2:2 + R]
w = data[2 + R]
used = [[False] * C for _ in range(R)]


def dfs(r, c, k):
    if r < 0 or c < 0 or r >= R or c >= C or used[r][c] or g[r][c] != w[k]:
        return 0
    if k + 1 == len(w):            # one more spelling
        return 1
    used[r][c] = True
    total = dfs(r + 1, c, k + 1) + dfs(r - 1, c, k + 1) + dfs(r, c + 1, k + 1) + dfs(r, c - 1, k + 1)
    used[r][c] = False
    return total


print(sum(dfs(r, c, 0) for r in range(R) for c in range(C)))
