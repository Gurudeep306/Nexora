n = abs(int(input()))
d = 1
while n >= 10:
    d += 1
    n //= 10
print(d)
