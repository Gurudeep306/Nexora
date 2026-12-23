import sys

s = sys.stdin.readline().strip()
counts, saved = [], []
cur, k = [], 0
for c in s:
    if c.isdigit():
        k = k * 10 + int(c)
    elif c == '[':
        counts.append(k)
        saved.append(cur)          # put aside what was built so far
        cur, k = [], 0
    elif c == ']':
        inner = ''.join(cur) * counts.pop()
        cur = saved.pop()
        cur.append(inner)
    else:
        cur.append(c)
print(''.join(cur))
