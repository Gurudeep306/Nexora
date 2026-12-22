n = int(input())
k = 1                                    # the next number to print
for i in range(1, n + 1):
    print(' '.join(str(k + j) for j in range(i)))
    k += i
