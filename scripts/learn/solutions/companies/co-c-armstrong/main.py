n = int(input())
k = len(str(n))                                   # digit count
print('YES' if n == sum(int(d) ** k for d in str(n)) else 'NO')
