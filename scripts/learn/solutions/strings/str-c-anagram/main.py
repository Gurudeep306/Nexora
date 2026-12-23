a = input().strip()
b = input().strip()
cnt = [0] * 26
for c in a:
    cnt[ord(c) - 97] += 1
for c in b:
    cnt[ord(c) - 97] -= 1
print('YES' if all(x == 0 for x in cnt) else 'NO')
