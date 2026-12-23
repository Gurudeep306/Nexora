import sys
MOD = 10**9 + 7


def pw(x, n):
    if n == 0:
        return 1                    # base case
    h = pw(x, n // 2)               # ONE call, used twice
    r = h * h % MOD
    return r * x % MOD if n % 2 else r


data = sys.stdin.read().split()
t = int(data[0])
print('\n'.join(str(pw(int(data[1 + 2 * i]) % MOD, int(data[2 + 2 * i]))) for i in range(t)))
