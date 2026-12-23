M = 10**9 + 7
n = int(input())
a, b = 0, 1                  # F(k), F(k + 1)
for _ in range(n):
    a, b = b, (a + b) % M
print(a)
