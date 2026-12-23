MOD = 10 ** 9 + 7
n = int(input())
ways = [0] * (n + 1)
ways[0] = 1
for i in range(1, n + 1):
    ways[i] = sum(ways[max(0, i - 6):i]) % MOD      # the last throw showed 1 … 6
print(ways[n])
