n = int(input())
k = 1                                # never reset: rows continue the count
for i in range(1, n + 1):
    print(" ".join(str(x) for x in range(k, k + i)))
    k += i
