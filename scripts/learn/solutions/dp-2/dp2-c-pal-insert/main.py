s = input().strip()
n = len(s)
below = [0] * n                               # row i + 1
for i in range(n - 1, -1, -1):
    cur = [0] * n
    c = s[i]
    for j in range(i + 1, n):
        if c == s[j]:
            cur[j] = below[j - 1] if j - 1 >= i + 1 else 0     # ends already mirror
        else:
            x, y = below[j], cur[j - 1]
            cur[j] = 1 + (x if x < y else y)                    # give one end a partner
    below = cur
print(below[n - 1])
