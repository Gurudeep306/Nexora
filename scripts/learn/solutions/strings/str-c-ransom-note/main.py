note = input().strip()
mag = input().strip()
cnt = [0] * 26
for c in mag:
    cnt[ord(c) - 97] += 1
ok = True
for c in note:
    cnt[ord(c) - 97] -= 1
    if cnt[ord(c) - 97] < 0:
        ok = False
        break
print('YES' if ok else 'NO')
