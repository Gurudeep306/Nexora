line = input().lower()                     # case does not matter
print('YES' if set('abcdefghijklmnopqrstuvwxyz') <= set(line) else 'NO')
