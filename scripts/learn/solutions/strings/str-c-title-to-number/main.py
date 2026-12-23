s = input().strip()
n = 0
for c in s:
    n = n * 26 + (ord(c) - ord('A') + 1)
print(n)
