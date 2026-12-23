n = int(input())
prime = n >= 2 and (n == 2 or n % 2 != 0)
d = 3
while prime and d * d <= n:          # a factor <= sqrt(n) exists if n is composite
    if n % d == 0:
        prime = False
    d += 2
print('YES' if prime else 'NO')
