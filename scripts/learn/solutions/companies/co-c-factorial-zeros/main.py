n = int(input())
z = 0
while n > 0:
    n //= 5          # multiples of 5, of 25, of 125, ...
    z += n
print(z)
