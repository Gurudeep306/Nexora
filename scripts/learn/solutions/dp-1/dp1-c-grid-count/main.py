MOD = 10 ** 9 + 7
r, c = map(int, input().split())
row = [1] * c                          # the top row: one route each
for _ in range(1, r):
    for j in range(1, c):
        row[j] = (row[j] + row[j - 1]) % MOD   # from above + from the left
print(row[-1])
