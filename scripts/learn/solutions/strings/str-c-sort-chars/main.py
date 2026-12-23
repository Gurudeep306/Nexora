s = input().strip()
cnt = [0] * 26
for c in s:
    cnt[ord(c) - 97] += 1
print(''.join(chr(97 + k) * cnt[k] for k in range(26)))
