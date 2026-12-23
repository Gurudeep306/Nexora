import sys

MOD = 10 ** 9 + 7
t = sys.stdin.read().split()
s, k = t[0], int(t[1])
words = set(t[2:2 + k])
lens = sorted({len(w) for w in words})
n = len(s)
ways = [1] + [0] * n
for j in range(1, n + 1):
    total = 0
    for L in lens:
        if L > j:
            break
        if s[j - L:j] in words:                 # last word
            total += ways[j - L]
    ways[j] = total % MOD
print(ways[n])
