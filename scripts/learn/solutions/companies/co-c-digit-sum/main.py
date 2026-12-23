n = int(input())
s = 0
while n > 0:
    s += n % 10          # take the last digit
    n //= 10             # drop it
print(s)
