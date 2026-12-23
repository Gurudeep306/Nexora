import sys

data = sys.stdin.read().split()
s, k = data[0], int(data[1])
cnt = [0] * 26
distinct = left = best = 0
for right, ch in enumerate(s):
    c = ord(ch) - 97
    if cnt[c] == 0:
        distinct += 1              # a new letter enters
    cnt[c] += 1
    while distinct > k:            # too many: shrink from the left
        d = ord(s[left]) - 97
        cnt[d] -= 1
        if cnt[d] == 0:
            distinct -= 1
        left += 1
    best = max(best, right - left + 1)
print(best)
