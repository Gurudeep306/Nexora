import sys
sys.setrecursionlimit(10000)
MOD = 10**9 + 7
s = input().strip()
n = len(s)
memo = [-1] * n


def ways(i):
    if i == n:
        return 1                     # read everything: one decoding
    if s[i] == '0':
        return 0                     # no code starts with 0
    if memo[i] == -1:
        w = ways(i + 1)              # one digit
        if i + 1 < n and int(s[i:i + 2]) <= 26:
            w += ways(i + 2)         # two digits
        memo[i] = w % MOD
    return memo[i]


print(ways(0))
