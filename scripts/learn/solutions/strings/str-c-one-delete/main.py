def pal(s, i, j):
    while i < j:
        if s[i] != s[j]:
            return False
        i += 1
        j -= 1
    return True


s = input().strip()
i, j = 0, len(s) - 1
while i < j and s[i] == s[j]:
    i += 1
    j -= 1
ok = i >= j or pal(s, i + 1, j) or pal(s, i, j - 1)
print('YES' if ok else 'NO')
