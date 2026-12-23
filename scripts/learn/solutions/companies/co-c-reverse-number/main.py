n = int(input())
rev = 0
while n > 0:
    rev = rev * 10 + n % 10   # move the last digit onto rev
    n //= 10
print(rev)
