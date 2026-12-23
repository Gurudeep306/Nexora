n = int(input())
best = [0] * (n + 1)
for i in range(2, n + 1):
    b = best[i - 1]
    if i % 2 == 0 and best[i // 2] < b:
        b = best[i // 2]
    if i % 3 == 0 and best[i // 3] < b:
        b = best[i // 3]
    best[i] = b + 1                    # one move, then the best from there
print(best[n])
