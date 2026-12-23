n = int(input())
best = [0] * (n + 1)
for i in range(1, n + 1):
    b = i                              # i ones always work
    k = 1
    while k * k <= i:                  # the last square is k*k
        if best[i - k * k] + 1 < b:
            b = best[i - k * k] + 1
        k += 1
    best[i] = b
print(best[n])
