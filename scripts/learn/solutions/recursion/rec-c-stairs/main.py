import sys
sys.setrecursionlimit(5000)
MOD = 10**9 + 7
memo = {}


def ways(i):
    if i < 0:
        return 0
    if i == 0:
        return 1
    if i not in memo:
        memo[i] = (ways(i - 1) + ways(i - 2) + ways(i - 3)) % MOD
    return memo[i]


print(ways(int(input())))
