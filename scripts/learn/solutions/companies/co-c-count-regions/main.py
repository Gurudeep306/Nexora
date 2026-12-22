import sys

data = sys.stdin.read().split()
r, c = int(data[0]), int(data[1])
g = ''.join(data[2:2 + r])         # cell (x, y) is g[x * c + y]
seen = bytearray(r * c)
cnt = 0
for s in range(r * c):
    if seen[s]:
        continue
    cnt += 1                       # a new region starts here
    seen[s] = 1
    st = [s]                       # an explicit stack: no deep recursion
    ch = g[s]
    while st:
        cell = st.pop()
        x, y = divmod(cell, c)
        for nb, ok in ((cell + c, x + 1 < r), (cell - c, x > 0), (cell + 1, y + 1 < c), (cell - 1, y > 0)):
            if ok and not seen[nb] and g[nb] == ch:      # same letter
                seen[nb] = 1
                st.append(nb)
print(cnt)
