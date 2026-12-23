s = input().strip()
n = len(s)
best_l, best_len = 0, 1
for c in range(2 * n - 1):
    l = c // 2
    r = l + c % 2
    while l >= 0 and r < n and s[l] == s[r]:
        l -= 1
        r += 1
    if r - l - 1 > best_len:                 # strict: keep the leftmost
        best_l, best_len = l + 1, r - l - 1
print(s[best_l:best_l + best_len])
