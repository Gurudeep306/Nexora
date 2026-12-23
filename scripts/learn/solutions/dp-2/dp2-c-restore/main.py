import sys

MOD = 10 ** 9 + 7
t = sys.stdin.read().split()
s, k = t[0], int(t[1])
n, D = len(s), len(t[1])
ways = [0] * (n + 1)
ways[n] = 1                                      # nothing left: one way
for i in range(n - 1, -1, -1):
    if s[i] == '0':                              # no leading zeros
        continue
    val = total = 0
    for j in range(i, min(n, i + D)):            # first number s[i..j]
        val = val * 10 + ord(s[j]) - 48
        if val > k:
            break
        total += ways[j + 1]
    ways[i] = total % MOD
print(ways[0])
