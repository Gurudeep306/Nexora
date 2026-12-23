import sys

a, b = sys.stdin.read().split()[:2]
cnt = [0] * 26
for c in a:
    cnt[ord(c) - 97] += 1          # letters of a
for c in b:
    cnt[ord(c) - 97] -= 1          # cancel with letters of b
print('YES' if all(x == 0 for x in cnt) else 'NO')
