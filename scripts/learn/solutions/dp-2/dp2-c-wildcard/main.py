import sys

p, t = sys.stdin.read().split()
m = len(t)
prev = [True] + [False] * m                  # empty matches empty
for c in p:
    cur = [prev[0] and c == '*'] + [False] * m
    if c == '*':
        for j in range(1, m + 1):
            cur[j] = prev[j] or cur[j - 1]   # empty run, or eat t[j]
    else:
        for j in range(1, m + 1):
            if prev[j - 1] and (c == '?' or c == t[j - 1]):
                cur[j] = True
    prev = cur
print('YES' if prev[m] else 'NO')
