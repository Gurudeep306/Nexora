s = input().strip()
n = len(s)
total = 0
for c in range(n):
    for lo, hi in ((c, c), (c, c + 1)):
        while lo >= 0 and hi < n and s[lo] == s[hi]:
            total += 1
            lo -= 1
            hi += 1
print(total)
