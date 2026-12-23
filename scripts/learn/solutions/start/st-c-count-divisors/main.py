n = int(input())
c = 0
d = 1
while d * d <= n:
    if n % d == 0:
        c += 1 if d * d == n else 2     # d and n // d, once if equal
    d += 1
print(c)
