import sys

s = sys.stdin.readline().rstrip('\r\n')
out = []
for c in s:
    if 'a' <= c <= 'z':
        out.append(chr(ord(c) - 32))
    elif 'A' <= c <= 'Z':
        out.append(chr(ord(c) + 32))
    else:
        out.append(c)
print(''.join(out))
