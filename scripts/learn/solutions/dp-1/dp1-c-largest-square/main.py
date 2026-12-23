import sys

data = sys.stdin.read().split()
r, c = int(data[0]), int(data[1])
row = [0] * (c + 1)                    # row[0] is a sentinel 0
best = 0
for i in range(r):
    s = data[2 + i]
    diag = 0                           # old row[j - 1]: the cell up-left
    for j in range(1, c + 1):
        up = row[j]
        row[j] = 1 + min(row[j], row[j - 1], diag) if s[j - 1] == '1' else 0
        diag = up
        if row[j] > best:
            best = row[j]
print(best)
