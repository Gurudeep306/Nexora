import sys

s = sys.stdin.readline().rstrip('\r\n')
out = []
for c in s:
    out.append('%20' if c == ' ' else c)
print(''.join(out))
