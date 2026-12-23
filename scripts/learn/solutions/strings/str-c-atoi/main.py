import sys

s = sys.stdin.readline().rstrip('\r\n')
i, n = 0, len(s)
while i < n and s[i] == ' ':
    i += 1
sign = 1
if i < n and s[i] in '+-':
    sign = -1 if s[i] == '-' else 1
    i += 1
CAP = 2 ** 31
value = 0
while i < n and '0' <= s[i] <= '9':
    value = min(CAP, value * 10 + (ord(s[i]) - ord('0')))
    i += 1
print(max(-CAP, min(CAP - 1, sign * value)))
