n = int(input())
best = [0] * (n + 1)
for i in range(1, n + 1):
    b = n + 1
    x = i
    while x:
        d = x % 10
        x //= 10
        if d and best[i - d] < b:      # first move: subtract digit d
            b = best[i - d]
    best[i] = b + 1
print(best[n])
