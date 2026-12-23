import sys

s = sys.stdin.readline().rstrip('\r\n')
letters = digits = spaces = others = 0
for c in s:
    if 'a' <= c <= 'z' or 'A' <= c <= 'Z':
        letters += 1
    elif '0' <= c <= '9':
        digits += 1
    elif c == ' ':
        spaces += 1
    else:
        others += 1
print(letters, digits, spaces, others)
