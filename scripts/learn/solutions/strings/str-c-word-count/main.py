import sys

s = sys.stdin.readline().rstrip('\r\n')
words = 0
in_word = False
for c in s:
    if c == ' ':
        in_word = False
    elif not in_word:
        words += 1
        in_word = True
print(words)
