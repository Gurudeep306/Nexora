s = input().strip()
cnt = [0] * 26
for c in s:
    cnt[ord(c) - ord('a')] += 1
for k in range(26):
    if cnt[k]:
        print(chr(ord('a') + k), cnt[k])
