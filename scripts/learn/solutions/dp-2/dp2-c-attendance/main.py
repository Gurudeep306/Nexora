MOD = 10 ** 9 + 7
n = int(input())
# states: (no A, 0 L), (no A, 1 L), (no A, 2 L), (one A, 0 L), (one A, 1 L), (one A, 2 L)
a0, a1, a2, b0, b1, b2 = 1, 0, 0, 0, 0, 0
for _ in range(n):
    no_a = (a0 + a1 + a2) % MOD
    one_a = (b0 + b1 + b2) % MOD
    a0, a1, a2, b0, b1, b2 = (
        no_a,                    # P after a record with no A
        a0, a1,                  # L
        (no_a + one_a) % MOD,    # A (from no A) or P (from one A)
        b0, b1,                  # L
    )
print((a0 + a1 + a2 + b0 + b1 + b2) % MOD)
