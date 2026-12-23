a = input().strip()
b = input().strip()
print('YES' if len(a) == len(b) and b in a + a else 'NO')
