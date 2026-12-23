s = input().strip()
n = len(s)
below = [0] * n                              # row i + 1
for i in range(n - 1, -1, -1):
    cur = [0] * n
    cur[i] = 1
    c = s[i]
    for j in range(i + 1, n):
        if c == s[j]:
            cur[j] = (below[j - 1] if j - 1 >= i + 1 else 0) + 2   # keep both ends
        else:
            x, y = below[j], cur[j - 1]                            # drop one end
            cur[j] = x if x > y else y
    below = cur
print(below[n - 1])
