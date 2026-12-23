import sys

t = sys.stdin.read().split()
s, k = t[0], int(t[1])
words = set(t[2:2 + k])
lens = sorted({len(w) for w in words})
n = len(s)
can = [True] + [False] * n                      # empty prefix
for j in range(1, n + 1):
    for L in lens:
        if L > j:
            break
        if can[j - L] and s[j - L:j] in words:  # last word
            can[j] = True
            break
print('YES' if can[n] else 'NO')
