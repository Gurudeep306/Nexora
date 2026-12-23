s = input().strip()
cnt = [0] * 26
for c in s:
    cnt[ord(c) - 97] += 1
ans = -1
for i, c in enumerate(s):
    if cnt[ord(c) - 97] == 1:
        ans = i
        break
print(ans)
