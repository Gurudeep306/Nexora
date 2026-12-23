s = input().strip()
changes = 0
i, j = 0, len(s) - 1
while i < j:
    if s[i] != s[j]:
        changes += 1
    i += 1
    j -= 1
print(changes)
