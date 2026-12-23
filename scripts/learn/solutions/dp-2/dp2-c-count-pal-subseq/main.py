MOD = 10 ** 9 + 7
s = input().strip()
n = len(s)
below = [0] * n                               # row i + 1
for i in range(n - 1, -1, -1):
    cur = [0] * n
    cur[i] = 1
    c = s[i]
    for j in range(i + 1, n):
        inner = below[j - 1] if j - 1 >= i + 1 else 0
        v = below[j] + cur[j - 1] - inner     # avoid i, or avoid j
        if c == s[j]:
            v += inner + 1                    # use both ends
        cur[j] = v % MOD
    below = cur
print(below[n - 1])
