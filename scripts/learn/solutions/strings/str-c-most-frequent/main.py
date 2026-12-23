s = input().strip()
cnt = [0] * 26
for c in s:
    cnt[ord(c) - 97] += 1
best = 0
for k in range(1, 26):
    if cnt[k] > cnt[best]:
        best = k
print(chr(97 + best), cnt[best])
