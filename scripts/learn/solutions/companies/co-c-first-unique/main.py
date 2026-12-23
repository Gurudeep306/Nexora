s = input().strip()
cnt = [0] * 26
for c in s:
    cnt[ord(c) - 97] += 1                 # pass 1: count
ans = -1
for i, c in enumerate(s):
    if cnt[ord(c) - 97] == 1:             # pass 2: first count of 1
        ans = i
        break
print(ans)
