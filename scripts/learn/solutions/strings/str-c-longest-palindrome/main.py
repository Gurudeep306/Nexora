s = input().strip()
n = len(s)
best_l, best_len = 0, 1
for c in range(n):
    for lo, hi in ((c, c), (c, c + 1)):
        while lo >= 0 and hi < n and s[lo] == s[hi]:
            lo -= 1
            hi += 1
        length = hi - lo - 1
        if length > best_len or (length == best_len and lo + 1 < best_l):
            best_l, best_len = lo + 1, length
print(s[best_l:best_l + best_len])
