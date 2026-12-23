memo = {}


def fib(i):
    if i < 2:
        return i
    if i in memo:
        return memo[i]                  # asked before: look it up
    memo[i] = fib(i - 1) + fib(i - 2)   # first time: compute and keep
    return memo[i]


print(fib(int(input())))
