import sys

data = sys.stdin.read().split()
r, c = int(data[0]), int(data[1])
MOD = 10**9 + 7
dp = [0] * c
dp[0] = 1                                   # the start, if free (checked below)
for i in range(r):
    row = data[2 + i]
    for j in range(c):
        if row[j] == '#':
            dp[j] = 0                       # no path through a block
        elif j:
            dp[j] = (dp[j] + dp[j - 1]) % MOD   # from above + from the left
print(dp[c - 1])
