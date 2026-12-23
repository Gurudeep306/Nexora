import sys

a, b, c = sys.stdin.read().split()
m, r = len(b), len(c)
prev = [[0] * (r + 1) for _ in range(m + 1)]
for x in a:
    cur = [[0] * (r + 1) for _ in range(m + 1)]
    for j in range(1, m + 1):
        y = b[j - 1]
        row, up, pj, pd = cur[j], cur[j - 1], prev[j], prev[j - 1]
        for k in range(1, r + 1):
            if x == y == c[k - 1]:
                row[k] = pd[k - 1] + 1                    # all three used
            else:
                row[k] = max(pj[k], up[k], row[k - 1])    # drop one
    prev = cur
print(prev[m][r])
