s = input().strip()
total = cur = 0
for c in s:
    if '0' <= c <= '9':
        cur = cur * 10 + (ord(c) - 48)
    else:
        total += cur
        cur = 0
print(total + cur)
