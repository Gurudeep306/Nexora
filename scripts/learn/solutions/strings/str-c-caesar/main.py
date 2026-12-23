import sys

k = int(sys.stdin.readline()) % 26
s = sys.stdin.readline().rstrip('\r\n')
out = []
for c in s:
    if 'a' <= c <= 'z':
        out.append(chr(ord('a') + (ord(c) - ord('a') + k) % 26))
    elif 'A' <= c <= 'Z':
        out.append(chr(ord('A') + (ord(c) - ord('A') + k) % 26))
    else:
        out.append(c)
print(''.join(out))
