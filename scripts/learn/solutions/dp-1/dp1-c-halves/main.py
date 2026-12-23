memo = {0: 1}


def f(k):
    if k in memo:
        return memo[k]
    v = f(k // 2) + f(k // 3)
    memo[k] = v
    return v


print(f(int(input())))
