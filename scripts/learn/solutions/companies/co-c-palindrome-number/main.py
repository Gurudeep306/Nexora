n = int(input())
rev, m = 0, n            # work on a copy
while m > 0:
    rev = rev * 10 + m % 10
    m //= 10
print('YES' if rev == n else 'NO')
