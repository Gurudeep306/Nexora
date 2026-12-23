def fact(n):
    if n <= 1:
        return 1               # base case
    return n * fact(n - 1)     # trust the smaller call


print(fact(int(input())))
