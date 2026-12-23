import sys

data = sys.stdin.read().split()
r, c = int(data[0]), int(data[1])
g = [list(row) for row in data[2:2 + r]]
best = 0
for i in range(r):
    for j in range(c):
        if g[i][j] != '1':
            continue
        g[i][j] = '0'                      # sink when pushed: counted once
        st, size = [(i, j)], 0             # an explicit stack: no deep recursion
        while st:
            x, y = st.pop()
            size += 1
            for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                if 0 <= nx < r and 0 <= ny < c and g[nx][ny] == '1':
                    g[nx][ny] = '0'
                    st.append((nx, ny))
        best = max(best, size)
print(best)
