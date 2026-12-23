MOD = 10 ** 9 + 7
n = int(input())
f = [1, 1, 2] + [0] * max(0, n - 2)
for i in range(3, n + 1):
    f[i] = (2 * f[i - 1] + f[i - 3]) % MOD
print(f[n])
