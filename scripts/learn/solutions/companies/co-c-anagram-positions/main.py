import sys

s, p = sys.stdin.read().split()[:2]
n, m = len(s), len(p)
out = []
if m <= n:
    need, win = [0] * 26, [0] * 26
    for ch in p:
        need[ord(ch) - 97] += 1
    for ch in s[:m]:
        win[ord(ch) - 97] += 1
    diff = sum(need[c] != win[c] for c in range(26))   # letters whose counts disagree
    if diff == 0:
        out.append(0)
    for i in range(m, n):
        for c, d in ((ord(s[i]) - 97, 1), (ord(s[i - m]) - 97, -1)):   # enter, then leave
            diff -= need[c] != win[c]
            win[c] += d
            diff += need[c] != win[c]
        if diff == 0:
            out.append(i - m + 1)
print(' '.join(map(str, out)) if out else -1)
