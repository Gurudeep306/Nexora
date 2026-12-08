a = [2, 1, 5, 1, 3, 2]
k = 3
s = sum(a[:k])
best = s
for i in range(k, len(a)):
    s += a[i] - a[i - k]
    best = max(best, s)
print(best)
