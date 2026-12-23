import sys
from collections import Counter

data = sys.stdin.read().split()
R, C = int(data[0]), int(data[1])
g = data[2:2 + R]
w = data[2 + R]
used = [[False] * C for _ in range(R)]


def dfs(r, c, k):
    if r < 0 or c < 0 or r >= R or c >= C or used[r][c] or g[r][c] != w[k]:
        return False
    if k + 1 == len(w):
        return True
    used[r][c] = True                                      # choose
    ok = dfs(r + 1, c, k + 1) or dfs(r - 1, c, k + 1) or \
        dfs(r, c + 1, k + 1) or dfs(r, c - 1, k + 1)       # explore
    used[r][c] = False                                     # un-choose
    return ok


have = Counter(''.join(g))
if any(cnt > have[ch] for ch, cnt in Counter(w).items()):   # quick reject
    print('NO')
else:
    print('YES' if any(dfs(r, c, 0) for r in range(R) for c in range(C)) else 'NO')
