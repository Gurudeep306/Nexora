import sys
MOD = 10**9 + 7

data = sys.stdin.read().split()
t = int(data[0])
qs = [(int(data[1 + 2 * i]), int(data[2 + 2 * i])) for i in range(t)]
top = max(n for n, _ in qs)

# The memo filled in order: row n needs only row n - 1 (Pascal's triangle).
C = [[1]]
for n in range(1, top + 1):
    prev = C[-1]
    row = [1] * (n + 1)
    for k in range(1, n):
        row[k] = (prev[k - 1] + prev[k]) % MOD     # take it or leave it
    C.append(row)

print('\n'.join(str(C[n][k]) for n, k in qs))
