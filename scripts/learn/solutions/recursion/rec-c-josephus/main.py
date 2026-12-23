n, k = map(int, input().split())
j = 0                         # J(1) = 0
for m in range(2, n + 1):
    j = (j + k) % m           # J(m) from J(m - 1), bottom-up
print(j + 1)
