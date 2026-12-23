MOD = 10 ** 9 + 7
n = int(input())
a, b = 1, 1                            # C(i), C(i + 1)
for _ in range(n):
    a, b = b, (1 + a + b) % MOD        # the call itself + both subtrees
print(a)
