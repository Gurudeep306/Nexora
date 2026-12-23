s = input().strip()
n = len(s)
total = 0
for c in range(2 * n - 1):                 # centre: a letter or a gap
    l = c // 2
    r = l + c % 2
    while l >= 0 and r < n and s[l] == s[r]:   # grow while the ends match
        total += 1
        l -= 1
        r += 1
print(total)
