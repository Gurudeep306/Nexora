import sys

v = list(map(int, sys.stdin.buffer.read().split()))
r, c = v[0], v[1]
g = [v[2 + i * c:2 + (i + 1) * c] for i in range(r)]
q = v[2 + r * c]
out = []
for x in v[3 + r * c:3 + r * c + q]:
    i, j, found = 0, c - 1, False          # top-right corner
    while i < r and j >= 0:
        y = g[i][j]
        if y == x:
            found = True
            break
        if y > x:
            j -= 1                         # this column is too big from here down
        else:
            i += 1                         # this row is too small from here left
    out.append('YES' if found else 'NO')
print('\n'.join(out))
