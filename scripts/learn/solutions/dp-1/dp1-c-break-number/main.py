n = int(input())
best = [0] * (n + 1)
best[1] = 1
for i in range(2, n + 1):
    # first part j; the rest is kept whole or split further
    best[i] = max(j * max(i - j, best[i - j]) for j in range(1, i))
print(best[n])
