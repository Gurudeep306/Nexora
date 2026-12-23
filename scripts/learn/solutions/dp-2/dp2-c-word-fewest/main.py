import sys

t = sys.stdin.read().split()
s, k = t[0], int(t[1])
words = set(t[2:2 + k])
lens = sorted({len(w) for w in words})
n = len(s)
INF = n + 1
best = [0] + [INF] * n
for j in range(1, n + 1):
    b = INF
    for L in lens:
        if L > j:
            break
        if best[j - L] + 1 < b and s[j - L:j] in words:   # last word
            b = best[j - L] + 1
    best[j] = b
print(best[n] if best[n] < INF else -1)
