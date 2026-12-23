MOD = 10 ** 9 + 7
n = int(input())
prev2, prev1 = 1, 1                    # ways[0], ways[1]
for _ in range(2, n + 1):
    prev2, prev1 = prev1, (prev1 + prev2) % MOD   # last move was 1 or 2 steps
print(prev1)
