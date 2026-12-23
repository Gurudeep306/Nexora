s = input().strip()
n = len(s)
P = [bytearray(n) for _ in range(n)]
cuts = list(range(n))                        # every letter alone
for j in range(n):
    c = s[j]
    best = cuts[j]
    for i in range(j + 1):
        if s[i] == c and (j - i < 2 or P[i + 1][j - 1]):
            P[i][j] = 1                      # last piece s[i..j] works
            v = 0 if i == 0 else cuts[i - 1] + 1
            if v < best:
                best = v
    cuts[j] = best
print(cuts[n - 1])
