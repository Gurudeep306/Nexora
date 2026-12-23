a, b = map(int, input().split())
x, y = a, b
while y:
    x, y = y, x % y          # gcd(x, y) = gcd(y, x mod y)
print(x, a // x * b)
